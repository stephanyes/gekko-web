import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import AdminShell from '../../components/AdminShell';
import AdminDialog from '../../components/AdminDialog';
import {
  closeGovernanceQuotaPeriod,
  getGovernanceQuotaSummary,
  markGovernanceQuotaChargePaid,
  scheduleGovernanceQuotaIncrease,
  updateGovernanceSettings,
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

const MONTH_NAMES_ES = [
  'Enero',
  'Febrero',
  'Marzo',
  'Abril',
  'Mayo',
  'Junio',
  'Julio',
  'Agosto',
  'Septiembre',
  'Octubre',
  'Noviembre',
  'Diciembre',
];

function formatPeriodLabel(period) {
  const [y, m] = String(period || '').split('-').map(Number);
  if (!y || !m || m < 1 || m > 12) return period;
  return `${MONTH_NAMES_ES[m - 1]} ${y}`;
}

const CHARGE_STATUS_LABELS = {
  TO_EMIT: 'A emitir',
  EMITTED: 'Emitida',
  PAID: 'Pagada',
  EXEMPT: 'Eximido',
  SUSPENDED: 'En suspenso (baja sin ratificar)',
};

export default function AdminCuotaSocial() {
  const [period, setPeriod] = useState(getCurrentPeriod);
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [feedback, setFeedback] = useState('');
  const [showIncreaseModal, setShowIncreaseModal] = useState(false);
  const [effectiveFrom, setEffectiveFrom] = useState(() => shiftPeriod(getCurrentPeriod(), 1));
  const [increaseAmounts, setIncreaseAmounts] = useState({});
  const [increaseNotes, setIncreaseNotes] = useState('');
  const [payModalCharge, setPayModalCharge] = useState(null);
  const [payForm, setPayForm] = useState({
    paymentMethod: 'Transferencia Bancaria',
    note: '',
    recordCashMovement: true,
    recordLedgerMovement: true,
  });
  const [paySubmitting, setPaySubmitting] = useState(false);
  const [closePeriodModalOpen, setClosePeriodModalOpen] = useState(false);
  const [closePeriodSubmitting, setClosePeriodSubmitting] = useState(false);

  const refresh = useCallback(async () => {
    try {
      const data = await getGovernanceQuotaSummary(period);
      setSummary(data);
      setError('');
    } catch (err) {
      setError(err?.message || 'No se pudo cargar el control de cuota social.');
    } finally {
      setLoading(false);
    }
  }, [period]);

  useEffect(() => {
    let active = true;
    getGovernanceQuotaSummary(period)
      .then((data) => {
        if (!active) return;
        setSummary(data);
        setError('');
      })
      .catch((err) => {
        if (!active) return;
        setError(err?.message || 'No se pudo cargar el control de cuota social.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [period]);

  const handleChangeOrgan = async (organ) => {
    setError('');
    try {
      await updateGovernanceSettings({ quotaApprovalOrgan: organ });
      setFeedback(
        `Órgano aprobador de cuota social actualizado a ${organ === 'ASAMBLEA' ? 'Asamblea' : 'Comisión Directiva'}.`,
      );
      refresh();
    } catch (err) {
      setError(err?.message || 'No se pudo actualizar el órgano aprobador.');
    }
  };

  const openScheduleModal = () => {
    const initial = {};
    for (const cat of summary?.tarifario ?? []) {
      if (cat.abonaCuota) {
        initial[cat.id] = String(cat.cuotaActualArs ?? '');
      }
    }
    setIncreaseAmounts(initial);
    setIncreaseNotes('');
    setShowIncreaseModal(true);
  };

  const handleScheduleIncrease = async (e) => {
    e.preventDefault();
    setError('');
    const items = Object.entries(increaseAmounts)
      .filter(([, val]) => val !== '' && !Number.isNaN(Number(val)))
      .map(([categoryId, val]) => ({ categoryId, amountArs: Number(val) }));
    if (items.length === 0) {
      setError('Ingresá al menos un monto por categoría.');
      return;
    }
    try {
      await scheduleGovernanceQuotaIncrease({
        effectiveFrom,
        notes: increaseNotes.trim() || undefined,
        items,
      });
      setShowIncreaseModal(false);
      setFeedback(
        'Actualización de cuota social agendada en Pendientes. Se aplicará automáticamente cuando se apruebe en el Acta correspondiente.',
      );
      refresh();
    } catch (err) {
      setError(err?.message || 'No se pudo agendar el aumento.');
    }
  };

  const handleConfirmClosePeriod = async () => {
    setClosePeriodSubmitting(true);
    setError('');
    try {
      const updated = await closeGovernanceQuotaPeriod(period);
      setSummary(updated);
      setClosePeriodModalOpen(false);
      setFeedback(`Período ${period} cerrado y cargos emitidos.`);
    } catch (err) {
      setError(err?.message || 'No se pudo cerrar el período.');
    } finally {
      setClosePeriodSubmitting(false);
    }
  };

  const openPayModal = (charge) => {
    setError('');
    setPayModalCharge(charge);
    setPayForm({
      paymentMethod: 'Transferencia Bancaria',
      note: charge.note || '',
      recordCashMovement: true,
      recordLedgerMovement: true,
    });
  };

  const handleConfirmPay = async (e) => {
    e.preventDefault();
    if (!payModalCharge?.chargeId) return;
    setPaySubmitting(true);
    setError('');
    setFeedback('');
    try {
      await markGovernanceQuotaChargePaid(payModalCharge.chargeId, {
        paymentMethod: payForm.paymentMethod,
        note: payForm.note.trim() || undefined,
        recordCashMovement: payForm.recordCashMovement,
        recordLedgerMovement: payForm.recordLedgerMovement,
      });
      setFeedback(
        `Cuota de ${payModalCharge.fullName} marcada como pagada${payForm.recordCashMovement ? ' y asentada en Caja Societaria' : ''}.`,
      );
      setPayModalCharge(null);
      refresh();
    } catch (err) {
      setError(err?.message || 'No se pudo registrar el pago.');
    } finally {
      setPaySubmitting(false);
    }
  };

  return (
    <AdminShell>
      <div className="gov-wrap">
        <header className="gov-header">
          <div>
            <h1>Cuota Social por Categoría</h1>
            <p className="gov-subtitle">
              Período <strong>{formatPeriodLabel(period)}</strong> ({period}) ·{' '}
              {summary?.periodStatus === 'CLOSED'
                ? 'Cerrado (cuotas emitidas para cobro abajo)'
                : 'Abierto (pendiente de cierre y emisión mensual)'}{' '}
              · Todos los asociados de la misma categoría abonan el mismo valor fijado en acta.
            </p>
          </div>
          <div className="gov-actions">
            <div className="gov-period-switcher" role="group" aria-label="Cambiar período">
              <button
                type="button"
                className="gov-btn gov-btn-sm"
                onClick={() => setPeriod((p) => shiftPeriod(p, -1))}
              >
                ← {formatPeriodLabel(shiftPeriod(period, -1))}
              </button>
              <span className="gov-period-current">{formatPeriodLabel(period)}</span>
              <button
                type="button"
                className="gov-btn gov-btn-sm"
                onClick={() => setPeriod((p) => shiftPeriod(p, 1))}
              >
                {formatPeriodLabel(shiftPeriod(period, 1))} →
              </button>
            </div>
            {summary?.periodStatus === 'OPEN' ? (
              <button
                type="button"
                className="gov-btn gov-btn-primary"
                onClick={() => {
                  setError('');
                  setClosePeriodModalOpen(true);
                }}
              >
                Cerrar mes y emitir cuotas
              </button>
            ) : (
              summary && (
                <span
                  className="gov-badge gov-badge-ok"
                  style={{ padding: '0.45rem 0.85rem', fontSize: '0.8rem' }}
                  title={
                    summary.closedAt
                      ? `Cerrado el ${new Date(summary.closedAt).toLocaleDateString('es-AR')}`
                      : undefined
                  }
                >
                  ✓ Mes cerrado · Cuotas emitidas
                </span>
              )
            )}
          </div>
        </header>

        {error && <div className="gov-alert-banner is-error">{error}</div>}
        {feedback && <div className="gov-alert-banner">{feedback}</div>}

        {loading || !summary ? (
          <div className="gov-card">Cargando cuota social...</div>
        ) : (
          <>
            <section className="gov-grid-4">
              <article className="gov-card">
                <h3 className="gov-card-title">A emitir</h3>
                <div className="gov-kpi-value">{formatArs(summary.kpis.totalToEmitArs)}</div>
                <div className="gov-kpi-note">{summary.kpis.chargesCount} cargos</div>
              </article>
              <article className="gov-card">
                <h3 className="gov-card-title">Eximidos</h3>
                <div className="gov-kpi-value">{summary.kpis.exemptCount}</div>
                <div className="gov-kpi-note">Honorarios / sin cuota</div>
              </article>
              <article className="gov-card">
                <h3 className="gov-card-title">En suspenso</h3>
                <div className="gov-kpi-value">{summary.kpis.suspendedCount}</div>
                <div className="gov-kpi-note">Baja sin ratificar en acta</div>
              </article>
              <article className="gov-card">
                <h3 className="gov-card-title">Asociados activos</h3>
                <div className="gov-kpi-value">{summary.kpis.activeMembersCount}</div>
                <div className="gov-kpi-note">Padrón IGJ vigente</div>
              </article>
            </section>

            <section className="gov-card">
              <div className="gov-header">
                <div>
                  <h3 className="gov-card-title">Tarifario vigente por categoría</h3>
                  <p className="gov-kpi-note">
                    El valor vigente se actualiza automáticamente al aprobarse el Acta
                    correspondiente.
                  </p>
                </div>
                <div className="gov-actions">
                  <Link to="/admin/configuracion" className="gov-btn">
                    Elegir categorías
                  </Link>
                  <button
                    type="button"
                    className="gov-btn gov-btn-primary"
                    onClick={openScheduleModal}
                  >
                    + Agendar aumento para tratar en actas
                  </button>
                </div>
              </div>

              <div className="gov-table-wrap">
                <table className="gov-table">
                  <thead>
                    <tr>
                      <th>Categoría</th>
                      <th>Respaldo en Acta</th>
                      <th>Monto mensual</th>
                    </tr>
                  </thead>
                  <tbody>
                    {summary.tarifario.map((cat) => (
                      <tr key={cat.id}>
                        <td>
                          <strong>{cat.nombre}</strong>
                        </td>
                        <td>{cat.actaRef || '—'}</td>
                        <td>
                          {!cat.abonaCuota ? (
                            <span className="gov-kpi-note">No abona</span>
                          ) : cat.cuotaActualArs != null ? (
                            <strong>{formatArs(cat.cuotaActualArs)}</strong>
                          ) : (
                            <span className="gov-badge gov-badge-warn">FALTA FIJAR</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {summary.pendingIncreases.length > 0 && (
                <div>
                  <h4 className="gov-card-title" style={{ marginBottom: '0.5rem' }}>
                    Próximos aumentos pendientes de acta
                  </h4>
                  <div className="gov-checklist">
                    {summary.pendingIncreases.map((inc) => (
                      <div key={inc.id} className="gov-check-row">
                        <div>
                          <div className="gov-check-title">
                            {inc.title}{' '}
                            <span className="gov-badge gov-badge-warn">FALTA TRATARLO EN UN ACTA</span>
                          </div>
                          <div className="gov-check-desc">
                            Para próxima reunión de{' '}
                            <strong>
                              {inc.targetOrgan === 'ASAMBLEA' ? 'Asamblea' : 'Comisión Directiva'}
                            </strong>{' '}
                            · {inc.description}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div
                style={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  alignItems: 'center',
                  gap: '0.75rem',
                  paddingTop: '0.5rem',
                }}
              >
                <span className="gov-kpi-note">¿Quién aprueba la cuota social?</span>
                <button
                  type="button"
                  className={`gov-tab ${summary.quotaApprovalOrgan === 'ASAMBLEA' ? 'is-active' : ''}`}
                  onClick={() => handleChangeOrgan('ASAMBLEA')}
                >
                  Asamblea (Art. 21 Gekko)
                </button>
                <button
                  type="button"
                  className={`gov-tab ${summary.quotaApprovalOrgan === 'CD' ? 'is-active' : ''}`}
                  onClick={() => handleChangeOrgan('CD')}
                >
                  Comisión Directiva
                </button>
              </div>
              <div className="gov-alert-banner">
                Según el Art. 21 del Estatuto de Gekko, la <strong>Asamblea</strong> fija el valor
                de la cuota social y sus pautas de actualización.
              </div>
            </section>

            <section className="gov-card">
              <h3 className="gov-card-title">Cargos del período ({period})</h3>
              {summary.charges.length === 0 ? (
                <p className="gov-kpi-note">
                  No hay asociados en estado Activo aún. Cuando apruebes altas en un Acta de CD, se
                  computarán aquí automáticamente.
                </p>
              ) : (
                <div className="gov-table-wrap">
                  <table className="gov-table">
                    <thead>
                      <tr>
                        <th>Asociado</th>
                        <th>Categoría</th>
                        <th>Monto</th>
                        <th>Estado</th>
                        <th>Acciones</th>
                      </tr>
                    </thead>
                    <tbody>
                      {summary.charges.map((ch) => (
                        <tr key={ch.memberId}>
                          <td>
                            <strong>{ch.fullName}</strong>{' '}
                            <span className="gov-kpi-note">n.° {ch.memberNumber}</span>
                          </td>
                          <td>{ch.categoryName}</td>
                          <td>{formatArs(ch.amountArs)}</td>
                          <td>
                            <span
                              className={`gov-badge ${
                                ch.status === 'PAID'
                                  ? 'gov-badge-ok'
                                  : ch.status === 'SUSPENDED'
                                    ? 'gov-badge-warn'
                                    : 'gov-badge-neutral'
                              }`}
                            >
                              {CHARGE_STATUS_LABELS[ch.status] || ch.status}
                            </span>
                          </td>
                          <td>
                            {ch.chargeId && ch.status === 'EMITTED' && (
                              <button
                                type="button"
                                className="gov-btn gov-btn-primary"
                                onClick={() => openPayModal(ch)}
                              >
                                Marcar pagada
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
          </>
        )}

        {showIncreaseModal && (
          <div className="gov-modal-backdrop" role="dialog" aria-modal="true">
            <form className="gov-modal-card" onSubmit={handleScheduleIncrease}>
              <h2 style={{ margin: 0 }}>Agendar actualización de cuota social</h2>
              <p className="gov-kpi-note" style={{ margin: 0 }}>
                Se creará un ítem en <strong>Pendientes</strong> para tratar en{' '}
                <strong>
                  {summary?.quotaApprovalOrgan === 'ASAMBLEA' ? 'Asamblea' : 'Comisión Directiva'}
                </strong>
                . Recién impactará al confirmarse el acta.
              </p>
              <div className="gov-field">
                <label>Vigencia desde (YYYY-MM) *</label>
                <input
                  required
                  placeholder="2027-01"
                  value={effectiveFrom}
                  onChange={(e) => setEffectiveFrom(e.target.value)}
                />
              </div>
              <div className="gov-form-grid">
                {(summary?.tarifario ?? [])
                  .filter((c) => c.abonaCuota)
                  .map((cat) => (
                    <div key={cat.id} className="gov-field">
                      <label>{cat.nombre} (ARS)</label>
                      <input
                        type="number"
                        min={0}
                        value={increaseAmounts[cat.id] ?? ''}
                        onChange={(e) =>
                          setIncreaseAmounts((prev) => ({ ...prev, [cat.id]: e.target.value }))
                        }
                      />
                    </div>
                  ))}
              </div>
              <div className="gov-field">
                <label>Fundamento / Notas</label>
                <textarea
                  rows={2}
                  value={increaseNotes}
                  onChange={(e) => setIncreaseNotes(e.target.value)}
                />
              </div>
              <div className="gov-actions" style={{ justifyContent: 'flex-end' }}>
                <button
                  type="button"
                  className="gov-btn"
                  onClick={() => setShowIncreaseModal(false)}
                >
                  Cancelar
                </button>
                <button type="submit" className="gov-btn gov-btn-primary">
                  Enviar a Pendientes de Acta
                </button>
              </div>
            </form>
          </div>
        )}

        <AdminDialog
          open={Boolean(payModalCharge)}
          onClose={() => !paySubmitting && setPayModalCharge(null)}
          title={
            payModalCharge
              ? `Registrar Cobro de Cuota — ${payModalCharge.fullName}`
              : 'Registrar Cobro de Cuota'
          }
        >
          {payModalCharge && (
            <form className="admin-form-grid" onSubmit={handleConfirmPay}>
              <div className="admin-field admin-field-full">
                <p className="gov-kpi-note" style={{ margin: 0 }}>
                  Categoría <strong>{payModalCharge.categoryName}</strong> · Monto:{' '}
                  <strong>{formatArs(payModalCharge.amountArs)}</strong>
                </p>
              </div>
              <div className="admin-field admin-field-full">
                <label htmlFor="cuota-medio-pago" className="admin-label">
                  Medio de cobro *
                </label>
                <select
                  id="cuota-medio-pago"
                  className="admin-select"
                  value={payForm.paymentMethod}
                  onChange={(e) => setPayForm((p) => ({ ...p, paymentMethod: e.target.value }))}
                >
                  <option value="Transferencia Bancaria">Transferencia Bancaria (Banco)</option>
                  <option value="Mercado Pago">Mercado Pago (ONG)</option>
                  <option value="Efectivo Sede">Efectivo en Sede</option>
                  <option value="Débito Automático">Débito Automático</option>
                </select>
              </div>
              <div className="admin-field admin-field-full">
                <label htmlFor="cuota-nota" className="admin-label">
                  Referencia / N° de transferencia (opcional)
                </label>
                <input
                  id="cuota-nota"
                  type="text"
                  className="admin-input"
                  maxLength={300}
                  placeholder="Ej: Comp. Banco #4821 o Recibo ARCA"
                  value={payForm.note}
                  onChange={(e) => setPayForm((p) => ({ ...p, note: e.target.value }))}
                />
              </div>
              <div className="admin-field admin-field-full">
                <label className="gov-check-row">
                  <input
                    type="checkbox"
                    checked={payForm.recordCashMovement}
                    onChange={(e) =>
                      setPayForm((p) => ({ ...p, recordCashMovement: e.target.checked }))
                    }
                  />
                  <span>Registrar ingreso automático en Caja Societaria</span>
                </label>
              </div>
              <div className="admin-field admin-field-full">
                <label className="gov-check-row">
                  <input
                    type="checkbox"
                    checked={payForm.recordLedgerMovement}
                    onChange={(e) =>
                      setPayForm((p) => ({ ...p, recordLedgerMovement: e.target.checked }))
                    }
                  />
                  <span>Impactar en Libro Financiero y Consolidado ARCA</span>
                </label>
              </div>
              <div className="admin-dialog-actions">
                <button
                  type="button"
                  className="admin-btn admin-btn-outline"
                  disabled={paySubmitting}
                  onClick={() => setPayModalCharge(null)}
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="admin-btn admin-btn-primary"
                  disabled={paySubmitting}
                >
                  {paySubmitting ? 'Registrando...' : 'Confirmar cobro'}
                </button>
              </div>
            </form>
          )}
        </AdminDialog>

        <AdminDialog
          open={closePeriodModalOpen}
          onClose={() => !closePeriodSubmitting && setClosePeriodModalOpen(false)}
          title={`Cerrar Período ${period}`}
        >
          <div className="admin-form-grid">
            <div className="admin-danger-callout admin-field-full">
              <strong>
                ¿Cerrar el período {period} y emitir los cargos de cuota social por categoría?
              </strong>
              <ul className="admin-danger-callout-list">
                <li>Se congelarán los montos emitidos para los asociados activos vigentes.</li>
                <li>Luego podrás registrar el cobro individual de cada cuota hacia Caja y ARCA.</li>
              </ul>
            </div>
            <div className="admin-dialog-actions">
              <button
                type="button"
                className="admin-btn admin-btn-outline"
                disabled={closePeriodSubmitting}
                onClick={() => setClosePeriodModalOpen(false)}
              >
                Cancelar
              </button>
              <button
                type="button"
                className="admin-btn admin-btn-primary"
                disabled={closePeriodSubmitting}
                onClick={handleConfirmClosePeriod}
              >
                {closePeriodSubmitting ? 'Emitiendo...' : 'Confirmar cierre y emisión'}
              </button>
            </div>
          </div>
        </AdminDialog>
      </div>
    </AdminShell>
  );
}
