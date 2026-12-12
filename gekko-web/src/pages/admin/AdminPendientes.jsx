import { useCallback, useEffect, useState } from 'react';
import AdminShell from '../../components/AdminShell';
import AdminDialog from '../../components/AdminDialog';
import {
  cancelGovernancePending,
  createGovernancePending,
  listGovernancePending,
} from '../../api/governance';
import './AdminGovernance.css';

const TYPE_LABELS = {
  ALTA_ASOCIADO: 'Alta de asociado',
  BAJA_ASOCIADO: 'Baja de asociado',
  CAMBIO_DATOS: 'Cambio de datos',
  CAMBIO_CATEGORIA: 'Cambio de categoría',
  CAMBIO_CUOTA: 'Cambio de cuota social',
  MOVIMIENTO_CAJA: 'Movimiento de caja',
  OTRO: 'Otro tema',
};

export default function AdminPendientes() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [itemAEliminar, setItemAEliminar] = useState(null);
  const [eliminando, setEliminando] = useState(false);
  const [form, setForm] = useState({
    type: 'OTRO',
    targetOrgan: 'CD',
    title: '',
    description: '',
  });

  const loadPending = useCallback(async () => {
    try {
      const data = await listGovernancePending();
      setItems(data);
      setError('');
    } catch (err) {
      setError(err?.message || 'No se pudo cargar la bandeja de pendientes.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    listGovernancePending()
      .then((data) => {
        if (!active) return;
        setItems(data);
        setError('');
      })
      .catch((err) => {
        if (!active) return;
        setError(err?.message || 'No se pudo cargar la bandeja de pendientes.');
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
      await createGovernancePending(form);
      setForm({ type: 'OTRO', targetOrgan: 'CD', title: '', description: '' });
      setShowForm(false);
      loadPending();
    } catch (err) {
      setError(err?.message || 'No se pudo agregar el pendiente.');
    }
  };

  const confirmarEliminar = async () => {
    if (!itemAEliminar) return;
    setEliminando(true);
    setError('');
    try {
      await cancelGovernancePending(itemAEliminar.id);
      setItemAEliminar(null);
      loadPending();
    } catch (err) {
      setError(err?.message || 'No se pudo quitar el pendiente.');
    } finally {
      setEliminando(false);
    }
  };

  return (
    <AdminShell>
      <div className="gov-wrap">
        <header className="gov-header">
          <div>
            <h1>Pendientes para Próxima Reunión</h1>
            <p className="gov-subtitle">
              {items.length} {items.length === 1 ? 'movimiento' : 'movimientos'} sin tratar · Todo
              cambio societario pasa por esta bandeja antes de plasmarse en acta.
            </p>
          </div>
          <div className="gov-actions">
            <button
              type="button"
              className="gov-btn gov-btn-primary"
              onClick={() => setShowForm((v) => !v)}
            >
              {showForm ? 'Cerrar' : '+ Agregar pendiente'}
            </button>
          </div>
        </header>

        {error && <div className="gov-alert-banner is-error">{error}</div>}

        {showForm && (
          <form className="gov-card" onSubmit={handleCreate}>
            <h3 className="gov-card-title">Nuevo tema o movimiento a tratar en acta</h3>
            <div className="gov-form-grid">
              <div className="gov-field">
                <label htmlFor="p-type">Tipo</label>
                <select
                  id="p-type"
                  value={form.type}
                  onChange={(e) => setForm({ ...form, type: e.target.value })}
                >
                  {Object.entries(TYPE_LABELS).map(([k, label]) => (
                    <option key={k} value={k}>
                      {label}
                    </option>
                  ))}
                </select>
              </div>
              <div className="gov-field">
                <label htmlFor="p-organ">Órgano competente</label>
                <select
                  id="p-organ"
                  value={form.targetOrgan}
                  onChange={(e) => setForm({ ...form, targetOrgan: e.target.value })}
                >
                  <option value="CD">Comisión Directiva</option>
                  <option value="ASAMBLEA">Asamblea (ej. cuota social Art. 21)</option>
                </select>
              </div>
              <div className="gov-field">
                <label htmlFor="p-title">Título *</label>
                <input
                  id="p-title"
                  required
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                />
              </div>
            </div>
            <div className="gov-field">
              <label htmlFor="p-desc">Detalle / Punteo</label>
              <textarea
                id="p-desc"
                rows={3}
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
              />
            </div>
            <div className="gov-actions">
              <button type="submit" className="gov-btn gov-btn-primary">
                Guardar en bandeja
              </button>
            </div>
          </form>
        )}

        <section className="gov-card">
          <h3 className="gov-card-title">Para la próxima reunión</h3>
          {loading ? (
            <p className="gov-kpi-note">Cargando bandeja...</p>
          ) : items.length === 0 ? (
            <p className="gov-kpi-note">
              No hay pendientes sin tratar. Cuando cargues un nuevo asociado, una baja o un cambio
              de cuota, aparecerá acá listo para incorporarlo al Orden del Día.
            </p>
          ) : (
            <div className="gov-checklist">
              {items.map((item, idx) => (
                <div
                  key={item.id}
                  className="gov-check-row"
                  style={{ justifyContent: 'space-between', alignItems: 'center' }}
                >
                  <div>
                    <div className="gov-check-title">
                      {idx + 1}) {item.title}
                    </div>
                    <div className="gov-check-desc">
                      <span className="gov-badge gov-badge-neutral">
                        {TYPE_LABELS[item.type] || item.type}
                      </span>{' '}
                      · Órgano:{' '}
                      <strong>
                        {item.targetOrgan === 'CD' ? 'Comisión Directiva' : 'Asamblea'}
                      </strong>{' '}
                      · Ingresado el {new Date(item.createdAt).toLocaleDateString('es-AR')}
                      {item.description ? ` — ${item.description}` : ''}
                    </div>
                  </div>
                  <button
                    type="button"
                    className="gov-btn gov-btn-danger"
                    onClick={() => setItemAEliminar(item)}
                  >
                    Eliminar
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      <AdminDialog
        open={Boolean(itemAEliminar)}
        onClose={() => !eliminando && setItemAEliminar(null)}
        title="Quitar ítem de Pendientes"
      >
        {itemAEliminar && (
          <div className="admin-form-grid">
            <div className="admin-danger-callout admin-field-full">
              <strong>¿Quitar este tema de la bandeja para la próxima reunión?</strong>
              <p style={{ margin: '6px 0 8px', color: 'var(--ink)', fontWeight: 600 }}>
                {itemAEliminar.title}
              </p>
              <ul className="admin-danger-callout-list">
                <li>
                  Se marcará como <strong>CANCELLED</strong> (no se borra físicamente) y quedará registrado en el log de auditoría.
                </li>
                <li>Dejará de aparecer en el Orden del Día al generar la próxima acta.</li>
                <li>
                  No revierte cambios operativos ya hechos en el Padrón o Caja (esos se gestionan desde su propia ficha).
                </li>
              </ul>
            </div>

            <div className="admin-dialog-actions">
              <button
                type="button"
                className="admin-btn admin-btn-outline"
                disabled={eliminando}
                onClick={() => setItemAEliminar(null)}
              >
                Cancelar
              </button>
              <button
                type="button"
                className="admin-btn admin-btn-danger"
                disabled={eliminando}
                onClick={confirmarEliminar}
              >
                {eliminando ? 'Quitando...' : 'Quitar de pendientes'}
              </button>
            </div>
          </div>
        )}
      </AdminDialog>
    </AdminShell>
  );
}
