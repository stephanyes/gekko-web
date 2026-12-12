import { useState, useRef, useEffect, useCallback } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import AdminShell from '../../components/AdminShell';
import AdminDialog from '../../components/AdminDialog';
import AdminPagination from '../../components/AdminPagination';
import MobileCardCarousel from '../../components/MobileCardCarousel';
import { GlossaryHint } from '../../components/AdminGlossary';
import { useAdmin } from '../../data/adminContext';
import { PadronIgjPanel } from './AdminPadronIgj';

const MOBILE_TABS = [
  { id: 'PADRON', tabId: 'tab-socios-padron' },
  { id: 'SOLICITUDES', tabId: 'tab-socios-solicitudes' },
  { id: 'INDICADORES', tabId: 'tab-socios-indicadores' },
];

const SOCIOS_PER_PAGE = 5;

export default function AdminSocios() {
  const {
    socios,
    solicitudesAlta,
    solicitudesCambioPlan,
    contratosDelegaciones,
    getSemaforoSocio,
    aprobarSolicitud,
    actualizarEstadoSolicitud,
    resolverSolicitudCambioPlan,
    agregarSocioManual,
    membershipPlans,
    notify,
  } = useAdmin();
  const [searchParams, setSearchParams] = useSearchParams();
  const [padronTab, setPadronTab] = useState(() =>
    searchParams.get('tab') === 'igj' ? 'IGJ' : 'OPERATIVO',
  );
  const [busqueda, setBusqueda] = useState('');
  const [filtroEstado, setFiltroEstado] = useState('TODOS');
  const [paginaActual, setPaginaActual] = useState(1);
  const [altaModalOpen, setAltaModalOpen] = useState(false);
  const [planPorSolicitud, setPlanPorSolicitud] = useState({});
  const [isCompactLayout, setIsCompactLayout] = useState(
    () => typeof window !== 'undefined' && window.matchMedia('(max-width: 768px)').matches
  );
  const [mobileSection, setMobileSection] = useState('PADRON');
  const tabRefs = useRef({});

  const [nuevoSocio, setNuevoSocio] = useState({
    nombre: '',
    dni: '',
    cuil: '',
    estadoCivil: '',
    profesion: '',
    accesoWeb: 'CON_CUENTA_WEB',
    contactoAsistido: '',
    email: '',
    telefono: '',
    barrio: 'Palermo, CABA',
    domicilio: '',
    reprocannCodigo: '',
    planNombre: 'Plan Equilibrio (30 g)',
  });

  useEffect(() => {
    const mql = window.matchMedia('(max-width: 768px)');
    const onChange = (e) => setIsCompactLayout(e.matches);
    mql.addEventListener('change', onChange);
    return () => mql.removeEventListener('change', onChange);
  }, []);

  const semaforoActivos = socios.filter((s) => getSemaforoSocio(s.id) === 'ACTIVO').length;
  const semaforoPendientes = socios.filter((s) => getSemaforoSocio(s.id) === 'PENDIENTE').length;
  const semaforoBloqueados = socios.filter((s) => getSemaforoSocio(s.id) === 'BLOQUEADO').length;
  const sinCuentaWebCount = socios.filter((s) => s.accesoWeb === 'SIN_CUENTA_WEB').length;
  const porVencerCount = socios.filter((s) => s.reprocannDiasRestantes <= 30).length;
  const solicitudesTotal = solicitudesAlta.length + solicitudesCambioPlan.length;

  const sociosFiltrados = socios.filter((s) => {
    const q = busqueda.trim().toLowerCase();
    const matchText =
      !q ||
      s.nombre.toLowerCase().includes(q) ||
      s.dni.includes(q) ||
      (s.cuil && s.cuil.includes(q)) ||
      s.id.toLowerCase().includes(q) ||
      (s.reprocannCodigo || '').toLowerCase().includes(q);
    if (!matchText) return false;
    const sem = getSemaforoSocio(s.id);
    if (filtroEstado === 'SEM_ACTIVO') return sem === 'ACTIVO';
    if (filtroEstado === 'SEM_PENDIENTE') return sem === 'PENDIENTE';
    if (filtroEstado === 'SEM_BLOQUEADO') return sem === 'BLOQUEADO';
    if (filtroEstado === 'SIN_WEB') return s.accesoWeb === 'SIN_CUENTA_WEB';
    if (filtroEstado === 'POR_VENCER') return s.reprocannDiasRestantes <= 30;
    if (filtroEstado === 'PENDIENTE') return s.cuotaEstado !== 'ABONADO';
    return true;
  });

  const totalPaginas = Math.max(1, Math.ceil(sociosFiltrados.length / SOCIOS_PER_PAGE));
  const paginaSegura = Math.min(paginaActual, totalPaginas);
  const inicioIdx = (paginaSegura - 1) * SOCIOS_PER_PAGE;
  const sociosPaginados = sociosFiltrados.slice(inicioIdx, inicioIdx + SOCIOS_PER_PAGE);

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

  const getSocioSlideLabel = useCallback(
    (s, idx, total) => `Socio ${idx + 1} de ${total}: ${s.nombre}`,
    []
  );

  const getAltaSlideLabel = useCallback(
    (sol, idx, total) => `Solicitud ${idx + 1} de ${total}: ${sol.nombre}`,
    []
  );

  const getCambioSlideLabel = useCallback(
    (sol, idx, total) => `Cambio de plan ${idx + 1} de ${total}: ${sol.socioNombre}`,
    []
  );

  const handleAltaManualSubmit = (e) => {
    e.preventDefault();
    agregarSocioManual(nuevoSocio);
    setNuevoSocio({
      nombre: '',
      dni: '',
      cuil: '',
      estadoCivil: '',
      profesion: '',
      accesoWeb: 'CON_CUENTA_WEB',
      contactoAsistido: '',
      email: '',
      telefono: '',
      barrio: 'Palermo, CABA',
      domicilio: '',
      reprocannCodigo: '',
      planNombre: 'Plan Equilibrio (30 g)',
    });
    setAltaModalOpen(false);
  };

  const getTabLabel = (id) => {
    if (id === 'PADRON') return `Padrón (${socios.length})`;
    if (id === 'SOLICITUDES') return `Solicitudes (${solicitudesTotal})`;
    return 'Indicadores';
  };

  return (
    <AdminShell>
      {/* Banner Superior */}
      <section className="admin-banner">
        <div className="admin-banner-info">
          <h1 className="admin-title">Asociados — Semáforos &amp; Padrón IGJ</h1>
          <p className="admin-subtitle">
            Gestión operativa diaria con semáforos y Padrón Maestro Societario IGJ aislado (0 datos médicos).
          </p>
        </div>
        <div className="admin-banner-actions">
          <Link to="/admin/reprocann" className="admin-btn admin-btn-amber">
            Vencimientos REPROCANN ({porVencerCount})
          </Link>
          {padronTab === 'OPERATIVO' && (
            <button
              type="button"
              className="admin-btn admin-btn-primary"
              onClick={() => setAltaModalOpen(true)}
            >
              + Alta Paciente Manual
            </button>
          )}
        </div>
      </section>

      <div className="admin-tabs" role="tablist" aria-label="Vistas de Asociados">
        <button
          type="button"
          role="tab"
          aria-selected={padronTab === 'OPERATIVO'}
          className="admin-tab-btn"
          onClick={() => {
            setPadronTab('OPERATIVO');
            setSearchParams({});
          }}
        >
          Operativo &amp; Semáforos ({socios.length})
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={padronTab === 'IGJ'}
          className="admin-tab-btn"
          onClick={() => {
            setPadronTab('IGJ');
            setSearchParams({ tab: 'igj' });
          }}
        >
          Padrón Oficial IGJ
        </button>
      </div>

      {padronTab === 'IGJ' ? (
        <PadronIgjPanel embedded />
      ) : (
        <>
      {/* Tabs de sección solo en Mobile (<= 768px) */}
      {isCompactLayout && (
        <div className="admin-logistica-tablist" role="tablist" aria-label="Secciones de socios y altas">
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

      {/* KPIs */}
      <section
        className="admin-kpi-grid"
        aria-label={isCompactLayout ? undefined : 'Indicadores del padrón de socios'}
        aria-labelledby={isCompactLayout ? 'tab-socios-indicadores' : undefined}
        role={isCompactLayout ? 'tabpanel' : undefined}
        tabIndex={isCompactLayout && mobileSection === 'INDICADORES' ? 0 : undefined}
        hidden={isCompactLayout && mobileSection !== 'INDICADORES'}
      >
        <article className="admin-kpi-card">
          <div className="admin-kpi-top">
            <span className="admin-kpi-label">Activos (Semáforo OK)</span>
            <span className="admin-pill admin-pill-green">Contrato + Del. ✔</span>
          </div>
          <div className="admin-kpi-value" style={{ color: '#16A34A' }}>
            {semaforoActivos} / {socios.length}
          </div>
          <p className="admin-kpi-sub">Documentación asociativa completa y firmada</p>
        </article>

        <article className="admin-kpi-card is-featured">
          <div className="admin-kpi-top">
            <span className="admin-kpi-label">Pendientes (Falta doc.)</span>
            <span className="admin-pill admin-pill-warn">Seguimiento</span>
          </div>
          <div className="admin-kpi-value">{semaforoPendientes}</div>
          <p className="admin-kpi-sub">Falta contrato o delegación firmada</p>
        </article>

        <article className="admin-kpi-card">
          <div className="admin-kpi-top">
            <span className="admin-kpi-label">Bloqueados (Sin docs)</span>
            <span className="admin-pill admin-pill-danger">Sin firma</span>
          </div>
          <div className="admin-kpi-value" style={{ color: '#DC2626' }}>
            {semaforoBloqueados}
          </div>
          <p className="admin-kpi-sub">Sin contrato ni delegación cargados</p>
        </article>

        <article className="admin-kpi-card">
          <div className="admin-kpi-top">
            <span className="admin-kpi-label">Solicitudes /asociarse</span>
            <span className="admin-pill admin-pill-blue">Nuevas: {solicitudesAlta.length}</span>
          </div>
          <div className="admin-kpi-value" style={{ color: '#2563EB' }}>
            {solicitudesAlta.length}
          </div>
          <p className="admin-kpi-sub">REPROCANN ≤ 30d en club: {porVencerCount}</p>
        </article>
      </section>

      {/* Solicitudes Pendientes */}
      <section
        className="admin-card"
        aria-labelledby={isCompactLayout ? 'tab-socios-solicitudes' : 'admisiones-title'}
        role={isCompactLayout ? 'tabpanel' : undefined}
        hidden={isCompactLayout && mobileSection !== 'SOLICITUDES'}
      >
        {solicitudesAlta.length === 0 ? (
          <>
            <div className="admin-card-head">
              <div>
                <h2 id="admisiones-title" className="admin-card-title">
                  Solicitudes de alta
                </h2>
              </div>
              {!isCompactLayout && (
                <span className="admin-pill admin-pill-gold">0 en cola</span>
              )}
            </div>
            <div className="admin-row-card">
              <span className="admin-cell-main">No quedan solicitudes pendientes de revisión en cola.</span>
            </div>
          </>
        ) : isCompactLayout ? (
          <MobileCardCarousel
            items={solicitudesAlta}
            getKey={(sol) => sol.id}
            getSlideLabel={getAltaSlideLabel}
            carouselLabel="Solicitudes de alta pendientes"
            headerLeft={
              <h2 id="admisiones-title" className="admin-card-title">
                Solicitudes de alta
              </h2>
            }
            renderSlide={(sol) => (
              <>
                <div className="admin-ruta-slide-head">
                  <div className="admin-ruta-slide-top">
                    <span className="admin-ruta-remito-code">{sol.origen}</span>
                    <span className="admin-pill admin-pill-cream">{sol.hace}</span>
                  </div>
                  <span className="admin-cell-main">{sol.nombre}</span>
                  <span className="admin-cell-sub">
                    DNI {sol.dni} • {sol.barrio}
                  </span>
                </div>

                <div className="admin-ruta-slide-body">
                  <div className="admin-ruta-slide-row">
                    <span className="admin-ruta-slide-lbl">Contacto</span>
                    <span className="admin-cell-sub" style={{ color: 'var(--ink)' }}>
                      {sol.email} • {sol.telefono}
                    </span>
                  </div>
                  <div className="admin-ruta-slide-row">
                    <span className="admin-ruta-slide-lbl">REPROCANN &amp; Motivo</span>
                    <span className="admin-cell-main">{sol.reprocann}</span>
                    <span className="admin-cell-sub">Motivo: {sol.patologia}</span>
                  </div>
                </div>

                <div className="admin-ruta-slide-foot">
                  <label className="admin-label" htmlFor={`plan-mobile-${sol.id}`}>
                    Plan asignado
                  </label>
                  <select
                    id={`plan-mobile-${sol.id}`}
                    className="admin-select"
                    value={planPorSolicitud[sol.id] || sol.planSugerido}
                    onChange={(e) =>
                      setPlanPorSolicitud((prev) => ({ ...prev, [sol.id]: e.target.value }))
                    }
                  >
                    {membershipPlans.map((pl) => (
                      <option key={pl.id} value={pl.nombre}>
                        {pl.nombre} (${pl.precio.toLocaleString('es-AR')})
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    className="admin-btn admin-btn-dark admin-btn-sm"
                    onClick={() =>
                      aprobarSolicitud(sol.id, planPorSolicitud[sol.id] || sol.planSugerido)
                    }
                  >
                    ✔ Aprobar Alta
                  </button>
                </div>
              </>
            )}
          />
        ) : (
          <>
            <div className="admin-card-head">
              <div>
                <h2 id="admisiones-title" className="admin-card-title">
                  Solicitudes de alta
                </h2>
              </div>
              <span className="admin-pill admin-pill-gold">{solicitudesAlta.length} en cola</span>
            </div>

            {solicitudesAlta.map((sol) => (
            <div key={sol.id} className="admin-solicitud-row">
              <div>
                <span className="admin-cell-main">
                  {sol.nombre} • DNI {sol.dni}
                </span>
                <span className="admin-cell-sub">
                  {sol.email} • Cel: {sol.telefono} • {sol.barrio} • {sol.hace}
                  {sol.cuil ? ` • CUIL ${sol.cuil}` : ''}
                </span>
              </div>
              <div>
                <span className="admin-cell-main">{sol.reprocann}</span>
                <span className="admin-cell-sub">
                  Motivo: {sol.patologia} • Origen: {sol.origen}
                </span>
              </div>
              <div className="admin-solicitud-controls">
                <div className="admin-solicitud-selects">
                  <select
                    aria-label={`Estado de solicitud ${sol.id}`}
                    className="admin-select admin-solicitud-estado-select"
                    value={sol.estado || 'NUEVA'}
                    onChange={(e) => actualizarEstadoSolicitud(sol.id, e.target.value)}
                  >
                    <option value="NUEVA">Nueva</option>
                    <option value="EN_PROCESO">En proceso</option>
                    <option value="COMPLETADA">Completada</option>
                  </select>
                  <label className="admin-sr-only" htmlFor={`plan-${sol.id}`}>
                    Plan asignado para {sol.nombre}
                  </label>
                  <select
                    id={`plan-${sol.id}`}
                    className="admin-select admin-solicitud-plan-select"
                    value={planPorSolicitud[sol.id] || sol.planSugerido}
                    onChange={(e) =>
                      setPlanPorSolicitud((prev) => ({ ...prev, [sol.id]: e.target.value }))
                    }
                  >
                    {membershipPlans.map((pl) => (
                      <option key={pl.id} value={pl.nombre}>
                        {pl.nombre} (${pl.precio.toLocaleString('es-AR')})
                      </option>
                    ))}
                  </select>
                </div>
                <button
                  type="button"
                  className="admin-btn admin-btn-primary admin-btn-sm admin-solicitud-approve-btn"
                  onClick={() =>
                    aprobarSolicitud(sol.id, planPorSolicitud[sol.id] || sol.planSugerido)
                  }
                >
                  ✔ Aprobar Alta
                </button>
              </div>
            </div>
          ))}
          </>
        )}
      </section>

      {/* Solicitudes de Cambio de Plan (desde Portal de Socios) */}
      {solicitudesCambioPlan.length > 0 && (
        <section
          className="admin-card"
          aria-labelledby="cambios-plan-title"
          hidden={isCompactLayout && mobileSection !== 'SOLICITUDES'}
        >
          {isCompactLayout ? (
            <MobileCardCarousel
              items={solicitudesCambioPlan}
              getKey={(sol) => sol.id}
              getSlideLabel={getCambioSlideLabel}
              carouselLabel="Solicitudes de cambio de plan"
              headerLeft={
                <h2 id="cambios-plan-title" className="admin-card-title">
                  Cambios de plan
                </h2>
              }
              renderSlide={(sol) => (
                <>
                  <div className="admin-ruta-slide-head">
                    <div className="admin-ruta-slide-top">
                      <span className="admin-ruta-remito-code">#{sol.socioId}</span>
                      <span className="admin-pill admin-pill-warn">{sol.fecha}</span>
                    </div>
                    <span className="admin-cell-main">{sol.socioNombre}</span>
                    <span className="admin-cell-sub">
                      {sol.planActual} → {sol.planSolicitado}
                    </span>
                  </div>

                  <div className="admin-ruta-slide-body">
                    <div className="admin-ruta-slide-row">
                      <span className="admin-ruta-slide-lbl">Nueva cuota</span>
                      <span className="admin-cell-main">
                        ${sol.cuotaNueva.toLocaleString('es-AR')} ARS
                      </span>
                      <span className="admin-cell-sub">Motivo: {sol.motivo}</span>
                    </div>
                  </div>

                  <div className="admin-ruta-slide-foot">
                    <div className="admin-ruta-slide-actions-row">
                      <button
                        type="button"
                        className="admin-btn admin-btn-dark admin-btn-sm"
                        onClick={() => resolverSolicitudCambioPlan(sol.id, true)}
                      >
                        ✔ Aprobar
                      </button>
                      <button
                        type="button"
                        className="admin-btn admin-btn-outline admin-btn-sm"
                        onClick={() => resolverSolicitudCambioPlan(sol.id, false)}
                      >
                        Rechazar
                      </button>
                    </div>
                  </div>
                </>
              )}
            />
          ) : (
            <>
              <div className="admin-card-head">
                <div>
                  <h2 id="cambios-plan-title" className="admin-card-title">
                    Solicitudes de cambio de plan
                  </h2>
                </div>
                <span className="admin-pill admin-pill-warn">{solicitudesCambioPlan.length} pendientes</span>
              </div>

              {solicitudesCambioPlan.map((sol) => (
              <div key={sol.id} className="admin-solicitud-row">
                <div>
                  <span className="admin-cell-main">
                    {sol.socioNombre} (#{sol.socioId}) • {sol.fecha}
                  </span>
                  <span className="admin-cell-sub">
                    {sol.planActual} → {sol.planSolicitado}
                  </span>
                </div>
                <div>
                  <span className="admin-cell-main">
                    Cuota: ${Number(sol.cuotaNueva || 0).toLocaleString('es-AR')} ARS
                  </span>
                  <span className="admin-cell-sub">Motivo: {sol.motivo}</span>
                </div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', alignItems: 'center' }}>
                  <button
                    type="button"
                    className="admin-btn admin-btn-dark admin-btn-sm"
                    onClick={() => resolverSolicitudCambioPlan(sol.id, true)}
                  >
                    ✔ Aprobar Cambio
                  </button>
                  <button
                    type="button"
                    className="admin-btn admin-btn-outline admin-btn-sm"
                    onClick={() => resolverSolicitudCambioPlan(sol.id, false)}
                  >
                    Rechazar
                  </button>
                </div>
              </div>
            ))}
            </>
          )}
        </section>
      )}

      {/* Padrón Activo de Socios */}
      <section
        className="admin-card"
        aria-labelledby={isCompactLayout ? 'tab-socios-padron' : 'padron-title'}
        role={isCompactLayout ? 'tabpanel' : undefined}
        hidden={isCompactLayout && mobileSection !== 'PADRON'}
      >
        {isCompactLayout ? (
          <MobileCardCarousel
            key={filtroEstado}
            items={sociosFiltrados}
            getKey={(s) => s.id}
            getSlideLabel={getSocioSlideLabel}
            carouselLabel="Padrón de socios"
            headerLeft={
              <h2 id="padron-title" className="admin-card-title">
                Padrón de socios ({sociosFiltrados.length})
              </h2>
            }
            subHeader={
              <>
                <search style={{ width: '100%' }}>
                  <form
                    className="admin-search-form"
                    onSubmit={(e) => {
                      e.preventDefault();
                      notify(`Filtro aplicado: ${sociosFiltrados.length} socios encontrados`);
                    }}
                  >
                    <label htmlFor="buscar-socio" className="admin-sr-only">
                      Buscar socio por nombre, DNI o código REPROCANN
                    </label>
                    <input
                      id="buscar-socio"
                      type="search"
                      className="admin-input"
                      placeholder="Buscar nombre, DNI o #GK..."
                      value={busqueda}
                      onChange={(e) => setBusqueda(e.target.value)}
                      autoCorrect="off"
                      autoCapitalize="none"
                      spellCheck={false}
                    />
                  </form>
                </search>

                <div className="admin-tabs" role="group" aria-label="Filtrar padrón por estado">
                  {[
                    { id: 'TODOS', label: `Todos (${socios.length})` },
                    { id: 'SEM_ACTIVO', label: `Activos (${semaforoActivos})` },
                    { id: 'SEM_PENDIENTE', label: `Pendientes (${semaforoPendientes})` },
                    { id: 'SEM_BLOQUEADO', label: `Bloqueados (${semaforoBloqueados})` },
                    { id: 'POR_VENCER', label: `REPROCANN ≤ 30d (${porVencerCount})` },
                  ].map((tab) => (
                    <button
                      key={tab.id}
                      type="button"
                      className="admin-tab-btn"
                      aria-pressed={filtroEstado === tab.id}
                      onClick={() => setFiltroEstado(tab.id)}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>
              </>
            }
            emptyContent={
              <div className="admin-row-card">
                <span className="admin-cell-main">No se encontraron socios con ese filtro.</span>
              </div>
            }
            renderSlide={(s) => (
              <>
                <div className="admin-ruta-slide-head">
                  <div className="admin-ruta-slide-top">
                    <span className="admin-ruta-remito-code">#{s.id}</span>
                    <span
                      className={`admin-pill ${
                        s.cuotaEstado === 'ABONADO' ? 'admin-pill-green' : 'admin-pill-warn'
                      }`}
                    >
                      {s.cuotaEstado === 'ABONADO' ? '✔ Abonado' : '● Pendiente'}
                    </span>
                  </div>
                  <span className="admin-cell-main">{s.nombre}</span>
                  <span className="admin-cell-sub">
                    DNI {s.dni} • {s.barrio}
                  </span>
                </div>

                <div className="admin-ruta-slide-body">
                  <div className="admin-ruta-slide-row">
                    <span className="admin-ruta-slide-lbl">REPROCANN &amp; Vigencia</span>
                    <span className="admin-cell-main">{s.reprocannCodigo}</span>
                    <span
                      className="admin-cell-sub"
                      style={{
                        color: s.reprocannDiasRestantes <= 30 ? 'var(--accent-ink)' : undefined,
                        fontWeight: s.reprocannDiasRestantes <= 30 ? 700 : undefined,
                      }}
                    >
                      Vence {s.reprocannVence} ({s.reprocannDiasRestantes} días)
                    </span>
                  </div>

                  <div className="admin-ruta-slide-row">
                    <span className="admin-ruta-slide-lbl">Membresía &amp; Cupo Mes</span>
                    <span className="admin-cell-main">{s.planNombre}</span>
                    <span className="admin-cell-sub">
                      {s.cupoUsadoGramos} g de {s.planTopeGramos} g usados
                    </span>
                  </div>
                </div>

                <div className="admin-ruta-slide-foot">
                  <Link to={`/admin/socios/${s.id}`} className="admin-btn admin-btn-dark admin-btn-sm">
                    Ver Ficha &amp; Legajo →
                  </Link>
                </div>
              </>
            )}
          />
        ) : (
          <>
            <div className="admin-padron-header-bar">
              <h2 id="padron-title" className="admin-card-title">
                Padrón de socios ({sociosFiltrados.length})
              </h2>

              <div className="admin-tabs" role="group" aria-label="Filtrar padrón por estado">
                {[
                  { id: 'TODOS', label: `Todos (${socios.length})` },
                  { id: 'SEM_ACTIVO', label: `Activos (${semaforoActivos})` },
                  { id: 'SEM_PENDIENTE', label: `Pendientes (${semaforoPendientes})` },
                  { id: 'SEM_BLOQUEADO', label: `Bloqueados (${semaforoBloqueados})` },
                  { id: 'SIN_WEB', label: `Sin cuenta web (${sinCuentaWebCount})` },
                  { id: 'POR_VENCER', label: `REPROCANN ≤ 30d (${porVencerCount})` },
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

              <search>
                <form
                  className="admin-search-form"
                  onSubmit={(e) => {
                    e.preventDefault();
                    notify(`Filtro aplicado: ${sociosFiltrados.length} socios encontrados`);
                  }}
                >
                  <label htmlFor="buscar-socio" className="admin-sr-only">
                    Buscar socio por nombre, DNI o código REPROCANN
                  </label>
                  <input
                    id="buscar-socio"
                    type="search"
                    className="admin-input"
                    placeholder="Buscar nombre, DNI o #GK..."
                    value={busqueda}
                    onChange={(e) => {
                      setBusqueda(e.target.value);
                      setPaginaActual(1);
                    }}
                    autoCorrect="off"
                    autoCapitalize="none"
                    spellCheck={false}
                  />
                </form>
              </search>
            </div>

            <div
              tabIndex={0}
              role="region"
              aria-labelledby="padron-caption"
              className="admin-table-wrapper admin-table-stable"
            >
            <table className="admin-table admin-table-fixed">
              <caption id="padron-caption">Padrón completo de socios vinculados bajo Ley 27.350</caption>
              <colgroup>
                <col style={{ width: '28%' }} />
                <col style={{ width: '13%' }} />
                <col style={{ width: '21%' }} />
                <col style={{ width: '22%' }} />
                <col style={{ width: '16%' }} />
              </colgroup>
              <thead>
                <tr>
                  <th>Paciente / CUIL (Opc.)</th>
                  <th>
                    Semáforo Legal
                    <GlossaryHint termKey="SEMAFORO" />
                  </th>
                  <th>Contrato / Delegación</th>
                  <th>REPROCANN &amp; Vigencia</th>
                  <th style={{ textAlign: 'end' }}>Acciones</th>
                </tr>
              </thead>
              <tbody>
                {sociosPaginados.length === 0 ? (
                  <tr>
                    <td colSpan={5}>No se encontraron socios con ese filtro.</td>
                  </tr>
                ) : (
                  sociosPaginados.map((s) => {
                    const sem = getSemaforoSocio(s.id);
                    const semCls =
                      sem === 'ACTIVO'
                        ? 'admin-pill-green'
                        : sem === 'PENDIENTE'
                        ? 'admin-pill-warn'
                        : 'admin-pill-danger';
                    const docsSocio = contratosDelegaciones.filter((d) => d.socioId === s.id);
                    const ctr = docsSocio.find((d) => d.tipo === 'CONTRATO_ASOCIATIVO');
                    const del = docsSocio.find((d) => d.tipo === 'DELEGACION_CULTIVO');
                    return (
                  <tr key={s.id}>
                    <th scope="row">
                      <span className="admin-cell-main" style={{ display: 'inline-flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                        {s.nombre} • #{s.id}
                        {s.accesoWeb === 'SIN_CUENTA_WEB' && (
                          <span className="admin-pill admin-pill-cream">Sin cuenta web</span>
                        )}
                      </span>
                      <span className="admin-cell-sub">
                        DNI {s.dni}{s.cuil ? ` • CUIL ${s.cuil}` : ''} • {s.barrio}
                      </span>
                    </th>
                    <td data-label="Semáforo Legal">
                      <span className={`admin-pill ${semCls}`}>{sem}</span>
                    </td>
                    <td data-label="Contrato / Delegación">
                      <div>
                        <span className="admin-cell-main">
                          Ctr: {ctr ? ctr.estado : 'Falta'} • Del: {del ? del.estado : 'Falta'}
                        </span>
                        <span className="admin-cell-sub">
                          {s.planNombre || 'Sin plan asignado'} •{' '}
                          {s.cuotaEstado === 'ABONADO'
                            ? 'Cuota OK'
                            : s.cuotaEstado === 'SIN_PLAN'
                            ? 'Sin plan'
                            : 'Cuota Pend.'}
                        </span>
                      </div>
                    </td>
                    <td data-label="REPROCANN">
                      <div>
                        <span className="admin-cell-main">{s.reprocannCodigo || 'Sin cargar'}</span>
                        <span
                          className="admin-cell-sub"
                          style={{
                            color: s.reprocannDiasRestantes <= 30 ? 'var(--accent-ink)' : undefined,
                            fontWeight: s.reprocannDiasRestantes <= 30 ? 700 : undefined,
                          }}
                        >
                          {s.reprocannEstado || 'SIN_CARGAR'} • {s.reprocannVence || 'Pendiente'} ({s.reprocannDiasRestantes} d)
                        </span>
                      </div>
                    </td>
                    <td data-label="Acciones" style={{ textAlign: 'end', whiteSpace: 'nowrap' }}>
                      <Link to={`/admin/socios/${s.id}`} className="admin-btn admin-btn-outline admin-btn-sm">
                        Ver ficha →
                      </Link>
                    </td>
                  </tr>
                    );
                  })
                  )}
                </tbody>
              </table>
            </div>

            <AdminPagination
              totalItems={sociosFiltrados.length}
              pageSize={SOCIOS_PER_PAGE}
              currentPage={paginaSegura}
              onPageChange={setPaginaActual}
              itemLabel="socios"
            />
          </>
        )}
      </section>

      {/* Modal: Cargar Alta Manual de Socio */}
      <AdminDialog
        open={altaModalOpen}
        onClose={() => setAltaModalOpen(false)}
        title="Cargar Alta Manual de Socio (Sede CABA)"
      >
        <form onSubmit={handleAltaManualSubmit} className="admin-form-grid">
          <div className="admin-field admin-field-full">
            <label htmlFor="alta-nombre" className="admin-label">
              Nombre y Apellido Completo *
            </label>
            <input
              id="alta-nombre"
              type="text"
              className="admin-input"
              required
              autoComplete="name"
              placeholder="Ej: Valentina Morales"
              value={nuevoSocio.nombre}
              onChange={(e) => setNuevoSocio((p) => ({ ...p, nombre: e.target.value }))}
            />
          </div>

          <div className="admin-field">
            <label htmlFor="alta-dni" className="admin-label">
              DNI *
            </label>
            <input
              id="alta-dni"
              type="text"
              className="admin-input"
              required
              inputMode="numeric"
              placeholder="37.410.890"
              value={nuevoSocio.dni}
              onChange={(e) => setNuevoSocio((p) => ({ ...p, dni: e.target.value }))}
            />
          </div>

          <div className="admin-field">
            <label htmlFor="alta-rep" className="admin-label">
              Código REPROCANN *
            </label>
            <input
              id="alta-rep"
              type="text"
              className="admin-input"
              required
              placeholder="#REP-2026-..."
              value={nuevoSocio.reprocannCodigo}
              onChange={(e) => setNuevoSocio((p) => ({ ...p, reprocannCodigo: e.target.value }))}
            />
          </div>

          <div className="admin-field">
            <label htmlFor="alta-cuil" className="admin-label">
              CUIL (Opcional)
            </label>
            <input
              id="alta-cuil"
              type="text"
              className="admin-input"
              placeholder="20-37410890-4"
              value={nuevoSocio.cuil}
              onChange={(e) => setNuevoSocio((p) => ({ ...p, cuil: e.target.value }))}
            />
          </div>

          <div className="admin-field">
            <label htmlFor="alta-ecivil" className="admin-label">
              Estado Civil (Opcional)
            </label>
            <input
              id="alta-ecivil"
              type="text"
              className="admin-input"
              placeholder="Soltero/a, Casado/a..."
              value={nuevoSocio.estadoCivil}
              onChange={(e) => setNuevoSocio((p) => ({ ...p, estadoCivil: e.target.value }))}
            />
          </div>

          <div className="admin-field">
            <label htmlFor="alta-prof" className="admin-label">
              Profesión (Opcional)
            </label>
            <input
              id="alta-prof"
              type="text"
              className="admin-input"
              placeholder="Profesión u ocupación"
              value={nuevoSocio.profesion}
              onChange={(e) => setNuevoSocio((p) => ({ ...p, profesion: e.target.value }))}
            />
          </div>

          <div className="admin-field">
            <label htmlFor="alta-barrio" className="admin-label">
              Barrio CABA
            </label>
            <input
              id="alta-barrio"
              type="text"
              className="admin-input"
              placeholder="Palermo, CABA"
              value={nuevoSocio.barrio}
              onChange={(e) => setNuevoSocio((p) => ({ ...p, barrio: e.target.value }))}
            />
          </div>

          <div className="admin-field">
            <label htmlFor="alta-plan" className="admin-label">
              Membresía Inicial
            </label>
            <select
              id="alta-plan"
              className="admin-select"
              value={nuevoSocio.planNombre}
              onChange={(e) => setNuevoSocio((p) => ({ ...p, planNombre: e.target.value }))}
            >
              {membershipPlans.map((pl) => (
                <option key={pl.id} value={pl.nombre}>
                  {pl.nombre} (${pl.precio.toLocaleString('es-AR')})
                </option>
              ))}
            </select>
          </div>

          <div className="admin-field admin-field-full">
            <label className="admin-check-item">
              <input
                type="checkbox"
                checked={nuevoSocio.accesoWeb === 'SIN_CUENTA_WEB'}
                onChange={(e) =>
                  setNuevoSocio((p) => ({
                    ...p,
                    accesoWeb: e.target.checked ? 'SIN_CUENTA_WEB' : 'CON_CUENTA_WEB',
                    email: e.target.checked ? '' : p.email,
                  }))
                }
              />
              <span>
                Paciente sin cuenta web (gestión presencial / asistida, ej. jubilados — no requiere email ni login)
              </span>
            </label>
          </div>

          <div className="admin-field">
            <label htmlFor="alta-tel" className="admin-label">
              Teléfono / WhatsApp
            </label>
            <input
              id="alta-tel"
              type="tel"
              className="admin-input"
              placeholder="+54 9 11 4520-8812"
              value={nuevoSocio.telefono}
              onChange={(e) => setNuevoSocio((p) => ({ ...p, telefono: e.target.value }))}
            />
          </div>

          {nuevoSocio.accesoWeb === 'SIN_CUENTA_WEB' ? (
            <div className="admin-field">
              <label htmlFor="alta-contacto-asistido" className="admin-label">
                Familiar / Referente (Opcional)
              </label>
              <input
                id="alta-contacto-asistido"
                type="text"
                className="admin-input"
                placeholder="Ej: Hija Laura (+54 9 11 ...)"
                value={nuevoSocio.contactoAsistido}
                onChange={(e) => setNuevoSocio((p) => ({ ...p, contactoAsistido: e.target.value }))}
              />
            </div>
          ) : (
            <div className="admin-field">
              <label htmlFor="alta-email" className="admin-label">
                Email de acceso al Portal (Opcional)
              </label>
              <input
                id="alta-email"
                type="email"
                className="admin-input"
                placeholder="socio@email.com"
                value={nuevoSocio.email}
                onChange={(e) => setNuevoSocio((p) => ({ ...p, email: e.target.value }))}
              />
            </div>
          )}

          <div className="admin-field admin-field-full">
            <label htmlFor="alta-dom" className="admin-label">
              Domicilio Declarado REPROCANN
            </label>
            <input
              id="alta-dom"
              type="text"
              className="admin-input"
              autoComplete="street-address"
              placeholder="Calle, altura, piso y depto en CABA"
              value={nuevoSocio.domicilio}
              onChange={(e) => setNuevoSocio((p) => ({ ...p, domicilio: e.target.value }))}
            />
          </div>

          <div className="admin-dialog-actions">
            <button
              type="button"
              className="admin-btn admin-btn-outline"
              onClick={() => setAltaModalOpen(false)}
            >
              Cancelar
            </button>
            <button type="submit" className="admin-btn admin-btn-gold">
              Confirmar Alta
            </button>
          </div>
        </form>
      </AdminDialog>
        </>
      )}
    </AdminShell>
  );
}
