import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import PortalShell from '../../components/PortalShell';
import { useAdmin } from '../../data/adminContext';
import { MAX_TRANSPORT_GRAMS } from '../../data/plans';

const MOBILE_TABS = ['ENTREGA', 'ITEMS', 'RESUMEN'];

export default function PortalCheckout() {
  const navigate = useNavigate();
  const {
    socioActual,
    carrito,
    wellnessPack,
    getExtraGramPriceForSocio,
    quitarDelCarrito,
    confirmarPedidoSocio,
    notify,
  } = useAdmin();
  const extraGramPriceSocio = getExtraGramPriceForSocio(socioActual);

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

  const socioActivo = socioActual.estado === 'ACTIVO';
  const reprocannHabilitado =
    socioActual.reprocannEstado === 'APROBADO' && Number(socioActual.reprocannDiasRestantes || 0) > 0;
  const habilitadoDispensar = socioActivo && reprocannHabilitado;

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

  const montoExcedenteFlores = gramosExcedente * extraGramPriceSocio;
  const montoExcedenteDerivados = goterosExcedente * wellnessPack.precio;
  const totalAdicional = montoExcedenteFlores + montoExcedenteDerivados;

  const saldoPlanDespues = Math.max(0, saldoPlanAntes - gramosSolicitados);
  const excedeTopeTraslado = gramosSolicitados > MAX_TRANSPORT_GRAMS;
  const enviosDisponibles = Math.max(0, socioActual.enviosIncluidos - socioActual.enviosUsados);

  const itemsConCobertura = useMemo(
    () =>
      carrito.reduce(
        (acc, item) => {
          if (item.unidad === 'g') {
            const cubiertos = Math.min(item.gramos, acc.remGramos);
            const extra = Math.max(0, item.gramos - cubiertos);
            const costoExtra = extra * extraGramPriceSocio;
            acc.items.push({
              ...item,
              cubiertos,
              extra,
              costoExtra,
              badgeLabel:
                extra === 0
                  ? `CUBIERTO EN PLAN (${item.gramos}g)`
                  : cubiertos === 0
                    ? `FUERA DE PLAN (+$${costoExtra.toLocaleString('es-AR')} ARS)`
                    : `${cubiertos}g EN PLAN + ${extra}g EXTRA (+$${costoExtra.toLocaleString('es-AR')})`,
            });
            return { ...acc, remGramos: Math.max(0, acc.remGramos - cubiertos) };
          }
          const cubiertos = Math.min(item.gramos, acc.remGoteros);
          const extra = Math.max(0, item.gramos - cubiertos);
          const costoExtra = extra * wellnessPack.precio;
          acc.items.push({
            ...item,
            cubiertos,
            extra,
            costoExtra,
            badgeLabel:
              extra === 0
                ? 'INCLUIDO EN PLAN'
                : `FUERA DE PLAN (+$${costoExtra.toLocaleString('es-AR')} ARS)`,
          });
          return { ...acc, remGoteros: Math.max(0, acc.remGoteros - cubiertos) };
        },
        { remGramos: saldoPlanAntes, remGoteros: goterosRestantes, items: [] }
      ).items,
    [carrito, saldoPlanAntes, goterosRestantes, extraGramPriceSocio, wellnessPack.precio]
  );

  const handleConfirm = async (e) => {
    e.preventDefault();
    if (!habilitadoDispensar) {
      notify(
        !socioActivo
          ? 'Tu membresía está pausada. Contactá a Administración.'
          : 'Necesitás REPROCANN aprobado y vigente para confirmar tu pedido.',
        'error'
      );
      return;
    }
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
    const pedido = await confirmarPedidoSocio({ modalidad, franja, indicaciones });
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
      {/* En Desktop mostramos cabecera compacta; en Mobile 390px vamos directo al stepper 1-2-3 */}
      {!isCompactLayout && (
        <section className="admin-banner">
          <div className="admin-banner-info">
            <Link to="/portal/dispensario" className="admin-breadcrumb">
              ← Volver al Dispensario
            </Link>
            <div className="admin-title-row">
              <h1 className="admin-title">Confirmar pedido</h1>
              <span className="admin-tag admin-tag-success">
                EN PLAN: {saldoPlanAntes} G RESTANTES
              </span>
            </div>
            <p className="admin-subtitle">
              {socioActual.nombre} (#{socioActual.id}) • REPROCANN {socioActual.reprocannCodigo || 'Sin cargar'}
            </p>
          </div>
        </section>
      )}

      {!habilitadoDispensar && (
        <div className="portal-alert-banner is-danger" role="alert">
          <div>
            <strong>
              {!socioActivo
                ? 'Membresía pausada — Dispensación bloqueada'
                : 'REPROCANN no habilitado — Dispensación bloqueada'}
            </strong>
            <p className="admin-cell-sub" style={{ color: 'inherit' }}>
              {!socioActivo
                ? 'Contactá a Administración para reactivar tu membresía antes de solicitar pedidos.'
                : 'Para confirmar pedidos necesitás certificado REPROCANN aprobado y vigente (Ley 27.350).'}
            </p>
          </div>
          <Link to="/portal/membresia" className="admin-btn admin-btn-outline admin-btn-sm">
            Ir a Mi Membresía →
          </Link>
        </div>
      )}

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
            <div>
              <h2 id="mod-entrega-title" className="admin-card-title">
                Modalidad de entrega
              </h2>
              <p className="admin-cell-sub" style={{ marginTop: 2 }}>
                Paso 1 de 3 — Elegí dónde recibir o retirar tu solicitud.
              </p>
            </div>

            <div className="portal-opt-grid">
              <button
                type="button"
                className={`portal-opt-card ${modalidad === 'DOMICILIO' ? 'is-selected' : ''}`}
                aria-pressed={modalidad === 'DOMICILIO'}
                onClick={() => setModalidad('DOMICILIO')}
              >
                <div className="portal-opt-head">
                  <span className="portal-opt-title">Envío a Domicilio CABA</span>
                  <span className={`portal-opt-radio ${modalidad === 'DOMICILIO' ? 'is-checked' : ''}`} aria-hidden="true">
                    {modalidad === 'DOMICILIO' ? '✓' : ''}
                  </span>
                </div>
                <span className="admin-cell-sub" style={{ color: 'var(--p2-ink)' }}>
                  {socioActual.domicilio}
                </span>
                <span className="admin-pill admin-pill-green" style={{ alignSelf: 'flex-start' }}>
                  Bonificado en tu plan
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
                  <span className={`portal-opt-radio ${modalidad === 'SEDE' ? 'is-checked' : ''}`} aria-hidden="true">
                    {modalidad === 'SEDE' ? '✓' : ''}
                  </span>
                </div>
                <span className="admin-cell-sub" style={{ color: 'var(--p2-ink)' }}>
                  Palermo Hollywood • Lun a Vie 11 a 19 hs
                </span>
                <span className="admin-pill admin-pill-cream" style={{ alignSelf: 'flex-start' }}>
                  Sin cargo
                </span>
              </button>
            </div>

            <div>
              <p className="admin-label" style={{ marginBottom: 8 }}>
                Franja horaria preferida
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
                    style={isCompactLayout ? { justifyContent: 'center', paddingInline: '6px', fontSize: '0.76rem' } : undefined}
                    aria-pressed={franja === f.val}
                    onClick={() => setFranja(f.val)}
                  >
                    {isCompactLayout ? f.mob : f.val}
                  </button>
                ))}
              </div>
            </div>

            {isCompactLayout && (
              <div className="admin-step-footer" style={{ flexDirection: 'column', alignItems: 'stretch', gap: 8 }}>
                <span className="admin-cell-sub">
                  Entrega: {modalidad === 'DOMICILIO' ? 'Envío CABA' : 'Retiro Sede'} • {franja}
                </span>
                <button
                  type="button"
                  className="admin-btn portal-btn-forest"
                  onClick={() => setMobileTab('ITEMS')}
                >
                  Continuar a Ítems (2/3) →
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
            <div className="admin-card-head">
              <div>
                <h2 id="items-checkout-title" className="admin-card-title">
                  Seleccioná tus ítems ({carrito.length})
                </h2>
                <p className="admin-cell-sub">
                  Cupo en plan: {saldoPlanAntes} g disp. • Podés sumar excedente (${extraGramPriceSocio.toLocaleString('es-AR')}/g).
                </p>
              </div>
              <Link to="/portal/dispensario" className="admin-btn admin-btn-outline admin-btn-sm">
                Modificar Ítems
              </Link>
            </div>

            {itemsConCobertura.length === 0 ? (
              <div className="admin-info-box" style={{ textAlign: 'center', gap: 10 }}>
                <span className="admin-cell-main">Tu solicitud está vacía.</span>
                <Link to="/portal/dispensario" className="admin-btn portal-btn-forest admin-btn-sm">
                  Ir al Dispensario
                </Link>
              </div>
            ) : (
              itemsConCobertura.map((item) => (
                <div
                  key={item.codigo}
                  className={`portal-checkout-item-card ${item.extra > 0 ? 'is-extra' : ''}`}
                >
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                    <span className="admin-cell-main">
                      {item.genetica} • {item.gramos} {item.unidad}
                    </span>
                    <span className="admin-cell-sub">
                      Lote {item.codigo} • {item.tipo}
                    </span>
                    <span
                      className={`admin-pill ${item.extra > 0 ? 'admin-pill-warn' : 'admin-pill-green'}`}
                      style={{ alignSelf: 'flex-start', marginTop: 2 }}
                    >
                      {item.badgeLabel}
                    </span>
                  </div>
                  <button
                    type="button"
                    className="admin-btn admin-btn-outline admin-btn-sm"
                    onClick={() => quitarDelCarrito(item.codigo)}
                  >
                    Quitar
                  </button>
                </div>
              ))
            )}

            {gramosExcedente > 0 && !excedeTopeTraslado && (
              <div className="portal-alert-banner">
                <div>
                  <strong>Dispensación mixta habilitada (Tope legal: {MAX_TRANSPORT_GRAMS} g)</strong>
                  <p className="admin-cell-sub" style={{ color: 'inherit' }}>
                    {gramosEnPlan} g bonificados en tu plan + {gramosExcedente} g adicionales abonados aparte ($
                    {montoExcedenteFlores.toLocaleString('es-AR')} ARS).
                  </p>
                </div>
              </div>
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
                  className="admin-btn portal-btn-forest admin-btn-sm"
                  onClick={() => setMobileTab('RESUMEN')}
                >
                  Ir al Resumen (3/3) →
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
          className="admin-card"
        >
          <h2 id="balance-title" className="admin-card-title">
            Resumen de cupo y envío
          </h2>

          <div className="portal-summary-box">
            <div className="portal-summary-line">
              <span className="admin-cell-sub">Cupo mensual ({socioActual.planNombre || 'Sin plan'})</span>
              <strong>{socioActual.planTopeGramos} g</strong>
            </div>
            <div className="portal-summary-line">
              <span className="admin-cell-sub">Retirado previamente en el mes</span>
              <strong>- {socioActual.cupoUsadoGramos} g</strong>
            </div>
            <div className="portal-summary-line">
              <span className="admin-cell-sub">Solicitud actual a confirmar</span>
              <strong style={{ color: '#B45309' }}>- {gramosSolicitados} g</strong>
            </div>
            <hr style={{ border: 0, borderTop: '1px solid #E2E8F0', margin: '2px 0' }} />
            <div className="portal-summary-line is-total">
              <strong>Saldo restante del plan:</strong>
              <strong style={{ color: excedeTopeTraslado ? '#DC2626' : '#15803D' }}>
                {saldoPlanDespues} g
              </strong>
            </div>
            {excedeTopeTraslado && (
              <p style={{ fontSize: '0.78rem', color: '#DC2626', fontWeight: 700 }}>
                Supera el límite de {MAX_TRANSPORT_GRAMS} g permitidos para portación/traslado en vía pública. Dividí tu solicitud en dos entregas.
              </p>
            )}
          </div>

          <div className="portal-summary-box" style={{ backgroundColor: '#FFFFFF' }}>
            <span className="admin-cell-main">Liquidación de Aporte &amp; Logística</span>
            <div className="portal-summary-line">
              <span>Incluidas en plan ({gramosEnPlan} g)</span>
              <strong style={{ color: '#15803D' }}>BONIFICADO</strong>
            </div>
            {gramosExcedente > 0 && (
              <div className="portal-summary-line">
                <span>Excedente ({gramosExcedente} g × ${extraGramPriceSocio.toLocaleString('es-AR')})</span>
                <strong style={{ color: '#B45309' }}>+${montoExcedenteFlores.toLocaleString('es-AR')} ARS</strong>
              </div>
            )}
            {goterosExcedente > 0 && (
              <div className="portal-summary-line">
                <span>Pack Bienestar ({goterosExcedente})</span>
                <strong style={{ color: '#B45309' }}>+${montoExcedenteDerivados.toLocaleString('es-AR')} ARS</strong>
              </div>
            )}
            <div className="portal-summary-line">
              <span>Envío CABA (QR)</span>
              <strong style={{ color: '#15803D' }}>
                {modalidad === 'SEDE' || enviosDisponibles > 0 ? 'BONIFICADO ($0)' : 'EN SEDE'}
              </strong>
            </div>
            <hr style={{ border: 0, borderTop: '1px solid #E2E8F0', margin: '2px 0' }} />
            <div className="portal-summary-line is-total">
              <strong>Total adicional:</strong>
              <strong>
                {totalAdicional > 0
                  ? `$${totalAdicional.toLocaleString('es-AR')} ARS`
                  : '$0 ARS (Cubierto)'}
              </strong>
            </div>
          </div>

          <label style={{ display: 'flex', gap: 10, alignItems: 'flex-start', fontSize: '0.82rem', color: 'var(--p2-ink)', cursor: 'pointer' }}>
            <input
              type="checkbox"
              checked={aceptaLey}
              onChange={(e) => setAceptaLey(e.target.checked)}
              style={{ marginTop: 3 }}
            />
            <span>
              Declaro bajo juramento que el material solicitado es para mi uso fitoterapéutico exclusivo bajo Ley Nacional 27.350 (máx. {MAX_TRANSPORT_GRAMS} g por traslado).
            </span>
          </label>

          <button
            type="submit"
            className="admin-btn portal-btn-forest"
            disabled={!habilitadoDispensar || carrito.length === 0 || excedeTopeTraslado}
          >
            {isCompactLayout ? 'Confirmar y Generar QR ✔' : 'Confirmar Pedido y Generar Remito QR'}
          </button>
          <Link to="/portal/dispensario" className="admin-btn admin-btn-outline">
            ← Seguir Eligiendo Variedades
          </Link>
        </section>
      </form>
    </PortalShell>
  );
}
