import { useState, useRef, useEffect, useCallback, useMemo } from 'react';
import { Link } from 'react-router-dom';
import AdminShell from '../../components/AdminShell';
import AdminDialog from '../../components/AdminDialog';
import AdminPagination from '../../components/AdminPagination';
import MobileCardCarousel from '../../components/MobileCardCarousel';
import { useAdmin } from '../../data/adminContext';
import { acortarNombrePdf } from '../../utils/formatters';

const STOCK_PER_PAGE = 5;
const PEDIDOS_PER_PAGE = 5;

const MOBILE_TABS = [
  { id: 'LOTES', tabId: 'tab-stock-lotes' },
  { id: 'PEDIDOS', tabId: 'tab-stock-pedidos' },
  { id: 'INDICADORES', tabId: 'tab-stock-indicadores' },
];

export default function AdminStock() {
  const { lotes, pedidos, toggleVisibilidadLote, ajustarStockLote, actualizarEstadoPedido } = useAdmin();
  const [ajusteModal, setAjusteModal] = useState(null);
  const [isCompactLayout, setIsCompactLayout] = useState(
    () => typeof window !== 'undefined' && window.matchMedia('(max-width: 768px)').matches
  );
  const [mobileSection, setMobileSection] = useState('LOTES');
  const [filtroLotes, setFiltroLotes] = useState('TODOS');
  const [filtroPedidos, setFiltroPedidos] = useState('TODOS');
  const [paginaLotes, setPaginaLotes] = useState(1);
  const [paginaPedidos, setPaginaPedidos] = useState(1);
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
  const lotesFlores = useMemo(() => lotes.filter((l) => l.unidad === 'g'), [lotes]);
  const lotesExtractos = useMemo(() => lotes.filter((l) => l.unidad !== 'g'), [lotes]);
  const lotesVisibles = useMemo(() => lotes.filter((l) => l.visiblePortal), [lotes]);
  const lotesCriticos = useMemo(
    () =>
      lotes.filter(
        (l) => (l.unidad === 'g' && l.stockActualGr < 100) || (l.unidad !== 'g' && l.stockActualGr <= 5)
      ),
    [lotes]
  );
  const pedidosPorPreparar = useMemo(
    () => pedidos.filter((p) => p.estado !== 'ENTREGADO' && p.estado !== 'CANCELADO'),
    [pedidos]
  );

  const lotesFiltrados = useMemo(() => {
    if (filtroLotes === 'FLORES') return lotesFlores;
    if (filtroLotes === 'EXTRACTOS') return lotesExtractos;
    if (filtroLotes === 'VISIBLES') return lotesVisibles;
    if (filtroLotes === 'CRITICOS') return lotesCriticos;
    return lotes;
  }, [lotes, lotesFlores, lotesExtractos, lotesVisibles, lotesCriticos, filtroLotes]);

  const pedidosFiltrados = useMemo(
    () => (filtroPedidos === 'ACTIVOS' ? pedidosPorPreparar : pedidos),
    [pedidos, pedidosPorPreparar, filtroPedidos]
  );

  const pagLotesSegura = Math.min(paginaLotes, Math.max(1, Math.ceil(lotesFiltrados.length / STOCK_PER_PAGE)));
  const lotesPaginados = lotesFiltrados.slice((pagLotesSegura - 1) * STOCK_PER_PAGE, pagLotesSegura * STOCK_PER_PAGE);

  const pagPedidosSegura = Math.min(paginaPedidos, Math.max(1, Math.ceil(pedidos.length / PEDIDOS_PER_PAGE)));
  const pedidosPaginados = pedidos.slice((pagPedidosSegura - 1) * PEDIDOS_PER_PAGE, pagPedidosSegura * PEDIDOS_PER_PAGE);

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
                  { id: 'FLORES', label: `Flores (${lotesFlores.length})` },
                  { id: 'EXTRACTOS', label: `Aceites (${lotesExtractos.length})` },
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

                    <div className="admin-ruta-slide-foot" style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                      <button
                        type="button"
                        className="admin-btn admin-btn-outline admin-btn-sm"
                        onClick={() =>
                          setAjusteModal({
                            codigo: l.codigo,
                            genetica: l.genetica,
                            unidad: l.unidad,
                            stockActualGr: l.stockActualGr,
                            nuevoStock: l.stockActualGr,
                            tipo: 'CONTEO_FISICO',
                            motivo: '',
                          })
                        }
                      >
                        Ajustar Stock
                      </button>
                      <button
                        type="button"
                        className={`admin-btn admin-btn-sm ${
                          l.visiblePortal ? 'admin-btn-dark' : 'admin-btn-outline'
                        }`}
                        onClick={() => toggleVisibilidadLote(l.codigo)}
                      >
                        {l.visiblePortal ? '✔ Visible en Portal' : 'Pausado'}
                      </button>
                    </div>
                  </>
                );
              }}
            />
        ) : (
          <>
          <div className="admin-stock-filter-bar">
            <div className="admin-tabs" role="group" aria-label="Filtrar lotes por tipo o estado">
              {[
                { id: 'TODOS', label: `Todos (${lotes.length})` },
                { id: 'FLORES', label: `Flores (${lotesFlores.length})` },
                { id: 'EXTRACTOS', label: `Aceites / Extractos (${lotesExtractos.length})` },
                { id: 'VISIBLES', label: `Visibles (${lotesVisibles.length})` },
                { id: 'CRITICOS', label: `Stock Crítico (${lotesCriticos.length})` },
              ].map((f) => (
                <button
                  key={f.id}
                  type="button"
                  className="admin-tab-btn"
                  aria-pressed={filtroLotes === f.id}
                  onClick={() => {
                    setFiltroLotes(f.id);
                    setPaginaLotes(1);
                  }}
                >
                  {f.label}
                </button>
              ))}
            </div>
          </div>

          <div
            tabIndex={0}
            role="region"
            aria-labelledby="lotes-caption"
            className="admin-table-wrapper admin-table-stable"
          >
            <table className="admin-table admin-stock-table admin-table-fixed">
              <caption id="lotes-caption">Stock disponible en sede por lote</caption>
              <colgroup>
                <col style={{ width: '25%' }} />
                <col style={{ width: '17%' }} />
                <col style={{ width: '26%' }} />
                <col style={{ width: '16%' }} />
                <col style={{ width: '16%' }} />
              </colgroup>
              <thead>
                <tr>
                  <th>Lote &amp; Genética</th>
                  <th>Sala &amp; Curado</th>
                  <th>Perfil Analítico (Lab.)</th>
                  <th>Stock Actual</th>
                  <th>Portal Socios</th>
                </tr>
              </thead>
              <tbody key={filtroLotes}>
                {lotesPaginados.length === 0 ? (
                  <tr>
                    <td colSpan={5}>No hay lotes que coincidan con el filtro seleccionado.</td>
                  </tr>
                ) : (
                lotesPaginados.map((l) => {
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
                        <div className="admin-stock-cell">
                          <span className={`admin-pill admin-stock-qty-pill ${isCrit ? 'admin-pill-warn' : 'admin-pill-green'}`}>
                            {l.stockActualGr} {l.unidad}
                          </span>
                          <button
                            type="button"
                            className="admin-btn admin-btn-outline admin-btn-sm"
                            onClick={() =>
                              setAjusteModal({
                                codigo: l.codigo,
                                genetica: l.genetica,
                                unidad: l.unidad,
                                stockActualGr: l.stockActualGr,
                                nuevoStock: l.stockActualGr,
                                tipo: 'CONTEO_FISICO',
                                motivo: '',
                              })
                            }
                          >
                            Ajustar
                          </button>
                        </div>
                      </td>
                      <td data-label="Dispensario">
                        <button
                          type="button"
                          className={`admin-btn admin-btn-sm admin-portal-toggle-btn ${
                            l.visiblePortal ? 'admin-btn-dark' : 'admin-btn-outline'
                          }`}
                          onClick={() => toggleVisibilidadLote(l.codigo)}
                        >
                          {l.visiblePortal ? '✔ Visible' : 'Pausado'}
                        </button>
                      </td>
                    </tr>
                  );
                })
                )}
              </tbody>
            </table>
          </div>
          <AdminPagination
            totalItems={lotesFiltrados.length}
            pageSize={STOCK_PER_PAGE}
            currentPage={pagLotesSegura}
            onPageChange={setPaginaLotes}
            itemLabel="lotes"
          />
        </>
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
          <Link to="/admin/logistica" className="admin-btn admin-btn-outline admin-btn-sm">
            Ir a Logística CABA →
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
                            : p.estado === 'CANCELADO'
                            ? 'admin-pill-danger'
                            : p.estado === 'EN CAMINO'
                            ? 'admin-pill-gold'
                            : 'admin-pill-cream'
                        }`}
                      >
                        {p.estado === 'ENTREGADO'
                          ? '✔ ENTREGADO'
                          : p.estado === 'CANCELADO'
                          ? '✕ CANCELADO'
                          : `● ${p.estado}`}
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
          <>
          {pedidosPaginados.map((p) => (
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
                      : p.estado === 'CANCELADO'
                      ? 'admin-pill-danger'
                      : p.estado === 'EN CAMINO'
                      ? 'admin-pill-gold'
                      : 'admin-pill-cream'
                  }`}
                >
                  {p.estado === 'ENTREGADO'
                    ? '✔ ENTREGADO'
                    : p.estado === 'CANCELADO'
                    ? '✕ CANCELADO'
                    : `● ${p.estado}`}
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
          ))}
          <AdminPagination
            totalItems={pedidos.length}
            pageSize={PEDIDOS_PER_PAGE}
            currentPage={pagPedidosSegura}
            onPageChange={setPaginaPedidos}
            itemLabel="pedidos"
          />
          </>
        )}
      </section>

      <AdminDialog
        open={Boolean(ajusteModal)}
        onClose={() => setAjusteModal(null)}
        title={ajusteModal ? `Ajustar Stock — ${ajusteModal.genetica} (${ajusteModal.codigo})` : 'Ajustar Stock'}
      >
        {ajusteModal && (
          <form
            className="admin-form-grid"
            onSubmit={(e) => {
              e.preventDefault();
              ajustarStockLote(ajusteModal.codigo, {
                nuevoStock: Number(ajusteModal.nuevoStock),
                tipo: ajusteModal.tipo,
                motivo: ajusteModal.motivo,
              });
              setAjusteModal(null);
            }}
          >
            <div className="admin-field admin-field-full">
              <div className="admin-alert-box">
                <strong>Stock actual registrado: {ajusteModal.stockActualGr} {ajusteModal.unidad}</strong>
                <p className="admin-cell-sub" style={{ marginTop: 4 }}>
                  {(() => {
                    const val = Number(ajusteModal.nuevoStock);
                    if (Number.isNaN(val)) return 'Ingresá un valor numérico válido (≥ 0).';
                    const diff = val - ajusteModal.stockActualGr;
                    if (diff === 0) return 'Sin diferencia respecto al stock actual.';
                    return `Diferencia a registrar en auditoría: ${diff > 0 ? `+${diff}` : diff} ${ajusteModal.unidad}.`;
                  })()}
                </p>
              </div>
            </div>

            <div className="admin-field">
              <label htmlFor="ajuste-nuevo-stock" className="admin-label">
                Nuevo stock actual ({ajusteModal.unidad}) *
              </label>
              <input
                id="ajuste-nuevo-stock"
                type="number"
                min="0"
                step="1"
                className="admin-input"
                required
                value={ajusteModal.nuevoStock}
                onChange={(e) =>
                  setAjusteModal((prev) => (prev ? { ...prev, nuevoStock: e.target.value } : null))
                }
              />
            </div>

            <div className="admin-field">
              <label htmlFor="ajuste-tipo-mov" className="admin-label">
                Tipo de movimiento
              </label>
              <select
                id="ajuste-tipo-mov"
                className="admin-select"
                value={ajusteModal.tipo}
                onChange={(e) =>
                  setAjusteModal((prev) => (prev ? { ...prev, tipo: e.target.value } : null))
                }
              >
                <option value="CONTEO_FISICO">Control / Re-pesaje físico</option>
                <option value="INGRESO">Ingreso adicional al lote</option>
                <option value="AJUSTE_MERMA">Ajuste por merma / curado</option>
              </select>
            </div>

            <div className="admin-field admin-field-full">
              <label htmlFor="ajuste-motivo" className="admin-label">
                Motivo / Observación (opcional)
              </label>
              <input
                id="ajuste-motivo"
                type="text"
                className="admin-input"
                placeholder="Ej: Control semanal de balanza en cámara de curado"
                value={ajusteModal.motivo}
                onChange={(e) =>
                  setAjusteModal((prev) => (prev ? { ...prev, motivo: e.target.value } : null))
                }
              />
            </div>

            <div className="admin-dialog-actions">
              <button
                type="button"
                className="admin-btn admin-btn-outline"
                onClick={() => setAjusteModal(null)}
              >
                Cancelar
              </button>
              <button type="submit" className="admin-btn admin-btn-primary">
                Guardar ajuste
              </button>
            </div>
          </form>
        )}
      </AdminDialog>
    </AdminShell>
  );
}
