import { useCallback, useEffect, useState } from 'react';
import AdminShell from '../../components/AdminShell';
import AdminDialog from '../../components/AdminDialog';
import {
  createGovernanceAuthority,
  listGovernanceAuthorities,
  updateGovernanceAuthority,
} from '../../api/governance';
import './AdminGovernance.css';

const ROLE_LABELS = {
  PRESIDENTE: 'Presidente',
  SECRETARIO: 'Secretario/a',
  TESORERO: 'Tesorero/a',
  VOCAL_TITULAR: 'Vocal Titular',
  VOCAL_SUPLENTE: 'Vocal Suplente',
  REVISOR_CUENTAS: 'Revisor de Cuentas',
};

export default function AdminAutoridades() {
  const [authorities, setAuthorities] = useState([]);
  const [showHistory, setShowHistory] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [endModalAuth, setEndModalAuth] = useState(null);
  const [endDateInput, setEndDateInput] = useState(() => new Date().toISOString().slice(0, 10));
  const [endSubmitting, setEndSubmitting] = useState(false);
  const [form, setForm] = useState({
    role: 'PRESIDENTE',
    fullName: '',
    email: '',
    desde: '2026-10-06',
    vence: '2030-10-06',
    designacionRef: 'Acta constitutiva / Escritura N° 316',
  });

  const loadAuthorities = useCallback(async () => {
    try {
      const data = await listGovernanceAuthorities(showHistory);
      setAuthorities(data);
      setError('');
    } catch (err) {
      setError(err?.message || 'No se pudieron cargar las autoridades.');
    } finally {
      setLoading(false);
    }
  }, [showHistory]);

  useEffect(() => {
    let active = true;
    listGovernanceAuthorities(showHistory)
      .then((data) => {
        if (!active) return;
        setAuthorities(data);
        setError('');
      })
      .catch((err) => {
        if (!active) return;
        setError(err?.message || 'No se pudieron cargar las autoridades.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [showHistory]);

  const handleCreate = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await createGovernanceAuthority({
        ...form,
        email: form.email.trim() || undefined,
      });
      setForm({
        role: 'PRESIDENTE',
        fullName: '',
        email: '',
        desde: '2026-10-06',
        vence: '2030-10-06',
        designacionRef: 'Acta constitutiva / Escritura N° 316',
      });
      setShowForm(false);
      loadAuthorities();
    } catch (err) {
      setError(err?.message || 'No se pudo registrar la autoridad.');
    }
  };

  const openEndMandateModal = (auth) => {
    setError('');
    setEndModalAuth(auth);
    setEndDateInput(new Date().toISOString().slice(0, 10));
  };

  const handleConfirmMarkEnded = async (e) => {
    e.preventDefault();
    if (!endModalAuth) return;
    setEndSubmitting(true);
    setError('');
    try {
      await updateGovernanceAuthority(endModalAuth.id, {
        vigente: false,
        cesoEl: endDateInput || new Date().toISOString().slice(0, 10),
      });
      setEndModalAuth(null);
      loadAuthorities();
    } catch (err) {
      setError(err?.message || 'No se pudo actualizar el mandato.');
    } finally {
      setEndSubmitting(false);
    }
  };

  const expiringCount = authorities.filter((a) => a.expiringSoon).length;
  const activeCount = authorities.filter((a) => a.vigente).length;
  const signersCount = authorities.filter((a) => a.vigente && a.firmaActas).length;

  return (
    <AdminShell>
      <div className="gov-wrap">
        <header className="gov-header">
          <div>
            <h1>Autoridades & Mandatos</h1>
            <p className="gov-subtitle">
              {activeCount} mandatos vigentes · {signersCount} firman actas (Presidente +
              Secretario, Art. 17 y 18) · Mandato de 4 ejercicios, reelegibles 1 período
              consecutivo.
            </p>
          </div>
          <div className="gov-actions">
            <button
              type="button"
              className="gov-btn"
              onClick={() => setShowHistory((v) => !v)}
            >
              {showHistory ? 'Solo vigentes' : 'Ver historial'}
            </button>
            <button
              type="button"
              className="gov-btn gov-btn-primary"
              onClick={() => setShowForm((v) => !v)}
            >
              {showForm ? 'Cerrar' : '+ Cargar autoridad inscripta'}
            </button>
          </div>
        </header>

        {error && <div className="gov-alert-banner is-error">{error}</div>}
        {expiringCount > 0 && (
          <div className="gov-alert-banner">
            Atención: {expiringCount} {expiringCount === 1 ? 'mandato vence' : 'mandatos vencen'}{' '}
            en los próximos 90 días. Planificá la convocatoria a Asamblea Ordinaria (20 días de
            anticipación, Art. 23).
          </div>
        )}

        {showForm && (
          <form className="gov-card" onSubmit={handleCreate}>
            <h3 className="gov-card-title">Registrar autoridad vigente</h3>
            <div className="gov-form-grid">
              <div className="gov-field">
                <label htmlFor="a-role">Cargo</label>
                <select
                  id="a-role"
                  value={form.role}
                  onChange={(e) => setForm({ ...form, role: e.target.value })}
                >
                  {Object.entries(ROLE_LABELS).map(([k, label]) => (
                    <option key={k} value={k}>
                      {label}
                    </option>
                  ))}
                </select>
              </div>
              <div className="gov-field">
                <label htmlFor="a-name">Nombre y Apellido *</label>
                <input
                  id="a-name"
                  required
                  value={form.fullName}
                  onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                />
              </div>
              <div className="gov-field">
                <label htmlFor="a-email">Email de citación CD</label>
                <input
                  id="a-email"
                  type="email"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                />
              </div>
              <div className="gov-field">
                <label htmlFor="a-desde">Desde *</label>
                <input
                  id="a-desde"
                  type="date"
                  required
                  value={form.desde}
                  onChange={(e) => setForm({ ...form, desde: e.target.value })}
                />
              </div>
              <div className="gov-field">
                <label htmlFor="a-vence">Vence *</label>
                <input
                  id="a-vence"
                  type="date"
                  required
                  value={form.vence}
                  onChange={(e) => setForm({ ...form, vence: e.target.value })}
                />
              </div>
              <div className="gov-field">
                <label htmlFor="a-ref">Designación</label>
                <input
                  id="a-ref"
                  value={form.designacionRef}
                  onChange={(e) => setForm({ ...form, designacionRef: e.target.value })}
                />
              </div>
            </div>
            <div className="gov-actions">
              <button type="submit" className="gov-btn gov-btn-primary">
                Guardar autoridad
              </button>
            </div>
          </form>
        )}

        <section className="gov-card">
          {loading ? (
            <p className="gov-kpi-note">Cargando autoridades...</p>
          ) : authorities.length === 0 ? (
            <p className="gov-kpi-note">
              Aún no cargaste las autoridades vigentes (Comisión Directiva + Revisor de Cuentas).
              Usá «+ Cargar autoridad inscripta» para registrarlas en PostgreSQL.
            </p>
          ) : (
            <div className="gov-table-wrap">
              <table className="gov-table">
                <thead>
                  <tr>
                    <th>Cargo</th>
                    <th>Persona</th>
                    <th>Desde</th>
                    <th>Vence</th>
                    <th>Estado</th>
                    <th>Designación</th>
                    <th>Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {authorities.map((a) => (
                    <tr key={a.id}>
                      <td>
                        <strong>{ROLE_LABELS[a.role] || a.role}</strong>{' '}
                        {a.firmaActas && <span className="gov-badge gov-badge-ok">FIRMA</span>}{' '}
                        {(a.role === 'REVISOR_CUENTAS' || a.role === 'VOCAL_SUPLENTE') && (
                          <span className="gov-badge gov-badge-neutral">Voz s/ quórum CD</span>
                        )}{' '}
                        {a.hasDuesArrears && (
                          <span className="gov-badge gov-badge-danger" title="Art. 11°: Para integrar CD se requiere estar al día con tesorería">
                            Mora cuota (Art. 11°)
                          </span>
                        )}
                      </td>
                      <td>
                        <div>{a.fullName}</div>
                        {a.email && <div className="gov-kpi-note">{a.email}</div>}
                      </td>
                      <td>{a.desde}</td>
                      <td>
                        {a.vence}{' '}
                        {a.expiringSoon && (
                          <span className="gov-badge gov-badge-warn">
                            {a.daysUntilExpiry}d
                          </span>
                        )}
                      </td>
                      <td>
                        <span
                          className={`gov-badge ${a.vigente ? 'gov-badge-ok' : 'gov-badge-neutral'}`}
                        >
                          {a.vigente ? 'Vigente' : `Cesó ${a.cesoEl || ''}`}
                        </span>
                      </td>
                      <td>{a.designacionRef}</td>
                      <td>
                        {a.vigente && (
                          <button
                            type="button"
                            className="gov-btn gov-btn-danger"
                            onClick={() => openEndMandateModal(a)}
                          >
                            Registrar cese
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <AdminDialog
          open={Boolean(endModalAuth)}
          onClose={() => !endSubmitting && setEndModalAuth(null)}
          title="Registrar Cese de Mandato"
        >
          {endModalAuth && (
            <form className="admin-form-grid" onSubmit={handleConfirmMarkEnded}>
              <div className="admin-danger-callout admin-field-full">
                <strong>
                  ¿Marcar el cese de mandato de {endModalAuth.fullName} (
                  {ROLE_LABELS[endModalAuth.role] || endModalAuth.role})?
                </strong>
                <ul className="admin-danger-callout-list">
                  <li>Pasará al historial de autoridades y dejará de figurar como vigente en nuevas actas.</li>
                </ul>
              </div>
              <div className="admin-field admin-field-full">
                <label htmlFor="auth-end-date" className="admin-label">
                  Fecha efectiva de cese *
                </label>
                <input
                  id="auth-end-date"
                  type="date"
                  required
                  className="admin-input"
                  value={endDateInput}
                  onChange={(e) => setEndDateInput(e.target.value)}
                />
              </div>
              <div className="admin-dialog-actions">
                <button
                  type="button"
                  className="admin-btn admin-btn-outline"
                  disabled={endSubmitting}
                  onClick={() => setEndModalAuth(null)}
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="admin-btn admin-btn-primary"
                  disabled={endSubmitting}
                >
                  {endSubmitting ? 'Guardando...' : 'Confirmar cese'}
                </button>
              </div>
            </form>
          )}
        </AdminDialog>
      </div>
    </AdminShell>
  );
}
