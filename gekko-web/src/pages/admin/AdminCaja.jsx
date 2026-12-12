import { useCallback, useEffect, useState } from 'react';
import AdminShell from '../../components/AdminShell';
import AdminDialog from '../../components/AdminDialog';
import {
  approveGovernanceCashMovement,
  attachGovernanceCashInvoice,
  createGovernanceCashMovement,
  deleteGovernanceCashMovement,
  listGovernanceCashMovements,
} from '../../api/governance';
import './AdminGovernance.css';

function getCurrentPeriod() {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
}

function shiftPeriod(period, deltaMonths) {
  const [y, m] = period.split('-').map(Number);
  const d = new Date(Date.UTC(y, m - 1 + deltaMonths, 1));
  return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, '0')}`;
}

function formatArs(amount) {
  return `$ ${Number(amount || 0).toLocaleString('es-AR')}`;
}

export function CajaSocietariaPanel({ embedded = false }) {
  const [period, setPeriod] = useState(getCurrentPeriod);
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [invoiceModalMov, setInvoiceModalMov] = useState(null);
  const [invoiceUrlInput, setInvoiceUrlInput] = useState('');
  const [invoiceSubmitting, setInvoiceSubmitting] = useState(false);
  const [deleteModalMov, setDeleteModalMov] = useState(null);
  const [deleteSubmitting, setDeleteSubmitting] = useState(false);
  const [form, setForm] = useState({
    movementDate: new Date().toISOString().slice(0, 10),
    type: 'EGRESO',
    concept: '',
    origin: 'Carga directa',
    amountArs: '',
    invoiceFileKey: '',
    sendToPendingMinute: true,
  });

  const refresh = useCallback(async () => {
    try {
      const res = await listGovernanceCashMovements(period);
      setData(res);
      setError('');
    } catch (err) {
      setError(err?.message || 'No se pudo cargar la caja societaria.');
    } finally {
      setLoading(false);
    }
  }, [period]);

  useEffect(() => {
    let active = true;
    listGovernanceCashMovements(period)
      .then((res) => {
        if (!active) return;
        setData(res);
        setError('');
      })
      .catch((err) => {
        if (!active) return;
        setError(err?.message || 'No se pudo cargar la caja societaria.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [period]);

  const handleCreate = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await createGovernanceCashMovement({
        movementDate: form.movementDate,
        type: form.type,
        concept: form.concept,
        origin: form.origin,
        amountArs: Number(form.amountArs),
        invoiceFileKey: form.invoiceFileKey.trim() || null,
        sendToPendingMinute: form.sendToPendingMinute,
      });
      setForm((prev) => ({ ...prev, concept: '', amountArs: '', invoiceFileKey: '' }));
      setShowForm(false);
      setPeriod(form.movementDate.slice(0, 7));
      refresh();
    } catch (err) {
      setError(err?.message || 'No se pudo cargar el movimiento.');
    }
  };

  const handleApprove = async (id) => {
    setError('');
    try {
      await approveGovernanceCashMovement(id);
      refresh();
    } catch (err) {
      setError(err?.message || 'No se pudo aprobar el movimiento.');
    }
  };

  const openAttachInvoiceModal = (mov) => {
    setError('');
    setInvoiceModalMov(mov);
    setInvoiceUrlInput(mov.invoiceFileKey || '');
  };

  const handleConfirmAttachInvoice = async (e) => {
    e.preventDefault();
    if (!invoiceModalMov) return;
    setInvoiceSubmitting(true);
    setError('');
    try {
      await attachGovernanceCashInvoice(invoiceModalMov.id, invoiceUrlInput.trim());
      setInvoiceModalMov(null);
      refresh();
    } catch (err) {
      setError(err?.message || 'No se pudo adjuntar la factura.');
    } finally {
      setInvoiceSubmitting(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteModalMov) return;
    setDeleteSubmitting(true);
    setError('');
    try {
      await deleteGovernanceCashMovement(deleteModalMov.id);
      setDeleteModalMov(null);
      refresh();
    } catch (err) {
      setError(err?.message || 'No se pudo eliminar el movimiento.');
    } finally {
      setDeleteSubmitting(false);
    }
  };

  const content = (
    <div className={embedded ? '' : 'gov-wrap'} style={embedded ? { display: 'flex', flexDirection: 'column', gap: '1.15rem' } : undefined}>
      <header className="gov-header">
        <div>
          {embedded ? (
            <h2 className="admin-card-title" style={{ margin: 0 }}>
              Caja Societaria &amp; Aprobaciones para Actas CD (IGJ)
            </h2>
          ) : (
            <h1>Caja Societaria</h1>
          )}
          <p className="gov-subtitle">
            Período <strong>{period}</strong> · Los movimientos nacen{' '}
            <strong>SIN APROBAR</strong> y no alteran el saldo hasta aprobarse aquí o en Acta CD.
          </p>
        </div>
          <div className="gov-actions">
            <button
              type="button"
              className="gov-btn"
              onClick={() => setPeriod((p) => shiftPeriod(p, -1))}
            >
              ← {shiftPeriod(period, -1)}
            </button>
            <button
              type="button"
              className="gov-btn"
              onClick={() => setPeriod((p) => shiftPeriod(p, 1))}
            >
              {shiftPeriod(period, 1)} →
            </button>
            <button
              type="button"
              className="gov-btn gov-btn-primary"
              onClick={() => setShowForm((v) => !v)}
            >
              {showForm ? 'Cerrar' : '+ Cargar movimiento'}
            </button>
          </div>
        </header>

        {error && <div className="gov-alert-banner is-error">{error}</div>}
        {data?.cashRetentionAlert?.exceeded && (
          <div className="gov-alert-banner is-error">
            <strong>Alerta de caja (Art. 19° inc. f):</strong> {data.cashRetentionAlert.message}
          </div>
        )}

        {showForm && (
          <form className="gov-card" onSubmit={handleCreate}>
            <h3 className="gov-card-title">Nuevo movimiento de caja</h3>
            <div className="gov-form-grid">
              <div className="gov-field">
                <label>Fecha *</label>
                <input
                  type="date"
                  required
                  value={form.movementDate}
                  onChange={(e) => setForm({ ...form, movementDate: e.target.value })}
                />
              </div>
              <div className="gov-field">
                <label>Tipo *</label>
                <select
                  value={form.type}
                  onChange={(e) => setForm({ ...form, type: e.target.value })}
                >
                  <option value="EGRESO">Egreso / Gasto</option>
                  <option value="INGRESO">Ingreso</option>
                </select>
              </div>
              <div className="gov-field">
                <label>Monto (ARS) *</label>
                <input
                  type="number"
                  min={1}
                  required
                  value={form.amountArs}
                  onChange={(e) => setForm({ ...form, amountArs: e.target.value })}
                />
              </div>
              <div className="gov-field">
                <label>Concepto *</label>
                <input
                  required
                  value={form.concept}
                  onChange={(e) => setForm({ ...form, concept: e.target.value })}
                />
              </div>
              <div className="gov-field">
                <label>Factura / Comprobante (URL o ref.)</label>
                <input
                  value={form.invoiceFileKey}
                  onChange={(e) => setForm({ ...form, invoiceFileKey: e.target.value })}
                />
              </div>
            </div>
            <label className="gov-check-row">
              <input
                type="checkbox"
                checked={form.sendToPendingMinute}
                onChange={(e) => setForm({ ...form, sendToPendingMinute: e.target.checked })}
              />
              <span>
                Enviar también a la bandeja de <strong>Pendientes</strong> para ratificar en la
                próxima Acta de Comisión Directiva
              </span>
            </label>
            <div className="gov-actions">
              <button type="submit" className="gov-btn gov-btn-primary">
                Guardar movimiento (SIN APROBAR)
              </button>
            </div>
          </form>
        )}

        {loading || !data ? (
          <div className="gov-card">Cargando caja...</div>
        ) : (
          <>
            <section className="gov-grid-4">
              <article className="gov-card">
                <h3 className="gov-card-title">Ingresos</h3>
                <div className="gov-kpi-value">{formatArs(data.kpis.ingresosArs)}</div>
                <div className="gov-kpi-note">Aprobados y cuotas</div>
              </article>
              <article className="gov-card">
                <h3 className="gov-card-title">Cuotas cobradas</h3>
                <div className="gov-kpi-value">{formatArs(data.kpis.cuotasCobradasArs)}</div>
                <div className="gov-kpi-note">{data.kpis.cuotasCobradasCount} socios</div>
              </article>
              <article className="gov-card">
                <h3 className="gov-card-title">Egresos</h3>
                <div className="gov-kpi-value">{formatArs(data.kpis.egresosArs)}</div>
                <div className="gov-kpi-note">Aprobados</div>
              </article>
              <article className="gov-card">
                <h3 className="gov-card-title">Saldo</h3>
                <div className="gov-kpi-value">{formatArs(data.kpis.saldoArs)}</div>
                <div className="gov-kpi-note">
                  {data.kpis.pendingApprovalCount} sin aprobar, fuera del total
                </div>
              </article>
            </section>

            <section className="gov-card">
              <h3 className="gov-card-title">Movimientos del período</h3>
              {data.movements.length === 0 ? (
                <p className="gov-kpi-note">No hay movimientos cargados en {period}.</p>
              ) : (
                <div className="gov-table-wrap">
                  <table className="gov-table">
                    <thead>
                      <tr>
                        <th>Fecha</th>
                        <th>Concepto</th>
                        <th>Origen</th>
                        <th>Monto</th>
                        <th>Acciones</th>
                      </tr>
                    </thead>
                    <tbody>
                      {data.movements.map((mov) => (
                        <tr key={mov.id}>
                          <td>{mov.movementDate}</td>
                          <td>
                            <div>
                              <strong>{mov.concept}</strong>{' '}
                              {mov.status === 'PENDING_APPROVAL' ? (
                                <span className="gov-badge gov-badge-warn">SIN APROBAR</span>
                              ) : (
                                <span className="gov-badge gov-badge-ok">APROBADO</span>
                              )}{' '}
                              {mov.quotaChargeId && (
                                <span className="gov-badge gov-badge-neutral">Cuota social</span>
                              )}
                            </div>
                            <div className="gov-kpi-note">
                              {mov.type === 'INGRESO' ? 'Ingreso' : 'Egreso'}
                              {mov.invoiceFileKey ? ` · Factura adjunta` : ''}
                            </div>
                          </td>
                          <td>{mov.origin}</td>
                          <td>
                            <strong>{formatArs(mov.amountArs)}</strong>
                          </td>
                          <td>
                            <div className="gov-actions">
                              <button
                                type="button"
                                className="gov-btn"
                                onClick={() => openAttachInvoiceModal(mov)}
                              >
                                {mov.invoiceFileKey ? 'Ver / editar factura' : 'Adjuntar factura'}
                              </button>
                              {mov.status === 'PENDING_APPROVAL' && (
                                <>
                                  <button
                                    type="button"
                                    className="gov-btn gov-btn-primary"
                                    onClick={() => handleApprove(mov.id)}
                                  >
                                    Aprobar
                                  </button>
                                  <button
                                    type="button"
                                    className="gov-btn gov-btn-danger"
                                    onClick={() => setDeleteModalMov(mov)}
                                  >
                                    Eliminar
                                  </button>
                                </>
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
          </>
        )}

        <AdminDialog
          open={Boolean(invoiceModalMov)}
          onClose={() => !invoiceSubmitting && setInvoiceModalMov(null)}
          title="Adjuntar Factura / Comprobante"
        >
          {invoiceModalMov && (
            <form className="admin-form-grid" onSubmit={handleConfirmAttachInvoice}>
              <div className="admin-field admin-field-full">
                <p className="gov-kpi-note" style={{ margin: 0 }}>
                  Movimiento: <strong>{invoiceModalMov.concept}</strong> (
                  {formatArs(invoiceModalMov.amountArs)})
                </p>
              </div>
              <div className="admin-field admin-field-full">
                <label htmlFor="caja-invoice-url" className="admin-label">
                  URL o referencia del comprobante *
                </label>
                <input
                  id="caja-invoice-url"
                  type="text"
                  required
                  minLength={3}
                  maxLength={500}
                  className="admin-input"
                  placeholder="Ej: https://... o FC-B 0001-00000123"
                  value={invoiceUrlInput}
                  onChange={(e) => setInvoiceUrlInput(e.target.value)}
                />
              </div>
              <div className="admin-dialog-actions">
                <button
                  type="button"
                  className="admin-btn admin-btn-outline"
                  disabled={invoiceSubmitting}
                  onClick={() => setInvoiceModalMov(null)}
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="admin-btn admin-btn-primary"
                  disabled={invoiceSubmitting}
                >
                  {invoiceSubmitting ? 'Guardando...' : 'Guardar comprobante'}
                </button>
              </div>
            </form>
          )}
        </AdminDialog>

        <AdminDialog
          open={Boolean(deleteModalMov)}
          onClose={() => !deleteSubmitting && setDeleteModalMov(null)}
          title="Eliminar Movimiento sin Aprobar"
        >
          {deleteModalMov && (
            <div className="admin-form-grid">
              <div className="admin-danger-callout admin-field-full">
                <strong>¿Eliminar este movimiento de caja sin aprobar?</strong>
                <p style={{ margin: '6px 0 0' }}>
                  {deleteModalMov.concept} · {formatArs(deleteModalMov.amountArs)}
                </p>
              </div>
              <div className="admin-dialog-actions">
                <button
                  type="button"
                  className="admin-btn admin-btn-outline"
                  disabled={deleteSubmitting}
                  onClick={() => setDeleteModalMov(null)}
                >
                  Cancelar
                </button>
                <button
                  type="button"
                  className="admin-btn admin-btn-primary"
                  disabled={deleteSubmitting}
                  onClick={handleConfirmDelete}
                >
                  {deleteSubmitting ? 'Eliminando...' : 'Sí, eliminar movimiento'}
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

export default function AdminCaja() {
  return <CajaSocietariaPanel embedded={false} />;
}
