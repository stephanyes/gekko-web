import { useEffect, useState } from 'react';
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
import './AsociarseV7.css';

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
    badge: 'Ruta directa',
    eta: '24–48 hs hábiles',
    title: 'Ya tengo REPROCANN aprobado',
    desc: 'Tenés credencial vigente en Mi Argentina y querés coordinar tu vinculación con la Asociación Civil.',
    nextText:
      'En 24–48 hs hábiles te contactamos para coordinar la charla inicial y revisar tu código de vinculación.',
  },
  {
    value: 'en_curso',
    badge: 'Acompañamiento',
    eta: 'Reserva inmediata',
    title: 'Mi trámite está en curso',
    desc: 'Ya iniciaste tu gestión o renovación y querés dejar preparada tu admisión.',
    nextText:
      'Te orientamos sobre el estado de tu trámite y reservamos tu lugar para vincular apenas salga aprobado.',
  },
  {
    value: 'sin_tramite',
    badge: 'Desde cero',
    eta: 'Paso a paso asistido',
    title: 'Todavía no inicié REPROCANN',
    desc: 'Necesitás orientación médica y legal bajo Ley 27.350 para comenzar.',
    nextText:
      'Te explicamos los requisitos y te conectamos con profesionales habilitados para tu evaluación.',
  },
];

const WIZARD_STEPS = [
  { num: 1, label: 'Estado REPROCANN' },
  { num: 2, label: 'Tus datos' },
  { num: 3, label: 'Contacto y envío' },
];

export default function AsociarseV7() {
  const admin = useAdminOptional();
  const location = useLocation();
  const [searchParams, setSearchParams] = useSearchParams();
  const rawEstado = location.state?.preselectedRoute || searchParams.get('estado');
  const hasValidPreselected = ['aprobado', 'en_curso', 'sin_tramite'].includes(rawEstado);
  const validInitialEstado = hasValidPreselected ? rawEstado : 'aprobado';

  const rawStep = Number(location.state?.initialStep || searchParams.get('paso'));
  const initialStep = hasValidPreselected && rawStep === 2 ? 2 : 1;

  const [step, setStep] = useState(initialStep);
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

  useEffect(() => {
    document.title = 'Admisión Paso a Paso · Gekko Club Social';
  }, []);

  const currentOption =
    REPROCANN_OPTIONS.find((opt) => opt.value === formData.reprocann) || REPROCANN_OPTIONS[0];

  const identityDone = formData.nombre.trim().length >= 2 && formData.email.includes('@');
  const contactDone = Boolean(formData.codigoArea.trim() && formData.celular.trim());
  const isReadyToSend = status === 'submitted' || (step === 3 && identityDone && contactDone);

  const progressPct =
    status === 'submitted' ? 100 : step === 1 ? 33 : step === 2 ? 66 : 100;

  const statusPillText =
    status === 'submitted'
      ? 'Pre-admisión registrada'
      : step === 1
        ? 'Paso 1 de 3 · Definiendo ruta'
        : step === 2
          ? 'Paso 2 de 3 · Validando identidad'
          : contactDone
            ? 'Lista para enviar'
            : 'Paso 3 de 3 · Canal de contacto';

  const goToStep = (nextStep) => {
    setErrorMsg('');
    setFieldErrors({});
    setStep(nextStep);
  };

  const handleSelectRepro = (value) => {
    setFormData((prev) => ({ ...prev, reprocann: value }));
    setSearchParams({ estado: value }, { replace: true });
    setErrorMsg('');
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
        setErrorMsg('Revisá los campos resaltados para continuar.');
        return;
      }
      goToStep(3);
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
      setErrorMsg('Completá tu código de área y número de WhatsApp para enviar.');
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

  const formattedPhone =
    formData.codigoArea.trim() || formData.celular.trim()
      ? `${formData.codigoArea.trim()} ${formData.celular.trim()}`.trim()
      : '';

  return (
    <div className="av7-root">
      <div className="av7-progress-track" aria-hidden="true">
        <div className="av7-progress-fill" style={{ width: `${progressPct}%` }} />
      </div>

      <header className="av7-header">
        <div className="av7-header-inner">
          <Link to="/v7" className="av7-brand" aria-label="Volver a Gekko Club Social">
            <span className="av7-brand-badge">
              <GekkoMark size={20} color="#D4A359" />
            </span>
            <span className="av7-brand-copy">
              <strong>GEKKO CLUB SOCIAL</strong>
              <span>Admisión institucional · Ley 27.350 · CABA</span>
            </span>
          </Link>

          <AsociarseV7Switcher active="v1" />

          <Link to="/v7" className="av7-back-link">
            ← Volver al inicio
          </Link>
        </div>
      </header>

      <main className="av7-main">
        <div className="av7-shell">
          {/* Cabecera limpia directamente sobre el fondo + Stepper conectado */}
          <div className="av7-page-head">
            <div className="av7-title-wrap">
              <span className="av7-eyebrow">
                <span className="av7-eyebrow-dot" aria-hidden="true" />
                ASOCIACIÓN CIVIL SIN FINES DE LUCRO · REPROCANN
              </span>
              <h1>Solicitud de admisión paso a paso</h1>
            </div>

            {status !== 'submitted' && (
              <ol className="av7-steps" aria-label="Progreso del formulario">
                {WIZARD_STEPS.map((s) => (
                  <li
                    key={s.num}
                    className={
                      s.num === step ? 'is-active' : s.num < step ? 'is-done' : ''
                    }
                  >
                    <button
                      type="button"
                      disabled={s.num > step}
                      onClick={() => s.num < step && goToStep(s.num)}
                    >
                      <span className="av7-step-num" aria-hidden="true">
                        {s.num < step ? '✓' : `0${s.num}`}
                      </span>
                      <span className="av7-step-label">{s.label}</span>
                    </button>
                  </li>
                ))}
              </ol>
            )}
          </div>

          {/* Barra compacta superior visible solo en mobile (< 768px) */}
          <div className="av7-mobile-cred-bar" aria-label="Resumen de avance">
            <div className="av7-mobile-cred-top">
              <span className="av7-mobile-route-badge">{currentOption.badge}</span>
              <span className="av7-mobile-step-count">
                {status === 'submitted' ? '3/3 · Enviada' : `${step}/3`}
              </span>
            </div>
            <div className="av7-mobile-cred-sub">
              <strong>{currentOption.title}</strong>
              <span>{currentOption.eta}</span>
            </div>
            <div className="av7-cred-bar" aria-hidden="true">
              <span style={{ width: `${progressPct}%` }} />
            </div>
          </div>

          {/* Grid de 2 columnas (items-stretch): Formulario Grid Stack + Credencial en vivo */}
          <div className="av7-grid">
            {/* COLUMNA IZQUIERDA: Formulario paso a paso con altura 100% estable */}
            <section className="av7-card" aria-label="Formulario de admisión">
              {status === 'submitted' ? (
                <div className="av7-success">
                  <span className="av7-success-badge">Pre-admisión recibida</span>
                  <h2>Gracias, {formData.nombre.split(' ')[0]}</h2>
                  <p>{currentOption.nextText}</p>
                  <div className="av7-success-actions">
                    <Link to="/v7#catalogo-v2" className="av7-btn-primary">
                      Explorar catálogo →
                    </Link>
                    <a
                      href={WHATSAPP_URL}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="av7-btn-wa"
                    >
                      <WhatsAppGummyIcon size={16} />
                      <span>Escribir por WhatsApp ↗</span>
                    </a>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="av7-form" noValidate>
                  {/* CSS Grid Stack: los 3 pasos conviven en la misma celda (0 px de salto) */}
                  <div className="av7-stack-grid">
                    {/* PASO 1 */}
                    <div
                      className={`av7-step-body ${step === 1 ? 'is-active' : 'is-inactive'}`}
                      aria-hidden={step !== 1}
                    >
                      <h2>¿Cuál es tu situación actual con REPROCANN?</h2>
                      <p className="av7-step-lead">
                        Elegí la opción que mejor describe tu caso para adaptar el acompañamiento.
                      </p>

                      <div className="av7-repro-grid">
                        {REPROCANN_OPTIONS.map((opt) => (
                          <button
                            key={opt.value}
                            type="button"
                            tabIndex={step === 1 ? 0 : -1}
                            className={`av7-repro-card ${
                              formData.reprocann === opt.value ? 'is-selected' : ''
                            }`}
                            onClick={() => handleSelectRepro(opt.value)}
                          >
                            <div className="av7-repro-top">
                              <span className="av7-repro-badge">{opt.badge}</span>
                              <span className="av7-repro-eta">{opt.eta}</span>
                            </div>
                            <strong>{opt.title}</strong>
                            <p>{opt.desc}</p>
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* PASO 2 */}
                    <div
                      className={`av7-step-body ${step === 2 ? 'is-active' : 'is-inactive'}`}
                      aria-hidden={step !== 2}
                    >
                      <h2>Tus datos básicos</h2>
                      <p className="av7-step-lead">
                        Solo pedimos información mínima de contacto (Ley 25.326). Sin DNI ni datos
                        clínicos en esta instancia.
                      </p>

                      <div className="av7-fields">
                        <label>
                          <span>Nombre y apellido *</span>
                          <input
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

                      <div className="av7-privacy-callout">
                        <strong>Resguardo de identidad</strong>
                        <p>
                          Tu solicitud se recibe en nuestro canal institucional privado. Nunca
                          compartimos información de socios con terceros.
                        </p>
                      </div>
                    </div>

                    {/* PASO 3 */}
                    <div
                      className={`av7-step-body ${step === 3 ? 'is-active' : 'is-inactive'}`}
                      aria-hidden={step !== 3}
                    >
                      <h2>WhatsApp y consulta inicial</h2>
                      <p className="av7-step-lead">{currentOption.nextText}</p>

                      <div className="av7-fields-row">
                        <label>
                          <span>Cód. área *</span>
                          <input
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

                      <label className="av7-field-full">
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
                    <div className="av7-float-error" role="alert">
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

                  {/* Footer anclado abajo (justify-between, cero saltos horizontales) */}
                  <div className="av7-actions">
                    {step > 1 ? (
                      <button
                        type="button"
                        className="av7-btn-ghost"
                        onClick={() => goToStep(step - 1)}
                      >
                        ← Volver
                      </button>
                    ) : (
                      <span className="av7-footer-spacer" aria-hidden="true" />
                    )}

                    {step < 3 ? (
                      <button
                        type="button"
                        className="av7-btn-primary"
                        onClick={handleNext}
                      >
                        Continuar →
                      </button>
                    ) : (
                      <button
                        type="submit"
                        disabled={status === 'submitting'}
                        className="av7-btn-primary"
                      >
                        {status === 'submitting' ? 'Enviando...' : 'Enviar solicitud de admisión'}
                      </button>
                    )}
                  </div>
                </form>
              )}
            </section>

            {/* COLUMNA DERECHA: Credencial de Pre-Admisión en Vivo */}
            <aside
              className={`av7-credential-card ${isReadyToSend ? 'is-ready' : ''}`}
              aria-label="Credencial de pre-admisión en vivo"
            >
              <div className="av7-cred-glow" aria-hidden="true" />

              <div className="av7-cred-head">
                <div className="av7-cred-brand">
                  <span className="av7-cred-mark">
                    <GekkoMark size={18} color="#D4A359" />
                  </span>
                  <div>
                    <span className="av7-cred-eyebrow">PRE-ADMISIÓN · LEY 27.350</span>
                    <strong>Credencial de solicitud</strong>
                  </div>
                </div>

                <span className={`av7-cred-status ${isReadyToSend ? 'is-ready' : ''}`}>
                  <span className="av7-cred-dot" aria-hidden="true" />
                  {statusPillText}
                </span>
              </div>

              <div className="av7-cred-fields">
                {/* Ruta elegida */}
                <div className="av7-cred-row is-filled">
                  <div className="av7-cred-row-top">
                    <span className="av7-cred-label">Ruta elegida</span>
                    <span className="av7-cred-pill">{currentOption.badge}</span>
                  </div>
                  <strong className="av7-cred-value">{currentOption.title}</strong>
                  <span className="av7-cred-meta">Respuesta estimada: {currentOption.eta}</span>
                </div>

                {/* Titular */}
                <div className={`av7-cred-row ${formData.nombre.trim() ? 'is-filled' : ''}`}>
                  <span className="av7-cred-label">Titular</span>
                  <strong className={`av7-cred-value ${!formData.nombre.trim() ? 'is-placeholder' : ''}`}>
                    {formData.nombre.trim() || 'Tu nombre y apellido'}
                  </strong>
                  <span className={`av7-cred-meta ${!formData.email.trim() ? 'is-placeholder' : ''}`}>
                    {formData.email.trim() || 'tu@correo.com'}
                  </span>
                </div>

                {/* Canal de coordinación */}
                <div className={`av7-cred-row ${formattedPhone ? 'is-filled' : ''}`}>
                  <span className="av7-cred-label">Canal de coordinación</span>
                  <strong className={`av7-cred-value ${!formattedPhone ? 'is-placeholder' : ''}`}>
                    {formattedPhone ? `WhatsApp · +54 9 ${formattedPhone}` : 'WhatsApp a confirmar'}
                  </strong>
                </div>
              </div>

              {/* Barra de progreso + 3 micro-checks */}
              <div className="av7-cred-progress-block">
                <div className="av7-cred-bar-head">
                  <span>Progreso de pre-admisión</span>
                  <strong>{progressPct}%</strong>
                </div>
                <div className="av7-cred-bar" aria-hidden="true">
                  <span style={{ width: `${progressPct}%` }} />
                </div>
                <div className="av7-cred-checks">
                  <span className="is-done">
                    <i>✓</i> Ruta
                  </span>
                  <span className={identityDone ? 'is-done' : ''}>
                    <i>{identityDone ? '✓' : '·'}</i> Identidad
                  </span>
                  <span className={contactDone ? 'is-done' : ''}>
                    <i>{contactDone ? '✓' : '·'}</i> Contacto
                  </span>
                </div>
              </div>

              <p className="av7-cred-privacy">
                Ley 25.326 · Sin DNI ni datos clínicos en esta instancia.
              </p>
            </aside>
          </div>
        </div>
      </main>

      <footer className="av7-footer">
        <div className="av7-footer-inner">
          <span>Gekko Club Social · Asociación Civil sin fines de lucro · CABA · Ley 27.350</span>
          <div className="av7-footer-links">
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
