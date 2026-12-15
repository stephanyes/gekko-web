import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { publicApi } from '../api/endpoints';
import { queuePendingAlta, useAdminOptional } from '../data/adminContext';
import { INSTAGRAM_HANDLE, INSTAGRAM_URL, IS_API_ENABLED, WHATSAPP_URL } from '../utils/siteConfig';
import { InstagramGummyIcon, WhatsAppGummyIcon } from '../components/GekkoIcons';
import LegalNoticeAccordion from '../components/LegalNoticeAccordion';
import './AsociarseV6.css';

function GekkoMark({ size = 19, color = '#D4A359' }) {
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
    badge: 'Camino directo',
    title: 'Ya tengo REPROCANN aprobado',
    desc: 'Tenés credencial vigente y querés coordinar la vinculación con la asociación.',
    nextText:
      'En 24–48 hs hábiles te escribimos para coordinar la charla de bienvenida y revisar tu código de vinculación.',
  },
  {
    value: 'en_curso',
    badge: 'En seguimiento',
    title: 'Lo tengo en trámite',
    desc: 'Ya hiciste la consulta médica y estás esperando la aprobación en el sistema.',
    nextText:
      'Adelantamos la entrevista informativa para que, apenas salga tu credencial, completes la vinculación sin demoras.',
  },
  {
    value: 'sin_tramite',
    badge: 'Desde cero',
    title: 'Todavía no inicié',
    desc: 'Querés entender los requisitos y empezar con orientación médica habilitada.',
    nextText:
      'Te contactamos para explicarte el paso a paso de la Ley 27.350 y acercarte profesionales habilitados.',
  },
];

const WIZARD_STEPS = [
  { num: 1, label: 'REPROCANN' },
  { num: 2, label: 'Identidad' },
  { num: 3, label: 'Contacto' },
  { num: 4, label: 'Resumen' },
];

export default function AsociarseV6() {
  const admin = useAdminOptional();
  const [searchParams, setSearchParams] = useSearchParams();
  const rawEstado = searchParams.get('estado');
  const validInitialEstado = REPROCANN_OPTIONS.some((o) => o.value === rawEstado)
    ? rawEstado
    : 'aprobado';

  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({
    reprocann: validInitialEstado,
    nombre: '',
    email: '',
    codigoArea: '',
    celular: '',
    consulta: '',
  });
  const [errorMsg, setErrorMsg] = useState('');
  const [status, setStatus] = useState('idle');

  useEffect(() => {
    document.title = 'Admisión Paso a Paso · Gekko Club Social';
  }, []);

  const currentOption =
    REPROCANN_OPTIONS.find((opt) => opt.value === formData.reprocann) || REPROCANN_OPTIONS[0];

  const progressPct = status === 'submitted' ? 100 : (step / WIZARD_STEPS.length) * 100;

  const handleSelectRepro = (value) => {
    setFormData((prev) => ({ ...prev, reprocann: value }));
    setSearchParams({ estado: value }, { replace: true });
    setErrorMsg('');
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setErrorMsg('');
    if (name === 'codigoArea' || name === 'celular') {
      setFormData((prev) => ({ ...prev, [name]: value.replace(/[^\d\s-]/g, '') }));
      return;
    }
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const validateAndAdvance = (nextStep) => {
    setErrorMsg('');

    if (step === 2 && nextStep > 2) {
      if (!formData.nombre.trim() || formData.nombre.trim().length < 2) {
        setErrorMsg('Ingresá tu nombre y apellido para continuar.');
        return;
      }
      if (!formData.email.trim() || !formData.email.includes('@')) {
        setErrorMsg('Ingresá un correo electrónico válido.');
        return;
      }
    }

    if (step === 3 && nextStep > 3) {
      if (!formData.codigoArea.trim() || !formData.celular.trim()) {
        setErrorMsg('Completá tu código de área y tu número de WhatsApp o celular.');
        return;
      }
    }

    setStep(nextStep);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (step < 4) {
      validateAndAdvance(step + 1);
      return;
    }

    setErrorMsg('');
    setStatus('submitting');

    const telefonoCompleto = [formData.codigoArea.trim(), formData.celular.trim()]
      .filter(Boolean)
      .join(' ');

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
          origen: '/v6/asociarse',
          consentimientoAceptado: true,
        });
        setStatus('submitted');
      } catch (err) {
        setErrorMsg(err?.message || 'No pudimos enviar la solicitud. Intentá nuevamente.');
        setStatus('idle');
      }
      return;
    }

    setTimeout(() => {
      const altaPayload = {
        nombre: formData.nombre.trim(),
        email: formData.email.trim(),
        telefono: telefonoCompleto || 'A confirmar',
        reprocann: reprocannEstado,
        motivoConsulta: formData.consulta.trim(),
        origen: 'Web /v6/asociarse',
      };
      if (admin?.solicitarAltaPortal) {
        admin.solicitarAltaPortal(altaPayload);
      } else {
        queuePendingAlta(altaPayload);
      }
      setStatus('submitted');
    }, 350);
  };

  const handleReset = () => {
    setFormData({
      reprocann: validInitialEstado,
      nombre: '',
      email: '',
      codigoArea: '',
      celular: '',
      consulta: '',
    });
    setStep(1);
    setErrorMsg('');
    setStatus('idle');
  };

  return (
    <div className="av6-root">
      {/* Barra de progreso lineal continua en el borde superior */}
      <div className="av6-progress-track" aria-hidden="true">
        <div className="av6-progress-fill" style={{ width: `${progressPct}%` }} />
      </div>

      {/* Header limpio */}
      <header className="av6-header">
        <div className="av6-header-inner">
          <Link to="/v6" className="av6-brand" aria-label="Volver a Gekko Club Social">
            <span className="av6-brand-badge">
              <GekkoMark size={18} color="#D4A359" />
            </span>
            <span className="av6-brand-copy">
              <strong>Gekko</strong>
              <span>Admisión · Ley 27.350</span>
            </span>
          </Link>

          <Link to="/v6" className="av6-back-link">
            ← Volver a la vitrina
          </Link>
        </div>
      </header>

      <main className="av6-main">
        <div className="av6-shell">
          {status !== 'submitted' && (
            <div className="av6-step-meta">
              <span className="av6-step-counter">
                Paso 0{step} de 0{WIZARD_STEPS.length}
              </span>
              <ol className="av6-step-dots" aria-label="Progreso del formulario">
                {WIZARD_STEPS.map((s) => {
                  const isCurrent = s.num === step;
                  const isDone = s.num < step;
                  return (
                    <li key={s.num}>
                      <button
                        type="button"
                        disabled={s.num > step}
                        className={`av6-step-chip ${isCurrent ? 'is-active' : ''} ${
                          isDone ? 'is-done' : ''
                        }`}
                        onClick={() => {
                          if (s.num < step) {
                            setErrorMsg('');
                            setStep(s.num);
                          }
                        }}
                      >
                        <span>0{s.num}</span>
                        <span>{s.label}</span>
                      </button>
                    </li>
                  );
                })}
              </ol>
            </div>
          )}

          <section className="av6-card" key={status === 'submitted' ? 'done' : `step-${step}`}>
            {status === 'submitted' ? (
              <div className="av6-success" role="status">
                <span className="av6-success-pill">Solicitud registrada</span>
                <h1>Gracias, {formData.nombre.trim().split(' ')[0] || 'gracias por escribirnos'}.</h1>
                <p className="av6-success-copy">
                  Recibimos tu solicitud con estado{' '}
                  <strong>{currentOption.title.toLowerCase()}</strong>. {currentOption.nextText}
                </p>

                <div className="av6-success-actions">
                  <Link to="/v6" className="av6-btn-primary">
                    Volver a Gekko
                  </Link>
                  <button type="button" className="av6-btn-ghost" onClick={handleReset}>
                    Enviar otra solicitud
                  </button>
                </div>
              </div>
            ) : (
              <form className="av6-form" onSubmit={handleSubmit} noValidate>
                {/* PASO 1 · SITUACIÓN REPROCANN */}
                {step === 1 && (
                  <div className="av6-pane">
                    <span className="av6-kicker">Punto de partida</span>
                    <h1 className="av6-title">¿Cuál es hoy tu situación con REPROCANN?</h1>
                    <p className="av6-lead">
                      Elegí tu estado actual para que adaptemos el acompañamiento desde el primer
                      contacto.
                    </p>

                    <div
                      className="av6-radio-stack"
                      role="radiogroup"
                      aria-label="Estado de tu trámite REPROCANN"
                    >
                      {REPROCANN_OPTIONS.map((opt) => {
                        const isSelected = formData.reprocann === opt.value;
                        return (
                          <button
                            key={opt.value}
                            type="button"
                            role="radio"
                            aria-checked={isSelected}
                            className={`av6-radio-card ${isSelected ? 'is-selected' : ''}`}
                            onClick={() => handleSelectRepro(opt.value)}
                          >
                            <div className="av6-radio-top">
                              <span className="av6-radio-badge">{opt.badge}</span>
                              <span className="av6-radio-indicator" aria-hidden="true" />
                            </div>
                            <strong>{opt.title}</strong>
                            <span>{opt.desc}</span>
                          </button>
                        );
                      })}
                    </div>

                    <div className="av6-actions is-end">
                      <button
                        type="button"
                        className="av6-btn-primary"
                        onClick={() => validateAndAdvance(2)}
                      >
                        Continuar →
                      </button>
                    </div>
                  </div>
                )}

                {/* PASO 2 · NOMBRE Y CORREO */}
                {step === 2 && (
                  <div className="av6-pane">
                    <span className="av6-kicker">Tus datos básicos</span>
                    <h1 className="av6-title">¿Cómo te llamás y cuál es tu correo?</h1>
                    <p className="av6-lead">
                      Usamos estos datos solo para responder tu solicitud de admisión (Ley 25.326).
                    </p>

                    <div className="av6-field-stack">
                      <div className="av6-field">
                        <label htmlFor="av6-nombre">Nombre y apellido *</label>
                        <input
                          id="av6-nombre"
                          name="nombre"
                          type="text"
                          autoComplete="name"
                          required
                          minLength={2}
                          placeholder="Ej. Sofía Martínez"
                          value={formData.nombre}
                          onChange={handleChange}
                          autoFocus
                        />
                      </div>

                      <div className="av6-field">
                        <label htmlFor="av6-email">Correo electrónico *</label>
                        <input
                          id="av6-email"
                          name="email"
                          type="email"
                          autoComplete="email"
                          required
                          placeholder="nombre@ejemplo.com"
                          value={formData.email}
                          onChange={handleChange}
                        />
                      </div>
                    </div>

                    {errorMsg && (
                      <p className="av6-error" role="alert">
                        {errorMsg}
                      </p>
                    )}

                    <div className="av6-actions">
                      <button
                        type="button"
                        className="av6-btn-ghost"
                        onClick={() => validateAndAdvance(1)}
                      >
                        ← Atrás
                      </button>
                      <button
                        type="button"
                        className="av6-btn-primary"
                        onClick={() => validateAndAdvance(3)}
                      >
                        Siguiente →
                      </button>
                    </div>
                  </div>
                )}

                {/* PASO 3 · WHATSAPP Y CONSULTA OPCIONAL */}
                {step === 3 && (
                  <div className="av6-pane">
                    <span className="av6-kicker">Contacto directo</span>
                    <h1 className="av6-title">¿A qué WhatsApp o teléfono te escribimos?</h1>
                    <p className="av6-lead">
                      Coordinamos una charla breve sin bots. Si querés sumar una consulta o franja
                      horaria, podés dejarla abajo.
                    </p>

                    <div className="av6-field-stack">
                      <div className="av6-phone-row">
                        <div className="av6-field">
                          <label htmlFor="av6-area">Cód. de área *</label>
                          <input
                            id="av6-area"
                            name="codigoArea"
                            type="tel"
                            inputMode="numeric"
                            required
                            placeholder="11"
                            value={formData.codigoArea}
                            onChange={handleChange}
                            autoFocus
                          />
                        </div>

                        <div className="av6-field">
                          <label htmlFor="av6-celular">WhatsApp / Celular *</label>
                          <input
                            id="av6-celular"
                            name="celular"
                            type="tel"
                            inputMode="numeric"
                            required
                            placeholder="5555-0000"
                            value={formData.celular}
                            onChange={handleChange}
                          />
                        </div>
                      </div>

                      <div className="av6-field">
                        <label htmlFor="av6-consulta">Consulta o preferencia horaria (opcional)</label>
                        <textarea
                          id="av6-consulta"
                          name="consulta"
                          rows={3}
                          placeholder="Ej. Prefiero que me contacten por la tarde o tengo una duda sobre el trámite..."
                          value={formData.consulta}
                          onChange={handleChange}
                        />
                      </div>
                    </div>

                    {errorMsg && (
                      <p className="av6-error" role="alert">
                        {errorMsg}
                      </p>
                    )}

                    <div className="av6-actions">
                      <button
                        type="button"
                        className="av6-btn-ghost"
                        onClick={() => validateAndAdvance(2)}
                      >
                        ← Atrás
                      </button>
                      <button
                        type="button"
                        className="av6-btn-primary"
                        onClick={() => validateAndAdvance(4)}
                      >
                        Revisar resumen →
                      </button>
                    </div>
                  </div>
                )}

                {/* PASO 4 · RESUMEN FINAL ANTES DE ENVIAR */}
                {step === 4 && (
                  <div className="av6-pane">
                    <span className="av6-kicker">Confirmación</span>
                    <h1 className="av6-title">Revisá tus datos antes de enviar.</h1>
                    <p className="av6-lead">{currentOption.nextText}</p>

                    <dl className="av6-summary">
                      <div className="av6-summary-row">
                        <div>
                          <dt>Situación REPROCANN</dt>
                          <dd>{currentOption.title}</dd>
                        </div>
                        <button type="button" className="av6-edit-link" onClick={() => setStep(1)}>
                          Editar
                        </button>
                      </div>

                      <div className="av6-summary-row">
                        <div>
                          <dt>Nombre y correo</dt>
                          <dd>
                            {formData.nombre} · {formData.email}
                          </dd>
                        </div>
                        <button type="button" className="av6-edit-link" onClick={() => setStep(2)}>
                          Editar
                        </button>
                      </div>

                      <div className="av6-summary-row">
                        <div>
                          <dt>WhatsApp / Teléfono</dt>
                          <dd>
                            {[formData.codigoArea, formData.celular].filter(Boolean).join(' ')}
                          </dd>
                        </div>
                        <button type="button" className="av6-edit-link" onClick={() => setStep(3)}>
                          Editar
                        </button>
                      </div>

                      {formData.consulta.trim() && (
                        <div className="av6-summary-row">
                          <div>
                            <dt>Consulta</dt>
                            <dd>{formData.consulta.trim()}</dd>
                          </div>
                          <button
                            type="button"
                            className="av6-edit-link"
                            onClick={() => setStep(3)}
                          >
                            Editar
                          </button>
                        </div>
                      )}
                    </dl>

                    <p className="av6-privacy">
                      Tus datos se utilizan únicamente para coordinar la entrevista de admisión
                      conforme a la Ley 25.326. No solicitamos DNI ni información clínica en esta
                      instancia web.
                    </p>

                    {errorMsg && (
                      <p className="av6-error" role="alert">
                        {errorMsg}
                      </p>
                    )}

                    <div className="av6-actions">
                      <button
                        type="button"
                        className="av6-btn-ghost"
                        onClick={() => validateAndAdvance(3)}
                      >
                        ← Atrás
                      </button>
                      <button
                        type="submit"
                        className="av6-btn-primary"
                        disabled={status === 'submitting'}
                      >
                        {status === 'submitting'
                          ? 'Enviando solicitud...'
                          : 'Enviar solicitud de admisión'}
                      </button>
                    </div>
                  </div>
                )}
              </form>
            )}
          </section>

          <LegalNoticeAccordion variant="warm" />

          <footer className="av6-footer">
            <span>Asociación Civil sin fines de lucro · Ley 27.350 · REPROCANN</span>
            <div className="av6-footer-links">
              <a href={WHATSAPP_URL} target="_blank" rel="noopener noreferrer">
                <WhatsAppGummyIcon size={15} />
                WhatsApp
              </a>
              <a href={INSTAGRAM_URL} target="_blank" rel="noopener noreferrer">
                <InstagramGummyIcon size={15} />
                {INSTAGRAM_HANDLE}
              </a>
            </div>
          </footer>
        </div>
      </main>
    </div>
  );
}
