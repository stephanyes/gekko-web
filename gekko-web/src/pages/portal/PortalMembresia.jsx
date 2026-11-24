import { useEffect, useState } from 'react';
import PortalShell from '../../components/PortalShell';
import AdminDialog from '../../components/AdminDialog';
import MobileCardCarousel from '../../components/MobileCardCarousel';
import { useAdmin } from '../../data/adminContext';
import { EXTRA_GRAM_PRICE, MEMBERSHIP_PLANS, WELLNESS_PACK } from '../../data/plans';

const MOBILE_TABS = ['CARNET', 'PLAN', 'COBERTURA'];

export default function PortalMembresia() {
  const {
    socioActual,
    solicitudesCambioPlan,
    solicitarCambioPlanSocio,
    actualizarReprocannSocio,
    notify,
  } = useAdmin();
  const [modalOpen, setModalOpen] = useState(false);
  const [planesModalOpen, setPlanesModalOpen] = useState(false);
  const [nuevoCodigo, setNuevoCodigo] = useState(socioActual.reprocannCodigo);
  const [nuevoArchivo, setNuevoArchivo] = useState('');
  const [planSeleccionadoNombre, setPlanSeleccionadoNombre] = useState('');
  const [motivoCambio, setMotivoCambio] = useState('');
  const [mobileTab, setMobileTab] = useState('CARNET');
  const [isCompactLayout, setIsCompactLayout] = useState(() =>
    typeof window !== 'undefined' ? window.matchMedia('(max-width: 768px)').matches : false,
  );

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 768px)');
    const onChange = (e) => setIsCompactLayout(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  const solicitudPendiente = solicitudesCambioPlan.find((r) => r.socioId === socioActual.id);

  const abrirModalPlanes = () => {
    const primeraOpcion = MEMBERSHIP_PLANS.find((p) => p.nombre !== socioActual.planNombre);
    setPlanSeleccionadoNombre(primeraOpcion ? primeraOpcion.nombre : '');
    setMotivoCambio('');
    setPlanesModalOpen(true);
  };

  const handleSolicitarCambioSubmit = (e) => {
    e.preventDefault();
    if (!planSeleccionadoNombre) return;
    const ok = solicitarCambioPlanSocio(socioActual.id, planSeleccionadoNombre, motivoCambio);
    if (ok) {
      setPlanesModalOpen(false);
      setMotivoCambio('');
    }
  };

  const handleRenovarSubmit = (e) => {
    e.preventDefault();
    actualizarReprocannSocio(socioActual.id, {
      codigo: nuevoCodigo,
      archivo: nuevoArchivo || `Certificado_Renovado_${socioActual.dni.replace(/\./g, '')}.pdf`,
    });
    setModalOpen(false);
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
      document.getElementById(`membresia-tab-${key}`)?.focus();
    }
  };

  const coberturasTabla = [
    {
      concepto: 'Flores mensuales',
      cobertura: `${socioActual.planTopeGramos} g incluidos en tu plan`,
      logistica: `Excedente: $${EXTRA_GRAM_PRICE.toLocaleString('es-AR')}/g (máx. 40 g por traslado)`,
      estado: 'Tu Plan Actual',
    },
    {
      concepto: 'Pack Bienestar (Derivados)',
      cobertura:
        socioActual.goterosIncluidos > 0
          ? `${socioActual.goterosIncluidos} unidad incluida (o $${WELLNESS_PACK.precio.toLocaleString('es-AR')} adicional)`
          : `Opcional por $${WELLNESS_PACK.precio.toLocaleString('es-AR')} ARS / mes`,
      logistica: '1 aceite 1:1, 2 cremas o 1 cartucho BHO 1 ml',
      estado: socioActual.goterosIncluidos > 0 ? 'Incluido' : 'Opcional',
    },
    {
      concepto: 'Envíos CABA',
      cobertura: `${socioActual.enviosIncluidos} envíos sin cargo al mes`,
      logistica: 'Cadetería habilitada con remito QR',
      estado: 'Verificado',
    },
    {
      concepto: 'REPROCANN y carnet',
      cobertura: 'Vinculación ONG + Médico',
      logistica: 'Credencial física CR80 y carnet digital',
      estado: 'Vigente',
    },
  ];

  const showCarnet = !isCompactLayout || mobileTab === 'CARNET';
  const showPlan = !isCompactLayout || mobileTab === 'PLAN';
  const showCobertura = !isCompactLayout || mobileTab === 'COBERTURA';

  return (
    <PortalShell>
      <section className="admin-banner admin-banner-mobile-center">
        <div className="admin-banner-info">
          <h1 className="admin-title">Mi membresía</h1>
          <p className="admin-subtitle">
            Carnet digital, cobertura mensual vigente y certificado REPROCANN.
          </p>
        </div>
        <div className="admin-banner-actions">
          <button
            type="button"
            className="admin-btn admin-btn-gold"
            onClick={() => setModalOpen(true)}
          >
            {isCompactLayout ? 'Actualizar REPROCANN' : 'Renovar Certificado REPROCANN'}
          </button>
        </div>
      </section>

      {isCompactLayout && (
        <div
          className="admin-logistica-tablist"
          role="tablist"
          aria-label="Secciones de mi membresía"
        >
          {[
            { key: 'CARNET', label: 'Carnet QR' },
            { key: 'PLAN', label: 'Plan y Cuota' },
            { key: 'COBERTURA', label: 'Cobertura' },
          ].map((tab, idx) => {
            const isSelected = mobileTab === tab.key;
            return (
              <button
                key={tab.key}
                id={`membresia-tab-${tab.key}`}
                type="button"
                role="tab"
                className="admin-logistica-tab"
                aria-selected={isSelected}
                aria-controls={`membresia-panel-${tab.key}`}
                tabIndex={isSelected ? 0 : -1}
                onClick={() => setMobileTab(tab.key)}
                onKeyDown={(e) => handleTabKeyDown(e, idx)}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      )}

      <div className="admin-grid-2" hidden={!showCarnet && !showPlan}>
        {/* Carnet Digital CR80 */}
        <section
          id="membresia-panel-CARNET"
          role={isCompactLayout ? 'tabpanel' : undefined}
          aria-labelledby={isCompactLayout ? 'membresia-tab-CARNET' : 'cr80-title'}
          hidden={!showCarnet}
          className="portal-cr80-card"
        >
          <div className="portal-cr80-top">
            <div>
              <span className="admin-info-lbl" style={{ color: '#D4A359' }}>
                ASOCIACIÓN CIVIL GEKKO • LEY NACIONAL 27.350
              </span>
              <h2 id="cr80-title" className="admin-card-title" style={{ color: '#F8F9F6', marginTop: 4 }}>
                Credencial Digital de Socio
              </h2>
            </div>
            <span className="admin-tag admin-tag-success">{socioActual.estado}</span>
          </div>

          <div className="portal-cr80-body">
            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <strong style={{ fontSize: '1.15rem', fontFamily: 'var(--font-geom)' }}>
                {socioActual.nombre}
              </strong>
              <span style={{ fontSize: '0.86rem', color: '#A7B8AE' }}>
                Legajo #{socioActual.id} • DNI {socioActual.dni}
              </span>
              <span style={{ fontSize: '0.86rem', color: '#D4A359', fontWeight: 700 }}>
                REPROCANN: {socioActual.reprocannCodigo}
              </span>
              <span style={{ fontSize: '0.8rem', color: '#A7B8AE' }}>
                Vence: {socioActual.reprocannVence} ({socioActual.reprocannDiasRestantes} días restantes)
              </span>
            </div>

            <div className="admin-qr-box" style={{ backgroundColor: '#F3EFE6' }} aria-label="Código QR Credencial Socio">
              <span className="admin-qr-badge" style={{ backgroundColor: '#1A382B', color: '#D4A359' }}>
                QR SOCIO
              </span>
            </div>
          </div>

          <div className="portal-cr80-actions" style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
            <button
              type="button"
              className="admin-btn admin-btn-gold admin-btn-sm"
              onClick={() => notify('Descargando credencial digital en formato PDF/Wallet...')}
            >
              Descargar Carnet PDF
            </button>
            <button
              type="button"
              className="admin-btn admin-btn-ghost-dark admin-btn-sm"
              onClick={() => notify(`Abriendo ${socioActual.reprocannArchivo}...`)}
            >
              Ver Certificado REPROCANN
            </button>
          </div>
        </section>

        {/* Estado Legal & Cuota Social + Acceso al Pop-up de Cambio de Plan */}
        <section
          id="membresia-panel-PLAN"
          role={isCompactLayout ? 'tabpanel' : undefined}
          aria-labelledby={isCompactLayout ? 'membresia-tab-PLAN' : 'cuota-title'}
          hidden={!showPlan}
          className="admin-card"
        >
          <div className="admin-card-head admin-card-head-mobile-center">
            <div>
              <h2 id="cuota-title" className="admin-card-title">
                Plan y cuota social
              </h2>
            </div>
            {solicitudPendiente ? (
              <span className="admin-pill admin-pill-warn">
                Cambio pendiente: {solicitudPendiente.planSolicitado}
              </span>
            ) : (
              <button
                type="button"
                className="admin-btn admin-btn-dark admin-btn-sm"
                onClick={abrirModalPlanes}
              >
                Solicitar cambio de plan
              </button>
            )}
          </div>

          <div className="admin-subgrid-2">
            <div className="admin-info-box">
              <span className="admin-info-lbl">Plan Asignado</span>
              <span className="admin-info-val">{socioActual.planNombre}</span>
              <span className="admin-info-sub">Aporte: ${socioActual.cuotaMonto.toLocaleString('es-AR')} ARS / mes</span>
            </div>
            <div className="admin-info-box">
              <span className="admin-info-lbl">Estado Cuota Noviembre</span>
              <span className="admin-info-val">{socioActual.cuotaEstado}</span>
              <span className="admin-info-sub">{socioActual.cuotaComprobante}</span>
            </div>
            <div className="admin-info-box">
              <span className="admin-info-lbl">Médico Vinculado</span>
              <span className="admin-info-val">{socioActual.medico}</span>
              <span className="admin-info-sub">{socioActual.patologia}</span>
            </div>
            <div className="admin-info-box">
              <span className="admin-info-lbl">Domicilio Habilitado CABA</span>
              <span className="admin-info-val">{socioActual.domicilio}</span>
              <span className="admin-info-sub">{socioActual.barrio}</span>
            </div>
          </div>
        </section>
      </div>

      {/* Cobertura: Carrusel móvil / Tabla Desktop */}
      <section
        id="membresia-panel-COBERTURA"
        role={isCompactLayout ? 'tabpanel' : undefined}
        aria-labelledby={isCompactLayout ? 'membresia-tab-COBERTURA' : 'tabla-mem-title'}
        hidden={!showCobertura}
        className="admin-card"
      >
        <div className="admin-card-head admin-card-head-mobile-center">
          <div>
            <h2 id="tabla-mem-title" className="admin-card-title">
              Qué incluye tu plan
            </h2>
          </div>
          {!isCompactLayout && !solicitudPendiente && (
            <button
              type="button"
              className="admin-btn admin-btn-outline admin-btn-sm"
              onClick={abrirModalPlanes}
            >
              Ver todos los planes
            </button>
          )}
        </div>

        {isCompactLayout ? (
          <MobileCardCarousel
            items={coberturasTabla}
            getKey={(row) => row.concepto}
            getSlideLabel={(row) => row.concepto}
            carouselLabel="Cobertura de membresía"
            headerLeft={
              !solicitudPendiente ? (
                <button
                  type="button"
                  className="admin-btn admin-btn-outline admin-btn-sm"
                  onClick={abrirModalPlanes}
                >
                  Ver Planes →
                </button>
              ) : null
            }
            renderSlide={(row) => (
              <>
                <div className="admin-ruta-slide-head">
                  <div className="admin-ruta-slide-top">
                    <span className="admin-ruta-remito-code">{row.concepto}</span>
                    <span className="admin-pill admin-pill-green">{row.estado}</span>
                  </div>
                  <span className="admin-cell-main">{row.cobertura}</span>
                </div>
                <div className="admin-ruta-slide-body">
                  <div className="admin-ruta-slide-row">
                    <span className="admin-ruta-slide-lbl">Logística / Modalidad</span>
                    <span className="admin-cell-sub" style={{ color: 'var(--ink)' }}>
                      {row.logistica}
                    </span>
                  </div>
                </div>
              </>
            )}
          />
        ) : (
          <div tabIndex={0} role="region" aria-labelledby="mem-table-caption" className="admin-table-wrapper">
            <table className="admin-table">
              <caption id="mem-table-caption">Cobertura mensual y logística de membresía</caption>
              <thead>
                <tr>
                  <th>Concepto</th>
                  <th>Cobertura Mensual Incluida</th>
                  <th>Logística / Modalidad</th>
                  <th>Estado</th>
                </tr>
              </thead>
              <tbody>
                {coberturasTabla.map((row) => (
                  <tr key={row.concepto}>
                    <th scope="row">{row.concepto}</th>
                    <td data-label="Cobertura">{row.cobertura}</td>
                    <td data-label="Logística">{row.logistica}</td>
                    <td data-label="Estado">
                      <span className="admin-pill admin-pill-green">{row.estado}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Modal Renovar REPROCANN */}
      <AdminDialog
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Actualizar Certificado REPROCANN"
      >
        <form onSubmit={handleRenovarSubmit} className="admin-form-grid">
          <div className="admin-field admin-field-full">
            <label htmlFor="renovar-cod" className="admin-label">
              Nuevo Código / N° de Trámite REPROCANN *
            </label>
            <input
              id="renovar-cod"
              type="text"
              className="admin-input"
              required
              value={nuevoCodigo}
              onChange={(e) => setNuevoCodigo(e.target.value)}
            />
          </div>

          <div className="admin-field admin-field-full">
            <label htmlFor="renovar-archivo" className="admin-label">
              Nombre del PDF emitido por Mi Argentina
            </label>
            <input
              id="renovar-archivo"
              type="text"
              className="admin-input"
              placeholder="Ej: Certificado_REPROCANN_2027.pdf"
              value={nuevoArchivo}
              onChange={(e) => setNuevoArchivo(e.target.value)}
            />
          </div>

          <div className="admin-dialog-actions">
            <button type="button" className="admin-btn admin-btn-outline" onClick={() => setModalOpen(false)}>
              Cancelar
            </button>
            <button type="submit" className="admin-btn admin-btn-gold">
              Validar
            </button>
          </div>
        </form>
      </AdminDialog>

      {/* Pop-up Compacto: Planes Disponibles + Solicitud de Cambio a Admin */}
      <AdminDialog
        open={planesModalOpen}
        onClose={() => setPlanesModalOpen(false)}
        title="Planes de membresía y solicitud de cambio"
      >
        <form onSubmit={handleSolicitarCambioSubmit} className="admin-form-grid">
          <div className="admin-field admin-field-full">
            <span className="admin-label">Elegí el plan al que querés pasar</span>
            <div className="portal-plan-list" role="radiogroup" aria-label="Planes disponibles">
              {MEMBERSHIP_PLANS.map((plan) => {
                const esActual = socioActual.planNombre === plan.nombre;
                const esSelected = planSeleccionadoNombre === plan.nombre;
                return (
                  <button
                    key={plan.id}
                    type="button"
                    role="radio"
                    aria-checked={esSelected}
                    disabled={esActual}
                    className={`portal-plan-option ${esSelected ? 'is-selected' : ''}`}
                    onClick={() => setPlanSeleccionadoNombre(plan.nombre)}
                  >
                    <div>
                      <span className="admin-cell-main" style={{ color: esSelected ? '#F8F9F6' : undefined }}>
                        {plan.nombre}
                      </span>
                      <span className="admin-cell-sub" style={{ color: esSelected ? '#A7B8AE' : undefined }}>
                        ${plan.precioGramo.toLocaleString('es-AR')}/g • {plan.enviosIncluidos} envío(s) CABA sin cargo
                        {plan.goterosIncluidos > 0 ? ' • 1 derivado' : ''}
                      </span>
                    </div>
                    <span className={`admin-pill ${esActual ? 'admin-pill-green' : 'admin-pill-gold'}`}>
                      {esActual ? 'Actual' : `$${plan.precio.toLocaleString('es-AR')}`}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="admin-field admin-field-full admin-info-box">
            <span className="admin-info-lbl">{WELLNESS_PACK.nombre} • ${WELLNESS_PACK.precio.toLocaleString('es-AR')}/mes</span>
            <span className="admin-info-sub">
              Opcional en cualquier plan: 1 aceite medicinal 1:1, 2 cremas (diaria + terapéutica) o 1 cartucho BHO 1 ml. Excedente de flores: ${EXTRA_GRAM_PRICE.toLocaleString('es-AR')}/g (máx. 40 g por traslado).
            </span>
          </div>

          <div className="admin-field admin-field-full">
            <label htmlFor="motivo-cambio-plan" className="admin-label">
              Motivo para Administración (opcional)
            </label>
            <textarea
              id="motivo-cambio-plan"
              className="admin-textarea"
              placeholder="Ej: Ajuste de dosis indicado en último control..."
              value={motivoCambio}
              onChange={(e) => setMotivoCambio(e.target.value)}
            />
          </div>

          <span className="admin-info-sub admin-field-full" style={{ textAlign: 'center' }}>
            Sujeto a aprobación administrativa.
          </span>

          <div className="admin-dialog-actions">
            <button
              type="button"
              className="admin-btn admin-btn-outline"
              onClick={() => setPlanesModalOpen(false)}
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="admin-btn admin-btn-gold"
              disabled={!planSeleccionadoNombre}
            >
              Enviar Solicitud
            </button>
          </div>
        </form>
      </AdminDialog>
    </PortalShell>
  );
}
