import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useLocation, useSearchParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import { publicApi } from '../api/endpoints';
import { queuePendingAlta, useAdminOptional } from '../data/adminContext';
import { IS_API_ENABLED, WHATSAPP_URL } from '../utils/siteConfig';
import { WhatsAppGummyIcon } from '../components/GekkoIcons';
import { LegalNoticeModalTrigger } from '../components/LegalNoticeAccordion';
import './AsociarseV7V5.css';

const CINEMATIC_EASE = [0.22, 1, 0.36, 1];

const STAGE_BACKDROPS = [
  {
    step: 1,
    code: '01',
    label: 'VEGETATIVO',
    src: `${import.meta.env.BASE_URL}assets/macro-vege.jpg`,
    alt: 'Macro botánico en etapa vegetativa',
  },
  {
    step: 2,
    code: '02',
    label: 'FLORACIÓN',
    src: `${import.meta.env.BASE_URL}assets/macro-flora.jpg`,
    alt: 'Macro botánico en etapa de floración',
  },
  {
    step: 3,
    code: '03',
    label: 'COSECHA / LISTO',
    src: `${import.meta.env.BASE_URL}assets/macro-tricomas.jpg`,
    alt: 'Macro botánico de tricomas en curado',
  },
];

// Micro-partículas luminosas sutiles para la etapa de curado / tricomas (Paso 3 y confirmación)
const TRICHOME_PARTICLES = [
  { id: 1, left: '12%', top: '24%', size: 3, delay: '0s', duration: '11s', gold: true },
  { id: 2, left: '24%', top: '68%', size: 2.5, delay: '1.8s', duration: '14s', gold: false },
  { id: 3, left: '38%', top: '18%', size: 2, delay: '0.6s', duration: '12.5s', gold: true },
  { id: 4, left: '66%', top: '22%', size: 3.5, delay: '2.4s', duration: '15s', gold: true },
  { id: 5, left: '78%', top: '58%', size: 2.5, delay: '0.9s', duration: '13s', gold: false },
  { id: 6, left: '88%', top: '34%', size: 3, delay: '3.1s', duration: '11.5s', gold: true },
  { id: 7, left: '18%', top: '82%', size: 2, delay: '2.2s', duration: '16s', gold: true },
  { id: 8, left: '54%', top: '76%', size: 3, delay: '1.1s', duration: '14.5s', gold: false },
  { id: 9, left: '72%', top: '84%', size: 2.5, delay: '3.6s', duration: '12s', gold: true },
  { id: 10, left: '91%', top: '74%', size: 2, delay: '0.4s', duration: '15.5s', gold: false },
  { id: 11, left: '8%', top: '48%', size: 2.5, delay: '2.8s', duration: '13.5s', gold: true },
  { id: 12, left: '46%', top: '12%', size: 2, delay: '1.5s', duration: '14s', gold: true },
];

const COMPANION_OPTIONS = [
  'Descanso nocturno',
  'Foco y día',
  'Equilibrio / CBD',
  'Quiero asesoramiento',
];

const TIME_SLOTS = ['Mañana', 'Tarde', 'Indistinto'];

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

function generateAdmissionCode() {
  const num = Math.floor(1000 + Math.random() * 9000);
  return `GK-${num}`;
}

export default function AsociarseV7V5() {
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
    whatsapp: '',
    email: '',
    objetivo: '',
    franja: 'Indistinto',
    consulta: '',
  });
  const [showComment, setShowComment] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({});
  const [errorMsg, setErrorMsg] = useState('');
  const [status, setStatus] = useState('idle');
  const [selectedFlash, setSelectedFlash] = useState('');
  const [requestCode, setRequestCode] = useState('');

  const autoAdvanceRef = useRef(null);
  const nombreInputRef = useRef(null);
  const commentInputRef = useRef(null);

  useEffect(() => {
    document.title = 'Admisión Ciclo Botánico · Gekko Club Social';
    return () => {
      if (autoAdvanceRef.current) window.clearTimeout(autoAdvanceRef.current);
    };
  }, []);

  const currentOption =
    REPROCANN_OPTIONS.find((opt) => opt.value === formData.reprocann) || REPROCANN_OPTIONS[0];

  const visualStage = status === 'submitted' ? 3 : step;
  const progressPct = status === 'submitted' ? 100 : step === 1 ? 33.33 : step === 2 ? 66.66 : 100;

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
    }, 180);
  }, []);

  // Paso 1: selección con feedback y auto-avance a los 250ms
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
      }, 250);
    },
    [goToStep, searchParams, setSearchParams]
  );

  // Paso 2: Nombre + WhatsApp obligatorios, Email opcional
  const handleContinueFromStep2 = useCallback(() => {
    const errs = {};
    if (!formData.nombre.trim() || formData.nombre.trim().length < 2) {
      errs.nombre = 'Ingresá tu nombre y apellido.';
    }
    const digits = formData.whatsapp.replace(/\D/g, '');
    if (digits.length < 7) {
      errs.whatsapp = 'Ingresá tu código de área y número (ej. 11 5555-0000).';
    }
    const trimmedEmail = formData.email.trim();
    if (trimmedEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      errs.email = 'Revisá el formato del correo o dejalo vacío.';
    }

    if (Object.keys(errs).length > 0) {
      setFieldErrors(errs);
      setErrorMsg('Revisá los campos señalados para continuar.');
      return;
    }
    goToStep(3);
  }, [formData.email, formData.nombre, formData.whatsapp, goToStep]);

  const submitRequest = useCallback(async () => {
    if (status !== 'idle') return;

    setErrorMsg('');
    setFieldErrors({});
    setStatus('submitting');

    const rawWa = formData.whatsapp.trim();
    const telefonoCompleto = rawWa.startsWith('+') ? rawWa : `+54 9 ${rawWa}`;
    const reprocannEstado =
      formData.reprocann === 'aprobado'
        ? 'Aprobado'
        : formData.reprocann === 'en_curso'
          ? 'Trámite en curso'
          : 'Sin trámite';

    const localCode = generateAdmissionCode();
    const motivoParts = [
      formData.objetivo ? `Acompañamiento: ${formData.objetivo}` : '',
      `Franja horaria: ${formData.franja}`,
      formData.consulta.trim() ? `Consulta: ${formData.consulta.trim()}` : '',
    ].filter(Boolean);
    const motivoResumen = motivoParts.join(' · ');

    if (IS_API_ENABLED) {
      try {
        const res = await publicApi.createSolicitudAlta({
          nombre: formData.nombre.trim(),
          email: formData.email.trim() || undefined,
          telefono: telefonoCompleto,
          tieneReprocann: formData.reprocann === 'aprobado',
          reprocannEstado,
          motivoConsulta: motivoResumen,
          planSugeridoId: 'equilibrio-30',
          origen: '/v7/asociarse',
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
        email: formData.email.trim() || 'No informado (coordinación WhatsApp)',
        telefono: telefonoCompleto,
        reprocann: reprocannEstado,
        objetivo: formData.objetivo || 'A conversar en entrevista',
        franjaHoraria: formData.franja,
        motivoConsulta: motivoResumen,
        origen: 'Web /v7/asociarse',
      };
      if (admin?.solicitarAltaPortal) {
        admin.solicitarAltaPortal(altaPayload);
      } else {
        queuePendingAlta(altaPayload);
      }
      setRequestCode(localCode);
      setStatus('submitted');
    }, 260);
  }, [admin, formData, status]);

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

      if (e.key === 'Enter' && !isEditingField) {
        if (step === 2) {
          e.preventDefault();
          handleContinueFromStep2();
        } else if (step === 3 && tag !== 'button') {
          e.preventDefault();
          submitRequest();
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [goToStep, handleContinueFromStep2, handleSelectRoute, status, step, submitRequest]);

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

  const toggleObjetivo = (option) => {
    setFormData((prev) => ({
      ...prev,
      objetivo: prev.objetivo === option ? '' : option,
    }));
  };

  const firstName = formData.nombre.trim().split(' ')[0];

  const whatsappParts = [
    `Hola Gekko Club Social, envié mi solicitud de admisión (${requestCode || 'GK'}).`,
    `Ruta: ${currentOption.badge}.`,
    `Nombre: ${formData.nombre.trim() || 'A confirmar'}.`,
    formData.objetivo ? `Búsqueda: ${formData.objetivo}.` : '',
    `Franja horaria preferida: ${formData.franja}.`,
    formData.consulta.trim() ? `Consulta: ${formData.consulta.trim()}.` : '',
  ].filter(Boolean);

  const whatsappSummaryUrl = `${WHATSAPP_URL}?text=${encodeURIComponent(whatsappParts.join(' '))}`;

  return (
    <div className={`av75-root is-stage-${visualStage} ${status === 'submitted' ? 'is-submitted' : ''}`}>
      {/* Atmósfera evolutiva por fotoperíodo (3 capas macro superpuestas con crossfade 0.9s) */}
      <div className="av75-backdrop-stack" aria-hidden="true">
        {STAGE_BACKDROPS.map((layer) => {
          const isActive = visualStage === layer.step;
          return (
            <motion.img
              key={layer.step}
              src={layer.src}
              alt=""
              className="av75-backdrop-img"
              initial={false}
              animate={{
                opacity: isActive ? 1 : 0,
                scale: isActive ? 1.02 : 1.08,
              }}
              transition={{ duration: 0.9, ease: CINEMATIC_EASE }}
            />
          );
        })}

        <div className="av75-veil" />
        <div className="av75-temp-tint" />
        <div className="av75-film-grain" />

        {/* Micro-partículas luminosas sutiles en Paso 3 (Tricomas) y Confirmación */}
        <motion.div
          className="av75-particles"
          initial={false}
          animate={{ opacity: visualStage === 3 ? 1 : 0 }}
          transition={{ duration: 0.9, ease: CINEMATIC_EASE }}
        >
          {TRICHOME_PARTICLES.map((p) => (
            <span
              key={p.id}
              className={`av75-particle ${p.gold ? 'is-gold' : ''} ${p.id > 6 ? 'is-desktop-only' : ''}`}
              style={{
                left: p.left,
                top: p.top,
                width: `${p.size}px`,
                height: `${p.size}px`,
                animationDelay: p.delay,
                animationDuration: p.duration,
              }}
            />
          ))}
        </motion.div>

        {status === 'submitted' && <div className="av75-submit-wave" />}
      </div>

      {/* Header mínimo con isotipo constante en los 3 pasos + Volver */}
      <header className="av75-header">
        <Link to="/v7" className="av75-mark-link" aria-label="Volver a Gekko Club Social">
          <span className="av75-mark-badge">
            <GekkoMark size={20} color="#D4A359" />
          </span>
          <span className="av75-mark-text">
            <strong>GEKKO</strong>
            <span>Club Social</span>
          </span>
        </Link>

        <Link to="/v7" className="av75-close-link">
          <span>Volver al inicio</span>
          <span className="av75-close-x" aria-hidden="true">
            ×
          </span>
        </Link>
      </header>

      {/* Indicador minimalista del ciclo fotoperiódico arriba */}
      <div className="av75-cycle-wrap">
        <div className="av75-cycle-bar" role="region" aria-label="Ciclo de admisión">
          <div className="av75-cycle-labels">
            {STAGE_BACKDROPS.map((stage) => {
              const isCurrent = status !== 'submitted' && step === stage.step;
              const isDone = status === 'submitted' || step > stage.step;
              const canReturn = status !== 'submitted' && stage.step < step;
              return (
                <button
                  key={stage.step}
                  type="button"
                  disabled={!canReturn}
                  onClick={() => canReturn && goToStep(stage.step)}
                  className={`av75-cycle-stage ${isCurrent ? 'is-current' : ''} ${
                    isDone ? 'is-done' : ''
                  }`}
                >
                  <span className="av75-cycle-dot" aria-hidden="true" />
                  <span>
                    {stage.code} · {stage.label}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="av75-cycle-track" aria-hidden="true">
            <div className="av75-cycle-fill" style={{ width: `${progressPct}%` }} />
          </div>
        </div>
      </div>

      {/* Flujo Focus centrado sin saltos de altura */}
      <main className="av75-main">
        <div className="av75-focus-container">
          <AnimatePresence mode="wait">
            {status === 'submitted' ? (
              <motion.section
                key="submitted"
                className="av75-step-block"
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.38, ease: CINEMATIC_EASE }}
                aria-live="polite"
              >
                <div className="av75-code-pill">
                  <span className="av75-code-dot" aria-hidden="true" />
                  <span>SOLICITUD REGISTRADA · {requestCode}</span>
                </div>

                <h1 className="av75-question">
                  Listo, {firstName || 'recibimos tu solicitud'}.
                </h1>

                <p className="av75-confirm-line">{currentOption.nextOneLiner}</p>

                <div className="av75-confirm-prefs">
                  <span>
                    <b>Ruta:</b> {currentOption.badge}
                  </span>
                  {formData.objetivo && (
                    <span>
                      <b>Búsqueda:</b> {formData.objetivo}
                    </span>
                  )}
                  <span>
                    <b>Franja:</b> {formData.franja}
                  </span>
                </div>

                <div className="av75-confirm-actions">
                  <a
                    href={whatsappSummaryUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="av75-btn-whatsapp"
                  >
                    <WhatsAppGummyIcon size={18} />
                    Abrir WhatsApp con resumen
                  </a>
                  <Link to="/v7" className="av75-link-subtle">
                    Volver al inicio →
                  </Link>
                </div>
              </motion.section>
            ) : step === 1 ? (
              <motion.section
                key="step-1"
                className="av75-step-block"
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.32, ease: CINEMATIC_EASE }}
              >
                <div className="av75-eyebrow-row">
                  <span className="av75-step-index">01 · VEGETATIVO</span>
                  <span className="av75-step-tag">LEY 27.350 · REPROCANN</span>
                </div>

                <h1 className="av75-question">¿Cuál es tu situación actual con REPROCANN?</h1>

                <div
                  className="av75-choice-list"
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
                        className={`av75-choice-card ${isSelected ? 'is-selected' : ''} ${
                          isFlashing ? 'is-flashing' : ''
                        }`}
                        onClick={() => handleSelectRoute(opt.value)}
                      >
                        <span className="av75-key-cap" aria-hidden="true">
                          {opt.keyHint}
                        </span>
                        <div className="av75-choice-body">
                          <div className="av75-choice-meta">
                            <strong>{opt.title}</strong>
                            <span>{opt.eta}</span>
                          </div>
                          <p>{opt.desc}</p>
                        </div>
                        <span className="av75-choice-arrow" aria-hidden="true">
                          →
                        </span>
                      </button>
                    );
                  })}
                </div>

                <div className="av75-kbd-footnote">
                  Tocá una opción o presioná <kbd>1</kbd> <kbd>2</kbd> <kbd>3</kbd> para continuar.
                </div>
              </motion.section>
            ) : step === 2 ? (
              <motion.form
                key="step-2"
                className="av75-step-block"
                onSubmit={handleFormSubmit}
                noValidate
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.32, ease: CINEMATIC_EASE }}
              >
                <div className="av75-eyebrow-row">
                  <span className="av75-step-index">02 · FLORACIÓN</span>
                  <button
                    type="button"
                    className="av75-route-editable"
                    onClick={() => goToStep(1)}
                    title="Cambiar ruta REPROCANN"
                  >
                    <i aria-hidden="true" />
                    <span>{currentOption.badge}</span>
                    <em>Cambiar</em>
                  </button>
                </div>

                <h1 className="av75-question">¿Cómo te llamás y a qué WhatsApp te escribimos?</h1>

                <div className="av75-minimal-fields">
                  {/* 1. Nombre y apellido (obligatorio) */}
                  <div className={`av75-underline-field ${fieldErrors.nombre ? 'has-error' : ''}`}>
                    <label htmlFor="av75-nombre">Nombre y apellido</label>
                    <input
                      ref={nombreInputRef}
                      id="av75-nombre"
                      type="text"
                      autoComplete="name"
                      placeholder="Escribí tu nombre completo"
                      value={formData.nombre}
                      onChange={(e) => updateField('nombre', e.target.value)}
                      onKeyDown={handleFieldKeyDown}
                    />
                    <span className="av75-inline-err" role="alert">
                      {fieldErrors.nombre || '\u00A0'}
                    </span>
                  </div>

                  {/* 2. WhatsApp único con prefijo fijo discreto +54 9 */}
                  <div className={`av75-underline-field ${fieldErrors.whatsapp ? 'has-error' : ''}`}>
                    <label htmlFor="av75-whatsapp">WhatsApp</label>
                    <div className="av75-wa-input-row">
                      <span className="av75-wa-prefix" aria-hidden="true">
                        +54 9
                      </span>
                      <input
                        id="av75-whatsapp"
                        type="tel"
                        inputMode="tel"
                        autoComplete="tel-national"
                        placeholder="11 5555-0000"
                        value={formData.whatsapp}
                        onChange={(e) => updateField('whatsapp', e.target.value)}
                        onKeyDown={handleFieldKeyDown}
                      />
                    </div>
                    <span className="av75-inline-err" role="alert">
                      {fieldErrors.whatsapp || '\u00A0'}
                    </span>
                  </div>

                  {/* 3. Correo electrónico (claramente opcional) */}
                  <div className={`av75-underline-field ${fieldErrors.email ? 'has-error' : ''}`}>
                    <label htmlFor="av75-email">
                      Correo electrónico{' '}
                      <span className="av75-label-optional">
                        (Opcional · para recibir el comprobante)
                      </span>
                    </label>
                    <input
                      id="av75-email"
                      type="email"
                      autoComplete="email"
                      placeholder="nombre@ejemplo.com"
                      value={formData.email}
                      onChange={(e) => updateField('email', e.target.value)}
                      onKeyDown={handleFieldKeyDown}
                    />
                    <span className="av75-inline-err" role="alert">
                      {fieldErrors.email || '\u00A0'}
                    </span>
                  </div>
                </div>

                <p className="av75-privacy-note">
                  Sin DNI ni datos clínicos en esta instancia · Protección de datos Ley 25.326.
                </p>

                <div className="av75-actions-row">
                  <button
                    type="button"
                    className="av75-btn-back"
                    onClick={() => goToStep(1)}
                  >
                    ← Volver
                  </button>

                  <div className="av75-cta-cluster">
                    <span className="av75-enter-hint">
                      Presioná <kbd>Enter ↵</kbd>
                    </span>
                    <button type="submit" className="av75-btn-primary">
                      Continuar →
                    </button>
                  </div>
                </div>
              </motion.form>
            ) : (
              <motion.form
                key="step-3"
                className="av75-step-block"
                onSubmit={handleFormSubmit}
                noValidate
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.32, ease: CINEMATIC_EASE }}
              >
                <div className="av75-eyebrow-row">
                  <span className="av75-step-index">03 · COSECHA / LISTO</span>
                  <span className="av75-step-tag">
                    {currentOption.badge} · {firstName || 'Último paso'}
                  </span>
                </div>

                <h1 className="av75-question">Último detalle para tu charla inicial</h1>

                <div className="av75-prefs-blocks">
                  {/* Bloque 1: ¿Qué buscás acompañar? (4 pills livianos, 1 clic / opcional) */}
                  <div className="av75-pref-group">
                    <span className="av75-pref-label">
                      ¿Qué buscás acompañar? <em>(opcional)</em>
                    </span>
                    <div
                      className="av75-pills-grid"
                      role="group"
                      aria-label="Objetivo de acompañamiento"
                    >
                      {COMPANION_OPTIONS.map((option) => {
                        const isActive = formData.objetivo === option;
                        return (
                          <button
                            key={option}
                            type="button"
                            aria-pressed={isActive}
                            className={`av75-pref-pill ${isActive ? 'is-active' : ''}`}
                            onClick={() => toggleObjetivo(option)}
                          >
                            {option}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Bloque 2: Franja horaria preferida (3 pills compactas en una línea) */}
                  <div className="av75-pref-group">
                    <span className="av75-pref-label">Franja horaria preferida</span>
                    <div
                      className="av75-time-row"
                      role="radiogroup"
                      aria-label="Franja horaria preferida"
                    >
                      {TIME_SLOTS.map((slot) => {
                        const isActive = formData.franja === slot;
                        return (
                          <button
                            key={slot}
                            type="button"
                            role="radio"
                            aria-checked={isActive}
                            className={`av75-time-pill ${isActive ? 'is-active' : ''}`}
                            onClick={() => updateField('franja', slot)}
                          >
                            {slot}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Comentario opcional colapsable */}
                  <div className="av75-comment-wrap">
                    <button
                      type="button"
                      className="av75-comment-toggle"
                      onClick={toggleComment}
                      aria-expanded={showComment}
                    >
                      <span>{showComment ? '− Ocultar consulta' : '+ Agregar una consulta'}</span>
                    </button>

                    <AnimatePresence initial={false}>
                      {showComment && (
                        <motion.div
                          className="av75-comment-collapse"
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.24, ease: CINEMATIC_EASE }}
                        >
                          <div className="av75-underline-field av75-comment-field">
                            <textarea
                              ref={commentInputRef}
                              id="av75-consulta"
                              rows={2}
                              placeholder="Alguna duda sobre vinculación o disponibilidad..."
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
                  <p className="av75-submit-error" role="alert">
                    {errorMsg}
                  </p>
                )}

                <div className="av75-actions-row">
                  <button
                    type="button"
                    className="av75-btn-back"
                    onClick={() => goToStep(2)}
                  >
                    ← Volver
                  </button>

                  <button
                    type="submit"
                    className="av75-btn-primary av75-btn-submit"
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

      <footer className="av75-footer">
        <span>Gekko Club Social · Asociación Civil sin fines de lucro · CABA</span>
        <div className="av75-footer-right">
          <span className="av75-esc-hint">
            <kbd>Esc</kbd> volver
          </span>
          <LegalNoticeModalTrigger className="av75-legal-link" />
        </div>
      </footer>
    </div>
  );
}
