import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useLocation, useSearchParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import { publicApi } from '../api/endpoints';
import { queuePendingAlta, useAdminOptional } from '../data/adminContext';
import { IS_API_ENABLED, WHATSAPP_URL } from '../utils/siteConfig';
import { WhatsAppGummyIcon } from '../components/GekkoIcons';
import { LegalNoticeModalTrigger } from '../components/LegalNoticeAccordion';
import AsociarseV7Switcher from '../components/AsociarseV7Switcher';
import fallbackBotanicalBg from '../assets/v4/v4_salas_macro_backdrop.webp';
import './AsociarseV7V4.css';

const FOCUS_EASE = [0.22, 1, 0.36, 1];
const CUSTOM_BG_URL = `${import.meta.env.BASE_URL}assets/bg-botanico-focus.jpg`;

function GekkoMark({ size = 22, color = '#D4A359' }) {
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
    keyHint: '1',
    value: 'aprobado',
    short: 'Ya tengo REPROCANN',
    badge: 'Ruta Directa',
    eta: '24–48 hs hábiles',
    title: 'Ya tengo REPROCANN aprobado',
    desc: 'Credencial vigente en Mi Argentina lista para vincular.',
    nextOneLiner: 'Te contactamos en 24–48 hs hábiles para coordinar charla inicial y vinculación.',
  },
  {
    keyHint: '2',
    value: 'en_curso',
    short: 'Trámite en curso',
    badge: 'Acompañamiento',
    eta: 'Reserva inmediata',
    title: 'Mi trámite está en curso',
    desc: 'Gestión o renovación iniciada; reservamos tu admisión.',
    nextOneLiner: 'Seguimos tu trámite y reservamos tu lugar para vincular apenas salga aprobado.',
  },
  {
    keyHint: '3',
    value: 'sin_tramite',
    short: 'Aún sin trámite',
    badge: 'Desde cero',
    eta: 'Orientación asistida',
    title: 'Todavía no inicié REPROCANN',
    desc: 'Orientación médica y legal paso a paso bajo Ley 27.350.',
    nextOneLiner: 'Te enviamos la guía de requisitos y orientación médica para iniciar bajo Ley 27.350.',
  },
];

const STEP_ATMOSPHERE = {
  1: {
    warmth: 'radial-gradient(ellipse 68% 58% at 50% 34%, rgba(26, 56, 43, 0.56) 0%, rgba(14, 31, 24, 0.35) 55%, transparent 78%)',
    accent: 'radial-gradient(circle at 22% 82%, rgba(212, 163, 89, 0.06) 0%, transparent 56%)',
  },
  2: {
    warmth: 'radial-gradient(ellipse 72% 60% at 52% 38%, rgba(30, 64, 48, 0.52) 0%, rgba(212, 163, 89, 0.08) 54%, transparent 78%)',
    accent: 'radial-gradient(circle at 76% 74%, rgba(212, 163, 89, 0.12) 0%, transparent 58%)',
  },
  3: {
    warmth: 'radial-gradient(ellipse 74% 62% at 50% 42%, rgba(212, 163, 89, 0.17) 0%, rgba(26, 56, 43, 0.44) 50%, transparent 78%)',
    accent: 'radial-gradient(circle at 50% 88%, rgba(212, 163, 89, 0.16) 0%, transparent 60%)',
  },
  submitted: {
    warmth: 'radial-gradient(ellipse 78% 64% at 50% 40%, rgba(212, 163, 89, 0.22) 0%, rgba(36, 86, 62, 0.42) 52%, transparent 80%)',
    accent: 'radial-gradient(circle at 50% 62%, rgba(94, 211, 149, 0.12) 0%, transparent 62%)',
  },
};

function generateAdmissionCode() {
  const num = Math.floor(1000 + Math.random() * 9000);
  return `GK-${num}`;
}

export default function AsociarseV7V4() {
  const admin = useAdminOptional();
  const location = useLocation();
  const [searchParams, setSearchParams] = useSearchParams();

  const rawEstado = location.state?.preselectedRoute || searchParams.get('estado');
  const hasValidPreselected = ['aprobado', 'en_curso', 'sin_tramite'].includes(rawEstado);
  const validInitialEstado = hasValidPreselected ? rawEstado : 'aprobado';
  const rawStep = Number(location.state?.initialStep || searchParams.get('paso'));
  const cameFromRouteFlow =
    hasValidPreselected && (rawStep === 2 || Boolean(location.state?.preselectedRoute));

  const [step, setStep] = useState(cameFromRouteFlow ? 2 : 1);
  const [formData, setFormData] = useState({
    reprocann: validInitialEstado,
    nombre: '',
    email: '',
    codigoArea: '',
    celular: '',
    consulta: '',
  });
  const [showComment, setShowComment] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({});
  const [errorMsg, setErrorMsg] = useState('');
  const [status, setStatus] = useState('idle');
  const [selectedFlash, setSelectedFlash] = useState('');
  const [requestCode, setRequestCode] = useState('');
  const [bgUrl, setBgUrl] = useState(CUSTOM_BG_URL);

  const autoAdvanceRef = useRef(null);
  const nombreInputRef = useRef(null);
  const areaInputRef = useRef(null);
  const commentInputRef = useRef(null);

  useEffect(() => {
    document.title = 'Admisión Focus · Gekko Club Social';
    return () => {
      if (autoAdvanceRef.current) window.clearTimeout(autoAdvanceRef.current);
    };
  }, []);

  // Precarga silenciosa de textura botánica opcional con fallback a macro real del repo
  useEffect(() => {
    let active = true;
    const probe = new Image();
    probe.onerror = () => {
      if (active) setBgUrl(fallbackBotanicalBg);
    };
    probe.src = CUSTOM_BG_URL;
    return () => {
      active = false;
    };
  }, []);

  const currentOption =
    REPROCANN_OPTIONS.find((opt) => opt.value === formData.reprocann) || REPROCANN_OPTIONS[0];

  const progressPct = status === 'submitted' ? 100 : step === 1 ? 33 : step === 2 ? 66 : 100;
  const atmosphere = STEP_ATMOSPHERE[status === 'submitted' ? 'submitted' : step];

  const updateField = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (fieldErrors[field]) {
      setFieldErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
    if (errorMsg) setErrorMsg('');
  };

  const goToStep = useCallback((targetStep) => {
    if (autoAdvanceRef.current) {
      window.clearTimeout(autoAdvanceRef.current);
      autoAdvanceRef.current = null;
    }
    setErrorMsg('');
    setFieldErrors({});
    setStep(targetStep);

    window.setTimeout(() => {
      if (targetStep === 2) nombreInputRef.current?.focus({ preventScroll: true });
      if (targetStep === 3) areaInputRef.current?.focus({ preventScroll: true });
    }, 180);
  }, []);

  const handleSelectRoute = useCallback(
    (value) => {
      setFormData((prev) => ({ ...prev, reprocann: value }));
      setSelectedFlash(value);
      setErrorMsg('');
      setFieldErrors({});

      const nextParams = new URLSearchParams(searchParams);
      nextParams.set('estado', value);
      nextParams.set('paso', '2');
      setSearchParams(nextParams, { replace: true });

      if (autoAdvanceRef.current) window.clearTimeout(autoAdvanceRef.current);
      autoAdvanceRef.current = window.setTimeout(() => {
        setSelectedFlash('');
        goToStep(2);
      }, 220);
    },
    [goToStep, searchParams, setSearchParams]
  );

  const handleContinueFromStep2 = useCallback(() => {
    const errs = {};
    if (!formData.nombre.trim() || formData.nombre.trim().length < 2) {
      errs.nombre = 'Ingresá tu nombre y apellido.';
    }
    if (!formData.email.trim() || !formData.email.includes('@')) {
      errs.email = 'Ingresá un correo electrónico válido.';
    }
    if (Object.keys(errs).length > 0) {
      setFieldErrors(errs);
      setErrorMsg('Revisá los campos señalados para continuar.');
      return;
    }
    goToStep(3);
  }, [formData.email, formData.nombre, goToStep]);

  const submitRequest = useCallback(async () => {
    const errs = {};
    if (!formData.codigoArea.trim()) errs.codigoArea = 'Ingresá tu cód. de área.';
    if (!formData.celular.trim()) errs.celular = 'Ingresá tu número de WhatsApp.';
    if (Object.keys(errs).length > 0) {
      setFieldErrors(errs);
      setErrorMsg('Completá tu código de área y WhatsApp para enviar.');
      return;
    }

    setErrorMsg('');
    setFieldErrors({});
    setStatus('submitting');

    const telefonoCompleto = `${formData.codigoArea.trim()} ${formData.celular.trim()}`.trim();
    const reprocannEstado =
      formData.reprocann === 'aprobado'
        ? 'Aprobado'
        : formData.reprocann === 'en_curso'
          ? 'Trámite en curso'
          : 'Sin trámite';

    const localCode = generateAdmissionCode();

    if (IS_API_ENABLED) {
      try {
        const res = await publicApi.createSolicitudAlta({
          nombre: formData.nombre.trim(),
          email: formData.email.trim(),
          telefono: telefonoCompleto || '11 0000-0000',
          tieneReprocann: formData.reprocann === 'aprobado',
          reprocannEstado,
          motivoConsulta: formData.consulta.trim() || undefined,
          planSugeridoId: 'equilibrio-30',
          origen: '/v7/asociarse-v4',
          consentimientoAceptado: true,
        });
        const serverCode = res?.codigo || res?.code || res?.id;
        setRequestCode(
          serverCode ? `GK-${String(serverCode).slice(-4).toUpperCase()}` : localCode
        );
        setStatus('submitted');
      } catch (err) {
        setErrorMsg(err?.message || 'No pudimos enviar la solicitud. Intentá nuevamente.');
        setStatus('idle');
      }
      return;
    }

    window.setTimeout(() => {
      const altaPayload = {
        codigo: localCode,
        nombre: formData.nombre.trim(),
        email: formData.email.trim(),
        telefono: telefonoCompleto || 'A confirmar',
        reprocann: reprocannEstado,
        motivoConsulta: formData.consulta.trim(),
        origen: 'Web /v7/asociarse-v4',
      };
      if (admin?.solicitarAltaPortal) {
        admin.solicitarAltaPortal(altaPayload);
      } else {
        queuePendingAlta(altaPayload);
      }
      setRequestCode(localCode);
      setStatus('submitted');
    }, 260);
  }, [admin, formData]);

  const handleFormSubmit = (e) => {
    e.preventDefault();
    if (step === 2) {
      handleContinueFromStep2();
      return;
    }
    if (step === 3) {
      submitRequest();
    }
  };

  // Navegación completa por teclado (1/2/3, Enter, Esc / Backspace)
  useEffect(() => {
    const onKeyDown = (e) => {
      if (status !== 'idle') return;
      const tag = e.target?.tagName?.toLowerCase();
      const isEditingField = tag === 'input' || tag === 'textarea' || e.target?.isContentEditable;

      if (step === 1 && !isEditingField) {
        if (e.key === '1') {
          e.preventDefault();
          handleSelectRoute('aprobado');
          return;
        }
        if (e.key === '2') {
          e.preventDefault();
          handleSelectRoute('en_curso');
          return;
        }
        if (e.key === '3') {
          e.preventDefault();
          handleSelectRoute('sin_tramite');
          return;
        }
      }

      if (e.key === 'Escape' && step > 1) {
        e.preventDefault();
        goToStep(step - 1);
        return;
      }

      if (e.key === 'Backspace' && !isEditingField && step > 1) {
        e.preventDefault();
        goToStep(step - 1);
        return;
      }

      if (e.key === 'Enter' && !isEditingField && step === 2) {
        e.preventDefault();
        handleContinueFromStep2();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [goToStep, handleContinueFromStep2, handleSelectRoute, status, step]);

  const handleFieldKeyDown = (e) => {
    if (e.key === 'Enter') {
      if (e.target.tagName === 'TEXTAREA') {
        if (e.metaKey || e.ctrlKey) {
          e.preventDefault();
          submitRequest();
        }
        return;
      }
      e.preventDefault();
      if (step === 2) handleContinueFromStep2();
      if (step === 3) submitRequest();
    }
  };

  const toggleComment = () => {
    setShowComment((prev) => {
      const next = !prev;
      if (next) {
        window.setTimeout(() => commentInputRef.current?.focus({ preventScroll: true }), 120);
      }
      return next;
    });
  };

  const whatsappSummaryUrl = `${WHATSAPP_URL}?text=${encodeURIComponent(
    `Hola Gekko Club Social, envié mi solicitud de admisión (${requestCode || 'GK'}). Ruta: ${currentOption.badge}. Nombre: ${formData.nombre.trim() || 'A confirmar'}.`
  )}`;

  return (
    <div className="av74-root">
      {/* Barra de progreso ultrafina 2px en ámbar */}
      <div className="av74-top-progress" aria-hidden="true">
        <div className="av74-top-progress-fill" style={{ width: `${progressPct}%` }} />
      </div>

      {/* Fondo atmosférico inmersivo (macro botánica oscura + calidez reactiva + grano) */}
      <div className="av74-atmosphere" aria-hidden="true">
        <div
          className="av74-botanical-backdrop"
          style={{ backgroundImage: `url(${bgUrl})` }}
        />
        <motion.div
          className="av74-warmth-layer"
          animate={{ background: atmosphere.warmth }}
          transition={{ duration: 0.7, ease: FOCUS_EASE }}
        />
        <motion.div
          className="av74-accent-layer"
          animate={{ background: atmosphere.accent }}
          transition={{ duration: 0.7, ease: FOCUS_EASE }}
        />
        <div className="av74-film-grain" />
      </div>

      {/* Header mínimo: solo isotipo izquierda + selector temporal discreto + Cerrar/Volver derecha */}
      <header className="av74-header">
        <Link to="/v7" className="av74-mark-link" aria-label="Volver a Gekko Club Social">
          <span className="av74-mark-badge">
            <GekkoMark size={20} color="#D4A359" />
          </span>
        </Link>

        <AsociarseV7Switcher active="v4" />

        <Link to="/v7" className="av74-close-link">
          <span>Volver</span>
          <span className="av74-close-x" aria-hidden="true">
            ×
          </span>
        </Link>
      </header>

      {/* Escenario Focus centrado en una sola columna (max-w-2xl) */}
      <main className="av74-main">
        <div className="av74-focus-container">
          <AnimatePresence mode="wait">
            {status === 'submitted' ? (
              <motion.section
                key="submitted"
                className="av74-step-block av74-confirm-block"
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.36, ease: FOCUS_EASE }}
                aria-live="polite"
              >
                <div className="av74-code-pill">
                  <span className="av74-code-dot" aria-hidden="true" />
                  <span>SOLICITUD REGISTRADA · {requestCode}</span>
                </div>

                <h1 className="av74-question">
                  Listo, {formData.nombre.trim().split(' ')[0] || 'recibimos tu solicitud'}.
                </h1>

                <p className="av74-confirm-line">{currentOption.nextOneLiner}</p>

                <div className="av74-confirm-actions">
                  <a
                    href={whatsappSummaryUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="av74-btn-whatsapp"
                  >
                    <WhatsAppGummyIcon size={18} />
                    Abrir WhatsApp con resumen
                  </a>
                  <Link to="/v7" className="av74-link-subtle">
                    Volver al inicio →
                  </Link>
                </div>
              </motion.section>
            ) : step === 1 ? (
              <motion.section
                key="step-1"
                className="av74-step-block"
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.32, ease: FOCUS_EASE }}
              >
                <div className="av74-eyebrow-row">
                  <span className="av74-step-index">01 / 03</span>
                  <span className="av74-step-tag">LEY 27.350 · REPROCANN</span>
                </div>

                <h1 className="av74-question">¿Cuál es tu situación actual con REPROCANN?</h1>

                <div
                  className="av74-choice-list"
                  role="radiogroup"
                  aria-label="Situación REPROCANN"
                >
                  {REPROCANN_OPTIONS.map((opt) => {
                    const isSelected = formData.reprocann === opt.value;
                    const isFlashing = selectedFlash === opt.value;
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        role="radio"
                        aria-checked={isSelected}
                        className={`av74-choice-card ${isSelected ? 'is-selected' : ''} ${
                          isFlashing ? 'is-flashing' : ''
                        }`}
                        onClick={() => handleSelectRoute(opt.value)}
                      >
                        <span className="av74-key-cap" aria-hidden="true">
                          {opt.keyHint}
                        </span>
                        <div className="av74-choice-body">
                          <div className="av74-choice-meta">
                            <strong>{opt.title}</strong>
                            <span>{opt.eta}</span>
                          </div>
                          <p>{opt.desc}</p>
                        </div>
                        <span className="av74-choice-arrow" aria-hidden="true">
                          →
                        </span>
                      </button>
                    );
                  })}
                </div>

                <div className="av74-kbd-footnote">
                  Elegí una opción o presioná <kbd>1</kbd> <kbd>2</kbd> <kbd>3</kbd> para avanzar.
                </div>
              </motion.section>
            ) : step === 2 ? (
              <motion.form
                key="step-2"
                className="av74-step-block"
                onSubmit={handleFormSubmit}
                noValidate
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.32, ease: FOCUS_EASE }}
              >
                <div className="av74-eyebrow-row">
                  <span className="av74-step-index">02 / 03</span>
                  <button
                    type="button"
                    className="av74-route-editable"
                    onClick={() => goToStep(1)}
                    title="Cambiar ruta REPROCANN"
                  >
                    <i aria-hidden="true" />
                    <span>{currentOption.badge}</span>
                    <em>Cambiar</em>
                  </button>
                </div>

                <h1 className="av74-question">¿Cómo te llamás y dónde te escribimos?</h1>

                <div className="av74-minimal-fields">
                  <div className={`av74-underline-field ${fieldErrors.nombre ? 'has-error' : ''}`}>
                    <label htmlFor="av74-nombre">Nombre y apellido</label>
                    <input
                      ref={nombreInputRef}
                      id="av74-nombre"
                      type="text"
                      autoComplete="name"
                      placeholder="Escribí tu nombre completo"
                      value={formData.nombre}
                      onChange={(e) => updateField('nombre', e.target.value)}
                      onKeyDown={handleFieldKeyDown}
                    />
                    <span className="av74-inline-err" role="alert">
                      {fieldErrors.nombre || '\u00A0'}
                    </span>
                  </div>

                  <div className={`av74-underline-field ${fieldErrors.email ? 'has-error' : ''}`}>
                    <label htmlFor="av74-email">Correo electrónico</label>
                    <input
                      id="av74-email"
                      type="email"
                      autoComplete="email"
                      placeholder="nombre@ejemplo.com"
                      value={formData.email}
                      onChange={(e) => updateField('email', e.target.value)}
                      onKeyDown={handleFieldKeyDown}
                    />
                    <span className="av74-inline-err" role="alert">
                      {fieldErrors.email || '\u00A0'}
                    </span>
                  </div>
                </div>

                <p className="av74-privacy-note">
                  Sin DNI ni datos clínicos en esta instancia · Protección de datos Ley 25.326.
                </p>

                <div className="av74-actions-row">
                  <button
                    type="button"
                    className="av74-btn-back"
                    onClick={() => goToStep(1)}
                  >
                    ← Volver
                  </button>

                  <div className="av74-cta-cluster">
                    <span className="av74-enter-hint">
                      Presioná <kbd>Enter ↵</kbd>
                    </span>
                    <button type="submit" className="av74-btn-primary">
                      Continuar →
                    </button>
                  </div>
                </div>
              </motion.form>
            ) : (
              <motion.form
                key="step-3"
                className="av74-step-block"
                onSubmit={handleFormSubmit}
                noValidate
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.32, ease: FOCUS_EASE }}
              >
                <div className="av74-eyebrow-row">
                  <span className="av74-step-index">03 / 03</span>
                  <span className="av74-step-tag">
                    {currentOption.badge} · {formData.nombre.trim().split(' ')[0] || 'Último paso'}
                  </span>
                </div>

                <h1 className="av74-question">¿A qué WhatsApp coordinamos tu admisión?</h1>

                <div className="av74-minimal-fields">
                  <div className="av74-phone-grid">
                    <div
                      className={`av74-underline-field ${
                        fieldErrors.codigoArea ? 'has-error' : ''
                      }`}
                    >
                      <label htmlFor="av74-area">Cód. área</label>
                      <input
                        ref={areaInputRef}
                        id="av74-area"
                        type="tel"
                        inputMode="numeric"
                        placeholder="11"
                        value={formData.codigoArea}
                        onChange={(e) => updateField('codigoArea', e.target.value)}
                        onKeyDown={handleFieldKeyDown}
                      />
                      <span className="av74-inline-err" role="alert">
                        {fieldErrors.codigoArea || '\u00A0'}
                      </span>
                    </div>

                    <div
                      className={`av74-underline-field ${fieldErrors.celular ? 'has-error' : ''}`}
                    >
                      <label htmlFor="av74-cel">Número de WhatsApp</label>
                      <input
                        id="av74-cel"
                        type="tel"
                        inputMode="tel"
                        placeholder="5555-0000"
                        value={formData.celular}
                        onChange={(e) => updateField('celular', e.target.value)}
                        onKeyDown={handleFieldKeyDown}
                      />
                      <span className="av74-inline-err" role="alert">
                        {fieldErrors.celular || '\u00A0'}
                      </span>
                    </div>
                  </div>

                  {/* Campo opcional colapsable */}
                  <div className="av74-comment-wrap">
                    <button
                      type="button"
                      className={`av74-comment-toggle ${showComment ? 'is-open' : ''}`}
                      onClick={toggleComment}
                      aria-expanded={showComment}
                    >
                      <span>{showComment ? '− Ocultar comentario' : '+ Agregar un comentario o consulta'}</span>
                    </button>

                    <AnimatePresence initial={false}>
                      {showComment && (
                        <motion.div
                          className="av74-comment-collapse"
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.24, ease: FOCUS_EASE }}
                        >
                          <div className="av74-underline-field av74-comment-field">
                            <textarea
                              ref={commentInputRef}
                              id="av74-consulta"
                              rows={2}
                              placeholder="Horarios de preferencia o dudas puntuales (opcional)..."
                              value={formData.consulta}
                              onChange={(e) => updateField('consulta', e.target.value)}
                              onKeyDown={handleFieldKeyDown}
                            />
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                </div>

                {errorMsg && (
                  <p className="av74-submit-error" role="alert">
                    {errorMsg}
                  </p>
                )}

                <div className="av74-actions-row">
                  <button
                    type="button"
                    className="av74-btn-back"
                    onClick={() => goToStep(2)}
                  >
                    ← Volver
                  </button>

                  <button
                    type="submit"
                    className="av74-btn-primary av74-btn-submit"
                    disabled={status === 'submitting'}
                  >
                    {status === 'submitting' ? 'Registrando...' : 'Enviar solicitud de admisión'}
                  </button>
                </div>
              </motion.form>
            )}
          </AnimatePresence>
        </div>
      </main>

      {/* Pie ultra discreto */}
      <footer className="av74-footer">
        <span>Gekko Club Social · Asociación Civil sin fines de lucro · CABA</span>
        <div className="av74-footer-right">
          <span className="av74-esc-hint">
            <kbd>Esc</kbd> volver
          </span>
          <LegalNoticeModalTrigger className="av74-legal-link" />
        </div>
      </footer>
    </div>
  );
}
