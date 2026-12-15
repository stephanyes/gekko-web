import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { publicApi } from '../api/endpoints';
import { queuePendingAlta, useAdminOptional } from '../data/adminContext';
import { INSTAGRAM_HANDLE, INSTAGRAM_URL, IS_API_ENABLED, WHATSAPP_URL } from '../utils/siteConfig';
import { InstagramGummyIcon, WhatsAppGummyIcon } from '../components/GekkoIcons';
import LegalNoticeAccordion from '../components/LegalNoticeAccordion';
import './AsociarseV5.css';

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

const REPRO_CONTEXTS = [
  {
    value: 'aprobado',
    pill: 'Ya tengo REPROCANN aprobado',
    headline: 'Coordinemos tu vinculación con el club.',
    lead: 'Como ya contás con credencial vigente, en la entrevista inicial revisamos tu código de vinculación y te explicamos el estatuto y la cuota social.',
    nextHours: 'Te escribimos en 24–48 hs hábiles para coordinar una charla breve y revisar tu vinculación.',
    suggestions: [
      'Tengo mi código de vinculación listo',
      'Quiero consultar sobre la cuota social',
      'Prefiero coordinar entrevista por la tarde',
    ],
  },
  {
    value: 'en_curso',
    pill: 'Lo tengo en trámite',
    headline: 'Adelantemos tu entrevista mientras avanza el trámite.',
    lead: 'No hace falta esperar a que salga la aprobación para conocernos. Dejamos tu ingreso encaminado para vincular apenas se apruebe.',
    nextHours: 'Coordinamos una charla informativa previa para despejar dudas y dejar todo listo.',
    suggestions: [
      'Ya hice la consulta médica y espero aprobación',
      'Quiero saber cómo funciona la vinculación al aprobarse',
      'Prefiero que me contacten por WhatsApp',
    ],
  },
  {
    value: 'sin_tramite',
    pill: 'Todavía no inicié',
    headline: 'Te acompañamos desde el primer paso.',
    lead: 'Te explicamos en lenguaje claro cómo funciona la Ley 27.350 y te acercamos contacto con profesionales médicos habilitados para iniciar REPROCANN.',
    nextHours: 'Te contactamos para darte orientación clara y los canales para iniciar tu consulta médica.',
    suggestions: [
      'Necesito orientación para iniciar REPROCANN',
      'Busco turno con profesional médico habilitado',
      'Quiero conocer requisitos para asociarme',
    ],
  },
];

export default function AsociarseV5() {
  const admin = useAdminOptional();
  const [searchParams, setSearchParams] = useSearchParams();
  const paramEstado = searchParams.get('estado');
  const initialEstado = REPRO_CONTEXTS.some((c) => c.value === paramEstado)
    ? paramEstado
    : 'aprobado';

  const [formData, setFormData] = useState({
    reprocann: initialEstado,
    nombre: '',
    email: '',
    codigoArea: '',
    celular: '',
    consulta: '',
  });
  const [status, setStatus] = useState('idle');
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    document.title = 'Solicitar Admisión · Gekko Club Social';
  }, []);

  const currentContext =
    REPRO_CONTEXTS.find((c) => c.value === formData.reprocann) || REPRO_CONTEXTS[0];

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

  const handleAppendSuggestion = (text) => {
    setFormData((prev) => {
      const current = prev.consulta.trim();
      if (!current) return { ...prev, consulta: text };
      if (current.includes(text)) return prev;
      return { ...prev, consulta: `${current}. ${text}` };
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');

    if (!formData.nombre.trim() || formData.nombre.trim().length < 2) {
      setErrorMsg('Ingresá tu nombre y apellido para poder dirigirnos a vos.');
      return;
    }
    if (!formData.email.trim() || !formData.email.includes('@')) {
      setErrorMsg('Ingresá un correo electrónico válido.');
      return;
    }
    if (!formData.codigoArea.trim() || !formData.celular.trim()) {
      setErrorMsg('Completá tu código de área y número de WhatsApp / celular.');
      return;
    }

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
          origen: '/v5/asociarse',
          consentimientoAceptado: true,
        });
        setStatus('submitted');
      } catch (err) {
        setErrorMsg(err?.message || 'No pudimos enviar tu solicitud. Intentá nuevamente.');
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
        origen: 'Web /v5/asociarse',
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
    setFormData((prev) => ({
      reprocann: prev.reprocann,
      nombre: '',
      email: '',
      codigoArea: '',
      celular: '',
      consulta: '',
    }));
    setStatus('idle');
    setErrorMsg('');
  };

  return (
    <div className="av5-root">
      <header className="av5-header">
        <div className="av5-container av5-header-inner">
          <Link to="/v5" className="av5-brand" aria-label="Volver a Gekko Club Social">
            <span className="av5-brand-icon">
              <GekkoMark size={19} color="#D4A359" />
            </span>
            <span className="av5-brand-text">
              <strong>Gekko</strong>
              <span>Admisión · Ley 27.350</span>
            </span>
          </Link>

          <Link to="/v5" className="av5-back-link">
            ← Volver al club
          </Link>
        </div>
      </header>

      <main className="av5-main">
        <div className="av5-container">
          {/* Encabezado contextualizado según estado REPROCANN */}
          <section className="av5-intro" aria-labelledby="av5-title">
            <span className="av5-kicker">Solicitud de admisión · Asociación Civil</span>
            <h1 id="av5-title" className="av5-title">
              {currentContext.headline}
            </h1>
            <p className="av5-lead">{currentContext.lead}</p>

            {/* Selector rápido de situación REPROCANN */}
            <div className="av5-state-switcher" role="radiogroup" aria-label="Tu situación con REPROCANN">
              {REPRO_CONTEXTS.map((ctx) => {
                const isSelected = formData.reprocann === ctx.value;
                return (
                  <button
                    key={ctx.value}
                    type="button"
                    role="radio"
                    aria-checked={isSelected}
                    className={`av5-state-pill ${isSelected ? 'is-active' : ''}`}
                    onClick={() => handleSelectRepro(ctx.value)}
                  >
                    {ctx.pill}
                  </button>
                );
              })}
            </div>
          </section>

          <div className="av5-layout">
            {/* Columna principal: Formulario modular luminoso en 2 bloques claros */}
            <section className="av5-form-shell" aria-label="Formulario de solicitud de admisión">
              {status === 'submitted' ? (
                <div className="av5-success" role="status">
                  <span className="av5-success-pill">Solicitud registrada</span>
                  <h2>Gracias, {formData.nombre.trim().split(' ')[0] || 'gracias por escribirnos'}.</h2>
                  <p>
                    Recibimos tu solicitud con estado{' '}
                    <strong>{currentContext.pill.toLowerCase()}</strong>. {currentContext.nextHours}
                  </p>
                  <div className="av5-success-actions">
                    <Link to="/v5" className="av5-btn-primary">
                      Volver a Gekko
                    </Link>
                    <button type="button" className="av5-btn-secondary" onClick={handleReset}>
                      Enviar otra consulta
                    </button>
                  </div>
                </div>
              ) : (
                <form className="av5-form" onSubmit={handleSubmit} noValidate>
                  {/* Bloque 1: Datos de contacto */}
                  <fieldset className="av5-block">
                    <legend className="av5-block-legend">
                      <span>1</span> Tus datos de contacto
                    </legend>

                    <div className="av5-grid-2">
                      <div className="av5-field av5-span-2">
                        <label htmlFor="av5-nombre">Nombre y apellido *</label>
                        <input
                          id="av5-nombre"
                          name="nombre"
                          type="text"
                          autoComplete="name"
                          required
                          minLength={2}
                          placeholder="Ej. Sofía Martínez"
                          value={formData.nombre}
                          onChange={handleChange}
                        />
                      </div>

                      <div className="av5-field av5-span-2">
                        <label htmlFor="av5-email">Correo electrónico *</label>
                        <input
                          id="av5-email"
                          name="email"
                          type="email"
                          autoComplete="email"
                          required
                          placeholder="nombre@ejemplo.com"
                          value={formData.email}
                          onChange={handleChange}
                        />
                      </div>

                      <div className="av5-field">
                        <label htmlFor="av5-area">Cód. de área *</label>
                        <input
                          id="av5-area"
                          name="codigoArea"
                          type="tel"
                          inputMode="numeric"
                          required
                          placeholder="11"
                          value={formData.codigoArea}
                          onChange={handleChange}
                        />
                      </div>

                      <div className="av5-field">
                        <label htmlFor="av5-celular">WhatsApp / Celular *</label>
                        <input
                          id="av5-celular"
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
                  </fieldset>

                  {/* Bloque 2: Consulta opcional con chips contextuales */}
                  <fieldset className="av5-block">
                    <legend className="av5-block-legend">
                      <span>2</span> Contanos algo más (opcional)
                    </legend>

                    <div className="av5-suggestions" aria-label="Sugerencias rápidas">
                      {currentContext.suggestions.map((text) => (
                        <button
                          key={text}
                          type="button"
                          className="av5-suggestion-chip"
                          onClick={() => handleAppendSuggestion(text)}
                        >
                          + {text}
                        </button>
                      ))}
                    </div>

                    <div className="av5-field">
                      <label htmlFor="av5-consulta">Consulta o preferencia horaria</label>
                      <textarea
                        id="av5-consulta"
                        name="consulta"
                        rows={3}
                        placeholder="Ej. Prefiero que me escriban por la tarde, o tengo una duda sobre el trámite..."
                        value={formData.consulta}
                        onChange={handleChange}
                      />
                    </div>
                  </fieldset>

                  {errorMsg && (
                    <div className="av5-error" role="alert">
                      {errorMsg}
                    </div>
                  )}

                  <div className="av5-submit-row">
                    <button
                      type="submit"
                      className="av5-btn-primary"
                      disabled={status === 'submitting'}
                    >
                      {status === 'submitting' ? 'Enviando solicitud...' : 'Enviar solicitud de admisión'}
                    </button>
                    <p className="av5-privacy-note">
                      Tus datos se usan exclusivamente para coordinar tu admisión (Ley 25.326). No
                      pedimos DNI ni información clínica en este paso.
                    </p>
                  </div>
                </form>
              )}
            </section>

            {/* Columna lateral editorial: Qué pasa después + canales directos */}
            <aside className="av5-aside" aria-label="Información sobre el proceso">
              <div className="av5-aside-card">
                <span className="av5-aside-label">Qué pasa después de enviar</span>
                <p className="av5-aside-copy">{currentContext.nextHours}</p>

                <ul className="av5-aside-list">
                  <li>
                    <strong>Trato humano y privado</strong>
                    <span>Respondemos de lunes a viernes sin bots ni formularios eternos.</span>
                  </li>
                  <li>
                    <strong>Asociación Civil sin fines de lucro</strong>
                    <span>Actividad enmarcada en Ley Nacional 27.350 y REPROCANN.</span>
                  </li>
                  <li>
                    <strong>Cero compromisos previos</strong>
                    <span>Primero charlamos, despejamos tus dudas y después decidís sumarte.</span>
                  </li>
                </ul>
              </div>

              <div className="av5-aside-direct">
                <span className="av5-aside-label">¿Preferís escribirnos antes?</span>
                <div className="av5-social-stack">
                  <a
                    href={WHATSAPP_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="av5-social-link"
                  >
                    <WhatsAppGummyIcon size={17} />
                    <span>WhatsApp institucional ↗</span>
                  </a>
                  <a
                    href={INSTAGRAM_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="av5-social-link"
                  >
                    <InstagramGummyIcon size={17} />
                    <span>{INSTAGRAM_HANDLE} ↗</span>
                  </a>
                </div>
              </div>
              <LegalNoticeAccordion variant="warm" />
            </aside>
          </div>
        </div>
      </main>
    </div>
  );
}
