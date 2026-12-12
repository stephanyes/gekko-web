import { useCallback, useEffect, useState } from 'react';
import AdminShell from '../../components/AdminShell';
import AdminDialog from '../../components/AdminDialog';
import {
  appealGovernanceSanction,
  completeGovernanceSanction,
  createGovernanceMember,
  createGovernanceSanction,
  exportCleanIgjPadron,
  getGovernanceMembersSyncStatus,
  importGovernanceMembersFromSocios,
  listGovernanceCategories,
  listGovernanceMembers,
  listGovernanceSanctions,
  requestGovernanceMemberChange,
  requestGovernanceMemberLeave,
} from '../../api/governance';
import './AdminGovernance.css';

const STATUS_LABELS = {
  ACTIVE: 'Activo',
  PENDING_CD: 'Pendiente CD',
  SUSPENDED: 'Suspendido',
  INACTIVE: 'Dado de baja',
};

export function PadronIgjPanel({ embedded = false }) {
  const [members, setMembers] = useState([]);
  const [categories, setCategories] = useState([]);
  const [syncStatus, setSyncStatus] = useState(null);
  const [tab, setTab] = useState('ALL');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [feedback, setFeedback] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [sanctions, setSanctions] = useState([]);
  const [showSanctionForm, setShowSanctionForm] = useState(false);
  const [sanctionForm, setSanctionForm] = useState({
    memberId: '',
    type: 'AMONESTACION',
    reason: '',
    priorDefenseRecorded: false,
    suspensionDays: 30,
    notifiedAt: new Date().toISOString().slice(0, 10),
  });
  const [signers, setSigners] = useState({ secretario: 'Secretario/a', tesorero: 'Tesorero/a' });

  // Modales propios (reemplazan window.prompt y habilitan edición / sanciones)
  const [editModalMember, setEditModalMember] = useState(null);
  const [editForm, setEditForm] = useState({ address: '', email: '', categoryId: '' });
  const [editSubmitting, setEditSubmitting] = useState(false);

  const [leaveModalMember, setLeaveModalMember] = useState(null);
  const [leaveReason, setLeaveReason] = useState('Renuncia voluntaria');
  const [leaveSubmitting, setLeaveSubmitting] = useState(false);

  const [appealModalSanction, setAppealModalSanction] = useState(null);
  const [appealNotes, setAppealNotes] = useState('');
  const [appealSubmitting, setAppealSubmitting] = useState(false);

  const [completeModalSanction, setCompleteModalSanction] = useState(null);
  const [completeSubmitting, setCompleteSubmitting] = useState(false);

  const [form, setForm] = useState({
    fullName: '',
    dni: '',
    address: '',
    email: '',
    nationality: 'Argentina',
    maritalStatus: '',
    birthDate: '',
    categoryId: '',
  });

  const loadData = useCallback(async () => {
    try {
      const [list, cats, sync, sancList] = await Promise.all([
        listGovernanceMembers({
          status: tab === 'ALL' ? undefined : tab,
          search: search.trim() || undefined,
        }),
        listGovernanceCategories(),
        getGovernanceMembersSyncStatus(),
        listGovernanceSanctions().catch(() => []),
      ]);
      setMembers(list);
      setCategories(cats.filter((c) => c.habilitada));
      setSyncStatus(sync);
      setSanctions(Array.isArray(sancList) ? sancList : []);
      setForm((prev) => ({
        ...prev,
        categoryId: prev.categoryId || cats.find((c) => c.habilitada)?.id || '',
      }));
      setError('');
    } catch (err) {
      setError(err?.message || 'No se pudo cargar el padrón societario.');
    } finally {
      setLoading(false);
    }
  }, [tab, search]);

  useEffect(() => {
    let active = true;
    Promise.all([
      listGovernanceMembers({
        status: tab === 'ALL' ? undefined : tab,
        search: search.trim() || undefined,
      }),
      listGovernanceCategories(),
      getGovernanceMembersSyncStatus(),
      listGovernanceSanctions().catch(() => []),
    ])
      .then(([list, cats, sync, sancList]) => {
        if (!active) return;
        setMembers(list);
        setCategories(cats.filter((c) => c.habilitada));
        setSyncStatus(sync);
        setSanctions(Array.isArray(sancList) ? sancList : []);
        setForm((prev) => ({
          ...prev,
          categoryId: prev.categoryId || cats.find((c) => c.habilitada)?.id || '',
        }));
        setError('');
      })
      .catch((err) => {
        if (!active) return;
        setError(err?.message || 'No se pudo cargar el padrón societario.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [tab, search]);

  const handleCreate = async (e) => {
    e.preventDefault();
    setError('');
    setFeedback('');
    try {
      const created = await createGovernanceMember({
        ...form,
        maritalStatus: form.maritalStatus || undefined,
        birthDate: form.birthDate || undefined,
      });
      setFeedback(
        `Asociado N° ${created.memberNumber} (${created.fullName}) registrado como Pendiente de Aprobación CD y agregado a la bandeja de Pendientes.`,
      );
      setShowForm(false);
      setForm((prev) => ({
        ...prev,
        fullName: '',
        dni: '',
        address: '',
        email: '',
        maritalStatus: '',
        birthDate: '',
      }));
      loadData();
    } catch (err) {
      setError(err?.message || 'No se pudo crear el asociado.');
    }
  };

  const handleImportSocios = async () => {
    setError('');
    setFeedback('');
    try {
      const res = await importGovernanceMembersFromSocios();
      setFeedback(
        res.importedCount > 0
          ? `Se importaron ${res.importedCount} socios (sin datos clínicos ni REPROCANN) como Pendientes de Aprobación CD.`
          : 'Todos los socios operativos ya estaban vinculados al padrón IGJ.',
      );
      loadData();
    } catch (err) {
      setError(err?.message || 'No se pudo importar desde socios.');
    }
  };

  const handleExportCsv = async () => {
    setError('');
    try {
      const exported = await exportCleanIgjPadron();
      setSigners(exported.signers);
      const blob = new Blob([`\uFEFF${exported.csv}`], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `gekko-padron-igj-${new Date().toISOString().slice(0, 10)}.csv`;
      a.click();
      URL.revokeObjectURL(url);
    } catch (err) {
      setError(err?.message || 'No se pudo exportar el padrón limpio IGJ.');
    }
  };

  const handlePrint = async () => {
    try {
      const exported = await exportCleanIgjPadron();
      setSigners(exported.signers);
    } catch {
      // Fallback to default signer labels
    }
    window.print();
  };

  const openEditModal = (member) => {
    setError('');
    setEditModalMember(member);
    setEditForm({
      address: member.address || '',
      email: member.email || '',
      categoryId: member.categoryId || '',
    });
  };

  const handleSubmitEdit = async (e) => {
    e.preventDefault();
    if (!editModalMember) return;
    const changes = {};
    if (editForm.address.trim() && editForm.address.trim() !== (editModalMember.address || '')) {
      changes.address = editForm.address.trim();
    }
    if (editForm.email.trim() && editForm.email.trim().toLowerCase() !== (editModalMember.email || '').toLowerCase()) {
      changes.email = editForm.email.trim();
    }
    if (editForm.categoryId && editForm.categoryId !== editModalMember.categoryId) {
      changes.categoryId = editForm.categoryId;
    }
    if (Object.keys(changes).length === 0) {
      setError('Modificá al menos el domicilio, el correo o la categoría para encolar el cambio.');
      return;
    }

    setEditSubmitting(true);
    setError('');
    setFeedback('');
    try {
      await requestGovernanceMemberChange(editModalMember.id, changes);
      setFeedback(
        `Cambio de datos/categoría de ${editModalMember.fullName} encolado en Pendientes para tratar en Acta de CD.`,
      );
      setEditModalMember(null);
      loadData();
    } catch (err) {
      setError(err?.message || 'No se pudo solicitar el cambio de datos.');
    } finally {
      setEditSubmitting(false);
    }
  };

  const openLeaveModal = (member) => {
    setError('');
    setLeaveModalMember(member);
    setLeaveReason('Renuncia voluntaria');
  };

  const handleConfirmLeave = async (e) => {
    e.preventDefault();
    if (!leaveModalMember) return;
    setLeaveSubmitting(true);
    setError('');
    setFeedback('');
    try {
      await requestGovernanceMemberLeave(leaveModalMember.id, leaveReason.trim());
      setFeedback(
        `Solicitud de baja de ${leaveModalMember.fullName} encolada en Pendientes para tratar en Acta de CD.`,
      );
      setLeaveModalMember(null);
      loadData();
    } catch (err) {
      setError(err?.message || 'No se pudo encolar la solicitud de baja.');
    } finally {
      setLeaveSubmitting(false);
    }
  };

  const handleConfirmAppeal = async (e) => {
    e.preventDefault();
    if (!appealModalSanction) return;
    setAppealSubmitting(true);
    setError('');
    setFeedback('');
    try {
      await appealGovernanceSanction(appealModalSanction.id, {
        appealNotes: appealNotes.trim(),
      });
      setFeedback(
        'Apelación registrada con efecto suspensivo y enviada a Pendientes de Asamblea.',
      );
      setAppealModalSanction(null);
      setAppealNotes('');
      loadData();
    } catch (err) {
      setError(err?.message || 'No se pudo registrar la apelación.');
    } finally {
      setAppealSubmitting(false);
    }
  };

  const handleConfirmCompleteSanction = async () => {
    if (!completeModalSanction) return;
    setCompleteSubmitting(true);
    setError('');
    setFeedback('');
    try {
      await completeGovernanceSanction(completeModalSanction.id);
      setFeedback(
        completeModalSanction.type === 'EXPULSION'
          ? `Expulsión firme de ${completeModalSanction.memberName} enviada como baja a Pendientes de CD.`
          : `Suspensión de ${completeModalSanction.memberName} marcada como cumplida y socio reactivado.`,
      );
      setCompleteModalSanction(null);
      loadData();
    } catch (err) {
      setError(err?.message || 'No se pudo actualizar la sanción.');
    } finally {
      setCompleteSubmitting(false);
    }
  };

  const content = (
    <div className={embedded ? '' : 'gov-wrap'} style={embedded ? { display: 'flex', flexDirection: 'column', gap: '1.15rem' } : undefined}>
      <div className="gov-print-header">
        <strong>GEKKO CULTIVO MEDICINAL ASOCIACIÓN CIVIL</strong> — Registro de Asociados (IGJ
        Correlativo 2045856 · Inscripción N° 2431, Libro 5 AC · Sede: Tronador 3391, CABA)
      </div>

      <header className="gov-header gov-no-print">
        <div>
          {embedded ? (
            <h2 className="admin-card-title" style={{ margin: 0 }}>
              Padrón Maestro Societario (IGJ)
            </h2>
          ) : (
            <h1>Padrón Maestro Societario (IGJ)</h1>
          )}
          <p className="gov-subtitle">
            Registro estrictamente societario: cero datos médicos, cero HCE y cero códigos
            REPROCANN.
          </p>
        </div>
          <div className="gov-actions">
            <button type="button" className="gov-btn" onClick={handleImportSocios}>
              Importar desde Socios
            </button>
            <button type="button" className="gov-btn" onClick={handleExportCsv}>
              Exportar Padrón Limpio IGJ (CSV)
            </button>
            <button type="button" className="gov-btn" onClick={handlePrint}>
              Imprimir Padrón Oficial
            </button>
            <button
              type="button"
              className="gov-btn gov-btn-primary"
              onClick={() => setShowForm((v) => !v)}
            >
              {showForm ? 'Cerrar formulario' : '+ Nuevo asociado'}
            </button>
          </div>
        </header>

        {error && <div className="gov-alert-banner is-error gov-no-print">{error}</div>}
        {feedback && <div className="gov-alert-banner gov-no-print">{feedback}</div>}
        {syncStatus && syncStatus.unlinkedCount > 0 && (
          <div
            className="gov-alert-banner gov-no-print"
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '0.75rem',
            }}
          >
            <span>
              Hay <strong>{syncStatus.unlinkedCount}</strong> socio(s) en{' '}
              <strong>Padrón &amp; Semáforos</strong> que todavía no figuran en el Padrón
              Societario IGJ (se importan solo datos filiatorios, sin HCE ni REPROCANN, y pasan a
              Pendientes para aprobar en Acta CD).
            </span>
            <button
              type="button"
              className="gov-btn gov-btn-sm gov-btn-primary"
              onClick={handleImportSocios}
            >
              Sincronizar {syncStatus.unlinkedCount} socios ahora
            </button>
          </div>
        )}

        {showForm && (
          <form className="gov-card gov-no-print" onSubmit={handleCreate}>
            <h3 className="gov-card-title">
              Alta de asociado (ingresa como Pendiente de Aprobación CD)
            </h3>
            <div className="gov-form-grid">
              <div className="gov-field">
                <label htmlFor="m-name">Apellido y Nombre *</label>
                <input
                  id="m-name"
                  required
                  value={form.fullName}
                  onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                />
              </div>
              <div className="gov-field">
                <label htmlFor="m-dni">DNI *</label>
                <input
                  id="m-dni"
                  required
                  value={form.dni}
                  onChange={(e) => setForm({ ...form, dni: e.target.value })}
                />
              </div>
              <div className="gov-field">
                <label htmlFor="m-email">Email *</label>
                <input
                  id="m-email"
                  type="email"
                  required
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                />
              </div>
              <div className="gov-field">
                <label htmlFor="m-address">Domicilio *</label>
                <input
                  id="m-address"
                  required
                  value={form.address}
                  onChange={(e) => setForm({ ...form, address: e.target.value })}
                />
              </div>
              <div className="gov-field">
                <label htmlFor="m-cat">Categoría Estatutaria (Art. 5) *</label>
                <select
                  id="m-cat"
                  required
                  value={form.categoryId}
                  onChange={(e) => setForm({ ...form, categoryId: e.target.value })}
                >
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.nombre}
                    </option>
                  ))}
                </select>
              </div>
              <div className="gov-field">
                <label htmlFor="m-nat">Nacionalidad</label>
                <input
                  id="m-nat"
                  value={form.nationality}
                  onChange={(e) => setForm({ ...form, nationality: e.target.value })}
                />
              </div>
              <div className="gov-field">
                <label htmlFor="m-marital">Estado civil</label>
                <input
                  id="m-marital"
                  value={form.maritalStatus}
                  onChange={(e) => setForm({ ...form, maritalStatus: e.target.value })}
                />
              </div>
              <div className="gov-field">
                <label htmlFor="m-birth">Fecha de nacimiento</label>
                <input
                  id="m-birth"
                  type="date"
                  value={form.birthDate}
                  onChange={(e) => setForm({ ...form, birthDate: e.target.value })}
                />
              </div>
            </div>
            <div className="gov-actions">
              <button type="submit" className="gov-btn gov-btn-primary">
                Registrar y encolar en Pendientes CD
              </button>
            </div>
          </form>
        )}

        <section className="gov-card">
          <div className="gov-header gov-no-print">
            <div className="gov-tabs">
              {[
                { key: 'ALL', label: 'Todos' },
                { key: 'ACTIVE', label: 'Vigentes' },
                { key: 'PENDING_CD', label: 'Pendientes CD' },
                { key: 'SUSPENDED', label: 'Suspendidos' },
                { key: 'INACTIVE', label: 'Dados de baja' },
              ].map((t) => (
                <button
                  key={t.key}
                  type="button"
                  className={`gov-tab ${tab === t.key ? 'is-active' : ''}`}
                  onClick={() => setTab(t.key)}
                >
                  {t.label}
                </button>
              ))}
            </div>
            <div className="gov-field">
              <input
                type="search"
                placeholder="Buscar por nombre, DNI o N° socio..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
          </div>

          {loading ? (
            <p className="gov-kpi-note">Cargando padrón societario...</p>
          ) : members.length === 0 ? (
            <p className="gov-kpi-note">
              No hay asociados cargados en esta vista. Podés agregar uno nuevo o importar la
              identidad básica desde el padrón operativo.
            </p>
          ) : (
            <div className="gov-table-wrap">
              <table className="gov-table">
                <thead>
                  <tr>
                    <th>N°</th>
                    <th>Asociado</th>
                    <th>DNI</th>
                    <th>Categoría</th>
                    <th>Estado</th>
                    <th>Domicilio</th>
                    <th>Acta Alta</th>
                    <th className="gov-no-print">Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {members.map((m) => (
                    <tr key={m.id}>
                      <td>
                        <strong>#{m.memberNumber}</strong>
                      </td>
                      <td>
                        <div>
                          <strong>{m.fullName}</strong>
                        </div>
                        <div className="gov-kpi-note">{m.email}</div>
                      </td>
                      <td>{m.dni}</td>
                      <td>{m.categoryName}</td>
                      <td>
                        <span
                          className={`gov-badge ${
                            m.status === 'ACTIVE'
                              ? 'gov-badge-ok'
                              : m.status === 'PENDING_CD'
                                ? 'gov-badge-warn'
                                : m.status === 'SUSPENDED'
                                  ? 'gov-badge-danger'
                                  : 'gov-badge-neutral'
                          }`}
                        >
                          {STATUS_LABELS[m.status] || m.status}
                        </span>
                      </td>
                      <td>{m.address}</td>
                      <td>{m.joinMinuteNumber ? `Acta CD N° ${m.joinMinuteNumber}` : '—'}</td>
                      <td className="gov-no-print">
                        {m.status !== 'INACTIVE' && (
                          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem' }}>
                            <button
                              type="button"
                              className="gov-btn gov-btn-sm"
                              onClick={() => openEditModal(m)}
                            >
                              Editar / Categoría
                            </button>
                            <button
                              type="button"
                              className="gov-btn gov-btn-danger gov-btn-sm"
                              onClick={() => openLeaveModal(m)}
                            >
                              Solicitar baja
                            </button>
                          </div>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <section className="gov-card gov-no-print">
          <div className="gov-header">
            <div>
              <h3 className="gov-card-title" style={{ margin: 0 }}>
                Régimen Disciplinario y Apelaciones (Arts. 8° y 9°)
              </h3>
              <p className="gov-kpi-note" style={{ marginTop: 4 }}>
                Amonestación, Suspensión (máx. 1 año) o Expulsión. Exige defensa previa y otorga 30
                días para apelar ante la Asamblea con efecto suspensivo.
              </p>
            </div>
            <button
              type="button"
              className="gov-btn"
              onClick={() => {
                setSanctionForm((prev) => ({
                  ...prev,
                  memberId: prev.memberId || members.find((m) => m.status === 'ACTIVE')?.id || '',
                }));
                setShowSanctionForm((v) => !v);
              }}
            >
              {showSanctionForm ? 'Cerrar' : '+ Registrar sanción'}
            </button>
          </div>

          {showSanctionForm && (
            <form
              style={{ marginTop: '0.85rem', paddingTop: '0.85rem', borderTop: '1px solid var(--border-subtle)' }}
              onSubmit={async (e) => {
                e.preventDefault();
                setError('');
                setFeedback('');
                try {
                  await createGovernanceSanction({
                    memberId: sanctionForm.memberId,
                    type: sanctionForm.type,
                    reason: sanctionForm.reason,
                    priorDefenseRecorded: sanctionForm.priorDefenseRecorded,
                    suspensionDays:
                      sanctionForm.type === 'SUSPENSION'
                        ? Number(sanctionForm.suspensionDays)
                        : null,
                    notifiedAt: sanctionForm.notifiedAt,
                  });
                  setShowSanctionForm(false);
                  setSanctionForm((prev) => ({ ...prev, reason: '', priorDefenseRecorded: false }));
                  setFeedback(
                    sanctionForm.type === 'SUSPENSION' || sanctionForm.type === 'EXPULSION'
                      ? 'Sanción registrada: el socio quedó suspendido preventivamente (IGJ y legajo operativo) con ventana de apelación de 30 días (Art. 9°).'
                      : 'Sanción registrada con ventana de apelación de 30 días (Art. 9°).',
                  );
                  loadData();
                } catch (err) {
                  setError(err?.message || 'No se pudo registrar la sanción.');
                }
              }}
            >
              <div className="gov-form-grid">
                <div className="gov-field">
                  <label>Asociado *</label>
                  <select
                    required
                    value={sanctionForm.memberId}
                    onChange={(e) => setSanctionForm({ ...sanctionForm, memberId: e.target.value })}
                  >
                    <option value="">Seleccionar socio...</option>
                    {members.map((m) => (
                      <option key={m.id} value={m.id}>
                        N° {m.memberNumber} · {m.fullName}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="gov-field">
                  <label>Tipo de sanción (Art. 8°) *</label>
                  <select
                    value={sanctionForm.type}
                    onChange={(e) => setSanctionForm({ ...sanctionForm, type: e.target.value })}
                  >
                    <option value="AMONESTACION">Amonestación</option>
                    <option value="SUSPENSION">Suspensión (máx. 365 días)</option>
                    <option value="EXPULSION">Expulsión</option>
                  </select>
                </div>
                {sanctionForm.type === 'SUSPENSION' && (
                  <div className="gov-field">
                    <label>Días de suspensión (1–365) *</label>
                    <input
                      type="number"
                      min="1"
                      max="365"
                      required
                      value={sanctionForm.suspensionDays}
                      onChange={(e) =>
                        setSanctionForm({ ...sanctionForm, suspensionDays: Number(e.target.value) })
                      }
                    />
                  </div>
                )}
                <div className="gov-field">
                  <label>Fecha de notificación *</label>
                  <input
                    type="date"
                    required
                    value={sanctionForm.notifiedAt}
                    onChange={(e) =>
                      setSanctionForm({ ...sanctionForm, notifiedAt: e.target.value })
                    }
                  />
                </div>
                <div className="gov-field" style={{ gridColumn: '1 / -1' }}>
                  <label>Causa estatutaria y fundamentos *</label>
                  <input
                    required
                    minLength={5}
                    placeholder="Ej: Incumplimiento reiterado de reglamento interno (Art. 8° inc. 1)"
                    value={sanctionForm.reason}
                    onChange={(e) => setSanctionForm({ ...sanctionForm, reason: e.target.value })}
                  />
                </div>
                <div className="gov-field" style={{ gridColumn: '1 / -1' }}>
                  <label style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer' }}>
                    <input
                      type="checkbox"
                      checked={sanctionForm.priorDefenseRecorded}
                      onChange={(e) =>
                        setSanctionForm({
                          ...sanctionForm,
                          priorDefenseRecorded: e.target.checked,
                        })
                      }
                    />
                    <span>
                      Confirmo que se garantizó la defensa previa del inculpado (requisito
                      obligatorio Art. 9°).
                    </span>
                  </label>
                </div>
              </div>
              <div className="gov-actions">
                <button type="submit" className="gov-btn gov-btn-primary">
                  Guardar sanción
                </button>
              </div>
            </form>
          )}

          {sanctions.length === 0 ? (
            <p className="gov-kpi-note" style={{ marginTop: '0.75rem', marginBottom: 0 }}>
              Sin sanciones disciplinarias registradas.
            </p>
          ) : (
            <div className="gov-table-wrap" style={{ marginTop: '0.85rem' }}>
              <table className="gov-table">
                <thead>
                  <tr>
                    <th>Socio</th>
                    <th>Sanción</th>
                    <th>Notificada / Vence apelación</th>
                    <th>Estado</th>
                    <th>Acción</th>
                  </tr>
                </thead>
                <tbody>
                  {sanctions.map((s) => (
                    <tr key={s.id}>
                      <td>
                        <strong>
                          N° {s.memberNumber} · {s.memberName}
                        </strong>
                        <div className="gov-kpi-note">{s.reason}</div>
                      </td>
                      <td>
                        {s.type}
                        {s.suspensionDays ? ` (${s.suspensionDays}d)` : ''}
                        {s.suspensionEndsAt && (
                          <div className="gov-kpi-note">Hasta {s.suspensionEndsAt}</div>
                        )}
                      </td>
                      <td>
                        {s.notifiedAt} → <strong>{s.appealDeadline}</strong>
                      </td>
                      <td>
                        <span
                          className={`gov-badge ${
                            s.status === 'APPEALED_SUSPENDED'
                              ? 'gov-badge-warn'
                              : s.status === 'REVOKED_BY_ASSEMBLY' || s.status === 'COMPLETED'
                                ? 'gov-badge-ok'
                                : s.status === 'CONFIRMED_BY_ASSEMBLY'
                                  ? 'gov-badge-danger'
                                  : 'gov-badge-neutral'
                          }`}
                        >
                          {s.status === 'APPEALED_SUSPENDED'
                            ? 'Apelada (efecto suspensivo)'
                            : s.status === 'REVOKED_BY_ASSEMBLY'
                              ? 'Revocada por Asamblea'
                              : s.status === 'CONFIRMED_BY_ASSEMBLY'
                                ? 'Confirmada por Asamblea'
                                : s.status === 'COMPLETED'
                                  ? 'Cumplida / Cerrada'
                                  : 'Activa'}
                        </span>
                      </td>
                      <td>
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem' }}>
                          {s.canAppeal && (
                            <button
                              type="button"
                              className="gov-btn gov-btn-sm"
                              onClick={() => {
                                setError('');
                                setAppealModalSanction(s);
                                setAppealNotes('');
                              }}
                            >
                              Registrar apelación
                            </button>
                          )}
                          {s.canComplete && (
                            <button
                              type="button"
                              className="gov-btn gov-btn-primary gov-btn-sm"
                              onClick={() => {
                                setError('');
                                setCompleteModalSanction(s);
                              }}
                            >
                              Levantar / Cumplida
                            </button>
                          )}
                          {s.canFinalizeExpulsion && (
                            <button
                              type="button"
                              className="gov-btn gov-btn-danger gov-btn-sm"
                              onClick={() => {
                                setError('');
                                setCompleteModalSanction(s);
                              }}
                            >
                              Efectivizar baja CD
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <div className="gov-print-signatures">
          <div className="gov-print-sig-box">
            <strong>{signers.secretario}</strong>
            <div>SECRETARIO/A (Art. 18)</div>
          </div>
          <div className="gov-print-sig-box">
            <strong>{signers.tesorero}</strong>
            <div>TESORERO/A (Art. 19)</div>
          </div>
        </div>

        <AdminDialog
          open={Boolean(editModalMember)}
          onClose={() => !editSubmitting && setEditModalMember(null)}
          title={
            editModalMember
              ? `Editar Datos / Categoría — N° ${editModalMember.memberNumber} ${editModalMember.fullName}`
              : 'Editar Datos / Categoría'
          }
        >
          {editModalMember && (
            <form className="admin-form-grid" onSubmit={handleSubmitEdit}>
              <div className="admin-field admin-field-full">
                <p className="gov-kpi-note" style={{ margin: 0 }}>
                  El cambio se enviará a <strong>Pendientes de Comisión Directiva</strong> y se
                  impactará automáticamente en el Padrón IGJ y en el legajo operativo al confirmar el
                  Acta.
                </p>
              </div>
              <div className="admin-field admin-field-full">
                <label htmlFor="igj-edit-cat" className="admin-label">
                  Categoría estatutaria
                </label>
                <select
                  id="igj-edit-cat"
                  className="admin-select"
                  value={editForm.categoryId}
                  onChange={(e) => setEditForm((p) => ({ ...p, categoryId: e.target.value }))}
                >
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.nombre} ({c.tipo})
                    </option>
                  ))}
                </select>
              </div>
              <div className="admin-field admin-field-full">
                <label htmlFor="igj-edit-addr" className="admin-label">
                  Domicilio real
                </label>
                <input
                  id="igj-edit-addr"
                  type="text"
                  className="admin-input"
                  minLength={3}
                  value={editForm.address}
                  onChange={(e) => setEditForm((p) => ({ ...p, address: e.target.value }))}
                />
              </div>
              <div className="admin-field admin-field-full">
                <label htmlFor="igj-edit-email" className="admin-label">
                  Correo electrónico
                </label>
                <input
                  id="igj-edit-email"
                  type="email"
                  className="admin-input"
                  value={editForm.email}
                  onChange={(e) => setEditForm((p) => ({ ...p, email: e.target.value }))}
                />
              </div>
              <div className="admin-dialog-actions">
                <button
                  type="button"
                  className="admin-btn admin-btn-outline"
                  disabled={editSubmitting}
                  onClick={() => setEditModalMember(null)}
                >
                  Cancelar
                </button>
                <button type="submit" className="admin-btn admin-btn-primary" disabled={editSubmitting}>
                  {editSubmitting ? 'Encolando...' : 'Enviar a Pendientes CD'}
                </button>
              </div>
            </form>
          )}
        </AdminDialog>

        <AdminDialog
          open={Boolean(leaveModalMember)}
          onClose={() => !leaveSubmitting && setLeaveModalMember(null)}
          title={
            leaveModalMember
              ? `Solicitar Baja en Acta — ${leaveModalMember.fullName}`
              : 'Solicitar Baja'
          }
        >
          {leaveModalMember && (
            <form className="admin-form-grid" onSubmit={handleConfirmLeave}>
              <div className="admin-danger-callout admin-field-full">
                <strong>
                  ¿Enviar la baja del Socio N° {leaveModalMember.memberNumber} a Comisión Directiva?
                </strong>
                <ul className="admin-danger-callout-list">
                  <li>Se creará el ítem en Pendientes para tratarlo en el próximo Acta de CD.</li>
                  <li>
                    El socio pasará a estado Dado de Baja recién cuando se confirme y numere el Acta.
                  </li>
                </ul>
              </div>
              <div className="admin-field admin-field-full">
                <label htmlFor="igj-leave-reason" className="admin-label">
                  Motivo de la baja *
                </label>
                <textarea
                  id="igj-leave-reason"
                  className="admin-textarea"
                  required
                  minLength={3}
                  maxLength={400}
                  value={leaveReason}
                  onChange={(e) => setLeaveReason(e.target.value)}
                />
              </div>
              <div className="admin-dialog-actions">
                <button
                  type="button"
                  className="admin-btn admin-btn-outline"
                  disabled={leaveSubmitting}
                  onClick={() => setLeaveModalMember(null)}
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="admin-btn admin-btn-primary"
                  disabled={leaveSubmitting}
                >
                  {leaveSubmitting ? 'Encolando...' : 'Encolar baja en CD'}
                </button>
              </div>
            </form>
          )}
        </AdminDialog>

        <AdminDialog
          open={Boolean(appealModalSanction)}
          onClose={() => !appealSubmitting && setAppealModalSanction(null)}
          title={
            appealModalSanction
              ? `Registrar Apelación — ${appealModalSanction.memberName}`
              : 'Registrar Apelación'
          }
        >
          {appealModalSanction && (
            <form className="admin-form-grid" onSubmit={handleConfirmAppeal}>
              <div className="admin-field admin-field-full">
                <p className="gov-kpi-note" style={{ margin: 0 }}>
                  Art. 9° del Estatuto: al registrar la apelación dentro del plazo (vence el{' '}
                  <strong>{appealModalSanction.appealDeadline}</strong>), la sanción queda suspendida
                  automáticamente y se eleva a la próxima <strong>Asamblea</strong>.
                </p>
              </div>
              <div className="admin-field admin-field-full">
                <label htmlFor="igj-appeal-notes" className="admin-label">
                  Fundamento del recurso de apelación *
                </label>
                <textarea
                  id="igj-appeal-notes"
                  className="admin-textarea"
                  required
                  minLength={3}
                  maxLength={1500}
                  placeholder="Describí los argumentos presentados por el asociado..."
                  value={appealNotes}
                  onChange={(e) => setAppealNotes(e.target.value)}
                />
              </div>
              <div className="admin-dialog-actions">
                <button
                  type="button"
                  className="admin-btn admin-btn-outline"
                  disabled={appealSubmitting}
                  onClick={() => setAppealModalSanction(null)}
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="admin-btn admin-btn-primary"
                  disabled={appealSubmitting}
                >
                  {appealSubmitting ? 'Registrando...' : 'Confirmar apelación (efecto suspensivo)'}
                </button>
              </div>
            </form>
          )}
        </AdminDialog>

        <AdminDialog
          open={Boolean(completeModalSanction)}
          onClose={() => !completeSubmitting && setCompleteModalSanction(null)}
          title={
            completeModalSanction?.type === 'EXPULSION'
              ? `Efectivizar Baja por Expulsión — ${completeModalSanction?.memberName}`
              : `Levantar Suspensión — ${completeModalSanction?.memberName || ''}`
          }
        >
          {completeModalSanction && (
            <div className="admin-form-grid">
              <div className="admin-danger-callout admin-field-full">
                {completeModalSanction.type === 'EXPULSION' ? (
                  <>
                    <strong>
                      El plazo de apelación venció el {completeModalSanction.appealDeadline} sin recurso.
                    </strong>
                    <ul className="admin-danger-callout-list">
                      <li>La sanción pasará a estado Cumplida / Cerrada.</li>
                      <li>
                        Se encolará automáticamente la Baja de Asociado en Pendientes de CD para
                        asentarla en el próximo Acta.
                      </li>
                    </ul>
                  </>
                ) : (
                  <>
                    <strong>
                      ¿Dar por cumplida la suspensión de {completeModalSanction.memberName}?
                    </strong>
                    <ul className="admin-danger-callout-list">
                      <li>La sanción se marcará como Cumplida / Cerrada.</li>
                      <li>
                        Si no tiene otras sanciones activas, volverá a estado Activo tanto en el
                        Padrón IGJ como en el legajo operativo.
                      </li>
                    </ul>
                  </>
                )}
              </div>
              <div className="admin-dialog-actions">
                <button
                  type="button"
                  className="admin-btn admin-btn-outline"
                  disabled={completeSubmitting}
                  onClick={() => setCompleteModalSanction(null)}
                >
                  Cancelar
                </button>
                <button
                  type="button"
                  className="admin-btn admin-btn-primary"
                  disabled={completeSubmitting}
                  onClick={handleConfirmCompleteSanction}
                >
                  {completeSubmitting
                    ? 'Procesando...'
                    : completeModalSanction.type === 'EXPULSION'
                      ? 'Confirmar y enviar baja a CD'
                      : 'Confirmar y reactivar socio'}
                </button>
              </div>
            </div>
          )}
        </AdminDialog>
      </div>
  );

  if (embedded) return content;
  return <AdminShell>{content}</AdminShell>;
}

export default function AdminPadronIgj() {
  return <PadronIgjPanel embedded={false} />;
}
