import { useState, useRef, useEffect, useCallback } from 'react';
import { Link, useParams } from 'react-router-dom';
import AdminShell from '../../components/AdminShell';
import AdminDialog from '../../components/AdminDialog';
import AdminPagination from '../../components/AdminPagination';
import MobileCardCarousel from '../../components/MobileCardCarousel';
import { useAdmin } from '../../data/adminContext';

const DISP_PER_PAGE = 5;

const MOBILE_TABS = [
  { id: 'LEGAJO', tabId: 'tab-socio-legajo', label: 'Legajo' },
  { id: 'CUPO', tabId: 'tab-socio-cupo', label: 'Cupo' },
  { id: 'ENTREGAS', tabId: 'tab-socio-entregas', label: 'Entregas' },
  { id: 'NOTAS', tabId: 'tab-socio-notas', label: 'Notas' },
];

export default function AdminSocioDetalle() {
  const { id } = useParams();
  const {
    socios,
    lotes,
    medicosLista,
    contratosDelegaciones,
    getSemaforoSocio,
    toggleEstadoSocio,
    cambiarPlanSocio,
    registrarPagoSocio,
    registrarDispensacionAsistida,
    agregarNotaBitacora,
    asignarMedicoSocio,
    actualizarCamposOpcionalesSocio,
    membershipPlans,
    notify,
  } = useAdmin();

  const socio = socios.find((s) => s.id === id) || socios[0];
  const semaforo = getSemaforoSocio(socio.id);
  const docsSocio = contratosDelegaciones.filter((d) => d.socioId === socio.id);
  const [modalPlanOpen, setModalPlanOpen] = useState(false);
  const [modalNotaOpen, setModalNotaOpen] = useState(false);
  const [modalMedicoOpen, setModalMedicoOpen] = useState(false);
  const [modalOpcionalesOpen, setModalOpcionalesOpen] = useState(false);
  const [modalDispOpen, setModalDispOpen] = useState(false);
  const [modalBajaOpen, setModalBajaOpen] = useState(false);
  const [motivoBaja, setMotivoBaja] = useState('Baja operativa desde legajo en Padrón');
  const [bajaSubmitting, setBajaSubmitting] = useState(false);
  const [dispForm, setDispForm] = useState({
    loteCodigo: lotes[0]?.codigo || '#CL-2606',
    cantidad: 10,
    modalidad: 'Retiro Presencial en Sede (Asistido)',
    observacion: '',
  });
  const [paginaState, setPaginaState] = useState({ socioId: socio.id, page: 1 });
  const paginaDisp = paginaState.socioId === socio.id ? paginaState.page : 1;
  const setPaginaDisp = (page) => setPaginaState({ socioId: socio.id, page });
  const [planSeleccionado, setPlanSeleccionado] = useState(
    socio.planNombre || membershipPlans[0]?.nombre || 'Plan Equilibrio (30 g)'
  );
  const [medicoSeleccionado, setMedicoSeleccionado] = useState(socio.medico || medicosLista[0] || '');
  const [opcionalesForm, setOpcionalesForm] = useState({
    cuil: socio.cuil || '',
    estadoCivil: socio.estadoCivil || '',
    profesion: socio.profesion || '',
  });
  const [isCompactLayout, setIsCompactLayout] = useState(
    () => typeof window !== 'undefined' && window.matchMedia('(max-width: 768px)').matches
  );
  const [mobileSection, setMobileSection] = useState('LEGAJO');
  const tabRefs = useRef({});
  const [nuevaNota, setNuevaNota] = useState({
    categoria: 'Clínica',
    firmante: 'Dra. Valeria M. Soria (MN 142.890)',
    resumen: '',
    detalle: '',
  });

  useEffect(() => {
    const mql = window.matchMedia('(max-width: 768px)');
    const onChange = (e) => setIsCompactLayout(e.matches);
    mql.addEventListener('change', onChange);
    return () => mql.removeEventListener('change', onChange);
  }, []);

  const tienePlan = Boolean(socio.planNombre) && socio.planTopeGramos > 0;
  const tieneReprocann = Boolean(socio.reprocannCodigo) && socio.reprocannEstado !== 'SIN_CARGAR';
  const tieneArchivoReprocann = Boolean(socio.reprocannArchivo) && socio.reprocannArchivo !== 'Sin_Archivo.pdf';
  const cupoPorcentaje = tienePlan
    ? Math.min(100, Math.round((socio.cupoUsadoGramos / socio.planTopeGramos) * 100))
    : 0;
  const restantesPlan = tienePlan ? Math.max(0, socio.planTopeGramos - socio.cupoUsadoGramos) : 0;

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

  const getDispSlideLabel = useCallback(
    (d, idx, total) => `Dispensación ${idx + 1} de ${total}: ${d.detalle}`,
    []
  );

  const getNotaSlideLabel = useCallback(
    (n, idx, total) => `Nota ${idx + 1} de ${total}: ${n.categoria}, ${n.fecha}`,
    []
  );

  const handlePlanSubmit = (e) => {
    e.preventDefault();
    cambiarPlanSocio(socio.id, planSeleccionado);
    setModalPlanOpen(false);
  };

  const handleNotaSubmit = (e) => {
    e.preventDefault();
    agregarNotaBitacora(socio.id, {
      ...nuevaNota,
      resumen: nuevaNota.resumen || nuevaNota.detalle.slice(0, 48),
    });
    setNuevaNota({
      categoria: 'Clínica',
      firmante: 'Dra. Valeria M. Soria (MN 142.890)',
      resumen: '',
      detalle: '',
    });
    setModalNotaOpen(false);
  };

  const handleMedicoSubmit = (e) => {
    e.preventDefault();
    asignarMedicoSocio(socio.id, medicoSeleccionado);
    setModalMedicoOpen(false);
  };

  const handleOpcionalesSubmit = (e) => {
    e.preventDefault();
    actualizarCamposOpcionalesSocio(socio.id, opcionalesForm);
    setModalOpcionalesOpen(false);
  };

  return (
    <AdminShell>
      {/* Banner Header con Badges Semánticos Inline (Penpot 25 / V2-10) */}
      <section className="admin-banner admin-banner-mobile-center">
        <div className="admin-banner-info">
          <Link to="/admin" className="admin-breadcrumb">
            ← Volver al Padrón • Legajo Auditado
          </Link>
          <div className="admin-title-row">
            <h1 className="admin-title">
              {socio.nombre} • #{socio.id}
            </h1>
            <span
              className={`admin-pill ${
                semaforo === 'ACTIVO'
                  ? 'admin-pill-green'
                  : semaforo === 'PENDIENTE'
                  ? 'admin-pill-warn'
                  : 'admin-pill-danger'
              }`}
            >
              Semáforo: {semaforo}
            </span>
            <span
              className={`admin-tag ${
                socio.estado === 'ACTIVO' ? 'admin-tag-success' : 'admin-pill-warn'
              }`}
            >
              {socio.estado === 'ACTIVO' ? '✔ Socio Activo' : '● Pausado'}
            </span>
            <span className="admin-tag admin-tag-dark-gold">
              {socio.cuotaEstado === 'ABONADO'
                ? 'Cuota al día (Nov)'
                : socio.cuotaEstado === 'SIN_PLAN'
                ? 'Sin plan asignado'
                : 'Cuota pendiente'}
            </span>
            {socio.accesoWeb === 'SIN_CUENTA_WEB' && (
              <span className="admin-pill admin-pill-cream">Sin cuenta web • Gestión Presencial</span>
            )}
          </div>
          <p className="admin-subtitle">
            DNI {socio.dni}{socio.cuil ? ` • CUIL ${socio.cuil}` : ''} • {socio.barrio} • Desde {socio.desde} • Tel: {socio.telefono}
            {socio.contactoAsistido ? ` • Ref: ${socio.contactoAsistido}` : ''}
          </p>
        </div>

        <div className="admin-banner-actions">
          <button
            type="button"
            className="admin-btn admin-btn-outline"
            onClick={() => {
              setOpcionalesForm({
                cuil: socio.cuil || '',
                estadoCivil: socio.estadoCivil || '',
                profesion: socio.profesion || '',
              });
              setModalOpcionalesOpen(true);
            }}
          >
            Editar Datos Opcionales
          </button>
          <button
            type="button"
            className="admin-btn admin-btn-ghost-dark"
            onClick={() => toggleEstadoSocio(socio.id)}
          >
            {socio.estado === 'ACTIVO' ? 'Pausar Socio' : 'Reactivar Socio'}
          </button>
          {(socio.estado === 'ACTIVO' || socio.estado === 'PAUSADO') && (
            <button
              type="button"
              className="admin-btn admin-btn-outline"
              style={{ color: '#DC2626', borderColor: 'rgba(220, 38, 38, 0.45)' }}
              onClick={() => {
                setMotivoBaja('Baja operativa desde legajo en Padrón');
                setModalBajaOpen(true);
              }}
            >
              Dar de Baja (Acta + Portal)
            </button>
          )}
          <button
            type="button"
            className="admin-btn admin-btn-primary"
            onClick={() => notify(`✔ Legajo #${socio.id} guardado y auditado`)}
          >
            Guardar Cambios
          </button>
        </div>
      </section>

      {/* Tabs de sección solo en Mobile (<= 768px) */}
      {isCompactLayout && (
        <div className="admin-logistica-tablist" role="tablist" aria-label="Secciones del legajo del socio">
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
                {tab.label}
              </button>
            );
          })}
        </div>
      )}

      <div className="admin-grid-2">
        {/* Fila 1 Columna 1: Legajo REPROCANN */}
        <section
          className="admin-card"
          aria-labelledby={isCompactLayout ? 'tab-socio-legajo' : 'legajo-title'}
          role={isCompactLayout ? 'tabpanel' : undefined}
          hidden={isCompactLayout && mobileSection !== 'LEGAJO'}
        >
          <div className="admin-card-head admin-card-head-mobile-center">
            <div>
              <h2 id="legajo-title" className="admin-card-title">
                REPROCANN &amp; Médico
              </h2>
            </div>
            <span
              className={`admin-pill ${
                socio.reprocannEstado === 'APROBADO'
                  ? 'admin-pill-green'
                  : socio.reprocannEstado === 'EN_PROCESO'
                  ? 'admin-pill-blue'
                  : 'admin-pill-cream'
              }`}
            >
              {socio.reprocannEstado === 'APROBADO'
                ? 'Vinculado a ONG Gekko'
                : socio.reprocannEstado === 'EN_PROCESO'
                ? 'Trámite en curso'
                : 'REPROCANN sin cargar'}
            </span>
          </div>

          <div className="admin-subgrid-2">
            <div className="admin-info-box">
              <span className="admin-info-lbl">Trámite &amp; Código REPROCANN</span>
              <span className="admin-info-val">
                {tieneReprocann ? socio.reprocannCodigo : 'Sin certificado REPROCANN cargado'}
              </span>
              <span className="admin-info-sub">
                {socio.reprocannEstado === 'APROBADO'
                  ? 'Validado con QR oficial Mi Argentina'
                  : socio.reprocannEstado === 'EN_PROCESO'
                  ? 'En gestión con equipo médico'
                  : 'Podés vincular el trámite desde el módulo REPROCANN'}
              </span>
            </div>
            <div className="admin-info-box">
              <span className="admin-info-lbl">Vigencia del Certificado</span>
              <span className="admin-info-val">
                {tieneReprocann ? `Vence: ${socio.reprocannVence}` : 'Sin vigencia activa'}
              </span>
              <span
                className="admin-info-sub"
                style={{
                  color:
                    !tieneReprocann
                      ? 'var(--ink-muted)'
                      : socio.reprocannDiasRestantes <= 30
                      ? 'var(--accent-ink)'
                      : '#10B981',
                  fontWeight: 700,
                }}
              >
                {tieneReprocann ? `● ${socio.reprocannDiasRestantes} días restantes` : '● Pendiente de emisión'}
              </span>
            </div>
            <div className="admin-info-box">
              <span className="admin-info-lbl">Profesional Médico Tratante</span>
              <span className="admin-info-val">{socio.medico || 'Sin médico tratante asignado'}</span>
              <span className="admin-info-sub">Patología: {socio.patologia || 'Sin diagnóstico cargado'}</span>
              <button
                type="button"
                className="admin-btn admin-btn-outline admin-btn-sm"
                style={{ marginTop: 6, alignSelf: 'flex-start' }}
                onClick={() => {
                  setMedicoSeleccionado(socio.medico || medicosLista[0] || '');
                  setModalMedicoOpen(true);
                }}
              >
                {socio.medico ? 'Asignar / Cambiar Médico' : 'Asignar Médico'}
              </button>
            </div>
            <div className="admin-info-box">
              <span className="admin-info-lbl">Datos Legales Opcionales &amp; Docs</span>
              <span className="admin-info-val">
                {socio.cuil ? `CUIL ${socio.cuil}` : 'CUIL sin cargar (opcional)'}
              </span>
              <span className="admin-info-sub">
                {socio.estadoCivil || 'Estado civil opc.'} • {socio.profesion || 'Profesión opc.'} • {docsSocio.length} docs en legajo
              </span>
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 6 }}>
                <Link to="/admin/contratos" className="admin-btn admin-btn-amber admin-btn-sm">
                  Contratos / Firma Club
                </Link>
                <Link to="/admin/reprocann" className="admin-btn admin-btn-outline admin-btn-sm">
                  Historial REPROCANN
                </Link>
              </div>
            </div>
          </div>

          <div className="admin-dark-bar">
            <div>
              <span className="admin-cell-main" style={{ color: '#F8F9F6' }}>
                {tieneArchivoReprocann ? socio.reprocannArchivo : 'No hay certificado REPROCANN adjunto todavía'}
              </span>
              <span className="admin-cell-sub" style={{ color: '#A7B8AE' }}>
                {tieneArchivoReprocann
                  ? 'Firma Digital Ministerio de Salud • Verificado'
                  : 'Cargá el PDF oficial apenas se apruebe la vinculación.'}
              </span>
            </div>
            <div className="admin-dark-bar-actions" style={{ display: 'flex', gap: '8px' }}>
              {tieneArchivoReprocann && (
                <button
                  type="button"
                  className="admin-btn admin-btn-ghost-dark admin-btn-sm"
                  onClick={() => notify(`Abriendo ${socio.reprocannArchivo}...`)}
                >
                  Ver Archivo
                </button>
              )}
              <button
                type="button"
                className="admin-btn admin-btn-gold admin-btn-sm"
                onClick={() => notify('Selector de archivo REPROCANN PDF listo')}
              >
                {tieneArchivoReprocann ? 'Subir Nuevo' : 'Subir Certificado PDF'}
              </button>
            </div>
          </div>
        </section>

        {/* Fila 1 Columna 2: Historial de Dispensación */}
        <section
          className="admin-card"
          aria-labelledby={isCompactLayout ? 'tab-socio-entregas' : 'disp-title'}
          role={isCompactLayout ? 'tabpanel' : undefined}
          hidden={isCompactLayout && mobileSection !== 'ENTREGAS'}
        >
          <div className="admin-card-head admin-card-head-mobile-center">
            <div>
              <p className="admin-eyebrow">Trazabilidad de lotes entregados</p>
              <h2 id="disp-title" className="admin-card-title">
                Historial de dispensaciones
              </h2>
            </div>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              <button
                type="button"
                className="admin-btn admin-btn-primary admin-btn-sm"
                onClick={() => {
                  const loteDef = lotes.find((l) => l.stockActualGr > 0) || lotes[0];
                  setDispForm({
                    loteCodigo: loteDef?.codigo || '#CL-2606',
                    cantidad: loteDef?.unidad === 'g' ? 10 : 1,
                    modalidad: 'Retiro Presencial en Sede (Asistido)',
                    observacion: '',
                  });
                  setModalDispOpen(true);
                }}
              >
                + Registrar Dispensación
              </button>
              {!isCompactLayout && (
                <Link to="/admin/stock" className="admin-btn admin-btn-outline admin-btn-sm">
                  Ver Stock →
                </Link>
              )}
            </div>
          </div>

          {isCompactLayout ? (
            <MobileCardCarousel
              items={socio.dispensaciones}
              getKey={(d) => d.remito}
              getSlideLabel={getDispSlideLabel}
              carouselLabel="Historial de dispensaciones del socio"
              headerLeft={
                socio.dispensaciones.length > 0 ? (
                  <Link to="/admin/stock" className="admin-btn admin-btn-dark admin-btn-sm">
                    Ver Stock →
                  </Link>
                ) : null
              }
              emptyContent={
                <div className="admin-info-box" style={{ textAlign: 'center', gap: '12px' }}>
                  <span className="admin-cell-main">No hay dispensaciones registradas para este socio todavía.</span>
                  <Link to="/admin/stock" className="admin-btn admin-btn-dark admin-btn-sm" style={{ width: '100%' }}>
                    Ver Stock del Club →
                  </Link>
                </div>
              }
              renderSlide={(d) => (
                <>
                  <div className="admin-ruta-slide-head">
                    <div className="admin-ruta-slide-top">
                      <span className="admin-ruta-remito-code">{d.remito}</span>
                      <span className="admin-pill admin-pill-green">✔ {d.estado}</span>
                    </div>
                    <span className="admin-cell-main">{d.detalle}</span>
                    <span className="admin-cell-sub">{d.fecha}</span>
                  </div>

                  <div className="admin-ruta-slide-body">
                    <div className="admin-ruta-slide-row">
                      <span className="admin-ruta-slide-lbl">Detalle</span>
                      <span className="admin-cell-sub" style={{ color: 'var(--ink)' }}>
                        {d.sub}
                      </span>
                    </div>
                    <div className="admin-ruta-slide-row">
                      <span className="admin-ruta-slide-lbl">Lote &amp; Laboratorio</span>
                      <span className="admin-cell-main" style={{ color: 'var(--accent-ink)' }}>
                        {d.lote}
                      </span>
                      <span className="admin-cell-sub">{d.lab}</span>
                    </div>
                  </div>
                </>
              )}
            />
          ) : socio.dispensaciones.length === 0 ? (
            <div className="admin-empty-state">
              <span className="admin-empty-state-title">
                No hay dispensaciones registradas para este socio todavía.
              </span>
              <span className="admin-empty-state-desc">
                Cuando realice su primer pedido o retiro en sede aparecerá acá con número de remito, genética y lote de laboratorio.
              </span>
              <Link to="/admin/stock" className="admin-btn admin-btn-outline admin-btn-sm">
                Ir a Stock del Club →
              </Link>
            </div>
          ) : (
            <>
            <div
              tabIndex={0}
              role="region"
              aria-labelledby="disp-caption"
              className="admin-table-wrapper admin-table-stable-sm"
            >
              <table className="admin-table">
                <caption id="disp-caption">Historial de lotes entregados al socio</caption>
                <thead>
                  <tr>
                    <th>Fecha / Remito</th>
                    <th>Genética &amp; Cantidad</th>
                    <th>Lote</th>
                    <th>Estado</th>
                  </tr>
                </thead>
                <tbody>
                  {socio.dispensaciones.length === 0 ? (
                    <tr>
                      <td colSpan={4}>No hay dispensaciones registradas para este socio todavía.</td>
                    </tr>
                  ) : (
                    socio.dispensaciones
                      .slice((paginaDisp - 1) * DISP_PER_PAGE, paginaDisp * DISP_PER_PAGE)
                      .map((d) => (
                      <tr key={d.remito}>
                        <th scope="row">
                          <span className="admin-cell-main">{d.fecha}</span>
                          <span className="admin-cell-sub">Remito {d.remito}</span>
                        </th>
                        <td data-label="Genética">
                          <div>
                            <span className="admin-cell-main">{d.detalle}</span>
                            <span className="admin-cell-sub">{d.sub}</span>
                          </div>
                        </td>
                        <td data-label="Lote">
                          <div>
                            <span className="admin-cell-main" style={{ color: 'var(--accent-ink)' }}>
                              {d.lote}
                            </span>
                            <span className="admin-cell-sub">{d.lab}</span>
                          </div>
                        </td>
                        <td data-label="Estado">
                          <span className="admin-pill admin-pill-green">✔ {d.estado}</span>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
            <AdminPagination
              totalItems={socio.dispensaciones.length}
              pageSize={DISP_PER_PAGE}
              currentPage={paginaDisp}
              onPageChange={setPaginaDisp}
              itemLabel="dispensaciones"
            />
          </>
          )}
        </section>

        {/* Fila 2 Columna 1: Membresía & Cupo Mensual */}
        <section
          className="admin-card"
          aria-labelledby={isCompactLayout ? 'tab-socio-cupo' : 'membresia-title'}
          role={isCompactLayout ? 'tabpanel' : undefined}
          hidden={isCompactLayout && mobileSection !== 'CUPO'}
        >
          <div className="admin-card-head admin-card-head-mobile-center">
            <div>
              <p className="admin-eyebrow">Cupo Noviembre</p>
              <h2 id="membresia-title" className="admin-card-title">
                {tienePlan ? socio.planNombre : 'Sin plan de membresía asignado'}
              </h2>
            </div>
            <button
              type="button"
              className="admin-btn admin-btn-outline admin-btn-sm"
              onClick={() => {
                setPlanSeleccionado(socio.planNombre || membershipPlans[0]?.nombre || 'Plan Equilibrio (30 g)');
                setModalPlanOpen(true);
              }}
            >
              {tienePlan ? 'Cambiar de Plan' : 'Asignar Plan'}
            </button>
          </div>

          {!tienePlan ? (
            <div className="admin-empty-state">
              <span className="admin-empty-state-title">
                No hay un plan mensual asignado para este socio todavía.
              </span>
              <span className="admin-empty-state-desc">
                Asigná una membresía para habilitar su cupo mensual de flores, goteros y envíos bonificados.
              </span>
              <button
                type="button"
                className="admin-btn admin-btn-primary admin-btn-sm"
                onClick={() => {
                  setPlanSeleccionado(membershipPlans[0]?.nombre || 'Plan Equilibrio (30 g)');
                  setModalPlanOpen(true);
                }}
              >
                + Asignar Plan Ahora
              </button>
            </div>
          ) : (
            <>
              <div className="admin-info-box" style={{ gap: '10px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '8px' }}>
                  <span className="admin-info-val">
                    Flores Secas Dispensadas: {socio.cupoUsadoGramos} g de {socio.planTopeGramos} g incluidos
                  </span>
                  <span style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--accent-ink)' }}>
                    Restan {restantesPlan} g incluidos (máx. 40 g por traslado)
                  </span>
                </div>
                <div className="admin-progress-track" aria-label={`Cupo utilizado ${cupoPorcentaje}%`}>
                  <div className="admin-progress-fill" style={{ '--progress': cupoPorcentaje / 100 }} />
                </div>
                <span className="admin-info-sub">
                  Extractos: {socio.goterosRetirados} / {socio.goterosIncluidos} Gotero 30ml • Logística CABA:{' '}
                  {socio.enviosUsados} / {socio.enviosIncluidos} envíos bonificados
                </span>
              </div>

              <div className="admin-row-card">
                <div>
                  <span className="admin-cell-main">Cuota Social Noviembre 2026</span>
                  <span className="admin-cell-sub">
                    Aporte Sostenimiento de Cultivo: ${socio.cuotaMonto.toLocaleString('es-AR')} ARS •{' '}
                    {socio.cuotaComprobante || 'Sin comprobante'}
                  </span>
                </div>
                {socio.cuotaEstado === 'ABONADO' ? (
                  <span className="admin-pill admin-pill-green">✔ Abonado</span>
                ) : (
                  <button
                    type="button"
                    className="admin-btn admin-btn-dark admin-btn-sm"
                    onClick={() => registrarPagoSocio(socio.id)}
                  >
                    Registrar Pago
                  </button>
                )}
              </div>
            </>
          )}
        </section>

        {/* Fila 2 Columna 2: Bitácora Clínica & Auditoría + Link a 25B */}
        <section
          className="admin-card"
          aria-labelledby={isCompactLayout ? 'tab-socio-notas' : 'bit-title'}
          role={isCompactLayout ? 'tabpanel' : undefined}
          hidden={isCompactLayout && mobileSection !== 'NOTAS'}
        >
          <div className="admin-card-head admin-card-head-mobile-center">
            <div>
              <p className="admin-eyebrow">Observaciones del equipo</p>
              <h2 id="bit-title" className="admin-card-title">
                Últimas notas
              </h2>
            </div>
            {!isCompactLayout && (
              <button
                type="button"
                className="admin-btn admin-btn-outline admin-btn-sm"
                onClick={() => setModalNotaOpen(true)}
              >
                + Agregar Nota
              </button>
            )}
          </div>

          {isCompactLayout ? (
            <MobileCardCarousel
              items={socio.bitacora}
              getKey={(nota) => nota.id}
              getSlideLabel={getNotaSlideLabel}
              carouselLabel="Notas en bitácora del socio"
              headerLeft={
                socio.bitacora.length > 0 ? (
                  <button
                    type="button"
                    className="admin-btn admin-btn-outline admin-btn-sm"
                    onClick={() => setModalNotaOpen(true)}
                  >
                    + Agregar Nota
                  </button>
                ) : null
              }
              emptyContent={
                <div className="admin-info-box" style={{ textAlign: 'center', gap: '12px' }}>
                  <span className="admin-cell-main">No hay notas cargadas todavía.</span>
                  <button
                    type="button"
                    className="admin-btn admin-btn-outline admin-btn-sm"
                    style={{ width: '100%' }}
                    onClick={() => setModalNotaOpen(true)}
                  >
                    + Agregar Nota
                  </button>
                </div>
              }
              renderSlide={(nota) => (
                <>
                  <div className="admin-ruta-slide-head">
                    <div className="admin-ruta-slide-top">
                      <span className="admin-ruta-remito-code">{nota.categoria}</span>
                      <span className="admin-pill admin-pill-cream">{nota.fecha}</span>
                    </div>
                    <span className="admin-cell-main">{nota.firmante}</span>
                  </div>
                  <div className="admin-ruta-slide-body">
                    <p style={{ fontSize: '0.86rem', color: 'var(--ink)', lineHeight: 1.55 }}>
                      “{nota.detalle}”
                    </p>
                  </div>
                </>
              )}
            />
          ) : socio.bitacora.length === 0 ? (
            <div className="admin-empty-state">
              <span className="admin-empty-state-title">No hay notas cargadas todavía.</span>
              <span className="admin-empty-state-desc">
                Registrá evoluciones clínicas, controles de dosis o validaciones legales del socio.
              </span>
              <button
                type="button"
                className="admin-btn admin-btn-outline admin-btn-sm"
                onClick={() => setModalNotaOpen(true)}
              >
                + Agregar primera nota
              </button>
            </div>
          ) : (
            socio.bitacora.slice(0, 2).map((nota) => (
              <article key={nota.id} className="admin-info-box" style={{ gap: '6px' }}>
                <span className="admin-cell-main">
                  {nota.firmante} • {nota.fecha} ({nota.categoria})
                </span>
                <p style={{ fontSize: '0.85rem', color: 'var(--ink-muted)', lineHeight: 1.5 }}>
                  “{nota.detalle}”
                </p>
              </article>
            ))
          )}

          <div
            style={{
              display: 'flex',
              justifyContent: isCompactLayout ? 'center' : 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: '8px',
              marginBlockStart: 'auto',
            }}
          >
            {!isCompactLayout && (
              <span className="admin-info-sub">
                Mostrando {Math.min(2, socio.bitacora.length)} de {socio.bitacora.length} notas en legajo
              </span>
            )}
            <Link
              to={`/admin/socios/${socio.id}/bitacora`}
              className={isCompactLayout ? 'admin-btn admin-btn-dark admin-btn-sm' : 'admin-breadcrumb'}
              style={isCompactLayout ? { width: '100%' } : { fontSize: '0.78rem' }}
            >
              VER HISTORIAL COMPLETO ({socio.bitacora.length}) →
            </Link>
          </div>
        </section>
      </div>

      {/* Modal Cambiar Plan */}
      <AdminDialog open={modalPlanOpen} onClose={() => setModalPlanOpen(false)} title="Cambiar Plan de Membresía">
        <form onSubmit={handlePlanSubmit} className="admin-form-grid">
          <div className="admin-field admin-field-full">
            <label htmlFor="select-plan" className="admin-label">
              Seleccioná la nueva membresía mensual
            </label>
            <select
              id="select-plan"
              className="admin-select"
              value={planSeleccionado}
              onChange={(e) => setPlanSeleccionado(e.target.value)}
            >
              {membershipPlans.map((pl) => (
                <option key={pl.id} value={pl.nombre}>
                  {pl.nombre} (${pl.precio.toLocaleString('es-AR')} / mes)
                </option>
              ))}
            </select>
          </div>
          <div className="admin-dialog-actions">
            <button type="button" className="admin-btn admin-btn-outline" onClick={() => setModalPlanOpen(false)}>
              Cancelar
            </button>
            <button type="submit" className="admin-btn admin-btn-gold">
              Guardar Plan
            </button>
          </div>
        </form>
      </AdminDialog>

      {/* Modal Agregar Nota */}
      <AdminDialog open={modalNotaOpen} onClose={() => setModalNotaOpen(false)} title="Nueva Nota en Bitácora del Socio">
        <form onSubmit={handleNotaSubmit} className="admin-form-grid">
          <div className="admin-field">
            <label htmlFor="nota-cat" className="admin-label">
              Categoría
            </label>
            <select
              id="nota-cat"
              className="admin-select"
              value={nuevaNota.categoria}
              onChange={(e) => setNuevaNota((p) => ({ ...p, categoria: e.target.value }))}
            >
              <option value="Clínica">Seguimiento Clínico</option>
              <option value="Legal ONG">Auditoría Legal ONG</option>
              <option value="Admin / Cuota">Administrativa / Cuota</option>
            </select>
          </div>
          <div className="admin-field">
            <label htmlFor="nota-firm" className="admin-label">
              Firmante
            </label>
            <input
              id="nota-firm"
              type="text"
              className="admin-input"
              required
              value={nuevaNota.firmante}
              onChange={(e) => setNuevaNota((p) => ({ ...p, firmante: e.target.value }))}
            />
          </div>
          <div className="admin-field admin-field-full">
            <label htmlFor="nota-det" className="admin-label">
              Evolución Médica u Observación *
            </label>
            <textarea
              id="nota-det"
              className="admin-textarea"
              required
              placeholder="Describí la respuesta terapéutica, ajuste de dosis o validación legal..."
              value={nuevaNota.detalle}
              onChange={(e) => setNuevaNota((p) => ({ ...p, detalle: e.target.value }))}
            />
          </div>
          <div className="admin-dialog-actions">
            <button type="button" className="admin-btn admin-btn-outline" onClick={() => setModalNotaOpen(false)}>
              Cancelar
            </button>
            <button type="submit" className="admin-btn admin-btn-gold">
              Guardar Nota ✔
            </button>
          </div>
        </form>
      </AdminDialog>

      {/* Modal Asignar Médico */}
      <AdminDialog open={modalMedicoOpen} onClose={() => setModalMedicoOpen(false)} title="Asignar / Cambiar Médico Tratante">
        <form onSubmit={handleMedicoSubmit} className="admin-form-grid">
          <div className="admin-field admin-field-full">
            <label htmlFor="select-medico" className="admin-label">
              Profesional de salud vinculado
            </label>
            <select
              id="select-medico"
              className="admin-select"
              value={medicoSeleccionado}
              onChange={(e) => setMedicoSeleccionado(e.target.value)}
            >
              {medicosLista.map((m) => (
                <option key={m} value={m}>
                  {m}
                </option>
              ))}
            </select>
          </div>
          <div className="admin-dialog-actions">
            <button type="button" className="admin-btn admin-btn-outline" onClick={() => setModalMedicoOpen(false)}>
              Cancelar
            </button>
            <button type="submit" className="admin-btn admin-btn-primary">
              Guardar Asignación
            </button>
          </div>
        </form>
      </AdminDialog>

      {/* Modal Editar Datos Opcionales */}
      <AdminDialog open={modalOpcionalesOpen} onClose={() => setModalOpcionalesOpen(false)} title="Datos Complementarios Opcionales">
        <form onSubmit={handleOpcionalesSubmit} className="admin-form-grid">
          <div className="admin-field admin-field-full">
            <label htmlFor="opt-cuil" className="admin-label">
              CUIL (Opcional)
            </label>
            <input
              id="opt-cuil"
              type="text"
              className="admin-input"
              placeholder="20-36890412-4"
              value={opcionalesForm.cuil}
              onChange={(e) => setOpcionalesForm((p) => ({ ...p, cuil: e.target.value }))}
            />
          </div>
          <div className="admin-field">
            <label htmlFor="opt-ec" className="admin-label">
              Estado Civil (Opcional)
            </label>
            <input
              id="opt-ec"
              type="text"
              className="admin-input"
              placeholder="Soltero/a, Casado/a..."
              value={opcionalesForm.estadoCivil}
              onChange={(e) => setOpcionalesForm((p) => ({ ...p, estadoCivil: e.target.value }))}
            />
          </div>
          <div className="admin-field">
            <label htmlFor="opt-prof" className="admin-label">
              Profesión (Opcional)
            </label>
            <input
              id="opt-prof"
              type="text"
              className="admin-input"
              placeholder="Actividad u ocupación"
              value={opcionalesForm.profesion}
              onChange={(e) => setOpcionalesForm((p) => ({ ...p, profesion: e.target.value }))}
            />
          </div>
          <div className="admin-dialog-actions">
            <button type="button" className="admin-btn admin-btn-outline" onClick={() => setModalOpcionalesOpen(false)}>
              Cancelar
            </button>
            <button type="submit" className="admin-btn admin-btn-primary">
              Guardar Datos
            </button>
          </div>
        </form>
      </AdminDialog>

      {/* Modal Registrar Dispensación Asistida (en sede / sin cuenta web) */}
      <AdminDialog
        open={modalDispOpen}
        onClose={() => setModalDispOpen(false)}
        title={`Registrar Dispensación Asistida — ${socio.nombre}`}
      >
        <form
          className="admin-form-grid"
          onSubmit={(e) => {
            e.preventDefault();
            const ok = registrarDispensacionAsistida(socio.id, dispForm);
            if (ok) setModalDispOpen(false);
          }}
        >
          {socio.reprocannEstado !== 'APROBADO' && (
            <div className="admin-field admin-field-full">
              <div className="admin-alert-box">
                <strong>Atención Ley 27.350:</strong> Este socio figura con REPROCANN{' '}
                <strong>{socio.reprocannEstado || 'SIN_CARGAR'}</strong>. Debe tener REPROCANN APROBADO para dispensar.
              </div>
            </div>
          )}

          <div className="admin-field admin-field-full">
            <label htmlFor="disp-lote" className="admin-label">
              Lote en stock *
            </label>
            <select
              id="disp-lote"
              className="admin-select"
              value={dispForm.loteCodigo}
              onChange={(e) => {
                const chosen = lotes.find((l) => l.codigo === e.target.value);
                setDispForm((p) => ({
                  ...p,
                  loteCodigo: e.target.value,
                  cantidad: chosen?.unidad === 'g' ? 10 : 1,
                }));
              }}
            >
              {lotes.map((l) => (
                <option key={l.codigo} value={l.codigo}>
                  {l.genetica} ({l.codigo}) — Disponible: {l.stockActualGr} {l.unidad}
                </option>
              ))}
            </select>
          </div>

          <div className="admin-field">
            <label htmlFor="disp-cant" className="admin-label">
              Cantidad ({lotes.find((l) => l.codigo === dispForm.loteCodigo)?.unidad || 'g'}) *
            </label>
            <input
              id="disp-cant"
              type="number"
              min="1"
              max={lotes.find((l) => l.codigo === dispForm.loteCodigo)?.unidad === 'g' ? 40 : 6}
              step="1"
              className="admin-input"
              required
              value={dispForm.cantidad}
              onChange={(e) => setDispForm((p) => ({ ...p, cantidad: Number(e.target.value) }))}
            />
          </div>

          <div className="admin-field">
            <label htmlFor="disp-mod" className="admin-label">
              Modalidad de entrega
            </label>
            <select
              id="disp-mod"
              className="admin-select"
              value={dispForm.modalidad}
              onChange={(e) => setDispForm((p) => ({ ...p, modalidad: e.target.value }))}
            >
              <option value="Retiro Presencial en Sede (Asistido)">Retiro Presencial en Sede (Asistido)</option>
              <option value="Envío CABA (Coordinado por Sede)">Envío CABA (Coordinado por Sede)</option>
            </select>
          </div>

          <div className="admin-field admin-field-full">
            <label htmlFor="disp-obs" className="admin-label">
              Observación / Quien retira (Opcional)
            </label>
            <input
              id="disp-obs"
              type="text"
              className="admin-input"
              placeholder="Ej: Retira familiar autorizado con DNI / coordinado por WhatsApp"
              value={dispForm.observacion}
              onChange={(e) => setDispForm((p) => ({ ...p, observacion: e.target.value }))}
            />
          </div>

          <div className="admin-dialog-actions">
            <button type="button" className="admin-btn admin-btn-outline" onClick={() => setModalDispOpen(false)}>
              Cancelar
            </button>
            <button
              type="submit"
              className="admin-btn admin-btn-primary"
              disabled={socio.reprocannEstado !== 'APROBADO'}
            >
              Confirmar y Descontar Stock
            </button>
          </div>
        </form>
      </AdminDialog>

      <AdminDialog
        open={modalBajaOpen}
        onClose={() => !bajaSubmitting && setModalBajaOpen(false)}
        title={`Confirmar Baja Operativa — ${socio.nombre}`}
      >
        <form
          className="admin-form-grid"
          onSubmit={async (e) => {
            e.preventDefault();
            setBajaSubmitting(true);
            try {
              await toggleEstadoSocio(socio.id, {
                darDeBaja: true,
                motivo: motivoBaja.trim() || 'Baja operativa desde legajo en Padrón',
              });
              setModalBajaOpen(false);
            } finally {
              setBajaSubmitting(false);
            }
          }}
        >
          <div className="admin-danger-callout admin-field-full">
            <strong>¿Dar de baja operativa a {socio.nombre} (#{socio.id})?</strong>
            <ul className="admin-danger-callout-list">
              <li>
                {socio.estado === 'PAUSADO'
                  ? 'Su legajo seguirá pausado y se desactivará definitivamente su cuenta de acceso.'
                  : 'Se pausará su legajo operativo y se desactivará su cuenta de acceso.'}
              </li>
              <li>Se revocará su sesión activa en el Portal de Socios.</li>
              <li>Se registrará el trámite en la bandeja de Pendientes de Actas (CD).</li>
            </ul>
          </div>

          <div className="admin-field admin-field-full">
            <label htmlFor="baja-motivo" className="admin-label">
              Motivo de la baja (auditable) *
            </label>
            <textarea
              id="baja-motivo"
              className="admin-textarea"
              required
              minLength={5}
              maxLength={300}
              placeholder="Ej: Solicitud de baja voluntaria del asociado / incumplimiento estatutario..."
              value={motivoBaja}
              onChange={(e) => setMotivoBaja(e.target.value)}
            />
          </div>

          <div className="admin-dialog-actions">
            <button
              type="button"
              className="admin-btn admin-btn-outline"
              disabled={bajaSubmitting}
              onClick={() => setModalBajaOpen(false)}
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="admin-btn admin-btn-danger"
              disabled={bajaSubmitting}
            >
              {bajaSubmitting ? 'Procesando baja...' : 'Confirmar Baja Operativa'}
            </button>
          </div>
        </form>
      </AdminDialog>
    </AdminShell>
  );
}
