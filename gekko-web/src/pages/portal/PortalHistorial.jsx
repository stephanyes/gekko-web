import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import PortalShell from '../../components/PortalShell';
import AdminDialog from '../../components/AdminDialog';
import AdminPagination from '../../components/AdminPagination';
import MobileCardCarousel from '../../components/MobileCardCarousel';
import { useAdmin } from '../../data/adminContext';

const PEDIDOS_PER_PAGE = 5;

export default function PortalHistorial() {
  const { socioActual, pedidos, simularCuentaNueva, notify } = useAdmin();
  const [filtroEstado, setFiltroEstado] = useState('TODOS');
  const [paginaActual, setPaginaActual] = useState(1);
  const [remitoModal, setRemitoModal] = useState(null);
  const [isCompactLayout, setIsCompactLayout] = useState(() =>
    typeof window !== 'undefined' ? window.matchMedia('(max-width: 768px)').matches : false,
  );

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 768px)');
    const onChange = (e) => setIsCompactLayout(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  const pedidosSocio = simularCuentaNueva ? [] : pedidos.filter((p) => p.socioId === socioActual.id);
  const dispensacionesSocio = simularCuentaNueva ? [] : socioActual.dispensaciones || [];
  const historialBase = [
    ...pedidosSocio.map((p) => ({
      remito: p.remito,
      fecha: p.fecha || 'Hoy',
      detalle: p.contenido,
      entrega: p.domicilio,
      franja: p.franja,
      lote: p.lote,
      precinto: p.precinto,
      estado: p.estado,
    })),
    ...dispensacionesSocio
      .filter((d) => !pedidosSocio.some((p) => p.remito === d.remito))
      .map((d) => ({
        remito: d.remito,
        fecha: d.fecha,
        detalle: d.detalle,
        entrega: d.entrega || d.sub,
        franja: d.franja || 'A coordinar',
        lote: d.lote,
        precinto: 'Verificado',
        estado: d.estado,
      })),
  ];

  const historialUnificado = historialBase.filter((item) => {
    if (filtroEstado === 'TODOS') return true;
    if (filtroEstado === 'ACTIVOS') return item.estado !== 'ENTREGADO';
    return item.estado === filtroEstado;
  });

  const totalPages = Math.max(1, Math.ceil(historialUnificado.length / PEDIDOS_PER_PAGE));
  const paginaSegura = Math.min(paginaActual, totalPages);
  const historialPaginado = historialUnificado.slice(
    (paginaSegura - 1) * PEDIDOS_PER_PAGE,
    paginaSegura * PEDIDOS_PER_PAGE
  );

  const estadoPillClass = (estado) =>
    estado === 'ENTREGADO'
      ? 'admin-pill-green'
      : estado === 'EN CAMINO'
      ? 'admin-pill-gold'
      : 'admin-pill-cream';

  return (
    <PortalShell>
      <section className="admin-banner">
        <div className="admin-banner-info">
          <div className="portal-banner-head-row">
            <h1 className="admin-title">Mis pedidos</h1>
            {isCompactLayout && (
              <Link to="/portal/dispensario" className="admin-btn admin-btn-gold admin-btn-sm">
                + Nuevo Pedido
              </Link>
            )}
          </div>
          <p className="admin-subtitle">
            Seguimiento de solicitudes y constancias legales de traslado (Ley 27.350).
          </p>
        </div>

        {!isCompactLayout && (
          <Link to="/portal/dispensario" className="admin-btn admin-btn-gold">
            + Nuevo Pedido
          </Link>
        )}
      </section>

      <section className="admin-card" aria-labelledby="hist-pedidos-title">
        {!isCompactLayout && (
          <div className="admin-card-head admin-card-head-mobile-center">
            <div>
              <h2 id="hist-pedidos-title" className="admin-card-title">
                Retiros y Envíos ({historialUnificado.length})
              </h2>
            </div>

            <div className="admin-tabs" role="group" aria-label="Filtrar historial por estado">
              {[
                { id: 'TODOS', label: 'Todos' },
                { id: 'EN PREPARACIÓN', label: 'En Preparación' },
                { id: 'EN CAMINO', label: 'En Camino' },
                { id: 'ENTREGADO', label: 'Entregados' },
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  className="admin-tab-btn"
                  aria-pressed={filtroEstado === tab.id}
                  onClick={() => {
                    setFiltroEstado(tab.id);
                    setPaginaActual(1);
                  }}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>
        )}

        {isCompactLayout ? (
          <MobileCardCarousel
            key={filtroEstado}
            items={historialUnificado}
            getKey={(item) => item.remito}
            getSlideLabel={(item) => `${item.remito}: ${item.detalle}`}
            carouselLabel="Historial de pedidos"
            showEmptyControls
            headerLeft={
              <h2 id="hist-pedidos-title" className="admin-card-title" style={{ fontSize: '1.12rem' }}>
                Retiros y Envíos ({historialUnificado.length})
              </h2>
            }
            subHeader={
              <div className="admin-ruta-filters" role="group" aria-label="Filtrar pedidos">
                {[
                  { id: 'TODOS', label: 'Todos' },
                  { id: 'ACTIVOS', label: 'En curso' },
                  { id: 'ENTREGADO', label: 'Entregados' },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    className="admin-ruta-filter-btn"
                    aria-pressed={filtroEstado === tab.id}
                    onClick={() => {
                    setFiltroEstado(tab.id);
                    setPaginaActual(1);
                  }}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            }
            emptyContent={
              <div className="admin-info-box" style={{ textAlign: 'center', gap: '10px' }}>
                <span className="admin-cell-main">No hay pedidos registrados bajo este filtro.</span>
              </div>
            }
            renderSlide={(item) => (
              <>
                <div className="admin-ruta-slide-head">
                  <div className="admin-ruta-slide-top">
                    <span className="admin-ruta-remito-code">{item.remito}</span>
                    <span className={`admin-pill ${estadoPillClass(item.estado)}`}>{item.estado}</span>
                  </div>
                  <span className="admin-cell-main">{item.detalle}</span>
                  <span className="admin-cell-sub">{item.fecha}</span>
                </div>
                <div className="admin-ruta-slide-body">
                  <div className="admin-ruta-slide-row">
                    <span className="admin-ruta-slide-lbl">Lote y Precinto</span>
                    <span className="admin-cell-main" style={{ fontSize: '0.84rem' }}>
                      {item.lote} • Precinto {item.precinto}
                    </span>
                  </div>
                  <div className="admin-ruta-slide-row">
                    <span className="admin-ruta-slide-lbl">Entrega y Franja</span>
                    <span className="admin-cell-sub" style={{ color: 'var(--ink)' }}>
                      {item.entrega} ({item.franja})
                    </span>
                  </div>
                </div>
                <div className="admin-ruta-slide-foot">
                  <button
                    type="button"
                    className="admin-btn admin-btn-dark admin-btn-sm"
                    onClick={() => setRemitoModal(item)}
                  >
                    Ver Remito QR
                  </button>
                </div>
              </>
            )}
          />
        ) : (
          <>
            <div tabIndex={0} role="region" aria-labelledby="hist-caption" className="admin-table-wrapper">
              <table className="admin-table">
                <caption id="hist-caption">Historial de pedidos y remitos del socio</caption>
                <thead>
                  <tr>
                    <th>Remito / Fecha</th>
                    <th>Variedad &amp; Lote</th>
                    <th>Entrega</th>
                    <th>Franja</th>
                    <th>Estado</th>
                    <th>Comprobante</th>
                  </tr>
                </thead>
                <tbody>
                  {historialPaginado.length === 0 ? (
                    <tr>
                      <td colSpan={6}>No hay pedidos registrados bajo este filtro.</td>
                    </tr>
                  ) : (
                    historialPaginado.map((item) => (
                      <tr key={item.remito}>
                        <th scope="row">
                          <span className="admin-cell-main">{item.remito}</span>
                          <span className="admin-cell-sub">{item.fecha}</span>
                        </th>
                        <td data-label="Variedad & Lote">
                          <div>
                            <span className="admin-cell-main">{item.detalle}</span>
                            <span className="admin-cell-sub">
                              Lote {item.lote} • Precinto {item.precinto}
                            </span>
                          </div>
                        </td>
                        <td data-label="Entrega">
                          <span className="admin-cell-sub">{item.entrega}</span>
                        </td>
                        <td data-label="Franja">
                          <span className="admin-cell-sub">{item.franja}</span>
                        </td>
                        <td data-label="Estado">
                          <span className={`admin-pill ${estadoPillClass(item.estado)}`}>
                            {item.estado}
                          </span>
                        </td>
                        <td data-label="Comprobante">
                          <button
                            type="button"
                            className="admin-btn admin-btn-dark admin-btn-sm"
                            onClick={() => setRemitoModal(item)}
                          >
                            Ver Remito QR
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            <AdminPagination
              totalItems={historialUnificado.length}
              pageSize={PEDIDOS_PER_PAGE}
              currentPage={paginaSegura}
              onPageChange={setPaginaActual}
              itemLabel="pedidos"
            />
          </>
        )}
      </section>

      {/* Modal Remito Legal QR */}
      <AdminDialog
        open={Boolean(remitoModal)}
        onClose={() => setRemitoModal(null)}
        title={remitoModal ? `Remito Oficial ${remitoModal.remito}` : 'Remito Oficial'}
      >
        {remitoModal && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div className="admin-paper-preview portal-paper-mobile-center">
              <div className="portal-remito-top">
                <span className="admin-info-lbl">GEKKO CLUB SOCIAL • LEY 27.350</span>
                <span className="admin-pill admin-pill-green">{remitoModal.estado}</span>
              </div>
              <strong>Titular: {socioActual.nombre} (DNI {socioActual.dni})</strong>
              <p style={{ fontSize: '0.84rem' }}>
                REPROCANN: {socioActual.reprocannCodigo} • {remitoModal.entrega} ({remitoModal.franja})
              </p>
              <div className="portal-remito-lot">
                {remitoModal.detalle} (Lote {remitoModal.lote})
              </div>
              <div className="admin-qr-row">
                <div className="admin-qr-box" aria-hidden="true">
                  <span className="admin-qr-badge">QR LEGAL</span>
                </div>
                <p style={{ fontSize: '0.8rem', lineHeight: 1.45 }}>
                  Constancia de traslado autorizado en CABA. Dentro del tope legal vigente de transporte.
                </p>
              </div>
            </div>

            <div className="admin-dialog-actions">
              <button
                type="button"
                className="admin-btn admin-btn-outline"
                onClick={() => setRemitoModal(null)}
              >
                Cerrar
              </button>
              <button
                type="button"
                className="admin-btn admin-btn-gold"
                onClick={() => notify(`Descargando constancia PDF ${remitoModal.remito}...`)}
              >
                Descargar PDF
              </button>
            </div>
          </div>
        )}
      </AdminDialog>
    </PortalShell>
  );
}
