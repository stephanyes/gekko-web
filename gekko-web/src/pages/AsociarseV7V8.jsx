import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useLocation, useSearchParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import { publicApi } from '../api/endpoints';
import { queuePendingAlta, useAdminOptional } from '../data/adminContext';
import { IS_API_ENABLED, WHATSAPP_URL } from '../utils/siteConfig';
import { WhatsAppGummyIcon } from '../components/GekkoIcons';
import { LegalNoticeModalTrigger } from '../components/LegalNoticeAccordion';
import AsociarseV7Switcher from '../components/AsociarseV7Switcher';
import './AsociarseV7V8.css';

const FOCUS_EASE = [0.22, 1, 0.36, 1];
const TRICOMAS_BG_URL = `${import.meta.env.BASE_URL}assets/macro-tricomas.jpg`;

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

export default function AsociarseV7V8() {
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
  // 'idle' | 'revealing' (0.7s climax radial) | 'submitted'
  const [status, setStatus] = useState('idle');
  const [selectedFlash, setSelectedFlash] = useState('');
  const [requestCode, setRequestCode] = useState('');

  const rootRef = useRef(null);
  const revealLayerRef = useRef(null);
  const lensRingRef = useRef(null);
  const submitBtnRef = useRef(null);

  const autoAdvanceRef = useRef(null);
  const climaxTimerRef = useRef(null);
  const nombreInputRef = useRef(null);
  const areaInputRef = useRef(null);
  const commentInputRef = useRef(null);

  // Refs para el loop de 60fps de la Lupa de Tricomas (cero re-renders)
  const pointerStateRef = useRef({
    targetX: 0,
    targetY: 0,
    currentX: 0,
    currentY: 0,
    active: false,
    climaxActive: false,
    climaxStart: 0,
    climaxOriginX: 0,
    climaxOriginY: 0,
    climaxMaxR: 1600,
  });

  useEffect(() => {
    document.title = 'Admisión Macro · Gekko Club Social';
    return () => {
      if (autoAdvanceRef.current) window.clearTimeout(autoAdvanceRef.current);
      if (climaxTimerRef.current) window.clearTimeout(climaxTimerRef.current);
    };
  }, []);

  // Loop 60fps de seguimiento suave de la lupa (Desktop, respeta prefers-reduced-motion)
  useEffect(() => {
    if (typeof window === 'undefined') return undefined;
    const mqDesktop = window.matchMedia('(min-width: 768px) and (pointer: fine)');
    const mqReduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (!mqDesktop.matches || mqReduced.matches) return undefined;

    const ps = pointerStateRef.current;
    ps.targetX = window.innerWidth * 0.52;
    ps.targetY = window.innerHeight * 0.44;
    ps.currentX = ps.targetX;
    ps.currentY = ps.targetY;

    let rafId = 0;

    const tick = (now) => {
      const revealEl = revealLayerRef.current;
      const ringEl = lensRingRef.current;

      if (ps.climaxActive && revealEl) {
        const elapsed = now - ps.climaxStart;
        const progress = Math.min(1, elapsed / 700);
        // Curva easeOutQuart suave
        const eased = 1 - (1 - progress) ** 4;
        const radius = 220 + (ps.climaxMaxR - 220) * eased;
        revealEl.style.setProperty('--mx', `${ps.climaxOriginX}px`);
        revealEl.style.setProperty('--my', `${ps.climaxOriginY}px`);
        revealEl.style.setProperty('--lens-r', `${radius.toFixed(1)}px`);
        if (ringEl) {
          ringEl.style.opacity = '0';
        }
      } else {
        ps.currentX += (ps.targetX - ps.currentX) * 0.14;
        ps.currentY += (ps.targetY - ps.currentY) * 0.14;

        if (revealEl) {
          revealEl.style.setProperty('--mx', `${ps.currentX.toFixed(1)}px`);
          revealEl.style.setProperty('--my', `${ps.currentY.toFixed(1)}px`);
          revealEl.style.setProperty('--lens-r', '220px');
        }
        if (ringEl) {
          ringEl.style.transform = `translate3d(${ps.currentX.toFixed(1)}px, ${ps.currentY.toFixed(1)}px, 0) translate(-50%, -50%)`;
          ringEl.style.opacity = ps.active ? '1' : '0';
        }
      }

      rafId = window.requestAnimationFrame(tick);
    };

    const handlePointerMove = (e) => {
      if (e.pointerType === 'touch') return;
      ps.targetX = e.clientX;
      ps.targetY = e.clientY;
      ps.active = true;
    };

    const handlePointerLeave = () => {
      ps.active = false;
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    document.addEventListener('mouseleave', handlePointerLeave);
    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', handlePointerMove);
      document.removeEventListener('mouseleave', handlePointerLeave);
    };
  }, []);

  const currentOption =
    REPROCANN_OPTIONS.find((opt) => opt.value === formData.reprocann) || REPROCANN_OPTIONS[0];

  const progressPct =
    status === 'submitted' || status === 'revealing'
      ? 100
      : step === 1
        ? 33
        : step === 2
          ? 66
          : 100;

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

  const triggerClimaxAndComplete = useCallback((code) => {
    const btnRect = submitBtnRef.current?.getBoundingClientRect();
    const ox = btnRect ? btnRect.left + btnRect.width / 2 : window.innerWidth / 2;
    const oy = btnRect ? btnRect.top + btnRect.height / 2 : window.innerHeight * 0.65;
    const maxR = Math.hypot(
      Math.max(ox, window.innerWidth - ox),
      Math.max(oy, window.innerHeight - oy)
    ) * 1.18;

    const ps = pointerStateRef.current;
    ps.climaxOriginX = ox;
    ps.climaxOriginY = oy;
    ps.climaxMaxR = maxR;
    ps.climaxStart = performance.now();
    ps.climaxActive = true;

    setRequestCode(code);
    setStatus('revealing');

    if (climaxTimerRef.current) window.clearTimeout(climaxTimerRef.current);
    climaxTimerRef.current = window.setTimeout(() => {
      ps.climaxActive = false;
      setStatus('submitted');
    }, 700);
  }, []);

  const submitRequest = useCallback(async () => {
    if (status !== 'idle') return;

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
          origen: '/v7/asociarse-v8',
          consentimientoAceptado: true,
        });
        const serverCode = res?.codigo || res?.code || res?.id;
        triggerClimaxAndComplete(
          serverCode ? `GK-${String(serverCode).slice(-4).toUpperCase()}` : localCode
        );
      } catch (err) {
        setErrorMsg(err?.message || 'No pudimos enviar la solicitud. Intentá nuevamente.');
        setStatus('idle');
      }
      return;
    }

    const altaPayload = {
      codigo: localCode,
      nombre: formData.nombre.trim(),
      email: formData.email.trim(),
      telefono: telefonoCompleto || 'A confirmar',
      reprocann: reprocannEstado,
      motivoConsulta: formData.consulta.trim(),
      origen: 'Web /v7/asociarse-v8',
    };
    if (admin?.solicitarAltaPortal) {
      admin.solicitarAltaPortal(altaPayload);
    } else {
      queuePendingAlta(altaPayload);
    }
    triggerClimaxAndComplete(localCode);
  }, [admin, formData, status, triggerClimaxAndComplete]);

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

  // Teclado completo (1/2/3, Enter, Esc / Backspace)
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
    <div
      ref={rootRef}
      className={`av78-root ${status === 'revealing' ? 'is-revealing' : ''} ${
        status === 'submitted' ? 'is-submitted' : ''
      }`}
    >
      {/* Barra superior 2px en ámbar */}
      <div className="av78-top-progress" aria-hidden="true">
        <div className="av78-top-progress-fill" style={{ width: `${progressPct}%` }} />
      </div>

      {/* CAPA DE FONDO INTERACTIVA: Lupa de Tricomas */}
      <div className="av78-lab-stage" aria-hidden="true">
        {/* Capa base oscura y suavemente desenfocada */}
        <div
          className="av78-macro-base"
          style={{ backgroundImage: `url(${TRICOMAS_BG_URL})` }}
        />

        {/* Capa revelada nítida enmascarada dinámicamente por el puntero (o expansión climax) */}
        <div
          ref={revealLayerRef}
          className="av78-macro-reveal"
          style={{ backgroundImage: `url(${TRICOMAS_BG_URL})` }}
        />

        {/* Halo orgánico lento para mobile (< 768px) */}
        <div className="av78-mobile-halo" />

        {/* Baño cálido ámbar durante el clímax de envío (0.7s) */}
        <div className="av78-climax-wash" />

        {/* Scrim central discreto para garantizar legibilidad 100% del formulario */}
        <div className="av78-readability-scrim" />

        {/* Anillo óptico ultrafino con micro-marcas de calibración (+) que sigue la lupa */}
        <div ref={lensRingRef} className="av78-lens-ring">
          <svg viewBox="0 0 260 260" fill="none">
            <circle cx="130" cy="130" r="118" stroke="rgba(255,255,255,0.15)" strokeWidth="1" />
            <circle
              cx="130"
              cy="130"
              r="94"
              stroke="rgba(212,163,89,0.18)"
              strokeWidth="1"
              strokeDasharray="2 10"
            />
            {/* Micro-marcas cardinales (+) */}
            <g stroke="rgba(248,249,246,0.34)" strokeWidth="1">
              <line x1="130" y1="6" x2="130" y2="18" />
              <line x1="124" y1="12" x2="136" y2="12" />
              <line x1="130" y1="242" x2="130" y2="254" />
              <line x1="124" y1="248" x2="136" y2="248" />
              <line x1="6" y1="130" x2="18" y2="130" />
              <line x1="12" y1="124" x2="12" y2="136" />
              <line x1="242" y1="130" x2="254" y2="130" />
              <line x1="248" y1="124" x2="248" y2="136" />
            </g>
            {/* Retícula central muy fina */}
            <g stroke="rgba(212,163,89,0.28)" strokeWidth="1">
              <line x1="130" y1="124" x2="130" y2="136" />
              <line x1="124" y1="130" x2="136" y2="130" />
            </g>
          </svg>
        </div>

        <div className="av78-film-grain" />
      </div>

      {/* Header mínimo */}
      <header className="av78-header">
        <Link to="/v7" className="av78-mark-link" aria-label="Volver a Gekko Club Social">
          <span className="av78-mark-badge">
            <GekkoMark size={20} color="#D4A359" />
          </span>
        </Link>

        <AsociarseV7Switcher active="v8" />

        <Link to="/v7" className="av78-close-link">
          <span>Volver</span>
          <span aria-hidden="true">×</span>
        </Link>
      </header>

      {/* Formulario Focus en z-10 (base V4 pulida) */}
      <main className="av78-main">
        <div className="av78-focus-container">
          <AnimatePresence mode="wait">
            {status === 'submitted' ? (
              <motion.section
                key="submitted"
                className="av78-step-block"
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.38, ease: FOCUS_EASE }}
                aria-live="polite"
              >
                <div className="av78-code-pill">
                  <span className="av78-code-dot" aria-hidden="true" />
                  <span>SOLICITUD REGISTRADA · {requestCode}</span>
                </div>

                <h1 className="av78-question">
                  Listo, {formData.nombre.trim().split(' ')[0] || 'recibimos tu solicitud'}.
                </h1>

                <p className="av78-confirm-line">{currentOption.nextOneLiner}</p>

                <div className="av78-confirm-actions">
                  <a
                    href={whatsappSummaryUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="av78-btn-whatsapp"
                  >
                    <WhatsAppGummyIcon size={18} />
                    Abrir WhatsApp con resumen
                  </a>
                  <Link to="/v7" className="av78-link-subtle">
                    Volver al inicio →
                  </Link>
                </div>
              </motion.section>
            ) : step === 1 ? (
              <motion.section
                key="step-1"
                className="av78-step-block"
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.32, ease: FOCUS_EASE }}
              >
                <div className="av78-eyebrow-row">
                  <span className="av78-step-index">01 / 03</span>
                  <span className="av78-step-tag">INSPECCIÓN MACRO · LEY 27.350</span>
                </div>

                <h1 className="av78-question">¿Cuál es tu situación actual con REPROCANN?</h1>

                <div
                  className="av78-choice-list"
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
                        className={`av78-choice-card ${isSelected ? 'is-selected' : ''} ${
                          isFlashing ? 'is-flashing' : ''
                        }`}
                        onClick={() => handleSelectRoute(opt.value)}
                      >
                        <span className="av78-key-cap" aria-hidden="true">
                          {opt.keyHint}
                        </span>
                        <div className="av78-choice-body">
                          <div className="av78-choice-meta">
                            <strong>{opt.title}</strong>
                            <span>{opt.eta}</span>
                          </div>
                          <p>{opt.desc}</p>
                        </div>
                        <span className="av78-choice-arrow" aria-hidden="true">
                          →
                        </span>
                      </button>
                    );
                  })}
                </div>

                <div className="av78-kbd-footnote">
                  Elegí una opción o presioná <kbd>1</kbd> <kbd>2</kbd> <kbd>3</kbd> · Mové el cursor para inspeccionar el macro.
                </div>
              </motion.section>
            ) : step === 2 ? (
              <motion.form
                key="step-2"
                className="av78-step-block"
                onSubmit={handleFormSubmit}
                noValidate
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.32, ease: FOCUS_EASE }}
              >
                <div className="av78-eyebrow-row">
                  <span className="av78-step-index">02 / 03</span>
                  <button
                    type="button"
                    className="av78-route-editable"
                    onClick={() => goToStep(1)}
                    title="Cambiar ruta REPROCANN"
                  >
                    <i aria-hidden="true" />
                    <span>{currentOption.badge}</span>
                    <em>Cambiar</em>
                  </button>
                </div>

                <h1 className="av78-question">¿Cómo te llamás y dónde te escribimos?</h1>

                <div className="av78-minimal-fields">
                  <div className={`av78-underline-field ${fieldErrors.nombre ? 'has-error' : ''}`}>
                    <label htmlFor="av78-nombre">Nombre y apellido</label>
                    <input
                      ref={nombreInputRef}
                      id="av78-nombre"
                      type="text"
                      autoComplete="name"
                      placeholder="Escribí tu nombre completo"
                      value={formData.nombre}
                      onChange={(e) => updateField('nombre', e.target.value)}
                      onKeyDown={handleFieldKeyDown}
                    />
                    <span className="av78-inline-err" role="alert">
                      {fieldErrors.nombre || '\u00A0'}
                    </span>
                  </div>

                  <div className={`av78-underline-field ${fieldErrors.email ? 'has-error' : ''}`}>
                    <label htmlFor="av78-email">Correo electrónico</label>
                    <input
                      id="av78-email"
                      type="email"
                      autoComplete="email"
                      placeholder="nombre@ejemplo.com"
                      value={formData.email}
                      onChange={(e) => updateField('email', e.target.value)}
                      onKeyDown={handleFieldKeyDown}
                    />
                    <span className="av78-inline-err" role="alert">
                      {fieldErrors.email || '\u00A0'}
                    </span>
                  </div>
                </div>

                <p className="av78-privacy-note">
                  Sin DNI ni datos clínicos en esta instancia · Protección de datos Ley 25.326.
                </p>

                <div className="av78-actions-row">
                  <button
                    type="button"
                    className="av78-btn-back"
                    onClick={() => goToStep(1)}
                  >
                    ← Volver
                  </button>

                  <div className="av78-cta-cluster">
                    <span className="av78-enter-hint">
                      Presioná <kbd>Enter ↵</kbd>
                    </span>
                    <button type="submit" className="av78-btn-primary">
                      Continuar →
                    </button>
                  </div>
                </div>
              </motion.form>
            ) : (
              <motion.form
                key="step-3"
                className="av78-step-block"
                onSubmit={handleFormSubmit}
                noValidate
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.32, ease: FOCUS_EASE }}
              >
                <div className="av78-eyebrow-row">
                  <span className="av78-step-index">03 / 03</span>
                  <span className="av78-step-tag">
                    {currentOption.badge} · {formData.nombre.trim().split(' ')[0] || 'Último paso'}
                  </span>
                </div>

                <h1 className="av78-question">¿A qué WhatsApp coordinamos tu admisión?</h1>

                <div className="av78-minimal-fields">
                  <div className="av78-phone-grid">
                    <div
                      className={`av78-underline-field ${
                        fieldErrors.codigoArea ? 'has-error' : ''
                      }`}
                    >
                      <label htmlFor="av78-area">Cód. área</label>
                      <input
                        ref={areaInputRef}
                        id="av78-area"
                        type="tel"
                        inputMode="numeric"
                        placeholder="11"
                        value={formData.codigoArea}
                        onChange={(e) => updateField('codigoArea', e.target.value)}
                        onKeyDown={handleFieldKeyDown}
                      />
                      <span className="av78-inline-err" role="alert">
                        {fieldErrors.codigoArea || '\u00A0'}
                      </span>
                    </div>

                    <div
                      className={`av78-underline-field ${fieldErrors.celular ? 'has-error' : ''}`}
                    >
                      <label htmlFor="av78-cel">Número de WhatsApp</label>
                      <input
                        id="av78-cel"
                        type="tel"
                        inputMode="tel"
                        placeholder="5555-0000"
                        value={formData.celular}
                        onChange={(e) => updateField('celular', e.target.value)}
                        onKeyDown={handleFieldKeyDown}
                      />
                      <span className="av78-inline-err" role="alert">
                        {fieldErrors.celular || '\u00A0'}
                      </span>
                    </div>
                  </div>

                  <div className="av78-comment-wrap">
                    <button
                      type="button"
                      className="av78-comment-toggle"
                      onClick={toggleComment}
                      aria-expanded={showComment}
                    >
                      <span>{showComment ? '− Ocultar consulta' : '+ Agregar una consulta'}</span>
                    </button>

                    <AnimatePresence initial={false}>
                      {showComment && (
                        <motion.div
                          className="av78-comment-collapse"
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.24, ease: FOCUS_EASE }}
                        >
                          <div className="av78-underline-field av78-comment-field">
                            <textarea
                              ref={commentInputRef}
                              id="av78-consulta"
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
                  <p className="av78-submit-error" role="alert">
                    {errorMsg}
                  </p>
                )}

                <div className="av78-actions-row">
                  <button
                    type="button"
                    className="av78-btn-back"
                    onClick={() => goToStep(2)}
                    disabled={status === 'revealing'}
                  >
                    ← Volver
                  </button>

                  <button
                    ref={submitBtnRef}
                    type="submit"
                    className="av78-btn-primary av78-btn-submit"
                    disabled={status === 'revealing'}
                  >
                    {status === 'revealing' ? 'Registrando...' : 'Enviar solicitud de admisión'}
                  </button>
                </div>
              </motion.form>
            )}
          </AnimatePresence>
        </div>
      </main>

      <footer className="av78-footer">
        <span>Gekko Club Social · Asociación Civil sin fines de lucro · CABA</span>
        <div className="av78-footer-right">
          <span className="av78-esc-hint">
            <kbd>Esc</kbd> volver
          </span>
          <LegalNoticeModalTrigger className="av78-legal-link" />
        </div>
      </footer>
    </div>
  );
}
