import { useState, useRef, useEffect, useCallback, useMemo } from 'react';
import { Link } from 'react-router-dom';
import AdminShell from '../../components/AdminShell';
import MobileCardCarousel from '../../components/MobileCardCarousel';
import { useAdmin } from '../../data/adminContext';
import { acortarNombrePdf } from '../../utils/formatters';

const MOBILE_TABS = [
  { id: 'LOTES', tabId: 'tab-stock-lotes' },
  { id: 'PEDIDOS', tabId: 'tab-stock-pedidos' },
  { id: 'INDICADORES', tabId: 'tab-stock-indicadores' },
];

export default function AdminStock() {
  const { lotes, pedidos, toggleVisibilidadLote, actualizarEstadoPedido } = useAdmin();
  const [isCompactLayout, setIsCompactLayout] = useState(
    () => typeof window !== 'undefined' && window.matchMedia('(max-width: 768px)').matches
  );
  const [mobileSection, setMobileSection] = useState('LOTES');
  const [filtroLotes, setFiltroLotes] = useState('TODOS');
  const [filtroPedidos, setFiltroPedidos] = useState('TODOS');
  const tabRefs = useRef({});

  useEffect(() => {
    const mql = window.matchMedia('(max-width: 768px)');
    const onChange = (e) => setIsCompactLayout(e.matches);
    mql.addEventListener('change', onChange);
    return () => mql.removeEventListener('change', onChange);
  }, []);

  const gramosFloresTotal = lotes
    .filter((l) => l.unidad === 'g')
    .reduce((acc, l) => acc + l.stockActualGr, 0);
  const lotesCriticos = useMemo(
    () =>
      lotes.filter(
        (l) => (l.unidad === 'g' && l.stockActualGr < 100) || (l.unidad !== 'g' && l.stockActualGr <= 5)
      ),
    [lotes]
  );
  const pedidosPorPreparar = useMemo(
    () => pedidos.filter((p) => p.estado !== 'ENTREGADO'),
    [pedidos]
  );

  const lotesFiltrados = useMemo(() => {
    if (filtroLotes === 'VISIBLES') return lotes.filter((l) => l.visiblePortal);
    if (filtroLotes === 'CRITICOS') {
      return lotes.filter(
        (l) => (l.unidad === 'g' && l.stockActualGr < 100) || (l.unidad !== 'g' && l.stockActualGr <= 5)
      );
    }
    return lotes;
  }, [lotes, filtroLotes]);

  const pedidosFiltrados = useMemo(
    () => (filtroPedidos === 'ACTIVOS' ? pedidosPorPreparar : pedidos),
    [pedidos, pedidosPorPreparar, filtroPedidos]
  );

  const selectMobileTab = (sectionId) => {
    setMobileSection(sectionId);
    tabRefs.current[sectionId]?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  };

  const handleTabKeyDown = (e, currentIdx) => {
    let nextIdx = null;
    if (e.key === 'ArrowRight') nextIdx = (currentIdx + 1) % MOBILE_TABS.length;
    else if (e.key === 'ArrowLeft') nextIdx = (currentIdx - 1 + MOBILE_TABS.length) % MOBILE_TABS.length;
    else if (e.key === 'Home') nextIdx = 0;
    else if (e.key === 'End') nextIdx = MOBILE_TABS.length - 1;
    if (nextIdx === null) return;

    e.preventDefault();
    const target = MOBILE_TABS[nextIdx];
    selectMobileTab(target.id);
    tabRefs.current[target.id]?.focus();
  };

  const getTabLabel = (id) => {
    if (id === 'LOTES') return `Lotes (${lotes.length})`;
    if (id === 'PEDIDOS') return `Pedidos (${pedidosPorPreparar.length})`;
    return 'Indicadores';
  };

  const getLoteSlideLabel = useCallback(
    (l, idx, total) => `Lote ${idx + 1} de ${total}: ${l.codigo}, ${l.genetica}`,
    []
  );

  const getPedidoSlideLabel = useCallback(
    (p, idx, total) => `Pedido ${idx + 1} de ${total}: ${p.remito}, ${p.socioNombre}`,
    []
  );

  return (
    <AdminShell>
      <section className="admin-banner">
        <div className="admin-banner-info">
          <h1 className="admin-title">Stock &amp; Pedidos</h1>
          <p className="admin-subtitle">
            Inventario en tiempo real de flores secas, extractos y cola de preparación.
          </p>
        </div>
        <div className="admin-banner-actions">
          <Link to="/admin/logistica" className="admin-btn admin-btn-ghost-dark">
            Ir a Hoja de Ruta CABA
          </Link>
          <Link to="/admin/stock/nuevo-lote" className="admin-btn admin-btn-gold">
            + Ingresar Nuevo Lote
          </Link>
        </div>
      </section>

      {/* Tabs de sección solo en Mobile (<= 768px) */}
      {isCompactLayout && (
        <div className="admin-logistica-tablist" role="tablist" aria-label="Secciones de stock y pedidos">
          {MOBILE_TABS.map((tab, idx) => {
            const isSelected = mobileSection === tab.id;
            return (
              <button
                key={tab.id}
                ref={(el) => {
                  tabRefs.current[tab.id] = el;
                }}
                type="button"
                role="tab"
                id={tab.tabId}
                tabIndex={isSelected ? 0 : -1}
                aria-selected={isSelected}
                className="admin-logistica-tab"
                onClick={() => selectMobileTab(tab.id)}
                onKeyDown={(e) => handleTabKeyDown(e, idx)}
              >
                {getTabLabel(tab.id)}
              </button>
            );
          })}
        </div>
      )}

      {/* KPIs Stock del Club */}
      <section
        className="admin-kpi-grid"
        aria-label={isCompactLayout ? undefined : 'Indicadores de stock del club'}
        aria-labelledby={isCompactLayout ? 'tab-stock-indicadores' : undefined}
        role={isCompactLayout ? 'tabpanel' : undefined}
        tabIndex={isCompactLayout && mobileSection === 'INDICADORES' ? 0 : undefined}
        hidden={isCompactLayout && mobileSection !== 'INDICADORES'}
      >
        <article className="admin-kpi-card is-featured">
          <div className="admin-kpi-top">
            <span className="admin-kpi-label">Stock Total del Club</span>
            <span className="admin-pill admin-pill-green">● 62% HR Estable</span>
          </div>
          <div className="admin-kpi-value">{gramosFloresTotal.toLocaleString('es-AR')} g</div>
          <p className="admin-kpi-sub">{lotes.length} lotes trazables con análisis de laboratorio</p>
        </article>

        <article className="admin-kpi-card">
          <div className="admin-kpi-top">
            <span className="admin-kpi-label">Alertas Stock Crítico</span>
            <span className="admin-pill admin-pill-warn">Atención</span>
          </div>
          <div className="admin-kpi-value">{lotesCriticos.length} Lotes</div>
          <p className="admin-kpi-sub">Flores &lt; 100 g o goteros ≤ 5 unidades</p>
        </article>

        <article className="admin-kpi-card">
          <div className="admin-kpi-top">
            <span className="admin-kpi-label">Cola de Preparación</span>
            <span className="admin-pill admin-pill-gold">● Activa</span>
          </div>
          <div className="admin-kpi-value">{pedidosPorPreparar.length} Pedidos</div>
          <p className="admin-kpi-sub">Listos para precintar o en ruta CABA</p>
        </article>

        <article className="admin-kpi-card">
          <div className="admin-kpi-top">
            <span className="admin-kpi-label">Informes Cromatográficos</span>
            <span className="admin-pill admin-pill-green">✔ 100% Aptos</span>
          </div>
          <div className="admin-kpi-value">
            {lotes.length} / {lotes.length} Lotes
          </div>
          <p className="admin-kpi-sub">Ensayos HPLC / GC-FID adjuntos en PDF</p>
        </article>
      </section>

      {/* Tabla / Carrusel de Inventario por Lotes */}
      <section
        className="admin-card"
        aria-labelledby={isCompactLayout ? 'tab-stock-lotes' : 'stock-club-title'}
        role={isCompactLayout ? 'tabpanel' : undefined}
        hidden={isCompactLayout && mobileSection !== 'LOTES'}
      >
        <div className="admin-card-head">
          <div>
            <p className="admin-eyebrow">Inventario por lote de cosecha</p>
            <h2 id="stock-club-title" className="admin-card-title">
              Lotes en sede
            </h2>
          </div>
          <Link to="/admin/stock/nuevo-lote" className="admin-btn admin-btn-dark admin-btn-sm">
            + Cargar Nuevo Lote
          </Link>
        </div>

        {isCompactLayout ? (
          <MobileCardCarousel
            key={filtroLotes}
            items={lotesFiltrados}
            getKey={(l) => l.codigo}
            getSlideLabel={getLoteSlideLabel}
            carouselLabel="Lotes en sede"
            headerLeft={
              <div className="admin-ruta-filters" role="group" aria-label="Filtrar lotes">
                {[
                  { id: 'TODOS', label: `Todos (${lotes.length})` },
                  { id: 'VISIBLES', label: 'Visibles' },
                  { id: 'CRITICOS', label: `Crít. (${lotesCriticos.length})` },
                ].map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    className="admin-ruta-filter-btn"
                    aria-pressed={filtroLotes === f.id}
                    onClick={() => setFiltroLotes(f.id)}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
            }
            emptyContent={
              <div className="admin-row-card">
                <span className="admin-cell-main">No hay lotes para ese filtro.</span>
              </div>
            }
            renderSlide={(l) => {
                const isCrit =
                  (l.unidad === 'g' && l.stockActualGr < 100) ||
                  (l.unidad !== 'g' && l.stockActualGr <= 5);
                return (
                  <>
                    <div className="admin-ruta-slide-head">
                      <div className="admin-ruta-slide-top">
                        <span className="admin-ruta-remito-code">{l.codigo}</span>
                        <span className={`admin-pill ${isCrit ? 'admin-pill-warn' : 'admin-pill-green'}`}>
                          {l.stockActualGr} {l.unidad}
                        </span>
                      </div>
                      <span className="admin-cell-main">{l.genetica}</span>
                      <span className="admin-cell-sub">
                        {l.tipo} • {l.ubicacion}
                      </span>
                    </div>

                    <div className="admin-ruta-slide-body">
                      <div className="admin-ruta-slide-row">
                        <span className="admin-ruta-slide-lbl">Sala &amp; Curado</span>
                        <span className="admin-cell-main">{l.sala}</span>
                        <span className="admin-cell-sub">{l.cosecha}</span>
                      </div>
                      <div className="admin-ruta-slide-row">
                        <span className="admin-ruta-slide-lbl">Perfil Analítico (Lab.)</span>
                        <span className="admin-cell-main">
                          THC {l.thc} • CBD {l.cbd} • Terp. {l.terpenos}
                        </span>
                        <span className="admin-cell-sub admin-pdf-inline" title={l.informePdf}>
                          <span className="admin-pdf-name">{acortarNombrePdf(l.informePdf)}</span>
                          <span className="admin-pdf-check" aria-hidden="true">✔</span>
                        </span>
                      </div>
                    </div>

                    <div className="admin-ruta-slide-foot">
                      <button
                        type="button"
                        className={`admin-btn admin-btn-sm ${
                          l.visiblePortal ? 'admin-btn-dark' : 'admin-btn-outline'
                        }`}
                        onClick={() => toggleVisibilidadLote(l.codigo)}
                      >
                        {l.visiblePortal ? '✔ Visible en Portal Socios' : 'Pausado en Portal Socios'}
                      </button>
                    </div>
                  </>
                );
              }}
            />
        ) : (
          <div tabIndex={0} role="region" aria-labelledby="lotes-caption" className="admin-table-wrapper">
            <table className="admin-table">
              <caption id="lotes-caption">Stock disponible en sede por lote</caption>
              <thead>
                <tr>
                  <th>Lote &amp; Genética</th>
                  <th>Sala &amp; Curado</th>
                  <th>Perfil Analítico (Lab.)</th>
                  <th>Stock Actual</th>
                  <th>Portal Socios</th>
                </tr>
              </thead>
              <tbody>
                {lotes.map((l) => {
                  const isCrit =
                    (l.unidad === 'g' && l.stockActualGr < 100) ||
                    (l.unidad !== 'g' && l.stockActualGr <= 5);
                  return (
                    <tr key={l.codigo}>
                      <th scope="row">
                        <span className="admin-cell-main">
                          {l.codigo} • {l.genetica}
                        </span>
                        <span className="admin-cell-sub">
                          {l.tipo} • {l.ubicacion}
                        </span>
                      </th>
                      <td data-label="Sala & Curado">
                        <div>
                          <span className="admin-cell-main">{l.sala}</span>
                          <span className="admin-cell-sub">{l.cosecha}</span>
                        </div>
                      </td>
                      <td data-label="Laboratorio">
                        <div>
                          <span className="admin-cell-main">
                            THC {l.thc} • CBD {l.cbd} • Terp. {l.terpenos}
                          </span>
                          <span className="admin-cell-sub admin-pdf-inline" title={l.informePdf}>
                          <span className="admin-pdf-name">{acortarNombrePdf(l.informePdf)}</span>
                          <span className="admin-pdf-check" aria-hidden="true">✔</span>
                        </span>
                        </div>
                      </td>
                      <td data-label="Stock Actual">
                        <span className={`admin-pill ${isCrit ? 'admin-pill-warn' : 'admin-pill-green'}`}>
                          {l.stockActualGr} {l.unidad}
                        </span>
                      </td>
                      <td data-label="Dispensario">
                        <button
                          type="button"
                          className={`admin-btn admin-btn-sm ${
                            l.visiblePortal ? 'admin-btn-dark' : 'admin-btn-outline'
                          }`}
                          onClick={() => toggleVisibilidadLote(l.codigo)}
                        >
                          {l.visiblePortal ? '✔ Visible' : 'Pausado'}
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Pedidos Entrantes por Preparar */}
      <section
        className="admin-card"
        aria-labelledby={isCompactLayout ? 'tab-stock-pedidos' : 'cola-pedidos-title'}
        role={isCompactLayout ? 'tabpanel' : undefined}
        hidden={isCompactLayout && mobileSection !== 'PEDIDOS'}
      >
        <div className="admin-card-head">
          <div>
            <h2 id="cola-pedidos-title" className="admin-card-title">
              Pedidos por preparar
            </h2>
          </div>
          <Link to="/admin/operativo" className="admin-btn admin-btn-outline admin-btn-sm">
            Abrir Escáner QR →
          </Link>
        </div>

        {isCompactLayout ? (
          <MobileCardCarousel
            key={filtroPedidos}
            items={pedidosFiltrados}
            getKey={(p) => p.remito}
            getSlideLabel={getPedidoSlideLabel}
            carouselLabel="Pedidos por preparar"
            headerLeft={
              <div className="admin-ruta-filters" role="group" aria-label="Filtrar pedidos">
                {[
                  { id: 'TODOS', label: `Todos (${pedidos.length})` },
                  { id: 'ACTIVOS', label: `Activos (${pedidosPorPreparar.length})` },
                ].map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    className="admin-ruta-filter-btn"
                    aria-pressed={filtroPedidos === f.id}
                    onClick={() => setFiltroPedidos(f.id)}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
            }
            emptyContent={
              <div className="admin-row-card">
                <span className="admin-cell-main">✔ No quedan pedidos pendientes de despacho.</span>
              </div>
            }
            renderSlide={(p) => (
                <>
                  <div className="admin-ruta-slide-head">
                    <div className="admin-ruta-slide-top">
                      <span className="admin-ruta-remito-code">{p.remito}</span>
                      <span
                        className={`admin-pill ${
                          p.estado === 'ENTREGADO'
                            ? 'admin-pill-green'
                            : p.estado === 'EN CAMINO'
                            ? 'admin-pill-gold'
                            : 'admin-pill-cream'
                        }`}
                      >
                        {p.estado === 'ENTREGADO' ? '✔ ENTREGADO' : `● ${p.estado}`}
                      </span>
                    </div>
                    <span className="admin-cell-main">{p.socioNombre}</span>
                    <span className="admin-cell-sub">
                      {p.barrio} • Franja {p.franja}
                    </span>
                  </div>

                  <div className="admin-ruta-slide-body">
                    <div className="admin-ruta-slide-row">
                      <span className="admin-ruta-slide-lbl">Domicilio CABA</span>
                      <span className="admin-cell-main">{p.domicilio}</span>
                    </div>
                    <div className="admin-ruta-slide-row">
                      <span className="admin-ruta-slide-lbl">Contenido &amp; Lote</span>
                      <span className="admin-cell-main">{p.contenido}</span>
                      <span className="admin-cell-sub" style={{ color: 'var(--accent-ink)' }}>
                        Lote {p.lote} • Precinto {p.precinto}
                      </span>
                    </div>
                  </div>

                  <div className="admin-ruta-slide-foot">
                    {p.estado === 'EN PREPARACIÓN' && (
                      <button
                        type="button"
                        className="admin-btn admin-btn-dark admin-btn-sm"
                        onClick={() => actualizarEstadoPedido(p.remito, 'EN CAMINO')}
                      >
                        Despachar a Ruta →
                      </button>
                    )}
                    {p.estado === 'EN CAMINO' && (
                      <button
                        type="button"
                        className="admin-btn admin-btn-gold admin-btn-sm"
                        onClick={() => actualizarEstadoPedido(p.remito, 'ENTREGADO')}
                      >
                        ✔ Marcar Entregado
                      </button>
                    )}
                    {p.estado === 'ENTREGADO' && (
                      <Link to="/admin/logistica" className="admin-btn admin-btn-outline admin-btn-sm">
                        Ver Remito →
                      </Link>
                    )}
                  </div>
                </>
              )}
            />
        ) : (
          pedidos.map((p) => (
            <div key={p.remito} className="admin-queue-row">
              <div>
                <span className="admin-cell-main">
                  {p.remito} • {p.socioNombre}
                </span>
                <span className="admin-cell-sub">
                  {p.domicilio} ({p.barrio}) • Franja {p.franja}
                </span>
              </div>
              <div>
                <span className="admin-cell-main">{p.contenido}</span>
                <span className="admin-cell-sub">
                  Lote {p.lote} • Precinto {p.precinto}
                </span>
              </div>
              <div className="admin-queue-status">
                <span
                  className={`admin-pill ${
                    p.estado === 'ENTREGADO'
                      ? 'admin-pill-green'
                      : p.estado === 'EN CAMINO'
                      ? 'admin-pill-gold'
                      : 'admin-pill-cream'
                  }`}
                >
                  {p.estado === 'ENTREGADO' ? '✔ ENTREGADO' : `● ${p.estado}`}
                </span>
              </div>
              <div className="admin-queue-actions">
                {p.estado === 'EN PREPARACIÓN' && (
                  <button
                    type="button"
                    className="admin-btn admin-btn-dark admin-btn-sm"
                    onClick={() => actualizarEstadoPedido(p.remito, 'EN CAMINO')}
                  >
                    Despachar a Ruta →
                  </button>
                )}
                {p.estado === 'EN CAMINO' && (
                  <button
                    type="button"
                    className="admin-btn admin-btn-gold admin-btn-sm"
                    onClick={() => actualizarEstadoPedido(p.remito, 'ENTREGADO')}
                  >
                    ✔ Marcar Entregado
                  </button>
                )}
                {p.estado === 'ENTREGADO' && (
                  <Link to="/admin/logistica" className="admin-btn admin-btn-outline admin-btn-sm">
                    Ver Remito →
                  </Link>
                )}
              </div>
            </div>
          ))
        )}
      </section>
    </AdminShell>
  );
}
