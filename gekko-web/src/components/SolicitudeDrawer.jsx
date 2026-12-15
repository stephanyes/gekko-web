import { useEffect, useId, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { useSolicitude } from '../context/useSolicitude';
import { publicApi } from '../api/endpoints';
import { LEGAL_DECLARATION_CHECKBOX } from '../data/legalNotice';
import {
  buildWhatsAppSolicitudeUrl,
  INSTITUTIONAL_BANK_DATA,
  IS_API_ENABLED,
  LOGISTICS_CONTRIBUTION_ARS,
} from '../utils/siteConfig';
import { WhatsAppGummyIcon } from './GekkoIcons';
import LegalNoticeAccordion from './LegalNoticeAccordion';
import './SolicitudeDrawer.css';

function formatArs(value) {
  return new Intl.NumberFormat('es-AR', {
    style: 'currency',
    currency: 'ARS',
    maximumFractionDigits: 0,
  }).format(Number(value) || 0);
}

function SolicitudeBagIcon({ size = 16 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M6.5 8h11l1 12H5.5L6.5 8Z"
        stroke="currentColor"
        strokeWidth="1.9"
        strokeLinejoin="round"
      />
      <path
        d="M9 8V6.5a3 3 0 0 1 6 0V8"
        stroke="currentColor"
        strokeWidth="1.9"
        strokeLinecap="round"
      />
    </svg>
  );
}

function EmptyBagIcon() {
  return (
    <svg width="34" height="34" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M6.5 8.5h11l1 11.5H5.5l1-11.5Z"
        stroke="currentColor"
        strokeWidth="1.3"
        strokeLinejoin="round"
      />
      <path
        d="M9 8.5V6.8a3 3 0 0 1 6 0v1.7"
        stroke="currentColor"
        strokeWidth="1.3"
        strokeLinecap="round"
      />
      <path
        d="M12 12.2v4.2M9.9 14.3h4.2"
        stroke="currentColor"
        strokeWidth="1.3"
        strokeLinecap="round"
      />
    </svg>
  );
}

const REPROCANN_SEGMENTS = [
  { value: 'vigente', label: 'Credencial vigente' },
  { value: 'en_tramite', label: 'En trámite' },
  { value: 'asesoramiento', label: 'Asesoramiento' },
];

export function SolicitudeCartButton({ variant = 'auto', className = '' }) {
  const { totalItemsCount, totalFlowerGrams, totalExtractUnits, openDrawer } = useSolicitude();

  const summaryParts = [];
  if (totalFlowerGrams > 0) summaryParts.push(`${totalFlowerGrams} g`);
  if (totalExtractUnits > 0) summaryParts.push(`${totalExtractUnits} u`);

  return (
    <button
      type="button"
      className={`gekko-cart-btn is-${variant} ${totalItemsCount > 0 ? 'has-items' : ''} ${className}`.trim()}
      onClick={openDrawer}
      aria-label={
        totalItemsCount > 0
          ? `Abrir solicitud (${totalItemsCount} ítems seleccionados)`
          : 'Abrir solicitud institucional'
      }
    >
      <SolicitudeBagIcon size={16} />
      <span className="gekko-cart-label">Solicitud</span>
      {totalItemsCount > 0 && (
        <span className="gekko-cart-badge">
          {summaryParts.join(' · ') || totalItemsCount}
        </span>
      )}
    </button>
  );
}

export function SolicitudeQuickButton({ item, variant = 'dark', className = '' }) {
  const { items, addItem, setItemQuantity, openDrawer } = useSolicitude();
  const normalizedId = String(item.id || item.name || 'item')
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, '-');
  const existing = items.find((i) => i.id === normalizedId);
  const isExtract =
    item.unit === 'frasco' ||
    item.category === 'aceites' ||
    item.category === 'aceite' ||
    item.category === 'extracto' ||
    /aceite|gotero|extracto|cbd/i.test(item.name || '');

  if (!existing) {
    return (
      <button
        type="button"
        className={`gekko-sel-btn is-${variant} ${className}`.trim()}
        onClick={() => addItem(item)}
      >
        <span>+ Sumar a solicitud</span>
      </button>
    );
  }

  return (
    <div className={`gekko-sel-stepper is-${variant} ${className}`.trim()}>
      <button
        type="button"
        className="gekko-sel-step-btn"
        aria-label={`Reducir cantidad de ${item.name}`}
        onClick={() =>
          setItemQuantity(normalizedId, existing.quantity - (isExtract ? 1 : 5))
        }
      >
        −
      </button>
      <button
        type="button"
        className="gekko-sel-step-label"
        onClick={openDrawer}
        title="Ver solicitud"
      >
        {existing.quantity} {isExtract ? (existing.quantity === 1 ? 'frasco' : 'frascos') : 'g'}
      </button>
      <button
        type="button"
        className="gekko-sel-step-btn"
        aria-label={`Sumar cantidad de ${item.name}`}
        onClick={() =>
          setItemQuantity(normalizedId, existing.quantity + (isExtract ? 1 : 5))
        }
      >
        +
      </button>
    </div>
  );
}

function useSolicitudeTheme(pathname, hash) {
  if (pathname.startsWith('/v2') || pathname.startsWith('/v4') || pathname.startsWith('/v7')) {
    return 'dark';
  }
  if (pathname.startsWith('/v6')) {
    return hash === '#cultivo' ? 'dark' : 'warm';
  }
  if (pathname.startsWith('/v3') || pathname.startsWith('/v5')) {
    return 'warm';
  }
  if (typeof document !== 'undefined') {
    return document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'warm';
  }
  return 'warm';
}

export default function SolicitudeDrawer() {
  const { pathname, hash } = useLocation();
  const drawerTheme = useSolicitudeTheme(pathname, hash);

  const {
    items,
    drawerOpen,
    openDrawer,
    closeDrawer,
    setItemQuantity,
    canSetItemQuantity,
    removeItem,
    clearItems,
    totalFlowerGrams,
    totalExtractUnits,
    reprocannQuotaPct,
    estimatedContributionArs,
    maxFlowerGrams,
    maxBottles,
    capWarning,
    clearCapWarning,
  } = useSolicitude();

  const dialogRef = useRef(null);
  const titleId = useId();
  const [step, setStep] = useState(1);
  const [form, setForm] = useState({
    nombre: '',
    apellido: '',
    telefono: '',
    dni: '',
    reprocannStatus: 'vigente',
    modality: 'retiro',
    barrioCaba: '',
    notas: '',
    aceptaMarcoLegal: false,
  });
  const [copiedField, setCopiedField] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submittedOrder, setSubmittedOrder] = useState(null);
  const [formError, setFormError] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const [shakeTick, setShakeTick] = useState(0);
  const [mobileSummaryOpen, setMobileSummaryOpen] = useState(false);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (drawerOpen && !dialog.open && typeof dialog.showModal === 'function') {
      dialog.showModal();
    } else if (!drawerOpen && dialog.open) {
      dialog.close();
    }
  }, [drawerOpen]);

  const logisticsArs = form.modality === 'envio' ? LOGISTICS_CONTRIBUTION_ARS : 0;
  const grandTotalArs = estimatedContributionArs + logisticsArs;

  const whatsappUrl = buildWhatsAppSolicitudeUrl({
    items,
    modality: form.modality,
    reprocannStatus: form.reprocannStatus,
    notes:
      form.modality === 'envio' && form.barrioCaba
        ? `Zona CABA: ${form.barrioCaba}${form.notas ? ` · ${form.notas}` : ''}`
        : form.notas,
  });

  const handleCopy = async (label, value) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedField(label);
      window.setTimeout(() => setCopiedField(''), 1800);
    } catch {
      setCopiedField('');
    }
  };

  const goToStep = (nextStep) => {
    setFormError('');
    setFieldErrors({});
    setStep(nextStep);
  };

  const clearFieldError = (field) => {
    if (fieldErrors[field]) {
      setFieldErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
    if (formError) setFormError('');
  };

  const handleNextFromStep1 = (e) => {
    e.preventDefault();
    const errs = {};
    if (!form.nombre.trim()) errs.nombre = true;
    if (!form.telefono.trim()) errs.telefono = true;
    if (Object.keys(errs).length > 0) {
      setFieldErrors(errs);
      setFormError('Completá tu nombre y teléfono/WhatsApp para continuar.');
      return;
    }
    goToStep(2);
  };

  const handleNextFromStep2 = () => {
    if (form.modality === 'envio' && !form.barrioCaba.trim()) {
      setFieldErrors({ barrioCaba: true });
      setFormError('Indicá tu barrio o dirección en CABA para coordinar el envío.');
      return;
    }
    goToStep(3);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.aceptaMarcoLegal) {
      setFieldErrors({ aceptaMarcoLegal: true });
      setShakeTick((n) => n + 1);
      setFormError('Confirmá la declaración jurada bajo Ley 27.350 para enviar.');
      return;
    }

    setFormError('');
    setFieldErrors({});
    setSubmitting(true);

    const summaryText = items
      .map(
        (i) =>
          `${i.name} (${i.quantity} ${i.unit === 'frasco' ? 'frasco/s' : 'g'})`
      )
      .join(', ');

    let refCode;
    try {
      if (IS_API_ENABLED) {
        await publicApi.enviarSolicitudAsociacion({
          nombre: `${form.nombre.trim()} ${form.apellido.trim()}`.trim(),
          telefono: form.telefono.trim(),
          reprocann: form.reprocannStatus,
          consulta: `[Pre-solicitud Web] ${summaryText || 'Consulta general'} · Modalidad: ${
            form.modality
          }${form.barrioCaba ? ` (${form.barrioCaba})` : ''}${
            form.notas ? ` · ${form.notas}` : ''
          }`,
          origen: 'solicitud-web',
        });
      }
      refCode = `GK-${String(Date.now()).slice(-5)}`;
    } catch {
      refCode = `GK-WA-${String(Date.now()).slice(-4)}`;
    } finally {
      setSubmitting(false);
    }

    const orderSnapshot = {
      refCode,
      items: items.map((item) => ({ ...item })),
      totalFlowerGrams,
      totalExtractUnits,
      modality: form.modality,
      logisticsArs,
      grandTotalArs,
      whatsappUrl,
    };

    setSubmittedOrder(orderSnapshot);
    clearItems();
  };

  const resetAndClose = () => {
    setSubmittedOrder(null);
    setStep(1);
    setFormError('');
    setFieldErrors({});
    setMobileSummaryOpen(false);
    closeDrawer();
  };

  const isReceiptMode = Boolean(submittedOrder);
  const displayItems = isReceiptMode ? submittedOrder.items : items;
  const displayLogisticsArs = isReceiptMode ? submittedOrder.logisticsArs : logisticsArs;
  const displayGrandTotalArs = isReceiptMode ? submittedOrder.grandTotalArs : grandTotalArs;
  const displayModality = isReceiptMode ? submittedOrder.modality : form.modality;

  return (
    <>
      {/* Toast visible cuando intenta superar el tope REPROCANN fuera del drawer */}
      {capWarning && !drawerOpen && (
        <div
          className={`gekko-sol-toast is-${drawerTheme}`}
          role="status"
          aria-live="polite"
        >
          <span>{capWarning}</span>
          <div className="gekko-sol-toast-actions">
            <button type="button" className="gekko-sol-toast-link" onClick={openDrawer}>
              Ajustar solicitud
            </button>
            <button
              type="button"
              className="gekko-sol-toast-close"
              onClick={clearCapWarning}
              aria-label="Cerrar aviso"
            >
              ×
            </button>
          </div>
        </div>
      )}

      <dialog
        ref={dialogRef}
        className={`gekko-sol-dialog is-${drawerTheme}`}
        aria-labelledby={titleId}
        closedby="any"
        onClose={resetAndClose}
      >
        <div className="gekko-sol-shell">
          <header className="gekko-sol-head">
            <div>
              <span className="gekko-sol-eyebrow">LEY 27.350 · REPROCANN · CABA</span>
              <h2 id={titleId} className="gekko-sol-title">
                Solicitud institucional de disponibilidad
              </h2>
            </div>
            <button
              type="button"
              className="gekko-sol-close"
              onClick={resetAndClose}
              aria-label="Cerrar solicitud"
            >
              ×
            </button>
          </header>

          <div className="gekko-sol-grid">
            {/* Columna izquierda: 3 pasos o confirmación */}
            <div className="gekko-sol-main">
              {isReceiptMode ? (
                <div className="gekko-sol-success">
                  <span className="gekko-sol-success-badge">
                    Solicitud registrada · {submittedOrder.refCode}
                  </span>
                  <h3>Recibimos tu solicitud de coordinación</h3>
                  <p>
                    Nuestro equipo verifica tu estado REPROCANN y confirma disponibilidad de lote en
                    el día hábil. Si querés agilizar la coordinación o enviar el comprobante de
                    aporte solidario, escribinos directo por WhatsApp con el resumen prellenado.
                  </p>
                  <div className="gekko-sol-success-actions">
                    <a
                      href={submittedOrder.whatsappUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="gekko-sol-btn gekko-sol-btn-wa"
                    >
                      <WhatsAppGummyIcon size={17} />
                      <span>Enviar resumen por WhatsApp ↗</span>
                    </a>
                    <button
                      type="button"
                      className="gekko-sol-btn gekko-sol-btn-ghost"
                      onClick={resetAndClose}
                    >
                      Volver al catálogo
                    </button>
                  </div>
                </div>
              ) : (
                <>
                  <ol className="gekko-sol-steps" aria-label="Pasos de solicitud">
                      <li className={step === 1 ? 'is-active' : step > 1 ? 'is-done' : ''}>
                        <button type="button" onClick={() => goToStep(1)}>
                          <span className="gekko-sol-step-num" aria-hidden="true">
                            {step > 1 ? '✓' : '1'}
                          </span>
                          <span className="gekko-sol-step-text">Tus datos y REPROCANN</span>
                        </button>
                      </li>
                      <li className={step === 2 ? 'is-active' : step > 2 ? 'is-done' : ''}>
                        <button type="button" onClick={() => step >= 2 && goToStep(2)}>
                          <span className="gekko-sol-step-num" aria-hidden="true">
                            {step > 2 ? '✓' : '2'}
                          </span>
                          <span className="gekko-sol-step-text">Retiro / Envío CABA</span>
                        </button>
                      </li>
                      <li className={step === 3 ? 'is-active' : ''}>
                        <button type="button" onClick={() => step >= 3 && goToStep(3)}>
                          <span className="gekko-sol-step-num" aria-hidden="true">3</span>
                          <span className="gekko-sol-step-text">Aporte solidario</span>
                        </button>
                      </li>
                    </ol>

                    {step === 1 && (
                      <form
                        key="step-1"
                        id="gekko-sol-step1"
                        className="gekko-sol-form"
                        noValidate
                        onSubmit={handleNextFromStep1}
                      >
                        <div className="gekko-sol-step-viewport">
                          <div className="gekko-sol-step-pane">
                            <div className="gekko-sol-row-2">
                              <label>
                                <span>Nombre *</span>
                                <input
                                  name="nombre"
                                  type="text"
                                  required
                                  autoComplete="given-name"
                                  className={fieldErrors.nombre ? 'is-invalid' : ''}
                                  aria-invalid={Boolean(fieldErrors.nombre)}
                                  value={form.nombre}
                                  onChange={(e) => {
                                    clearFieldError('nombre');
                                    setForm({ ...form, nombre: e.target.value });
                                  }}
                                  placeholder="Tu nombre"
                                />
                              </label>
                              <label>
                                <span>Apellido</span>
                                <input
                                  name="apellido"
                                  type="text"
                                  autoComplete="family-name"
                                  value={form.apellido}
                                  onChange={(e) => setForm({ ...form, apellido: e.target.value })}
                                  placeholder="Tu apellido"
                                />
                              </label>
                            </div>

                            <div className="gekko-sol-row-2">
                              <label>
                                <span>Teléfono / WhatsApp *</span>
                                <input
                                  name="telefono"
                                  type="tel"
                                  required
                                  autoComplete="tel"
                                  className={fieldErrors.telefono ? 'is-invalid' : ''}
                                  aria-invalid={Boolean(fieldErrors.telefono)}
                                  value={form.telefono}
                                  onChange={(e) => {
                                    clearFieldError('telefono');
                                    setForm({ ...form, telefono: e.target.value });
                                  }}
                                  placeholder="11 5555-0000"
                                />
                              </label>
                              <label>
                                <span>DNI / CUIL (opcional)</span>
                                <input
                                  name="dni"
                                  type="text"
                                  inputMode="numeric"
                                  value={form.dni}
                                  onChange={(e) => setForm({ ...form, dni: e.target.value })}
                                  placeholder="Solo para validar padrón"
                                />
                              </label>
                            </div>

                            <div className="gekko-sol-field-group">
                              <span className="gekko-sol-field-label">¿Tenés REPROCANN vigente?</span>
                              <div
                                className="gekko-sol-segmented"
                                role="radiogroup"
                                aria-label="Estado de REPROCANN"
                              >
                                {REPROCANN_SEGMENTS.map((opt) => {
                                  const active = form.reprocannStatus === opt.value;
                                  return (
                                    <button
                                      key={opt.value}
                                      type="button"
                                      role="radio"
                                      aria-checked={active}
                                      className={`gekko-sol-seg-btn ${active ? 'is-active' : ''}`}
                                      onClick={() =>
                                        setForm({ ...form, reprocannStatus: opt.value })
                                      }
                                    >
                                      {opt.label}
                                    </button>
                                  );
                                })}
                              </div>
                            </div>

                            <div className="gekko-sol-guide-box">
                              <strong>¿Cómo continúa tu solicitud?</strong>
                              <ul>
                                <li>Validamos tu vinculación REPROCANN vigente y disponibilidad real de lote.</li>
                                <li>Respetamos el tope legal de hasta {maxFlowerGrams} g en flores o {maxBottles} frascos combinados por retiro.</li>
                                <li>Sin venta al público: coordinación exclusiva para asociados bajo Ley 27.350.</li>
                              </ul>
                            </div>
                          </div>
                        </div>

                        <div className="gekko-sol-step-actions">
                          <span className="gekko-sol-footer-spacer" aria-hidden="true" />
                          <button type="submit" className="gekko-sol-btn gekko-sol-btn-primary">
                            Continuar a modalidad →
                          </button>
                        </div>
                      </form>
                    )}

                    {step === 2 && (
                      <div key="step-2" className="gekko-sol-form">
                        <div className="gekko-sol-step-viewport">
                          <div className="gekko-sol-step-pane">
                            <fieldset className="gekko-sol-radios">
                              <legend>Modalidad de retiro o entrega</legend>
                              <label className={`gekko-sol-radio-card ${form.modality === 'retiro' ? 'is-selected' : ''}`}>
                                <input
                                  type="radio"
                                  name="modality"
                                  value="retiro"
                                  checked={form.modality === 'retiro'}
                                  onChange={() => {
                                    clearFieldError('barrioCaba');
                                    setForm({ ...form, modality: 'retiro' });
                                  }}
                                />
                                <div>
                                  <strong>Retiro en Sede Institucional (CABA)</strong>
                                  <span>Coordinamos día y horario. Sin aporte logístico adicional.</span>
                                </div>
                              </label>
                              <label className={`gekko-sol-radio-card ${form.modality === 'envio' ? 'is-selected' : ''}`}>
                                <input
                                  type="radio"
                                  name="modality"
                                  value="envio"
                                  checked={form.modality === 'envio'}
                                  onChange={() => setForm({ ...form, modality: 'envio' })}
                                />
                                <div>
                                  <strong>
                                    Envío coordinado en CABA (+{formatArs(LOGISTICS_CONTRIBUTION_ARS)})
                                  </strong>
                                  <span>Franja horaria acordada con precinto trazado.</span>
                                </div>
                              </label>
                            </fieldset>

                            {form.modality === 'envio' && (
                              <label>
                                <span>Barrio / dirección en CABA *</span>
                                <input
                                  name="barrioCaba"
                                  type="text"
                                  className={fieldErrors.barrioCaba ? 'is-invalid' : ''}
                                  aria-invalid={Boolean(fieldErrors.barrioCaba)}
                                  value={form.barrioCaba}
                                  onChange={(e) => {
                                    clearFieldError('barrioCaba');
                                    setForm({ ...form, barrioCaba: e.target.value });
                                  }}
                                  placeholder="Ej. Palermo / Villa Crespo y franja preferida"
                                />
                              </label>
                            )}

                            <label>
                              <span>Observaciones (opcional)</span>
                              <textarea
                                name="notas"
                                rows={3}
                                value={form.notas}
                                onChange={(e) => setForm({ ...form, notas: e.target.value })}
                                placeholder="Horarios de contacto o consultas para el equipo..."
                              />
                            </label>
                          </div>
                        </div>

                        <div className="gekko-sol-step-actions">
                          <button
                            type="button"
                            className="gekko-sol-btn gekko-sol-btn-ghost"
                            onClick={() => goToStep(1)}
                          >
                            ← Volver
                          </button>
                          <button
                            type="button"
                            className="gekko-sol-btn gekko-sol-btn-primary"
                            onClick={handleNextFromStep2}
                          >
                            Continuar a aporte solidario →
                          </button>
                        </div>
                      </div>
                    )}

                    {step === 3 && (
                      <form key="step-3" className="gekko-sol-form" noValidate onSubmit={handleSubmit}>
                        <div className="gekko-sol-step-viewport">
                          <div className="gekko-sol-step-pane">
                            <div className="gekko-sol-bank-card">
                              <div className="gekko-sol-bank-head">
                                <strong>Transferencia Bancaria Institucional</strong>
                                <span>Aporte solidario sujeto a confirmación</span>
                              </div>
                              <dl className="gekko-sol-bank-list">
                                <div>
                                  <dt>Entidad</dt>
                                  <dd>{INSTITUTIONAL_BANK_DATA.bankName}</dd>
                                </div>
                                <div>
                                  <dt>Titular</dt>
                                  <dd>{INSTITUTIONAL_BANK_DATA.holder}</dd>
                                </div>
                                <div>
                                  <dt>CUIT</dt>
                                  <dd>{INSTITUTIONAL_BANK_DATA.cuit}</dd>
                                </div>
                                <div>
                                  <dt>Alias</dt>
                                  <dd className="is-copy">
                                    <code>{INSTITUTIONAL_BANK_DATA.alias}</code>
                                    <button
                                      type="button"
                                      onClick={() => handleCopy('alias', INSTITUTIONAL_BANK_DATA.alias)}
                                    >
                                      {copiedField === 'alias' ? 'Copiado' : 'Copiar'}
                                    </button>
                                  </dd>
                                </div>
                                <div>
                                  <dt>CBU</dt>
                                  <dd className="is-copy">
                                    <code>{INSTITUTIONAL_BANK_DATA.cbu}</code>
                                    <button
                                      type="button"
                                      onClick={() => handleCopy('cbu', INSTITUTIONAL_BANK_DATA.cbu)}
                                    >
                                      {copiedField === 'cbu' ? 'Copiado' : 'Copiar'}
                                    </button>
                                  </dd>
                                </div>
                              </dl>
                            </div>

                            <LegalNoticeAccordion variant={drawerTheme} />

                            <label
                              key={`check-${shakeTick}`}
                              className={`gekko-sol-check ${
                                fieldErrors.aceptaMarcoLegal ? 'is-invalid' : ''
                              }`}
                            >
                              <input
                                name="aceptaMarcoLegal"
                                type="checkbox"
                                checked={form.aceptaMarcoLegal}
                                onChange={(e) => {
                                  clearFieldError('aceptaMarcoLegal');
                                  setForm({ ...form, aceptaMarcoLegal: e.target.checked });
                                }}
                              />
                              <span>{LEGAL_DECLARATION_CHECKBOX}</span>
                            </label>
                          </div>
                        </div>

                        <div className="gekko-sol-step-actions">
                          <button
                            type="button"
                            className="gekko-sol-btn gekko-sol-btn-ghost"
                            onClick={() => goToStep(2)}
                          >
                            ← Volver
                          </button>
                          <button
                            type="submit"
                            disabled={submitting}
                            className="gekko-sol-btn gekko-sol-btn-primary"
                          >
                            {submitting ? 'Enviando...' : 'Enviar solicitud'}
                          </button>
                        </div>
                      </form>
                    )}

                    {/* Píldora flotante de validación (cero empuje vertical) */}
                    {formError && (
                      <div className="gekko-sol-float-error" role="alert">
                        <span>{formError}</span>
                        <button
                          type="button"
                          onClick={() => setFormError('')}
                          aria-label="Cerrar aviso"
                        >
                          ×
                        </button>
                      </div>
                    )}
                </>
              )}
            </div>

            {/* Columna derecha: Resumen editable o Comprobante solo lectura */}
            <aside
              className={`gekko-sol-summary ${mobileSummaryOpen ? 'is-mobile-open' : ''} ${
                isReceiptMode ? 'is-receipt' : ''
              }`}
              aria-label={isReceiptMode ? 'Detalle enviado' : 'Resumen de solicitud'}
            >
              {/* Toggle visible solo en mobile */}
              <button
                type="button"
                className="gekko-sol-mobile-summary-toggle"
                aria-expanded={mobileSummaryOpen}
                onClick={() => setMobileSummaryOpen((prev) => !prev)}
              >
                <span className="gekko-sol-mobile-toggle-left">
                  <strong>{isReceiptMode ? 'Detalle enviado' : 'Resumen de solicitud'}</strong>
                  <span>
                    {isReceiptMode
                      ? `Ref. ${submittedOrder.refCode} · ${displayItems.length} ${
                          displayItems.length === 1 ? 'ítem' : 'ítems'
                        }`
                      : `${items.length} ${items.length === 1 ? 'ítem' : 'ítems'} · Cupo ${reprocannQuotaPct}%`}
                  </span>
                </span>
                <span className="gekko-sol-mobile-toggle-right">
                  <strong>{formatArs(displayGrandTotalArs)}</strong>
                  <span className="gekko-sol-mobile-chevron" aria-hidden="true">
                    {mobileSummaryOpen ? '▴' : '▾'}
                  </span>
                </span>
              </button>

              <div className="gekko-sol-summary-body">
                {/* Arriba (fijo): Título + Vaciar reservado + barra de cupo (ocultos en modo comprobante) */}
                <div className="gekko-sol-summary-top">
                  <div className="gekko-sol-summary-head">
                    <h3>{isReceiptMode ? 'Detalle enviado' : 'Resumen de solicitud'}</h3>
                    {isReceiptMode ? (
                      <span className="gekko-sol-receipt-ref">{submittedOrder.refCode}</span>
                    ) : (
                      <button
                        type="button"
                        className={`gekko-sol-clear-link ${items.length === 0 ? 'is-hidden' : ''}`}
                        tabIndex={items.length === 0 ? -1 : 0}
                        aria-hidden={items.length === 0}
                        onClick={clearItems}
                      >
                        Vaciar
                      </button>
                    )}
                  </div>

                  {isReceiptMode ? (
                    <div className="gekko-sol-receipt-meta">
                      <span>
                        {displayModality === 'envio'
                          ? 'Envío coordinado en CABA'
                          : 'Retiro en Sede Institucional (CABA)'}
                      </span>
                      <span>Solo lectura</span>
                    </div>
                  ) : (
                    <>
                      <div className="gekko-sol-quota-block">
                        <div className="gekko-sol-quota-meta">
                          <span>
                            {totalFlowerGrams > 0 && totalExtractUnits > 0
                              ? `${totalFlowerGrams} g flores · ${totalExtractUnits} ${
                                  totalExtractUnits === 1 ? 'frasco' : 'frascos'
                                }`
                              : totalExtractUnits > 0
                                ? `${totalExtractUnits} / ${maxBottles} frascos`
                                : `${totalFlowerGrams} g / ${maxFlowerGrams} g`}
                          </span>
                          <span className={`gekko-sol-quota-pct ${reprocannQuotaPct >= 100 ? 'is-full' : ''}`}>
                            Cupo {reprocannQuotaPct}%
                          </span>
                        </div>
                        <div className="gekko-sol-quota-bar" aria-hidden="true">
                          <span
                            className={reprocannQuotaPct >= 100 ? 'is-full' : ''}
                            style={{ width: `${reprocannQuotaPct}%` }}
                          />
                        </div>
                      </div>

                      {capWarning && (
                        <div className="gekko-sol-alert is-warn" role="status">
                          <span>{capWarning}</span>
                          <button type="button" onClick={clearCapWarning} aria-label="Ocultar aviso">
                            ×
                          </button>
                        </div>
                      )}
                    </>
                  )}
                </div>

                {/* Centro (flex-1 scrollable o estado vacío centrado) */}
                <div className={`gekko-sol-summary-center ${displayItems.length > 4 ? 'has-fade' : ''}`}>
                  {displayItems.length === 0 ? (
                    <div className="gekko-sol-empty-state">
                      <span className="gekko-sol-empty-icon">
                        <EmptyBagIcon />
                      </span>
                      <strong>
                        {isReceiptMode ? 'Consulta general enviada' : 'Tu solicitud está vacía'}
                      </strong>
                      <p>
                        {isReceiptMode
                          ? 'Nuestro equipo se contactará para orientarte sobre variedades y disponibilidad.'
                          : `Sumá flores (hasta ${maxFlowerGrams} g) o aceites (hasta ${maxBottles} frascos) desde el catálogo para coordinar tu retiro.`}
                      </p>
                    </div>
                  ) : (
                    <ul className="gekko-sol-items">
                      {displayItems.map((item) => {
                        const isFlower = item.unit === 'g';
                        const stepDelta = isFlower ? 5 : 1;
                        const nextQty = item.quantity + stepDelta;
                        const prevQty = item.quantity - stepDelta;
                        const canIncrement = !isReceiptMode && canSetItemQuantity(item.id, nextQty);

                        return (
                          <li key={item.id} className="gekko-sol-item">
                            <div className="gekko-sol-item-info">
                              <strong>{item.name}</strong>
                              {item.lote && <span className="gekko-sol-item-lote">{item.lote}</span>}
                            </div>

                            <div className="gekko-sol-item-controls">
                              {isReceiptMode ? (
                                <span className="gekko-sol-qty-readonly">
                                  {item.quantity}{' '}
                                  {isFlower
                                    ? 'g'
                                    : item.quantity === 1
                                      ? 'frasco'
                                      : 'frascos'}
                                </span>
                              ) : (
                                <div
                                  className="gekko-sol-stepper"
                                  role="group"
                                  aria-label={`Cantidad de ${item.name}`}
                                >
                                  <button
                                    type="button"
                                    aria-label={`Restar ${stepDelta} ${isFlower ? 'g' : 'frasco'} a ${item.name}`}
                                    onClick={() => setItemQuantity(item.id, prevQty)}
                                  >
                                    −
                                  </button>
                                  <span>
                                    {item.quantity} {isFlower ? 'g' : 'u'}
                                  </span>
                                  <button
                                    type="button"
                                    disabled={!canIncrement}
                                    aria-label={`Sumar ${stepDelta} ${isFlower ? 'g' : 'frasco'} a ${item.name}`}
                                    onClick={() => setItemQuantity(item.id, nextQty)}
                                  >
                                    +
                                  </button>
                                </div>
                              )}

                              <strong className="gekko-sol-item-price">
                                {formatArs(item.quantity * item.unitContribution)}
                              </strong>

                              {!isReceiptMode && (
                                <button
                                  type="button"
                                  className="gekko-sol-item-remove"
                                  onClick={() => removeItem(item.id)}
                                  aria-label={`Quitar ${item.name}`}
                                  title={`Quitar ${item.name}`}
                                >
                                  ×
                                </button>
                              )}
                            </div>
                          </li>
                        );
                      })}
                    </ul>
                  )}
                </div>

                {/* Abajo (fijo): Total (+ WhatsApp secundario solo si no está en modo comprobante) */}
                <div className="gekko-sol-summary-foot">
                  <div className="gekko-sol-totals">
                    {displayModality === 'envio' && (
                      <div className="gekko-sol-total-sub">
                        <span>Aporte logístico CABA</span>
                        <span>+{formatArs(displayLogisticsArs)}</span>
                      </div>
                    )}
                    <div className="is-total">
                      <span>Aporte solidario total</span>
                      <strong>{formatArs(displayGrandTotalArs)}</strong>
                    </div>
                  </div>

                  {!isReceiptMode && (
                    <a
                      href={whatsappUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="gekko-sol-wa-ghost"
                    >
                      <WhatsAppGummyIcon size={15} />
                      <span>¿Preferís coordinarlo por WhatsApp? ↗</span>
                    </a>
                  )}
                </div>
              </div>
            </aside>
          </div>
        </div>
      </dialog>
    </>
  );
}
