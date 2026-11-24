import { useState, useRef, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import PortalShell from '../../components/PortalShell';
import MobileCardCarousel from '../../components/MobileCardCarousel';
import { useAdmin } from '../../data/adminContext';

const MOBILE_TABS = [
  { id: 'CUENTA', tabId: 'tab-portal-cuenta' },
  { id: 'PLAN', tabId: 'tab-portal-plan' },
  { id: 'DISPONIBLES', tabId: 'tab-portal-disponibles' },
];

export default function PortalResumen() {
  const { socioActual, pedidos, lotes } = useAdmin();
  const [isCompactLayout, setIsCompactLayout] = useState(
    () => typeof window !== 'undefined' && window.matchMedia('(max-width: 768px)').matches
  );
  const [mobileSection, setMobileSection] = useState('CUENTA');
  const [simularSinDatos, setSimularSinDatos] = useState(false);
  const tabRefs = useRef({});

  useEffect(() => {
    const mql = window.matchMedia('(max-width: 768px)');
    const onChange = (e) => setIsCompactLayout(e.matches);
    mql.addEventListener('change', onChange);
    return () => mql.removeEventListener('change', onChange);
  }, []);

  const tienePlan = !simularSinDatos && socioActual.planTopeGramos > 0 && Boolean(socioActual.planNombre);
  const tieneReprocann =
    !simularSinDatos && Boolean(socioActual.reprocannCodigo) && socioActual.reprocannDiasRestantes > 0;

  const topeGramos = tienePlan ? socioActual.planTopeGramos : 0;
  const usadoGramos = tienePlan ? socioActual.cupoUsadoGramos : 0;
  const cupoRestantePlan = Math.max(0, topeGramos - usadoGramos);
  const cupoPct = topeGramos > 0 ? Math.min(100, Math.round((usadoGramos / topeGramos) * 100)) : 0;
  const enviosRestantes = tienePlan
    ? Math.max(0, socioActual.enviosIncluidos - socioActual.enviosUsados)
    : 0;

  const misPedidos = simularSinDatos ? [] : pedidos.filter((p) => p.socioId === socioActual.id);
  const ultimoPedido = misPedidos[0] || null;
  const lotesActivos = simularSinDatos
    ? []
    : lotes.filter((l) => l.visiblePortal && l.stockActualGr > 0);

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
    if (id === 'CUENTA') return 'Mi Cuenta';
    if (id === 'PLAN') return 'Mi Plan';
    return `Disponibles (${lotesActivos.length})`;
  };

  const getLoteSlideLabel = useCallback(
    (l, idx, total) => `Variedad ${idx + 1} de ${total}: ${l.genetica}`,
    []
  );

  return (
    <PortalShell>
      {/* Banner Bienvenida Paciente */}
      <section className="admin-banner admin-banner-mobile-center">
        <div className="admin-banner-info">
          <div className="admin-title-row">
            <h1 className="admin-title">Hola, {socioActual.nombre}</h1>
            <span className="admin-tag admin-tag-success">SOCIO #{socioActual.id}</span>
            <span className="admin-tag admin-tag-dark-gold">
              {!tienePlan
                ? 'PLAN PENDIENTE'
                : socioActual.cuotaEstado === 'ABONADO'
                ? 'CUOTA AL DÍA'
                : 'CUOTA PENDIENTE'}
            </span>
          </div>
          <p className="admin-subtitle">
            {tienePlan ? socioActual.planNombre : 'Plan pendiente de asignación'} •{' '}
            {tieneReprocann
              ? `REPROCANN ${socioActual.reprocannCodigo} (Vigente ${socioActual.reprocannDiasRestantes} días)`
              : 'REPROCANN pendiente de validación'}
          </p>
        </div>

        <div className="admin-banner-actions portal-resumen-actions">
          <Link to="/portal/membresia" className="admin-btn admin-btn-ghost-dark">
            {isCompactLayout ? 'Carnet QR' : 'Ver Carnet QR'}
          </Link>
          <Link to="/portal/dispensario" className="admin-btn admin-btn-gold">
            {isCompactLayout ? 'Nuevo Pedido →' : 'Solicitar Pedido →'}
          </Link>
        </div>
      </section>

      {/* Tabs de sección solo en Mobile (<= 768px) */}
      {isCompactLayout && (
        <div className="admin-logistica-tablist" role="tablist" aria-label="Secciones de mi resumen">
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

      {/* 3 Tarjetas Resumen */}
      <section
        className="admin-kpi-grid portal-resumen-kpis"
        aria-label={isCompactLayout ? undefined : 'Resumen de cuenta del socio'}
        aria-labelledby={isCompactLayout ? 'tab-portal-cuenta' : undefined}
        role={isCompactLayout ? 'tabpanel' : undefined}
        tabIndex={isCompactLayout && mobileSection === 'CUENTA' ? 0 : undefined}
        hidden={isCompactLayout && mobileSection !== 'CUENTA'}
      >
        <article className="admin-kpi-card is-featured">
          <div className="admin-kpi-top">
            <span className="admin-kpi-label">Cupo Mensual Incluido</span>
            <span className={`admin-pill ${tienePlan ? 'admin-pill-green' : 'admin-pill-warn'}`}>
              {!tienePlan
                ? 'Sin plan'
                : cupoRestantePlan > 0
                ? `${cupoRestantePlan} g disponibles`
                : 'Plan completo'}
            </span>
          </div>
          <div className="admin-kpi-value" style={!tienePlan ? { fontSize: '1.35rem' } : undefined}>
            {tienePlan ? `${usadoGramos} / ${topeGramos} g` : 'Pendiente de asignación'}
          </div>
          <div className="admin-progress-track" aria-label={`Cupo utilizado ${cupoPct}%`}>
            <div className="admin-progress-fill" style={{ '--progress': cupoPct / 100 }} />
          </div>
          <p className="admin-kpi-sub">
            {tienePlan
              ? `Máx. 40 g por traslado (REPROCANN) • ${enviosRestantes} envíos CABA bonificados`
              : 'Administración asignará tu membresía y cupo mensual tras validar tu alta.'}
          </p>
        </article>

        <article className="admin-kpi-card">
          <div className="admin-kpi-top">
            <span className="admin-kpi-label">Credencial REPROCANN</span>
            <span className={`admin-pill ${tieneReprocann ? 'admin-pill-green' : 'admin-pill-warn'}`}>
              {tieneReprocann ? 'Vigente' : 'Pendiente'}
            </span>
          </div>
          <div className="admin-kpi-value" style={{ fontSize: '1.35rem' }}>
            {tieneReprocann ? socioActual.reprocannCodigo : 'Sin vincular'}
          </div>
          <p className="admin-kpi-sub">
            {tieneReprocann
              ? `Vence el ${socioActual.reprocannVence} • ${socioActual.medico}`
              : 'Cargá tu certificado vigente desde Mi Membresía para habilitar dispensaciones.'}
          </p>
        </article>

        <article className="admin-kpi-card">
          <div className="admin-kpi-top">
            <span className="admin-kpi-label">Último Retiro / Envío</span>
            <span className={`admin-pill ${ultimoPedido ? 'admin-pill-gold' : 'admin-pill-cream'}`}>
              {ultimoPedido ? ultimoPedido.estado : 'SIN PEDIDOS'}
            </span>
          </div>
          <div className="admin-kpi-value" style={{ fontSize: '1.35rem' }}>
            {ultimoPedido ? ultimoPedido.remito : 'Sin actividad'}
          </div>
          <p className="admin-kpi-sub">
            {ultimoPedido
              ? `${ultimoPedido.contenido} (${ultimoPedido.barrio})`
              : tienePlan && tieneReprocann
              ? 'Podés iniciar tu solicitud mensual en el dispensario'
              : 'Todavía no registraste retiros ni envíos en el club.'}
          </p>
        </article>
      </section>

      <div className="admin-grid-2" hidden={isCompactLayout && mobileSection === 'CUENTA'}>
        {/* Beneficios de Membresía */}
        <section
          className="admin-card"
          aria-labelledby={isCompactLayout ? 'tab-portal-plan' : 'plan-beneficios-title'}
          role={isCompactLayout ? 'tabpanel' : undefined}
          hidden={isCompactLayout && mobileSection !== 'PLAN'}
        >
          <div className="admin-card-head admin-card-head-mobile-center">
            <div>
              <h2 id="plan-beneficios-title" className="admin-card-title">
                Cobertura de tu plan
              </h2>
            </div>
            {(!isCompactLayout || tienePlan) && (
              <Link to="/portal/membresia" className="admin-btn admin-btn-outline admin-btn-sm">
                Detalles del Plan →
              </Link>
            )}
          </div>

          {!tienePlan ? (
            <div className="admin-info-box" style={{ textAlign: 'center', gap: '10px', padding: '20px 16px' }}>
              <span className="admin-cell-main">Aún no tenés un plan asignado</span>
              <span className="admin-cell-sub">
                El equipo administrativo todavía está vinculando tu membresía mensual y verificando tu legajo.
              </span>
              <Link to="/portal/membresia" className="admin-btn admin-btn-dark admin-btn-sm" style={{ marginTop: '4px' }}>
                Ir a Mi Membresía →
              </Link>
            </div>
          ) : (
            <>
              <div className="admin-row-card is-pill-row">
                <div>
                  <span className="admin-cell-main">Dispensación mensual</span>
                  <span className="admin-cell-sub">
                    Hasta {topeGramos} g por mes en pouches sellados
                  </span>
                </div>
                <span className="admin-pill admin-pill-green">Incluido</span>
              </div>

              <div className="admin-row-card is-pill-row">
                <div>
                  <span className="admin-cell-main">Envíos en CABA</span>
                  <span className="admin-cell-sub">
                    {socioActual.enviosIncluidos} bonificados por mes • {socioActual.domicilio}
                  </span>
                </div>
                <span className="admin-pill admin-pill-green">
                  {socioActual.enviosUsados} / {socioActual.enviosIncluidos} usados
                </span>
              </div>

              <div className="admin-row-card is-pill-row">
                <div>
                  <span className="admin-cell-main">Control médico</span>
                  <span className="admin-cell-sub">Próximo: {socioActual.proximoControl}</span>
                </div>
                <span className="admin-pill admin-pill-gold">Activo</span>
              </div>
            </>
          )}
        </section>

        {/* Variedades Destacadas Disponibles */}
        <section
          className="admin-card"
          aria-labelledby={isCompactLayout ? 'tab-portal-disponibles' : 'lotes-disponibles-title'}
          role={isCompactLayout ? 'tabpanel' : undefined}
          hidden={isCompactLayout && mobileSection !== 'DISPONIBLES'}
        >
          <div className="admin-card-head admin-card-head-mobile-center">
            <div>
              <h2 id="lotes-disponibles-title" className="admin-card-title">
                Disponibles hoy ({lotesActivos.length})
              </h2>
            </div>
            {!isCompactLayout && (
              <Link to="/portal/dispensario" className="admin-btn admin-btn-dark admin-btn-sm">
                Ir al Dispensario →
              </Link>
            )}
          </div>

          {isCompactLayout ? (
            <MobileCardCarousel
              items={lotesActivos}
              getKey={(l) => l.codigo}
              getSlideLabel={getLoteSlideLabel}
              carouselLabel="Variedades disponibles hoy"
              headerLeft={
                lotesActivos.length > 0 ? (
                  <Link to="/portal/dispensario" className="admin-btn admin-btn-dark admin-btn-sm">
                    Ir al Dispensario →
                  </Link>
                ) : null
              }
              emptyContent={
                <div className="admin-info-box" style={{ textAlign: 'center', gap: '10px' }}>
                  <span className="admin-cell-main">No hay lotes disponibles en el dispensario por ahora.</span>
                  <span className="admin-cell-sub">
                    Consultá nuevamente más tarde o revisá tu membresía.
                  </span>
                </div>
              }
              renderSlide={(l) => (
                <>
                  <div className="admin-ruta-slide-head">
                    <div className="admin-ruta-slide-top">
                      <span className="admin-ruta-remito-code">{l.codigo}</span>
                      <span className="admin-pill admin-pill-green">
                        {l.stockActualGr} {l.unidad}
                      </span>
                    </div>
                    <span className="admin-cell-main">{l.genetica}</span>
                    <span className="admin-cell-sub">{l.tipo}</span>
                  </div>

                  <div className="admin-ruta-slide-body">
                    <div className="admin-ruta-slide-row">
                      <span className="admin-ruta-slide-lbl">Perfil Analítico</span>
                      <span className="admin-cell-main">
                        THC {l.thc} • CBD {l.cbd} • Terp. {l.terpenos}
                      </span>
                      <span className="admin-cell-sub">{l.sala}</span>
                    </div>
                  </div>

                  <div className="admin-ruta-slide-foot">
                    <Link
                      to={`/portal/dispensario/lote/${encodeURIComponent(l.codigo)}`}
                      className="admin-btn admin-btn-outline admin-btn-sm"
                    >
                      Informe Lab. →
                    </Link>
                  </div>
                </>
              )}
            />
          ) : lotesActivos.length === 0 ? (
            <div className="admin-info-box" style={{ textAlign: 'center', padding: '20px' }}>
              <span className="admin-cell-main">No hay lotes visibles en el dispensario por ahora.</span>
            </div>
          ) : (
            lotesActivos.slice(0, 3).map((l) => (
              <div key={l.codigo} className="admin-row-card">
                <div>
                  <span className="admin-cell-main">
                    {l.genetica} ({l.codigo})
                  </span>
                  <span className="admin-cell-sub">
                    {l.tipo} • THC {l.thc} • Terpenos {l.terpenos}
                  </span>
                </div>
                <Link
                  to={`/portal/dispensario/lote/${encodeURIComponent(l.codigo)}`}
                  className="admin-btn admin-btn-outline admin-btn-sm"
                >
                  Informe Lab. →
                </Link>
              </div>
            ))
          )}
        </section>
      </div>

      <div style={{ display: 'flex', justifyContent: 'center' }}>
        <button
          type="button"
          className="admin-btn admin-btn-outline admin-btn-sm"
          onClick={() => setSimularSinDatos((v) => !v)}
        >
          {simularSinDatos ? 'Ver cuenta activa' : 'Simular cuenta nueva / sin datos'}
        </button>
      </div>
    </PortalShell>
  );
}
