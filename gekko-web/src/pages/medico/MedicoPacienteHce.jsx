import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import AdminShell from '../../components/AdminShell';
import AdminDialog from '../../components/AdminDialog';
import AdminPagination from '../../components/AdminPagination';
import { GlossaryHint } from '../../components/AdminGlossary';
import { useAdmin } from '../../data/adminContext';

const EVOLUCIONES_PER_PAGE = 3;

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

function MedicoPacienteHceInner({ socio }) {
  const {
    authSession,
    hcePorSocio,
    cie10Catalog,
    eventosAdversos,
    lotes,
    registrarAccesoClinico,
    guardarAnamnesisHce,
    agregarEvolucionHce,
    guardarPlanTerapeutico,
    registrarRenovacionReprocann,
    registrarEventoAdverso,
    actualizarEstadoEventoAdverso,
    subirDocumentoClinico,
    exportarHcePaciente,
  } = useAdmin();

  const hce = hcePorSocio[socio.id] || {
    cie10Code: '',
    cie10Label: '',
    comorbilidades: '',
    anamnesis: '',
    medicacionConcomitante: '',
    alertaCyp450: false,
    obraSocial: '',
    contactoEmergencia: '',
    consentimientoBilateral: false,
    ddjjFirmada: false,
    evaHistorial: [],
    evoluciones: [],
    planTerapeutico: null,
    documentosClinicos: [],
  };

  const isDirectora = authSession?.role === 'DIRECTOR_MEDICO';
  const tieneAcceso =
    isDirectora ||
    Boolean(
      socio.medico &&
        (socio.medico === authSession?.nombre ||
          (authSession?.nombreCorto && socio.medico.includes(authSession.nombreCorto)))
    );

  const loggedRef = useRef(null);
  const fileInputRef = useRef(null);
  useEffect(() => {
    const auditKey = `${socio.id}:${tieneAcceso ? 'ALLOW' : 'DENY'}`;
    if (loggedRef.current !== auditKey) {
      loggedRef.current = auditKey;
      registrarAccesoClinico(
        socio.id,
        tieneAcceso ? 'VIEW_MEDICAL_RECORD' : 'ACCESS_DENIED_MEDICAL_RECORD'
      );
    }
  }, [socio.id, tieneAcceso, registrarAccesoClinico]);

  const [panelIzqTab, setPanelIzqTab] = useState('RESUMEN');
  const [paginaEvo, setPaginaEvo] = useState(1);

  const lastEva = hce.evaHistorial?.[hce.evaHistorial.length - 1];
  const [consultaForm, setConsultaForm] = useState({
    cie10Code: hce.cie10Code || '',
    resumen: '',
    detalle: '',
    evaDolor: lastEva?.dolor ?? 4,
    evaSueno: lastEva?.sueno ?? 6,
    evaAnsiedad: lastEva?.ansiedad ?? 4,
    ratioTarget: hce.planTerapeutico?.ratioTarget || 'BALANCEADO_1_1',
    via: hce.planTerapeutico?.via || 'MIXTO',
    posologia: hce.planTerapeutico?.posologia || '',
    lotesSugeridos: hce.planTerapeutico?.lotesSugeridos || [],
    docTipo: 'INFORME_MEDICO',
    docArchivo: '',
  });

  const [modalAnamnesisOpen, setModalAnamnesisOpen] = useState(false);
  const [anamnesisForm, setAnamnesisForm] = useState({
    cie10Code: hce.cie10Code || '',
    comorbilidades: hce.comorbilidades || '',
    anamnesis: hce.anamnesis || '',
    medicacionConcomitante: hce.medicacionConcomitante || '',
    alertaCyp450: Boolean(hce.alertaCyp450),
    obraSocial: hce.obraSocial || '',
    contactoEmergencia: hce.contactoEmergencia || '',
    consentimientoBilateral: Boolean(hce.consentimientoBilateral),
    ddjjFirmada: Boolean(hce.ddjjFirmada),
  });

  const [modalReproOpen, setModalReproOpen] = useState(false);
  const [reproForm, setReproForm] = useState({
    codigo: socio.reprocannCodigo || '',
    numeroExpediente: socio.reprocannExpediente || '#EXP-2026-',
    fechaEmision: socio.reprocannFechaEmision || 'Hoy',
    venceEl: socio.reprocannVence || 'Nov 2027',
    estado: socio.reprocannEstado || 'EN_PROCESO',
    notas: '',
  });

  const [modalFvOpen, setModalFvOpen] = useState(false);
  const [fvForm, setFvForm] = useState({
    loteCodigo: lotes[0]?.codigo || '',
    sintoma: '',
    severidad: 'LEVE',
    conducta: '',
  });

  const [addendumModal, setAddendumModal] = useState({
    open: false,
    rectifiesId: null,
    resumen: '',
    detalle: '',
  });

  const eventosPaciente = useMemo(
    () => eventosAdversos.filter((e) => e.socioId === socio.id),
    [eventosAdversos, socio.id]
  );

  const evoluciones = hce.evoluciones || [];
  const totalPagEvo = Math.max(1, Math.ceil(evoluciones.length / EVOLUCIONES_PER_PAGE));
  const pagEvoSegura = Math.min(paginaEvo, totalPagEvo);
  const evosPaginadas = evoluciones.slice(
    (pagEvoSegura - 1) * EVOLUCIONES_PER_PAGE,
    pagEvoSegura * EVOLUCIONES_PER_PAGE
  );

  const lotesDisponibles = useMemo(
    () => (lotes || []).filter((l) => Number(l.stockActualGr) > 0),
    [lotes]
  );

  const evaHistorial = hce.evaHistorial || [];

  const handleToggleLoteSugerido = (lote) => {
    setConsultaForm((prev) => {
      const current = prev.lotesSugeridos || [];
      const exists = current.some((item) => item.codigo === lote.codigo);
      if (exists) {
        return {
          ...prev,
          lotesSugeridos: current.filter((item) => item.codigo !== lote.codigo),
        };
      }
      const compact = {
        codigo: lote.codigo,
        genetica: lote.genetica,
        thc: lote.thc,
        cbd: lote.cbd,
      };
      const next = current.length >= 2 ? [...current.slice(1), compact] : [...current, compact];
      return {
        ...prev,
        lotesSugeridos: next,
      };
    });
  };

  if (!tieneAcceso) {
    return (
      <AdminShell>
        <section className="admin-banner">
          <div className="admin-banner-info">
            <Link to="/medico" className="admin-breadcrumb">
              ← Volver a Mis Pacientes
            </Link>
            <h1 className="admin-title">Acceso Restringido (Secreto Médico)</h1>
            <p className="admin-subtitle">
              El legajo #{socio.id} está asignado a {socio.medico}. Como Médico Prescriptor solo podés consultar pacientes vinculados a tu matrícula.
            </p>
          </div>
        </section>
      </AdminShell>
    );
  }

  const handleGuardarConsultaRapida = (e) => {
    e.preventDefault();

    if (consultaForm.cie10Code && consultaForm.cie10Code !== hce.cie10Code) {
      guardarAnamnesisHce(socio.id, {
        ...anamnesisForm,
        cie10Code: consultaForm.cie10Code,
      });
    }

    agregarEvolucionHce(socio.id, {
      resumen: consultaForm.resumen || 'Consulta de seguimiento',
      detalle: consultaForm.detalle,
      evaDolor: consultaForm.evaDolor,
      evaSueno: consultaForm.evaSueno,
      evaAnsiedad: consultaForm.evaAnsiedad,
    });

    const prevLotesKey = (hce.planTerapeutico?.lotesSugeridos || []).map((l) => l.codigo).join(',');
    const nextLotesKey = (consultaForm.lotesSugeridos || []).map((l) => l.codigo).join(',');
    if (
      consultaForm.posologia.trim() ||
      consultaForm.ratioTarget !== hce.planTerapeutico?.ratioTarget ||
      consultaForm.via !== hce.planTerapeutico?.via ||
      prevLotesKey !== nextLotesKey
    ) {
      guardarPlanTerapeutico(socio.id, {
        ratioTarget: consultaForm.ratioTarget,
        via: consultaForm.via,
        posologia: consultaForm.posologia || hce.planTerapeutico?.posologia || '',
        lotesSugeridos: consultaForm.lotesSugeridos || [],
      });
    }

    if (consultaForm.docArchivo.trim()) {
      subirDocumentoClinico(socio.id, {
        tipo: consultaForm.docTipo,
        titulo: consultaForm.resumen || 'Documento adjunto en consulta',
        archivoNombre: consultaForm.docArchivo,
      });
    }

    setConsultaForm((p) => ({
      ...p,
      resumen: '',
      detalle: '',
      docArchivo: '',
    }));
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
    setPaginaEvo(1);
    setPanelIzqTab('EVOLUCIONES');
  };

  return (
    <AdminShell>
      {/* Cabecera compacta con máximo 2 acciones alineadas */}
      <section className="admin-banner">
        <div className="admin-banner-info">
          <Link to="/medico" className="admin-breadcrumb">
            ← Volver a Pacientes
          </Link>
          <div className="admin-title-row">
            <h1 className="admin-title">
              Historia Clínica — {socio.nombre} (#{socio.id})
              <GlossaryHint termKey="HCE" />
            </h1>
            <span className={`admin-pill ${socio.reprocannEstado === 'APROBADO' ? 'admin-pill-green' : 'admin-pill-warn'}`}>
              REPROCANN: {socio.reprocannEstado}
            </span>
            {hce.alertaCyp450 && (
              <span className="admin-pill admin-pill-danger">
                Alerta Medicación (CYP450)
              </span>
            )}
          </div>
          <p className="admin-subtitle">
            DNI {socio.dni}
            {hce.obraSocial ? ` • ${hce.obraSocial}` : ''}
            {hce.cie10Code ? ` • ${hce.cie10Code}: ${hce.cie10Label}` : ' • Diagnóstico inicial pendiente'}
          </p>
        </div>

        <div className="admin-banner-actions">
          <button
            type="button"
            className="admin-btn admin-btn-amber"
            onClick={() => setModalReproOpen(true)}
          >
            Gestionar REPROCANN
          </button>
          <button
            type="button"
            className="admin-btn admin-btn-outline"
            onClick={() => exportarHcePaciente(socio.id, 'PDF')}
          >
            Exportar Historia Clínica
          </button>
        </div>
      </section>

      {/* Layout 2 columnas balanceadas sin scroll largo */}
      <div className="medico-hce-layout">
        {/* COLUMNA IZQUIERDA CENTRALIZADA POR TABS */}
        <section className="admin-card" aria-label="Legajo clínico del paciente">
          <div className="admin-card-head">
            <div className="admin-tabs" role="tablist" aria-label="Secciones de la historia clínica">
              <button
                type="button"
                role="tab"
                aria-selected={panelIzqTab === 'RESUMEN'}
                className="admin-tab-btn"
                onClick={() => setPanelIzqTab('RESUMEN')}
              >
                Resumen &amp; Datos
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={panelIzqTab === 'EVOLUCIONES'}
                className="admin-tab-btn"
                onClick={() => setPanelIzqTab('EVOLUCIONES')}
              >
                Evoluciones ({evoluciones.length})
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={panelIzqTab === 'DOCS'}
                className="admin-tab-btn"
                onClick={() => setPanelIzqTab('DOCS')}
              >
                Docs &amp; Eventos ({(hce.documentosClinicos || []).length + eventosPaciente.length})
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={panelIzqTab === 'STOCK'}
                className="admin-tab-btn"
                onClick={() => setPanelIzqTab('STOCK')}
              >
                Stock &amp; Perfiles ({lotesDisponibles.length})
              </button>
            </div>
          </div>

          {panelIzqTab === 'RESUMEN' && (
            <>
            <div className="admin-subgrid-2">
                <div className="admin-info-box">
                  <span className="admin-info-lbl">
                    Diagnóstico (CIE-10)
                    <GlossaryHint termKey="CIE10" />
                  </span>
                  <span className="admin-info-val">
                    {hce.cie10Code ? `${hce.cie10Code} — ${hce.cie10Label}` : 'Sin diagnóstico cargado'}
                  </span>
                  <span className="admin-info-sub">
                    {hce.anamnesis || 'Completá antecedentes desde "Editar Anamnesis".'}
                  </span>
                </div>

                <div className="admin-info-box">
                  <span className="admin-info-lbl">Orientación Terapéutica (No bloqueante)</span>
                  <span className="admin-info-val">
                    {hce.planTerapeutico
                      ? `${RATIO_LABELS[hce.planTerapeutico.ratioTarget] || hce.planTerapeutico.ratioTarget} • ${VIA_LABELS[hce.planTerapeutico.via] || hce.planTerapeutico.via}`
                      : 'Sin pauta sugerida aún'}
                  </span>
                  <span className="admin-info-sub">
                    {hce.planTerapeutico?.posologia || 'El socio elige su membresía sin restricciones médicas de gramos.'}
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

                <div className="admin-info-box">
                  <span className="admin-info-lbl">
                    Estado REPROCANN (Compartido)
                    <GlossaryHint termKey="REPROCANN" />
                  </span>
                  <span className="admin-info-val">{socio.reprocannCodigo || 'Sin certificado aún'}</span>
                  <span className="admin-info-sub">
                    Exp: {socio.reprocannExpediente || '—'} • Vence: {socio.reprocannVence || 'Pendiente'} ({socio.reprocannDiasRestantes} d)
                  </span>
                </div>

                <div className="admin-info-box">
                  <span className="admin-info-lbl">
                    Medicación &amp; Interacciones (CYP450)
                    <GlossaryHint termKey="CYP450" />
                  </span>
                  <span className="admin-info-val">{hce.medicacionConcomitante || 'Sin medicación asociada'}</span>
                  <span className="admin-info-sub">
                    Emergencia: {hce.contactoEmergencia || 'Sin cargar'}
                  </span>
                </div>
              </div>

              <div className="medico-eva-trend-card" aria-label="Evolución comparativa de escalas EVA">
                <div className="medico-eva-trend-head">
                  <div>
                    <span className="admin-info-lbl">
                      Seguimiento Comparativo — Escalas EVA (0–10)
                      <GlossaryHint termKey="EVA" />
                    </span>
                    <span className="admin-cell-sub">
                      Evolución longitudinal de dolor, calidad de sueño y ansiedad en consultas sucesivas.
                    </span>
                  </div>
                  <div className="medico-eva-legend">
                    <span className="medico-eva-legend-item is-dolor">Dolor</span>
                    <span className="medico-eva-legend-item is-sueno">Sueño</span>
                    <span className="medico-eva-legend-item is-ansiedad">Ansiedad</span>
                  </div>
                </div>

                {evaHistorial.length === 0 ? (
                  <p className="admin-cell-sub">
                    Aún no hay mediciones EVA registradas. Guardá una consulta para iniciar la curva comparativa.
                  </p>
                ) : (
                  <div className="medico-eva-series">
                    {evaHistorial.slice(-5).map((pt, idx) => (
                      <div key={`${pt.fecha}-${idx}`} className="medico-eva-row">
                        <span className="medico-eva-date">{pt.fecha}</span>
                        <div className="medico-eva-bars">
                          <div className="medico-eva-bar-item" title={`Dolor: ${pt.dolor}/10`}>
                            <div className="medico-eva-track">
                              <div className="medico-eva-fill is-dolor" style={{ width: `${Math.min(100, Number(pt.dolor || 0) * 10)}%` }} />
                            </div>
                            <span className="medico-eva-num">{pt.dolor}/10</span>
                          </div>
                          <div className="medico-eva-bar-item" title={`Sueño: ${pt.sueno}/10`}>
                            <div className="medico-eva-track">
                              <div className="medico-eva-fill is-sueno" style={{ width: `${Math.min(100, Number(pt.sueno || 0) * 10)}%` }} />
                            </div>
                            <span className="medico-eva-num">{pt.sueno}/10</span>
                          </div>
                          <div className="medico-eva-bar-item" title={`Ansiedad: ${pt.ansiedad}/10`}>
                            <div className="medico-eva-track">
                              <div className="medico-eva-fill is-ansiedad" style={{ width: `${Math.min(100, Number(pt.ansiedad || 0) * 10)}%` }} />
                            </div>
                            <span className="medico-eva-num">{pt.ansiedad}/10</span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="medico-row-actions">
                <button
                  type="button"
                  className="admin-btn admin-btn-outline admin-btn-sm"
                  onClick={() => setModalFvOpen(true)}
                >
                  + Efecto Adverso
                </button>
                <button
                  type="button"
                  className="admin-btn admin-btn-dark admin-btn-sm"
                  onClick={() => setModalAnamnesisOpen(true)}
                >
                  Editar Anamnesis / Datos
                </button>
              </div>
            </>
          )}

          {panelIzqTab === 'EVOLUCIONES' && (
            <>
              {evosPaginadas.length === 0 ? (
                <div className="admin-empty-state">
                  <span className="admin-empty-state-title">No hay evoluciones cargadas todavía.</span>
                  <span className="admin-empty-state-desc">
                    Usá el formulario de la derecha para cargar la primera consulta en menos de 1 minuto.
                  </span>
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  {evosPaginadas.map((ev) => (
                    <article key={ev.id} className="admin-info-box" style={{ gap: 6 }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                        <span className="admin-cell-main">
                          {ev.fecha} ({ev.hora}) • {ev.resumen}
                        </span>
                        <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                          <span className="admin-pill admin-pill-warn">
                            Dolor: {ev.evaDolor}/10
                          </span>
                          {ev.evaSueno !== undefined && (
                            <span className="admin-pill admin-pill-green">
                              Sueño: {ev.evaSueno}/10
                            </span>
                          )}
                          {ev.evaAnsiedad !== undefined && (
                            <span className="admin-pill admin-pill-blue">
                              Ansiedad: {ev.evaAnsiedad}/10
                            </span>
                          )}
                        </div>
                      </div>
                      <p style={{ fontSize: '0.85rem', color: 'var(--ink)', lineHeight: 1.45 }}>{ev.detalle}</p>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                        <span className="admin-cell-sub">
                          {ev.firmante}
                          {ev.isAddendum ? ` • Fe de erratas (${ev.rectifiesId})` : ''}
                        </span>
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                          <GlossaryHint termKey="FE_ERRATAS" />
                          <button
                            type="button"
                            className="admin-btn admin-btn-outline admin-btn-sm"
                            onClick={() =>
                              setAddendumModal({
                                open: true,
                                rectifiesId: ev.id,
                                resumen: `Aclaración sobre ${ev.id}`,
                                detalle: '',
                              })
                            }
                          >
                            Fe de erratas
                          </button>
                        </span>
                      </div>
                    </article>
                  ))}
                </div>
              )}

              <AdminPagination
                totalItems={evoluciones.length}
                pageSize={EVOLUCIONES_PER_PAGE}
                currentPage={pagEvoSegura}
                onPageChange={setPaginaEvo}
                itemLabel="evoluciones"
              />
            </>
          )}

          {panelIzqTab === 'DOCS' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div>
                <div className="admin-card-head" style={{ marginBottom: 8 }}>
                  <h2 className="admin-card-title" style={{ fontSize: '0.96rem' }}>
                    Documentos Firmados ({(hce.documentosClinicos || []).length})
                  </h2>
                </div>
                {(hce.documentosClinicos || []).length === 0 ? (
                  <div className="admin-empty-state">
                    <span className="admin-empty-state-title">Sin informes ni consentimientos adjuntos</span>
                    <span className="admin-empty-state-desc">
                      Podés adjuntar un archivo desde el formulario rápido al guardar una consulta.
                    </span>
                  </div>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                    {hce.documentosClinicos.map((d) => (
                      <article key={d.id} className="admin-row-card">
                        <div>
                          <span className="admin-cell-main">{d.titulo}</span>
                          <span className="admin-cell-sub">
                            {d.fecha} • {d.archivo} • SHA-256: {d.sha256.slice(0, 12)}...
                          </span>
                        </div>
                        <span className="admin-pill admin-pill-green">Firmado ✔</span>
                      </article>
                    ))}
                  </div>
                )}
              </div>

              <div>
                <div className="admin-card-head" style={{ marginBottom: 8 }}>
                  <h2 className="admin-card-title" style={{ fontSize: '0.96rem' }}>
                    Farmacovigilancia ({eventosPaciente.length})
                  </h2>
                  <button
                    type="button"
                    className="admin-btn admin-btn-outline admin-btn-sm"
                    onClick={() => setModalFvOpen(true)}
                  >
                    + Reportar Evento
                  </button>
                </div>
                {eventosPaciente.length === 0 ? (
                  <div className="admin-empty-state">
                    <span className="admin-empty-state-title">Sin eventos adversos registrados</span>
                  </div>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                    {eventosPaciente.map((ev) => (
                      <article key={ev.id} className="admin-row-card">
                        <div>
                          <span className="admin-cell-main">
                            {ev.sintoma} ({ev.severidad})
                          </span>
                          <span className="admin-cell-sub">
                            {ev.fecha} • Lote {ev.loteCodigo || 'N/A'} • {ev.conducta}
                          </span>
                        </div>
                        {ev.estado !== 'RESUELTO' ? (
                          <button
                            type="button"
                            className="admin-btn admin-btn-dark admin-btn-sm"
                            onClick={() => actualizarEstadoEventoAdverso(ev.id, 'RESUELTO')}
                          >
                            Resolver ✔
                          </button>
                        ) : (
                          <span className="admin-pill admin-pill-green">Resuelto</span>
                        )}
                      </article>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {panelIzqTab === 'STOCK' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div className="admin-card-head" style={{ marginBottom: 0 }}>
                <div>
                  <h2 className="admin-card-title" style={{ fontSize: '0.96rem' }}>
                    Catálogo Disponible &amp; Análisis Cromatográficos
                  </h2>
                  <span className="admin-cell-sub">
                    Stock activo en sede con perfil de cannabinoides y terpenos para orientar la pauta terapéutica (no bloqueante).
                  </span>
                </div>
                <span className="admin-pill admin-pill-green">{lotesDisponibles.length} lotes activos</span>
              </div>

              {lotesDisponibles.length === 0 ? (
                <div className="admin-empty-state">
                  <span className="admin-empty-state-title">Sin lotes disponibles en stock</span>
                </div>
              ) : (
                <div className="medico-stock-grid">
                  {lotesDisponibles.map((l) => (
                    <article key={l.codigo} className="admin-info-box" style={{ gap: 8 }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8, flexWrap: 'wrap' }}>
                        <div>
                          <span className="admin-cell-main">
                            {l.genetica} • {l.codigo}
                          </span>
                          <span className="admin-cell-sub">
                            {l.tipo} • Ensayo {l.ensayo}
                          </span>
                        </div>
                        <span className="admin-pill admin-pill-blue">
                          {l.stockActualGr} {l.unidad} disp.
                        </span>
                      </div>

                      <div className="medico-chem-strip">
                        <span className="admin-pill admin-pill-green">THC {l.thc}</span>
                        <span className="admin-pill admin-pill-cream">CBD {l.cbd}</span>
                        <span className="admin-pill admin-pill-cream">CBG {l.cbg}</span>
                        <span className="admin-pill admin-pill-cream">Terpenos {l.terpenos}</span>
                      </div>

                      {Array.isArray(l.terpenosTop) && l.terpenosTop.length > 0 && (
                        <span className="admin-cell-sub">
                          Terpenos dominantes: {l.terpenosTop.join(' • ')}
                        </span>
                      )}

                      <div className="medico-row-actions">
                        {(() => {
                          const isSelected = (consultaForm.lotesSugeridos || []).some(
                            (item) => item.codigo === l.codigo
                          );
                          return (
                            <button
                              type="button"
                              aria-pressed={isSelected}
                              className={`admin-btn admin-btn-sm ${isSelected ? 'admin-btn-primary' : 'admin-btn-outline'}`}
                              onClick={() => handleToggleLoteSugerido(l)}
                            >
                              {isSelected ? '✔ Referencia seleccionada' : 'Marcar como referencia'}
                            </button>
                          );
                        })()}
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </div>
          )}
        </section>

        {/* COLUMNA DERECHA: Cargar Consulta Rápida (< 3 min) */}
        <aside className="admin-card" aria-labelledby="consulta-rapida-title">
          <div className="admin-card-head">
            <div>
              <p className="admin-eyebrow">Carga rápida (&lt; 3 min)</p>
              <h2 id="consulta-rapida-title" className="admin-card-title">
                Cargar Consulta
              </h2>
            </div>
            <span className="admin-pill admin-pill-blue">2FA Firmado</span>
          </div>

          <form onSubmit={handleGuardarConsultaRapida} className="admin-form-grid">
            <div className="admin-field admin-field-full">
              <label htmlFor="cr-cie" className="admin-label">
                Diagnóstico (CIE-10)
              </label>
              <select
                id="cr-cie"
                className="admin-select"
                value={consultaForm.cie10Code}
                onChange={(e) => setConsultaForm((p) => ({ ...p, cie10Code: e.target.value }))}
              >
                <option value="">Mantener / Seleccionar diagnóstico...</option>
                {cie10Catalog.map((c) => (
                  <option key={c.code} value={c.code}>
                    {c.code} — {c.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="admin-field admin-field-full">
              <label htmlFor="cr-res" className="admin-label">
                Motivo / Título breve *
              </label>
              <input
                id="cr-res"
                type="text"
                className="admin-input"
                required
                placeholder="Ej: Control mensual / Admisión REPROCANN"
                value={consultaForm.resumen}
                onChange={(e) => setConsultaForm((p) => ({ ...p, resumen: e.target.value }))}
              />
            </div>

            <div className="admin-field admin-field-full">
              <label htmlFor="cr-det" className="admin-label">
                Evolución Clínica *
              </label>
              <textarea
                id="cr-det"
                className="admin-textarea"
                style={{ minBlockSize: 78 }}
                required
                placeholder="Respuesta al tratamiento, síntomas, tolerancia..."
                value={consultaForm.detalle}
                onChange={(e) => setConsultaForm((p) => ({ ...p, detalle: e.target.value }))}
              />
            </div>

            <div className="admin-field admin-field-full">
              <span className="admin-label">
                Escalas EVA (0–10)
                <GlossaryHint termKey="EVA" />
              </span>
              <div className="medico-eva-inputs-row">
                <div>
                  <label htmlFor="cr-eva" className="admin-cell-sub" style={{ display: 'block', marginBottom: 4 }}>
                    Dolor
                  </label>
                  <select
                    id="cr-eva"
                    className="admin-select"
                    value={consultaForm.evaDolor}
                    onChange={(e) => setConsultaForm((p) => ({ ...p, evaDolor: Number(e.target.value) }))}
                  >
                    {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((n) => (
                      <option key={n} value={n}>{n} / 10</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor="cr-eva-sueno" className="admin-cell-sub" style={{ display: 'block', marginBottom: 4 }}>
                    Sueño
                  </label>
                  <select
                    id="cr-eva-sueno"
                    className="admin-select"
                    value={consultaForm.evaSueno}
                    onChange={(e) => setConsultaForm((p) => ({ ...p, evaSueno: Number(e.target.value) }))}
                  >
                    {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((n) => (
                      <option key={n} value={n}>{n} / 10</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor="cr-eva-ans" className="admin-cell-sub" style={{ display: 'block', marginBottom: 4 }}>
                    Ansiedad
                  </label>
                  <select
                    id="cr-eva-ans"
                    className="admin-select"
                    value={consultaForm.evaAnsiedad}
                    onChange={(e) => setConsultaForm((p) => ({ ...p, evaAnsiedad: Number(e.target.value) }))}
                  >
                    {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((n) => (
                      <option key={n} value={n}>{n} / 10</option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            <div className="admin-field">
              <label htmlFor="cr-ratio" className="admin-label">
                Perfil Sugerido
              </label>
              <select
                id="cr-ratio"
                className="admin-select"
                value={consultaForm.ratioTarget}
                onChange={(e) => setConsultaForm((p) => ({ ...p, ratioTarget: e.target.value }))}
              >
                <option value="ALTO_CBD">Alto CBD</option>
                <option value="BALANCEADO_1_1">Balanceado 1:1</option>
                <option value="ALTO_THC">Alto THC</option>
              </select>
            </div>

            <div className="admin-field">
              <label htmlFor="cr-via" className="admin-label">
                Vía Sugerida
              </label>
              <select
                id="cr-via"
                className="admin-select"
                value={consultaForm.via}
                onChange={(e) => setConsultaForm((p) => ({ ...p, via: e.target.value }))}
              >
                <option value="SUBLINGUAL">Sublingual (Gotas)</option>
                <option value="VAPORIZADO">Vaporización</option>
                <option value="MIXTO">Mixto (Gotas + Vaporización)</option>
                <option value="TOPICO">Tópico</option>
              </select>
            </div>

            <div className="admin-field admin-field-full">
              <label htmlFor="cr-poso" className="admin-label">
                Pauta sugerida (Opcional, no bloqueante)
              </label>
              <input
                id="cr-poso"
                type="text"
                className="admin-input"
                placeholder="Ej: Gotas nocturnas 1:1 o vaporización suave"
                value={consultaForm.posologia}
                onChange={(e) => setConsultaForm((p) => ({ ...p, posologia: e.target.value }))}
              />
              {Array.isArray(consultaForm.lotesSugeridos) && consultaForm.lotesSugeridos.length > 0 && (
                <div className="medico-ref-chips" aria-label="Lotes de referencia seleccionados">
                  {consultaForm.lotesSugeridos.map((l) => (
                    <span key={l.codigo} className="medico-ref-chip">
                      <span>{l.genetica} ({l.codigo})</span>
                      <button
                        type="button"
                        className="medico-ref-chip-remove"
                        aria-label={`Quitar ${l.genetica} de referencias`}
                        onClick={() => handleToggleLoteSugerido(l)}
                      >
                        ×
                      </button>
                    </span>
                  ))}
                </div>
              )}
            </div>

            <div className="admin-field">
              <label htmlFor="cr-doc-tipo" className="admin-label">
                Tipo de Documento
              </label>
              <select
                id="cr-doc-tipo"
                className="admin-select"
                value={consultaForm.docTipo}
                onChange={(e) => setConsultaForm((p) => ({ ...p, docTipo: e.target.value }))}
              >
                <option value="INFORME_MEDICO">Informe Médico PDF</option>
                <option value="CONSENTIMIENTO_BILATERAL">Consentimiento Bilateral</option>
              </select>
            </div>

            <div className="admin-field">
              <label htmlFor="cr-file" className="admin-label">
                Adjuntar PDF (Opcional)
              </label>
              <input
                ref={fileInputRef}
                id="cr-file"
                type="file"
                accept=".pdf,image/*"
                className="admin-input"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  setConsultaForm((p) => ({ ...p, docArchivo: f ? f.name : '' }));
                }}
              />
            </div>

            <div className="admin-dialog-actions">
              <button type="submit" className="admin-btn admin-btn-primary" style={{ width: '100%' }}>
                Guardar Consulta ✔
              </button>
            </div>
          </form>
        </aside>
      </div>

      {/* Modales */}
      <AdminDialog open={modalAnamnesisOpen} onClose={() => setModalAnamnesisOpen(false)} title="Editar Anamnesis & Datos Clínicos">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            guardarAnamnesisHce(socio.id, anamnesisForm);
            setModalAnamnesisOpen(false);
          }}
          className="admin-form-grid"
        >
          <div className="admin-field admin-field-full">
            <label htmlFor="m-cie" className="admin-label">Diagnóstico CIE-10</label>
            <select
              id="m-cie"
              className="admin-select"
              value={anamnesisForm.cie10Code}
              onChange={(e) => setAnamnesisForm((p) => ({ ...p, cie10Code: e.target.value }))}
            >
              <option value="">Sin seleccionar</option>
              {cie10Catalog.map((c) => (
                <option key={c.code} value={c.code}>{c.code} — {c.label}</option>
              ))}
            </select>
          </div>
          <div className="admin-field">
            <label htmlFor="m-os" className="admin-label">Obra Social / Prepaga</label>
            <input
              id="m-os"
              type="text"
              className="admin-input"
              value={anamnesisForm.obraSocial}
              onChange={(e) => setAnamnesisForm((p) => ({ ...p, obraSocial: e.target.value }))}
            />
          </div>
          <div className="admin-field">
            <label htmlFor="m-em" className="admin-label">Contacto de Emergencia</label>
            <input
              id="m-em"
              type="text"
              className="admin-input"
              value={anamnesisForm.contactoEmergencia}
              onChange={(e) => setAnamnesisForm((p) => ({ ...p, contactoEmergencia: e.target.value }))}
            />
          </div>
          <div className="admin-field admin-field-full">
            <label htmlFor="m-anam" className="admin-label">Antecedentes / Experiencia previa</label>
            <textarea
              id="m-anam"
              className="admin-textarea"
              value={anamnesisForm.anamnesis}
              onChange={(e) => setAnamnesisForm((p) => ({ ...p, anamnesis: e.target.value }))}
            />
          </div>
          <div className="admin-field admin-field-full">
            <label htmlFor="m-meds" className="admin-label">Medicación concomitante</label>
            <input
              id="m-meds"
              type="text"
              className="admin-input"
              value={anamnesisForm.medicacionConcomitante}
              onChange={(e) => setAnamnesisForm((p) => ({ ...p, medicacionConcomitante: e.target.value }))}
            />
          </div>
          <div className="admin-field admin-field-full">
            <div className="admin-check-list">
              <label className="admin-check-item">
                <input
                  type="checkbox"
                  checked={anamnesisForm.alertaCyp450}
                  onChange={(e) => setAnamnesisForm((p) => ({ ...p, alertaCyp450: e.target.checked }))}
                />
                <span>Alerta de interacción farmacológica (CYP450)</span>
              </label>
              <label className="admin-check-item">
                <input
                  type="checkbox"
                  checked={anamnesisForm.consentimientoBilateral}
                  onChange={(e) => setAnamnesisForm((p) => ({ ...p, consentimientoBilateral: e.target.checked }))}
                />
                <span>Consentimiento Informado Bilateral firmado</span>
              </label>
            </div>
          </div>
          <div className="admin-dialog-actions">
            <button type="button" className="admin-btn admin-btn-outline" onClick={() => setModalAnamnesisOpen(false)}>Cancelar</button>
            <button type="submit" className="admin-btn admin-btn-primary">Guardar Cambios</button>
          </div>
        </form>
      </AdminDialog>

      <AdminDialog open={modalReproOpen} onClose={() => setModalReproOpen(false)} title={`Trámite REPROCANN — ${socio.nombre}`}>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            registrarRenovacionReprocann(socio.id, reproForm);
            setModalReproOpen(false);
          }}
          className="admin-form-grid"
        >
          <div className="admin-field">
            <label htmlFor="mr-cod" className="admin-label">Código REPROCANN</label>
            <input
              id="mr-cod"
              type="text"
              className="admin-input"
              placeholder="#REP-2026-..."
              value={reproForm.codigo}
              onChange={(e) => setReproForm((p) => ({ ...p, codigo: e.target.value }))}
            />
          </div>
          <div className="admin-field">
            <label htmlFor="mr-exp" className="admin-label">N° Expediente *</label>
            <input
              id="mr-exp"
              type="text"
              className="admin-input"
              required
              value={reproForm.numeroExpediente}
              onChange={(e) => setReproForm((p) => ({ ...p, numeroExpediente: e.target.value }))}
            />
          </div>
          <div className="admin-field">
            <label htmlFor="mr-est" className="admin-label">Estado del trámite</label>
            <select
              id="mr-est"
              className="admin-select"
              value={reproForm.estado}
              onChange={(e) => setReproForm((p) => ({ ...p, estado: e.target.value }))}
            >
              <option value="EN_PROCESO">En proceso (Mi Argentina)</option>
              <option value="APROBADO">Aprobado (Habilita dispensa)</option>
              <option value="VENCIDO">Vencido</option>
            </select>
          </div>
          <div className="admin-field">
            <label htmlFor="mr-vence" className="admin-label">Vencimiento</label>
            <input
              id="mr-vence"
              type="text"
              className="admin-input"
              value={reproForm.venceEl}
              onChange={(e) => setReproForm((p) => ({ ...p, venceEl: e.target.value }))}
            />
          </div>
          <div className="admin-field admin-field-full">
            <label htmlFor="mr-nota" className="admin-label">Detalle / Observación</label>
            <input
              id="mr-nota"
              type="text"
              className="admin-input"
              placeholder="Ej: Vinculación iniciada con la médica del club"
              value={reproForm.notas}
              onChange={(e) => setReproForm((p) => ({ ...p, notas: e.target.value }))}
            />
          </div>
          <div className="admin-dialog-actions">
            <button type="button" className="admin-btn admin-btn-outline" onClick={() => setModalReproOpen(false)}>Cancelar</button>
            <button type="submit" className="admin-btn admin-btn-primary">Actualizar REPROCANN</button>
          </div>
        </form>
      </AdminDialog>

      <AdminDialog open={modalFvOpen} onClose={() => setModalFvOpen(false)} title="Reportar Efecto Adverso">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            registrarEventoAdverso(socio.id, fvForm);
            setFvForm((p) => ({ ...p, sintoma: '', conducta: '' }));
            setModalFvOpen(false);
          }}
          className="admin-form-grid"
        >
          <div className="admin-field">
            <label htmlFor="fv-sev" className="admin-label">Severidad *</label>
            <select
              id="fv-sev"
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
            <label htmlFor="fv-lote" className="admin-label">Lote / Producto (Opc.)</label>
            <select
              id="fv-lote"
              className="admin-select"
              value={fvForm.loteCodigo}
              onChange={(e) => setFvForm((p) => ({ ...p, loteCodigo: e.target.value }))}
            >
              {lotes.map((l) => (
                <option key={l.codigo} value={l.codigo}>{l.codigo} — {l.genetica}</option>
              ))}
            </select>
          </div>
          <div className="admin-field admin-field-full">
            <label htmlFor="fv-sint" className="admin-label">Síntoma observado *</label>
            <input
              id="fv-sint"
              type="text"
              className="admin-input"
              required
              placeholder="Ej: Mareos, somnolencia..."
              value={fvForm.sintoma}
              onChange={(e) => setFvForm((p) => ({ ...p, sintoma: e.target.value }))}
            />
          </div>
          <div className="admin-field admin-field-full">
            <label htmlFor="fv-cond" className="admin-label">Conducta médica *</label>
            <textarea
              id="fv-cond"
              className="admin-textarea"
              required
              placeholder="Ajuste de dosis o recomendación..."
              value={fvForm.conducta}
              onChange={(e) => setFvForm((p) => ({ ...p, conducta: e.target.value }))}
            />
          </div>
          <div className="admin-dialog-actions">
            <button type="button" className="admin-btn admin-btn-outline" onClick={() => setModalFvOpen(false)}>Cancelar</button>
            <button type="submit" className="admin-btn admin-btn-primary">Registrar Incidente</button>
          </div>
        </form>
      </AdminDialog>

      <AdminDialog
        open={addendumModal.open}
        onClose={() => setAddendumModal({ open: false, rectifiesId: null, resumen: '', detalle: '' })}
        title={`Nota Aclaratoria (sobre ${addendumModal.rectifiesId || ''})`}
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            agregarEvolucionHce(socio.id, {
              resumen: addendumModal.resumen,
              detalle: addendumModal.detalle,
              isAddendum: true,
              rectifiesId: addendumModal.rectifiesId,
            });
            setAddendumModal({ open: false, rectifiesId: null, resumen: '', detalle: '' });
          }}
          className="admin-form-grid"
        >
          <div className="admin-field admin-field-full">
            <label htmlFor="add-det" className="admin-label">
              Aclaración clínica (el registro original permanece intacto) *
            </label>
            <textarea
              id="add-det"
              className="admin-textarea"
              required
              value={addendumModal.detalle}
              onChange={(e) => setAddendumModal((p) => ({ ...p, detalle: e.target.value }))}
            />
          </div>
          <div className="admin-dialog-actions">
            <button
              type="button"
              className="admin-btn admin-btn-outline"
              onClick={() => setAddendumModal({ open: false, rectifiesId: null, resumen: '', detalle: '' })}
            >
              Cancelar
            </button>
            <button type="submit" className="admin-btn admin-btn-primary">
              Agregar Fe de Erratas
            </button>
          </div>
        </form>
      </AdminDialog>
    </AdminShell>
  );
}

export default function MedicoPacienteHce() {
  const { id } = useParams();
  const { socios } = useAdmin();
  const socio = socios.find((s) => s.id === id);

  if (!socio) {
    return (
      <AdminShell>
        <section className="admin-banner">
          <div className="admin-banner-info">
            <Link to="/medico" className="admin-breadcrumb">
              ← Volver a Mis Pacientes
            </Link>
            <h1 className="admin-title">Legajo Clínico No Encontrado</h1>
            <p className="admin-subtitle">
              No existe un paciente registrado con el identificador #{id || 'desconocido'}. Verificá el padrón clínico antes de reintentar.
            </p>
          </div>
        </section>
      </AdminShell>
    );
  }

  return <MedicoPacienteHceInner key={socio.id} socio={socio} />;
}
