import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import AdminShell from '../../components/AdminShell';
import AdminDialog from '../../components/AdminDialog';
import MinutePaperPreview from '../../components/MinutePaperPreview';
import {
  confirmGovernanceMinute,
  createGovernanceMinuteDraft,
  deleteGovernanceMinuteDraft,
  getMinutePdfUrl,
  listGovernanceAuthorities,
  listGovernanceMinutes,
  listGovernancePending,
  updateGovernanceMinuteDraft,
} from '../../api/governance';
import './AdminGovernance.css';

const HABITUAL_ITEMS = [
  {
    type: 'LECTURA_ACTA_ANTERIOR',
    title: 'Lectura y aprobación del acta anterior',
    summary: 'que corresponde dar lectura y someter a consideración el acta de la reunión precedente.',
    isInformative: false,
  },
  {
    type: 'INFORME_TESORERIA',
    title: 'Informe de Tesorería',
    summary: 'el estado de caja, cobranza de cuotas sociales y gastos operativos del período.',
    isInformative: true,
  },
];

const MODEL_ITEMS = [
  {
    type: 'MOVIMIENTO_CAJA',
    title: 'Autorización de gasto con presupuesto',
    summary: 'el presupuesto correspondiente para su consideración y autorización por parte del órgano.',
    isInformative: false,
  },
  {
    type: 'CAMBIO_CUOTA',
    title: 'Consideración sobre actualización de cuota social',
    summary:
      'la necesidad de actualizar los valores de la cuota social por categoría para cubrir los gastos de funcionamiento (Art. 21 del Estatuto).',
    isInformative: false,
  },
  {
    type: 'OTRO',
    title: 'Convocatoria a Asamblea General Ordinaria',
    summary:
      'la fecha, lugar y orden del día para convocar a Asamblea General Ordinaria con 20 días de anticipación (Art. 23 del Estatuto).',
    isInformative: false,
  },
  {
    type: 'OTRO',
    title: 'Aprobación de Memoria, Balance e Informe de Fiscalización (Art. 21°)',
    summary:
      'la Memoria anual, el Balance General, Inventario, Cuenta de Gastos y Recursos e Informe del Órgano de Fiscalización del ejercicio cerrado al 31/12.',
    isInformative: false,
  },
  {
    type: 'OTRO',
    title: 'Aprobación o reforma del Reglamento Interno (Art. 7°)',
    summary:
      'el proyecto de Reglamento Interno de funcionamiento, régimen de cuotas sociales y mora para su aprobación y posterior presentación ante la IGJ.',
    isInformative: false,
  },
  {
    type: 'OTRO',
    title: 'Designación de Director/a Médico/a o Resp. Técnico de Cultivo',
    summary:
      'la designación, aceptación del cargo y habilitación ante REPROCANN (Res. 1780/2025) del profesional interviniente.',
    isInformative: false,
  },
  {
    type: 'OTRO',
    title: 'Actividad institucional, jornada o capacitación',
    summary:
      'la organización, objetivos y alcance institucional de la actividad propuesta para la comunidad y asociados.',
    isInformative: false,
  },
];

function makeId() {
  return `pt-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

const HOURS_24 = Array.from({ length: 24 }, (_, idx) => String(idx).padStart(2, '0'));
const MINUTES_60 = Array.from({ length: 60 }, (_, idx) => String(idx).padStart(2, '0'));

function Time24Select({ idPrefix, value, fallbackHour = '18', allowEmpty = false, onChange }) {
  const [hh = '', mm = ''] = String(value || '').split(':');
  return (
    <div className="gov-time-selects">
      <select
        id={`${idPrefix}-hour`}
        aria-label="Hora"
        value={hh}
        onChange={(e) => {
          const nextH = e.target.value;
          if (!nextH) {
            onChange(null);
            return;
          }
          onChange(`${nextH}:${mm || '00'}`);
        }}
      >
        {allowEmpty && <option value="">HH</option>}
        {HOURS_24.map((h) => (
          <option key={h} value={h}>
            {h} hs
          </option>
        ))}
      </select>
      <span className="gov-time-sep">:</span>
      <select
        id={`${idPrefix}-min`}
        aria-label="Minutos"
        value={mm}
        onChange={(e) => {
          const nextM = e.target.value;
          if (!nextM) {
            onChange(null);
            return;
          }
          onChange(`${hh || fallbackHour}:${nextM}`);
        }}
      >
        {allowEmpty && <option value="">MM</option>}
        {MINUTES_60.map((m) => (
          <option key={m} value={m}>
            {m} min
          </option>
        ))}
      </select>
    </div>
  );
}

export default function AdminActas() {
  const [drafts, setDrafts] = useState([]);
  const [pendingQueue, setPendingQueue] = useState([]);
  const [activeDraft, setActiveDraft] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [showNewModal, setShowNewModal] = useState(false);
  const [showPicker, setShowPicker] = useState(false);
  const [pickerMode, setPickerMode] = useState('LIST'); // 'LIST' | 'CUSTOM'
  const [pickerSearch, setPickerSearch] = useState('');
  const [customPointForm, setCustomPointForm] = useState({
    title: '',
    summary: '',
    isInformative: false,
  });
  const [editorStep, setEditorStep] = useState(1);
  const [expandedAgendaId, setExpandedAgendaId] = useState(null);
  const [showReviewModal, setShowReviewModal] = useState(false);
  const [deleteTargetId, setDeleteTargetId] = useState(null);
  const [confirmedModal, setConfirmedModal] = useState(null);

  const [newForm, setNewForm] = useState({
    organ: 'CD',
    assemblyType: 'ORDINARIA',
    meetingDate: new Date().toISOString().slice(0, 10),
    startTime: '18:00',
    location: 'Tronador 3391, CABA',
    isRemote: false,
    accessMedium: '',
  });

  const refreshLists = useCallback(async () => {
    try {
      const [allMinutes, pending] = await Promise.all([
        listGovernanceMinutes(),
        listGovernancePending('PENDING'),
      ]);
      const onlyDrafts = allMinutes.filter(
        (m) => m.status === 'DRAFT' || m.status === 'REVIEWED',
      );
      setDrafts(onlyDrafts);
      setPendingQueue(pending);
      setError('');
    } catch (err) {
      setError(err?.message || 'No se pudieron cargar los borradores de actas.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    Promise.all([listGovernanceMinutes(), listGovernancePending('PENDING')])
      .then(([allMinutes, pending]) => {
        if (!active) return;
        setDrafts(
          allMinutes.filter((m) => m.status === 'DRAFT' || m.status === 'REVIEWED'),
        );
        setPendingQueue(pending);
        setError('');
      })
      .catch((err) => {
        if (!active) return;
        setError(err?.message || 'No se pudieron cargar los borradores de actas.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const persistDraft = async (patch) => {
    if (!activeDraft) return;
    setSaving(true);
    setError('');
    try {
      const updated = await updateGovernanceMinuteDraft(activeDraft.id, patch);
      setActiveDraft(updated);
      setDrafts((prev) => prev.map((d) => (d.id === updated.id ? updated : d)));
    } catch (err) {
      setError(err?.message || 'Error al guardar borrador.');
    } finally {
      setSaving(false);
    }
  };

  const handleCreateDraft = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const created = await createGovernanceMinuteDraft({
        organ: newForm.organ,
        assemblyType: newForm.organ === 'ASAMBLEA' ? newForm.assemblyType : null,
        meetingDate: newForm.meetingDate,
        startTime: newForm.startTime,
        location: newForm.location,
        isRemote: newForm.isRemote,
        accessMedium: newForm.isRemote ? newForm.accessMedium : null,
      });
      setShowNewModal(false);
      setActiveDraft(created);
      setEditorStep(1);
      setExpandedAgendaId(created.agendaItems?.[0]?.id ?? null);
      refreshLists();
    } catch (err) {
      setError(err?.message || 'No se pudo crear el borrador.');
    }
  };

  const handleDeleteDraft = async (id) => {
    try {
      await deleteGovernanceMinuteDraft(id);
      setDeleteTargetId(null);
      if (activeDraft?.id === id) setActiveDraft(null);
      refreshLists();
    } catch (err) {
      setError(err?.message || 'No se pudo eliminar el borrador.');
    }
  };

  const handleToggleAttendee = (index) => {
    if (!activeDraft) return;
    const next = activeDraft.attendees.map((a, idx) =>
      idx === index ? { ...a, present: !a.present } : a,
    );
    persistDraft({ attendees: next });
  };

  const handleSyncAuthorities = async () => {
    if (!activeDraft) return;
    setSaving(true);
    setError('');
    try {
      const authorities = await listGovernanceAuthorities(false);
      if (!authorities.length) {
        setError('Todavía no hay autoridades vigentes cargadas en Autoridades.');
        setSaving(false);
        return;
      }
      const prevPresentById = new Map(
        activeDraft.attendees.map((a) => [a.authorityId || a.fullName, a.present]),
      );
      const synced = authorities.map((a) => ({
        authorityId: a.id,
        fullName: a.fullName,
        role: a.role,
        isTitularCd: a.role !== 'REVISOR_CUENTAS' && Boolean(a.esTitularCd),
        present:
          prevPresentById.get(a.id) ??
          prevPresentById.get(a.fullName) ??
          a.role !== 'REVISOR_CUENTAS',
      }));
      const titularesCount = synced.filter((a) => a.isTitularCd).length;
      await persistDraft({
        attendees: synced,
        quorumTotal: activeDraft.organ === 'CD' ? Math.max(3, titularesCount) : Math.max(1, synced.length),
      });
    } catch (err) {
      setError(err?.message || 'No se pudieron sincronizar las autoridades vigentes.');
      setSaving(false);
    }
  };

  const handleAddAgendaItem = (item) => {
    if (!activeDraft) return;
    const newId = makeId();
    const next = [...activeDraft.agendaItems, { id: newId, ...item }];
    setShowPicker(false);
    setPickerMode('LIST');
    setPickerSearch('');
    setCustomPointForm({ title: '', summary: '', isInformative: false });
    setExpandedAgendaId(newId);
    persistDraft({ agendaItems: next });
  };

  const handleCreateCustomAgendaItem = (e) => {
    e.preventDefault();
    const title = customPointForm.title.trim();
    const summary = customPointForm.summary.trim() || title;
    if (title.length < 2) return;
    handleAddAgendaItem({
      source: 'MANUAL',
      type: 'OTRO',
      title,
      summary,
      isInformative: Boolean(customPointForm.isInformative),
      decision: null,
      votingMode: 'unanimidad',
    });
  };

  const handleAddAllPending = () => {
    if (!activeDraft) return;
    const organMatches = pendingQueue.filter(
      (p) => !usedPendingIds.has(p.id) && p.targetOrgan === activeDraft.organ,
    );
    const remaining =
      organMatches.length > 0
        ? organMatches
        : pendingQueue.filter((p) => !usedPendingIds.has(p.id));
    if (remaining.length === 0) return;
    const additions = remaining.map((p) => ({
      id: makeId(),
      source: 'PENDING',
      pendingItemId: p.id,
      type: p.type,
      title: p.title,
      summary: p.description || p.title,
      isInformative: p.type === 'CAMBIO_DATOS',
      decision: null,
      votingMode: 'unanimidad',
    }));
    setShowPicker(false);
    setPickerSearch('');
    setExpandedAgendaId(additions[0]?.id ?? null);
    persistDraft({ agendaItems: [...activeDraft.agendaItems, ...additions] });
  };

  const handleUpdateAgendaItem = (itemId, patch) => {
    if (!activeDraft) return;
    const next = activeDraft.agendaItems.map((it) =>
      it.id === itemId ? { ...it, ...patch } : it,
    );
    persistDraft({ agendaItems: next });
  };

  const handleRemoveAgendaItem = (itemId) => {
    if (!activeDraft) return;
    const next = activeDraft.agendaItems.filter((it) => it.id !== itemId);
    if (expandedAgendaId === itemId) {
      setExpandedAgendaId(next[0]?.id ?? null);
    }
    persistDraft({ agendaItems: next });
  };

  const handleApproveAllUnanimity = () => {
    if (!activeDraft) return;
    const next = activeDraft.agendaItems.map((it) =>
      it.isInformative
        ? it
        : { ...it, decision: 'APPROVED', votingMode: 'unanimidad' },
    );
    persistDraft({ agendaItems: next });
  };

  const handleConfirmMinute = async () => {
    if (!activeDraft) return;
    setSaving(true);
    setError('');
    try {
      const confirmed = await confirmGovernanceMinute(activeDraft.id);
      setShowReviewModal(false);
      setActiveDraft(null);
      setConfirmedModal(confirmed);
      refreshLists();
    } catch (err) {
      setShowReviewModal(false);
      setError(err?.message || 'No se pudo confirmar el acta.');
    } finally {
      setSaving(false);
    }
  };

  const usedPendingIds = new Set(
    (activeDraft?.agendaItems ?? []).map((i) => i.pendingItemId).filter(Boolean),
  );
  const availablePending = pendingQueue.filter((p) => !usedPendingIds.has(p.id));
  const matchingOrganPending = activeDraft
    ? availablePending.filter((p) => p.targetOrgan === activeDraft.organ)
    : availablePending;
  const searchNorm = pickerSearch.trim().toLowerCase();
  const filteredPending = availablePending.filter(
    (p) =>
      !searchNorm ||
      p.title.toLowerCase().includes(searchNorm) ||
      (p.description || '').toLowerCase().includes(searchNorm),
  );
  const filteredHabitual = HABITUAL_ITEMS.filter(
    (h) => !searchNorm || h.title.toLowerCase().includes(searchNorm),
  );
  const filteredModels = MODEL_ITEMS.filter(
    (m) => !searchNorm || m.title.toLowerCase().includes(searchNorm),
  );

  return (
    <AdminShell>
      <div className="gov-wrap">
        {!activeDraft ? (
          <>
            <header className="gov-header">
              <div>
                <h1>Creación de Actas</h1>
                <p className="gov-subtitle">
                  Redactá borradores en vivo con control de quórum estatutario y confirmación
                  irreversible antes de transcribir al libro rubricado.
                </p>
              </div>
              <div className="gov-actions">
                <Link to="/admin/contratos?tab=estatuto" className="gov-btn">
                  Guía del Estatuto
                </Link>
                <Link to="/admin/libros" className="gov-btn">
                  Ver Libros Asentados
                </Link>
                <button
                  type="button"
                  className="gov-btn gov-btn-primary"
                  onClick={() => setShowNewModal(true)}
                >
                  + Nueva acta
                </button>
              </div>
            </header>

            {error && <div className="gov-alert-banner is-error">{error}</div>}

            <section className="gov-card">
              <h3 className="gov-card-title">Borradores en curso</h3>
              {loading ? (
                <p className="gov-kpi-note">Cargando borradores...</p>
              ) : drafts.length === 0 ? (
                <p className="gov-kpi-note">
                  No hay borradores abiertos. Creá una «Nueva acta» para comenzar y traer tus{' '}
                  <strong>{pendingQueue.length}</strong> pendientes sin tratar.
                </p>
              ) : (
                <div className="gov-checklist">
                  {drafts.map((d) => (
                    <div
                      key={d.id}
                      className="gov-check-row"
                      style={{ justifyContent: 'space-between', alignItems: 'center' }}
                    >
                      <div>
                        <div className="gov-check-title">
                          {d.organ === 'CD'
                            ? 'Acta de Comisión Directiva (borrador)'
                            : `Acta de Asamblea ${d.assemblyType || ''} (borrador)`}
                        </div>
                        <div className="gov-check-desc">
                          {d.meetingDate} · {d.startTime} hs · {d.location} ·{' '}
                          {d.agendaItems.length} puntos cargados
                        </div>
                      </div>
                      <div className="gov-actions">
                        <button
                          type="button"
                          className="gov-btn gov-btn-primary"
                          onClick={() => {
                            setActiveDraft(d);
                            setEditorStep(1);
                            setExpandedAgendaId(d.agendaItems?.[0]?.id ?? null);
                          }}
                        >
                          Continuar borrador
                        </button>
                        <button
                          type="button"
                          className="gov-btn gov-btn-danger"
                          onClick={() => setDeleteTargetId(d.id)}
                        >
                          Borrar
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </>
        ) : (
          <>
            <header className="gov-header">
              <div>
                <h1>Acta en borrador</h1>
                <p className="gov-subtitle">
                  {activeDraft.meetingDate} · sin número hasta confirmar ·{' '}
                  {saving ? 'Guardando...' : 'Vista previa sincronizada'}
                </p>
              </div>
              <div className="gov-actions">
                <button
                  type="button"
                  className="gov-btn"
                  onClick={() => setActiveDraft(null)}
                >
                  Volver a Creación de actas
                </button>
                <button
                  type="button"
                  className="gov-btn gov-btn-danger"
                  onClick={() => setDeleteTargetId(activeDraft.id)}
                >
                  Borrar borrador
                </button>
              </div>
            </header>

            {error && <div className="gov-alert-banner is-error">{error}</div>}

            <div className="gov-split-editor">
              <div className="gov-editor-steps">
                {/* Barra de navegación por pasos (evita scroll vertical eterno) */}
                <nav className="gov-stepper" aria-label="Pasos del borrador">
                  {[
                    { step: 1, label: '1. Reunión' },
                    {
                      step: 2,
                      label: '2. Quórum',
                      badge: activeDraft.cdQuorum
                        ? activeDraft.cdQuorum.valid
                          ? `${activeDraft.cdQuorum.presentTitulares}/${activeDraft.cdQuorum.totalTitulares} OK`
                          : 'Sin quórum'
                        : activeDraft.assemblyQuorum
                          ? activeDraft.assemblyQuorum.valid
                            ? 'OK'
                            : 'Falta'
                          : null,
                      ok: activeDraft.cdQuorum?.valid ?? activeDraft.assemblyQuorum?.valid ?? true,
                    },
                    {
                      step: 3,
                      label: `3. Orden del día (${activeDraft.agendaItems.length})`,
                    },
                    {
                      step: 4,
                      label: '4. Cierre',
                      badge: activeDraft.endTime ? `${activeDraft.endTime} hs` : null,
                      ok: Boolean(activeDraft.endTime),
                    },
                  ].map((s) => (
                    <button
                      key={s.step}
                      type="button"
                      className={`gov-step-btn ${editorStep === s.step ? 'is-active' : ''}`}
                      onClick={() => setEditorStep(s.step)}
                    >
                      <span>{s.label}</span>
                      {s.badge && (
                        <span
                          className={`gov-badge ${
                            s.ok ? 'gov-badge-ok' : 'gov-badge-warn'
                          }`}
                        >
                          {s.badge}
                        </span>
                      )}
                    </button>
                  ))}
                </nav>

                {/* Paso 1: Fecha, lugar y modalidad */}
                {editorStep === 1 && (
                  <section className="gov-card">
                    <h3 className="gov-card-title">1. Fecha, lugar y modalidad</h3>
                    <div className="gov-form-grid">
                      <div className="gov-field">
                        <label>Fecha</label>
                        <input
                          type="date"
                          value={activeDraft.meetingDate}
                          onChange={(e) => persistDraft({ meetingDate: e.target.value })}
                        />
                      </div>
                      <div className="gov-field">
                        <label htmlFor="start-time-hour">Hora inicio (24 hs)</label>
                        <Time24Select
                          idPrefix="start-time"
                          value={activeDraft.startTime}
                          onChange={(next) => next && persistDraft({ startTime: next })}
                        />
                      </div>
                      <div className="gov-field">
                        <label>Lugar</label>
                        <input
                          value={activeDraft.location}
                          onBlur={(e) => persistDraft({ location: e.target.value })}
                          onChange={(e) =>
                            setActiveDraft({ ...activeDraft, location: e.target.value })
                          }
                        />
                      </div>
                    </div>
                    {activeDraft.isRemote && (
                      <div className="gov-form-grid">
                        <div className="gov-field">
                          <label>Medio de acceso (Art. 27) *</label>
                          <input
                            value={activeDraft.accessMedium || ''}
                            placeholder="Ej. Google Meet enviado en convocatoria"
                            onBlur={(e) => persistDraft({ accessMedium: e.target.value })}
                            onChange={(e) =>
                              setActiveDraft({ ...activeDraft, accessMedium: e.target.value })
                            }
                          />
                        </div>
                        <div className="gov-field">
                          <label>URL de grabación (obligatoria 5 años) *</label>
                          <input
                            type="url"
                            value={activeDraft.recordingUrl || ''}
                            placeholder="https://drive.google.com/..."
                            onBlur={(e) => persistDraft({ recordingUrl: e.target.value })}
                            onChange={(e) =>
                              setActiveDraft({ ...activeDraft, recordingUrl: e.target.value })
                            }
                          />
                        </div>
                      </div>
                    )}
                    {activeDraft.organ === 'ASAMBLEA' && activeDraft.assemblySchedule && (
                      <div
                        className="gov-alert-banner"
                        style={{ display: 'flex', flexDirection: 'column', gap: 4 }}
                      >
                        <strong>Cronograma estatutario de Asamblea (Arts. 23° y 26°):</strong>
                        <span>
                          • Convocatoria + exhibición de Padrón y Balance (-20 días):{' '}
                          <strong>{activeDraft.assemblySchedule.latestNoticeDate}</strong>
                        </span>
                        <span>
                          • Límite presentación de listas (-10 días · oficialización 48 hs):{' '}
                          <strong>{activeDraft.assemblySchedule.listsDeadlineDate}</strong>
                        </span>
                        <span>
                          • Límite reclamos al padrón (-5 días · resolución CD en 2 días):{' '}
                          <strong>{activeDraft.assemblySchedule.padronClaimsDeadlineDate}</strong>
                        </span>
                      </div>
                    )}
                    <div className="gov-step-footer">
                      <span className="gov-kpi-note">Paso 1 de 4</span>
                      <button
                        type="button"
                        className="gov-btn gov-btn-primary"
                        onClick={() => setEditorStep(2)}
                      >
                        Siguiente: Asistencia y Quórum →
                      </button>
                    </div>
                  </section>
                )}

                {/* Paso 2: Asistencia & Quórum en vivo */}
                {editorStep === 2 && (
                  <section className="gov-card">
                    <div className="gov-header">
                      <h3 className="gov-card-title">2. Asistencia y Quórum</h3>
                      <div className="gov-actions">
                        <button
                          type="button"
                          className="gov-btn"
                          disabled={saving}
                          onClick={handleSyncAuthorities}
                        >
                          Sincronizar autoridades
                        </button>
                        {activeDraft.cdQuorum && (
                          <span
                            className={`gov-badge ${
                              activeDraft.cdQuorum.valid ? 'gov-badge-ok' : 'gov-badge-danger'
                            }`}
                          >
                            {activeDraft.cdQuorum.presentTitulares} de{' '}
                            {activeDraft.cdQuorum.totalTitulares} titulares{' '}
                            {activeDraft.cdQuorum.valid ? '· Quórum OK' : '· Sin quórum'}
                          </span>
                        )}
                        {activeDraft.assemblyQuorum && (
                          <span
                            className={`gov-badge ${
                              activeDraft.assemblyQuorum.valid ? 'gov-badge-ok' : 'gov-badge-danger'
                            }`}
                          >
                            {activeDraft.assemblyQuorum.callType === 'SECOND_CALL'
                              ? '2da conv. (+30m)'
                              : '1ra conv.'}{' '}
                            · {activeDraft.assemblyQuorum.presentVotingMembers} presentes{' '}
                            {activeDraft.assemblyQuorum.valid ? '· Quórum OK' : '· Sin quórum'}
                          </span>
                        )}
                      </div>
                    </div>
                    {activeDraft.organ === 'ASAMBLEA' && (
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                        <div className="gov-form-grid">
                          <div className="gov-field">
                            <label>Convocatoria (Art. 24°)</label>
                            <select
                              value={activeDraft.assemblyCallType || 'FIRST_CALL'}
                              onChange={(e) =>
                                persistDraft({ assemblyCallType: e.target.value })
                              }
                            >
                              <option value="FIRST_CALL">
                                1ra convocatoria (mayoría absoluta)
                              </option>
                              <option value="SECOND_CALL">
                                2da convocatoria (+30 min, con los presentes)
                              </option>
                            </select>
                          </div>
                          <div className="gov-field">
                            <label>Socios con derecho a voto presentes</label>
                            <input
                              type="number"
                              min="0"
                              value={activeDraft.assemblyPresentCount ?? ''}
                              placeholder="Ej: 12"
                              onChange={(e) => {
                                const raw = e.target.value;
                                const val = raw === '' ? null : Number(raw);
                                setActiveDraft({ ...activeDraft, assemblyPresentCount: val });
                              }}
                              onBlur={(e) => {
                                const raw = e.target.value;
                                const val = raw === '' ? null : Number(raw);
                                persistDraft({ assemblyPresentCount: val });
                              }}
                            />
                          </div>
                        </div>
                        {activeDraft.assemblyQuorum && !activeDraft.assemblyQuorum.valid && (
                          <div className="gov-alert-banner is-error">
                            {activeDraft.assemblyQuorum.reason}
                          </div>
                        )}
                        <div className="gov-alert-banner">
                          <strong>Recordatorio Art. 25° y 26°:</strong> Miembros de CD y Fiscalización
                          se abstienen en asuntos de su gestión (Memoria y Balance). En elecciones, el
                          voto es secreto y directo; no se admite voto por poder.
                        </div>
                      </div>
                    )}
                    {activeDraft.cdQuorum && !activeDraft.cdQuorum.valid && (
                      <div className="gov-alert-banner is-error">
                        {activeDraft.cdQuorum.reason}
                      </div>
                    )}
                    {activeDraft.attendees.length === 0 ? (
                      <p className="gov-kpi-note">
                        No hay autoridades cargadas. Registralas primero en{' '}
                        <Link to="/admin/autoridades">Autoridades</Link>.
                      </p>
                    ) : (
                      <div className="gov-attendees-grid">
                        {activeDraft.attendees.map((att, idx) => (
                          <label key={`${att.fullName}-${idx}`} className="gov-check-row">
                            <input
                              type="checkbox"
                              checked={att.present}
                              onChange={() => handleToggleAttendee(idx)}
                            />
                            <div>
                              <div className="gov-check-title">{att.fullName}</div>
                              <div className="gov-check-desc">
                                {att.role.replace(/_/g, ' ')}
                                {att.role === 'REVISOR_CUENTAS'
                                  ? ' · Voz sin quórum CD (Art. 14)'
                                  : ''}
                              </div>
                            </div>
                          </label>
                        ))}
                      </div>
                    )}
                    <div className="gov-step-footer">
                      <button
                        type="button"
                        className="gov-btn"
                        onClick={() => setEditorStep(1)}
                      >
                        ← Reunión
                      </button>
                      <button
                        type="button"
                        className="gov-btn gov-btn-primary"
                        onClick={() => setEditorStep(3)}
                      >
                        Siguiente: Orden del día →
                      </button>
                    </div>
                  </section>
                )}

                {/* Paso 3: Orden del día (Acordeón + scroll interno + Modal picker) */}
                {editorStep === 3 && (
                  <section className="gov-card">
                    <div className="gov-header">
                      <div>
                        <h3 className="gov-card-title">3. Orden del día</h3>
                        <p className="gov-kpi-note" style={{ marginTop: 2 }}>
                          {activeDraft.agendaItems.length} puntos cargados ·{' '}
                          {matchingOrganPending.length > 0
                            ? `${matchingOrganPending.length} pendientes listos para incorporar`
                            : 'Todo sincronizado'}
                        </p>
                      </div>
                      <div className="gov-actions">
                        {matchingOrganPending.length > 0 && (
                          <button
                            type="button"
                            className="gov-btn"
                            onClick={handleAddAllPending}
                          >
                            + Traer pendientes ({matchingOrganPending.length})
                          </button>
                        )}
                        <button
                          type="button"
                          className="gov-btn gov-btn-primary"
                          onClick={() => {
                            setPickerSearch('');
                            setPickerMode('LIST');
                            setCustomPointForm({ title: '', summary: '', isInformative: false });
                            setShowPicker(true);
                          }}
                        >
                          + Agregar punto
                        </button>
                        {activeDraft.agendaItems.length > 0 && (
                          <button
                            type="button"
                            className="gov-btn"
                            onClick={handleApproveAllUnanimity}
                          >
                            Aprobar todo
                          </button>
                        )}
                      </div>
                    </div>

                    {activeDraft.agendaItems.length === 0 ? (
                      <div className="gov-alert-banner">
                        Todavía no agregaste puntos al Orden del Día. Usá{' '}
                        <strong>«+ Agregar punto»</strong>
                        {matchingOrganPending.length > 0
                          ? ` o «+ Traer pendientes (${matchingOrganPending.length})» para cargar todos juntos.`
                          : '.'}
                      </div>
                    ) : (
                      <div className="gov-agenda-list">
                        {activeDraft.agendaItems.map((item, idx) => {
                          const isExpanded = expandedAgendaId === item.id;
                          return (
                            <div
                              key={item.id}
                              className={`gov-agenda-item ${isExpanded ? 'is-expanded' : ''}`}
                            >
                              <div className="gov-agenda-head">
                                <button
                                  type="button"
                                  className="gov-agenda-toggle"
                                  aria-expanded={isExpanded}
                                  onClick={() =>
                                    setExpandedAgendaId((prev) =>
                                      prev === item.id ? null : item.id,
                                    )
                                  }
                                >
                                  <span className="gov-agenda-chevron">
                                    {isExpanded ? '▾' : '▸'}
                                  </span>
                                  <strong className="gov-agenda-title">
                                    {idx + 1}) {item.title}
                                  </strong>
                                </button>
                                <div className="gov-actions" style={{ flexWrap: 'nowrap' }}>
                                  <span
                                    className={`gov-badge ${
                                      item.isInformative
                                        ? 'gov-badge-neutral'
                                        : item.decision === 'APPROVED'
                                          ? 'gov-badge-ok'
                                          : item.decision === 'REJECTED'
                                            ? 'gov-badge-danger'
                                            : 'gov-badge-warn'
                                    }`}
                                  >
                                    {item.isInformative
                                      ? 'Informe'
                                      : item.decision === 'APPROVED'
                                        ? 'Aprobado'
                                        : item.decision === 'REJECTED'
                                          ? 'Rechazado'
                                          : 'Sin votar'}
                                  </span>
                                  {!isExpanded && !item.isInformative && item.decision !== 'APPROVED' && (
                                    <button
                                      type="button"
                                      className="gov-btn gov-btn-sm"
                                      title="Aprobar por unanimidad"
                                      onClick={() =>
                                        handleUpdateAgendaItem(item.id, {
                                          decision: 'APPROVED',
                                          votingMode: item.votingMode || 'unanimidad',
                                        })
                                      }
                                    >
                                      ✓ Aprobar
                                    </button>
                                  )}
                                  {!isExpanded && (
                                    <button
                                      type="button"
                                      className="gov-btn gov-btn-sm"
                                      onClick={() => setExpandedAgendaId(item.id)}
                                    >
                                      Editar
                                    </button>
                                  )}
                                </div>
                              </div>

                              {isExpanded && (
                                <div className="gov-agenda-body">
                                  <div className="gov-field">
                                    <label htmlFor={`agenda-title-${item.id}`}>Título del punto</label>
                                    <input
                                      id={`agenda-title-${item.id}`}
                                      type="text"
                                      minLength={2}
                                      maxLength={220}
                                      value={item.title}
                                      onChange={(e) =>
                                        setActiveDraft({
                                          ...activeDraft,
                                          agendaItems: activeDraft.agendaItems.map((it) =>
                                            it.id === item.id ? { ...it, title: e.target.value } : it,
                                          ),
                                        })
                                      }
                                      onBlur={(e) => {
                                        const nextTitle = e.target.value.trim();
                                        if (nextTitle.length >= 2) {
                                          handleUpdateAgendaItem(item.id, { title: nextTitle });
                                        }
                                      }}
                                    />
                                  </div>
                                  <textarea
                                    rows={3}
                                    className="gov-agenda-textarea"
                                    placeholder="Describí brevemente lo resuelto o informado en este punto..."
                                    value={item.summary}
                                    onChange={(e) =>
                                      setActiveDraft({
                                        ...activeDraft,
                                        agendaItems: activeDraft.agendaItems.map((it) =>
                                          it.id === item.id ? { ...it, summary: e.target.value } : it,
                                        ),
                                      })
                                    }
                                    onBlur={(e) =>
                                      handleUpdateAgendaItem(item.id, { summary: e.target.value })
                                    }
                                  />

                                  <div
                                    className="gov-actions"
                                    style={{ width: '100%', justifyContent: 'space-between' }}
                                  >
                                    {!item.isInformative ? (
                                      <div className="gov-actions">
                                        <button
                                          type="button"
                                          className={`gov-btn gov-btn-sm ${item.decision === 'APPROVED' ? 'gov-btn-primary' : ''}`}
                                          onClick={() =>
                                            handleUpdateAgendaItem(item.id, {
                                              decision: 'APPROVED',
                                              votingMode: item.votingMode || 'unanimidad',
                                            })
                                          }
                                        >
                                          Aprobado
                                        </button>
                                        <button
                                          type="button"
                                          className={`gov-btn gov-btn-sm ${item.decision === 'REJECTED' ? 'gov-btn-danger' : ''}`}
                                          onClick={() =>
                                            handleUpdateAgendaItem(item.id, {
                                              decision: 'REJECTED',
                                              votingMode: item.votingMode || 'mayoría',
                                            })
                                          }
                                        >
                                          Rechazado
                                        </button>
                                        <input
                                          className="gov-agenda-vote-input"
                                          value={item.votingMode || 'unanimidad'}
                                          aria-label="Modalidad de votación"
                                          onBlur={(e) =>
                                            handleUpdateAgendaItem(item.id, {
                                              votingMode: e.target.value,
                                            })
                                          }
                                          onChange={(e) =>
                                            setActiveDraft({
                                              ...activeDraft,
                                              agendaItems: activeDraft.agendaItems.map((it) =>
                                                it.id === item.id
                                                  ? { ...it, votingMode: e.target.value }
                                                  : it,
                                              ),
                                            })
                                          }
                                        />
                                      </div>
                                    ) : (
                                      <span className="gov-kpi-note">Es un informe: no se vota.</span>
                                    )}
                                    <div className="gov-actions">
                                      <button
                                        type="button"
                                        className="gov-btn gov-btn-sm"
                                        onClick={() => setExpandedAgendaId(null)}
                                      >
                                        Contraer
                                      </button>
                                      <button
                                        type="button"
                                        className="gov-btn gov-btn-danger gov-btn-sm"
                                        onClick={() => handleRemoveAgendaItem(item.id)}
                                      >
                                        Quitar
                                      </button>
                                    </div>
                                  </div>
                                </div>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    )}

                    <div className="gov-step-footer">
                      <button
                        type="button"
                        className="gov-btn"
                        onClick={() => setEditorStep(2)}
                      >
                        ← Quórum
                      </button>
                      <button
                        type="button"
                        className="gov-btn gov-btn-primary"
                        onClick={() => setEditorStep(4)}
                      >
                        Siguiente: Cierre y confirmación →
                      </button>
                    </div>
                  </section>
                )}

                {/* Paso 4: Cierre y confirmación irreversible */}
                {editorStep === 4 && (
                  <section className="gov-card">
                    <h3 className="gov-card-title">4. Cierre de la sesión</h3>
                    <div className="gov-field">
                      <label htmlFor="end-time-hour">Hora de cierre (formato 24 hs) *</label>
                      <div className="gov-time-row">
                        <Time24Select
                          idPrefix="end-time"
                          value={activeDraft.endTime}
                          fallbackHour={(activeDraft.startTime || '19:00').split(':')[0] || '19'}
                          allowEmpty
                          onChange={(next) => persistDraft({ endTime: next })}
                        />
                        <div className="gov-actions">
                          <button
                            type="button"
                            className="gov-btn gov-btn-sm"
                            onClick={() => {
                              const [sh = '18', sm = '00'] = (activeDraft.startTime || '18:00').split(':');
                              const nextH = String((Number(sh) + 1) % 24).padStart(2, '0');
                              persistDraft({ endTime: `${nextH}:${sm}` });
                            }}
                          >
                            +1 h desde inicio
                          </button>
                          <button
                            type="button"
                            className="gov-btn gov-btn-sm"
                            onClick={() => {
                              const now = new Date();
                              const hh = String(now.getHours()).padStart(2, '0');
                              const mm = String(now.getMinutes()).padStart(2, '0');
                              persistDraft({ endTime: `${hh}:${mm}` });
                            }}
                          >
                            Hora actual
                          </button>
                        </div>
                      </div>
                    </div>
                    <div className="gov-step-footer">
                      <button
                        type="button"
                        className="gov-btn"
                        onClick={() => setEditorStep(3)}
                      >
                        ← Orden del día
                      </button>
                      <button
                        type="button"
                        className="gov-btn gov-btn-primary"
                        disabled={saving}
                        onClick={() => setShowReviewModal(true)}
                      >
                        Revisar y confirmar acta
                      </button>
                    </div>
                  </section>
                )}
              </div>

              {/* Preview vivo en formato papel */}
              <aside className="gov-paper-col">
                <div className="gov-paper-banner">Borrador — no copiar al libro</div>
                <MinutePaperPreview
                  renderedText={activeDraft.renderedText}
                  attendees={activeDraft.attendees}
                />
              </aside>
            </div>
          </>
        )}

        {/* Modal Nueva Acta */}
        {showNewModal && (
          <div className="gov-modal-backdrop" role="dialog" aria-modal="true">
            <form className="gov-modal-card" onSubmit={handleCreateDraft}>
              <h2 style={{ margin: 0 }}>Nueva acta</h2>
              <div className="gov-form-grid">
                <div className="gov-field">
                  <label>Órgano</label>
                  <select
                    value={newForm.organ}
                    onChange={(e) => setNewForm({ ...newForm, organ: e.target.value })}
                  >
                    <option value="CD">Comisión Directiva</option>
                    <option value="ASAMBLEA">Asamblea</option>
                  </select>
                </div>
                {newForm.organ === 'ASAMBLEA' && (
                  <div className="gov-field">
                    <label>Tipo de Asamblea</label>
                    <select
                      value={newForm.assemblyType}
                      onChange={(e) => setNewForm({ ...newForm, assemblyType: e.target.value })}
                    >
                      <option value="ORDINARIA">Ordinaria</option>
                      <option value="EXTRAORDINARIA">Extraordinaria</option>
                    </select>
                  </div>
                )}
                <div className="gov-field">
                  <label>Fecha *</label>
                  <input
                    type="date"
                    required
                    value={newForm.meetingDate}
                    onChange={(e) => setNewForm({ ...newForm, meetingDate: e.target.value })}
                  />
                </div>
                <div className="gov-field">
                  <label htmlFor="new-start-hour">Hora inicio (24 hs) *</label>
                  <Time24Select
                    idPrefix="new-start"
                    value={newForm.startTime}
                    onChange={(next) => next && setNewForm({ ...newForm, startTime: next })}
                  />
                </div>
              </div>
              <div className="gov-field">
                <label>Lugar *</label>
                <input
                  required
                  value={newForm.location}
                  onChange={(e) => setNewForm({ ...newForm, location: e.target.value })}
                />
              </div>
              <label className="gov-check-row">
                <input
                  type="checkbox"
                  checked={newForm.isRemote}
                  onChange={(e) => setNewForm({ ...newForm, isRemote: e.target.checked })}
                />
                <span>Reunión a distancia (audio y video simultáneo · Art. 27)</span>
              </label>
              {newForm.isRemote && (
                <div className="gov-field">
                  <label>Medio de acceso informado en convocatoria</label>
                  <input
                    placeholder="Ej. Google Meet / Zoom"
                    value={newForm.accessMedium}
                    onChange={(e) => setNewForm({ ...newForm, accessMedium: e.target.value })}
                  />
                </div>
              )}
              <div className="gov-actions" style={{ justifyContent: 'flex-end' }}>
                <button
                  type="button"
                  className="gov-btn"
                  onClick={() => setShowNewModal(false)}
                >
                  Cancelar
                </button>
                <button type="submit" className="gov-btn gov-btn-primary">
                  Crear borrador
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Modal Revisar y Confirmar Acta (irreversible) */}
        {showReviewModal && activeDraft && (
          <div className="gov-modal-backdrop" role="dialog" aria-modal="true">
            <div className="gov-modal-card" style={{ width: 'min(760px, 100%)', maxHeight: '90vh', overflowY: 'auto' }}>
              <div className="gov-header">
                <div>
                  <h2 style={{ margin: 0 }}>Revisar y confirmar acta</h2>
                  <p className="gov-subtitle">
                    {activeDraft.organ === 'CD'
                      ? 'Acta de Comisión Directiva'
                      : `Acta de Asamblea ${activeDraft.assemblyType || ''}`}{' '}
                    · {activeDraft.meetingDate} · {activeDraft.startTime} a{' '}
                    {activeDraft.endTime || 'sin hora de cierre'} hs
                  </p>
                </div>
                {activeDraft.cdQuorum && (
                  <span
                    className={`gov-badge ${
                      activeDraft.cdQuorum.valid ? 'gov-badge-ok' : 'gov-badge-danger'
                    }`}
                  >
                    Quórum: {activeDraft.cdQuorum.presentTitulares}/{activeDraft.cdQuorum.totalTitulares}
                  </span>
                )}
              </div>

              <div className="gov-alert-banner">
                <strong>Acción irreversible:</strong> al confirmar, el acta recibirá su número
                correlativo definitivo, quedará <strong>inmutable</strong> (no podrá editarse ni
                borrarse) y se aplicarán automáticamente los{' '}
                <strong>
                  {activeDraft.agendaItems.filter((i) => i.pendingItemId).length} pendientes
                </strong>{' '}
                vinculados.
              </div>

              <MinutePaperPreview
                renderedText={activeDraft.renderedText}
                attendees={activeDraft.attendees}
                maxHeight="44vh"
              />

              <div className="gov-actions" style={{ justifyContent: 'flex-end' }}>
                <button
                  type="button"
                  className="gov-btn"
                  disabled={saving}
                  onClick={() => setShowReviewModal(false)}
                >
                  Seguir editando
                </button>
                <button
                  type="button"
                  className="gov-btn gov-btn-primary"
                  disabled={saving}
                  onClick={handleConfirmMinute}
                >
                  {saving ? 'Numerando acta...' : 'Confirmar y numerar acta'}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Modal Eliminar Borrador */}
        {deleteTargetId && (
          <div className="gov-modal-backdrop" role="dialog" aria-modal="true">
            <div className="gov-modal-card">
              <h2 style={{ margin: 0 }}>Eliminar borrador</h2>
              <p className="gov-kpi-note">
                Este borrador todavía no fue numerado ni asentado en ningún libro. ¿Querés
                eliminarlo?
              </p>
              <div className="gov-actions" style={{ justifyContent: 'flex-end' }}>
                <button
                  type="button"
                  className="gov-btn"
                  onClick={() => setDeleteTargetId(null)}
                >
                  Cancelar
                </button>
                <button
                  type="button"
                  className="gov-btn gov-btn-danger"
                  onClick={() => handleDeleteDraft(deleteTargetId)}
                >
                  Sí, eliminar borrador
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Modal post-confirmación */}
        {confirmedModal && (
          <div className="gov-modal-backdrop" role="dialog" aria-modal="true">
            <div className="gov-modal-card">
              <h2 style={{ margin: 0 }}>
                Acta de {confirmedModal.organ === 'CD' ? 'Comisión Directiva' : 'Asamblea'} N°{' '}
                {confirmedModal.number} confirmada
              </h2>
              <div className="gov-alert-banner">
                <strong>RECORDÁ</strong> que el acta debés descargarla, copiarla al libro rubricado
                y firmarla (Presidente + Secretario). Una vez firmada, subí el escaneo y los folios
                desde <strong>Libros Rubricados</strong>.
              </div>
              <div className="gov-actions" style={{ justifyContent: 'flex-end' }}>
                <a
                  href={getMinutePdfUrl(confirmedModal.id)}
                  target="_blank"
                  rel="noreferrer"
                  className="gov-btn"
                >
                  Descargar PDF del acta
                </a>
                <button
                  type="button"
                  className="gov-btn gov-btn-primary"
                  onClick={() => setConfirmedModal(null)}
                >
                  Entendido
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Modal Agregar punto al Orden del Día (con buscador + tema libre + scroll interno) */}
        <AdminDialog
          open={showPicker && Boolean(activeDraft)}
          onClose={() => {
            setShowPicker(false);
            setPickerMode('LIST');
          }}
          title={
            pickerMode === 'CUSTOM'
              ? 'Cargar tema libre / nueva actividad'
              : 'Agregar punto al Orden del Día'
          }
        >
          {pickerMode === 'CUSTOM' ? (
            <form className="admin-form-grid" onSubmit={handleCreateCustomAgendaItem}>
              <div className="admin-field admin-field-full">
                <label htmlFor="custom-point-title" className="admin-label">
                  Título del punto *
                </label>
                <input
                  id="custom-point-title"
                  type="text"
                  required
                  minLength={2}
                  maxLength={220}
                  className="admin-input"
                  placeholder="Ej: Renovación de contrato de sede / Jornada abierta de orientación..."
                  value={customPointForm.title}
                  onChange={(e) =>
                    setCustomPointForm((p) => ({ ...p, title: e.target.value }))
                  }
                />
              </div>
              <div className="admin-field admin-field-full">
                <label htmlFor="custom-point-summary" className="admin-label">
                  Detalle o exposición para el acta *
                </label>
                <textarea
                  id="custom-point-summary"
                  rows={4}
                  required
                  minLength={3}
                  maxLength={4000}
                  className="admin-textarea"
                  placeholder="Describí lo expuesto por Presidencia/Secretaría o la moción sometida a consideración..."
                  value={customPointForm.summary}
                  onChange={(e) =>
                    setCustomPointForm((p) => ({ ...p, summary: e.target.value }))
                  }
                />
              </div>
              <div className="admin-field admin-field-full">
                <label className="gov-check-row">
                  <input
                    type="checkbox"
                    checked={customPointForm.isInformative}
                    onChange={(e) =>
                      setCustomPointForm((p) => ({ ...p, isInformative: e.target.checked }))
                    }
                  />
                  <span>Es un punto meramente informativo (no requiere votación)</span>
                </label>
              </div>
              <div className="admin-dialog-actions">
                <button
                  type="button"
                  className="admin-btn admin-btn-outline"
                  onClick={() => setPickerMode('LIST')}
                >
                  ← Volver al listado
                </button>
                <button type="submit" className="admin-btn admin-btn-primary">
                  Agregar al Orden del Día
                </button>
              </div>
            </form>
          ) : (
            <div className="admin-form-grid">
              <div className="admin-field admin-field-full">
                <label htmlFor="acta-picker-search" className="admin-label">
                  Buscar pendiente o plantilla
                </label>
                <input
                  id="acta-picker-search"
                  type="search"
                  className="admin-input"
                  placeholder="Filtrar por socio, cuota, gasto o título..."
                  value={pickerSearch}
                  onChange={(e) => setPickerSearch(e.target.value)}
                />
              </div>

              <div className="admin-field admin-field-full" style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                <button
                  type="button"
                  className="admin-btn admin-btn-outline"
                  style={{ flex: '1 1 220px', justifyContent: 'center' }}
                  onClick={() => setPickerMode('CUSTOM')}
                >
                  + Escribir tema libre / nueva actividad
                </button>
                {matchingOrganPending.length > 0 && (
                  <button
                    type="button"
                    className="admin-btn admin-btn-primary"
                    style={{ flex: '1 1 220px', justifyContent: 'center' }}
                    onClick={handleAddAllPending}
                  >
                    + Traer pendientes ({matchingOrganPending.length})
                  </button>
                )}
              </div>

              <div className="admin-field admin-field-full">
                <div className="gov-agenda-picker" style={{ maxHeight: '340px' }}>
                  <div className="gov-picker-group-title">
                    Pendientes ({filteredPending.length})
                  </div>
                  {filteredPending.length === 0 ? (
                    <p className="gov-kpi-note" style={{ margin: '0.25rem 0.5rem' }}>
                      Sin pendientes disponibles. Podés elegir una plantilla o «Escribir tema libre».
                    </p>
                  ) : (
                    filteredPending.map((p) => (
                      <button
                        key={p.id}
                        type="button"
                        className="gov-picker-item"
                        onClick={() =>
                          handleAddAgendaItem({
                            source: 'PENDING',
                            pendingItemId: p.id,
                            type: p.type,
                            title: p.title,
                            summary: p.description || p.title,
                            isInformative: p.type === 'CAMBIO_DATOS',
                            decision: null,
                            votingMode: 'unanimidad',
                          })
                        }
                      >
                        <strong>{p.title}</strong> ({p.targetOrgan})
                      </button>
                    ))
                  )}

                  {filteredHabitual.length > 0 && (
                    <>
                      <div className="gov-picker-group-title">Temas habituales</div>
                      {filteredHabitual.map((h) => (
                        <button
                          key={h.title}
                          type="button"
                          className="gov-picker-item"
                          onClick={() =>
                            handleAddAgendaItem({
                              source: 'HABITUAL',
                              ...h,
                              decision: null,
                              votingMode: 'unanimidad',
                            })
                          }
                        >
                          {h.title}
                        </button>
                      ))}
                    </>
                  )}

                  {filteredModels.length > 0 && (
                    <>
                      <div className="gov-picker-group-title">Modelos del Estatuto</div>
                      {filteredModels.map((m) => (
                        <button
                          key={m.title}
                          type="button"
                          className="gov-picker-item"
                          onClick={() =>
                            handleAddAgendaItem({
                              source: 'MODELO',
                              ...m,
                              decision: null,
                              votingMode: 'unanimidad',
                            })
                          }
                        >
                          {m.title}
                        </button>
                      ))}
                    </>
                  )}
                </div>
              </div>
            </div>
          )}
        </AdminDialog>
      </div>
    </AdminShell>
  );
}
