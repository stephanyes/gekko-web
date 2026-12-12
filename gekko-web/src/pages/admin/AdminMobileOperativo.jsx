import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import AdminShell from '../../components/AdminShell';
import MobileCardCarousel from '../../components/MobileCardCarousel';
import { useAdmin } from '../../data/adminContext';

const ALERTA_SUBTABS = ['STOCK', 'LEGAL'];

export default function AdminMobileOperativo() {
  const {
    pedidos,
    lotes,
    socios,
    solicitudesAlta,
    actualizarEstadoPedido,
    validarQrOperativo,
    toggleVisibilidadLote,
    notify,
  } = useAdmin();

  const [vista, setVista] = useState('ESCANER'); // 'ESCANER' | 'ALERTAS'
  const [alertaSubtab, setAlertaSubtab] = useState('STOCK'); // 'STOCK' | 'LEGAL'
  const [legalFiltro, setLegalFiltro] = useState('TODOS'); // 'TODOS' | 'REPROCANN' | 'ALTA'
  const [modoQR, setModoQR] = useState('REMITO'); // 'REMITO' | 'CREDENCIAL' | 'LOTE'
  const [pedidoIdx, setPedidoIdx] = useState(0);
  const [socioIdx, setSocioIdx] = useState(0);
  const [loteIdx, setLoteIdx] = useState(0);
  const [isCompactLayout, setIsCompactLayout] = useState(() =>
    typeof window !== 'undefined' ? window.matchMedia('(max-width: 768px)').matches : false,
  );

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 768px)');
    const onChange = (e) => setIsCompactLayout(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  const pedidoActual = pedidos[pedidoIdx] || pedidos[0];
  const socioCredencial = socios[socioIdx] || socios[0];
  const loteScan = lotes[loteIdx] || lotes[0];

  const lotesCriticos = lotes.filter(
    (l) =>
      (l.unidad === 'g' && l.stockActualGr < 100) ||
      (l.unidad !== 'g' && l.stockActualGr <= 5),
  );
  const reprocannPorVencer = socios.filter((s) => s.reprocannDiasRestantes <= 30);
  const legalItems = [
    ...reprocannPorVencer.map((s) => ({ kind: 'REPROCANN', key: `rep-${s.id}`, socio: s })),
    ...solicitudesAlta.map((sol) => ({ kind: 'ALTA', key: `alt-${sol.id}`, sol })),
  ];
  const legalItemsFiltrados =
    legalFiltro === 'TODOS'
      ? legalItems
      : legalItems.filter((item) => item.kind === legalFiltro);
  const totalAlertas = lotesCriticos.length + legalItems.length;

  const handleToggleVisibilidad = (lote) => {
    toggleVisibilidadLote(lote.codigo);
  };

  const ciclarEjemplo = () => {
    if (modoQR === 'REMITO') {
      setPedidoIdx((prev) => (prev + 1) % pedidos.length);
    } else if (modoQR === 'CREDENCIAL') {
      setSocioIdx((prev) => (prev + 1) % socios.length);
    } else {
      setLoteIdx((prev) => (prev + 1) % lotes.length);
    }
  };

  const handleAlertaTabKeyDown = (e, idx) => {
    let nextIdx = null;
    if (e.key === 'ArrowRight') nextIdx = (idx + 1) % ALERTA_SUBTABS.length;
    else if (e.key === 'ArrowLeft')
      nextIdx = (idx - 1 + ALERTA_SUBTABS.length) % ALERTA_SUBTABS.length;
    else if (e.key === 'Home') nextIdx = 0;
    else if (e.key === 'End') nextIdx = ALERTA_SUBTABS.length - 1;

    if (nextIdx !== null) {
      e.preventDefault();
      const key = ALERTA_SUBTABS[nextIdx];
      setAlertaSubtab(key);
      document.getElementById(`alerta-subtab-${key}`)?.focus();
    }
  };

  return (
    <AdminShell>
      <section className="admin-banner admin-banner-mobile-center">
        <div className="admin-banner-info">
          <span className="admin-breadcrumb">OPERATIVO DE CAMPO &amp; SEDE</span>
          <h1 className="admin-title">
            {vista === 'ESCANER' ? 'Operativo QR' : 'Alertas de Sede y Legajos'}
          </h1>
          <p className="admin-subtitle">
            {vista === 'ESCANER'
              ? 'Validación en tiempo real al escanear un paquete, credencial CR80 o frasco en sede.'
              : 'Stock crítico (<100 g), vencimientos REPROCANN y altas pendientes.'}
          </p>
        </div>

        <div className="admin-tabs" role="tablist" aria-label="Modo Operativo">
          <button
            type="button"
            role="tab"
            id="tab-escaner"
            className="admin-tab-btn"
            aria-selected={vista === 'ESCANER'}
            onClick={() => setVista('ESCANER')}
          >
            Simulador QR ({pedidos.filter((p) => p.estado !== 'ENTREGADO' && p.estado !== 'CANCELADO').length} por entregar)
          </button>
          <button
            type="button"
            role="tab"
            id="tab-alertas"
            className="admin-tab-btn"
            aria-selected={vista === 'ALERTAS'}
            onClick={() => setVista('ALERTAS')}
          >
            Alertas ({totalAlertas})
          </button>
        </div>
      </section>

      {vista === 'ESCANER' ? (
        <div role="tabpanel" aria-labelledby="tab-escaner" className="admin-grid-2 admin-operativo-grid">
          {/* Visor de Cámara Simulado */}
          <section className="admin-card is-dark" aria-labelledby="visor-qr-title">
            <div className="admin-card-head admin-card-head-mobile-center">
              <div>
                <p className="admin-eyebrow">Simulador de cámara (prototipo web sin hardware)</p>
                <h2 id="visor-qr-title" className="admin-card-title">
                  1. Elegí qué tipo de QR querés escanear
                </h2>
              </div>
            </div>

            <div className="admin-tabs" role="group" aria-label="Tipo de código QR a simular">
              {[
                { id: 'REMITO', label: 'QR Remito (Cadete)' },
                { id: 'CREDENCIAL', label: 'QR Socio (Sede)' },
                { id: 'LOTE', label: 'QR Lote (Sede)' },
              ].map((m) => (
                <button
                  key={m.id}
                  type="button"
                  className="admin-tab-btn"
                  aria-pressed={modoQR === m.id}
                  onClick={() => setModoQR(m.id)}
                >
                  {m.label}
                </button>
              ))}
            </div>

            <div className="admin-scanner-box">
              <div className="admin-qr-box" style={{ backgroundColor: '#F3EFE6' }}>
                <span className="admin-qr-badge" style={{ backgroundColor: '#1A382B', color: '#D4A359' }}>
                  {modoQR === 'REMITO' ? 'QR REMITO' : modoQR === 'CREDENCIAL' ? 'QR SOCIO' : 'QR LOTE'}
                </span>
              </div>
              <span className="admin-pill admin-pill-green admin-scanner-pill">
                ✔ Leyendo:{' '}
                {modoQR === 'REMITO'
                  ? pedidoActual?.remito
                  : modoQR === 'CREDENCIAL'
                  ? `Socio #${socioCredencial?.id}`
                  : `Lote ${loteScan?.codigo}`}
              </span>
              <button
                type="button"
                className="admin-btn admin-btn-ghost-dark admin-btn-sm"
                onClick={ciclarEjemplo}
              >
                Probar otro {modoQR === 'REMITO' ? 'pedido' : modoQR === 'CREDENCIAL' ? 'socio' : 'lote'} ↻
              </button>
            </div>
          </section>

          {/* Resultado de Verificación */}
          {modoQR === 'REMITO' && pedidoActual && (
            <section className="admin-card" aria-labelledby="res-qr-title">
              <div className="admin-card-head admin-card-head-mobile-center">
                <div>
                  <p className="admin-eyebrow">2. Resultado del escaneo • Entrega en puerta (Cadete)</p>
                  <h2 id="res-qr-title" className="admin-card-title">
                    {pedidoActual.remito} • {pedidoActual.socioNombre}
                  </h2>
                </div>
                <span
                  className={`admin-pill ${
                    pedidoActual.estado === 'ENTREGADO'
                      ? 'admin-pill-green'
                      : pedidoActual.estado === 'CANCELADO'
                      ? 'admin-pill-danger'
                      : 'admin-pill-gold'
                  }`}
                >
                  {pedidoActual.estado}
                </span>
              </div>

              <div className="admin-info-box" style={{ gap: '8px', flex: 1, justifyContent: 'center' }}>
                <span className="admin-info-val">
                  Domicilio: {pedidoActual.domicilio} ({pedidoActual.barrio}, CABA)
                </span>
                <span className="admin-info-sub" style={{ color: '#10B981', fontWeight: 700 }}>
                  DNI {pedidoActual.dni} • REPROCANN {pedidoActual.reprocann} (Vigente)
                </span>
                <span className="admin-info-val">
                  Paquete: {pedidoActual.contenido} (Lote {pedidoActual.lote})
                </span>
                <span className="admin-info-sub">
                  Franja: {pedidoActual.franja} • Precinto {pedidoActual.precinto}
                </span>
              </div>

              <div className="admin-operativo-actions">
                <button
                  type="button"
                  className="admin-btn admin-btn-gold"
                  disabled={pedidoActual.estado === 'ENTREGADO' || pedidoActual.estado === 'CANCELADO'}
                  onClick={() => {
                    if (pedidoActual.qrToken && validarQrOperativo) {
                      validarQrOperativo(pedidoActual.qrToken).catch(() => {});
                    } else {
                      actualizarEstadoPedido(pedidoActual.remito, 'ENTREGADO');
                    }
                  }}
                >
                  {pedidoActual.estado === 'CANCELADO'
                    ? 'Pedido Cancelado'
                    : pedidoActual.estado === 'ENTREGADO'
                    ? 'Entrega Confirmada ✔'
                    : 'Confirmar Entrega en Puerta'}
                </button>
                <button
                  type="button"
                  className="admin-btn admin-btn-outline"
                  onClick={() =>
                    notify(`Ausencia reportada en ${pedidoActual.remito}. Se reprograma turno.`)
                  }
                >
                  Reportar Ausencia en Domicilio
                </button>
              </div>
            </section>
          )}

          {modoQR === 'CREDENCIAL' && socioCredencial && (
            <section className="admin-card" aria-labelledby="cred-qr-title">
              <div className="admin-card-head admin-card-head-mobile-center">
                <div>
                  <p className="admin-eyebrow">2. Resultado del escaneo • Recepción en Sede</p>
                  <h2 id="cred-qr-title" className="admin-card-title">
                    {socioCredencial.nombre} (#{socioCredencial.id})
                  </h2>
                </div>
                <span className="admin-pill admin-pill-green">✔ {socioCredencial.estado}</span>
              </div>
              <div className="admin-info-box" style={{ gap: '6px', flex: 1, justifyContent: 'center' }}>
                <span className="admin-info-val">REPROCANN: {socioCredencial.reprocannCodigo}</span>
                <span className="admin-info-sub">
                  {socioCredencial.planNombre} • Cupo restante:{' '}
                  {socioCredencial.planTopeGramos - socioCredencial.cupoUsadoGramos} g
                </span>
              </div>
              <div className="admin-operativo-actions">
                <Link to={`/admin/socios/${socioCredencial.id}`} className="admin-btn admin-btn-dark">
                  Abrir Ficha Completa del Socio →
                </Link>
              </div>
            </section>
          )}

          {modoQR === 'LOTE' && loteScan && (
            <section className="admin-card" aria-labelledby="lote-qr-title">
              <div className="admin-card-head admin-card-head-mobile-center">
                <div>
                  <p className="admin-eyebrow">2. Resultado del escaneo • Stock del Club</p>
                  <h2 id="lote-qr-title" className="admin-card-title">
                    {loteScan.genetica} ({loteScan.codigo})
                  </h2>
                </div>
                <span className="admin-pill admin-pill-green">✔ Informe Lab. OK</span>
              </div>
              <div className="admin-info-box" style={{ gap: '6px', flex: 1, justifyContent: 'center' }}>
                <span className="admin-info-val">
                  THC {loteScan.thc} • CBD {loteScan.cbd} • Terpenos {loteScan.terpenos}
                </span>
                <span className="admin-info-sub">
                  Stock en sede: {loteScan.stockActualGr} {loteScan.unidad} ({loteScan.ubicacion})
                </span>
              </div>
              <div className="admin-operativo-actions">
                <Link to="/admin/stock" className="admin-btn admin-btn-dark">
                  Ir a Stock del Club →
                </Link>
              </div>
            </section>
          )}
        </div>
      ) : (
        <div role="tabpanel" aria-labelledby="tab-alertas" className="admin-operativo-alerts-wrap">
          {isCompactLayout && (
            <div
              className="admin-logistica-tablist"
              role="tablist"
              aria-label="Categorías de alertas de sede"
              style={{ marginBottom: '1rem' }}
            >
              {[
                { key: 'STOCK', label: `Stock bajo (${lotesCriticos.length})` },
                { key: 'LEGAL', label: `REPROCANN & Altas (${legalItems.length})` },
              ].map((sub, idx) => {
                const isSelected = alertaSubtab === sub.key;
                return (
                  <button
                    key={sub.key}
                    id={`alerta-subtab-${sub.key}`}
                    type="button"
                    role="tab"
                    className="admin-logistica-tab"
                    aria-selected={isSelected}
                    aria-controls={`alerta-panel-${sub.key}`}
                    tabIndex={isSelected ? 0 : -1}
                    onClick={() => setAlertaSubtab(sub.key)}
                    onKeyDown={(e) => handleAlertaTabKeyDown(e, idx)}
                  >
                    {sub.label}
                  </button>
                );
              })}
            </div>
          )}

          <div className="admin-grid-2 admin-operativo-grid">
            {/* Stock Crítico */}
            <section
              id="alerta-panel-STOCK"
              role={isCompactLayout ? 'tabpanel' : undefined}
              aria-labelledby={isCompactLayout ? 'alerta-subtab-STOCK' : 'alerta-stock-title'}
              hidden={isCompactLayout && alertaSubtab !== 'STOCK'}
              className="admin-card"
            >
              <div className="admin-card-head admin-card-head-mobile-center">
                <div>
                  <p className="admin-eyebrow">1. Sede CABA • Alertas de Stock</p>
                  <h2 id="alerta-stock-title" className="admin-card-title">
                    Stock bajo ({lotesCriticos.length})
                  </h2>
                </div>
                {!isCompactLayout && (
                  <span className="admin-pill admin-pill-warn">{lotesCriticos.length} críticos</span>
                )}
              </div>

              {isCompactLayout ? (
                <MobileCardCarousel
                  items={lotesCriticos}
                  getKey={(l) => l.codigo}
                  getSlideLabel={(l) => `${l.genetica} (${l.codigo})`}
                  carouselLabel="Alertas de stock crítico"
                  headerLeft={
                    lotesCriticos.length > 0 ? (
                      <Link to="/admin/stock" className="admin-btn admin-btn-outline admin-btn-sm">
                        Ver Inventario →
                      </Link>
                    ) : null
                  }
                  emptyContent={
                    <div className="admin-info-box" style={{ textAlign: 'center', gap: '12px' }}>
                      <span className="admin-cell-main">Sin lotes en nivel crítico por el momento.</span>
                      <Link to="/admin/stock" className="admin-btn admin-btn-outline admin-btn-sm" style={{ width: '100%' }}>
                        Abrir Inventario →
                      </Link>
                    </div>
                  }
                  renderSlide={(l) => (
                    <>
                      <div className="admin-ruta-slide-head">
                        <div className="admin-ruta-slide-top">
                          <span className="admin-ruta-remito-code">{l.codigo}</span>
                          <span className="admin-pill admin-pill-warn">
                            Restan {l.stockActualGr} {l.unidad}
                          </span>
                        </div>
                        <span className="admin-cell-main">{l.genetica}</span>
                        <span className="admin-cell-sub">
                          {l.ubicacion} • {l.visiblePortal ? 'Visible en portal' : 'Pausado en portal'}
                        </span>
                      </div>
                      <div className="admin-ruta-slide-foot" style={{ paddingTop: '10px' }}>
                        <button
                          type="button"
                          className={`admin-btn admin-btn-sm ${
                            l.visiblePortal ? 'admin-btn-dark' : 'admin-btn-gold'
                          }`}
                          onClick={() => handleToggleVisibilidad(l)}
                        >
                          {l.visiblePortal ? 'Pausar en Portal' : 'Reactivar en Portal'}
                        </button>
                      </div>
                    </>
                  )}
                />
              ) : (
                <>
                  {lotesCriticos.length === 0 ? (
                    <div className="admin-info-box" style={{ textAlign: 'center', padding: '20px' }}>
                      <span className="admin-cell-main">Sin lotes en nivel crítico por el momento.</span>
                    </div>
                  ) : (
                    lotesCriticos.map((l) => (
                      <div key={l.codigo} className="admin-row-card">
                        <div>
                          <span className="admin-cell-main">
                            {l.genetica} ({l.codigo})
                          </span>
                          <span className="admin-cell-sub">
                            Restan {l.stockActualGr} {l.unidad} en {l.ubicacion} •{' '}
                            {l.visiblePortal ? 'Visible en portal' : 'Pausado en portal'}
                          </span>
                        </div>
                        <button
                          type="button"
                          className={`admin-btn admin-btn-sm ${
                            l.visiblePortal ? 'admin-btn-dark' : 'admin-btn-gold'
                          }`}
                          onClick={() => handleToggleVisibilidad(l)}
                        >
                          {l.visiblePortal ? 'Pausar en Portal' : 'Reactivar'}
                        </button>
                      </div>
                    ))
                  )}
                  <Link
                    to="/admin/stock"
                    className="admin-btn admin-btn-outline"
                    style={{ marginBlockStart: 'auto' }}
                  >
                    Abrir Inventario Completo →
                  </Link>
                </>
              )}
            </section>

            {/* Vencimientos REPROCANN & Altas Web */}
            <section
              id="alerta-panel-LEGAL"
              role={isCompactLayout ? 'tabpanel' : undefined}
              aria-labelledby={isCompactLayout ? 'alerta-subtab-LEGAL' : 'alerta-legal-title'}
              hidden={isCompactLayout && alertaSubtab !== 'LEGAL'}
              className="admin-card"
            >
              <div className="admin-card-head admin-card-head-mobile-center">
                <div>
                  <p className="admin-eyebrow">2. Vencimientos REPROCANN &amp; Altas Web</p>
                  <h2 id="alerta-legal-title" className="admin-card-title">
                    REPROCANN por vencer y altas ({legalItems.length})
                  </h2>
                </div>
              </div>

              {isCompactLayout ? (
                <MobileCardCarousel
                  key={legalFiltro}
                  items={legalItemsFiltrados}
                  getKey={(item) => item.key}
                  getSlideLabel={(item) =>
                    item.kind === 'REPROCANN'
                      ? `${item.socio.nombre} — REPROCANN`
                      : `${item.sol.nombre} — Alta Web`
                  }
                  carouselLabel="Alertas REPROCANN y altas pendientes"
                  headerLeft={
                    legalItems.length > 0 ? (
                      <div className="admin-ruta-filters" role="group" aria-label="Filtrar alertas legales">
                        {[
                          { id: 'TODOS', label: 'Todos' },
                          { id: 'REPROCANN', label: 'REPROCANN' },
                          { id: 'ALTA', label: 'Altas' },
                        ].map((f) => (
                          <button
                            key={f.id}
                            type="button"
                            className="admin-ruta-filter-btn"
                            style={{ paddingInline: '7px', fontSize: '0.7rem' }}
                            aria-pressed={legalFiltro === f.id}
                            onClick={() => setLegalFiltro(f.id)}
                          >
                            {f.label}
                          </button>
                        ))}
                      </div>
                    ) : null
                  }
                  emptyContent={
                    <div className="admin-info-box" style={{ textAlign: 'center' }}>
                      <span className="admin-cell-main">
                        {legalItems.length === 0
                          ? 'Sin vencimientos REPROCANN ni altas pendientes.'
                          : 'Sin alertas en esta categoría.'}
                      </span>
                    </div>
                  }
                  renderSlide={(item) =>
                    item.kind === 'REPROCANN' ? (
                      <>
                        <div className="admin-ruta-slide-head">
                          <div className="admin-ruta-slide-top">
                            <span className="admin-ruta-remito-code">Socio #{item.socio.id}</span>
                            <span className="admin-pill admin-pill-warn">
                              Vence en {item.socio.reprocannDiasRestantes} días
                            </span>
                          </div>
                          <span className="admin-cell-main">{item.socio.nombre}</span>
                          <span className="admin-cell-sub">Certificado {item.socio.reprocannVence}</span>
                        </div>
                        <div className="admin-ruta-slide-foot" style={{ paddingTop: '10px' }}>
                          <button
                            type="button"
                            className="admin-btn admin-btn-dark admin-btn-sm"
                            onClick={() =>
                              notify(
                                `Recordatorio de renovación enviado por WhatsApp a ${item.socio.nombre}`,
                              )
                            }
                          >
                            Avisar WA
                          </button>
                        </div>
                      </>
                    ) : (
                      <>
                        <div className="admin-ruta-slide-head">
                          <div className="admin-ruta-slide-top">
                            <span className="admin-ruta-remito-code">ALTA WEB</span>
                            <span className="admin-pill admin-pill-gold">Pendiente</span>
                          </div>
                          <span className="admin-cell-main">{item.sol.nombre}</span>
                          <span className="admin-cell-sub">{item.sol.reprocann}</span>
                        </div>
                        <div className="admin-ruta-slide-foot" style={{ paddingTop: '10px' }}>
                          <Link to="/admin" className="admin-btn admin-btn-gold admin-btn-sm">
                            Revisar
                          </Link>
                        </div>
                      </>
                    )
                  }
                />
              ) : legalItems.length === 0 ? (
                <div className="admin-info-box" style={{ textAlign: 'center', padding: '20px' }}>
                  <span className="admin-cell-main">Sin vencimientos REPROCANN ni altas pendientes.</span>
                </div>
              ) : (
                <>
                  {reprocannPorVencer.map((s) => (
                    <div key={s.id} className="admin-row-card">
                      <div>
                        <span className="admin-cell-main">
                          {s.nombre} • Socio #{s.id}
                        </span>
                        <span className="admin-cell-sub">
                          Certificado vence en {s.reprocannDiasRestantes} días ({s.reprocannVence})
                        </span>
                      </div>
                      <button
                        type="button"
                        className="admin-btn admin-btn-dark admin-btn-sm"
                        onClick={() =>
                          notify(`Recordatorio de renovación enviado por WhatsApp a ${s.nombre}`)
                        }
                      >
                        Avisar WA
                      </button>
                    </div>
                  ))}

                  {solicitudesAlta.map((sol) => (
                    <div key={sol.id} className="admin-row-card">
                      <div>
                        <span className="admin-cell-main">{sol.nombre} • Alta Web</span>
                        <span className="admin-cell-sub">
                          {sol.reprocann} • Pendiente de aprobar
                        </span>
                      </div>
                      <Link to="/admin" className="admin-btn admin-btn-gold admin-btn-sm">
                        Revisar
                      </Link>
                    </div>
                  ))}
                </>
              )}
            </section>
          </div>
        </div>
      )}
    </AdminShell>
  );
}
