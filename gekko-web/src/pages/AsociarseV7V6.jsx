import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useSearchParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import { publicApi } from '../api/endpoints';
import { queuePendingAlta, useAdminOptional } from '../data/adminContext';
import { IS_API_ENABLED, WHATSAPP_URL } from '../utils/siteConfig';
import { WhatsAppGummyIcon } from '../components/GekkoIcons';
import { LegalNoticeModalTrigger } from '../components/LegalNoticeAccordion';
import AsociarseV7Switcher from '../components/AsociarseV7Switcher';
import './AsociarseV7V6.css';

const EDITORIAL_EASE = [0.22, 1, 0.36, 1];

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

const REPROCANN_PHRASES = [
  {
    value: 'aprobado',
    phrase: 'tengo REPROCANN vigente',
    badge: 'Ruta Directa',
    meta: 'Credencial activa en Mi Argentina · 24–48 hs',
    apiLabel: 'Aprobado',
    nextOneLiner: 'Te contactamos en 24–48 hs hábiles para coordinar tu charla inicial y vinculación.',
  },
  {
    value: 'en_curso',
    phrase: 'tengo el trámite en curso',
    badge: 'Acompañamiento',
    meta: 'Gestión o renovación iniciada · Reserva inmediata',
    apiLabel: 'Trámite en curso',
    nextOneLiner: 'Acompañamos tu trámite y reservamos tu lugar para vincular apenas apruebe.',
  },
  {
    value: 'sin_tramite',
    phrase: 'todavía no inicié REPROCANN',
    badge: 'Desde cero',
    meta: 'Orientación médica y legal bajo Ley 27.350',
    apiLabel: 'Sin trámite',
    nextOneLiner: 'Te enviamos la guía inicial y orientación con profesionales habilitados bajo Ley 27.350.',
  },
];

const OBJECTIVE_PHRASES = [
  {
    value: 'descanso',
    phrase: 'descanso nocturno',
    meta: 'Higiene del sueño y relajación',
  },
  {
    value: 'dolor',
    phrase: 'alivio de dolor crónico',
    meta: 'Acompañamiento terapéutico sostenido',
  },
  {
    value: 'estres',
    phrase: 'calma y manejo del estrés',
    meta: 'Bienestar cotidiano y equilibrio',
  },
  {
    value: 'terapeutico',
    phrase: 'acompañamiento terapéutico integral',
    meta: 'Seguimiento institucional Ley 27.350',
  },
  {
    value: 'orientacion',
    phrase: 'orientación médica inicial',
    meta: 'Evaluación y primeros pasos con REPROCANN',
  },
];

function generateAdmissionCode() {
  const num = Math.floor(1000 + Math.random() * 9000);
  return `GK-${num}`;
}

export default function AsociarseV7V6() {
  const admin = useAdminOptional();
  const location = useLocation();
  const [searchParams, setSearchParams] = useSearchParams();

  const rawEstado = location.state?.preselectedRoute || searchParams.get('estado');
  const hasPreselectedRoute = ['aprobado', 'en_curso', 'sin_tramite'].includes(rawEstado);

  const [formData, setFormData] = useState({
    nombre: '',
    reprocann: hasPreselectedRoute ? rawEstado : 'aprobado',
    objetivo: 'descanso',
    whatsapp: '',
    email: '',
    nota: '',
  });

  // Marca si los selectores ya fueron confirmados por el usuario (o pre-cargados desde REPROCANN)
  const [reprocannConfirmed, setReprocannConfirmed] = useState(hasPreselectedRoute);
  const [objetivoConfirmed, setObjetivoConfirmed] = useState(false);

  const [openPopover, setOpenPopover] = useState(null); // 'reprocann' | 'objetivo' | null
  const [showNote, setShowNote] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({});
  const [errorMsg, setErrorMsg] = useState('');
  const [status, setStatus] = useState('idle'); // 'idle' | 'submitting' | 'submitted'
  const [requestCode, setRequestCode] = useState('');

  const reprocannWrapRef = useRef(null);
  const objetivoWrapRef = useRef(null);
  const nombreRef = useRef(null);
  const whatsappRef = useRef(null);
  const emailRef = useRef(null);
  const noteRef = useRef(null);

  useEffect(() => {
    document.title = 'Carta de Admisión · Gekko Club Social';
  }, []);

  // Cerrar popovers al hacer clic afuera o presionar Escape
  useEffect(() => {
    if (!openPopover) return undefined;

    const handlePointerDown = (e) => {
      const inReprocann = reprocannWrapRef.current?.contains(e.target);
      const inObjetivo = objetivoWrapRef.current?.contains(e.target);
      if (!inReprocann && !inObjetivo) {
        setOpenPopover(null);
      }
    };

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') setOpenPopover(null);
    };

    document.addEventListener('pointerdown', handlePointerDown);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [openPopover]);

  const currentReprocann =
    REPROCANN_PHRASES.find((item) => item.value === formData.reprocann) || REPROCANN_PHRASES[0];
  const currentObjetivo =
    OBJECTIVE_PHRASES.find((item) => item.value === formData.objetivo) || OBJECTIVE_PHRASES[0];

  const isNombreDone = formData.nombre.trim().length >= 2;
  const isWhatsappDone = formData.whatsapp.replace(/\D/g, '').length >= 7;
  const isEmailDone = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email.trim());

  const completedFlags = [
    isNombreDone,
    reprocannConfirmed,
    objetivoConfirmed,
    isWhatsappDone,
    isEmailDone,
  ];
  const completedCount = status === 'submitted' ? 5 : completedFlags.filter(Boolean).length;
  const requiredReady = isNombreDone && isWhatsappDone && isEmailDone;

  // Nivel de calidez ambiental progresivo (0 a 1)
  const warmthRatio = completedCount / 5;
  const amberAlpha = (0.06 + warmthRatio * 0.24).toFixed(3);
  const emeraldAlpha = (0.48 - warmthRatio * 0.1).toFixed(3);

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

  const handleChooseReprocann = (value) => {
    setFormData((prev) => ({ ...prev, reprocann: value }));
    setReprocannConfirmed(true);
    setOpenPopover(null);
    const nextParams = new URLSearchParams(searchParams);
    nextParams.set('estado', value);
    setSearchParams(nextParams, { replace: true });
  };

  const handleChooseObjetivo = (value) => {
    setFormData((prev) => ({ ...prev, objetivo: value }));
    setObjetivoConfirmed(true);
    setOpenPopover(null);
  };

  const toggleNote = () => {
    setShowNote((prev) => {
      const next = !prev;
      if (next) {
        window.setTimeout(() => noteRef.current?.focus({ preventScroll: true }), 120);
      }
      return next;
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (status !== 'idle') return;

    const errs = {};
    if (!isNombreDone) errs.nombre = true;
    if (!isWhatsappDone) errs.whatsapp = true;
    if (!isEmailDone) errs.email = true;

    if (Object.keys(errs).length > 0) {
      setFieldErrors(errs);
      if (errs.nombre) {
        setErrorMsg('Completá tu nombre para sellar la carta.');
        nombreRef.current?.focus();
      } else if (errs.whatsapp) {
        setErrorMsg('Ingresá un número de WhatsApp válido.');
        whatsappRef.current?.focus();
      } else {
        setErrorMsg('Ingresá un correo electrónico válido.');
        emailRef.current?.focus();
      }
      return;
    }

    setErrorMsg('');
    setFieldErrors({});
    setOpenPopover(null);
    setReprocannConfirmed(true);
    setObjetivoConfirmed(true);
    setStatus('submitting');

    const localCode = generateAdmissionCode();
    const motivoResumen = [
      `Objetivo: ${currentObjetivo.phrase}`,
      formData.nota.trim() ? `Nota: ${formData.nota.trim()}` : '',
    ]
      .filter(Boolean)
      .join(' · ');

    if (IS_API_ENABLED) {
      try {
        const res = await publicApi.createSolicitudAlta({
          nombre: formData.nombre.trim(),
          email: formData.email.trim(),
          telefono: formData.whatsapp.trim(),
          tieneReprocann: formData.reprocann === 'aprobado',
          reprocannEstado: currentReprocann.apiLabel,
          motivoConsulta: motivoResumen,
          planSugeridoId: 'equilibrio-30',
          origen: '/v7/asociarse-v6',
          consentimientoAceptado: true,
        });
        const serverCode = res?.codigo || res?.code || res?.id;
        setRequestCode(
          serverCode ? `GK-${String(serverCode).slice(-4).toUpperCase()}` : localCode
        );
        setStatus('submitted');
      } catch (err) {
        setErrorMsg(err?.message || 'No pudimos registrar la solicitud. Intentá nuevamente.');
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
        reprocann: currentReprocann.apiLabel,
        motivoConsulta: motivoResumen,
        origen: 'Web /v7/asociarse-v6',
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

  const whatsappSummaryUrl = `${WHATSAPP_URL}?text=${encodeURIComponent(
    `Hola Gekko, envié mi carta de admisión (${requestCode || 'GK'}). Soy ${formData.nombre.trim()}, ${currentReprocann.phrase} y busco acompañamiento para ${currentObjetivo.phrase}.`
  )}`;

  const isSealed = status === 'submitted';

  return (
    <div className={`av76-root ${isSealed ? 'is-sealed' : ''}`}>
      {/* Fondo verde bosque profundo con glow ambiental reactivo al progreso + grano */}
      <div className="av76-backdrop" aria-hidden="true">
        <div
          className="av76-ambient-glow"
          style={{
            background: `
              radial-gradient(ellipse 68% 54% at 50% 42%, rgba(212, 163, 89, ${amberAlpha}) 0%, rgba(26, 56, 43, ${emeraldAlpha}) 48%, transparent 78%),
              radial-gradient(circle at 20% 82%, rgba(26, 56, 43, 0.42) 0%, transparent 58%)
            `,
          }}
        />
        <div className="av76-film-grain" />
      </div>

      {/* Header mínimo + Selector temporal V1..V6 */}
      <header className="av76-header">
        <Link to="/v7" className="av76-mark-link" aria-label="Volver a Gekko Club Social">
          <span className="av76-mark-badge">
            <GekkoMark size={20} color="#D4A359" />
          </span>
        </Link>

        <AsociarseV7Switcher active="v6" />

        <Link to="/v7" className="av76-close-link">
          <span>Volver</span>
          <span aria-hidden="true">×</span>
        </Link>
      </header>

      {/* Lienzo Editorial Central (max-w-4xl) */}
      <main className="av76-main">
        <form className="av76-letter-shell" onSubmit={handleSubmit} noValidate>
          {/* Barra superior editorial: contador discreto o badge de sello */}
          <div className="av76-letter-meta">
            {isSealed ? (
              <motion.div
                className="av76-sealed-badge"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.36, ease: EDITORIAL_EASE }}
              >
                <span className="av76-sealed-dot" aria-hidden="true" />
                <span>SOLICITUD REGISTRADA · {requestCode}</span>
              </motion.div>
            ) : (
              <>
                <span className="av76-letter-eyebrow">
                  CARTA DE PRE-ADMISIÓN · ASOCIACIÓN CIVIL · LEY 27.350
                </span>
                <div className="av76-progress-cluster" aria-live="polite">
                  <span className="av76-progress-text">{completedCount} de 5 completados</span>
                  <div className="av76-progress-ticks" aria-hidden="true">
                    {completedFlags.map((done, idx) => (
                      <span key={idx} className={done ? 'is-lit' : ''} />
                    ))}
                  </div>
                </div>
              </>
            )}
          </div>

          {/* Frase editorial interactiva en Outfit */}
          <div className="av76-sentence" role="group" aria-label="Carta de solicitud institucional">
            <span>Hola Gekko, soy </span>

            {/* 1. [ tu nombre ] */}
            {isSealed ? (
              <span className="av76-sealed-token">{formData.nombre.trim()}</span>
            ) : (
              <span
                className={`av76-inline-input-wrap ${isNombreDone ? 'is-filled' : ''} ${
                  fieldErrors.nombre ? 'has-error' : ''
                }`}
              >
                <span className="av76-input-sizer" aria-hidden="true">
                  {formData.nombre || 'tu nombre'}
                </span>
                <input
                  ref={nombreRef}
                  type="text"
                  autoComplete="name"
                  aria-label="Tu nombre y apellido"
                  placeholder="tu nombre"
                  value={formData.nombre}
                  onChange={(e) => updateField('nombre', e.target.value)}
                />
              </span>
            )}

            <span>. Hoy </span>

            {/* 2. [ tengo REPROCANN vigente ▾ ] */}
            {isSealed ? (
              <span className="av76-sealed-token">{currentReprocann.phrase}</span>
            ) : (
              <span className="av76-popover-anchor" ref={reprocannWrapRef}>
                <button
                  type="button"
                  className={`av76-inline-trigger ${reprocannConfirmed ? 'is-filled' : ''} ${
                    openPopover === 'reprocann' ? 'is-open' : ''
                  }`}
                  aria-expanded={openPopover === 'reprocann'}
                  aria-haspopup="listbox"
                  onClick={() =>
                    setOpenPopover((prev) => (prev === 'reprocann' ? null : 'reprocann'))
                  }
                >
                  <span>{currentReprocann.phrase}</span>
                  <span className="av76-caret" aria-hidden="true">
                    ▾
                  </span>
                </button>

                <AnimatePresence>
                  {openPopover === 'reprocann' && (
                    <motion.div
                      className="av76-popover"
                      role="listbox"
                      aria-label="Situación REPROCANN"
                      initial={{ opacity: 0, y: 8, scale: 0.98 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 6, scale: 0.98 }}
                      transition={{ duration: 0.18, ease: EDITORIAL_EASE }}
                    >
                      {REPROCANN_PHRASES.map((opt) => {
                        const active = formData.reprocann === opt.value && reprocannConfirmed;
                        return (
                          <button
                            key={opt.value}
                            type="button"
                            role="option"
                            aria-selected={active}
                            className={`av76-popover-item ${active ? 'is-active' : ''}`}
                            onClick={() => handleChooseReprocann(opt.value)}
                          >
                            <div className="av76-popover-item-head">
                              <strong>{opt.phrase}</strong>
                              <span>{opt.badge}</span>
                            </div>
                            <small>{opt.meta}</small>
                          </button>
                        );
                      })}
                    </motion.div>
                  )}
                </AnimatePresence>
              </span>
            )}

            <span> y busco acompañamiento para </span>

            {/* 3. [ descanso nocturno ▾ ] */}
            {isSealed ? (
              <span className="av76-sealed-token">{currentObjetivo.phrase}</span>
            ) : (
              <span className="av76-popover-anchor" ref={objetivoWrapRef}>
                <button
                  type="button"
                  className={`av76-inline-trigger ${objetivoConfirmed ? 'is-filled' : ''} ${
                    openPopover === 'objetivo' ? 'is-open' : ''
                  }`}
                  aria-expanded={openPopover === 'objetivo'}
                  aria-haspopup="listbox"
                  onClick={() =>
                    setOpenPopover((prev) => (prev === 'objetivo' ? null : 'objetivo'))
                  }
                >
                  <span>{currentObjetivo.phrase}</span>
                  <span className="av76-caret" aria-hidden="true">
                    ▾
                  </span>
                </button>

                <AnimatePresence>
                  {openPopover === 'objetivo' && (
                    <motion.div
                      className="av76-popover"
                      role="listbox"
                      aria-label="Motivo de acompañamiento"
                      initial={{ opacity: 0, y: 8, scale: 0.98 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 6, scale: 0.98 }}
                      transition={{ duration: 0.18, ease: EDITORIAL_EASE }}
                    >
                      {OBJECTIVE_PHRASES.map((opt) => {
                        const active = formData.objetivo === opt.value && objetivoConfirmed;
                        return (
                          <button
                            key={opt.value}
                            type="button"
                            role="option"
                            aria-selected={active}
                            className={`av76-popover-item ${active ? 'is-active' : ''}`}
                            onClick={() => handleChooseObjetivo(opt.value)}
                          >
                            <div className="av76-popover-item-head">
                              <strong>{opt.phrase}</strong>
                            </div>
                            <small>{opt.meta}</small>
                          </button>
                        );
                      })}
                    </motion.div>
                  )}
                </AnimatePresence>
              </span>
            )}

            <span>. Pueden escribirme a </span>

            {/* 4. [ tu WhatsApp ] */}
            {isSealed ? (
              <span className="av76-sealed-token">{formData.whatsapp.trim()}</span>
            ) : (
              <span
                className={`av76-inline-input-wrap ${isWhatsappDone ? 'is-filled' : ''} ${
                  fieldErrors.whatsapp ? 'has-error' : ''
                }`}
              >
                <span className="av76-input-sizer" aria-hidden="true">
                  {formData.whatsapp || 'tu WhatsApp'}
                </span>
                <input
                  ref={whatsappRef}
                  type="tel"
                  inputMode="tel"
                  autoComplete="tel"
                  aria-label="Tu número de WhatsApp"
                  placeholder="tu WhatsApp"
                  value={formData.whatsapp}
                  onChange={(e) => updateField('whatsapp', e.target.value)}
                />
              </span>
            )}

            <span> o a </span>

            {/* 5. [ tu@correo.com ] */}
            {isSealed ? (
              <span className="av76-sealed-token">{formData.email.trim()}</span>
            ) : (
              <span
                className={`av76-inline-input-wrap ${isEmailDone ? 'is-filled' : ''} ${
                  fieldErrors.email ? 'has-error' : ''
                }`}
              >
                <span className="av76-input-sizer" aria-hidden="true">
                  {formData.email || 'tu@correo.com'}
                </span>
                <input
                  ref={emailRef}
                  type="email"
                  autoComplete="email"
                  aria-label="Tu correo electrónico"
                  placeholder="tu@correo.com"
                  value={formData.email}
                  onChange={(e) => updateField('email', e.target.value)}
                />
              </span>
            )}

            <span>.</span>
          </div>

          {/* Nota opcional (oculta en comprobante salvo que el usuario la haya escrito) */}
          {isSealed ? (
            formData.nota.trim() && (
              <p className="av76-sealed-note">“{formData.nota.trim()}”</p>
            )
          ) : (
            <div className="av76-note-area">
              <button
                type="button"
                className="av76-note-toggle"
                onClick={toggleNote}
                aria-expanded={showNote}
              >
                {showNote ? '− Ocultar nota adicional' : '+ Sumar una nota o consulta'}
              </button>

              <AnimatePresence initial={false}>
                {showNote && (
                  <motion.div
                    className="av76-note-collapse"
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.24, ease: EDITORIAL_EASE }}
                  >
                    <textarea
                      ref={noteRef}
                      rows={2}
                      className="av76-note-textarea"
                      placeholder="Horarios de contacto, dudas sobre vinculación o comentarios (opcional)..."
                      value={formData.nota}
                      onChange={(e) => updateField('nota', e.target.value)}
                    />
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          )}

          {/* Bloque de cierre / Comprobante sellado */}
          <div className="av76-letter-footer">
            {isSealed ? (
              <motion.div
                className="av76-sealed-footer"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.36, ease: EDITORIAL_EASE }}
              >
                <p className="av76-sealed-next">{currentReprocann.nextOneLiner}</p>
                <div className="av76-sealed-actions">
                  <a
                    href={whatsappSummaryUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="av76-btn-whatsapp"
                  >
                    <WhatsAppGummyIcon size={18} />
                    Continuar por WhatsApp
                  </a>
                  <Link to="/v7" className="av76-back-home">
                    Volver al inicio →
                  </Link>
                </div>
              </motion.div>
            ) : (
              <div className="av76-submit-row">
                <div className="av76-submit-meta">
                  {errorMsg ? (
                    <span className="av76-error-inline" role="alert">
                      {errorMsg}
                    </span>
                  ) : (
                    <span className="av76-privacy-inline">
                      Sin DNI ni datos clínicos en esta instancia · Ley 25.326
                    </span>
                  )}
                </div>

                <button
                  type="submit"
                  className={`av76-btn-seal ${requiredReady ? 'is-ready' : ''}`}
                  disabled={status === 'submitting'}
                >
                  {status === 'submitting' ? 'Sellando solicitud...' : 'Sellar y enviar solicitud →'}
                </button>
              </div>
            )}
          </div>
        </form>
      </main>

      <footer className="av76-page-footer">
        <span>Gekko Club Social · Asociación Civil sin fines de lucro · CABA</span>
        <LegalNoticeModalTrigger className="av76-legal-trigger" />
      </footer>
    </div>
  );
}
