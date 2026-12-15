import { useState, useRef, useEffect, useMemo, useCallback } from 'react';
import { Link } from 'react-router-dom';
import AdminShell from '../../components/AdminShell';
import AdminPagination from '../../components/AdminPagination';
import { useAdmin } from '../../data/adminContext';

const LOGISTICA_PER_PAGE = 5;

const MOBILE_SECTIONS = [
  { id: 'LOGISTICA', tabId: 'tab-logistica', label: 'Entregas' },
  { id: 'AUDITORIA', tabId: 'tab-auditoria', label: 'Auditoría' },
  { id: 'INDICADORES', tabId: 'tab-indicadores', label: 'Indicadores' },
];

const MONTH_NAMES_ES = [
  'Enero',
  'Febrero',
  'Marzo',
  'Abril',
  'Mayo',
  'Junio',
  'Julio',
  'Agosto',
  'Septiembre',
  'Octubre',
  'Noviembre',
  'Diciembre',
];

function formatPeriodLabel(ym) {
  if (!ym || ym === 'TODOS') return 'Todos los períodos';
  const [y, m] = ym.split('-');
  const idx = Number.parseInt(m, 10) - 1;
  return `${MONTH_NAMES_ES[idx] || m} ${y}`;
}

function escapeCsvCell(raw) {
  const str = raw == null ? '' : String(raw);
  const neutralized = /^[=+\-@\t\r]/.test(str) ? `'${str}` : str;
  return `"${neutralized.replace(/"/g, '""')}"`;
}

function escapeHtml(raw) {
  return String(raw ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export default function AdminLogistica() {
  const { pedidos, lotes, socios, actualizarEstadoPedido, abrirRemitoPdf, notify } = useAdmin();
  const [periodoFiltro, setPeriodoFiltro] = useState('TODOS');
  const [remitoSeleccionado, setRemitoSeleccionado] = useState(pedidos[0]?.remito || '');
  const [isCompactLayout, setIsCompactLayout] = useState(
    () => typeof window !== 'undefined' && window.matchMedia('(max-width: 768px)').matches
  );
  const [mobileSection, setMobileSection] = useState('LOGISTICA');
  const [mobileFiltro, setMobileFiltro] = useState('TODOS');
  const [paginaRuta, setPaginaRuta] = useState(1);
  const [pendingSlideIdx, setPendingSlideIdx] = useState(null);
  const [carouselAnnouncement, setCarouselAnnouncement] = useState('');

  const tabRefs = useRef({});
  const trackRef = useRef(null);
  const prevBtnRef = useRef(null);
  const nextBtnRef = useRef(null);
  const settledIdxRef = useRef(null);
  const activeIdxRef = useRef(0);

  useEffect(() => {
    const mql = window.matchMedia('(max-width: 768px)');
    const onChange = (e) => setIsCompactLayout(e.matches);
    mql.addEventListener('change', onChange);
    return () => mql.removeEventListener('change', onChange);
  }, []);

  const isPedidoAbierto = (p) => p.estado !== 'ENTREGADO' && p.estado !== 'CANCELADO';
  const getEstadoPill = (estado) => {
    if (estado === 'ENTREGADO') return { cls: 'admin-pill-green', label: '✔ ENTREGADO' };
    if (estado === 'CANCELADO') return { cls: 'admin-pill-danger', label: '✕ CANCELADO' };
    if (estado === 'EN CAMINO') return { cls: 'admin-pill-gold', label: '● EN CAMINO' };
    return { cls: 'admin-pill-cream', label: `● ${estado}` };
  };

  const periodosDisponibles = useMemo(() => {
    const set = new Set([new Date().toISOString().slice(0, 7)]);
    for (const p of pedidos) {
      if (typeof p.createdAt === 'string' && /^\d{4}-\d{2}/.test(p.createdAt)) {
        set.add(p.createdAt.slice(0, 7));
      } else if (p.createdAt instanceof Date) {
        set.add(p.createdAt.toISOString().slice(0, 7));
      }
    }
    return [...set].sort((a, b) => b.localeCompare(a));
  }, [pedidos]);

  const pedidosFiltrados = useMemo(() => {
    if (periodoFiltro === 'TODOS') return pedidos;
    return pedidos.filter((p) => {
      const ym =
        typeof p.createdAt === 'string'
          ? p.createdAt.slice(0, 7)
          : p.createdAt instanceof Date
            ? p.createdAt.toISOString().slice(0, 7)
            : '';
      return ym === periodoFiltro;
    });
  }, [pedidos, periodoFiltro]);

  const periodoLabel = formatPeriodLabel(periodoFiltro);

  const pedidoActivo =
    pedidosFiltrados.find((p) => p.remito === remitoSeleccionado) || pedidosFiltrados[0] || null;
  const pendientesCount = pedidosFiltrados.filter(isPedidoAbierto).length;
  const pagRutaSegura = Math.min(
    paginaRuta,
    Math.max(1, Math.ceil(pedidosFiltrados.length / LOGISTICA_PER_PAGE)),
  );
  const pedidosPaginados = pedidosFiltrados.slice(
    (pagRutaSegura - 1) * LOGISTICA_PER_PAGE,
    pagRutaSegura * LOGISTICA_PER_PAGE,
  );

  const metrics = useMemo(() => {
    const noCancelados = pedidosFiltrados.filter((p) => p.estado !== 'CANCELADO');
    const entregados = noCancelados.filter((p) => p.estado === 'ENTREGADO').length;
    const cancelados = pedidosFiltrados.length - noCancelados.length;
    const gramosTotales = noCancelados.reduce(
      (acc, p) => acc + (Number(p.totalGramos) || 0),
      0,
    );
    const sociosConRetiros = new Set(noCancelados.map((p) => p.socioId).filter(Boolean)).size;
    const promedioPorSocio =
      sociosConRetiros > 0 ? Math.round(gramosTotales / sociosConRetiros) : 0;
    const pctEntregados =
      noCancelados.length > 0 ? Math.round((entregados / noCancelados.length) * 100) : 0;

    const lotesConCoa = lotes.filter((l) => Boolean(l.informePdf)).length;
    const pctCoa = lotes.length > 0 ? Math.round((lotesConCoa / lotes.length) * 100) : 0;
    const reprocannVigentes = socios.filter((s) => s.reprocannEstado === 'APROBADO').length;

    const refDate =
      periodoFiltro !== 'TODOS' && /^\d{4}-\d{2}$/.test(periodoFiltro)
        ? new Date(Number(periodoFiltro.slice(0, 4)), Number(periodoFiltro.slice(5, 7)), 0)
        : new Date(new Date().getFullYear(), new Date().getMonth() + 1, 0);
    const cierreMesLabel = refDate.toLocaleDateString('es-AR', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });

    return {
      noCanceladosCount: noCancelados.length,
      entregados,
      cancelados,
      gramosTotales,
      promedioPorSocio,
      pctEntregados,
      lotesConCoa,
      pctCoa,
      reprocannVigentes,
      cierreMesLabel,
    };
  }, [pedidosFiltrados, lotes, socios, periodoFiltro]);

  const exportarLibroDispensacionesCsv = () => {
    const header =
      'Remito,Fecha,SocioID,Socio,DNI,Estado,Modalidad,Barrio,Domicilio,Contenido,Lote,Precinto,Gramos,ExcedenteARS';
    const rows = pedidosFiltrados.map((p) =>
      [
        escapeCsvCell(p.remito),
        escapeCsvCell(p.fecha || ''),
        escapeCsvCell(p.socioId || ''),
        escapeCsvCell(p.socioNombre || ''),
        escapeCsvCell(p.dni || ''),
        escapeCsvCell(p.estado || ''),
        escapeCsvCell(p.modalidad || ''),
        escapeCsvCell(p.barrio || ''),
        escapeCsvCell(p.domicilio || ''),
        escapeCsvCell(p.contenido || ''),
        escapeCsvCell(p.lote || ''),
        escapeCsvCell(p.precinto || ''),
        Number(p.totalGramos) || 0,
        Number(p.excedenteArs) || 0,
      ].join(','),
    );
    try {
      const blob = new Blob([[header, ...rows].join('\n')], {
        type: 'text/csv;charset=utf-8;',
      });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `Gekko_Libro_Dispensaciones_${periodoFiltro}.csv`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);
      notify(`✔ Libro de dispensaciones exportado (${pedidosFiltrados.length} registros)`);
    } catch {
      notify('No se pudo descargar el CSV del libro de dispensaciones', 'error');
    }
  };

  const imprimirHojaDeRuta = () => {
    const win = window.open('', '_blank', 'width=960,height=720');
    if (!win) {
      notify('Permití las ventanas emergentes para imprimir la hoja de ruta', 'warning');
      return;
    }
    const rowsHtml = pedidosFiltrados
      .map(
        (p) => `
          <tr>
            <td><strong>${escapeHtml(p.remito)}</strong><br/><small>${escapeHtml(p.fecha)}</small></td>
            <td>${escapeHtml(p.socioNombre)}<br/><small>DNI ${escapeHtml(p.dni)}</small></td>
            <td>${escapeHtml(p.domicilio)}<br/><small>${escapeHtml(p.barrio)} · ${escapeHtml(p.franja)}</small></td>
            <td>${escapeHtml(p.contenido)}<br/><small>Lote ${escapeHtml(p.lote)} · Precinto ${escapeHtml(p.precinto)}</small></td>
            <td>${escapeHtml(p.estado)}</td>
          </tr>`,
      )
      .join('');
    win.document.write(`<!doctype html>
<html lang="es">
<head>
  <meta charset="utf-8" />
  <title>Hoja de Ruta — Gekko Club Social (${escapeHtml(periodoLabel)})</title>
  <style>
    body { font-family: Arial, sans-serif; color: #111827; padding: 24px; }
    h1 { margin: 0 0 4px; font-size: 18px; }
    p { margin: 0 0 16px; color: #4b5563; font-size: 13px; }
    table { width: 100%; border-collapse: collapse; font-size: 12px; }
    th, td { border: 1px solid #d1d5db; padding: 8px; text-align: left; vertical-align: top; }
    th { background: #f3f4f6; font-weight: 700; }
    @media print { body { padding: 0; } }
  </style>
</head>
<body>
  <h1>Gekko Club Social · Hoja de Ruta y Dispensaciones (${escapeHtml(periodoLabel)})</h1>
  <p>${pedidosFiltrados.length} envíos/retiros · ${metrics.gramosTotales} g totales · Amparo Ley 27.350</p>
  <table>
    <thead>
      <tr>
        <th>Remito</th>
        <th>Asociado</th>
        <th>Destino / Franja</th>
        <th>Contenido &amp; Precinto</th>
        <th>Estado</th>
      </tr>
    </thead>
    <tbody>${rowsHtml || '<tr><td colspan="5">Sin registros en este período.</td></tr>'}</tbody>
  </table>
  <script>window.onload = function(){ window.print(); };</script>
</body>
</html>`);
    win.document.close();
  };

  const pedidosCarousel = useMemo(
    () =>
      mobileFiltro === 'PENDIENTES'
        ? pedidosFiltrados.filter(isPedidoAbierto)
        : pedidosFiltrados,
    [pedidosFiltrados, mobileFiltro],
  );

  const activeCarouselIdx = useMemo(() => {
    if (pedidosCarousel.length === 0) return 0;
    const idx = pedidosCarousel.findIndex((p) => p.remito === remitoSeleccionado);
    return idx >= 0 ? idx : 0;
  }, [pedidosCarousel, remitoSeleccionado]);

  useEffect(() => {
    activeIdxRef.current = activeCarouselIdx;
  }, [activeCarouselIdx]);

  const selectMobileTab = (sectionId) => {
    setMobileSection(sectionId);
    const btn = tabRefs.current[sectionId];
    btn?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  };

  const handleTabKeyDown = (e, currentIdx) => {
    let nextIdx = null;
    if (e.key === 'ArrowRight') nextIdx = (currentIdx + 1) % MOBILE_SECTIONS.length;
    else if (e.key === 'ArrowLeft') nextIdx = (currentIdx - 1 + MOBILE_SECTIONS.length) % MOBILE_SECTIONS.length;
    else if (e.key === 'Home') nextIdx = 0;
    else if (e.key === 'End') nextIdx = MOBILE_SECTIONS.length - 1;
    if (nextIdx === null) return;

    e.preventDefault();
    const target = MOBILE_SECTIONS[nextIdx];
    selectMobileTab(target.id);
    tabRefs.current[target.id]?.focus();
  };

  const announceSlide = useCallback((list, idx) => {
    const item = list[idx];
    if (!item) return;
    setCarouselAnnouncement(`Envío ${idx + 1} de ${list.length}: ${item.remito}, ${item.socioNombre}`);
  }, []);

  const goToSlide = useCallback(
    (rawIdx, { redirectDisabledFocus = false } = {}) => {
      const track = trackRef.current;
      if (!track || pedidosCarousel.length === 0) return;

      const idx = Math.max(0, Math.min(rawIdx, pedidosCarousel.length - 1));
      const slide = track.children[idx];
      if (slide) {
        const targetLeft = slide.offsetLeft - (track.clientWidth - slide.offsetWidth) / 2;
        track.scrollTo({ left: Math.max(0, targetLeft) });
      }

      const targetPedido = pedidosCarousel[idx];
      if (targetPedido) {
        setRemitoSeleccionado(targetPedido.remito);
      }
      setPendingSlideIdx(null);
      if (settledIdxRef.current !== idx) {
        settledIdxRef.current = idx;
        announceSlide(pedidosCarousel, idx);
      }

      if (redirectDisabledFocus) {
        if (idx === 0 && document.activeElement === prevBtnRef.current) {
          nextBtnRef.current?.focus();
        } else if (idx === pedidosCarousel.length - 1 && document.activeElement === nextBtnRef.current) {
          prevBtnRef.current?.focus();
        }
      }
    },
    [pedidosCarousel, announceSlide]
  );

  // Sync horizontal snap target in real time with Remito Oficial preview on mobile
  useEffect(() => {
    if (!isCompactLayout || mobileSection !== 'LOGISTICA') return;
    const track = trackRef.current;
    if (!track || pedidosCarousel.length === 0) return;

    const findClosestIndex = () => {
      const slides = [...track.children];
      if (slides.length === 0) return 0;
      const containerCenter = track.scrollLeft + track.clientWidth / 2;
      let closest = 0;
      let minDist = Infinity;
      slides.forEach((el, idx) => {
        const itemCenter = el.offsetLeft + el.offsetWidth / 2;
        const dist = Math.abs(containerCenter - itemCenter);
        if (dist < minDist) {
          minDist = dist;
          closest = idx;
        }
      });
      return closest;
    };

    const settleToIndex = (idx) => {
      const target = pedidosCarousel[idx];
      setPendingSlideIdx(null);
      if (!target) return;
      setRemitoSeleccionado((prev) => (prev === target.remito ? prev : target.remito));
      if (settledIdxRef.current !== null && settledIdxRef.current !== idx) {
        announceSlide(pedidosCarousel, idx);
      }
      settledIdxRef.current = idx;
    };

    if (settledIdxRef.current === null) {
      const startIdx = activeIdxRef.current;
      const initialSlide = track.children[startIdx];
      if (initialSlide && startIdx > 0) {
        const initLeft = initialSlide.offsetLeft - (track.clientWidth - initialSlide.offsetWidth) / 2;
        track.scrollTo({ left: Math.max(0, initLeft), behavior: 'instant' });
      }
      settledIdxRef.current = findClosestIndex();
    }

    if ('onscrollsnapchanging' in HTMLElement.prototype) {
      const onSnapChanging = (event) => {
        const slides = [...track.children];
        const idx = slides.indexOf(event.snapTargetInline);
        if (idx >= 0) setPendingSlideIdx(idx);
      };
      const onSnapChange = (event) => {
        const slides = [...track.children];
        const idx = slides.indexOf(event.snapTargetInline);
        settleToIndex(idx >= 0 ? idx : findClosestIndex());
      };

      track.addEventListener('scrollsnapchanging', onSnapChanging);
      track.addEventListener('scrollsnapchange', onSnapChange);
      return () => {
        track.removeEventListener('scrollsnapchanging', onSnapChanging);
        track.removeEventListener('scrollsnapchange', onSnapChange);
      };
    }

    // Fallback para navegadores sin scrollsnapchanging/scrollsnapchange (Firefox / Safari)
    let rafId = null;
    let settleTimer = null;
    const supportsScrollEnd = 'onscrollend' in HTMLElement.prototype;

    const onScroll = () => {
      if (!rafId) {
        rafId = requestAnimationFrame(() => {
          rafId = null;
          setPendingSlideIdx(findClosestIndex());
        });
      }
      if (!supportsScrollEnd) {
        clearTimeout(settleTimer);
        settleTimer = setTimeout(() => settleToIndex(findClosestIndex()), 110);
      }
    };

    const onScrollEnd = () => {
      clearTimeout(settleTimer);
      settleToIndex(findClosestIndex());
    };

    track.addEventListener('scroll', onScroll, { passive: true });
    if (supportsScrollEnd) {
      track.addEventListener('scrollend', onScrollEnd);
    }

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      clearTimeout(settleTimer);
      track.removeEventListener('scroll', onScroll);
      if (supportsScrollEnd) {
        track.removeEventListener('scrollend', onScrollEnd);
      }
    };
  }, [isCompactLayout, mobileSection, pedidosCarousel, announceSlide]);

  const handleMobileFilterChange = (nextFilter) => {
    setMobileFiltro(nextFilter);
    setPendingSlideIdx(null);
    const nextList =
      nextFilter === 'PENDIENTES'
        ? pedidosFiltrados.filter(isPedidoAbierto)
        : pedidosFiltrados;
    if (nextList[0]) {
      setRemitoSeleccionado(nextList[0].remito);
      settledIdxRef.current = 0;
    }
    requestAnimationFrame(() => {
      trackRef.current?.scrollTo({ left: 0 });
    });
  };

  return (
    <AdminShell>
      <section className="admin-banner">
        <div className="admin-banner-info">
          <h1 className="admin-title">Envíos &amp; Trazabilidad</h1>
          <p className="admin-subtitle">
            {pedidosFiltrados.length} Envíos/Retiros ({periodoLabel}) • {pendientesCount} abiertos en curso
          </p>
        </div>
        <div className="admin-banner-actions">
          <select
            className="admin-select"
            style={{ width: 'auto', minWidth: 165 }}
            aria-label="Filtrar logística por período"
            value={periodoFiltro}
            onChange={(e) => {
              setPeriodoFiltro(e.target.value);
              setPaginaRuta(1);
            }}
          >
            <option value="TODOS">Todos los períodos</option>
            {periodosDisponibles.map((ym) => (
              <option key={ym} value={ym}>
                {formatPeriodLabel(ym)}
              </option>
            ))}
          </select>
          <button
            type="button"
            className="admin-btn admin-btn-ghost-dark"
            onClick={exportarLibroDispensacionesCsv}
          >
            Exportar Libro (CSV)
          </button>
          <button
            type="button"
            className="admin-btn admin-btn-gold"
            onClick={imprimirHojaDeRuta}
          >
            Imprimir Hoja de Ruta ({pedidosFiltrados.length})
          </button>
        </div>
      </section>

      {isCompactLayout && (
        <div className="admin-logistica-tablist" role="tablist" aria-label="Secciones de logística">
          {MOBILE_SECTIONS.map((sec, idx) => {
            const isSelected = mobileSection === sec.id;
            const label = sec.id === 'LOGISTICA' ? `Entregas (${pedidosFiltrados.length})` : sec.label;
            return (
              <button
                key={sec.id}
                ref={(el) => {
                  tabRefs.current[sec.id] = el;
                }}
                type="button"
                role="tab"
                id={sec.tabId}
                tabIndex={isSelected ? 0 : -1}
                aria-selected={isSelected}
                className="admin-logistica-tab"
                onClick={() => selectMobileTab(sec.id)}
                onKeyDown={(e) => handleTabKeyDown(e, idx)}
              >
                {label}
              </button>
            );
          })}
        </div>
      )}

      <div className="admin-grid-split admin-grid-split-wide">
        {/* Fila 1 Columna 1: Hoja de Ruta (Tabla Desktop / Carrusel Mobile sincronizado) */}
        <section
          className="admin-card"
          aria-labelledby={isCompactLayout ? 'tab-logistica' : 'ruta-title'}
          role={isCompactLayout ? 'tabpanel' : undefined}
          hidden={isCompactLayout && mobileSection !== 'LOGISTICA'}
        >
          <div className="admin-card-head">
            <div>
              <p className="admin-eyebrow">1. Logística Segura en CABA • Franja Vespertina</p>
              <h2 id="ruta-title" className="admin-card-title">
                Hoja de Ruta Activa &amp; Estado de Entregas
              </h2>
            </div>
            <Link to="/admin/operativo" className="admin-btn admin-btn-dark admin-btn-sm">
              Abrir Escáner QR Cadete →
            </Link>
          </div>

          {isCompactLayout ? (
            <section className="admin-ruta-carousel" aria-roledescription="carousel" aria-label="Entregas en hoja de ruta">
              <div className="admin-ruta-toolbar">
                <div className="admin-ruta-filters" role="group" aria-label="Filtrar entregas">
                  <button
                    type="button"
                    className="admin-ruta-filter-btn"
                    aria-pressed={mobileFiltro === 'TODOS'}
                    onClick={() => handleMobileFilterChange('TODOS')}
                  >
                    Todos ({pedidosFiltrados.length})
                  </button>
                  <button
                    type="button"
                    className="admin-ruta-filter-btn"
                    aria-pressed={mobileFiltro === 'PENDIENTES'}
                    onClick={() => handleMobileFilterChange('PENDIENTES')}
                  >
                    Pendientes ({pendientesCount})
                  </button>
                </div>

                {pedidosCarousel.length > 0 && (
                  <div className="admin-ruta-controls">
                    <button
                      ref={prevBtnRef}
                      type="button"
                      className="admin-ruta-nav-btn"
                      aria-label="Entrega anterior"
                      disabled={activeCarouselIdx <= 0}
                      onClick={() => goToSlide(activeCarouselIdx - 1, { redirectDisabledFocus: true })}
                    >
                      ‹
                    </button>
                    <span className="admin-ruta-counter" aria-hidden="true">
                      {activeCarouselIdx + 1} / {pedidosCarousel.length}
                    </span>
                    <button
                      ref={nextBtnRef}
                      type="button"
                      className="admin-ruta-nav-btn"
                      aria-label="Siguiente entrega"
                      disabled={activeCarouselIdx >= pedidosCarousel.length - 1}
                      onClick={() => goToSlide(activeCarouselIdx + 1, { redirectDisabledFocus: true })}
                    >
                      ›
                    </button>
                  </div>
                )}
              </div>

              {pedidosCarousel.length === 0 ? (
                <div className="admin-row-card">
                  <div>
                    <span className="admin-cell-main">✔ Todas las entregas fueron confirmadas</span>
                    <span className="admin-cell-sub">No quedan envíos pendientes en la franja actual.</span>
                  </div>
                  <button
                    type="button"
                    className="admin-btn admin-btn-dark admin-btn-sm"
                    onClick={() => handleMobileFilterChange('TODOS')}
                  >
                    Ver todas ({pedidosFiltrados.length})
                  </button>
                </div>
              ) : (
                <>
                  <div ref={trackRef} className="admin-ruta-track" tabIndex={0} role="group" aria-label="Envíos">
                    {pedidosCarousel.map((p, idx) => {
                      const isActive = idx === activeCarouselIdx;
                      const isPending = pendingSlideIdx === idx && !isActive;
                      return (
                        <article
                          key={p.remito}
                          role="group"
                          aria-roledescription="slide"
                          aria-label={`${idx + 1} de ${pedidosCarousel.length}`}
                          className={`admin-ruta-slide ${isActive ? 'is-active' : ''} ${isPending ? 'is-pending' : ''}`}
                          onClick={() => goToSlide(idx)}
                        >
                          <div className="admin-ruta-slide-head">
                            <div className="admin-ruta-slide-top">
                              <span className="admin-ruta-remito-code">{p.remito}</span>
                              <span className={`admin-pill ${getEstadoPill(p.estado).cls}`}>
                                {getEstadoPill(p.estado).label}
                              </span>
                            </div>
                            <span className="admin-cell-main">{p.socioNombre}</span>
                            <span className="admin-cell-sub">{p.reprocann}</span>
                          </div>

                          <div className="admin-ruta-slide-body">
                            <div className="admin-ruta-slide-row">
                              <span className="admin-ruta-slide-lbl">Domicilio CABA</span>
                              <span className="admin-cell-main">{p.domicilio}</span>
                              <span className="admin-cell-sub">
                                {p.barrio} • {p.franja}
                              </span>
                            </div>

                            <div className="admin-ruta-slide-row">
                              <span className="admin-ruta-slide-lbl">Contenido &amp; Lote</span>
                              <span className="admin-cell-main">{p.contenido}</span>
                              <span className="admin-cell-sub" style={{ color: 'var(--accent-ink)' }}>
                                Lote {p.lote} • Precinto {p.precinto}
                              </span>
                            </div>
                          </div>

                          {isPedidoAbierto(p) && (
                            <div className="admin-ruta-slide-foot">
                              <button
                                type="button"
                                className="admin-btn admin-btn-outline admin-btn-sm"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  actualizarEstadoPedido(p.remito, 'ENTREGADO');
                                }}
                              >
                                Confirmar Entrega ✔
                              </button>
                            </div>
                          )}
                        </article>
                      );
                    })}
                  </div>

                  <p className="admin-sr-only" role="status" aria-live="polite">
                    {carouselAnnouncement}
                  </p>

                  {pedidosCarousel.length > 1 && (
                    <nav className="admin-ruta-markers" aria-label="Elegir entrega">
                      {pedidosCarousel.map((p, idx) => (
                        <button
                          key={p.remito}
                          type="button"
                          className="admin-ruta-dot"
                          aria-label={`Ir a envío ${idx + 1}: ${p.remito}, ${p.socioNombre}`}
                          aria-current={idx === activeCarouselIdx ? 'true' : undefined}
                          onClick={() => goToSlide(idx)}
                        />
                      ))}
                    </nav>
                  )}
                </>
              )}
            </section>
          ) : (
            <>
              <div
                tabIndex={0}
                role="region"
                aria-labelledby="ruta-caption"
                className="admin-table-wrapper admin-table-stable"
              >
                <table className="admin-table admin-table-fixed">
                  <caption id="ruta-caption">Hoja de ruta diaria de envíos CABA</caption>
                  <colgroup>
                    <col style={{ width: '23%' }} />
                    <col style={{ width: '23%' }} />
                    <col style={{ width: '27%' }} />
                    <col style={{ width: '27%' }} />
                  </colgroup>
                  <thead>
                    <tr>
                      <th>Remito / Socio</th>
                      <th>Domicilio Declarado (CABA)</th>
                      <th>Contenido &amp; Lote</th>
                      <th style={{ textAlign: 'end' }}>Estado</th>
                    </tr>
                  </thead>
                  <tbody>
                    {pedidosPaginados.map((p) => {
                    const isSelected = p.remito === pedidoActivo?.remito;
                    return (
                      <tr
                        key={p.remito}
                        className={`admin-clickable-row ${isSelected ? 'is-selected-row' : ''}`}
                        onClick={() => setRemitoSeleccionado(p.remito)}
                      >
                        <th scope="row">
                          <button
                            type="button"
                            className="admin-row-select-btn"
                            onClick={(e) => {
                              e.stopPropagation();
                              setRemitoSeleccionado(p.remito);
                            }}
                          >
                            <span
                              className="admin-cell-main"
                              style={{ display: 'inline-flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}
                            >
                              <span style={{ whiteSpace: 'nowrap' }}>{p.remito}</span>
                              <span className="admin-repro-id-chip">{p.socioNombre}</span>
                            </span>
                            <span className="admin-cell-sub">{p.reprocann}</span>
                          </button>
                        </th>
                        <td data-label="Domicilio CABA">
                          <div>
                            <span className="admin-cell-main">{p.domicilio}</span>
                            <span className="admin-cell-sub">
                              {p.barrio} • {p.franja}
                            </span>
                          </div>
                        </td>
                        <td data-label="Contenido">
                          <div>
                            <span className="admin-cell-main">{p.contenido}</span>
                            <span className="admin-cell-sub" style={{ color: 'var(--accent-ink)' }}>
                              Lote {p.lote} • Precinto {p.precinto}
                            </span>
                          </div>
                        </td>
                        <td data-label="Estado" style={{ textAlign: 'end' }}>
                          <div className="admin-logistica-status-cell">
                            <span
                              className={`admin-pill ${getEstadoPill(p.estado).cls}`}
                              style={{ whiteSpace: 'nowrap' }}
                            >
                              {getEstadoPill(p.estado).label}
                            </span>
                            {isPedidoAbierto(p) && (
                              <button
                                type="button"
                                className="admin-btn admin-btn-outline admin-logistica-confirm-btn"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  actualizarEstadoPedido(p.remito, 'ENTREGADO');
                                }}
                              >
                                Confirmar ✔
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            <AdminPagination
              totalItems={pedidosFiltrados.length}
              pageSize={LOGISTICA_PER_PAGE}
              currentPage={pagRutaSegura}
              onPageChange={setPaginaRuta}
              itemLabel="envíos"
            />
            </>
          )}
        </section>

        {/* Fila 1 Columna 2: Vista Previa Remito */}
        {pedidoActivo && (
          <section
            className="admin-card is-dark"
            aria-labelledby="remito-preview-title"
            hidden={isCompactLayout && mobileSection !== 'LOGISTICA'}
          >
            <div>
              <p className="admin-eyebrow">Vista Previa • Constancia de Transporte Legal CABA</p>
              <h2 id="remito-preview-title" className="admin-card-title">
                Remito Oficial con Amparo Ley 27.350 &amp; QR
              </h2>
            </div>

            <div className="admin-paper-preview">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px' }}>
                <span className="admin-info-lbl">GEKKO CLUB SOCIAL ONG • TRASLADO {pedidoActivo.remito}</span>
                {pedidoActivo.estado === 'CANCELADO' ? (
                  <span className="admin-pill admin-pill-danger">✕ Cancelado</span>
                ) : (
                  <span className="admin-pill admin-pill-green">✔ Autorizado</span>
                )}
              </div>
              <h3 className="admin-paper-recipient">
                Destinatario: {pedidoActivo.socioNombre} (DNI {pedidoActivo.dni})
              </h3>
              <p className="admin-paper-destination">
                Destino: {pedidoActivo.domicilio} ({pedidoActivo.barrio.includes('CABA') ? pedidoActivo.barrio : `${pedidoActivo.barrio}, CABA`}) • {pedidoActivo.reprocann}
              </p>

              <div className="admin-paper-sealed">
                Contenido Precintado: {pedidoActivo.contenido} (Lote {pedidoActivo.lote} • Precinto {pedidoActivo.precinto})
              </div>

              <div className="admin-qr-row">
                <div className="admin-qr-box" aria-hidden="true">
                  <span className="admin-qr-badge">QR LEGAL</span>
                </div>
                <div style={{ fontSize: '0.78rem', lineHeight: 1.45 }}>
                  <strong>Transporte Amparado por Ley Nacional 27.350 / Dec. 883/20</strong>
                  <p style={{ marginTop: 4 }}>
                    Cantidad dentro del límite legal (máx. 40 g flores secas o 6 frascos de 30 ml). Verificar QR con credencial oficial.
                  </p>
                </div>
              </div>
            </div>

            <button
              type="button"
              className="admin-btn admin-btn-gold"
              disabled={pedidoActivo.estado === 'CANCELADO'}
              onClick={() => abrirRemitoPdf(pedidoActivo.remito, { inline: true })}
            >
              {pedidoActivo.estado === 'CANCELADO'
                ? `Remito anulado (${pedidoActivo.remito})`
                : `Abrir / Imprimir Remito PDF (${pedidoActivo.remito})`}
            </button>
          </section>
        )}

        {/* Fila 2 Columna 1: Respaldo & Trazabilidad Real */}
        <section
          className="admin-card"
          aria-labelledby={isCompactLayout ? 'tab-auditoria' : 'auditoria-title'}
          role={isCompactLayout ? 'tabpanel' : undefined}
          tabIndex={isCompactLayout && mobileSection === 'AUDITORIA' ? 0 : undefined}
          hidden={isCompactLayout && mobileSection !== 'AUDITORIA'}
        >
          <div>
            <p className="admin-eyebrow">2. Respaldo &amp; Documentación Real (Ley 27.350)</p>
            <h2 id="auditoria-title" className="admin-card-title">
              Trazabilidad &amp; Padrón conectado
            </h2>
          </div>

          <div className="admin-logistica-docs">
            <div className="admin-row-card">
              <div>
                <span className="admin-cell-main">
                  Registro de Dispensaciones ({periodoLabel})
                </span>
                <span className="admin-cell-sub">
                  {metrics.noCanceladosCount} remitos válidos • {metrics.gramosTotales.toLocaleString('es-AR')} g trazados
                </span>
              </div>
              <button
                type="button"
                className="admin-btn admin-btn-dark admin-btn-sm"
                onClick={exportarLibroDispensacionesCsv}
              >
                Exportar CSV
              </button>
            </div>

            <div className="admin-row-card">
              <div>
                <span className="admin-cell-main">
                  Padrón de Socios Vinculados ({socios.length} / 100 Cupos)
                </span>
                <span className="admin-cell-sub">
                  {metrics.reprocannVigentes} con REPROCANN aprobado en padrón actual
                </span>
              </div>
              <Link to="/admin/reprocann" className="admin-btn admin-btn-outline admin-btn-sm">
                Ver REPROCANN →
              </Link>
            </div>

            <div className="admin-row-card">
              <div>
                <span className="admin-cell-main">
                  Stock &amp; Dossier Res. 1780/2025
                </span>
                <span className="admin-cell-sub">
                  {lotes.length} lotes activos ({metrics.lotesConCoa} con análisis COA)
                </span>
              </div>
              <Link to="/admin/contratos?tab=res1780" className="admin-btn admin-btn-outline admin-btn-sm">
                Ver Dossier →
              </Link>
            </div>
          </div>
        </section>

        {/* Fila 2 Columna 2: Métricas Reales del Período */}
        <section
          className="admin-card"
          aria-labelledby={isCompactLayout ? 'tab-indicadores' : 'resumen-aud-title'}
          role={isCompactLayout ? 'tabpanel' : undefined}
          tabIndex={isCompactLayout && mobileSection === 'INDICADORES' ? 0 : undefined}
          hidden={isCompactLayout && mobileSection !== 'INDICADORES'}
        >
          <div>
            <p className="admin-eyebrow">3. Indicadores de Cumplimiento ({periodoLabel})</p>
            <h2 id="resumen-aud-title" className="admin-card-title">
              Métricas en vivo de Dispensación &amp; Lotes
            </h2>
          </div>

          <div className="admin-subgrid-2">
            <div className="admin-info-box">
              <span className="admin-info-lbl">Gramos Dispensados</span>
              <span className="admin-info-val" style={{ fontSize: '1.25rem', fontFamily: 'var(--font-geom)' }}>
                {metrics.gramosTotales.toLocaleString('es-AR')} g
              </span>
              <span className="admin-info-sub">
                Promedio: {metrics.promedioPorSocio} g / socio con retiros
              </span>
            </div>
            <div className="admin-info-box">
              <span className="admin-info-lbl">Remitos Entregados</span>
              <span className="admin-info-val" style={{ fontSize: '1.25rem', fontFamily: 'var(--font-geom)' }}>
                {metrics.entregados} / {metrics.noCanceladosCount}
              </span>
              <span className="admin-info-sub">
                {metrics.pctEntregados}% completados
                {metrics.cancelados > 0 ? ` • ${metrics.cancelados} cancelados` : ''}
              </span>
            </div>
            <div className="admin-info-box">
              <span className="admin-info-lbl">Lotes con Informe Lab.</span>
              <span className="admin-info-val" style={{ fontSize: '1.25rem', fontFamily: 'var(--font-geom)' }}>
                {metrics.lotesConCoa} / {lotes.length} Lotes
              </span>
              <span className="admin-info-sub">
                {metrics.pctCoa}% con análisis COA adjunto
              </span>
            </div>
            <div className="admin-info-box">
              <span className="admin-info-lbl">Envíos Abiertos en Curso</span>
              <span className="admin-info-val" style={{ fontSize: '1.25rem', fontFamily: 'var(--font-geom)' }}>
                {pendientesCount}
              </span>
              <span className="admin-info-sub">
                Cierre del período: {metrics.cierreMesLabel}
              </span>
            </div>
          </div>
        </section>
      </div>
    </AdminShell>
  );
}
