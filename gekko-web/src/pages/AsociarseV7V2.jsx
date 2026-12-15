import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useSearchParams } from 'react-router-dom';
import { publicApi } from '../api/endpoints';
import { queuePendingAlta, useAdminOptional } from '../data/adminContext';
import {
  INSTAGRAM_HANDLE,
  INSTAGRAM_URL,
  IS_API_ENABLED,
  WHATSAPP_URL,
} from '../utils/siteConfig';
import { InstagramGummyIcon, WhatsAppGummyIcon } from '../components/GekkoIcons';
import { LegalNoticeModalTrigger } from '../components/LegalNoticeAccordion';
import AsociarseV7Switcher from '../components/AsociarseV7Switcher';
import './AsociarseV7V2.css';

function GekkoMark({ size = 20, color = '#D4A359' }) {
  return (
    <svg width={size} height={size} viewBox="40 30 190 245" fill="none" aria-hidden="true">
      <path
        fill={color}
        d="M103.6,72.3c9.1-10.5,19.2-20.4,30.3-29.8,26.7,22.6,48.7,49.1,66.1,79.5,10.1,17.6,19.1,37.7,19.7,57.9.6,19.6-7.6,39.8-20.7,54.4-16.1,18-39.4,29.7-63.9,29.8-14.3,0-22-6.6-17.1-21.5,3.5-10.7,9.3-23.6,16.9-31.5,8.2-8.5,23.1-16.8,35.4-14.6,2.5,1.6,4.1,2.5,4.8,2.8,7.8,2.9,16.6-1.7,16.2-10.7-.4-10.4-13.3-15.4-20.6-7.5-.8.8-1.6,1.7-2.4,2.7-.6.7-1.3,1.2-2.2,1.6-3.2,1.3-6.8,1.8-10.8,1.5-4.7-.4-8.2-3.9-6.3-8.7.9-2.3,2.3-4.7,4.1-7.2,2.7-3.7,6.1-7.8,10.1-12.4,1.2-1.3,2.4-2.3,3.8-3,3.2-.7,5.7-.9,7.9-2.2,12.9-8.2.5-27.4-12-19.6-3.9,2.5-5.8,6.1-5.5,10.9.3,4.5-1.5,6.7-4.5,10.6-2.4,3.1-11.1,14.4-15.8,14.4-7.6,0-6-16-5.6-21,.3-3.2,1.3-6,3.2-8.2,1.5-1.8,2.5-3.3,2.9-4.3,3.2-8.1-3.6-16.7-12.3-15.6-7.5.9-12.3,9.3-8.5,16.1.3.6,1.4,2.1,4,5.3.6,1.6.6,3.3.6,5.9,0,5.5-.7,20.2-5.4,23.5-5.5,3.8-15.5-4.6-15.6-10.4,0-1.2-.1-2.7-.3-4.3-1.8-5.6-5.4-8.7-10.7-9.3-13.9-1.6-17.5,19.8-3.4,22.4,4.4.8,7.1,1.5,10,4.5,1.9,1.9,3.7,4.2,5.3,6.8,9.5,15.3,1.5,31.5-12.8,40-11.4,6.7-23.7,4.7-31.2-5.9-7.5-10.5-10.7-25.5-10-37.5.5-8.1,2.4-16.5,5.7-25.3,11.2-29.4,29.6-55.9,50.6-80.1Z"
      />
    </svg>
  );
}

const REPROCANN_OPTIONS = [
  {
    value: 'aprobado',
    short: 'Ya tengo',
    badge: 'Ruta Directa',
    eta: '24–48 hs hábiles',
    title: 'Ya tengo REPROCANN aprobado',
    desc: 'Tenés credencial vigente en Mi Argentina y querés vincular con la Asociación Civil.',
    nextText:
      'En 24–48 hs hábiles coordinamos la charla inicial y validamos tu código de vinculación.',
  },
  {
    value: 'en_curso',
    short: 'En trámite',
    badge: 'Acompañamiento',
    eta: 'Reserva inmediata',
    title: 'Mi trámite está en curso',
    desc: 'Ya iniciaste tu gestión o renovación y querés dejar preparada tu pre-admisión.',
    nextText:
      'Seguimos el estado de tu gestión y reservamos tu cupo para vincular apenas apruebe.',
  },
  {
    value: 'sin_tramite',
    short: 'Desde cero',
    badge: 'Desde cero',
    eta: 'Paso a paso asistido',
    title: 'Todavía no inicié REPROCANN',
    desc: 'Necesitás orientación médica y legal bajo Ley 27.350 para iniciar tu trámite.',
    nextText:
      'Te orientamos con requisitos y profesionales habilitados para comenzar tu evaluación.',
  },
];

const WIZARD_STEPS = [
  { num: 1, label: 'Estado REPROCANN' },
  { num: 2, label: 'Tus datos' },
  { num: 3, label: 'Contacto y envío' },
];

export default function AsociarseV7V2() {
  const admin = useAdminOptional();
  const location = useLocation();
  const [searchParams, setSearchParams] = useSearchParams();

  const rawEstado = location.state?.preselectedRoute || searchParams.get('estado');
  const hasValidPreselected = ['aprobado', 'en_curso', 'sin_tramite'].includes(rawEstado);
  const validInitialEstado = hasValidPreselected ? rawEstado : 'aprobado';
  const rawStep = Number(location.state?.initialStep || searchParams.get('paso'));
  const cameFromRouteFlow = hasValidPreselected && (rawStep === 2 || Boolean(location.state?.preselectedRoute));

  const [step, setStep] = useState(cameFromRouteFlow ? 2 : 1);
  const [formData, setFormData] = useState({
    reprocann: validInitialEstado,
    nombre: '',
    email: '',
    codigoArea: '',
    celular: '',
    consulta: '',
  });
  const [errorMsg, setErrorMsg] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const [status, setStatus] = useState('idle');
  const [selectedFlash, setSelectedFlash] = useState('');

  const autoAdvanceRef = useRef(null);
  const metalCardRef = useRef(null);
  const nombreInputRef = useRef(null);
  const areaInputRef = useRef(null);

  useEffect(() => {
    document.title = 'Admisión · Gekko Club Social';
    return () => {
      if (autoAdvanceRef.current) window.clearTimeout(autoAdvanceRef.current);
    };
  }, []);

  const currentOption =
    REPROCANN_OPTIONS.find((opt) => opt.value === formData.reprocann) || REPROCANN_OPTIONS[0];

  const identityDone = formData.nombre.trim().length >= 2 && formData.email.includes('@');
  const contactDone = Boolean(formData.codigoArea.trim() && formData.celular.trim());
  const isReadyToSend = status === 'submitted' || (step === 3 && identityDone && contactDone);

  const progressPct = status === 'submitted' ? 100 : step === 1 ? 33 : step === 2 ? 66 : 100;

  const formattedPhone =
    formData.codigoArea.trim() || formData.celular.trim()
      ? `${formData.codigoArea.trim()} ${formData.celular.trim()}`.trim()
      : '';

  const cardStatusLabel =
    status === 'submitted'
      ? 'Registrada'
      : isReadyToSend
        ? 'Lista para enviar'
        : 'En curso';

  const goToStep = (nextStep) => {
    if (autoAdvanceRef.current) {
      window.clearTimeout(autoAdvanceRef.current);
      autoAdvanceRef.current = null;
    }
    setErrorMsg('');
    setFieldErrors({});
    setSelectedFlash('');
    setStep(nextStep);
    window.setTimeout(() => {
      if (nextStep === 2) nombreInputRef.current?.focus();
      if (nextStep === 3) areaInputRef.current?.focus();
    }, 120);
  };

  const handleSelectRepro = (value) => {
    if (autoAdvanceRef.current) window.clearTimeout(autoAdvanceRef.current);
    setFormData((prev) => ({ ...prev, reprocann: value }));
    setSearchParams({ estado: value }, { replace: true });
    setErrorMsg('');
    setSelectedFlash(value);

    // Feedback visual ámbar y avance automático al Paso 2 tras 250ms
    autoAdvanceRef.current = window.setTimeout(() => {
      setSelectedFlash('');
      setStep(2);
      window.setTimeout(() => nombreInputRef.current?.focus(), 80);
    }, 250);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setErrorMsg('');
    if (fieldErrors[name]) {
      setFieldErrors((prev) => {
        const next = { ...prev };
        delete next[name];
        return next;
      });
    }
    if (name === 'codigoArea' || name === 'celular') {
      setFormData((prev) => ({ ...prev, [name]: value.replace(/[^\d\s-]/g, '') }));
      return;
    }
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleStep2Advance = () => {
    const errs = {};
    if (!formData.nombre.trim() || formData.nombre.trim().length < 2) {
      errs.nombre = true;
    }
    if (!formData.email.trim() || !formData.email.includes('@')) {
      errs.email = true;
    }
    if (Object.keys(errs).length > 0) {
      setFieldErrors(errs);
      setErrorMsg('Completá tu nombre y un correo válido para continuar.');
      return;
    }
    goToStep(3);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (step === 1) {
      goToStep(2);
      return;
    }
    if (step === 2) {
      handleStep2Advance();
      return;
    }

    const errs = {};
    if (!formData.codigoArea.trim()) errs.codigoArea = true;
    if (!formData.celular.trim()) errs.celular = true;
    if (Object.keys(errs).length > 0) {
      setFieldErrors(errs);
      setErrorMsg('Completá tu código de área y WhatsApp para enviar la solicitud.');
      return;
    }

    setErrorMsg('');
    setFieldErrors({});
    setStatus('submitting');

    const telefonoCompleto = `${formData.codigoArea.trim()} ${formData.celular.trim()}`.trim();
    const reprocannEstado =
      formData.reprocann === 'aprobado'
        ? 'Trámite aprobado'
        : formData.reprocann === 'en_curso'
          ? 'Trámite en curso'
          : 'Sin trámite';

    if (IS_API_ENABLED) {
      try {
        await publicApi.createSolicitudAlta({
          nombre: formData.nombre.trim(),
          email: formData.email.trim(),
          telefono: telefonoCompleto || '11 0000-0000',
          tieneReprocann: formData.reprocann === 'aprobado',
          reprocannEstado,
          motivoConsulta: formData.consulta.trim() || undefined,
          planSugeridoId: 'equilibrio-30',
          origen: '/v7/asociarse',
          consentimientoAceptado: true,
        });
        setStatus('submitted');
      } catch (err) {
        setErrorMsg(err?.message || 'No pudimos enviar la solicitud. Intentá nuevamente.');
        setStatus('idle');
      }
      return;
    }

    window.setTimeout(() => {
      const altaPayload = {
        nombre: formData.nombre.trim(),
        email: formData.email.trim(),
        telefono: telefonoCompleto || 'A confirmar',
        reprocann: reprocannEstado,
        motivoConsulta: formData.consulta.trim(),
        origen: 'Web /v7/asociarse',
      };
      if (admin?.solicitarAltaPortal) {
        admin.solicitarAltaPortal(altaPayload);
      } else {
        queuePendingAlta(altaPayload);
      }
      setStatus('submitted');
    }, 300);
  };

  // Reflejo especular táctil suave que sigue al cursor sobre la superficie metálica (sin tilt)
  const handleCardPointerMove = (e) => {
    const el = metalCardRef.current;
    if (!el || e.pointerType === 'touch') return;
    const rect = el.getBoundingClientRect();
    const xPct = ((e.clientX - rect.left) / rect.width) * 100;
    const yPct = ((e.clientY - rect.top) / rect.height) * 100;
    el.style.setProperty('--sheen-x', `${xPct.toFixed(1)}%`);
    el.style.setProperty('--sheen-y', `${yPct.toFixed(1)}%`);
    el.style.setProperty('--sheen-op', '1');
  };

  const handleCardPointerLeave = () => {
    const el = metalCardRef.current;
    if (!el) return;
    el.style.setProperty('--sheen-op', '0.35');
    el.style.setProperty('--sheen-x', '28%');
    el.style.setProperty('--sheen-y', '22%');
  };

  return (
    <div className="av72-root">
      <div className="av72-top-progress" aria-hidden="true">
        <div className="av72-top-progress-fill" style={{ width: `${progressPct}%` }} />
      </div>

      <header className="av72-header">
        <div className="av72-header-inner">
          <Link to="/v7" className="av72-brand" aria-label="Volver a Gekko Club Social">
            <span className="av72-brand-badge">
              <GekkoMark size={19} color="#D4A359" />
            </span>
            <span className="av72-brand-copy">
              <strong>GEKKO CLUB SOCIAL</strong>
              <span>Admisión institucional · Ley 27.350 · CABA</span>
            </span>
          </Link>

          <AsociarseV7Switcher active="v2" />

          <Link to="/v7" className="av72-back-link">
            ← Volver al inicio
          </Link>
        </div>
      </header>

      <main className="av72-main">
        <div className="av72-shell">
          {/* Credencial física compacta arriba del formulario solo en mobile (< 768px) */}
          <div className={`av72-mobile-card ${isReadyToSend ? 'is-ready' : ''}`} aria-label="Credencial de socio en vivo">
            <div className="av72-mobile-card-top">
              <span className="av72-mobile-brand">
                <GekkoMark size={15} color="#D4A359" />
                <span>LEY 27.350</span>
              </span>
              <span className={`av72-card-status ${isReadyToSend ? 'is-ready' : ''}`}>
                <i aria-hidden="true" />
                {cardStatusLabel}
              </span>
            </div>
            <div className={`av72-mobile-name ${!formData.nombre.trim() ? 'is-placeholder' : ''}`}>
              {formData.nombre.trim() || 'NOMBRE DEL SOCIO'}
            </div>
            <div className="av72-mobile-card-foot">
              <span className="av72-foil-badge">{currentOption.badge}</span>
              <span>{formattedPhone ? `+54 9 ${formattedPhone}` : `Paso ${step}/3`}</span>
            </div>
            <div className="av72-thin-bar" aria-hidden="true">
              <span style={{ width: `${progressPct}%` }} />
            </div>
          </div>

          <div className="av72-grid">
            {/* COLUMNA IZQUIERDA: Formulario liviano directo sobre fondo oscuro (Grid Stack) */}
            <section className="av72-form-col" aria-labelledby="av72-heading">
              <div className="av72-intro">
                <span className="av72-eyebrow">
                  <span className="av72-eyebrow-dot" aria-hidden="true" />
                  ASOCIACIÓN CIVIL SIN FINES DE LUCRO · REPROCANN
                </span>
                <h1 id="av72-heading">Solicitud de admisión</h1>

                {status !== 'submitted' && (
                  <ol className="av72-stepper" aria-label="Progreso de admisión">
                    {WIZARD_STEPS.map((s) => (
                      <li
                        key={s.num}
                        className={s.num === step ? 'is-active' : s.num < step ? 'is-done' : ''}
                      >
                        <button
                          type="button"
                          disabled={s.num > step}
                          onClick={() => s.num < step && goToStep(s.num)}
                        >
                          <span className="av72-step-num" aria-hidden="true">
                            {s.num < step ? '✓' : `0${s.num}`}
                          </span>
                          <span>{s.label}</span>
                        </button>
                      </li>
                    ))}
                  </ol>
                )}
              </div>

              {status === 'submitted' ? (
                <div className="av72-success">
                  <span className="av72-success-pill">Pre-admisión registrada</span>
                  <h2>Gracias, {formData.nombre.split(' ')[0]}</h2>
                  <p>{currentOption.nextText}</p>
                  <div className="av72-success-actions">
                    <Link to="/v7#catalogo-v2" className="av72-btn-gold">
                      Explorar catálogo →
                    </Link>
                    <a
                      href={WHATSAPP_URL}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="av72-btn-wa"
                    >
                      <WhatsAppGummyIcon size={16} />
                      <span>Escribir por WhatsApp ↗</span>
                    </a>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="av72-form" noValidate>
                  {/* CSS Grid Stack: los 3 pasos comparten la misma celda (0 px de salto) */}
                  <div className="av72-stack-grid">
                    {/* PASO 1: Auto-avance al elegir ruta (sin botón Continuar) */}
                    <div
                      className={`av72-step-pane ${step === 1 ? 'is-active' : 'is-inactive'}`}
                      aria-hidden={step !== 1}
                    >
                      <h2>¿Cuál es tu situación actual con REPROCANN?</h2>
                      <p className="av72-lead">
                        Tocá una opción para definir tu ruta y avanzar directo a tus datos.
                      </p>

                      <div className="av72-route-list">
                        {REPROCANN_OPTIONS.map((opt) => {
                          const isSelected = formData.reprocann === opt.value;
                          const isFlashing = selectedFlash === opt.value;
                          return (
                            <button
                              key={opt.value}
                              type="button"
                              tabIndex={step === 1 ? 0 : -1}
                              className={`av72-route-option ${isSelected ? 'is-selected' : ''} ${
                                isFlashing ? 'is-flashing' : ''
                              }`}
                              onClick={() => handleSelectRepro(opt.value)}
                            >
                              <div className="av72-route-option-head">
                                <span className="av72-route-tag">{opt.badge}</span>
                                <span className="av72-route-eta">{opt.eta}</span>
                              </div>
                              <strong>{opt.title}</strong>
                              <p>{opt.desc}</p>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* PASO 2: Identidad (con Smart Pre-fill link para cambiar ruta) */}
                    <div
                      className={`av72-step-pane ${step === 2 ? 'is-active' : 'is-inactive'}`}
                      aria-hidden={step !== 2}
                    >
                      <div className="av72-prefill-bar">
                        <span>
                          Ruta elegida: <strong>{currentOption.badge}</strong> ({currentOption.short})
                        </span>
                        <button
                          type="button"
                          tabIndex={step === 2 ? 0 : -1}
                          className="av72-change-route-link"
                          onClick={() => goToStep(1)}
                        >
                          Cambiar ruta
                        </button>
                      </div>

                      <h2>Tus datos básicos</h2>
                      <p className="av72-lead">
                        Solo información mínima de contacto (Ley 25.326). A medida que escribís, se
                        graba en tu credencial de pre-admisión.
                      </p>

                      <div className="av72-fields">
                        <label>
                          <span>Nombre y apellido *</span>
                          <input
                            ref={nombreInputRef}
                            name="nombre"
                            type="text"
                            tabIndex={step === 2 ? 0 : -1}
                            autoComplete="name"
                            className={fieldErrors.nombre ? 'is-invalid' : ''}
                            aria-invalid={Boolean(fieldErrors.nombre)}
                            value={formData.nombre}
                            onChange={handleChange}
                            placeholder="Ej. Sofía Martínez"
                          />
                        </label>
                        <label>
                          <span>Correo electrónico *</span>
                          <input
                            name="email"
                            type="email"
                            tabIndex={step === 2 ? 0 : -1}
                            autoComplete="email"
                            className={fieldErrors.email ? 'is-invalid' : ''}
                            aria-invalid={Boolean(fieldErrors.email)}
                            value={formData.email}
                            onChange={handleChange}
                            placeholder="nombre@correo.com"
                          />
                        </label>
                      </div>

                      <p className="av72-enter-hint">
                        Presioná <kbd>Enter ↵</kbd> para continuar al paso siguiente.
                      </p>
                    </div>

                    {/* PASO 3: Canal WhatsApp + consulta opcional */}
                    <div
                      className={`av72-step-pane ${step === 3 ? 'is-active' : 'is-inactive'}`}
                      aria-hidden={step !== 3}
                    >
                      <h2>WhatsApp y consulta inicial</h2>
                      <p className="av72-lead">{currentOption.nextText}</p>

                      <div className="av72-fields-phone">
                        <label>
                          <span>Cód. área *</span>
                          <input
                            ref={areaInputRef}
                            name="codigoArea"
                            type="tel"
                            tabIndex={step === 3 ? 0 : -1}
                            className={fieldErrors.codigoArea ? 'is-invalid' : ''}
                            aria-invalid={Boolean(fieldErrors.codigoArea)}
                            value={formData.codigoArea}
                            onChange={handleChange}
                            placeholder="11"
                          />
                        </label>
                        <label>
                          <span>Celular / WhatsApp *</span>
                          <input
                            name="celular"
                            type="tel"
                            tabIndex={step === 3 ? 0 : -1}
                            className={fieldErrors.celular ? 'is-invalid' : ''}
                            aria-invalid={Boolean(fieldErrors.celular)}
                            value={formData.celular}
                            onChange={handleChange}
                            placeholder="5555-0000"
                          />
                        </label>
                      </div>

                      <label>
                        <span>¿Querés contarnos algo más? (opcional)</span>
                        <textarea
                          name="consulta"
                          rows={3}
                          tabIndex={step === 3 ? 0 : -1}
                          value={formData.consulta}
                          onChange={handleChange}
                          placeholder="Horarios de contacto, dudas sobre cuota social o vinculación..."
                        />
                      </label>
                    </div>
                  </div>

                  {/* Píldora flotante de validación (sin empujar el layout) */}
                  {errorMsg && (
                    <div className="av72-float-error" role="alert">
                      <span>{errorMsg}</span>
                      <button
                        type="button"
                        onClick={() => setErrorMsg('')}
                        aria-label="Cerrar aviso"
                      >
                        ×
                      </button>
                    </div>
                  )}

                  {/* Footer anclado abajo (alto reservado incluso en Paso 1 para 0 px de salto) */}
                  <div className="av72-footer-actions">
                    {step === 1 ? (
                      <span className="av72-step1-hint">
                        Seleccioná una ruta arriba para avanzar automáticamente →
                      </span>
                    ) : (
                      <>
                        <button
                          type="button"
                          className="av72-btn-ghost"
                          onClick={() => goToStep(step - 1)}
                        >
                          ← Volver
                        </button>

                        {step === 2 ? (
                          <button type="submit" className="av72-btn-gold">
                            Continuar →
                          </button>
                        ) : (
                          <button
                            type="submit"
                            disabled={status === 'submitting'}
                            className="av72-btn-gold"
                          >
                            {status === 'submitting' ? 'Enviando...' : 'Enviar solicitud'}
                          </button>
                        )}
                      </>
                    )}
                  </div>
                </form>
              )}
            </section>

            {/* COLUMNA DERECHA: Credencial Física Táctil en Vivo (1.586:1 metal anodizado) */}
            <aside className="av72-card-stage" aria-label="Credencial física de socio en vivo">
              <div
                ref={metalCardRef}
                className={`av72-metal-card ${isReadyToSend ? 'is-ready' : ''}`}
                onPointerMove={handleCardPointerMove}
                onPointerLeave={handleCardPointerLeave}
              >
                <div className="av72-metal-grain" aria-hidden="true" />
                <div className="av72-metal-sheen" aria-hidden="true" />
                <div className="av72-metal-inner-frame" aria-hidden="true" />

                {/* Arriba: Isotipo dorado + Ley 27.350 + chip foil */}
                <div className="av72-card-top">
                  <div className="av72-card-brand">
                    <GekkoMark size={24} color="#D4A359" />
                    <div>
                      <strong>GEKKO</strong>
                      <span>ASOCIACIÓN CIVIL · LEY 27.350</span>
                    </div>
                  </div>
                  <div className="av72-card-chip" aria-hidden="true">
                    <span />
                    <span />
                  </div>
                </div>

                {/* Centro: Nombre grabado en foil en tiempo real */}
                <div className="av72-card-center">
                  <span className="av72-card-field-kicker">TITULAR EN PRE-ADMISIÓN</span>
                  <div
                    className={`av72-card-embossed-name ${
                      !formData.nombre.trim() ? 'is-placeholder' : ''
                    }`}
                  >
                    {formData.nombre.trim() || 'NOMBRE DEL SOCIO'}
                  </div>
                  <div
                    className={`av72-card-embossed-email ${
                      !formData.email.trim() ? 'is-placeholder' : ''
                    }`}
                  >
                    {formData.email.trim() || 'correo@asociado.ar'}
                  </div>
                </div>

                {/* Abajo: Ruta + WhatsApp + Estado dinámico */}
                <div className="av72-card-bottom">
                  <div className="av72-card-meta-left">
                    <span className="av72-foil-badge">{currentOption.badge}</span>
                    <span
                      className={`av72-card-phone ${formattedPhone ? 'is-lit' : ''}`}
                    >
                      {formattedPhone ? `+54 9 ${formattedPhone}` : 'WhatsApp pendiente'}
                    </span>
                  </div>

                  <span className={`av72-card-status ${isReadyToSend ? 'is-ready' : ''}`}>
                    <i aria-hidden="true" />
                    {cardStatusLabel}
                  </span>
                </div>
              </div>

              {/* Barra ultrafina de progreso (33% -> 66% -> 100%) + Ley 25.326 */}
              <div className="av72-stage-meta">
                <div className="av72-stage-progress-head">
                  <span>Grabado de pre-admisión</span>
                  <strong>{progressPct}%</strong>
                </div>
                <div className="av72-thin-bar" aria-hidden="true">
                  <span style={{ width: `${progressPct}%` }} />
                </div>
                <div className="av72-micro-checks">
                  <span className="is-done">✓ Ruta</span>
                  <span className={identityDone ? 'is-done' : ''}>
                    {identityDone ? '✓' : '·'} Identidad
                  </span>
                  <span className={contactDone ? 'is-done' : ''}>
                    {contactDone ? '✓' : '·'} Contacto
                  </span>
                </div>
                <p className="av72-legal-micro">
                  Resguardo de datos personales (Ley 25.326) · Sin DNI ni datos clínicos en esta
                  instancia.
                </p>
              </div>
            </aside>
          </div>
        </div>
      </main>

      <footer className="av72-footer">
        <div className="av72-footer-inner">
          <span>Gekko Club Social · Asociación Civil sin fines de lucro · CABA · Ley 27.350</span>
          <div className="av72-footer-links">
            <LegalNoticeModalTrigger variant="dark" />
            <a href={WHATSAPP_URL} target="_blank" rel="noopener noreferrer">
              <WhatsAppGummyIcon size={15} />
              <span>WhatsApp</span>
            </a>
            <a href={INSTAGRAM_URL} target="_blank" rel="noopener noreferrer">
              <InstagramGummyIcon size={15} />
              <span>{INSTAGRAM_HANDLE}</span>
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
