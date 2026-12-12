import { useId, useMemo, useState } from 'react';
import './AdminCharts.css';

function formatCompactArs(val) {
  const abs = Math.abs(val);
  const sign = val < 0 ? '-' : '';
  if (abs >= 1_000_000) {
    const m = abs / 1_000_000;
    return `${sign}$${m % 1 === 0 ? m.toFixed(0) : m.toFixed(1)}M`;
  }
  if (abs >= 1_000) {
    return `${sign}$${Math.round(abs / 1_000)}k`;
  }
  return `${sign}$${Math.round(abs)}`;
}

function formatFullArs(val) {
  const sign = val < 0 ? '-' : '';
  return `${sign}$${Math.abs(Math.round(val)).toLocaleString('es-AR')}`;
}

function computeNiceScale(minVal, maxVal, tickCount = 4) {
  const safeMin = Math.min(0, minVal);
  const safeMax = Math.max(1000, maxVal);
  const rawRange = safeMax - safeMin || 1000;
  const roughStep = rawRange / tickCount;
  const magnitude = 10 ** Math.floor(Math.log10(roughStep));
  const residual = roughStep / magnitude;

  let niceStep;
  if (residual <= 1.2) niceStep = 1 * magnitude;
  else if (residual <= 2.2) niceStep = 2 * magnitude;
  else if (residual <= 2.7) niceStep = 2.5 * magnitude;
  else if (residual <= 5.5) niceStep = 5 * magnitude;
  else niceStep = 10 * magnitude;

  const domainMin = Math.floor(safeMin / niceStep) * niceStep;
  const domainMax = Math.ceil(safeMax / niceStep) * niceStep;

  const ticks = [];
  for (let v = domainMin; v <= domainMax + niceStep * 0.01; v += niceStep) {
    ticks.push(Math.round(v));
  }
  return { domainMin, domainMax, ticks };
}

function buildSmoothPath(points) {
  if (!points || points.length === 0) return '';
  if (points.length === 1) return `M ${points[0].x} ${points[0].y}`;
  if (points.length === 2) {
    return `M ${points[0].x} ${points[0].y} L ${points[1].x} ${points[1].y}`;
  }

  let d = `M ${points[0].x.toFixed(1)} ${points[0].y.toFixed(1)}`;
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[Math.max(0, i - 1)];
    const p1 = points[i];
    const p2 = points[i + 1];
    const p3 = points[Math.min(points.length - 1, i + 2)];

    const cp1x = p1.x + (p2.x - p0.x) / 6;
    const cp1y = p1.y + (p2.y - p0.y) / 6;
    const cp2x = p2.x - (p3.x - p1.x) / 6;
    const cp2y = p2.y - (p3.y - p1.y) / 6;

    d += ` C ${cp1x.toFixed(1)} ${cp1y.toFixed(1)}, ${cp2x.toFixed(1)} ${cp2y.toFixed(1)}, ${p2.x.toFixed(1)} ${p2.y.toFixed(1)}`;
  }
  return d;
}

/**
 * Gráfico combinado ejecutivo (Barras agrupadas Ingresos/Egresos + Curva Balance Neto)
 * con vista alternable de Volumen Dispensado (g), ejes limpios, toggles y tooltip interactivo.
 */
export function FinancialEvolutionChart({ data = [], escala = 'MENSUAL' }) {
  const uid = useId().replace(/:/g, '');
  const [modo, setModo] = useState('FINANZAS'); // FINANZAS | VOLUMEN
  const [hoveredIdx, setHoveredIdx] = useState(null);
  const [seriesVisibles, setSeriesVisibles] = useState({
    ingresos: true,
    egresos: true,
    neto: true,
  });

  const toggleSerie = (key) => {
    setSeriesVisibles((prev) => {
      const next = { ...prev, [key]: !prev[key] };
      if (!next.ingresos && !next.egresos && !next.neto) return prev;
      return next;
    });
  };

  const enriched = useMemo(
    () =>
      data.map((d) => {
        const ingresos = Number(d.ingresos || 0);
        const egresos = Number(d.egresos || 0);
        const neto = ingresos - egresos;
        const margenPct = ingresos > 0 ? Math.round((neto / ingresos) * 100) : 0;
        return {
          ...d,
          ingresos,
          egresos,
          neto,
          margenPct,
          gramosDispensados: Number(d.gramosDispensados || 0),
        };
      }),
    [data]
  );

  // Dimensiones SVG internas nítidas
  const W = 720;
  const H = 290;
  const padL = 62;
  const padR = 20;
  const padT = 20;
  const padB = 36;
  const plotW = W - padL - padR;
  const plotH = H - padT - padB;

  const { domainMin, domainMax, ticks } = useMemo(() => {
    if (modo === 'VOLUMEN') {
      const maxG = Math.max(20, ...enriched.map((d) => d.gramosDispensados));
      return computeNiceScale(0, maxG * 1.15, 4);
    }
    const vals = [];
    enriched.forEach((d) => {
      if (seriesVisibles.ingresos) vals.push(d.ingresos);
      if (seriesVisibles.egresos) vals.push(d.egresos);
      if (seriesVisibles.neto) vals.push(d.neto);
    });
    const maxV = Math.max(10000, ...vals);
    const minV = Math.min(0, ...vals);
    return computeNiceScale(minV < 0 ? minV * 1.15 : 0, maxV * 1.1, 4);
  }, [enriched, modo, seriesVisibles]);

  const yFor = (val) => {
    const range = domainMax - domainMin || 1;
    return padT + plotH - ((val - domainMin) / range) * plotH;
  };

  const zeroY = yFor(0);
  const count = Math.max(1, enriched.length);
  const stepX = plotW / count;
  const barWidth = Math.min(24, Math.max(12, stepX * 0.22));
  const barGap = 5;

  const netPoints = enriched.map((d, i) => ({
    x: padL + stepX * i + stepX / 2,
    y: yFor(d.neto),
  }));

  const volPoints = enriched.map((d, i) => ({
    x: padL + stepX * i + stepX / 2,
    y: yFor(d.gramosDispensados),
  }));

  const netLinePath = buildSmoothPath(netPoints);
  const volLinePath = buildSmoothPath(volPoints);
  const volAreaPath =
    volPoints.length > 0
      ? `${volLinePath} L ${volPoints[volPoints.length - 1].x.toFixed(1)} ${zeroY.toFixed(1)} L ${volPoints[0].x.toFixed(1)} ${zeroY.toFixed(1)} Z`
      : '';

  const activeIdx = hoveredIdx !== null && enriched[hoveredIdx] ? hoveredIdx : enriched.length - 1;
  const activeItem = enriched[activeIdx] || null;
  const tooltipLeftPct =
    hoveredIdx !== null ? ((padL + stepX * hoveredIdx + stepX / 2) / W) * 100 : 50;

  return (
    <div className="gchart-root">
      <div className="gchart-toolbar">
        {modo === 'FINANZAS' ? (
          <div className="gchart-legend" role="group" aria-label="Mostrar u ocultar series">
            <button
              type="button"
              className={`gchart-legend-pill ${seriesVisibles.ingresos ? 'is-on' : 'is-off'}`}
              aria-pressed={seriesVisibles.ingresos}
              onClick={() => toggleSerie('ingresos')}
            >
              <span className="gchart-swatch is-ingreso" />
              Ingresos
            </button>
            <button
              type="button"
              className={`gchart-legend-pill ${seriesVisibles.egresos ? 'is-on' : 'is-off'}`}
              aria-pressed={seriesVisibles.egresos}
              onClick={() => toggleSerie('egresos')}
            >
              <span className="gchart-swatch is-egreso" />
              Egresos
            </button>
            <button
              type="button"
              className={`gchart-legend-pill ${seriesVisibles.neto ? 'is-on' : 'is-off'}`}
              aria-pressed={seriesVisibles.neto}
              onClick={() => toggleSerie('neto')}
            >
              <span className="gchart-swatch is-neto-line" />
              Resultado Neto
            </button>
          </div>
        ) : (
          <div className="gchart-legend">
            <span className="gchart-legend-pill is-on is-static">
              <span className="gchart-swatch is-volumen" />
              Volumen dispensado (gramos)
            </span>
          </div>
        )}

        <div className="gchart-mode-switch" role="group" aria-label="Métrica del gráfico">
          <button
            type="button"
            className={`gchart-mode-btn ${modo === 'FINANZAS' ? 'is-active' : ''}`}
            aria-pressed={modo === 'FINANZAS'}
            onClick={() => setModo('FINANZAS')}
          >
            Flujo ARS ($)
          </button>
          <button
            type="button"
            className={`gchart-mode-btn ${modo === 'VOLUMEN' ? 'is-active' : ''}`}
            aria-pressed={modo === 'VOLUMEN'}
            onClick={() => setModo('VOLUMEN')}
          >
            Volumen (g)
          </button>
        </div>
      </div>

      <div
        className="gchart-stage"
        onMouseLeave={() => setHoveredIdx(null)}
      >
        <svg
          className="gchart-svg"
          viewBox={`0 0 ${W} ${H}`}
          role="img"
          aria-label={
            modo === 'FINANZAS'
              ? `Gráfico financiero ${escala === 'ANUAL' ? 'anual' : 'mensual'} de ingresos, egresos y balance neto`
              : `Gráfico de volumen dispensado en gramos`
          }
        >
          <defs>
            <linearGradient id={`ing-${uid}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#10B981" stopOpacity="0.95" />
              <stop offset="100%" stopColor="#059669" stopOpacity="0.72" />
            </linearGradient>
            <linearGradient id={`egr-${uid}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#F43F5E" stopOpacity="0.92" />
              <stop offset="100%" stopColor="#E11D48" stopOpacity="0.68" />
            </linearGradient>
            <linearGradient id={`vol-${uid}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#D4A359" stopOpacity="0.34" />
              <stop offset="100%" stopColor="#D4A359" stopOpacity="0.02" />
            </linearGradient>
          </defs>

          {/* Horizontal Gridlines & Y-Axis Ticks */}
          {ticks.map((t) => {
            const y = yFor(t);
            const isZero = t === 0;
            return (
              <g key={t}>
                <line
                  x1={padL}
                  x2={W - padR}
                  y1={y}
                  y2={y}
                  className={isZero ? 'gchart-zero-line' : 'gchart-grid-line'}
                />
                <text
                  x={padL - 10}
                  y={y + 4}
                  textAnchor="end"
                  className="gchart-axis-tick"
                >
                  {modo === 'VOLUMEN' ? `${t} g` : formatCompactArs(t)}
                </text>
              </g>
            );
          })}

          {/* Column Hover Highlight Bands */}
          {enriched.map((d, i) => {
            const colX = padL + stepX * i;
            const isHovered = hoveredIdx === i;
            return (
              <rect
                key={`band-${d.periodo || d.year || i}`}
                x={colX + 4}
                y={padT}
                width={Math.max(8, stepX - 8)}
                height={plotH}
                rx="8"
                className={`gchart-hover-band ${isHovered ? 'is-visible' : ''}`}
              />
            );
          })}

          {modo === 'FINANZAS' ? (
            <>
              {/* Grouped Bars (Ingresos & Egresos) */}
              {enriched.map((d, i) => {
                const centerX = padL + stepX * i + stepX / 2;
                const showIng = seriesVisibles.ingresos;
                const showEgr = seriesVisibles.egresos;
                const both = showIng && showEgr;
                const ingX = both ? centerX - barWidth - barGap / 2 : centerX - barWidth / 2;
                const egrX = both ? centerX + barGap / 2 : centerX - barWidth / 2;
                const ingTop = yFor(d.ingresos);
                const egrTop = yFor(d.egresos);
                const ingH = Math.max(0, zeroY - ingTop);
                const egrH = Math.max(0, zeroY - egrTop);
                const dimmed = hoveredIdx !== null && hoveredIdx !== i;

                return (
                  <g
                    key={`bars-${d.periodo || d.year || i}`}
                    className={dimmed ? 'gchart-dimmed' : ''}
                  >
                    {showIng && ingH > 0 && (
                      <rect
                        x={ingX}
                        y={ingTop}
                        width={barWidth}
                        height={ingH}
                        rx="5"
                        fill={`url(#ing-${uid})`}
                        className="gchart-bar"
                      />
                    )}
                    {showEgr && egrH > 0 && (
                      <rect
                        x={egrX}
                        y={egrTop}
                        width={barWidth}
                        height={egrH}
                        rx="5"
                        fill={`url(#egr-${uid})`}
                        className="gchart-bar"
                      />
                    )}
                  </g>
                );
              })}

              {/* Net Balance Smooth Curve & Nodes */}
              {seriesVisibles.neto && netPoints.length > 0 && (
                <g>
                  <path d={netLinePath} className="gchart-net-line" />
                  {netPoints.map((pt, i) => {
                    const isActive = hoveredIdx === i;
                    const isNeg = enriched[i].neto < 0;
                    return (
                      <circle
                        key={`net-pt-${i}`}
                        cx={pt.x}
                        cy={pt.y}
                        r={isActive ? 6 : 4.2}
                        className={`gchart-node ${isNeg ? 'is-neg' : 'is-net'} ${isActive ? 'is-active' : ''}`}
                      />
                    );
                  })}
                </g>
              )}
            </>
          ) : (
            /* Volumen Dispensado Area + Smooth Line */
            volPoints.length > 0 && (
              <g>
                <path d={volAreaPath} fill={`url(#vol-${uid})`} />
                <path d={volLinePath} className="gchart-vol-line" />
                {volPoints.map((pt, i) => {
                  const isActive = hoveredIdx === i;
                  return (
                    <circle
                      key={`vol-pt-${i}`}
                      cx={pt.x}
                      cy={pt.y}
                      r={isActive ? 6 : 4.2}
                      className={`gchart-node is-vol ${isActive ? 'is-active' : ''}`}
                    />
                  );
                })}
              </g>
            )
          )}

          {/* X-Axis Labels */}
          {enriched.map((d, i) => {
            const centerX = padL + stepX * i + stepX / 2;
            const isActive = hoveredIdx === i;
            return (
              <text
                key={`xlbl-${d.periodo || d.year || i}`}
                x={centerX}
                y={H - 10}
                textAnchor="middle"
                className={`gchart-x-label ${isActive ? 'is-active' : ''}`}
              >
                {d.label}
              </text>
            );
          })}

          {/* Transparent Interactive Hit Areas (Mouse + Keyboard) */}
          {enriched.map((d, i) => {
            const colX = padL + stepX * i;
            return (
              <rect
                key={`hit-${d.periodo || d.year || i}`}
                x={colX}
                y={padT}
                width={stepX}
                height={plotH + padB}
                fill="transparent"
                className="gchart-hit-target"
                tabIndex={0}
                role="button"
                aria-label={`${d.label}: Ingresos ${formatFullArs(d.ingresos)}, Egresos ${formatFullArs(d.egresos)}, Neto ${formatFullArs(d.neto)}, Dispensado ${d.gramosDispensados} g`}
                onMouseEnter={() => setHoveredIdx(i)}
                onFocus={() => setHoveredIdx(i)}
                onBlur={() => setHoveredIdx(null)}
              />
            );
          })}
        </svg>

        {/* Rich Floating Tooltip */}
        {hoveredIdx !== null && enriched[hoveredIdx] && (
          <div
            className={`gchart-tooltip ${tooltipLeftPct > 65 ? 'is-flip-left' : ''}`}
            style={{ left: `${Math.min(86, Math.max(14, tooltipLeftPct))}%` }}
            role="presentation"
          >
            <div className="gchart-tooltip-head">
              <strong>{enriched[hoveredIdx].label}</strong>
              {enriched[hoveredIdx].sociosActivos ? (
                <span className="gchart-tooltip-chip">
                  {enriched[hoveredIdx].sociosActivos} socios
                </span>
              ) : null}
            </div>
            {modo === 'FINANZAS' ? (
              <div className="gchart-tooltip-body">
                <div className="gchart-tooltip-row">
                  <span className="gchart-tooltip-lbl">
                    <span className="gchart-dot is-ingreso" /> Ingresos
                  </span>
                  <span className="gchart-tooltip-val is-pos">
                    {formatFullArs(enriched[hoveredIdx].ingresos)}
                  </span>
                </div>
                <div className="gchart-tooltip-row">
                  <span className="gchart-tooltip-lbl">
                    <span className="gchart-dot is-egreso" /> Egresos
                  </span>
                  <span className="gchart-tooltip-val is-neg">
                    {formatFullArs(-enriched[hoveredIdx].egresos)}
                  </span>
                </div>
                <div className="gchart-tooltip-divider" />
                <div className="gchart-tooltip-row is-strong">
                  <span className="gchart-tooltip-lbl">
                    <span className="gchart-dot is-neto" /> Resultado Neto
                  </span>
                  <span
                    className={`gchart-tooltip-val ${
                      enriched[hoveredIdx].neto >= 0 ? 'is-blue' : 'is-neg'
                    }`}
                  >
                    {enriched[hoveredIdx].neto >= 0 ? '+' : ''}
                    {formatFullArs(enriched[hoveredIdx].neto)}
                  </span>
                </div>
                <div className="gchart-tooltip-foot">
                  <span>Margen: {enriched[hoveredIdx].margenPct}%</span>
                  <span>Dispensado: {enriched[hoveredIdx].gramosDispensados} g</span>
                </div>
              </div>
            ) : (
              <div className="gchart-tooltip-body">
                <div className="gchart-tooltip-row is-strong">
                  <span className="gchart-tooltip-lbl">
                    <span className="gchart-dot is-volumen" /> Volumen
                  </span>
                  <span className="gchart-tooltip-val">
                    {enriched[hoveredIdx].gramosDispensados} g
                  </span>
                </div>
                <div className="gchart-tooltip-foot">
                  <span>Ingresos: {formatCompactArs(enriched[hoveredIdx].ingresos)}</span>
                  <span>Neto: {formatCompactArs(enriched[hoveredIdx].neto)}</span>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Period Telemetry Strip (updates live on hover or shows latest period) */}
      {activeItem && (
        <div className="gchart-summary-strip">
          <div className="gchart-summary-cell">
            <span className="gchart-summary-lbl">Período seleccionado</span>
            <strong className="gchart-summary-val">{activeItem.label}</strong>
          </div>
          <div className="gchart-summary-cell">
            <span className="gchart-summary-lbl">Ingresos</span>
            <strong className="gchart-summary-val is-pos">
              {formatFullArs(activeItem.ingresos)}
            </strong>
          </div>
          <div className="gchart-summary-cell">
            <span className="gchart-summary-lbl">Egresos</span>
            <strong className="gchart-summary-val is-neg">
              {formatFullArs(activeItem.egresos)}
            </strong>
          </div>
          <div className="gchart-summary-cell">
            <span className="gchart-summary-lbl">Neto / Margen</span>
            <strong
              className={`gchart-summary-val ${
                activeItem.neto >= 0 ? 'is-blue' : 'is-neg'
              }`}
            >
              {activeItem.neto >= 0 ? '+' : ''}
              {formatFullArs(activeItem.neto)} ({activeItem.margenPct}%)
            </strong>
          </div>
          <div className="gchart-summary-cell">
            <span className="gchart-summary-lbl">Dispensado</span>
            <strong className="gchart-summary-val">{activeItem.gramosDispensados} g</strong>
          </div>
        </div>
      )}
    </div>
  );
}

const DONUT_PALETTE = ['#10B981', '#D4A359', '#3B82F6', '#F43F5E', '#8B5CF6'];

/**
 * Gráfico Donut interactivo de Distribución de Egresos con centro dinámico y leyenda sincronizada.
 */
export function ExpenseDonutChart({ items = [] }) {
  const [activeCat, setActiveCat] = useState(null);

  const sorted = useMemo(
    () =>
      [...items]
        .sort((a, b) => b.monto - a.monto)
        .map((item, idx) => ({
          ...item,
          color: DONUT_PALETTE[idx % DONUT_PALETTE.length],
        })),
    [items]
  );

  const total = useMemo(
    () => sorted.reduce((acc, i) => acc + Number(i.monto || 0), 0),
    [sorted]
  );

  const radius = 56;
  const strokeWidth = 18;
  const circumference = 2 * Math.PI * radius;

  const segments = useMemo(() => {
    const positive = sorted.filter((s) => s.monto > 0);
    return positive.reduce(
      (acc, seg) => {
        const fraction = total > 0 ? seg.monto / total : 0;
        const rawLen = fraction * circumference;
        const gap = positive.length > 1 ? 3 : 0;
        const dashLen = Math.max(0, rawLen - gap);
        acc.list.push({
          ...seg,
          dashArray: `${dashLen.toFixed(2)} ${(circumference - dashLen).toFixed(2)}`,
          dashOffset: -acc.offset,
        });
        acc.offset += rawLen;
        return acc;
      },
      { list: [], offset: 0 }
    ).list;
  }, [sorted, total, circumference]);

  const activeItem = sorted.find((s) => s.cat === activeCat) || null;

  return (
    <div className="gdonut-root">
      <div className="gdonut-visual">
        <svg viewBox="0 0 156 156" className="gdonut-svg" role="img" aria-label="Distribución de egresos por categoría">
          <circle
            cx="78"
            cy="78"
            r={radius}
            fill="none"
            strokeWidth={strokeWidth}
            className="gdonut-track"
          />
          {segments.map((seg) => {
            const isHovered = activeCat === seg.cat;
            const isDimmed = activeCat !== null && !isHovered;
            return (
              <circle
                key={seg.cat}
                cx="78"
                cy="78"
                r={radius}
                fill="none"
                stroke={seg.color}
                strokeWidth={isHovered ? strokeWidth + 3 : strokeWidth}
                strokeDasharray={seg.dashArray}
                strokeDashoffset={seg.dashOffset}
                strokeLinecap="butt"
                transform="rotate(-90 78 78)"
                className={`gdonut-seg ${isDimmed ? 'is-dimmed' : ''}`}
                onMouseEnter={() => setActiveCat(seg.cat)}
                onMouseLeave={() => setActiveCat(null)}
              />
            );
          })}
        </svg>
        <div className="gdonut-center">
          <span className="gdonut-center-lbl">
            {activeItem ? activeItem.label : 'Total egresos'}
          </span>
          <strong className="gdonut-center-val">
            {formatCompactArs(activeItem ? activeItem.monto : total)}
          </strong>
          {activeItem ? (
            <span className="gdonut-center-pct" style={{ color: activeItem.color }}>
              {activeItem.pct}% del total
            </span>
          ) : (
            <span className="gdonut-center-pct">{segments.length} rubros</span>
          )}
        </div>
      </div>

      <div className="gdonut-list">
        {sorted.map((item) => {
          const isHovered = activeCat === item.cat;
          const isZero = item.monto <= 0;
          return (
            <div
              key={item.cat}
              className={`gdonut-row ${isHovered ? 'is-hovered' : ''} ${isZero ? 'is-zero' : ''}`}
              onMouseEnter={() => !isZero && setActiveCat(item.cat)}
              onMouseLeave={() => setActiveCat(null)}
            >
              <div className="gdonut-row-top">
                <span className="gdonut-row-label">
                  <span className="gdonut-dot" style={{ backgroundColor: item.color }} />
                  {item.label}
                </span>
                <span className="gdonut-row-amount">
                  {formatFullArs(item.monto)}
                  <span className="gdonut-row-pct">{item.pct}%</span>
                </span>
              </div>
              <div className="gdonut-bar-track">
                <div
                  className="gdonut-bar-fill"
                  style={{
                    width: `${item.pct}%`,
                    backgroundColor: item.color,
                  }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

/**
 * Gráfico clínico longitudinal EVA (0–10) para HCE del Portal Médico.
 */
export function ClinicalEvaChart({ data = [] }) {
  const [hoveredIdx, setHoveredIdx] = useState(null);
  const [visible, setVisible] = useState({
    dolor: true,
    sueno: true,
    ansiedad: true,
  });

  const pointsData = useMemo(() => data.slice(-6), [data]);

  const toggle = (key) => {
    setVisible((prev) => {
      const next = { ...prev, [key]: !prev[key] };
      if (!next.dolor && !next.sueno && !next.ansiedad) return prev;
      return next;
    });
  };

  if (pointsData.length === 0) {
    return (
      <p className="admin-cell-sub" style={{ padding: '12px 0' }}>
        Aún no hay mediciones EVA registradas. Guardá una consulta para iniciar la curva comparativa.
      </p>
    );
  }

  const W = 560;
  const H = 205;
  const padL = 34;
  const padR = 20;
  const padT = 14;
  const padB = 30;
  const plotW = W - padL - padR;
  const plotH = H - padT - padB;

  const yFor = (v) => padT + plotH - (Math.min(10, Math.max(0, Number(v || 0))) / 10) * plotH;
  const xFor = (i) =>
    pointsData.length === 1
      ? padL + plotW / 2
      : padL + (i / (pointsData.length - 1)) * plotW;

  const dolorPts = pointsData.map((d, i) => ({ x: xFor(i), y: yFor(d.dolor) }));
  const suenoPts = pointsData.map((d, i) => ({ x: xFor(i), y: yFor(d.sueno) }));
  const ansPts = pointsData.map((d, i) => ({ x: xFor(i), y: yFor(d.ansiedad) }));

  const first = pointsData[0];
  const last = pointsData[pointsData.length - 1];
  const deltaDolor = Number(last.dolor || 0) - Number(first.dolor || 0);
  const deltaSueno = Number(last.sueno || 0) - Number(first.sueno || 0);
  const deltaAns = Number(last.ansiedad || 0) - Number(first.ansiedad || 0);

  const tooltipLeftPct =
    hoveredIdx !== null ? (xFor(hoveredIdx) / W) * 100 : 50;

  return (
    <div className="gchart-root gchart-eva-root">
      <div className="gchart-toolbar">
        <div className="gchart-legend" role="group" aria-label="Series EVA">
          <button
            type="button"
            className={`gchart-legend-pill ${visible.dolor ? 'is-on' : 'is-off'}`}
            aria-pressed={visible.dolor}
            onClick={() => toggle('dolor')}
          >
            <span className="gchart-swatch is-egreso" />
            Dolor ({last.dolor}/10)
          </button>
          <button
            type="button"
            className={`gchart-legend-pill ${visible.sueno ? 'is-on' : 'is-off'}`}
            aria-pressed={visible.sueno}
            onClick={() => toggle('sueno')}
          >
            <span className="gchart-swatch is-ingreso" />
            Sueño ({last.sueno}/10)
          </button>
          <button
            type="button"
            className={`gchart-legend-pill ${visible.ansiedad ? 'is-on' : 'is-off'}`}
            aria-pressed={visible.ansiedad}
            onClick={() => toggle('ansiedad')}
          >
            <span className="gchart-swatch is-neto-line" />
            Ansiedad ({last.ansiedad}/10)
          </button>
        </div>

        {pointsData.length > 1 && (
          <div className="gchart-eva-deltas">
            <span className={`gchart-delta-chip ${deltaDolor <= 0 ? 'is-good' : 'is-warn'}`}>
              Dolor {deltaDolor > 0 ? `+${deltaDolor}` : deltaDolor}
            </span>
            <span className={`gchart-delta-chip ${deltaSueno >= 0 ? 'is-good' : 'is-warn'}`}>
              Sueño {deltaSueno > 0 ? `+${deltaSueno}` : deltaSueno}
            </span>
            <span className={`gchart-delta-chip ${deltaAns <= 0 ? 'is-good' : 'is-warn'}`}>
              Ansiedad {deltaAns > 0 ? `+${deltaAns}` : deltaAns}
            </span>
          </div>
        )}
      </div>

      <div className="gchart-stage" onMouseLeave={() => setHoveredIdx(null)}>
        <svg viewBox={`0 0 ${W} ${H}`} className="gchart-svg" role="img" aria-label="Curva clínica longitudinal de escalas EVA 0 a 10">
          {[0, 2, 4, 6, 8, 10].map((tick) => {
            const y = yFor(tick);
            return (
              <g key={tick}>
                <line
                  x1={padL}
                  x2={W - padR}
                  y1={y}
                  y2={y}
                  className={tick === 0 ? 'gchart-zero-line' : 'gchart-grid-line'}
                />
                <text x={padL - 8} y={y + 3.5} textAnchor="end" className="gchart-axis-tick">
                  {tick}
                </text>
              </g>
            );
          })}

          {hoveredIdx !== null && (
            <line
              x1={xFor(hoveredIdx)}
              x2={xFor(hoveredIdx)}
              y1={padT}
              y2={padT + plotH}
              className="gchart-crosshair"
            />
          )}

          {visible.dolor && (
            <g>
              {dolorPts.length > 1 && (
                <path d={buildSmoothPath(dolorPts)} className="gchart-eva-line is-dolor" />
              )}
              {dolorPts.map((pt, i) => (
                <circle
                  key={`d-${i}`}
                  cx={pt.x}
                  cy={pt.y}
                  r={hoveredIdx === i ? 5.5 : 3.8}
                  className="gchart-node is-neg"
                />
              ))}
            </g>
          )}

          {visible.sueno && (
            <g>
              {suenoPts.length > 1 && (
                <path d={buildSmoothPath(suenoPts)} className="gchart-eva-line is-sueno" />
              )}
              {suenoPts.map((pt, i) => (
                <circle
                  key={`s-${i}`}
                  cx={pt.x}
                  cy={pt.y}
                  r={hoveredIdx === i ? 5.5 : 3.8}
                  className="gchart-node is-pos"
                />
              ))}
            </g>
          )}

          {visible.ansiedad && (
            <g>
              {ansPts.length > 1 && (
                <path d={buildSmoothPath(ansPts)} className="gchart-eva-line is-ansiedad" />
              )}
              {ansPts.map((pt, i) => (
                <circle
                  key={`a-${i}`}
                  cx={pt.x}
                  cy={pt.y}
                  r={hoveredIdx === i ? 5.5 : 3.8}
                  className="gchart-node is-net"
                />
              ))}
            </g>
          )}

          {pointsData.map((d, i) => (
            <g key={`x-${i}`}>
              <text
                x={xFor(i)}
                y={H - 8}
                textAnchor="middle"
                className={`gchart-x-label ${hoveredIdx === i ? 'is-active' : ''}`}
              >
                {d.fecha}
              </text>
              <rect
                x={xFor(i) - 28}
                y={padT}
                width={56}
                height={plotH + padB}
                fill="transparent"
                className="gchart-hit-target"
                tabIndex={0}
                onMouseEnter={() => setHoveredIdx(i)}
                onFocus={() => setHoveredIdx(i)}
                onBlur={() => setHoveredIdx(null)}
              />
            </g>
          ))}
        </svg>

        {hoveredIdx !== null && pointsData[hoveredIdx] && (
          <div
            className={`gchart-tooltip ${tooltipLeftPct > 65 ? 'is-flip-left' : ''}`}
            style={{ left: `${Math.min(84, Math.max(16, tooltipLeftPct))}%` }}
            role="presentation"
          >
            <div className="gchart-tooltip-head">
              <strong>Consulta {pointsData[hoveredIdx].fecha}</strong>
            </div>
            <div className="gchart-tooltip-body">
              <div className="gchart-tooltip-row">
                <span className="gchart-tooltip-lbl">
                  <span className="gchart-dot is-egreso" /> Dolor
                </span>
                <span className="gchart-tooltip-val">{pointsData[hoveredIdx].dolor} / 10</span>
              </div>
              <div className="gchart-tooltip-row">
                <span className="gchart-tooltip-lbl">
                  <span className="gchart-dot is-ingreso" /> Sueño
                </span>
                <span className="gchart-tooltip-val">{pointsData[hoveredIdx].sueno} / 10</span>
              </div>
              <div className="gchart-tooltip-row">
                <span className="gchart-tooltip-lbl">
                  <span className="gchart-dot is-neto" /> Ansiedad
                </span>
                <span className="gchart-tooltip-val">{pointsData[hoveredIdx].ansiedad} / 10</span>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
