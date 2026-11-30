import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import PortalShell from '../../components/PortalShell';
import AdminDialog from '../../components/AdminDialog';
import AdminPagination from '../../components/AdminPagination';
import { useAdmin } from '../../data/adminContext';

const CONSULTAS_PER_PAGE = 3;

const RATIO_LABELS = {
  ALTO_CBD: 'Alto CBD',
  BALANCEADO_1_1: 'Balanceado 1:1',
  ALTO_THC: 'Alto THC',
};

const VIA_LABELS = {
  SUBLINGUAL: 'Sublingual (Gotas)',
  VAPORIZADO: 'Vaporización',
  MIXTO: 'Mixto (Gotas + Vaporización)',
  TOPICO: 'Tópico',
};

export default function PortalHistoriaClinica() {
  const {
    socioActual,
    hcePorSocio,
    eventosAdversos,
    lotes,
    simularCuentaNueva,
    exportarHcePaciente,
    solicitarBajaPrivacidad,
    registrarEventoAdverso,
    notify,
  } = useAdmin();

  const [paginaConsultas, setPaginaConsultas] = useState(1);
  const [bajaModalOpen, setBajaModalOpen] = useState(false);
  const [motivoBaja, setMotivoBaja] = useState('');
  const [fvModalOpen, setFvModalOpen] = useState(false);
  const [fvForm, setFvForm] = useState({
    loteCodigo: lotes[0]?.codigo || '',
    sintoma: '',
    severidad: 'LEVE',
    conducta: '',
  });

  const hce = simularCuentaNueva
    ? { documentosClinicos: [], evoluciones: [], planTerapeutico: null }
    : hcePorSocio[socioActual.id] || {
        documentosClinicos: [],
        evoluciones: [],
        planTerapeutico: null,
      };

  const misDocumentosClinicos = hce.documentosClinicos || [];
  const misConsultas = hce.evoluciones || [];
  const totalPagConsultas = Math.max(1, Math.ceil(misConsultas.length / CONSULTAS_PER_PAGE));
  const pagConsultasSegura = Math.min(paginaConsultas, totalPagConsultas);
  const consultasPaginadas = misConsultas.slice(
    (pagConsultasSegura - 1) * CONSULTAS_PER_PAGE,
    pagConsultasSegura * CONSULTAS_PER_PAGE
  );

  const misEventos = useMemo(
    () => (simularCuentaNueva ? [] : eventosAdversos.filter((e) => e.socioId === socioActual.id)),
    [eventosAdversos, socioActual.id, simularCuentaNueva]
  );

  const reprocannVigente =
    !simularCuentaNueva &&
    socioActual.reprocannEstado === 'APROBADO' &&
    Number(socioActual.reprocannDiasRestantes || 0) > 0;

  const handleReportarFv = (e) => {
    e.preventDefault();
    registrarEventoAdverso(socioActual.id, {
      ...fvForm,
      conducta: fvForm.conducta || 'Reportado por socio desde Portal Paciente para evaluación médica.',
      reportadoOrigen: 'PORTAL_SOCIO',
    });
    setFvForm((prev) => ({ ...prev, sintoma: '', conducta: '' }));
    setFvModalOpen(false);
  };

  const handleConfirmarBaja = (e) => {
    e.preventDefault();
    solicitarBajaPrivacidad(socioActual.id, motivoBaja);
    setMotivoBaja('');
    setBajaModalOpen(false);
  };

  return (
    <PortalShell>
      <section className="admin-banner">
        <div className="admin-banner-info">
          <Link to="/portal/resumen" className="admin-breadcrumb">
            ← Volver a Mi Cuenta
          </Link>
          <span className="portal-eyebrow">HISTORIA CLÍNICA &amp; PRIVACIDAD</span>
          <h1 className="admin-title">Mis informes médicos</h1>
          <p className="admin-subtitle">
            Resumen de tus consultas firmadas, orientación terapéutica vigente, informes PDF y control de tus datos (Ley 25.326 y Ley 26.529).
          </p>
        </div>

        <div className="admin-banner-actions">
          <button
            type="button"
            className="admin-btn admin-btn-outline"
            onClick={() => setFvModalOpen(true)}
          >
            Reportar efecto adverso
          </button>
          <button
            type="button"
            className="admin-btn portal-btn-forest"
            onClick={() => exportarHcePaciente(socioActual.id, 'JSON')}
          >
            Exportar mi legajo completo
          </button>
        </div>
      </section>

      <div className="admin-grid-2">
        {/* Columna Izquierda: Profesional + Orientación + Consultas + Documentos */}
        <div className="portal-col-stack">
          <section className="admin-card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 10, flexWrap: 'wrap' }}>
              <div>
                <span className="admin-info-lbl">Profesional asignado/a</span>
                <h2 className="admin-card-title" style={{ marginTop: 4 }}>
                  {socioActual.medico || 'Asignación médica en curso'}
                </h2>
                <p className="admin-cell-sub" style={{ marginTop: 4 }}>
                  Próximo control: {socioActual.proximoControl || 'A coordinar'}
                </p>
              </div>
              <span className={`admin-pill ${reprocannVigente ? 'admin-pill-green' : 'admin-pill-warn'}`}>
                {reprocannVigente
                  ? 'REPROCANN VIGENTE'
                  : socioActual.reprocannEstado === 'SIN_CARGAR'
                    ? 'REPROCANN: Sin cargar'
                    : socioActual.reprocannEstado === 'VENCIDO'
                      ? 'REPROCANN: Vencido'
                      : 'REPROCANN: En proceso'}
              </span>
            </div>

            <div className="admin-info-box">
              <span className="admin-info-lbl">Orientación Terapéutica Vigente (No bloqueante)</span>
              <span className="admin-info-val">
                {hce.planTerapeutico
                  ? `${RATIO_LABELS[hce.planTerapeutico.ratioTarget] || hce.planTerapeutico.ratioTarget} • ${VIA_LABELS[hce.planTerapeutico.via] || hce.planTerapeutico.via}`
                  : 'Pendiente de primera entrevista médica'}
              </span>
              <span className="admin-info-sub">
                {hce.planTerapeutico?.posologia || 'Tu profesional registrará aquí la orientación sugerida tras tu consulta.'}
              </span>
              {Array.isArray(hce.planTerapeutico?.lotesSugeridos) &&
                hce.planTerapeutico.lotesSugeridos.length > 0 && (
                  <div className="medico-chem-strip" style={{ marginTop: 6 }}>
                    {hce.planTerapeutico.lotesSugeridos.map((l) => (
                      <span key={l.codigo} className="admin-pill admin-pill-blue">
                        Ref: {l.genetica} ({l.codigo})
                      </span>
                    ))}
                  </div>
                )}
            </div>
          </section>

          <section className="admin-card" aria-labelledby="consultas-socio-title">
            <div className="admin-card-head">
              <div>
                <h2 id="consultas-socio-title" className="admin-card-title">
                  Historial de consultas ({misConsultas.length})
                </h2>
                <p className="admin-cell-sub">
                  Resumen cronológico de evoluciones firmadas por el equipo médico (Ley 26.529).
                </p>
              </div>
            </div>

            {consultasPaginadas.length === 0 ? (
              <div className="admin-empty-state">
                <span className="admin-empty-state-title">Todavía no tenés consultas registradas</span>
                <span className="admin-empty-state-desc">
                  Luego de tu primera entrevista clínica vas a ver aquí cada evolución firmada y tu seguimiento de síntomas.
                </span>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {consultasPaginadas.map((ev) => (
                  <article key={ev.id} className="admin-info-box" style={{ gap: 6 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                      <span className="admin-cell-main">
                        {ev.fecha} • {ev.resumen}
                      </span>
                      {ev.isAddendum && (
                        <span className="admin-pill admin-pill-blue">Nota aclaratoria</span>
                      )}
                    </div>
                    <p className="admin-cell-sub" style={{ color: 'var(--p2-ink)', lineHeight: 1.5 }}>
                      {ev.detalle}
                    </p>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                      <span className="admin-cell-sub">{ev.firmante}</span>
                      {ev.evaDolor !== undefined && (
                        <div style={{ display: 'inline-flex', gap: 6, flexWrap: 'wrap' }}>
                          <span className="admin-pill admin-pill-warn">Dolor {ev.evaDolor}/10</span>
                          {ev.evaSueno !== undefined && (
                            <span className="admin-pill admin-pill-green">Sueño {ev.evaSueno}/10</span>
                          )}
                          {ev.evaAnsiedad !== undefined && (
                            <span className="admin-pill admin-pill-blue">Ansiedad {ev.evaAnsiedad}/10</span>
                          )}
                        </div>
                      )}
                    </div>
                  </article>
                ))}
              </div>
            )}

            <AdminPagination
              totalItems={misConsultas.length}
              pageSize={CONSULTAS_PER_PAGE}
              currentPage={pagConsultasSegura}
              onPageChange={setPaginaConsultas}
              itemLabel="consultas"
            />
          </section>

          <section className="admin-card" aria-labelledby="docs-clinicos-title">
            <div className="admin-card-head">
              <h2 id="docs-clinicos-title" className="admin-card-title">
                Documentos firmados ({misDocumentosClinicos.length})
              </h2>
            </div>

            {misDocumentosClinicos.length === 0 ? (
              <div className="admin-empty-state">
                <span className="admin-empty-state-title">Sin informes clínicos adjuntos todavía</span>
                <span className="admin-empty-state-desc">
                  Cuando tu profesional emita un informe o consentimiento informado firmado aparecerá aquí para descarga.
                </span>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                {misDocumentosClinicos.map((doc) => (
                  <article key={doc.id} className="portal-doc-card">
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                      <span className="admin-pill admin-pill-green">
                        {doc.tipo === 'CONSENTIMIENTO_BILATERAL' ? 'VIGENTE' : 'FIRMADO'}
                      </span>
                      <span className="admin-cell-sub">{doc.fecha}</span>
                    </div>
                    <div>
                      <span className="admin-cell-main">{doc.titulo}</span>
                      <span className="admin-cell-sub">
                        {doc.firmante} • SHA-256: {(doc.sha256 || '').slice(0, 12)}...
                      </span>
                    </div>
                    <button
                      type="button"
                      className="admin-btn admin-btn-outline admin-btn-sm"
                      onClick={() => notify(`Descargando ${doc.archivo} (integridad SHA-256 verificada)...`)}
                    >
                      Descargar PDF firmado
                    </button>
                  </article>
                ))}
              </div>
            )}
          </section>
        </div>

        {/* Columna Derecha: Farmacovigilancia + Privacidad Ley 25.326 */}
        <div className="portal-col-stack">
          <section className="admin-card" aria-labelledby="fv-socio-title">
            <div className="admin-card-head">
              <div>
                <h2 id="fv-socio-title" className="admin-card-title">
                  Farmacovigilancia ({misEventos.length})
                </h2>
                <p className="admin-cell-sub">
                  Si notás mareos, somnolencia, taquicardia o ansiedad, reportalo directo al equipo médico.
                </p>
              </div>
              <button
                type="button"
                className="admin-btn admin-btn-outline admin-btn-sm"
                onClick={() => setFvModalOpen(true)}
              >
                + Reportar
              </button>
            </div>

            {misEventos.length === 0 ? (
              <div className="admin-info-box">
                <span className="admin-cell-main">Sin incidentes reportados</span>
                <span className="admin-cell-sub">
                  Tus reportes se envían con alerta prioritaria a tu profesional asignado/a.
                </span>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {misEventos.map((ev) => (
                  <article key={ev.id} className="admin-row-card">
                    <div>
                      <span className="admin-cell-main">
                        {ev.sintoma} ({ev.severidad})
                      </span>
                      <span className="admin-cell-sub">
                        {ev.fecha} • Lote {ev.loteCodigo || 'N/A'} • {ev.conducta}
                      </span>
                    </div>
                    <span className={`admin-pill ${ev.estado === 'RESUELTO' ? 'admin-pill-green' : 'admin-pill-warn'}`}>
                      {ev.estado}
                    </span>
                  </article>
                ))}
              </div>
            )}
          </section>

          <section className="admin-card" aria-labelledby="privacidad-title">
            <span className="admin-pill admin-pill-blue" style={{ alignSelf: 'flex-start' }}>
              LEY 25.326 • TUS DATOS
            </span>
            <h2 id="privacidad-title" className="admin-card-title" style={{ textAlign: 'start' }}>
              Exportación y control de historia clínica
            </h2>
            <p className="admin-cell-sub" style={{ lineHeight: 1.55 }}>
              Como titular de tus datos (Ley 26.529), podés descargar una copia completa de tu historia clínica en cualquier momento o solicitar la baja de tus datos comerciales. Los registros clínicos y consentimientos se conservan bloqueados por el plazo mínimo legal de 10 años.
            </p>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <button
                type="button"
                className="admin-btn portal-btn-danger-outline"
                onClick={() => setBajaModalOpen(true)}
              >
                Solicitar eliminación / baja
              </button>
              <button
                type="button"
                className="admin-btn portal-btn-forest"
                onClick={() => exportarHcePaciente(socioActual.id, 'JSON')}
              >
                Exportar mi legajo completo (PDF/JSON)
              </button>
            </div>
          </section>
        </div>
      </div>

      {/* Modal Reportar Efecto Adverso */}
      <AdminDialog open={fvModalOpen} onClose={() => setFvModalOpen(false)} title="Reportar Efecto Adverso">
        <form onSubmit={handleReportarFv} className="admin-form-grid">
          <div className="admin-field">
            <label htmlFor="portal-fv-sev" className="admin-label">Intensidad *</label>
            <select
              id="portal-fv-sev"
              className="admin-select"
              value={fvForm.severidad}
              onChange={(e) => setFvForm((p) => ({ ...p, severidad: e.target.value }))}
            >
              <option value="LEVE">Leve</option>
              <option value="MODERADA">Moderada</option>
              <option value="GRAVE">Grave</option>
            </select>
          </div>
          <div className="admin-field">
            <label htmlFor="portal-fv-lote" className="admin-label">Lote utilizado (opcional)</label>
            <select
              id="portal-fv-lote"
              className="admin-select"
              value={fvForm.loteCodigo}
              onChange={(e) => setFvForm((p) => ({ ...p, loteCodigo: e.target.value }))}
            >
              {lotes.map((l) => (
                <option key={l.codigo} value={l.codigo}>
                  {l.codigo} — {l.genetica}
                </option>
              ))}
            </select>
          </div>
          <div className="admin-field admin-field-full">
            <label htmlFor="portal-fv-sint" className="admin-label">Síntoma percibido *</label>
            <input
              id="portal-fv-sint"
              type="text"
              className="admin-input"
              required
              placeholder="Ej: Somnolencia residual, mareos, ansiedad..."
              value={fvForm.sintoma}
              onChange={(e) => setFvForm((p) => ({ ...p, sintoma: e.target.value }))}
            />
          </div>
          <div className="admin-field admin-field-full">
            <label htmlFor="portal-fv-det" className="admin-label">Comentarios para tu médico (opcional)</label>
            <textarea
              id="portal-fv-det"
              className="admin-textarea"
              placeholder="Horario de toma, dosis aproximada o vía utilizada..."
              value={fvForm.conducta}
              onChange={(e) => setFvForm((p) => ({ ...p, conducta: e.target.value }))}
            />
          </div>
          <div className="admin-dialog-actions">
            <button type="button" className="admin-btn admin-btn-outline" onClick={() => setFvModalOpen(false)}>
              Cancelar
            </button>
            <button type="submit" className="admin-btn portal-btn-forest">
              Enviar al Equipo Médico
            </button>
          </div>
        </form>
      </AdminDialog>

      {/* Modal Solicitar Baja / Eliminación */}
      <AdminDialog open={bajaModalOpen} onClose={() => setBajaModalOpen(false)} title="Solicitar baja y supresión de datos">
        <form onSubmit={handleConfirmarBaja} className="admin-form-grid">
          <div className="admin-field admin-field-full admin-info-box">
            <span className="admin-info-lbl">Conciliación Ley 25.326 y Ley 26.529</span>
            <span className="admin-info-sub">
              Al confirmar, suprimiremos tus datos de contacto comercial y preferencias operativas. Tu historia clínica, consentimientos firmados y registros de auditoría permanecerán en guarda legal bloqueada durante 10 años según la Ley 26.529.
            </span>
          </div>
          <div className="admin-field admin-field-full">
            <label htmlFor="baja-motivo" className="admin-label">Motivo (opcional)</label>
            <textarea
              id="baja-motivo"
              className="admin-textarea"
              placeholder="Contanos brevemente si querés dejar una observación..."
              value={motivoBaja}
              onChange={(e) => setMotivoBaja(e.target.value)}
            />
          </div>
          <div className="admin-dialog-actions">
            <button type="button" className="admin-btn admin-btn-outline" onClick={() => setBajaModalOpen(false)}>
              Cancelar
            </button>
            <button type="submit" className="admin-btn portal-btn-danger-outline">
              Confirmar solicitud de baja
            </button>
          </div>
        </form>
      </AdminDialog>
    </PortalShell>
  );
}
