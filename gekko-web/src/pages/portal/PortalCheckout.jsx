import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import PortalShell from '../../components/PortalShell';
import { useAdmin } from '../../data/adminContext';
import { EXTRA_GRAM_PRICE, MAX_TRANSPORT_GRAMS, WELLNESS_PACK } from '../../data/plans';

const MOBILE_TABS = ['ENTREGA', 'ITEMS', 'RESUMEN'];

export default function PortalCheckout() {
  const navigate = useNavigate();
  const { socioActual, carrito, quitarDelCarrito, confirmarPedidoSocio, notify } = useAdmin();

  const [modalidad, setModalidad] = useState('DOMICILIO'); // 'DOMICILIO' | 'SEDE'
  const [franja, setFranja] = useState('14:00 a 18:00 hs');
  const [indicaciones, setIndicaciones] = useState(
    'Timbre 4B. Si no responde el portero eléctrico, avisar por WhatsApp al llegar.'
  );
  const [aceptaLey, setAceptaLey] = useState(true);
  const [mobileTab, setMobileTab] = useState('ENTREGA');
  const [isCompactLayout, setIsCompactLayout] = useState(() =>
    typeof window !== 'undefined' ? window.matchMedia('(max-width: 768px)').matches : false,
  );

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 768px)');
    const onChange = (e) => setIsCompactLayout(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  const gramosSolicitados = carrito
    .filter((i) => i.unidad === 'g')
    .reduce((acc, i) => acc + i.gramos, 0);
  const goterosSolicitados = carrito
    .filter((i) => i.unidad !== 'g')
    .reduce((acc, i) => acc + i.gramos, 0);

  const saldoPlanAntes = Math.max(0, socioActual.planTopeGramos - socioActual.cupoUsadoGramos);
  const gramosEnPlan = Math.min(gramosSolicitados, saldoPlanAntes);
  const gramosExcedente = Math.max(0, gramosSolicitados - saldoPlanAntes);
  const goterosRestantes = Math.max(0, socioActual.goterosIncluidos - socioActual.goterosRetirados);
  const goterosExcedente = Math.max(0, goterosSolicitados - goterosRestantes);

  const montoExcedenteFlores = gramosExcedente * EXTRA_GRAM_PRICE;
  const montoExcedenteDerivados = goterosExcedente * WELLNESS_PACK.precio;
  const totalAdicional = montoExcedenteFlores + montoExcedenteDerivados;

  const saldoPlanDespues = Math.max(0, saldoPlanAntes - gramosSolicitados);
  const excedeTopeTraslado = gramosSolicitados > MAX_TRANSPORT_GRAMS;
  const enviosDisponibles = Math.max(0, socioActual.enviosIncluidos - socioActual.enviosUsados);

  const handleConfirm = (e) => {
    e.preventDefault();
    if (carrito.length === 0) {
      notify('Agregá al menos una variedad desde el Dispensario', 'warning');
      return;
    }
    if (excedeTopeTraslado) {
      notify(`El pedido supera el máximo de ${MAX_TRANSPORT_GRAMS} g por traslado REPROCANN`, 'error');
      return;
    }
    if (!aceptaLey) {
      notify('Debés aceptar la declaración jurada Ley 27.350', 'error');
      return;
    }
    const pedido = confirmarPedidoSocio({ modalidad, franja, indicaciones });
    if (pedido) {
      navigate('/portal/historial');
    }
  };

  const handleTabKeyDown = (e, idx) => {
    let nextIdx = null;
    if (e.key === 'ArrowRight') nextIdx = (idx + 1) % MOBILE_TABS.length;
    else if (e.key === 'ArrowLeft')
      nextIdx = (idx - 1 + MOBILE_TABS.length) % MOBILE_TABS.length;
    else if (e.key === 'Home') nextIdx = 0;
    else if (e.key === 'End') nextIdx = MOBILE_TABS.length - 1;

    if (nextIdx !== null) {
      e.preventDefault();
      const key = MOBILE_TABS[nextIdx];
      setMobileTab(key);
      document.getElementById(`checkout-tab-${key}`)?.focus();
    }
  };

  const showEntrega = !isCompactLayout || mobileTab === 'ENTREGA';
  const showItems = !isCompactLayout || mobileTab === 'ITEMS';
  const showResumen = !isCompactLayout || mobileTab === 'RESUMEN';

  return (
    <PortalShell>
      <section className="admin-banner admin-banner-mobile-center">
        <div className="admin-banner-info">
          <Link to="/portal/dispensario" className="admin-breadcrumb">
            {isCompactLayout
              ? '← VOLVER AL DISPENSARIO'
              : '← VOLVER AL DISPENSARIO • PASO 2 DE 2: CONFIRMACIÓN & LOGÍSTICA'}
          </Link>
          <div className="admin-title-row">
            <h1 className="admin-title">Confirmar pedido</h1>
            <span className="admin-tag admin-tag-success">
              EN PLAN: {saldoPlanAntes} G RESTANTES
            </span>
          </div>
          <p className="admin-subtitle">
            {socioActual.nombre} (#{socioActual.id}) • REPROCANN {socioActual.reprocannCodigo}
          </p>
        </div>
      </section>

      {isCompactLayout && (
        <div className="admin-logistica-tablist" role="tablist" aria-label="Pasos de confirmación">
          {[
            { key: 'ENTREGA', label: '1. Entrega' },
            { key: 'ITEMS', label: `2. Ítems (${carrito.length})` },
            { key: 'RESUMEN', label: '3. Resumen' },
          ].map((tab, idx) => {
            const selected = mobileTab === tab.key;
            return (
              <button
                key={tab.key}
                id={`checkout-tab-${tab.key}`}
                type="button"
                role="tab"
                className="admin-logistica-tab"
                aria-selected={selected}
                aria-controls={`checkout-panel-${tab.key}`}
                tabIndex={selected ? 0 : -1}
                onClick={() => setMobileTab(tab.key)}
                onKeyDown={(e) => handleTabKeyDown(e, idx)}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      )}

      <form onSubmit={handleConfirm} className="admin-grid-split">
        {/* Columna Izquierda: Modalidad + Ítems */}
        <div className="portal-col-stack" hidden={!showEntrega && !showItems}>
          <section
            id="checkout-panel-ENTREGA"
            role={isCompactLayout ? 'tabpanel' : undefined}
            aria-labelledby={isCompactLayout ? 'checkout-tab-ENTREGA' : 'mod-entrega-title'}
            hidden={!showEntrega}
            className="admin-card"
          >
            <h2 id="mod-entrega-title" className="admin-card-title">
              {isCompactLayout ? 'Modalidad de entrega' : '1. Modalidad de entrega'}
            </h2>

            <div className="portal-opt-grid">
              <button
                type="button"
                className={`portal-opt-card ${modalidad === 'DOMICILIO' ? 'is-selected' : ''}`}
                aria-pressed={modalidad === 'DOMICILIO'}
                onClick={() => setModalidad('DOMICILIO')}
              >
                <div className="portal-opt-head">
                  <span className="portal-opt-title">Envío a Domicilio CABA</span>
                  <span className={`admin-pill ${modalidad === 'DOMICILIO' ? 'admin-pill-warn' : 'admin-pill-green'}`}>
                    {modalidad === 'DOMICILIO' ? 'Seleccionado' : 'Disponible'}
                  </span>
                </div>
                <span style={{ fontSize: '0.84rem', color: modalidad === 'DOMICILIO' ? '#D4A359' : 'var(--ink)' }}>
                  {socioActual.domicilio}
                </span>
                <span style={{ fontSize: '0.78rem', opacity: 0.85 }}>
                  Remito QR Ley 27.350 • Bonificado en tu plan
                </span>
              </button>

              <button
                type="button"
                className={`portal-opt-card ${modalidad === 'SEDE' ? 'is-selected' : ''}`}
                aria-pressed={modalidad === 'SEDE'}
                onClick={() => setModalidad('SEDE')}
              >
                <div className="portal-opt-head">
                  <span className="portal-opt-title">Retiro en Sede Club</span>
                  <span className={`admin-pill ${modalidad === 'SEDE' ? 'admin-pill-warn' : 'admin-pill-green'}`}>
                    {modalidad === 'SEDE' ? 'Seleccionado' : 'Sin Cargo'}
                  </span>
                </div>
                <span style={{ fontSize: '0.84rem', color: modalidad === 'SEDE' ? '#D4A359' : 'var(--ink)' }}>
                  Sede Palermo Hollywood (Con turno previo)
                </span>
                <span style={{ fontSize: '0.78rem', opacity: 0.85 }}>
                  Lunes a Viernes de 11:00 a 19:00 hs • Presentar DNI
                </span>
              </button>
            </div>

            <div>
              <p className="admin-label" style={{ marginBottom: 8, textAlign: isCompactLayout ? 'center' : undefined }}>
                Franja horaria preferida:
              </p>
              <div
                className={isCompactLayout ? 'portal-pouch-row' : 'admin-tabs'}
                role="group"
                aria-label="Elegir franja horaria"
              >
                {[
                  { val: '10:00 a 14:00 hs', mob: '10 a 14 hs' },
                  { val: '14:00 a 18:00 hs', mob: '14 a 18 hs' },
                  { val: '18:00 a 20:00 hs', mob: '18 a 20 hs' },
                ].map((f) => (
                  <button
                    key={f.val}
                    type="button"
                    className="admin-tab-btn"
                    style={isCompactLayout ? { justifyContent: 'center', paddingInline: '6px', fontSize: '0.74rem' } : undefined}
                    aria-pressed={franja === f.val}
                    onClick={() => setFranja(f.val)}
                  >
                    {isCompactLayout ? f.mob : f.val}
                  </button>
                ))}
              </div>
            </div>

            <div className="admin-info-box" style={isCompactLayout ? { textAlign: 'center' } : undefined}>
              <span className="admin-info-val">Límite de traslado REPROCANN (máx. {MAX_TRANSPORT_GRAMS} g)</span>
              <span className="admin-info-sub">
                El pedido viaja sellado con precinto numerado y remito QR a tu nombre. Nunca más de 40 g por traslado.
              </span>
            </div>

            {isCompactLayout && (
              <div className="admin-step-footer">
                <button
                  type="button"
                  className="admin-btn admin-btn-dark admin-btn-sm"
                  onClick={() => setMobileTab('ITEMS')}
                >
                  Siguiente: Ítems ({carrito.length}) →
                </button>
              </div>
            )}
          </section>

          <section
            id="checkout-panel-ITEMS"
            role={isCompactLayout ? 'tabpanel' : undefined}
            aria-labelledby={isCompactLayout ? 'checkout-tab-ITEMS' : 'items-checkout-title'}
            hidden={!showItems}
            className="admin-card"
          >
            <div className="admin-card-head admin-card-head-mobile-center">
              <div>
                <h2 id="items-checkout-title" className="admin-card-title">
                  {isCompactLayout ? `Detalle del pedido (${carrito.length})` : `2. Detalle del pedido (${carrito.length})`}
                </h2>
              </div>
              <Link to="/portal/dispensario" className="admin-btn admin-btn-outline admin-btn-sm">
                Modificar Ítems
              </Link>
            </div>

            {carrito.length === 0 ? (
              <div className="admin-info-box" style={{ textAlign: 'center', gap: '10px' }}>
                <span className="admin-cell-main">Tu solicitud está vacía.</span>
                <Link to="/portal/dispensario" className="admin-btn admin-btn-dark admin-btn-sm" style={{ width: '100%' }}>
                  Ir al Dispensario
                </Link>
              </div>
            ) : (
              carrito.map((item) => (
                <div key={item.codigo} className="admin-row-card">
                  <div>
                    <span className="admin-cell-main">
                      {item.genetica} • {item.gramos} {item.unidad} ({item.tipo})
                    </span>
                    <span className="admin-cell-sub">Lote {item.codigo} • Lab. OK</span>
                  </div>
                  <div className="portal-checkout-item-actions">
                    <span className="admin-pill admin-pill-green">En Plan</span>
                    <button
                      type="button"
                      className="admin-btn admin-btn-outline admin-btn-sm"
                      onClick={() => quitarDelCarrito(item.codigo)}
                    >
                      Quitar
                    </button>
                  </div>
                </div>
              ))
            )}

            <div className="admin-field">
              <label htmlFor="checkout-notas" className="admin-label">
                Indicaciones para el cadete / timbre (opcional)
              </label>
              <textarea
                id="checkout-notas"
                className="admin-textarea"
                value={indicaciones}
                onChange={(e) => setIndicaciones(e.target.value)}
              />
            </div>

            {isCompactLayout && (
              <div className="admin-step-footer">
                <button
                  type="button"
                  className="admin-btn admin-btn-outline admin-btn-sm"
                  onClick={() => setMobileTab('ENTREGA')}
                >
                  ← Entrega
                </button>
                <button
                  type="button"
                  className="admin-btn admin-btn-gold admin-btn-sm"
                  onClick={() => setMobileTab('RESUMEN')}
                >
                  Siguiente: Resumen →
                </button>
              </div>
            )}
          </section>
        </div>

        {/* Columna Derecha: Balance & Confirmación */}
        <section
          id="checkout-panel-RESUMEN"
          role={isCompactLayout ? 'tabpanel' : undefined}
          aria-labelledby={isCompactLayout ? 'checkout-tab-RESUMEN' : 'balance-title'}
          hidden={!showResumen}
          className="admin-card is-dark"
        >
          <h2 id="balance-title" className="admin-card-title">
            Resumen de cupo y envío
          </h2>

          <div
            className="admin-info-box"
            style={{ backgroundColor: '#142820', borderColor: 'rgba(212, 163, 89, 0.25)', gap: '10px' }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.88rem', color: '#A7B8AE' }}>
              <span>Cupo mensual ({socioActual.planNombre})</span>
              <strong style={{ color: '#F8F9F6' }}>{socioActual.planTopeGramos} g</strong>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.88rem', color: '#A7B8AE' }}>
              <span>Retirado previamente en el mes</span>
              <strong style={{ color: '#F8F9F6' }}>- {socioActual.cupoUsadoGramos} g</strong>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.88rem', color: '#D4A359' }}>
              <span>Solicitud actual a confirmar</span>
              <strong>- {gramosSolicitados} g</strong>
            </div>
            <hr style={{ border: 0, borderTop: '1px solid #26493A', margin: '4px 0' }} />
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.95rem', color: '#F8F9F6' }}>
              <strong>Saldo restante del plan:</strong>
              <strong style={{ color: excedeTopeTraslado ? '#f87171' : '#10B981' }}>
                {saldoPlanDespues} g
              </strong>
            </div>
            {gramosExcedente > 0 && !excedeTopeTraslado && (
              <p style={{ fontSize: '0.78rem', color: '#D4A359', fontWeight: 700 }}>
                Cubiertos en plan: {gramosEnPlan} g • Excedente fuera de plan: {gramosExcedente} g (se abona aparte).
              </p>
            )}
            {excedeTopeTraslado && (
              <p style={{ fontSize: '0.78rem', color: '#f87171', fontWeight: 700 }}>
                Supera el límite de {MAX_TRANSPORT_GRAMS} g permitidos para portación/traslado en vía pública. Dividí tu solicitud en dos entregas.
              </p>
            )}
          </div>

          <div className="admin-paper-preview">
            <span className="admin-cell-main">Liquidación de Aporte &amp; Logística</span>
            <div className="portal-summary-line">
              <span>Incluidas en plan ({gramosEnPlan} g)</span>
              <strong style={{ color: '#10B981' }}>BONIFICADO</strong>
            </div>
            {gramosExcedente > 0 && (
              <div className="portal-summary-line">
                <span>Excedente ({gramosExcedente} g × ${EXTRA_GRAM_PRICE.toLocaleString('es-AR')})</span>
                <strong style={{ color: '#B07824' }}>+${montoExcedenteFlores.toLocaleString('es-AR')} ARS</strong>
              </div>
            )}
            {goterosExcedente > 0 && (
              <div className="portal-summary-line">
                <span>Pack Bienestar ({goterosExcedente})</span>
                <strong style={{ color: '#B07824' }}>+${montoExcedenteDerivados.toLocaleString('es-AR')} ARS</strong>
              </div>
            )}
            <div className="portal-summary-line">
              <span>Envío CABA (QR)</span>
              <strong style={{ color: '#10B981' }}>
                {modalidad === 'SEDE' || enviosDisponibles > 0 ? 'BONIFICADO ($0)' : 'EN SEDE'}
              </strong>
            </div>
            <hr style={{ border: 0, borderTop: '1px solid rgba(26,56,43,0.16)', margin: '4px 0' }} />
            <div className="portal-summary-line is-total">
              <strong>Total adicional:</strong>
              <strong>
                {totalAdicional > 0
                  ? `$${totalAdicional.toLocaleString('es-AR')} ARS`
                  : '$0 ARS (Cubierto)'}
              </strong>
            </div>
          </div>

          <label style={{ display: 'flex', gap: '10px', alignItems: 'flex-start', fontSize: '0.82rem', color: '#F8F9F6', cursor: 'pointer' }}>
            <input
              type="checkbox"
              checked={aceptaLey}
              onChange={(e) => setAceptaLey(e.target.checked)}
              style={{ marginTop: 3 }}
            />
            <span>
              Declaro bajo juramento que el material solicitado es para mi uso fitoterapéutico exclusivo bajo Ley Nacional 27.350.
            </span>
          </label>

          <button
            type="submit"
            className="admin-btn admin-btn-gold"
            disabled={carrito.length === 0 || excedeTopeTraslado}
          >
            {isCompactLayout ? 'Confirmar y Generar QR ✔' : 'Confirmar Pedido y Generar Remito QR'}
          </button>
          <Link to="/portal/dispensario" className="admin-btn admin-btn-ghost-dark">
            ← Seguir Eligiendo Variedades
          </Link>
        </section>
      </form>
    </PortalShell>
  );
}
