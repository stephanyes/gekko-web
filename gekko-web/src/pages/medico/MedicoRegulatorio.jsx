import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import AdminShell from '../../components/AdminShell';
import AdminDialog from '../../components/AdminDialog';
import AdminPagination from '../../components/AdminPagination';
import { GlossaryHint } from '../../components/AdminGlossary';
import { useAdmin } from '../../data/adminContext';
import { MEDICO_RES_1780_TEMPLATES } from '../../data/res1780Templates';

const MEDICOS_PER_PAGE = 5;

const PROTOCOLOS_CONTINGENCIA = [
  {
    titulo: 'Ansiedad aguda / Taquicardia inducida por THC',
    conducta: 'Suspender vía inhalada, hidratación, ambiente calmo, evaluar CBD sublingual (25–50 mg) y control de frecuencia cardíaca.',
  },
  {
    titulo: 'Somnolencia residual o hipotensión ortostática',
    conducta: 'Adelantar toma nocturna 60–90 min antes de dormir o reducir dosis en un 25%. Evitar conducción de vehículos.',
  },
  {
    titulo: 'Sospecha de interacción farmacológica (CYP450)',
    conducta: 'Revisar medicación concomitante (anticoagulantes, antiepilépticos, ISRS) y escalar a consulta clínica presencial.',
  },
];

export default function MedicoRegulatorio() {
  const {
    socios,
    medicosDirectory,
    hcePorSocio,
    eventosAdversos,
    reporteMinSaludApi,
    exportarInformeSemestralMinSalud,
    agregarMedicoColaborador,
    asignarMedicoSocio,
    actualizarEstadoEventoAdverso,
  } = useAdmin();

  const [tabReg, setTabReg] = useState('INFORME');
  const [paginaMedicos, setPaginaMedicos] = useState(1);
  const [modalMedicoOpen, setModalMedicoOpen] = useState(false);
  const [nuevoMed, setNuevoMed] = useState({
    nombreCorto: '',
    email: '',
    matriculaNacional: '',
    matriculaProvincial: '',
    especialidad: 'Medicina Clínica & Cannabis Medicinal',
  });

  const [asignarSocioId, setAsignarSocioId] = useState(socios[0]?.id || 'GK-0142');
  const [asignarMedicoNombre, setAsignarMedicoNombre] = useState(medicosDirectory[0]?.nombre || '');

  const stats = useMemo(() => {
    if (reporteMinSaludApi) {
      const topCie = (reporteMinSaludApi.distribucionCie10 || [])
        .map((c) => [`${c.code} • ${c.label}`, c.count])
        .sort((a, b) => b[1] - a[1]);
      const ratioCount = reporteMinSaludApi.ratiosDistribucion || {
        ALTO_CBD: 0,
        BALANCEADO_1_1: 0,
        ALTO_THC: 0,
      };
      const evMap = reporteMinSaludApi.eventosAdversosPorSeveridad || {};
      const totalEventos =
        Number(evMap.LEVE || 0) +
        Number(evMap.MODERADA || 0) +
        Number(evMap.GRAVE || 0);
      return {
        totalHce: reporteMinSaludApi.totalPacientesConHce ?? 0,
        topCie,
        ratioCount,
        evaDolorProm:
          reporteMinSaludApi.promediosEva?.dolor != null
            ? Number(reporteMinSaludApi.promediosEva.dolor).toFixed(1)
            : '—',
        totalEventos,
        eventosAbiertos: totalEventos,
      };
    }

    const entries = Object.values(hcePorSocio);
    const cieCount = {};
    const ratioCount = { ALTO_CBD: 0, BALANCEADO_1_1: 0, ALTO_THC: 0 };
    let dolorSum = 0;
    let dolorN = 0;

    entries.forEach((h) => {
      if (h.cie10Code) {
        const key = `${h.cie10Code} • ${h.cie10Label}`;
        cieCount[key] = (cieCount[key] || 0) + 1;
      }
      const ratio = h.planTerapeutico?.ratioTarget;
      if (ratio && ratio in ratioCount) {
        ratioCount[ratio] += 1;
      }
      if (h.evaHistorial?.length > 0) {
        const last = h.evaHistorial[h.evaHistorial.length - 1];
        dolorSum += Number(last.dolor || 0);
        dolorN += 1;
      }
    });

    const topCie = Object.entries(cieCount).sort((a, b) => b[1] - a[1]);
    return {
      totalHce: entries.length,
      topCie,
      ratioCount,
      evaDolorProm: dolorN > 0 ? (dolorSum / dolorN).toFixed(1) : '—',
      totalEventos: eventosAdversos.length,
      eventosAbiertos: eventosAdversos.filter((e) => e.estado !== 'RESUELTO').length,
    };
  }, [reporteMinSaludApi, hcePorSocio, eventosAdversos]);

  const totalPages = Math.max(1, Math.ceil(medicosDirectory.length / MEDICOS_PER_PAGE));
  const pagSegura = Math.min(paginaMedicos, totalPages);
  const medicosPaginados = medicosDirectory.slice(
    (pagSegura - 1) * MEDICOS_PER_PAGE,
    pagSegura * MEDICOS_PER_PAGE
  );

  const handleAgregarMedico = (e) => {
    e.preventDefault();
    agregarMedicoColaborador(nuevoMed);
    setNuevoMed({
      nombreCorto: '',
      email: '',
      matriculaNacional: '',
      matriculaProvincial: '',
      especialidad: 'Medicina Clínica & Cannabis Medicinal',
    });
    setModalMedicoOpen(false);
  };

  return (
    <AdminShell>
      <section className="admin-banner">
        <div className="admin-banner-info">
          <Link to="/medico" className="admin-breadcrumb">
            ← Volver al Panel Médico
          </Link>
          <div className="admin-title-row">
            <h1 className="admin-title">Dirección Médica — Regulatorio</h1>
            <span className="admin-pill admin-pill-warn">Exclusivo Directora Médica</span>
          </div>
          <p className="admin-subtitle">
            Informe semestral anonimizado para Ministerio de Salud, equipo prescriptor con 2FA, farmacovigilancia global y protocolos.
          </p>
        </div>

        <div className="admin-banner-actions">
          <button
            type="button"
            className="admin-btn admin-btn-primary"
            onClick={exportarInformeSemestralMinSalud}
          >
            Exportar Informe Semestral (CSV)
          </button>
        </div>
      </section>

      {/* 4 tarjetas KPI mapeadas 1-a-1 con cada pestaña */}
      <section className="medico-stat-strip" aria-label="Indicadores regulatorios">
        <div className={`medico-stat-card is-featured ${tabReg === 'INFORME' ? 'is-active-kpi' : ''}`}>
          <button
            type="button"
            className="medico-stat-trigger"
            aria-pressed={tabReg === 'INFORME'}
            aria-label="Ver informe Ministerio de Salud y ratios"
            onClick={() => setTabReg('INFORME')}
          />
          <div className="medico-stat-top">
            <span className="medico-stat-lbl">
              Historias Clínicas
              <GlossaryHint termKey="HCE" />
            </span>
            <span className="admin-pill admin-pill-blue">Dolor prom: {stats.evaDolorProm}/10</span>
          </div>
          <span className="medico-stat-val">{stats.totalHce}</span>
        </div>

        <div className={`medico-stat-card ${tabReg === 'FARMACO' ? 'is-active-kpi' : ''}`}>
          <button
            type="button"
            className="medico-stat-trigger"
            aria-pressed={tabReg === 'FARMACO'}
            aria-label="Ver farmacovigilancia global"
            onClick={() => setTabReg('FARMACO')}
          />
          <div className="medico-stat-top">
            <span className="medico-stat-lbl">
              Farmacovigilancia ONG
              <GlossaryHint termKey="FARMACOVIGILANCIA" />
            </span>
            <span className={`admin-pill ${stats.eventosAbiertos > 0 ? 'admin-pill-danger' : 'admin-pill-green'}`}>
              {stats.eventosAbiertos} abiertos
            </span>
          </div>
          <span className="medico-stat-val">{stats.totalEventos}</span>
        </div>

        <div className={`medico-stat-card ${tabReg === 'EQUIPO' ? 'is-active-kpi' : ''}`}>
          <button
            type="button"
            className="medico-stat-trigger"
            aria-pressed={tabReg === 'EQUIPO'}
            aria-label="Ver equipo médico prescriptor"
            onClick={() => setTabReg('EQUIPO')}
          />
          <div className="medico-stat-top">
            <span className="medico-stat-lbl">Equipo Prescriptor</span>
            <span className="admin-pill admin-pill-cream">2FA Activo</span>
          </div>
          <span className="medico-stat-val">{medicosDirectory.length}</span>
        </div>

        <div className={`medico-stat-card ${tabReg === 'PROTOCOLOS' ? 'is-active-kpi' : ''}`}>
          <button
            type="button"
            className="medico-stat-trigger"
            aria-pressed={tabReg === 'PROTOCOLOS'}
            aria-label="Ver protocolos de contingencia"
            onClick={() => setTabReg('PROTOCOLOS')}
          />
          <div className="medico-stat-top">
            <span className="medico-stat-lbl">Protocolos Clínicos</span>
            <span className="admin-pill admin-pill-green">Vigentes</span>
          </div>
          <span className="medico-stat-val">{PROTOCOLOS_CONTINGENCIA.length}</span>
        </div>
      </section>

      <section className="admin-card" aria-label="Gestión regulatoria y equipo médico">
        <div className="admin-card-head">
          <div className="admin-tabs" role="tablist" aria-label="Secciones de dirección médica">
            <button
              type="button"
              role="tab"
              aria-selected={tabReg === 'INFORME'}
              className="admin-tab-btn"
              onClick={() => setTabReg('INFORME')}
            >
              Informe MinSalud &amp; Ratios
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={tabReg === 'FARMACO'}
              className="admin-tab-btn"
              onClick={() => setTabReg('FARMACO')}
            >
              Farmacovigilancia ({eventosAdversos.length})
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={tabReg === 'EQUIPO'}
              className="admin-tab-btn"
              onClick={() => setTabReg('EQUIPO')}
            >
              Equipo Médico ({medicosDirectory.length})
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={tabReg === 'PROTOCOLOS'}
              className="admin-tab-btn"
              onClick={() => setTabReg('PROTOCOLOS')}
            >
              Protocolos ({PROTOCOLOS_CONTINGENCIA.length})
            </button>
          </div>

          {tabReg === 'EQUIPO' && (
            <button
              type="button"
              className="admin-btn admin-btn-primary admin-btn-sm"
              onClick={() => setModalMedicoOpen(true)}
            >
              + Alta Médico Prescriptor
            </button>
          )}
        </div>

        {tabReg === 'INFORME' && (
          <div className="admin-grid-2">
            <div className="admin-info-box" style={{ gap: 12, backgroundColor: '#FFFFFF' }}>
              <div className="admin-card-head">
                <h2 className="admin-card-title" style={{ fontSize: '1rem' }}>
                  Distribución Anonimizada (CIE-10)
                  <GlossaryHint termKey="CIE10" />
                </h2>
                <span className="admin-pill admin-pill-blue">
                  Escala Dolor prom: {stats.evaDolorProm}/10
                  <GlossaryHint termKey="EVA" />
                </span>
              </div>
              <div className="admin-fin-breakdown-list">
                {stats.topCie.map(([label, count]) => {
                  const pct = Math.round((count / Math.max(1, stats.totalHce)) * 100);
                  return (
                    <div key={label} className="admin-fin-breakdown-item">
                      <div className="admin-fin-breakdown-head">
                        <span>{label}</span>
                        <span>{count} pac. ({pct}%)</span>
                      </div>
                      <div className="admin-fin-breakdown-track">
                        <div className="admin-fin-breakdown-fill" style={{ width: `${pct}%` }} />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="admin-info-box" style={{ gap: 12, backgroundColor: '#FFFFFF' }}>
              <div className="admin-card-head">
                <h2 className="admin-card-title" style={{ fontSize: '1rem' }}>
                  Demanda Orientativa de Ratios (Para Cultivo)
                </h2>
                <span className="admin-pill admin-pill-cream">Sin datos filiatorios</span>
              </div>
              {[
                { label: 'Alto CBD', count: stats.ratioCount.ALTO_CBD, cls: 'is-green' },
                { label: 'Balanceado 1:1', count: stats.ratioCount.BALANCEADO_1_1, cls: '' },
                { label: 'Alto THC', count: stats.ratioCount.ALTO_THC, cls: 'is-amber' },
              ].map((r) => {
                const pct = Math.round((r.count / Math.max(1, stats.totalHce)) * 100);
                return (
                  <div key={r.label} className="admin-fin-breakdown-item">
                    <div className="admin-fin-breakdown-head">
                      <span>{r.label}</span>
                      <span>{r.count} pacientes ({pct}%)</span>
                    </div>
                    <div className="admin-fin-breakdown-track">
                      <div className={`admin-fin-breakdown-fill ${r.cls}`} style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {tabReg === 'INFORME' && (
          <div className="admin-res1780-medico-box">
            <div className="admin-card-head" style={{ marginBottom: 12 }}>
              <div>
                <p className="admin-eyebrow">Resolución Ministerial 1780/2025</p>
                <h2 className="admin-card-title" style={{ fontSize: '1rem' }}>
                  Modelos Oficiales de Dirección Médica y Pacientes
                </h2>
              </div>
              <span className="admin-pill admin-pill-blue">PDF Oficiales</span>
            </div>
            <div className="admin-res1780-templates">
              {MEDICO_RES_1780_TEMPLATES.map((tpl) => (
                <div key={tpl.id} className="admin-res1780-tpl-card">
                  <div className="admin-res1780-tpl-info">
                    <span className="admin-cell-main" style={{ fontSize: '0.84rem' }}>
                      {tpl.nombre}
                    </span>
                    <span className="admin-cell-sub">{tpl.nota}</span>
                  </div>
                  <div className="admin-res1780-tpl-actions">
                    <a
                      href={tpl.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="admin-btn admin-btn-outline admin-btn-sm"
                    >
                      Ver PDF ↗
                    </a>
                    <a
                      href={tpl.href}
                      download={tpl.archivo}
                      className="admin-btn admin-btn-primary admin-btn-sm"
                    >
                      Descargar
                    </a>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {tabReg === 'FARMACO' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {eventosAdversos.length === 0 ? (
              <div className="admin-empty-state">
                <span className="admin-empty-state-title">Sin eventos adversos en la ONG</span>
              </div>
            ) : (
              eventosAdversos.map((ev) => (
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
                      {ev.fecha} • Médico: {ev.medicoNombre} • Lote {ev.loteCodigo || 'N/A'} • {ev.conducta}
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
                      Ver Historia →
                    </Link>
                  </div>
                </article>
              ))
            )}
          </div>
        )}

        {tabReg === 'EQUIPO' && (
          <>
            <div className="admin-controls-bar">
              <div className="medico-row-actions" style={{ justifyContent: 'flex-start', flexWrap: 'wrap' }}>
                <select
                  aria-label="Seleccionar paciente a asignar"
                  className="admin-select"
                  style={{ width: 'auto', minWidth: 200 }}
                  value={asignarSocioId}
                  onChange={(e) => setAsignarSocioId(e.target.value)}
                >
                  {socios.map((s) => (
                    <option key={s.id} value={s.id}>{s.nombre} (#{s.id})</option>
                  ))}
                </select>
                <select
                  aria-label="Seleccionar profesional"
                  className="admin-select"
                  style={{ width: 'auto', minWidth: 220 }}
                  value={asignarMedicoNombre}
                  onChange={(e) => setAsignarMedicoNombre(e.target.value)}
                >
                  {medicosDirectory.map((m) => (
                    <option key={m.id} value={m.nombre}>{m.nombre}</option>
                  ))}
                </select>
                <button
                  type="button"
                  className="admin-btn admin-btn-dark admin-btn-sm"
                  onClick={() => asignarMedicoSocio(asignarSocioId, asignarMedicoNombre)}
                >
                  Asignar Paciente
                </button>
              </div>
            </div>

            <div
              tabIndex={0}
              role="region"
              aria-labelledby="med-dir-caption"
              className="admin-table-wrapper admin-table-stable-sm"
            >
              <table className="admin-table">
                <caption id="med-dir-caption">Profesionales habilitados en el Portal Médico</caption>
                <thead>
                  <tr>
                    <th>Profesional</th>
                    <th>Matrículas (MN / MP)</th>
                    <th>Rol Clínico</th>
                    <th>Seguridad 2FA</th>
                  </tr>
                </thead>
                <tbody>
                  {medicosPaginados.map((m) => (
                    <tr key={m.id}>
                      <th scope="row">
                        <span className="admin-cell-main">{m.nombreCorto}</span>
                        <span className="admin-cell-sub">{m.email} • {m.especialidad}</span>
                      </th>
                      <td data-label="Matrículas">
                        <span className="admin-cell-main">{m.matriculaNacional}</span>
                        <span className="admin-cell-sub">{m.matriculaProvincial}</span>
                      </td>
                      <td data-label="Rol">
                        <span className={`admin-pill ${m.role === 'DIRECTOR_MEDICO' ? 'admin-pill-warn' : 'admin-pill-blue'}`}>
                          {m.role === 'DIRECTOR_MEDICO' ? 'Directora Médica' : 'Médico Prescriptor'}
                        </span>
                      </td>
                      <td data-label="2FA">
                        <span className="admin-pill admin-pill-green">✔ TOTP Obligatorio</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <AdminPagination
              totalItems={medicosDirectory.length}
              pageSize={MEDICOS_PER_PAGE}
              currentPage={pagSegura}
              onPageChange={setPaginaMedicos}
              itemLabel="profesionales"
            />
          </>
        )}

        {tabReg === 'PROTOCOLOS' && (
          <div className="admin-grid-3">
            {PROTOCOLOS_CONTINGENCIA.map((p) => (
              <article key={p.titulo} className="admin-info-box" style={{ gap: 8, backgroundColor: '#FFFFFF' }}>
                <span className="admin-pill admin-pill-green" style={{ alignSelf: 'flex-start' }}>Vigente</span>
                <span className="admin-cell-main">{p.titulo}</span>
                <span className="admin-cell-sub" style={{ color: 'var(--ink)', lineHeight: 1.5 }}>
                  {p.conducta}
                </span>
              </article>
            ))}
          </div>
        )}
      </section>

      <AdminDialog open={modalMedicoOpen} onClose={() => setModalMedicoOpen(false)} title="Alta de Médico Prescriptor">
        <form onSubmit={handleAgregarMedico} className="admin-form-grid">
          <div className="admin-field admin-field-full">
            <label htmlFor="new-med-name" className="admin-label">Nombre y Título *</label>
            <input
              id="new-med-name"
              type="text"
              className="admin-input"
              required
              placeholder="Ej: Dr. Martín Quiroga"
              value={nuevoMed.nombreCorto}
              onChange={(e) => setNuevoMed((p) => ({ ...p, nombreCorto: e.target.value }))}
            />
          </div>
          <div className="admin-field">
            <label htmlFor="new-med-mn" className="admin-label">Matrícula Nacional *</label>
            <input
              id="new-med-mn"
              type="text"
              className="admin-input"
              required
              placeholder="MN 164.220"
              value={nuevoMed.matriculaNacional}
              onChange={(e) => setNuevoMed((p) => ({ ...p, matriculaNacional: e.target.value }))}
            />
          </div>
          <div className="admin-field">
            <label htmlFor="new-med-mp" className="admin-label">Matrícula Provincial</label>
            <input
              id="new-med-mp"
              type="text"
              className="admin-input"
              placeholder="MP 72.104"
              value={nuevoMed.matriculaProvincial}
              onChange={(e) => setNuevoMed((p) => ({ ...p, matriculaProvincial: e.target.value }))}
            />
          </div>
          <div className="admin-field admin-field-full">
            <label htmlFor="new-med-mail" className="admin-label">Correo Institucional *</label>
            <input
              id="new-med-mail"
              type="email"
              className="admin-input"
              required
              placeholder="martin.quiroga@gekkoclub.org"
              value={nuevoMed.email}
              onChange={(e) => setNuevoMed((p) => ({ ...p, email: e.target.value }))}
            />
          </div>
          <div className="admin-dialog-actions">
            <button type="button" className="admin-btn admin-btn-outline" onClick={() => setModalMedicoOpen(false)}>Cancelar</button>
            <button type="submit" className="admin-btn admin-btn-primary">Habilitar Profesional</button>
          </div>
        </form>
      </AdminDialog>
    </AdminShell>
  );
}
