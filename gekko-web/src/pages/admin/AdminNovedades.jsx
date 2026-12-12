import { useCallback, useEffect, useState } from 'react';
import AdminShell from '../../components/AdminShell';
import {
  acknowledgeGovernanceAnnouncement,
  createGovernanceAnnouncement,
  listGovernanceAnnouncements,
} from '../../api/governance';
import './AdminGovernance.css';

const SOURCE_LABELS = {
  INTERNO: 'Alerta interna',
  ESTUDIO: 'Estudio jurídico / contable',
  BOLETIN_OFICIAL: 'Boletín Oficial / REPROCANN',
};

export default function AdminNovedades() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({
    title: '',
    body: '',
    priority: 'IMPORTANTE',
    source: 'INTERNO',
    dueDate: '',
  });

  const refresh = useCallback(async () => {
    try {
      const res = await listGovernanceAnnouncements();
      setData(res);
      setError('');
    } catch (err) {
      setError(err?.message || 'No se pudieron cargar las novedades.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    listGovernanceAnnouncements()
      .then((res) => {
        if (!active) return;
        setData(res);
        setError('');
      })
      .catch((err) => {
        if (!active) return;
        setError(err?.message || 'No se pudieron cargar las novedades.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await createGovernanceAnnouncement({
        title: form.title,
        body: form.body,
        priority: form.priority,
        source: form.source,
        dueDate: form.dueDate || null,
      });
      setForm({ title: '', body: '', priority: 'IMPORTANTE', source: 'INTERNO', dueDate: '' });
      setShowForm(false);
      refresh();
    } catch (err) {
      setError(err?.message || 'No se pudo publicar la novedad.');
    }
  };

  const handleAcknowledge = async (id) => {
    setError('');
    try {
      await acknowledgeGovernanceAnnouncement(id);
      refresh();
    } catch (err) {
      setError(err?.message || 'No se pudo acusar recibo.');
    }
  };

  return (
    <AdminShell>
      <div className="gov-wrap">
        <header className="gov-header">
          <div>
            <h1>Novedades & Vencimientos Normativos</h1>
            <p className="gov-subtitle">
              {data?.unacknowledgedCount ?? 0} sin acusar · Registro auditable de alertas IGJ,
              ARCA, REPROCANN y Boletín Oficial.
            </p>
          </div>
          <div className="gov-actions">
            <button
              type="button"
              className="gov-btn gov-btn-primary"
              onClick={() => setShowForm((v) => !v)}
            >
              {showForm ? 'Cerrar' : '+ Publicar novedad'}
            </button>
          </div>
        </header>

        {error && <div className="gov-alert-banner is-error">{error}</div>}

        {showForm && (
          <form className="gov-card" onSubmit={handleCreate}>
            <h3 className="gov-card-title">Nueva alerta o novedad institucional</h3>
            <div className="gov-form-grid">
              <div className="gov-field">
                <label>Título *</label>
                <input
                  required
                  placeholder="Ej. Vencimiento de constancia de ARCA"
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                />
              </div>
              <div className="gov-field">
                <label>Prioridad</label>
                <select
                  value={form.priority}
                  onChange={(e) => setForm({ ...form, priority: e.target.value })}
                >
                  <option value="IMPORTANTE">Importante</option>
                  <option value="NORMAL">Normal</option>
                </select>
              </div>
              <div className="gov-field">
                <label>Origen</label>
                <select
                  value={form.source}
                  onChange={(e) => setForm({ ...form, source: e.target.value })}
                >
                  {Object.entries(SOURCE_LABELS).map(([k, label]) => (
                    <option key={k} value={k}>
                      {label}
                    </option>
                  ))}
                </select>
              </div>
              <div className="gov-field">
                <label>Fecha de vencimiento</label>
                <input
                  type="date"
                  value={form.dueDate}
                  onChange={(e) => setForm({ ...form, dueDate: e.target.value })}
                />
              </div>
            </div>
            <div className="gov-field">
              <label>Detalle *</label>
              <textarea
                rows={3}
                required
                value={form.body}
                onChange={(e) => setForm({ ...form, body: e.target.value })}
              />
            </div>
            <div className="gov-actions">
              <button type="submit" className="gov-btn gov-btn-primary">
                Publicar novedad
              </button>
            </div>
          </form>
        )}

        {loading ? (
          <div className="gov-card">Cargando novedades...</div>
        ) : !data?.announcements?.length ? (
          <div className="gov-card">
            <p className="gov-kpi-note">
              No hay novedades cargadas aún. Podés registrar recordatorios de vencimientos IGJ/ARCA
              o cambios normativos de REPROCANN.
            </p>
          </div>
        ) : (
          <section className="gov-checklist">
            {data.announcements.map((item) => (
              <article key={item.id} className="gov-card">
                <div className="gov-header">
                  <div>
                    <h3 style={{ margin: 0, fontSize: '1.05rem' }}>
                      {item.title}{' '}
                      {item.priority === 'IMPORTANTE' && (
                        <span className="gov-badge gov-badge-warn">IMPORTANTE</span>
                      )}{' '}
                      {item.acknowledgedAt && (
                        <span className="gov-badge gov-badge-ok">ACUSADA</span>
                      )}
                    </h3>
                    <p className="gov-kpi-note" style={{ marginTop: '0.35rem' }}>
                      {item.body}
                    </p>
                    <p className="gov-kpi-note" style={{ marginTop: '0.4rem' }}>
                      {SOURCE_LABELS[item.source] || item.source} · publicada el{' '}
                      {new Date(item.createdAt).toLocaleDateString('es-AR')}
                      {item.dueDate ? ` · vence el ${item.dueDate}` : ''}
                      {item.acknowledgedAt
                        ? ` · acusada el ${new Date(item.acknowledgedAt).toLocaleDateString('es-AR')} por ${item.acknowledgedByEmail}`
                        : ''}
                    </p>
                  </div>
                  {!item.acknowledgedAt && (
                    <button
                      type="button"
                      className="gov-btn gov-btn-primary"
                      onClick={() => handleAcknowledge(item.id)}
                    >
                      ✓ Acusar recibo
                    </button>
                  )}
                </div>
              </article>
            ))}
          </section>
        )}
      </div>
    </AdminShell>
  );
}
