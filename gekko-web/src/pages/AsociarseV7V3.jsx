import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useSearchParams } from 'react-router-dom';
import { motion } from 'motion/react';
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
import { useParallax25D } from '../components/catalogo-v2/useParallax25D';
import fallbackJarAsset from '../assets/v7/v7_aceite_gotero_alpha.webp';
import './AsociarseV7V3.css';

const CINEMATIC_EASE = [0.22, 1, 0.36, 1];
const JAR_ASSET_URL = `${import.meta.env.BASE_URL}assets/frasco-trazado.png`;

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
      'Seguimos el estado de tu gestión y reservamos tu lugar para vincular apenas apruebe.',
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
  { num: 1, code: '01', label: 'Ruta' },
  { num: 2, code: '02', label: 'Identidad' },
  { num: 3, code: '03', label: 'Contacto' },
];

const STAGE_LIGHTING = {
  1: {
    glowPrimary: 'rgba(34, 78, 58, 0.24)',
    glowSecondary: 'rgba(212, 163, 89, 0.06)',
    sideLightOpacity: 0.14,
    sealGlowOpacity: 0,
    jarFilter: 'blur(6px) brightness(0.68) saturate(0.76)',
    jarOpacity: 0.55,
    jarScale: 0.94,
    reticleOpacity: 0.55,
    eyebrow: 'ENFOQUE 01 / 03 · PENUMBRA',
  },
  2: {
    glowPrimary: 'rgba(42, 92, 68, 0.3)',
    glowSecondary: 'rgba(212, 163, 89, 0.18)',
    sideLightOpacity: 0.52,
    sealGlowOpacity: 0.72,
    jarFilter: 'blur(2px) brightness(0.92) saturate(0.95)',
    jarOpacity: 0.84,
    jarScale: 0.975,
    reticleOpacity: 0.82,
    eyebrow: 'ENFOQUE 02 / 03 · PRECINTO ACTIVO',
  },
  3: {
    glowPrimary: 'rgba(212, 163, 89, 0.34)',
    glowSecondary: 'rgba(40, 96, 68, 0.24)',
    sideLightOpacity: 0.85,
    sealGlowOpacity: 1,
    jarFilter: 'blur(0px) brightness(1.06) saturate(1.05)',
    jarOpacity: 1,
    jarScale: 1,
    reticleOpacity: 1,
    eyebrow: 'ENFOQUE 03 / 03 · LISTO PARA ENVIAR',
  },
  submitted: {
    glowPrimary: 'rgba(212, 163, 89, 0.44)',
    glowSecondary: 'rgba(94, 211, 149, 0.22)',
    sideLightOpacity: 0.95,
    sealGlowOpacity: 1,
    jarFilter: 'blur(0px) brightness(1.1) saturate(1.08)',
    jarOpacity: 1,
    jarScale: 1.02,
    reticleOpacity: 1,
    eyebrow: 'TRAZABILIDAD · SOLICITUD REGISTRADA',
  },
};

export default function AsociarseV7V3() {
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
  const [errorMsg, setErrorMsg] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const [status, setStatus] = useState('idle');
  const [selectedFlash, setSelectedFlash] = useState('');
  const [jarSrc, setJarSrc] = useState(JAR_ASSET_URL);

  const autoAdvanceRef = useRef(null);
  const nombreInputRef = useRef(null);
  const areaInputRef = useRef(null);

  // Tilt 2.5D muy sutil (±4°), habilitado solo en Paso 3 / Confirmación
  const parallax = useParallax25D({ maxTilt: 4 });
  const tiltEnabled = status === 'submitted' || step === 3;

  useEffect(() => {
    document.title = 'Admisión 2.5D · Gekko Club Social';
    return () => {
      if (autoAdvanceRef.current) window.clearTimeout(autoAdvanceRef.current);
    };
  }, []);

  const currentOption =
    REPROCANN_OPTIONS.find((opt) => opt.value === formData.reprocann) || REPROCANN_OPTIONS[0];

  const identityDone = formData.nombre.trim().length >= 2 && formData.email.includes('@');
  const contactDone = Boolean(formData.codigoArea.trim() && formData.celular.trim());

  const stageKey = status === 'submitted' ? 'submitted' : step;
  const stageVisual = STAGE_LIGHTING[stageKey];
  const progressPct = status === 'submitted' ? 100 : step === 1 ? 33 : step === 2 ? 66 : 100;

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

  const goToStep = (targetStep) => {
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
    }, 120);
  };

  // Paso 1: selección con feedback ámbar y auto-avance a los 250ms
  const handleSelectRoute = (value) => {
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
  };

  const handleNext = () => {
    if (step === 1) {
      goToStep(2);
      return;
    }
    if (step === 2) {
      const errs = {};
      if (!formData.nombre.trim() || formData.nombre.trim().length < 2) {
        errs.nombre = 'Ingresá tu nombre y apellido.';
      }
      if (!formData.email.trim() || !formData.email.includes('@')) {
        errs.email = 'Ingresá un correo electrónico válido.';
      }
      if (Object.keys(errs).length > 0) {
        setFieldErrors(errs);
        setErrorMsg('Completá los campos resaltados para seguir.');
        return;
      }
      goToStep(3);
    }
  };

  const handleInputKeyDown = (e) => {
    if (e.key === 'Enter' && e.target.tagName !== 'TEXTAREA') {
      e.preventDefault();
      if (step < 3) {
        handleNext();
      } else {
        handleSubmit(e);
      }
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (step < 3) {
      handleNext();
      return;
    }

    const errs = {};
    if (!formData.codigoArea.trim()) errs.codigoArea = 'Requerido';
    if (!formData.celular.trim()) errs.celular = 'Requerido';
    if (Object.keys(errs).length > 0) {
      setFieldErrors(errs);
      setErrorMsg('Cargá tu código de área y WhatsApp para enviar.');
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
          origen: '/v7/asociarse-v3',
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
        origen: 'Web /v7/asociarse-v3',
      };
      if (admin?.solicitarAltaPortal) {
        admin.solicitarAltaPortal(altaPayload);
      } else {
        queuePendingAlta(altaPayload);
      }
      setStatus('submitted');
    }, 300);
  };

  const whatsappSummaryUrl = `${WHATSAPP_URL}?text=${encodeURIComponent(
    `Hola Gekko Club Social, acabo de enviar mi solicitud de admisión (${currentOption.badge}). Nombre: ${formData.nombre.trim() || 'A confirmar'}.`
  )}`;

  const handleStagePointerMove = (e) => {
    if (!tiltEnabled) return;
    parallax.handlePointerMove(e);
  };

  const handleStagePointerLeave = () => {
    parallax.handlePointerLeave();
  };

  return (
    <div className="av73-root">
      <div className="av73-top-progress" aria-hidden="true">
        <div className="av73-top-progress-fill" style={{ width: `${progressPct}%` }} />
      </div>

      <header className="av73-header">
        <div className="av73-header-inner">
          <Link to="/v7" className="av73-brand" aria-label="Volver a Gekko Club Social">
            <span className="av73-brand-badge">
              <GekkoMark size={19} color="#D4A359" />
            </span>
            <span className="av73-brand-copy">
              <strong>GEKKO CLUB SOCIAL</strong>
              <span>Admisión institucional · Ley 27.350 · CABA</span>
            </span>
          </Link>

          <AsociarseV7Switcher active="v3" />

          <Link to="/v7" className="av73-back-link">
            ← Volver al inicio
          </Link>
        </div>
      </header>

      <main className="av73-main">
        <div className="av73-shell">
          <div className="av73-layout">
            {/* COLUMNA IZQUIERDA: Escenario 2.5D con Revelado Progresivo */}
            <section
              className={`av73-stage ${tiltEnabled ? 'is-interactive' : ''} ${
                status === 'submitted' ? 'is-submitted' : ''
              }`}
              onPointerMove={handleStagePointerMove}
              onPointerLeave={handleStagePointerLeave}
              aria-label="Objeto trazado con revelado progresivo"
            >
              {/* Z-0: Atmósfera oscura + DynamicGlowLayer reactivo al paso */}
              <div className="av73-stage-bg" aria-hidden="true">
                <div className="av73-lab-grid" />
                <motion.div
                  className="av73-rim-glow"
                  style={tiltEnabled ? { x: parallax.glowX, y: parallax.glowY } : undefined}
                  animate={{
                    background: `radial-gradient(circle at 50% 48%, ${stageVisual.glowPrimary} 0%, ${stageVisual.glowSecondary} 44%, transparent 72%)`,
                  }}
                  transition={{ duration: 0.6, ease: CINEMATIC_EASE }}
                />
                {/* Iluminación lateral progresiva (se enciende en Paso 2 y 3) */}
                <motion.div
                  className="av73-side-light"
                  animate={{ opacity: stageVisual.sideLightOpacity }}
                  transition={{ duration: 0.6, ease: CINEMATIC_EASE }}
                />
                <div className="av73-film-grain" />
              </div>

              {/* Eyebrow superior sutil del escenario */}
              <div className="av73-stage-top">
                <span className="av73-stage-eyebrow">{stageVisual.eyebrow}</span>
                <span className="av73-stage-route-pill">{currentOption.badge}</span>
              </div>

              {/* Z-1 + Z-2: Retícula circular de laboratorio + Frasco trazado 2.5D */}
              <div className="av73-object-frame">
                {/* Retícula concéntrica ultrafina */}
                <motion.div
                  className="av73-reticle-rig"
                  style={tiltEnabled ? { x: parallax.reticleX, y: parallax.reticleY } : undefined}
                  animate={{ opacity: stageVisual.reticleOpacity }}
                  transition={{ duration: 0.6, ease: CINEMATIC_EASE }}
                  aria-hidden="true"
                >
                  <svg className="av73-reticle-svg" viewBox="0 0 520 520" fill="none">
                    <circle cx="260" cy="260" r="236" stroke="#F8F9F6" strokeOpacity="0.06" strokeWidth="1" />
                    <g className="av73-reticle-spin">
                      <circle
                        cx="260"
                        cy="260"
                        r="184"
                        stroke="#D4A359"
                        strokeOpacity={step >= 2 || status === 'submitted' ? '0.24' : '0.08'}
                        strokeWidth="1"
                        strokeDasharray="3 12"
                      />
                    </g>
                    <circle cx="260" cy="260" r="126" stroke="#F8F9F6" strokeOpacity="0.055" strokeWidth="1" />
                    {/* Cruces de calibración (+) */}
                    <g stroke="#F8F9F6" strokeOpacity="0.1" strokeWidth="1">
                      <line x1="260" y1="34" x2="260" y2="48" />
                      <line x1="253" y1="41" x2="267" y2="41" />
                      <line x1="260" y1="472" x2="260" y2="486" />
                      <line x1="253" y1="479" x2="267" y2="479" />
                      <line x1="34" y1="260" x2="48" y2="260" />
                      <line x1="41" y1="253" x2="41" y2="267" />
                      <line x1="472" y1="260" x2="486" y2="260" />
                      <line x1="479" y1="253" x2="479" y2="267" />
                    </g>
                  </svg>
                </motion.div>

                {/* Pulso luminoso al confirmar la solicitud */}
                {status === 'submitted' && (
                  <span className="av73-success-pulse" aria-hidden="true" />
                )}

                {/* Contenedor 2.5D del frasco (tilt ±4° activo en Paso 3 / Enviado) */}
                <motion.div
                  className="av73-jar-rig"
                  style={
                    tiltEnabled
                      ? {
                          rotateX: parallax.heroRotateX,
                          rotateY: parallax.heroRotateY,
                          x: parallax.heroX,
                          y: parallax.heroY,
                        }
                      : undefined
                  }
                  animate={{
                    scale: stageVisual.jarScale,
                    opacity: stageVisual.jarOpacity,
                    filter: stageVisual.jarFilter,
                  }}
                  transition={{ duration: 0.6, ease: CINEMATIC_EASE }}
                >
                  <div className="av73-jar-float">
                    <img
                      src={jarSrc}
                      alt="Frasco institucional trazado de Gekko Club Social"
                      className="av73-jar-img"
                      draggable={false}
                      onError={() => {
                        if (jarSrc !== fallbackJarAsset) setJarSrc(fallbackJarAsset);
                      }}
                    />

                    {/* Glow del precinto dorado (se enciende desde el Paso 2) */}
                    <motion.div
                      className="av73-seal-glow"
                      animate={{ opacity: stageVisual.sealGlowOpacity }}
                      transition={{ duration: 0.6, ease: CINEMATIC_EASE }}
                      aria-hidden="true"
                    />
                  </div>
                </motion.div>

                {/* Sombra proyectada debajo del frasco */}
                <motion.div
                  className="av73-jar-shadow"
                  style={tiltEnabled ? { x: parallax.shadowX } : undefined}
                  animate={{
                    opacity: step === 1 ? 0.35 : step === 2 ? 0.6 : 0.85,
                    scale: step === 1 ? 0.86 : 1,
                  }}
                  transition={{ duration: 0.6, ease: CINEMATIC_EASE }}
                  aria-hidden="true"
                />
              </div>

              {/* 3 micro-indicadores discretos debajo del frasco */}
              <div className="av73-micro-track" aria-label="Avance de trazabilidad de admisión">
                <div className={`av73-micro-item ${step > 1 || status === 'submitted' ? 'is-done' : 'is-active'}`}>
                  <i aria-hidden="true" />
                  <span>01 Ruta</span>
                </div>
                <span className="av73-micro-sep" aria-hidden="true" />
                <div
                  className={`av73-micro-item ${
                    identityDone || step > 2 || status === 'submitted'
                      ? 'is-done'
                      : step === 2
                        ? 'is-active'
                        : ''
                  }`}
                >
                  <i aria-hidden="true" />
                  <span>02 Identidad</span>
                </div>
                <span className="av73-micro-sep" aria-hidden="true" />
                <div
                  className={`av73-micro-item ${
                    contactDone || status === 'submitted'
                      ? 'is-done'
                      : step === 3
                        ? 'is-active'
                        : ''
                  }`}
                >
                  <i aria-hidden="true" />
                  <span>03 Contacto</span>
                </div>
              </div>
            </section>

            {/* COLUMNA DERECHA: Ficha "Player" de Admisión (vidrio oscuro + CSS Grid Stack sin saltos) */}
            <section className="av73-player" aria-label="Ficha interactiva de admisión">
              {/* Cabecera fija del Player */}
              <div className="av73-player-head">
                <div className="av73-player-eyebrow-row">
                  <span className="av73-player-eyebrow">ASOCIACIÓN CIVIL · LEY 27.350</span>
                  <span className="av73-player-eta">{currentOption.eta}</span>
                </div>
                <h1 className="av73-player-title">Solicitud de admisión</h1>

                {/* Stepper conectado compacto */}
                <ol className="av73-stepper" aria-label="Progreso de solicitud">
                  {WIZARD_STEPS.map((s, idx) => {
                    const isDone = status === 'submitted' || step > s.num;
                    const isActive = status !== 'submitted' && step === s.num;
                    const canJump = status !== 'submitted' && s.num < step;
                    return (
                      <li
                        key={s.num}
                        className={`av73-step-node ${isActive ? 'is-active' : ''} ${
                          isDone ? 'is-done' : ''
                        }`}
                      >
                        {idx > 0 && (
                          <span
                            className={`av73-step-line ${isDone || isActive ? 'is-filled' : ''}`}
                            aria-hidden="true"
                          />
                        )}
                        <button
                          type="button"
                          className="av73-step-btn"
                          disabled={!canJump}
                          onClick={() => canJump && goToStep(s.num)}
                          aria-current={isActive ? 'step' : undefined}
                        >
                          <span className="av73-step-num">{isDone ? '✓' : s.code}</span>
                          <span className="av73-step-label">{s.label}</span>
                        </button>
                      </li>
                    );
                  })}
                </ol>
              </div>

              {/* Cuerpo fijo con CSS Grid Stack (3 pasos + pantalla de éxito en la misma celda) */}
              <form className="av73-form" onSubmit={handleSubmit} noValidate>
                <div className="av73-grid-stack">
                  {/* PASO 1: Estado REPROCANN (auto-avance en 250ms) */}
                  <div
                    className={`av73-stack-pane ${
                      status !== 'submitted' && step === 1 ? 'is-visible' : 'is-hidden'
                    }`}
                    aria-hidden={status === 'submitted' || step !== 1}
                  >
                    <div className="av73-pane-head">
                      <h2>¿Cuál es tu situación actual con REPROCANN?</h2>
                      <p>Tocá tu opción para enfocar el trámite y avanzar automáticamente.</p>
                    </div>

                    <div
                      className="av73-route-list"
                      role="radiogroup"
                      aria-label="Estado REPROCANN"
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
                            tabIndex={status !== 'submitted' && step === 1 ? 0 : -1}
                            className={`av73-route-row ${isSelected ? 'is-selected' : ''} ${
                              isFlashing ? 'is-flashing' : ''
                            }`}
                            onClick={() => handleSelectRoute(opt.value)}
                          >
                            <div className="av73-route-row-top">
                              <span className="av73-route-badge">{opt.badge}</span>
                              <span className="av73-route-eta">{opt.eta}</span>
                            </div>
                            <strong className="av73-route-title">{opt.title}</strong>
                            <p className="av73-route-desc">{opt.desc}</p>
                            <span className="av73-route-arrow" aria-hidden="true">
                              →
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* PASO 2: Tus datos */}
                  <div
                    className={`av73-stack-pane ${
                      status !== 'submitted' && step === 2 ? 'is-visible' : 'is-hidden'
                    }`}
                    aria-hidden={status === 'submitted' || step !== 2}
                  >
                    <div className="av73-pane-head">
                      <div className="av73-prefill-bar">
                        <span className="av73-prefill-pill">
                          <i aria-hidden="true" />
                          {currentOption.badge} · {currentOption.short}
                        </span>
                        <button
                          type="button"
                          className="av73-prefill-change"
                          tabIndex={status !== 'submitted' && step === 2 ? 0 : -1}
                          onClick={() => goToStep(1)}
                        >
                          Cambiar ruta
                        </button>
                      </div>
                      <h2>Tus datos de contacto</h2>
                      <p>Usamos estos datos solo para coordinar tu admisión (sin DNI ni datos clínicos).</p>
                    </div>

                    <div className="av73-fields">
                      <div className={`av73-field ${fieldErrors.nombre ? 'has-error' : ''}`}>
                        <label htmlFor="av73-nombre">Nombre y apellido *</label>
                        <input
                          ref={nombreInputRef}
                          id="av73-nombre"
                          type="text"
                          autoComplete="name"
                          placeholder="Ej. María Gómez"
                          tabIndex={status !== 'submitted' && step === 2 ? 0 : -1}
                          value={formData.nombre}
                          onChange={(e) => updateField('nombre', e.target.value)}
                          onKeyDown={handleInputKeyDown}
                        />
                        <span className="av73-field-err" role="alert">
                          {fieldErrors.nombre || '\u00A0'}
                        </span>
                      </div>

                      <div className={`av73-field ${fieldErrors.email ? 'has-error' : ''}`}>
                        <label htmlFor="av73-email">Correo electrónico *</label>
                        <input
                          id="av73-email"
                          type="email"
                          autoComplete="email"
                          placeholder="nombre@ejemplo.com"
                          tabIndex={status !== 'submitted' && step === 2 ? 0 : -1}
                          value={formData.email}
                          onChange={(e) => updateField('email', e.target.value)}
                          onKeyDown={handleInputKeyDown}
                        />
                        <span className="av73-field-err" role="alert">
                          {fieldErrors.email || '\u00A0'}
                        </span>
                      </div>
                    </div>

                    <p className="av73-enter-hint">
                      Presioná <kbd>Enter ↵</kbd> para pasar a contacto.
                    </p>
                  </div>

                  {/* PASO 3: Contacto y envío */}
                  <div
                    className={`av73-stack-pane ${
                      status !== 'submitted' && step === 3 ? 'is-visible' : 'is-hidden'
                    }`}
                    aria-hidden={status === 'submitted' || step !== 3}
                  >
                    <div className="av73-pane-head">
                      <h2>WhatsApp y envío final</h2>
                      <p>{currentOption.nextText}</p>
                    </div>

                    <div className="av73-fields">
                      <div className="av73-phone-row">
                        <div className={`av73-field ${fieldErrors.codigoArea ? 'has-error' : ''}`}>
                          <label htmlFor="av73-area">Cód. área *</label>
                          <input
                            ref={areaInputRef}
                            id="av73-area"
                            type="tel"
                            inputMode="numeric"
                            placeholder="11"
                            tabIndex={status !== 'submitted' && step === 3 ? 0 : -1}
                            value={formData.codigoArea}
                            onChange={(e) => updateField('codigoArea', e.target.value)}
                            onKeyDown={handleInputKeyDown}
                          />
                          <span className="av73-field-err" role="alert">
                            {fieldErrors.codigoArea || '\u00A0'}
                          </span>
                        </div>

                        <div className={`av73-field ${fieldErrors.celular ? 'has-error' : ''}`}>
                          <label htmlFor="av73-cel">Celular / WhatsApp *</label>
                          <input
                            id="av73-cel"
                            type="tel"
                            inputMode="tel"
                            placeholder="5555-0000"
                            tabIndex={status !== 'submitted' && step === 3 ? 0 : -1}
                            value={formData.celular}
                            onChange={(e) => updateField('celular', e.target.value)}
                            onKeyDown={handleInputKeyDown}
                          />
                          <span className="av73-field-err" role="alert">
                            {fieldErrors.celular || '\u00A0'}
                          </span>
                        </div>
                      </div>

                      <div className="av73-field">
                        <label htmlFor="av73-consulta">Consulta o aclaración (opcional)</label>
                        <textarea
                          id="av73-consulta"
                          rows={2}
                          placeholder="Horarios de contacto o dudas sobre vinculación..."
                          tabIndex={status !== 'submitted' && step === 3 ? 0 : -1}
                          value={formData.consulta}
                          onChange={(e) => updateField('consulta', e.target.value)}
                        />
                      </div>
                    </div>
                  </div>

                  {/* PANTALLA DE ÉXITO (misma celda del Grid Stack = 0 saltos) */}
                  <div
                    className={`av73-stack-pane av73-success-pane ${
                      status === 'submitted' ? 'is-visible' : 'is-hidden'
                    }`}
                    aria-hidden={status !== 'submitted'}
                  >
                    <div className="av73-success-badge">
                      <span className="av73-success-check" aria-hidden="true">
                        ✓
                      </span>
                      <span>SOLICITUD REGISTRADA</span>
                    </div>

                    <h2 className="av73-success-title">
                      Recibimos tu solicitud, {formData.nombre.trim().split(' ')[0] || 'gracias'}
                    </h2>

                    <p className="av73-success-copy">{currentOption.nextText}</p>

                    <div className="av73-success-meta">
                      <div>
                        <span>Ruta asignada</span>
                        <strong>{currentOption.badge}</strong>
                      </div>
                      <div>
                        <span>Canal WhatsApp</span>
                        <strong>
                          {formData.codigoArea.trim()} {formData.celular.trim()}
                        </strong>
                      </div>
                    </div>

                    <div className="av73-success-actions">
                      <a
                        href={whatsappSummaryUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="av73-btn-whatsapp"
                        tabIndex={status === 'submitted' ? 0 : -1}
                      >
                        <WhatsAppGummyIcon size={17} />
                        Escribir por WhatsApp
                      </a>
                      <Link
                        to="/v7"
                        className="av73-btn-ghost"
                        tabIndex={status === 'submitted' ? 0 : -1}
                      >
                        Volver al inicio
                      </Link>
                    </div>
                  </div>
                </div>

                {/* Aviso flotante de validación (sin empujar el flujo) */}
                {errorMsg && status !== 'submitted' && (
                  <div className="av73-float-error" role="alert">
                    <span>{errorMsg}</span>
                    <button
                      type="button"
                      className="av73-float-error-close"
                      aria-label="Cerrar aviso"
                      onClick={() => setErrorMsg('')}
                    >
                      ×
                    </button>
                  </div>
                )}

                {/* Footer fijo anclado abajo (oculto en éxito, en Paso 1 solo nota sutil sin saltar alto) */}
                <div className="av73-footer-bar">
                  {status === 'submitted' ? (
                    <span className="av73-footer-legal">
                      Ley 25.326 · Datos protegidos para gestión institucional exclusiva.
                    </span>
                  ) : step === 1 ? (
                    <span className="av73-footer-legal">
                      Elegí una opción arriba para continuar automáticamente · Ley 25.326
                    </span>
                  ) : (
                    <>
                      <button
                        type="button"
                        className="av73-btn-back"
                        onClick={() => goToStep(step - 1)}
                      >
                        ← Volver
                      </button>

                      {step === 2 ? (
                        <button type="button" className="av73-btn-primary" onClick={handleNext}>
                          Continuar →
                        </button>
                      ) : (
                        <button
                          type="submit"
                          className="av73-btn-primary"
                          disabled={status === 'submitting'}
                        >
                          {status === 'submitting' ? 'Enviando...' : 'Enviar solicitud'}
                        </button>
                      )}
                    </>
                  )}
                </div>
              </form>
            </section>
          </div>
        </div>
      </main>

      <footer className="av73-page-footer">
        <div className="av73-page-footer-inner">
          <span>Gekko Club Social · Asociación Civil sin fines de lucro · CABA · Ley 27.350</span>
          <div className="av73-page-footer-links">
            <LegalNoticeModalTrigger className="av73-legal-trigger" />
            <a href={WHATSAPP_URL} target="_blank" rel="noopener noreferrer">
              <WhatsAppGummyIcon size={14} /> WhatsApp
            </a>
            <a href={INSTAGRAM_URL} target="_blank" rel="noopener noreferrer">
              <InstagramGummyIcon size={14} /> {INSTAGRAM_HANDLE}
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
