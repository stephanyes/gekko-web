import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useLocation, useSearchParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import { publicApi } from '../api/endpoints';
import { queuePendingAlta, useAdminOptional } from '../data/adminContext';
import { IS_API_ENABLED, WHATSAPP_URL } from '../utils/siteConfig';
import { WhatsAppGummyIcon } from '../components/GekkoIcons';
import { LegalNoticeModalTrigger } from '../components/LegalNoticeAccordion';
import AsociarseV7Switcher from '../components/AsociarseV7Switcher';
import './AsociarseV7Terpenos.css';

const BOTANICAL_EASE = [0.22, 1, 0.36, 1];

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

function TerpeneEmblem({ type }) {
  if (type === 'calma') {
    return (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path
          d="M15.8 4.4a7.8 7.8 0 1 0 3.8 14.3 6.2 6.2 0 0 1-7.4-9.8 6.2 6.2 0 0 1 3.6-4.5Z"
          stroke="currentColor"
          strokeWidth="1.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="17.5" cy="7.5" r="1.1" fill="currentColor" opacity="0.7" />
      </svg>
    );
  }
  if (type === 'claridad') {
    return (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <circle cx="12" cy="12" r="4.2" stroke="currentColor" strokeWidth="1.4" />
        <path
          d="M12 2.8v2.4M12 18.8v2.4M2.8 12h2.4M18.8 12h2.4M5.6 5.6l1.7 1.7M16.7 16.7l1.7 1.7M18.4 5.6l-1.7 1.7M7.3 16.7l-1.7 1.7"
          stroke="currentColor"
          strokeWidth="1.35"
          strokeLinecap="round"
        />
      </svg>
    );
  }
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M12 3.2c-3 4.2-6 7.5-6 11a6 6 0 1 0 12 0c0-3.5-3-6.8-6-11Z"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
      <path
        d="M9.5 14.8a2.6 2.6 0 0 0 2.6 2.3"
        stroke="currentColor"
        strokeWidth="1.35"
        strokeLinecap="round"
      />
    </svg>
  );
}

const TERPENE_PROFILES = [
  {
    id: 'calma',
    keyHint: '1',
    title: 'Calma y descanso nocturno',
    terpenes: 'Perfil Mirceno / Cariofileno',
    tagline: 'Acompañamiento de cierre de jornada, descanso profundo y distensión física.',
    reading:
      'Tu búsqueda suele dialogar con lotes de cosecha tardía como Cuban Affair o aceites de espectro completo. Lo repasamos en tu charla inicial.',
    references: ['Cuban Affair', 'Aceite CBD'],
    notes: [
      { label: 'Mirceno', pct: 86 },
      { label: 'β-Cariofileno', pct: 72 },
    ],
    accent: '#C4B5E3',
    bgGlowPrimary: 'rgba(84, 68, 126, 0.28)',
    bgGlowSecondary: 'rgba(22, 54, 42, 0.56)',
    baseBg: 'linear-gradient(160deg, #0b1815 0%, #111521 54%, #08120f 100%)',
  },
  {
    id: 'claridad',
    keyHint: '2',
    title: 'Claridad y foco de día',
    terpenes: 'Perfil Terpinoleno / Limoneno',
    tagline: 'Acompañamiento diurno de perfil cítrico-botánico, liviano y sin pesadez.',
    reading:
      'Suele orientarse hacia genéticas de perfil aromático fresco como Frutilato o King Juice, elegidas para acompañar la rutina diurna. Lo evaluamos en tu admisión.',
    references: ['Frutilato', 'King Juice'],
    notes: [
      { label: 'Limoneno', pct: 88 },
      { label: 'Terpinoleno', pct: 76 },
    ],
    accent: '#E6C27A',
    bgGlowPrimary: 'rgba(212, 163, 89, 0.26)',
    bgGlowSecondary: 'rgba(24, 72, 52, 0.54)',
    baseBg: 'linear-gradient(160deg, #0a1f17 0%, #11291e 52%, #081410 100%)',
  },
  {
    id: 'equilibrio',
    keyHint: '3',
    title: 'Equilibrio corporal cotidiano',
    terpenes: 'Perfil CBD / Extractos trazados',
    tagline: 'Dosificación sublingual precisa, sin combustión y con seguimiento clínico.',
    reading:
      'Suele acompañarse con extractos trazados de dosificación gota a gota como Aceite CBD Full-Spectrum o Balanceado 1:1. Lo definimos junto a tu charla inicial.',
    references: ['Aceite CBD Full-Spectrum', 'Aceite Balanceado 1:1'],
    notes: [
      { label: 'CBD Trazado', pct: 90 },
      { label: 'Espectro Completo', pct: 78 },
    ],
    accent: '#A9C8B6',
    bgGlowPrimary: 'rgba(130, 168, 148, 0.22)',
    bgGlowSecondary: 'rgba(212, 163, 89, 0.18)',
    baseBg: 'linear-gradient(160deg, #0e1e19 0%, #162822 54%, #0a1411 100%)',
  },
];

const REPROCANN_OPTIONS = [
  {
    value: 'aprobado',
    short: 'Ya tengo',
    badge: 'Ruta Directa',
    eta: '24–48 hs hábiles',
    title: 'Ya tengo REPROCANN aprobado',
    desc: 'Credencial vigente en Mi Argentina lista para coordinar vinculación.',
    apiLabel: 'Aprobado',
    nextOneLiner: 'Te contactamos en 24–48 hs hábiles para coordinar tu charla inicial y vinculación.',
  },
  {
    value: 'en_curso',
    short: 'En trámite',
    badge: 'Acompañamiento',
    eta: 'Reserva inmediata',
    title: 'Mi trámite está en curso',
    desc: 'Ya iniciaste tu gestión o renovación y querés reservar tu admisión.',
    apiLabel: 'Trámite en curso',
    nextOneLiner: 'Seguimos tu gestión y reservamos tu lugar para vincular apenas apruebe.',
  },
  {
    value: 'sin_tramite',
    short: 'Desde cero',
    badge: 'Desde cero',
    eta: 'Orientación asistida',
    title: 'Todavía no inicié REPROCANN',
    desc: 'Orientación médica y legal paso a paso bajo Ley 27.350.',
    apiLabel: 'Sin trámite',
    nextOneLiner: 'Te enviamos la guía inicial y orientación con profesionales habilitados bajo Ley 27.350.',
  },
];

function generateAdmissionCode() {
  const num = Math.floor(1000 + Math.random() * 9000);
  return `GK-${num}`;
}

export default function AsociarseV7Terpenos() {
  const admin = useAdminOptional();
  const location = useLocation();
  const [searchParams, setSearchParams] = useSearchParams();

  const rawEstado = location.state?.preselectedRoute || searchParams.get('estado');
  const hasPreselectedRoute = ['aprobado', 'en_curso', 'sin_tramite'].includes(rawEstado);

  // step: 0 (Micro-paso Perfil Terpénico) | 1 (Estado REPROCANN) | 2 (Contacto rápido)
  const [step, setStep] = useState(0);
  const [hoveredProfileId, setHoveredProfileId] = useState(null);
  const [selectedProfileId, setSelectedProfileId] = useState('calma');
  const [flashingProfileId, setFlashingProfileId] = useState('');
  const [flashingRoute, setFlashingRoute] = useState('');

  const [formData, setFormData] = useState({
    reprocann: hasPreselectedRoute ? rawEstado : 'aprobado',
    nombre: '',
    email: '',
    whatsapp: '',
  });
  const [fieldErrors, setFieldErrors] = useState({});
  const [errorMsg, setErrorMsg] = useState('');
  const [status, setStatus] = useState('idle');
  const [requestCode, setRequestCode] = useState('');

  const timerRef = useRef(null);
  const nombreRef = useRef(null);

  useEffect(() => {
    document.title = 'Admisión Botánica · Gekko Club Social';
    return () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
    };
  }, []);

  const activeMoodId = step === 0 && hoveredProfileId ? hoveredProfileId : selectedProfileId;
  const activeMood =
    TERPENE_PROFILES.find((p) => p.id === activeMoodId) || TERPENE_PROFILES[0];
  const chosenProfile =
    TERPENE_PROFILES.find((p) => p.id === selectedProfileId) || TERPENE_PROFILES[0];
  const currentRoute =
    REPROCANN_OPTIONS.find((r) => r.value === formData.reprocann) || REPROCANN_OPTIONS[0];

  const progressPct =
    status === 'submitted' ? 100 : step === 0 ? 25 : step === 1 ? 62 : 100;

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

  const goToStep = useCallback((nextStep) => {
    if (timerRef.current) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    setErrorMsg('');
    setFieldErrors({});
    setStep(nextStep);
    if (nextStep === 2) {
      window.setTimeout(() => nombreRef.current?.focus({ preventScroll: true }), 180);
    }
  }, []);

  // Micro-paso 0: elegir perfil terpénico -> auto-avance en 300ms (saltea Paso 1 si ya trae ruta REPROCANN)
  const handleSelectProfile = useCallback(
    (profileId) => {
      setSelectedProfileId(profileId);
      setHoveredProfileId(null);
      setFlashingProfileId(profileId);

      if (timerRef.current) window.clearTimeout(timerRef.current);
      timerRef.current = window.setTimeout(() => {
        setFlashingProfileId('');
        goToStep(hasPreselectedRoute ? 2 : 1);
      }, 300);
    },
    [goToStep, hasPreselectedRoute]
  );

  // Paso 1: elegir ruta REPROCANN -> auto-avance en 240ms
  const handleSelectRoute = useCallback(
    (value) => {
      setFormData((prev) => ({ ...prev, reprocann: value }));
      setFlashingRoute(value);
      setErrorMsg('');

      const nextParams = new URLSearchParams(searchParams);
      nextParams.set('estado', value);
      setSearchParams(nextParams, { replace: true });

      if (timerRef.current) window.clearTimeout(timerRef.current);
      timerRef.current = window.setTimeout(() => {
        setFlashingRoute('');
        goToStep(2);
      }, 240);
    },
    [goToStep, searchParams, setSearchParams]
  );

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (status !== 'idle') return;

    const errs = {};
    if (!formData.nombre.trim() || formData.nombre.trim().length < 2) {
      errs.nombre = 'Ingresá tu nombre y apellido.';
    }
    if (!formData.email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email.trim())) {
      errs.email = 'Ingresá un correo electrónico válido.';
    }
    if (formData.whatsapp.replace(/\D/g, '').length < 7) {
      errs.whatsapp = 'Ingresá un WhatsApp válido con cód. de área.';
    }

    if (Object.keys(errs).length > 0) {
      setFieldErrors(errs);
      setErrorMsg('Completá los campos señalados para enviar tu perfil.');
      return;
    }

    setErrorMsg('');
    setFieldErrors({});
    setStatus('submitting');

    const localCode = generateAdmissionCode();
    const motivoPerfil = `${chosenProfile.title} (${chosenProfile.terpenes})`;

    if (IS_API_ENABLED) {
      try {
        const res = await publicApi.createSolicitudAlta({
          nombre: formData.nombre.trim(),
          email: formData.email.trim(),
          telefono: formData.whatsapp.trim(),
          tieneReprocann: formData.reprocann === 'aprobado',
          reprocannEstado: currentRoute.apiLabel,
          motivoConsulta: motivoPerfil,
          planSugeridoId: 'equilibrio-30',
          origen: '/v7/asociarse-v7',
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
        telefono: formData.whatsapp.trim(),
        reprocann: currentRoute.apiLabel,
        motivoConsulta: motivoPerfil,
        origen: 'Web /v7/asociarse-v7',
      };
      if (admin?.solicitarAltaPortal) {
        admin.solicitarAltaPortal(altaPayload);
      } else {
        queuePendingAlta(altaPayload);
      }
      setRequestCode(localCode);
      setStatus('submitted');
    }, 280);
  };

  // Atajos de teclado discretos en Micro-paso 0 (1/2/3) y Esc para volver
  useEffect(() => {
    const onKeyDown = (e) => {
      if (status !== 'idle') return;
      const tag = e.target?.tagName?.toLowerCase();
      const editing = tag === 'input' || tag === 'textarea';

      if (step === 0 && !editing) {
        if (e.key === '1') handleSelectProfile('calma');
        if (e.key === '2') handleSelectProfile('claridad');
        if (e.key === '3') handleSelectProfile('equilibrio');
      }
      if (e.key === 'Escape' && step > 0) {
        goToStep(step - 1);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [goToStep, handleSelectProfile, status, step]);

  const whatsappSummaryUrl = `${WHATSAPP_URL}?text=${encodeURIComponent(
    `Hola Gekko Club Social, envié mi solicitud (${requestCode || 'GK'}). Perfil botánico: ${chosenProfile.title} (${chosenProfile.terpenes}). REPROCANN: ${currentRoute.badge}. Nombre: ${formData.nombre.trim() || 'A confirmar'}.`
  )}`;

  return (
    <div
      className="av77-root"
      style={{
        '--mood-accent': activeMood.accent,
        background: activeMood.baseBg,
      }}
    >
      {/* Barra superior 2px */}
      <div className="av77-top-progress" aria-hidden="true">
        <div className="av77-top-progress-fill" style={{ width: `${progressPct}%` }} />
      </div>

      {/* Atmósfera reactiva por perfil terpénico (transición 0.7s) */}
      <div className="av77-atmosphere" aria-hidden="true">
        <motion.div
          className="av77-glow-primary"
          animate={{
            background: `radial-gradient(ellipse 68% 58% at 50% 34%, ${activeMood.bgGlowPrimary} 0%, ${activeMood.bgGlowSecondary} 48%, transparent 78%)`,
          }}
          transition={{ duration: 0.7, ease: BOTANICAL_EASE }}
        />
        <motion.div
          className="av77-glow-secondary"
          animate={{
            background: `radial-gradient(circle at 80% 82%, ${activeMood.bgGlowPrimary} 0%, transparent 60%)`,
          }}
          transition={{ duration: 0.7, ease: BOTANICAL_EASE }}
        />
        <div className="av77-film-grain" />
      </div>

      {/* Header mínimo + selector temporal V1..V7 */}
      <header className="av77-header">
        <Link to="/v7" className="av77-mark-link" aria-label="Volver a Gekko Club Social">
          <span className="av77-mark-badge">
            <GekkoMark size={20} color="#D4A359" />
          </span>
        </Link>

        <AsociarseV7Switcher active="v7" />

        <Link to="/v7" className="av77-close-link">
          <span>Volver</span>
          <span aria-hidden="true">×</span>
        </Link>
      </header>

      {/* Contenido principal */}
      <main className="av77-main">
        <AnimatePresence mode="wait">
          {step === 0 ? (
            /* =====================================================
               MICRO-PASO 0: Gancho sensorial (Perfil Terpénico)
               ===================================================== */
            <motion.section
              key="step-0-finder"
              className="av77-finder-shell"
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.34, ease: BOTANICAL_EASE }}
            >
              <div className="av77-finder-head">
                <span className="av77-eyebrow">ORIENTACIÓN BOTÁNICO-CLÍNICA · LEY 27.350</span>
                <h1 className="av77-finder-title">
                  ¿Qué momento o necesidad buscás acompañar?
                </h1>
                <p className="av77-finder-sub">
                  Elegí el perfil aromático y terapéutico más cercano a tu búsqueda para personalizar tu admisión.
                </p>
              </div>

              <div className="av77-terpene-grid" role="radiogroup" aria-label="Perfil terpénico">
                {TERPENE_PROFILES.map((profile) => {
                  const isFlashing = flashingProfileId === profile.id;
                  const isHovered = hoveredProfileId === profile.id;
                  return (
                    <button
                      key={profile.id}
                      type="button"
                      role="radio"
                      aria-checked={selectedProfileId === profile.id}
                      className={`av77-terpene-card ${isHovered ? 'is-hovered' : ''} ${
                        isFlashing ? 'is-flashing' : ''
                      }`}
                      style={{ '--card-accent': profile.accent }}
                      onMouseEnter={() => setHoveredProfileId(profile.id)}
                      onMouseLeave={() => setHoveredProfileId(null)}
                      onFocus={() => setHoveredProfileId(profile.id)}
                      onBlur={() => setHoveredProfileId(null)}
                      onClick={() => handleSelectProfile(profile.id)}
                    >
                      <div className="av77-terpene-card-top">
                        <span className="av77-terpene-icon">
                          <TerpeneEmblem type={profile.id} />
                        </span>
                        <span className="av77-terpene-key" aria-hidden="true">
                          0{profile.keyHint}
                        </span>
                      </div>

                      <div className="av77-terpene-card-body">
                        <span className="av77-terpene-label">{profile.terpenes}</span>
                        <h2>{profile.title}</h2>
                        <p>{profile.tagline}</p>
                      </div>

                      <div className="av77-terpene-card-foot">
                        <div className="av77-terpene-refs">
                          {profile.references.map((ref) => (
                            <span key={ref}>{ref}</span>
                          ))}
                        </div>
                        <span className="av77-terpene-arrow" aria-hidden="true">
                          →
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>

              <p className="av77-finder-footnote">
                Sin compromiso ni compra: esta lectura solo orienta la entrevista inicial con el equipo de la Asociación Civil.
              </p>
            </motion.section>
          ) : (
            /* =====================================================
               PASOS 1 & 2 + CONFIRMACIÓN: 2 columnas livianas sin saltos
               ===================================================== */
            <motion.section
              key="steps-admission"
              className="av77-admission-shell"
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.34, ease: BOTANICAL_EASE }}
            >
              <div className="av77-two-col">
                {/* COLUMNA IZQUIERDA: Tarjeta de Perfil Activo (compacta, siempre visible) */}
                <aside
                  className="av77-profile-card"
                  style={{ '--card-accent': chosenProfile.accent }}
                  aria-label="Perfil terpénico elegido"
                >
                  <div className="av77-profile-head">
                    <span className="av77-profile-tag">
                      <i aria-hidden="true" />
                      PERFIL ACTIVO
                    </span>
                    {status !== 'submitted' && (
                      <button
                        type="button"
                        className="av77-profile-change"
                        onClick={() => goToStep(0)}
                      >
                        Cambiar perfil
                      </button>
                    )}
                  </div>

                  <div className="av77-profile-title-row">
                    <span className="av77-profile-icon-sm">
                      <TerpeneEmblem type={chosenProfile.id} />
                    </span>
                    <div>
                      <strong>{chosenProfile.title}</strong>
                      <span>{chosenProfile.terpenes}</span>
                    </div>
                  </div>

                  <p className="av77-profile-reading">{chosenProfile.reading}</p>

                  {/* Micro-barras de afinidad botánica */}
                  <div className="av77-profile-bars" aria-hidden="true">
                    {chosenProfile.notes.map((n) => (
                      <div key={n.label} className="av77-profile-bar-row">
                        <div className="av77-profile-bar-meta">
                          <span>{n.label}</span>
                        </div>
                        <div className="av77-profile-bar-track">
                          <div style={{ width: `${n.pct}%` }} />
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="av77-profile-divider" />

                  <div className="av77-profile-summary">
                    <div>
                      <span>Variedades de referencia</span>
                      <strong>{chosenProfile.references.join(' · ')}</strong>
                    </div>
                    <div>
                      <span>Estado REPROCANN</span>
                      <strong>
                        {step === 2 || hasPreselectedRoute || status === 'submitted'
                          ? `${currentRoute.badge} (${currentRoute.short})`
                          : 'Por definir en paso 1'}
                      </strong>
                    </div>
                  </div>
                </aside>

                {/* COLUMNA DERECHA: Formulario ágil con CSS Grid Stack (cero saltos) */}
                <div className="av77-form-panel">
                  <div className="av77-panel-top">
                    <div className="av77-mini-steps" aria-label="Progreso de admisión">
                      <button
                        type="button"
                        className="av77-mini-step is-done"
                        disabled={status === 'submitted'}
                        onClick={() => status !== 'submitted' && goToStep(0)}
                      >
                        <span>✓</span> Perfil
                      </button>
                      <span className="av77-mini-sep" aria-hidden="true" />
                      <button
                        type="button"
                        className={`av77-mini-step ${
                          status === 'submitted' || step > 1
                            ? 'is-done'
                            : step === 1
                              ? 'is-active'
                              : ''
                        }`}
                        disabled={status === 'submitted' || step < 2}
                        onClick={() => status !== 'submitted' && step > 1 && goToStep(1)}
                      >
                        <span>{status === 'submitted' || step > 1 ? '✓' : '1'}</span> REPROCANN
                      </button>
                      <span className="av77-mini-sep" aria-hidden="true" />
                      <span
                        className={`av77-mini-step ${
                          status === 'submitted' ? 'is-done' : step === 2 ? 'is-active' : ''
                        }`}
                      >
                        <span>{status === 'submitted' ? '✓' : '2'}</span> Contacto
                      </span>
                    </div>
                  </div>

                  <form className="av77-form" onSubmit={handleSubmit} noValidate>
                    <div className="av77-grid-stack">
                      {/* PASO 1: Estado REPROCANN */}
                      <div
                        className={`av77-stack-pane ${
                          status !== 'submitted' && step === 1 ? 'is-visible' : 'is-hidden'
                        }`}
                        aria-hidden={status === 'submitted' || step !== 1}
                      >
                        <div className="av77-pane-head">
                          <h2>¿Cuál es tu estado actual en REPROCANN?</h2>
                          <p>Tocá tu situación para pasar directo al contacto rápido.</p>
                        </div>

                        <div className="av77-route-list" role="radiogroup" aria-label="REPROCANN">
                          {REPROCANN_OPTIONS.map((opt) => {
                            const selected = formData.reprocann === opt.value;
                            const flashing = flashingRoute === opt.value;
                            return (
                              <button
                                key={opt.value}
                                type="button"
                                role="radio"
                                aria-checked={selected}
                                tabIndex={status !== 'submitted' && step === 1 ? 0 : -1}
                                className={`av77-route-row ${selected ? 'is-selected' : ''} ${
                                  flashing ? 'is-flashing' : ''
                                }`}
                                onClick={() => handleSelectRoute(opt.value)}
                              >
                                <div className="av77-route-top">
                                  <span className="av77-route-badge">{opt.badge}</span>
                                  <span className="av77-route-eta">{opt.eta}</span>
                                </div>
                                <strong>{opt.title}</strong>
                                <p>{opt.desc}</p>
                                <span className="av77-route-arrow" aria-hidden="true">
                                  →
                                </span>
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      {/* PASO 2: Contacto rápido (Nombre, Correo y WhatsApp en 1 vista limpia) */}
                      <div
                        className={`av77-stack-pane ${
                          status !== 'submitted' && step === 2 ? 'is-visible' : 'is-hidden'
                        }`}
                        aria-hidden={status === 'submitted' || step !== 2}
                      >
                        <div className="av77-pane-head">
                          <div className="av77-route-chip-row">
                            <span className="av77-route-chip">
                              <i aria-hidden="true" />
                              {currentRoute.badge} · {currentRoute.eta}
                            </span>
                            <button
                              type="button"
                              className="av77-route-chip-edit"
                              tabIndex={status !== 'submitted' && step === 2 ? 0 : -1}
                              onClick={() => goToStep(1)}
                            >
                              Cambiar ruta
                            </button>
                          </div>
                          <h2>Contacto rápido para tu charla inicial</h2>
                          <p>
                            Te escribimos con tu perfil ya cargado para orientarte sin repetir preguntas.
                          </p>
                        </div>

                        <div className="av77-fields">
                          <div className={`av77-field ${fieldErrors.nombre ? 'has-error' : ''}`}>
                            <label htmlFor="av77-nombre">Nombre y apellido *</label>
                            <input
                              ref={nombreRef}
                              id="av77-nombre"
                              type="text"
                              autoComplete="name"
                              placeholder="Ej. Lucía Fernández"
                              tabIndex={status !== 'submitted' && step === 2 ? 0 : -1}
                              value={formData.nombre}
                              onChange={(e) => updateField('nombre', e.target.value)}
                            />
                            <span className="av77-field-err" role="alert">
                              {fieldErrors.nombre || '\u00A0'}
                            </span>
                          </div>

                          <div className="av77-fields-pair">
                            <div className={`av77-field ${fieldErrors.email ? 'has-error' : ''}`}>
                              <label htmlFor="av77-email">Correo electrónico *</label>
                              <input
                                id="av77-email"
                                type="email"
                                autoComplete="email"
                                placeholder="nombre@ejemplo.com"
                                tabIndex={status !== 'submitted' && step === 2 ? 0 : -1}
                                value={formData.email}
                                onChange={(e) => updateField('email', e.target.value)}
                              />
                              <span className="av77-field-err" role="alert">
                                {fieldErrors.email || '\u00A0'}
                              </span>
                            </div>

                            <div className={`av77-field ${fieldErrors.whatsapp ? 'has-error' : ''}`}>
                              <label htmlFor="av77-wa">WhatsApp *</label>
                              <input
                                id="av77-wa"
                                type="tel"
                                inputMode="tel"
                                autoComplete="tel"
                                placeholder="11 5555-0000"
                                tabIndex={status !== 'submitted' && step === 2 ? 0 : -1}
                                value={formData.whatsapp}
                                onChange={(e) => updateField('whatsapp', e.target.value)}
                              />
                              <span className="av77-field-err" role="alert">
                                {fieldErrors.whatsapp || '\u00A0'}
                              </span>
                            </div>
                          </div>
                        </div>

                        <p className="av77-privacy-note">
                          Sin DNI ni datos clínicos en esta instancia · Ley 25.326 · Presioná{' '}
                          <kbd>Enter ↵</kbd> para enviar.
                        </p>
                      </div>

                      {/* CONFIRMACIÓN: Ficha de Bienvenida */}
                      <div
                        className={`av77-stack-pane av77-welcome-pane ${
                          status === 'submitted' ? 'is-visible' : 'is-hidden'
                        }`}
                        aria-hidden={status !== 'submitted'}
                      >
                        <div className="av77-welcome-badge">
                          <span className="av77-welcome-dot" aria-hidden="true" />
                          <span>FICHA DE BIENVENIDA · {requestCode}</span>
                        </div>

                        <h2 className="av77-welcome-title">
                          Te esperamos, {formData.nombre.trim().split(' ')[0] || 'gracias'}.
                        </h2>

                        <p className="av77-welcome-copy">{currentRoute.nextOneLiner}</p>

                        <div className="av77-welcome-grid">
                          <div>
                            <span>Perfil botánico</span>
                            <strong>{chosenProfile.title}</strong>
                            <small>{chosenProfile.terpenes}</small>
                          </div>
                          <div>
                            <span>Ruta REPROCANN</span>
                            <strong>{currentRoute.badge}</strong>
                            <small>{currentRoute.eta}</small>
                          </div>
                        </div>

                        <div className="av77-welcome-actions">
                          <a
                            href={whatsappSummaryUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="av77-btn-whatsapp"
                            tabIndex={status === 'submitted' ? 0 : -1}
                          >
                            <WhatsAppGummyIcon size={18} />
                            Abrir WhatsApp con mi perfil
                          </a>
                          <Link
                            to="/v7"
                            className="av77-btn-ghost"
                            tabIndex={status === 'submitted' ? 0 : -1}
                          >
                            Volver al inicio
                          </Link>
                        </div>
                      </div>
                    </div>

                    {/* Aviso flotante de validación (sin empujar el layout) */}
                    {errorMsg && status !== 'submitted' && (
                      <div className="av77-float-error" role="alert">
                        <span>{errorMsg}</span>
                        <button
                          type="button"
                          aria-label="Cerrar aviso"
                          onClick={() => setErrorMsg('')}
                        >
                          ×
                        </button>
                      </div>
                    )}

                    {/* Footer anclado abajo */}
                    <div className="av77-panel-footer">
                      {status === 'submitted' ? (
                        <span className="av77-footer-hint">
                          Ley 27.350 · Ley 25.326 · Datos protegidos para admisión institucional.
                        </span>
                      ) : step === 1 ? (
                        <>
                          <button
                            type="button"
                            className="av77-btn-back"
                            onClick={() => goToStep(0)}
                          >
                            ← Cambiar perfil
                          </button>
                          <span className="av77-footer-hint">Elegí una opción para continuar</span>
                        </>
                      ) : (
                        <>
                          <button
                            type="button"
                            className="av77-btn-back"
                            onClick={() => goToStep(1)}
                          >
                            ← Volver
                          </button>
                          <button
                            type="submit"
                            className="av77-btn-primary"
                            disabled={status === 'submitting'}
                          >
                            {status === 'submitting'
                              ? 'Enviando...'
                              : 'Enviar solicitud con mi perfil →'}
                          </button>
                        </>
                      )}
                    </div>
                  </form>
                </div>
              </div>
            </motion.section>
          )}
        </AnimatePresence>
      </main>

      <footer className="av77-page-footer">
        <span>Gekko Club Social · Asociación Civil sin fines de lucro · CABA</span>
        <LegalNoticeModalTrigger className="av77-legal-trigger" />
      </footer>
    </div>
  );
}
