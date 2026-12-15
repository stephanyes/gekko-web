import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { publicApi } from '../api/endpoints';
import { queuePendingAlta, useAdminOptional } from '../data/adminContext';
import { INSTAGRAM_HANDLE, INSTAGRAM_URL, IS_API_ENABLED, WHATSAPP_URL } from '../utils/siteConfig';
import { InstagramGummyIcon, WhatsAppGummyIcon } from '../components/GekkoIcons';
import LegalNoticeAccordion from '../components/LegalNoticeAccordion';
import './AsociarseV3.css';

function GekkoDropletMark({ size = 20 }) {
  return (
    <svg width={size} height={size} viewBox="40 30 190 245" fill="none" aria-hidden="true">
      <path
        fill="#D4A359"
        d="M103.6,72.3c9.1-10.5,19.2-20.4,30.3-29.8,26.7,22.6,48.7,49.1,66.1,79.5,10.1,17.6,19.1,37.7,19.7,57.9.6,19.6-7.6,39.8-20.7,54.4-16.1,18-39.4,29.7-63.9,29.8-14.3,0-22-6.6-17.1-21.5,3.5-10.7,9.3-23.6,16.9-31.5,8.2-8.5,23.1-16.8,35.4-14.6,2.5,1.6,4.1,2.5,4.8,2.8,7.8,2.9,16.6-1.7,16.2-10.7-.4-10.4-13.3-15.4-20.6-7.5-.8.8-1.6,1.7-2.4,2.7-.6.7-1.3,1.2-2.2,1.6-3.2,1.3-6.8,1.8-10.8,1.5-4.7-.4-8.2-3.9-6.3-8.7.9-2.3,2.3-4.7,4.1-7.2,2.7-3.7,6.1-7.8,10.1-12.4,1.2-1.3,2.4-2.3,3.8-3,3.2-.7,5.7-.9,7.9-2.2,12.9-8.2.5-27.4-12-19.6-3.9,2.5-5.8,6.1-5.5,10.9.3,4.5-1.5,6.7-4.5,10.6-2.4,3.1-11.1,14.4-15.8,14.4-7.6,0-6-16-5.6-21,.3-3.2,1.3-6,3.2-8.2,1.5-1.8,2.5-3.3,2.9-4.3,3.2-8.1-3.6-16.7-12.3-15.6-7.5.9-12.3,9.3-8.5,16.1.3.6,1.4,2.1,4,5.3.6,1.6.6,3.3.6,5.9,0,5.5-.7,20.2-5.4,23.5-5.5,3.8-15.5-4.6-15.6-10.4,0-1.2-.1-2.7-.3-4.3-1.8-5.6-5.4-8.7-10.7-9.3-13.9-1.6-17.5,19.8-3.4,22.4,4.4.8,7.1,1.5,10,4.5,1.9,1.9,3.7,4.2,5.3,6.8,9.5,15.3,1.5,31.5-12.8,40-11.4,6.7-23.7,4.7-31.2-5.9-7.5-10.5-10.7-25.5-10-37.5.5-8.1,2.4-16.5,5.7-25.3,11.2-29.4,29.6-55.9,50.6-80.1Z"
      />
    </svg>
  );
}

const REPROCANN_PATHS = [
  {
    value: 'aprobado',
    tag: 'Camino directo',
    title: 'Ya tengo REPROCANN aprobado',
    summary: 'Tengo credencial vigente y quiero vincularme con la asociación.',
    guidance:
      'En la charla de bienvenida revisamos tu código de vinculación, te contamos cómo funciona la cuota social y activamos tu ingreso sin demoras.',
  },
  {
    value: 'en_curso',
    tag: 'Seguimiento',
    title: 'Mi trámite está en curso',
    summary: 'Ya inicié el registro y estoy esperando aprobación.',
    guidance:
      'Podemos adelantar tu entrevista de admisión para que, apenas salga la aprobación, quedes vinculado directamente al club.',
  },
  {
    value: 'sin_tramite',
    tag: 'Acompañamiento',
    title: 'Todavía no inicié el trámite',
    summary: 'Necesito orientación médica y pasos claros para empezar.',
    guidance:
      'No te preocupes: te explicamos todo desde cero y te ponemos en contacto con profesionales de la salud que acompañan el proceso.',
  },
];

const STEPS = [
  { id: 1, label: 'Tu situación' },
  { id: 2, label: 'Tus datos' },
  { id: 3, label: 'Confirmación' },
];

export default function AsociarseV3() {
  const admin = useAdminOptional();
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({
    reprocann: 'aprobado',
    nombre: '',
    codigoArea: '',
    celular: '',
    email: '',
    consulta: '',
  });
  const [stepError, setStepError] = useState('');
  const [status, setStatus] = useState('idle');

  useEffect(() => {
    document.title = 'Solicitar Admisión · Gekko Club Social';
  }, []);

  const selectedPath =
    REPROCANN_PATHS.find((item) => item.value === formData.reprocann) || REPROCANN_PATHS[0];

  const handleChange = (e) => {
    const { name, value } = e.target;
    setStepError('');
    if (name === 'codigoArea' || name === 'celular') {
      setFormData((prev) => ({ ...prev, [name]: value.replace(/[^\d\s-]/g, '') }));
      return;
    }
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const goToStep = (nextStep) => {
    setStepError('');
    if (nextStep === 3) {
      if (!formData.nombre.trim()) {
        setStepError('Ingresá tu nombre y apellido para continuar.');
        return;
      }
      if (!formData.email.trim() || !formData.email.includes('@')) {
        setStepError('Ingresá un correo electrónico válido.');
        return;
      }
      if (!formData.celular.trim()) {
        setStepError('Ingresá un número de WhatsApp o teléfono para poder contactarte.');
        return;
      }
    }
    setStep(nextStep);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStepError('');
    setStatus('submitting');

    const telefonoCompleto = [formData.codigoArea, formData.celular]
      .filter(Boolean)
      .join(' ')
      .trim();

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
          origen: '/v3/asociarse',
          consentimientoAceptado: true,
        });
        setStatus('submitted');
      } catch (err) {
        setStepError(err?.message || 'No pudimos enviar la solicitud. Intentá nuevamente.');
        setStatus('idle');
      }
      return;
    }

    setTimeout(() => {
      const altaPayload = {
        nombre: formData.nombre,
        email: formData.email,
        telefono: telefonoCompleto || 'A confirmar',
        reprocann: reprocannEstado,
        motivoConsulta: formData.consulta,
        origen: 'Web /v3/asociarse',
      };
      if (admin?.solicitarAltaPortal) {
        admin.solicitarAltaPortal(altaPayload);
      } else {
        queuePendingAlta(altaPayload);
      }
      setStatus('submitted');
    }, 400);
  };

  const resetFlow = () => {
    setFormData({
      reprocann: 'aprobado',
      nombre: '',
      codigoArea: '',
      celular: '',
      email: '',
      consulta: '',
    });
    setStep(1);
    setStepError('');
    setStatus('idle');
  };

  return (
    <div className="av3-root">
      <header className="av3-header">
        <div className="av3-header-container av3-header-inner">
          <Link to="/v3" className="av3-brand" aria-label="Volver a Gekko Club Social">
            <span className="av3-brand-badge">
              <GekkoDropletMark size={20} />
            </span>
            <span>
              <span className="av3-brand-name">Gekko Club Social</span>
              <span className="av3-brand-sub">Asociación Civil · Ley 27.350</span>
            </span>
          </Link>

          <Link to="/v3" className="av3-back-link">
            ← Volver al recorrido
          </Link>
        </div>
      </header>

      <main className="av3-main">
        <div className="av3-container">
          {status !== 'submitted' && (
            <nav className="av3-stepper" aria-label="Pasos de solicitud">
              {STEPS.map((s) => {
                const isActive = step === s.id;
                const isDone = step > s.id;
                return (
                  <button
                    key={s.id}
                    type="button"
                    disabled={s.id > step}
                    className={`av3-step-pill ${isActive ? 'is-active' : ''} ${
                      isDone ? 'is-done' : ''
                    }`}
                    onClick={() => {
                      if (s.id < step) setStep(s.id);
                    }}
                  >
                    <span className="av3-step-index">0{s.id}</span>
                    <span>{s.label}</span>
                  </button>
                );
              })}
            </nav>
          )}

          <section className="av3-stage" key={status === 'submitted' ? 'done' : `step-${step}`}>
            {status === 'submitted' ? (
              <div className="av3-success">
                <span className="av3-success-badge">Solicitud recibida</span>
                <h2>Gracias por escribirnos, {formData.nombre.split(' ')[0] || 'socio'}.</h2>
                <p>
                  Ya recibimos tu solicitud de admisión ({selectedPath.title.toLowerCase()}). Alguien
                  del equipo de Gekko se va a comunicar con vos por WhatsApp o correo para coordinar
                  la charla de bienvenida.
                </p>
                <div className="av3-success-actions">
                  <Link to="/v3" className="av3-btn-primary">
                    Volver al inicio
                  </Link>
                  <button type="button" className="av3-back-link" onClick={resetFlow}>
                    Enviar otra solicitud
                  </button>
                </div>
              </div>
            ) : step === 1 ? (
              <div>
                <span className="av3-eyebrow">
                  <span className="av3-eyebrow-dot" aria-hidden="true" />
                  Paso 01 de 03 · Admisión comunitaria
                </span>
                <h1 className="av3-title">
                  ¿Cómo está hoy tu situación con <em>REPROCANN?</em>
                </h1>
                <p className="av3-lead">
                  Elegí la opción que mejor te describe para que te acompañemos con el camino
                  correcto desde el primer mensaje.
                </p>

                <div className="av3-path-grid" role="radiogroup" aria-label="Situación REPROCANN">
                  {REPROCANN_PATHS.map((path) => {
                    const isSelected = formData.reprocann === path.value;
                    return (
                      <button
                        key={path.value}
                        type="button"
                        role="radio"
                        aria-checked={isSelected}
                        className={`av3-path-card ${isSelected ? 'is-selected' : ''}`}
                        onClick={() =>
                          setFormData((prev) => ({ ...prev, reprocann: path.value }))
                        }
                      >
                        <span className="av3-path-tag">{path.tag}</span>
                        <strong>{path.title}</strong>
                        <span>{path.summary}</span>
                      </button>
                    );
                  })}
                </div>

                <div className="av3-guidance-box">
                  <strong>Qué hacemos en este caso:</strong> {selectedPath.guidance}
                </div>

                <div className="av3-actions">
                  <Link to="/v3" className="av3-back-link">
                    Cancelar
                  </Link>
                  <button
                    type="button"
                    className="av3-btn-primary"
                    onClick={() => goToStep(2)}
                  >
                    Continuar con mis datos →
                  </button>
                </div>
              </div>
            ) : step === 2 ? (
              <div>
                <span className="av3-eyebrow">
                  <span className="av3-eyebrow-dot" aria-hidden="true" />
                  Paso 02 de 03 · Contacto personal
                </span>
                <h1 className="av3-title">
                  ¿Cómo preferís que te <em>contactemos?</em>
                </h1>
                <p className="av3-lead">
                  Usamos estos datos únicamente para responder tu solicitud de ingreso bajo
                  confidencialidad (Ley 25.326).
                </p>

                <div className="av3-inputs-grid">
                  <div className="av3-field">
                    <label htmlFor="av3-nombre">Nombre y apellido</label>
                    <input
                      id="av3-nombre"
                      name="nombre"
                      type="text"
                      autoComplete="name"
                      placeholder="Ej. Sofía Martínez"
                      value={formData.nombre}
                      onChange={handleChange}
                    />
                  </div>

                  <div className="av3-field">
                    <label htmlFor="av3-email">Correo electrónico</label>
                    <input
                      id="av3-email"
                      name="email"
                      type="email"
                      autoComplete="email"
                      placeholder="nombre@ejemplo.com"
                      value={formData.email}
                      onChange={handleChange}
                    />
                  </div>

                  <div className="av3-row-2">
                    <div className="av3-field">
                      <label htmlFor="av3-area">Cód. área</label>
                      <input
                        id="av3-area"
                        name="codigoArea"
                        type="tel"
                        inputMode="numeric"
                        placeholder="11"
                        value={formData.codigoArea}
                        onChange={handleChange}
                      />
                    </div>
                    <div className="av3-field">
                      <label htmlFor="av3-celular">Teléfono / WhatsApp</label>
                      <input
                        id="av3-celular"
                        name="celular"
                        type="tel"
                        inputMode="tel"
                        placeholder="1234-5678"
                        value={formData.celular}
                        onChange={handleChange}
                      />
                    </div>
                  </div>
                </div>

                {stepError && (
                  <div className="av3-error" role="alert">
                    {stepError}
                  </div>
                )}

                <div className="av3-actions">
                  <button
                    type="button"
                    className="av3-back-link"
                    onClick={() => goToStep(1)}
                  >
                    ← Volver al paso anterior
                  </button>
                  <button
                    type="button"
                    className="av3-btn-primary"
                    onClick={() => goToStep(3)}
                  >
                    Revisar y confirmar →
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit}>
                <span className="av3-eyebrow">
                  <span className="av3-eyebrow-dot" aria-hidden="true" />
                  Paso 03 de 03 · Confirmación
                </span>
                <h1 className="av3-title">
                  Revisá tu ficha y <em>enviá la solicitud.</em>
                </h1>
                <p className="av3-lead">
                  Si querés contarnos alguna duda puntual antes de la charla, podés sumarla abajo.
                </p>

                <div className="av3-summary-card">
                  <div className="av3-summary-item">
                    <span>Situación REPROCANN</span>
                    <strong>{selectedPath.title}</strong>
                  </div>
                  <div className="av3-summary-item">
                    <span>Nombre</span>
                    <strong>{formData.nombre}</strong>
                  </div>
                  <div className="av3-summary-item">
                    <span>Contacto</span>
                    <strong>
                      {[formData.codigoArea, formData.celular].filter(Boolean).join(' ')} ·{' '}
                      {formData.email}
                    </strong>
                  </div>
                </div>

                <div className="av3-field" style={{ marginBottom: '1.5rem' }}>
                  <label htmlFor="av3-consulta">Tu consulta o comentario (opcional)</label>
                  <textarea
                    id="av3-consulta"
                    name="consulta"
                    placeholder="Ej. Horario preferido para hablar o cualquier consulta sobre el ingreso."
                    value={formData.consulta}
                    onChange={handleChange}
                  />
                </div>

                {stepError && (
                  <div className="av3-error" role="alert">
                    {stepError}
                  </div>
                )}

                <div className="av3-actions">
                  <button
                    type="button"
                    className="av3-back-link"
                    onClick={() => goToStep(2)}
                  >
                    ← Editar datos
                  </button>
                  <button
                    type="submit"
                    className="av3-btn-primary"
                    disabled={status === 'submitting'}
                  >
                    {status === 'submitting'
                      ? 'Enviando solicitud...'
                      : 'Enviar solicitud de admisión'}
                  </button>
                </div>

                <p className="av3-privacy-note">
                  Al enviar autorizás a Gekko Club Social a contactarte únicamente para gestionar tu
                  solicitud de ingreso conforme a la Ley 25.326.
                </p>
              </form>
            )}
          </section>

          <aside className="av3-direct-bar" aria-label="Canales directos">
            <p>
              <strong>¿Preferís hablar directo?</strong> También respondemos consultas de admisión
              por nuestros canales oficiales.
            </p>
            <div className="av3-direct-links">
              <a
                href={WHATSAPP_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="av3-channel-btn"
              >
                <WhatsAppGummyIcon size={16} />
                WhatsApp
              </a>
              <a
                href={INSTAGRAM_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="av3-channel-btn"
              >
                <InstagramGummyIcon size={16} />
                {INSTAGRAM_HANDLE}
              </a>
            </div>
          </aside>
        </div>
      </main>

      <footer className="av3-footer">
        <div className="av3-header-container" style={{ marginBottom: '0.85rem' }}>
          <LegalNoticeAccordion variant="dark" />
        </div>
        <div className="av3-header-container av3-footer-inner">
          <span>Gekko Club Social · Asociación Civil sin fines de lucro (Ley 27.350)</span>
          <span>Datos protegidos bajo Ley 25.326 · CABA</span>
        </div>
      </footer>
    </div>
  );
}
