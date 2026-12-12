import { useCallback, useEffect, useState } from 'react';
import AdminShell from '../../components/AdminShell';
import AdminDialog from '../../components/AdminDialog';
import {
  createGovernanceObligation,
  deleteGovernanceObligation,
  listGovernanceObligations,
  submitGovernanceObligation,
} from '../../api/governance';
import './AdminGovernance.css';

const KIND_LABELS = {
  DDJJ_REPROCANN: 'Declaración Jurada REPROCANN',
  INFORME_SEMESTRAL_RES_1780: 'Informe Semestral Res. 1780',
  INFORME_MEDICO: 'Informe del Director Médico',
  DOCUMENTACION_CULTIVO: 'Documentación de Cultivo',
};

const STATE_BADGES = {
  VENCIDA: { cls: 'gov-badge-danger', label: 'VENCIDA' },
  POR_VENCER: { cls: 'gov-badge-warn', label: 'POR VENCER' },
  PENDIENTE: { cls: 'gov-badge-neutral', label: 'PENDIENTE' },
  PRESENTADA: { cls: 'gov-badge-ok', label: 'PRESENTADA' },
};

export function ObligacionesReprocannPanel({ embedded = false }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showFormFor, setShowFormFor] = useState(null); // 'DIRECTOR_MEDICO' | 'RESPONSABLE_CULTIVO'
  const [submitModalItem, setSubmitModalItem] = useState(null);
  const [submitReceiptUrl, setSubmitReceiptUrl] = useState('');
  const [submitWorking, setSubmitWorking] = useState(false);
  const [deleteModalItem, setDeleteModalItem] = useState(null);
  const [deleteWorking, setDeleteWorking] = useState(false);
  const [form, setForm] = useState({
    kind: 'DDJJ_REPROCANN',
    period: `${new Date().getFullYear()}-${String(new Date().getMonth() + 1).padStart(2, '0')}`,
    dueDate: '',
    notes: '',
  });

  const refresh = useCallback(async () => {
    try {
      const res = await listGovernanceObligations();
      setData(res);
      setError('');
    } catch (err) {
      setError(err?.message || 'No se pudo cargar el calendario de obligaciones REPROCANN.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    listGovernanceObligations()
      .then((res) => {
        if (!active) return;
        setData(res);
        setError('');
      })
      .catch((err) => {
        if (!active) return;
        setError(err?.message || 'No se pudo cargar el calendario de obligaciones REPROCANN.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const openForm = (ownerRole) => {
    setShowFormFor(ownerRole);
    setForm((prev) => ({
      ...prev,
      kind: ownerRole === 'DIRECTOR_MEDICO' ? 'DDJJ_REPROCANN' : 'INFORME_SEMESTRAL_RES_1780',
    }));
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!showFormFor) return;
    setError('');
    try {
      await createGovernanceObligation({
        ownerRole: showFormFor,
        kind: form.kind,
        period: form.period,
        dueDate: form.dueDate,
        notes: form.notes,
      });
      setShowFormFor(null);
      setForm((prev) => ({ ...prev, dueDate: '', notes: '' }));
      refresh();
    } catch (err) {
      setError(err?.message || 'No se pudo registrar la obligación.');
    }
  };

  const openSubmitModal = (item) => {
    setError('');
    setSubmitModalItem(item);
    setSubmitReceiptUrl(item.receiptUrl || '');
  };

  const handleConfirmSubmitted = async (e) => {
    e.preventDefault();
    if (!submitModalItem) return;
    setSubmitWorking(true);
    setError('');
    try {
      await submitGovernanceObligation(submitModalItem.id, {
        receiptUrl: submitReceiptUrl.trim() || null,
      });
      setSubmitModalItem(null);
      refresh();
    } catch (err) {
      setError(err?.message || 'No se pudo marcar como presentada.');
    } finally {
      setSubmitWorking(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteModalItem) return;
    setDeleteWorking(true);
    setError('');
    try {
      await deleteGovernanceObligation(deleteModalItem.id);
      setDeleteModalItem(null);
      refresh();
    } catch (err) {
      setError(err?.message || 'No se pudo eliminar la obligación.');
    } finally {
      setDeleteWorking(false);
    }
  };

  const renderTable = (items) => {
    if (!items.length) {
      return <p className="gov-kpi-note">Sin obligaciones registradas en esta sección.</p>;
    }
    return (
      <div className="gov-table-wrap">
        <table className="gov-table">
          <thead>
            <tr>
              <th>Período</th>
              <th>Tipo</th>
              <th>Vence</th>
              <th>Estado</th>
              <th>Constancia</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {items.map((item) => {
              const badge = STATE_BADGES[item.computedState] || STATE_BADGES.PENDIENTE;
              return (
                <tr key={item.id}>
                  <td>
                    <strong>{item.period}</strong>
                  </td>
                  <td>{KIND_LABELS[item.kind] || item.kind}</td>
                  <td>{item.dueDate}</td>
                  <td>
                    <span className={`gov-badge ${badge.cls}`}>{badge.label}</span>
                    {item.submittedAt && (
                      <div className="gov-kpi-note">
                        el {new Date(item.submittedAt).toLocaleDateString('es-AR')}
                      </div>
                    )}
                  </td>
                  <td>
                    {item.receiptUrl ? (
                      <a href={item.receiptUrl} target="_blank" rel="noreferrer">
                        Ver constancia
                      </a>
                    ) : (
                      '—'
                    )}
                  </td>
                  <td>
                    <div className="gov-actions">
                      {item.status !== 'SUBMITTED' && (
                        <button
                          type="button"
                          className="gov-btn gov-btn-primary"
                          onClick={() => openSubmitModal(item)}
                        >
                          ✓ Marcar presentada
                        </button>
                      )}
                      <button
                        type="button"
                        className="gov-btn gov-btn-danger"
                        onClick={() => setDeleteModalItem(item)}
                      >
                        Eliminar
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    );
  };

  const content = (
    <div className={embedded ? '' : 'gov-wrap'} style={embedded ? { display: 'flex', flexDirection: 'column', gap: '1.15rem' } : undefined}>
      <header className="gov-header">
        <div>
          {embedded ? (
            <h2 className="admin-card-title" style={{ margin: 0 }}>
              Obligaciones REPROCANN (DDJJ e Informes Res. 1780)
            </h2>
          ) : (
            <h1>Obligaciones REPROCANN (DDJJ e Informes)</h1>
          )}
          <p className="gov-subtitle">
            Seguimiento administrativo de presentaciones ante Ministerio de Salud (sin acceso a HCE
            ni diagnósticos de pacientes).
          </p>
        </div>
      </header>

        {error && <div className="gov-alert-banner is-error">{error}</div>}

        {data && (data.overdueCount > 0 || data.dueSoonCount > 0) && (
          <div className={`gov-alert-banner ${data.overdueCount > 0 ? 'is-error' : ''}`}>
            {data.overdueCount > 0
              ? `Atención: ${data.overdueCount} obligación(es) vencida(s) y ${data.dueSoonCount} por vencer en los próximos 30 días.`
              : `Hay ${data.dueSoonCount} obligación(es) por vencer en los próximos 30 días.`}
          </div>
        )}

        {showFormFor && (
          <form className="gov-card" onSubmit={handleCreate}>
            <h3 className="gov-card-title">
              Registrar obligación —{' '}
              {showFormFor === 'DIRECTOR_MEDICO' ? 'Director Médico' : 'Responsable de Cultivo'}
            </h3>
            <div className="gov-form-grid">
              <div className="gov-field">
                <label>Tipo *</label>
                <select
                  value={form.kind}
                  onChange={(e) => setForm({ ...form, kind: e.target.value })}
                >
                  {Object.entries(KIND_LABELS).map(([k, label]) => (
                    <option key={k} value={k}>
                      {label}
                    </option>
                  ))}
                </select>
              </div>
              <div className="gov-field">
                <label>Período *</label>
                <input
                  required
                  placeholder="Ej. 2026-12"
                  value={form.period}
                  onChange={(e) => setForm({ ...form, period: e.target.value })}
                />
              </div>
              <div className="gov-field">
                <label>Fecha de vencimiento *</label>
                <input
                  type="date"
                  required
                  value={form.dueDate}
                  onChange={(e) => setForm({ ...form, dueDate: e.target.value })}
                />
              </div>
            </div>
            <div className="gov-field">
              <label>Notas</label>
              <input
                value={form.notes}
                onChange={(e) => setForm({ ...form, notes: e.target.value })}
              />
            </div>
            <div className="gov-actions">
              <button type="submit" className="gov-btn gov-btn-primary">
                Guardar obligación
              </button>
              <button
                type="button"
                className="gov-btn"
                onClick={() => setShowFormFor(null)}
              >
                Cancelar
              </button>
            </div>
          </form>
        )}

        {loading || !data ? (
          <div className="gov-card">Cargando obligaciones...</div>
        ) : (
          <>
            <section className="gov-card">
              <div className="gov-header">
                <h3 className="gov-card-title">
                  Director Médico · Declaraciones Juradas e Informes
                </h3>
                <button
                  type="button"
                  className="gov-btn"
                  onClick={() => openForm('DIRECTOR_MEDICO')}
                >
                  + Registrar obligación
                </button>
              </div>
              {renderTable(data.directorMedico)}
            </section>

            <section className="gov-card">
              <div className="gov-header">
                <h3 className="gov-card-title">
                  Responsable de Cultivo · Informes Semestrales Res. 1780
                </h3>
                <button
                  type="button"
                  className="gov-btn"
                  onClick={() => openForm('RESPONSABLE_CULTIVO')}
                >
                  + Registrar obligación
                </button>
              </div>
              {renderTable(data.responsableCultivo)}
            </section>
          </>
        )}

        <AdminDialog
          open={Boolean(submitModalItem)}
          onClose={() => !submitWorking && setSubmitModalItem(null)}
          title="Registrar Presentación Regulatoria"
        >
          {submitModalItem && (
            <form className="admin-form-grid" onSubmit={handleConfirmSubmitted}>
              <div className="admin-field admin-field-full">
                <p className="gov-kpi-note" style={{ margin: 0 }}>
                  {KIND_LABELS[submitModalItem.kind] || submitModalItem.kind} · Período{' '}
                  <strong>{submitModalItem.period}</strong>
                </p>
              </div>
              <div className="admin-field admin-field-full">
                <label htmlFor="ob-receipt-url" className="admin-label">
                  URL o referencia de constancia de presentación (opcional)
                </label>
                <input
                  id="ob-receipt-url"
                  type="text"
                  maxLength={600}
                  className="admin-input"
                  placeholder="Ej: https://... o N° Trámite TAD / MINSAL"
                  value={submitReceiptUrl}
                  onChange={(e) => setSubmitReceiptUrl(e.target.value)}
                />
              </div>
              <div className="admin-dialog-actions">
                <button
                  type="button"
                  className="admin-btn admin-btn-outline"
                  disabled={submitWorking}
                  onClick={() => setSubmitModalItem(null)}
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="admin-btn admin-btn-primary"
                  disabled={submitWorking}
                >
                  {submitWorking ? 'Registrando...' : 'Confirmar presentación'}
                </button>
              </div>
            </form>
          )}
        </AdminDialog>

        <AdminDialog
          open={Boolean(deleteModalItem)}
          onClose={() => !deleteWorking && setDeleteModalItem(null)}
          title="Eliminar Obligación Regulatoria"
        >
          {deleteModalItem && (
            <div className="admin-form-grid">
              <div className="admin-danger-callout admin-field-full">
                <strong>¿Eliminar esta obligación regulatoria del calendario?</strong>
                <p style={{ margin: '6px 0 0' }}>
                  {KIND_LABELS[deleteModalItem.kind] || deleteModalItem.kind} · Período{' '}
                  {deleteModalItem.period}
                </p>
              </div>
              <div className="admin-dialog-actions">
                <button
                  type="button"
                  className="admin-btn admin-btn-outline"
                  disabled={deleteWorking}
                  onClick={() => setDeleteModalItem(null)}
                >
                  Cancelar
                </button>
                <button
                  type="button"
                  className="admin-btn admin-btn-primary"
                  disabled={deleteWorking}
                  onClick={handleConfirmDelete}
                >
                  {deleteWorking ? 'Eliminando...' : 'Sí, eliminar'}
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

export default function AdminObligacionesReprocann() {
  return <ObligacionesReprocannPanel embedded={false} />;
}
