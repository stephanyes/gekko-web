import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import AdminShell from '../../components/AdminShell';
import AdminDialog from '../../components/AdminDialog';
import AdminPagination from '../../components/AdminPagination';
import MedicoAgendaCalendar from '../../components/MedicoAgendaCalendar';
import { GlossaryHint } from '../../components/AdminGlossary';
import { useAdmin } from '../../data/adminContext';

const PACIENTES_PER_PAGE = 5;
const REPRO_PER_PAGE = 5;

function getVentanaReprocannMeta(socio) {
  if (socio.reprocannEstado === 'SIN_CARGAR') {
    return { label: 'Sin cargar', cls: 'admin-pill-cream' };
  }
  if (socio.reprocannEstado === 'EN_PROCESO') {
    return { label: 'En trámite', cls: 'admin-pill-warn' };
  }
  if (socio.reprocannEstado === 'VENCIDO' || socio.reprocannDiasRestantes <= 0) {
    return { label: 'Vencido', cls: 'admin-pill-danger' };
  }
  if (socio.reprocannDiasRestantes <= 15) {
    return { label: `Vence ${socio.reprocannDiasRestantes} d`, cls: 'admin-pill-danger' };
  }
  if (socio.reprocannDiasRestantes <= 30) {
    return { label: `Vence ${socio.reprocannDiasRestantes} d`, cls: 'admin-pill-warn' };
  }
  if (socio.reprocannDiasRestantes <= 60) {
    return { label: `Vence ${socio.reprocannDiasRestantes} d`, cls: 'admin-pill-blue' };
  }
  return { label: 'Aprobado', cls: 'admin-pill-green' };
}

export default function MedicoDashboard() {
  const navigate = useNavigate();
  const {
    socios,
    authSession,
    hcePorSocio,
    turnosMedicos,
    eventosAdversos,
    cie10Catalog,
    getSemaforoSocio,
    actualizarEstadoTurno,
    crearTurnoMedico,
    actualizarEstadoEventoAdverso,
    vincularOCargarPacienteMedico,
  } = useAdmin();

  const isDirectora = authSession?.role === 'DIRECTOR_MEDICO';
  const [vistaPrincipal, setVistaPrincipal] = useState('PACIENTES');
  const [alcance, setAlcance] = useState(isDirectora ? 'TODOS_ONG' : 'MIS_PACIENTES');
  const [busqueda, setBusqueda] = useState('');
  const [filtroEstado, setFiltroEstado] = useState('TODOS');
  const [paginaPacientes, setPaginaPacientes] = useState(1);
  const [paginaRepro, setPaginaRepro] = useState(1);

  const [modalVincularOpen, setModalVincularOpen] = useState(false);
  const [modalModo, setModalModo] = useState('VINCULAR');
  const [vincularForm, setVincularForm] = useState({
    dni: '',
    nombre: '',
    email: '',
    telefono: '',
    cie10Code: cie10Catalog[0]?.code || 'G47.0',
    reprocannEstado: 'EN_PROCESO',
  });

  const [modalTurnoOpen, setModalTurnoOpen] = useState(false);
  const [turnoForm, setTurnoForm] = useState({
    socioId: socios[0]?.id || 'GK-0142',
    fechaIso: '2026-11-26',
    horaInicio: '15:00',
    modalidad: 'VIRTUAL',
    motivo: 'Control evolutivo y renovación REPROCANN',
  });

  const pacientesEnAlcance = useMemo(() => {
    if (isDirectora && alcance === 'TODOS_ONG') {
      return socios;
    }
    const medicoActual = authSession?.nombre || '';
    const shortName = authSession?.nombreCorto || '';
    return socios.filter(
      (s) => s.medico === medicoActual || (shortName && s.medico.includes(shortName))
    );
  }, [socios, isDirectora, alcance, authSession]);

  const alertasReprocann = useMemo(
    () =>
      pacientesEnAlcance.filter(
        (s) =>
          (s.reprocannDiasRestantes > 0 && s.reprocannDiasRestantes <= 60) ||
          s.reprocannEstado === 'EN_PROCESO' ||
          s.reprocannEstado === 'VENCIDO'
      ),
    [pacientesEnAlcance]
  );

  const eventosEnAlcance = useMemo(() => {
    const idsEnAlcance = new Set(pacientesEnAlcance.map((p) => p.id));
    return eventosAdversos.filter((ev) => idsEnAlcance.has(ev.socioId));
  }, [eventosAdversos, pacientesEnAlcance]);

  const eventosAbiertos = useMemo(
    () => eventosEnAlcance.filter((ev) => ev.estado !== 'RESUELTO'),
    [eventosEnAlcance]
  );

  const turnosVisibles = useMemo(() => {
    if (isDirectora && alcance === 'TODOS_ONG') return turnosMedicos;
    const shortName = authSession?.nombreCorto || '';
    return turnosMedicos.filter(
      (t) => t.medicoNombre === authSession?.nombre || (shortName && t.medicoNombre.includes(shortName))
    );
  }, [turnosMedicos, isDirectora, alcance, authSession]);

  const turnosPendientes = useMemo(
    () => turnosVisibles.filter((t) => t.estado !== 'COMPLETADO').length,
    [turnosVisibles]
  );

  const pacientesFiltrados = useMemo(() => {
    const q = busqueda.trim().toLowerCase();
    return pacientesEnAlcance.filter((s) => {
      const hce = hcePorSocio[s.id];
      const matchQuery =
        !q ||
        s.nombre.toLowerCase().includes(q) ||
        s.dni.includes(q) ||
        s.id.toLowerCase().includes(q) ||
        (hce?.cie10Code || '').toLowerCase().includes(q) ||
        (hce?.cie10Label || '').toLowerCase().includes(q);
      if (!matchQuery) return false;
      if (filtroEstado === 'SIN_EVOLUCION') {
        return !(hce?.evoluciones?.length > 0);
      }
      if (filtroEstado === 'REPROCANN_OK') {
        return s.reprocannEstado === 'APROBADO' && s.reprocannDiasRestantes > 60;
      }
      return true;
    });
  }, [pacientesEnAlcance, hcePorSocio, busqueda, filtroEstado]);

  const totalPagPac = Math.max(1, Math.ceil(pacientesFiltrados.length / PACIENTES_PER_PAGE));
  const pagPacSegura = Math.min(paginaPacientes, totalPagPac);
  const pacientesPaginados = pacientesFiltrados.slice(
    (pagPacSegura - 1) * PACIENTES_PER_PAGE,
    pagPacSegura * PACIENTES_PER_PAGE
  );

  const totalPagRepro = Math.max(1, Math.ceil(alertasReprocann.length / REPRO_PER_PAGE));
  const pagReproSegura = Math.min(paginaRepro, totalPagRepro);
  const reproPaginados = alertasReprocann.slice(
    (pagReproSegura - 1) * REPRO_PER_PAGE,
    pagReproSegura * REPRO_PER_PAGE
  );

  const handleVincularSubmit = (e) => {
    e.preventDefault();
    const res = vincularOCargarPacienteMedico({
      modo: modalModo,
      ...vincularForm,
    });
    setModalVincularOpen(false);
    setVincularForm({
      dni: '',
      nombre: '',
      email: '',
      telefono: '',
      cie10Code: cie10Catalog[0]?.code || 'G47.0',
      reprocannEstado: 'EN_PROCESO',
    });
    if (res?.id) {
      navigate(`/medico/pacientes/${res.id}`);
    }
  };

  const handleAbrirNuevoTurno = (preset = {}) => {
    setTurnoForm((prev) => {
      const validIds = new Set(pacientesEnAlcance.map((p) => p.id));
      const safeSocioId = validIds.has(prev.socioId)
        ? prev.socioId
        : pacientesEnAlcance[0]?.id || '';
      return {
        ...prev,
        socioId: safeSocioId,
        fechaIso: preset.fechaIso || prev.fechaIso,
        horaInicio: preset.horaInicio || prev.horaInicio,
      };
    });
    setModalTurnoOpen(true);
  };

  const handleTurnoSubmit = (e) => {
    e.preventDefault();
    crearTurnoMedico(turnoForm);
    setModalTurnoOpen(false);
    setVistaPrincipal('AGENDA');
  };

  return (
    <AdminShell>
      {/* Banner compacto con máximo 2 acciones alineadas */}
      <section className="admin-banner">
        <div className="admin-banner-info">
          <div className="admin-title-row">
            <span className="admin-pill admin-pill-blue">
              {isDirectora ? 'DIRECTORA MÉDICA' : 'MÉDICO PRESCRIPTOR'}
            </span>
            <span className="admin-pill admin-pill-green">
              {authSession?.matricula || 'MN 142.890 / MP 58.912'}
            </span>
          </div>
          <h1 className="admin-title" style={{ marginTop: 6 }}>
            Portal Médico — {authSession?.nombreCorto || 'Equipo Clínico'}
          </h1>
          <p className="admin-subtitle">
            Historias Clínicas Electrónicas, agenda médica en calendario y seguimiento de trámites REPROCANN.
          </p>
        </div>

        <div className="admin-banner-actions">
          {isDirectora && (
            <Link to="/medico/regulatorio" className="admin-btn admin-btn-outline">
              Regulatorio MinSalud →
            </Link>
          )}
          <button
            type="button"
            className="admin-btn admin-btn-primary"
            onClick={() => setModalVincularOpen(true)}
          >
            + Vincular / Cargar Paciente
          </button>
        </div>
      </section>

      {/* Franja de 4 métricas con mapeo 1-a-1 exacto a cada pestaña */}
      <section className="medico-stat-strip" aria-label="Accesos por sección médica">
        <div className={`medico-stat-card is-featured ${vistaPrincipal === 'PACIENTES' ? 'is-active-kpi' : ''}`}>
          <button
            type="button"
            className="medico-stat-trigger"
            aria-pressed={vistaPrincipal === 'PACIENTES'}
            aria-label="Ver lista de pacientes en alcance"
            onClick={() => {
              setVistaPrincipal('PACIENTES');
              setFiltroEstado('TODOS');
              setPaginaPacientes(1);
            }}
          />
          <div className="medico-stat-top">
            <span className="medico-stat-lbl">
              Pacientes en Alcance
              <GlossaryHint termKey="HCE" />
            </span>
            <span className="admin-pill admin-pill-blue">Historia Clínica</span>
          </div>
          <span className="medico-stat-val">{pacientesEnAlcance.length}</span>
        </div>

        <div className={`medico-stat-card ${vistaPrincipal === 'AGENDA' ? 'is-active-kpi' : ''}`}>
          <button
            type="button"
            className="medico-stat-trigger"
            aria-pressed={vistaPrincipal === 'AGENDA'}
            aria-label="Ver calendario y agenda de turnos"
            onClick={() => setVistaPrincipal('AGENDA')}
          />
          <div className="medico-stat-top">
            <span className="medico-stat-lbl">Agenda de Turnos</span>
            <span className="admin-pill admin-pill-cream">{turnosVisibles.length} total</span>
          </div>
          <span className="medico-stat-val">{turnosPendientes}</span>
        </div>

        <div className={`medico-stat-card ${vistaPrincipal === 'REPROCANN' ? 'is-active-kpi' : ''}`}>
          <button
            type="button"
            className="medico-stat-trigger"
            aria-pressed={vistaPrincipal === 'REPROCANN'}
            aria-label="Ver renovaciones REPROCANN pendientes"
            onClick={() => setVistaPrincipal('REPROCANN')}
          />
          <div className="medico-stat-top">
            <span className="medico-stat-lbl">
              REPROCANN por Gestionar
              <GlossaryHint termKey="REPROCANN" />
            </span>
            <span className="admin-pill admin-pill-warn">≤ 60d / Trámite</span>
          </div>
          <span className="medico-stat-val is-tone-amber">
            {alertasReprocann.length}
          </span>
        </div>

        <div className={`medico-stat-card ${vistaPrincipal === 'FARMACO' ? 'is-active-kpi' : ''}`}>
          <button
            type="button"
            className="medico-stat-trigger"
            aria-pressed={vistaPrincipal === 'FARMACO'}
            aria-label="Ver eventos de farmacovigilancia"
            onClick={() => setVistaPrincipal('FARMACO')}
          />
          <div className="medico-stat-top">
            <span className="medico-stat-lbl">
              Farmacovigilancia
              <GlossaryHint termKey="FARMACOVIGILANCIA" />
            </span>
            <span className={`admin-pill ${eventosAbiertos.length > 0 ? 'admin-pill-danger' : 'admin-pill-green'}`}>
              {eventosAbiertos.length > 0 ? 'Activa' : 'OK'}
            </span>
          </div>
          <span className={`medico-stat-val ${eventosAbiertos.length > 0 ? 'is-tone-red' : 'is-tone-green'}`}>
            {eventosAbiertos.length}
          </span>
        </div>
      </section>

      {/* Workspace centralizado en 4 Tabs independientes 1-a-1 */}
      <section className="admin-card" aria-label="Espacio de trabajo médico">
        <div className="admin-card-head">
          <div className="admin-tabs" role="tablist" aria-label="Vistas del panel médico">
            <button
              type="button"
              role="tab"
              aria-selected={vistaPrincipal === 'PACIENTES'}
              className="admin-tab-btn"
              onClick={() => setVistaPrincipal('PACIENTES')}
            >
              Pacientes ({pacientesEnAlcance.length})
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={vistaPrincipal === 'AGENDA'}
              className="admin-tab-btn"
              onClick={() => setVistaPrincipal('AGENDA')}
            >
              Calendario / Turnos ({turnosVisibles.length})
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={vistaPrincipal === 'REPROCANN'}
              className="admin-tab-btn"
              onClick={() => setVistaPrincipal('REPROCANN')}
            >
              Renovaciones REPROCANN ({alertasReprocann.length})
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={vistaPrincipal === 'FARMACO'}
              className="admin-tab-btn"
              onClick={() => setVistaPrincipal('FARMACO')}
            >
              Farmacovigilancia ({eventosEnAlcance.length})
            </button>
          </div>

          <div className="medico-row-actions">
            {isDirectora && vistaPrincipal === 'PACIENTES' && (
              <select
                aria-label="Alcance de pacientes"
                className="admin-select"
                style={{ width: 'auto', minBlockSize: 36, padding: '6px 12px' }}
                value={alcance}
                onChange={(e) => {
                  setAlcance(e.target.value);
                  setPaginaPacientes(1);
                }}
              >
                <option value="TODOS_ONG">Vista: Toda la ONG</option>
                <option value="MIS_PACIENTES">Vista: Mis asignados</option>
              </select>
            )}

            {vistaPrincipal === 'AGENDA' && (
              <button
                type="button"
                className="admin-btn admin-btn-primary admin-btn-sm"
                onClick={() => handleAbrirNuevoTurno()}
              >
                + Agendar Turno
              </button>
            )}
          </div>
        </div>

        {/* TAB 1: PACIENTES */}
        {vistaPrincipal === 'PACIENTES' && (
          <>
            <div className="admin-controls-bar">
              <search>
                <form className="admin-search-form" onSubmit={(e) => e.preventDefault()}>
                  <label htmlFor="buscar-med-pac" className="admin-sr-only">
                    Buscar paciente por nombre, DNI o diagnóstico
                  </label>
                  <input
                    id="buscar-med-pac"
                    type="search"
                    className="admin-input"
                    placeholder="Buscar nombre, DNI o diagnóstico..."
                    value={busqueda}
                    onChange={(e) => {
                      setBusqueda(e.target.value);
                      setPaginaPacientes(1);
                    }}
                  />
                </form>
              </search>

              <select
                aria-label="Filtrar lista de pacientes"
                className="admin-select"
                style={{ width: 'auto', minWidth: 230 }}
                value={filtroEstado}
                onChange={(e) => {
                  setFiltroEstado(e.target.value);
                  setPaginaPacientes(1);
                }}
              >
                <option value="TODOS">Todos los pacientes ({pacientesEnAlcance.length})</option>
                <option value="SIN_EVOLUCION">Sin primera consulta cargada</option>
                <option value="REPROCANN_OK">REPROCANN vigente (&gt; 60d)</option>
              </select>
            </div>

            <div
              tabIndex={0}
              role="region"
              aria-labelledby="med-pac-caption"
              className="admin-table-wrapper admin-table-stable"
            >
              <table className="admin-table admin-table-fixed">
                <caption id="med-pac-caption">Listado de pacientes vinculados al equipo médico</caption>
                <colgroup>
                  <col style={{ width: '27%' }} />
                  <col style={{ width: '17%' }} />
                  <col style={{ width: '19%' }} />
                  <col style={{ width: '19%' }} />
                  <col style={{ width: '18%' }} />
                </colgroup>
                <thead>
                  <tr>
                    <th>
                      Paciente &amp; Diagnóstico
                      <GlossaryHint termKey="CIE10" />
                    </th>
                    <th>Documentación</th>
                    <th>REPROCANN</th>
                    <th>Consultas &amp; Pauta</th>
                    <th style={{ textAlign: 'end' }}>Acción</th>
                  </tr>
                </thead>
                <tbody>
                  {pacientesPaginados.length === 0 ? (
                    <tr>
                      <td colSpan={5}>No hay pacientes que coincidan con el filtro aplicado.</td>
                    </tr>
                  ) : (
                    pacientesPaginados.map((s) => {
                      const hce = hcePorSocio[s.id];
                      const semLegal = getSemaforoSocio(s.id);
                      const repMeta = getVentanaReprocannMeta(s);
                      return (
                        <tr key={s.id}>
                          <th scope="row">
                            <span className="admin-cell-main">
                              {s.nombre} • #{s.id}
                            </span>
                            <span className="admin-cell-sub">
                              {hce?.cie10Code ? `${hce.cie10Code} — ${hce.cie10Label}` : 'Diagnóstico inicial pendiente'}
                            </span>
                          </th>
                          <td data-label="Documentación">
                            <span className={`admin-pill ${hce?.consentimientoBilateral ? 'admin-pill-green' : 'admin-pill-cream'}`}>
                              {hce?.consentimientoBilateral ? 'Consentimiento ✔' : 'Consentimiento opc.'}
                            </span>
                            <span className="admin-cell-sub">Estatuto: {semLegal}</span>
                          </td>
                          <td data-label="REPROCANN">
                            <span className={`admin-pill ${repMeta.cls}`}>{repMeta.label}</span>
                            <span className="admin-cell-sub">{s.reprocannCodigo || 'Sin código'}</span>
                          </td>
                          <td data-label="Consultas">
                            <span className="admin-cell-main">{hce?.evoluciones?.length || 0} evoluciones</span>
                            <span className="admin-cell-sub">{hce?.planTerapeutico?.ratioTarget || 'Sin pauta'}</span>
                          </td>
                          <td data-label="Acción">
                            <div className="medico-row-actions">
                              <Link to={`/medico/pacientes/${s.id}`} className="admin-btn admin-btn-primary admin-btn-sm">
                                Abrir Historia →
                              </Link>
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>

            <AdminPagination
              totalItems={pacientesFiltrados.length}
              pageSize={PACIENTES_PER_PAGE}
              currentPage={pagPacSegura}
              onPageChange={setPaginaPacientes}
              itemLabel="pacientes"
            />
          </>
        )}

        {/* TAB 2: CALENDARIO INTERACTIVO (DÍA / SEMANA / MES / LISTA) */}
        {vistaPrincipal === 'AGENDA' && (
          <MedicoAgendaCalendar
            turnos={turnosVisibles}
            onActualizarEstado={actualizarEstadoTurno}
            onAbrirNuevoTurno={handleAbrirNuevoTurno}
          />
        )}

        {/* TAB 3: RENOVACIONES REPROCANN */}
        {vistaPrincipal === 'REPROCANN' && (
          <>
            <div
              tabIndex={0}
              role="region"
              aria-labelledby="med-repro-caption"
              className="admin-table-wrapper admin-table-stable"
            >
              <table className="admin-table admin-table-fixed">
                <caption id="med-repro-caption">Pacientes con REPROCANN en trámite o próximos a vencer</caption>
                <colgroup>
                  <col style={{ width: '24%' }} />
                  <col style={{ width: '21%' }} />
                  <col style={{ width: '20%' }} />
                  <col style={{ width: '15%' }} />
                  <col style={{ width: '20%' }} />
                </colgroup>
                <thead>
                  <tr>
                    <th>Paciente</th>
                    <th>Código / Expediente</th>
                    <th>Estado / Ventana</th>
                    <th>Vencimiento</th>
                    <th style={{ textAlign: 'end' }}>Acción</th>
                  </tr>
                </thead>
                <tbody>
                  {reproPaginados.length === 0 ? (
                    <tr>
                      <td colSpan={5}>No hay trámites REPROCANN pendientes ni vencimientos dentro de 60 días.</td>
                    </tr>
                  ) : (
                    reproPaginados.map((s) => {
                      const repMeta = getVentanaReprocannMeta(s);
                      return (
                        <tr key={s.id}>
                          <th scope="row">
                            <span className="admin-cell-main">
                              {s.nombre} • #{s.id}
                            </span>
                            <span className="admin-cell-sub">{s.medico || 'Sin médico asignado'}</span>
                          </th>
                          <td data-label="Expediente">
                            <span className="admin-cell-main">{s.reprocannCodigo || 'En trámite'}</span>
                            <span className="admin-cell-sub">{s.reprocannExpediente || 'Sin expediente'}</span>
                          </td>
                          <td data-label="Estado">
                            <span className={`admin-pill ${repMeta.cls}`}>{repMeta.label}</span>
                          </td>
                          <td data-label="Vencimiento">
                            <span className="admin-cell-main">{s.reprocannVence || 'Pendiente'}</span>
                          </td>
                          <td data-label="Acción">
                            <div className="medico-row-actions">
                              <Link to={`/medico/pacientes/${s.id}`} className="admin-btn admin-btn-amber admin-btn-sm">
                                Gestionar REPROCANN →
                              </Link>
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>

            <AdminPagination
              totalItems={alertasReprocann.length}
              pageSize={REPRO_PER_PAGE}
              currentPage={pagReproSegura}
              onPageChange={setPaginaRepro}
              itemLabel="trámites"
            />
          </>
        )}

        {/* TAB 4: FARMACOVIGILANCIA DEDICADA */}
        {vistaPrincipal === 'FARMACO' && (
          <div className="admin-list-stable-sm">
            {eventosEnAlcance.length === 0 ? (
              <div className="admin-empty-state">
                <span className="admin-empty-state-title">Sin eventos adversos registrados</span>
                <span className="admin-empty-state-desc">
                  Cuando un paciente o médico reporte efectos adversos aparecerán acá para su seguimiento.
                </span>
              </div>
            ) : (
              eventosEnAlcance.map((ev) => (
                <article key={ev.id} className="admin-row-card">
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                      <span className="admin-cell-main">
                        {ev.socioNombre} (#{ev.socioId}) • {ev.sintoma}
                      </span>
                      <span className={`admin-pill ${ev.estado === 'RESUELTO' ? 'admin-pill-green' : 'admin-pill-danger'}`}>
                        {ev.severidad} • {ev.estado}
                      </span>
                    </div>
                    <span className="admin-cell-sub">
                      {ev.fecha} • Lote {ev.loteCodigo || 'N/A'} • Conducta: {ev.conducta}
                    </span>
                  </div>
                  <div className="medico-row-actions">
                    {ev.estado !== 'RESUELTO' && (
                      <button
                        type="button"
                        className="admin-btn admin-btn-outline admin-btn-sm"
                        onClick={() => actualizarEstadoEventoAdverso(ev.id, 'RESUELTO')}
                      >
                        Resolver ✔
                      </button>
                    )}
                    <Link to={`/medico/pacientes/${ev.socioId}`} className="admin-btn admin-btn-primary admin-btn-sm">
                      Revisar Historia →
                    </Link>
                  </div>
                </article>
              ))
            )}
          </div>
        )}
      </section>

      {/* Modal V2-13: Vincular / Cargar Paciente */}
      <AdminDialog
        open={modalVincularOpen}
        onClose={() => setModalVincularOpen(false)}
        title="Vincular o Cargar Paciente"
      >
        <div className="admin-tabs" role="tablist" aria-label="Modo de incorporación de paciente" style={{ marginBottom: 14 }}>
          <button
            type="button"
            role="tab"
            aria-selected={modalModo === 'VINCULAR'}
            className="admin-tab-btn"
            onClick={() => setModalModo('VINCULAR')}
          >
            Vincular existente (DNI)
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={modalModo === 'NUEVO'}
            className="admin-tab-btn"
            onClick={() => setModalModo('NUEVO')}
          >
            Cargar paciente nuevo
          </button>
        </div>

        <form onSubmit={handleVincularSubmit} className="admin-form-grid">
          <div className="admin-field admin-field-full">
            <label htmlFor="vinc-dni" className="admin-label">
              DNI del paciente *
            </label>
            <input
              id="vinc-dni"
              type="text"
              className="admin-input"
              required
              placeholder="Ej: 36.890.412"
              value={vincularForm.dni}
              onChange={(e) => setVincularForm((p) => ({ ...p, dni: e.target.value }))}
            />
          </div>

          {modalModo === 'NUEVO' && (
            <>
              <div className="admin-field admin-field-full">
                <label htmlFor="vinc-nombre" className="admin-label">
                  Nombre y Apellido *
                </label>
                <input
                  id="vinc-nombre"
                  type="text"
                  className="admin-input"
                  required
                  placeholder="Ej: Camila Duarte"
                  value={vincularForm.nombre}
                  onChange={(e) => setVincularForm((p) => ({ ...p, nombre: e.target.value }))}
                />
              </div>
              <div className="admin-field">
                <label htmlFor="vinc-email" className="admin-label">Email</label>
                <input
                  id="vinc-email"
                  type="email"
                  className="admin-input"
                  placeholder="paciente@mail.com"
                  value={vincularForm.email}
                  onChange={(e) => setVincularForm((p) => ({ ...p, email: e.target.value }))}
                />
              </div>
              <div className="admin-field">
                <label htmlFor="vinc-tel" className="admin-label">Teléfono</label>
                <input
                  id="vinc-tel"
                  type="text"
                  className="admin-input"
                  placeholder="+54 9 11 ..."
                  value={vincularForm.telefono}
                  onChange={(e) => setVincularForm((p) => ({ ...p, telefono: e.target.value }))}
                />
              </div>
              <div className="admin-field">
                <label htmlFor="vinc-cie" className="admin-label">Diagnóstico (CIE-10)</label>
                <select
                  id="vinc-cie"
                  className="admin-select"
                  value={vincularForm.cie10Code}
                  onChange={(e) => setVincularForm((p) => ({ ...p, cie10Code: e.target.value }))}
                >
                  {cie10Catalog.map((c) => (
                    <option key={c.code} value={c.code}>{c.code} — {c.label}</option>
                  ))}
                </select>
              </div>
              <div className="admin-field">
                <label htmlFor="vinc-rep" className="admin-label">Estado REPROCANN</label>
                <select
                  id="vinc-rep"
                  className="admin-select"
                  value={vincularForm.reprocannEstado}
                  onChange={(e) => setVincularForm((p) => ({ ...p, reprocannEstado: e.target.value }))}
                >
                  <option value="EN_PROCESO">En trámite / Proceso</option>
                  <option value="SIN_CARGAR">Sin trámite iniciado</option>
                  <option value="APROBADO">Aprobado vigente</option>
                </select>
              </div>
            </>
          )}

          <div className="admin-dialog-actions">
            <button type="button" className="admin-btn admin-btn-outline" onClick={() => setModalVincularOpen(false)}>
              Cancelar
            </button>
            <button type="submit" className="admin-btn admin-btn-primary">
              {modalModo === 'VINCULAR' ? 'Vincular a Mis Pacientes →' : 'Crear Ficha Clínica →'}
            </button>
          </div>
        </form>
      </AdminDialog>

      {/* Modal Nuevo Turno con fecha y hora reales */}
      <AdminDialog open={modalTurnoOpen} onClose={() => setModalTurnoOpen(false)} title="Agendar Turno Médico">
        <form onSubmit={handleTurnoSubmit} className="admin-form-grid">
          <div className="admin-field admin-field-full">
            <label htmlFor="trn-socio" className="admin-label">Paciente *</label>
            <select
              id="trn-socio"
              className="admin-select"
              required
              value={turnoForm.socioId}
              onChange={(e) => setTurnoForm((p) => ({ ...p, socioId: e.target.value }))}
            >
              {pacientesEnAlcance.length === 0 ? (
                <option value="">Sin pacientes asignados</option>
              ) : (
                pacientesEnAlcance.map((s) => (
                  <option key={s.id} value={s.id}>{s.nombre} (#{s.id} • DNI {s.dni})</option>
                ))
              )}
            </select>
          </div>
          <div className="admin-field">
            <label htmlFor="trn-fecha" className="admin-label">Fecha *</label>
            <input
              id="trn-fecha"
              type="date"
              className="admin-input"
              required
              value={turnoForm.fechaIso}
              onChange={(e) => setTurnoForm((p) => ({ ...p, fechaIso: e.target.value }))}
            />
          </div>
          <div className="admin-field">
            <label htmlFor="trn-hora" className="admin-label">Horario *</label>
            <input
              id="trn-hora"
              type="time"
              className="admin-input"
              required
              value={turnoForm.horaInicio}
              onChange={(e) => setTurnoForm((p) => ({ ...p, horaInicio: e.target.value }))}
            />
          </div>
          <div className="admin-field">
            <label htmlFor="trn-mod" className="admin-label">Modalidad</label>
            <select
              id="trn-mod"
              className="admin-select"
              value={turnoForm.modalidad}
              onChange={(e) => setTurnoForm((p) => ({ ...p, modalidad: e.target.value }))}
            >
              <option value="VIRTUAL">Teleconsulta Virtual</option>
              <option value="PRESENCIAL">Presencial en Sede</option>
            </select>
          </div>
          <div className="admin-field">
            <label htmlFor="trn-motivo" className="admin-label">Motivo de consulta</label>
            <input
              id="trn-motivo"
              type="text"
              className="admin-input"
              value={turnoForm.motivo}
              onChange={(e) => setTurnoForm((p) => ({ ...p, motivo: e.target.value }))}
            />
          </div>
          <div className="admin-dialog-actions">
            <button type="button" className="admin-btn admin-btn-outline" onClick={() => setModalTurnoOpen(false)}>Cancelar</button>
            <button type="submit" className="admin-btn admin-btn-primary">Agendar Turno</button>
          </div>
        </form>
      </AdminDialog>
    </AdminShell>
  );
}
