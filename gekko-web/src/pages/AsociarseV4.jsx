import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { publicApi } from '../api/endpoints';
import { queuePendingAlta, useAdminOptional } from '../data/adminContext';
import { INSTAGRAM_HANDLE, INSTAGRAM_URL, IS_API_ENABLED, WHATSAPP_URL } from '../utils/siteConfig';
import { InstagramGummyIcon, WhatsAppGummyIcon } from '../components/GekkoIcons';
import LegalNoticeAccordion from '../components/LegalNoticeAccordion';
import salasMacroBackdrop from '../assets/v4/v4_salas_macro_backdrop.webp';
import './AsociarseV4.css';

function GekkoDropletMark({ size = 20, color = '#C8E05A' }) {
  return (
    <svg width={size} height={size} viewBox="40 30 190 245" fill="none" aria-hidden="true">
      <path
        fill={color}
        d="M103.6,72.3c9.1-10.5,19.2-20.4,30.3-29.8,26.7,22.6,48.7,49.1,66.1,79.5,10.1,17.6,19.1,37.7,19.7,57.9.6,19.6-7.6,39.8-20.7,54.4-16.1,18-39.4,29.7-63.9,29.8-14.3,0-22-6.6-17.1-21.5,3.5-10.7,9.3-23.6,16.9-31.5,8.2-8.5,23.1-16.8,35.4-14.6,2.5,1.6,4.1,2.5,4.8,2.8,7.8,2.9,16.6-1.7,16.2-10.7-.4-10.4-13.3-15.4-20.6-7.5-.8.8-1.6,1.7-2.4,2.7-.6.7-1.3,1.2-2.2,1.6-3.2,1.3-6.8,1.8-10.8,1.5-4.7-.4-8.2-3.9-6.3-8.7.9-2.3,2.3-4.7,4.1-7.2,2.7-3.7,6.1-7.8,10.1-12.4,1.2-1.3,2.4-2.3,3.8-3,3.2-.7,5.7-.9,7.9-2.2,12.9-8.2.5-27.4-12-19.6-3.9,2.5-5.8,6.1-5.5,10.9.3,4.5-1.5,6.7-4.5,10.6-2.4,3.1-11.1,14.4-15.8,14.4-7.6,0-6-16-5.6-21,.3-3.2,1.3-6,3.2-8.2,1.5-1.8,2.5-3.3,2.9-4.3,3.2-8.1-3.6-16.7-12.3-15.6-7.5.9-12.3,9.3-8.5,16.1.3.6,1.4,2.1,4,5.3.6,1.6.6,3.3.6,5.9,0,5.5-.7,20.2-5.4,23.5-5.5,3.8-15.5-4.6-15.6-10.4,0-1.2-.1-2.7-.3-4.3-1.8-5.6-5.4-8.7-10.7-9.3-13.9-1.6-17.5,19.8-3.4,22.4,4.4.8,7.1,1.5,10,4.5,1.9,1.9,3.7,4.2,5.3,6.8,9.5,15.3,1.5,31.5-12.8,40-11.4,6.7-23.7,4.7-31.2-5.9-7.5-10.5-10.7-25.5-10-37.5.5-8.1,2.4-16.5,5.7-25.3,11.2-29.4,29.6-55.9,50.6-80.1Z"
      />
    </svg>
  );
}

const ROUTES = [
  {
    value: 'aprobado',
    code: 'RUTA A',
    title: 'Ya tengo REPROCANN aprobado',
    short: 'Credencial vigente lista para vincular',
    nextMilestone: 'Charla de bienvenida + validación de código de vinculación',
  },
  {
    value: 'en_curso',
    code: 'RUTA B',
    title: 'Mi trámite está en curso',
    short: 'Registro iniciado esperando aprobación',
    nextMilestone: 'Entrevista informativa anticipada + vinculación al aprobarse',
  },
  {
    value: 'sin_tramite',
    code: 'RUTA C',
    title: 'Todavía no inicié el trámite',
    short: 'Necesito orientación médica desde cero',
    nextMilestone: 'Guía inicial + contacto con profesionales médicos habilitados',
  },
];

const STEPS = [
  { id: 1, label: '01 · Ruta' },
  { id: 2, label: '02 · Contacto' },
  { id: 3, label: '03 · Pase' },
];

export default function AsociarseV4() {
  const admin = useAdminOptional();
  const [searchParams] = useSearchParams();
  const initialState = searchParams.get('estado');
  const validInitial = ROUTES.some((r) => r.value === initialState) ? initialState : 'aprobado';

  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({
    reprocann: validInitial,
    nombre: '',
    telefono: '',
    email: '',
    consulta: '',
  });
  const [error, setError] = useState('');
  const [status, setStatus] = useState('idle');

  useEffect(() => {
    document.title = 'Pase de Admisión · Gekko Club Social';
  }, []);

  const selectedRoute = ROUTES.find((r) => r.value === formData.reprocann) || ROUTES[0];

  const handleChange = (e) => {
    const { name, value } = e.target;
    setError('');
    if (name === 'telefono') {
      setFormData((prev) => ({ ...prev, telefono: value.replace(/[^\d\s+-]/g, '') }));
      return;
    }
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const goToStep = (next) => {
    setError('');
    if (next === 3) {
      if (!formData.nombre.trim()) {
        setError('Ingresá tu nombre y apellido para emitir tu solicitud.');
        return;
      }
      if (!formData.email.trim() || !formData.email.includes('@')) {
        setError('Ingresá un correo electrónico válido.');
        return;
      }
      if (!formData.telefono.trim()) {
        setError('Ingresá un número de WhatsApp o teléfono de contacto.');
        return;
      }
    }
    setStep(next);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setStatus('submitting');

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
          telefono: formData.telefono.trim() || '11 0000-0000',
          tieneReprocann: formData.reprocann === 'aprobado',
          reprocannEstado,
          motivoConsulta: formData.consulta.trim() || undefined,
          planSugeridoId: 'equilibrio-30',
          origen: '/v4/asociarse',
          consentimientoAceptado: true,
        });
        setStatus('submitted');
      } catch (err) {
        setError(err?.message || 'No pudimos enviar la solicitud. Intentá nuevamente.');
        setStatus('idle');
      }
      return;
    }

    setTimeout(() => {
      const payload = {
        nombre: formData.nombre.trim(),
        email: formData.email.trim(),
        telefono: formData.telefono.trim() || 'A confirmar',
        reprocann: reprocannEstado,
        motivoConsulta: formData.consulta.trim(),
        origen: 'Web /v4/asociarse',
      };
      if (admin?.solicitarAltaPortal) {
        admin.solicitarAltaPortal(payload);
      } else {
        queuePendingAlta(payload);
      }
      setStatus('submitted');
    }, 350);
  };

  const resetAll = () => {
    setFormData({
      reprocann: 'aprobado',
      nombre: '',
      telefono: '',
      email: '',
      consulta: '',
    });
    setStep(1);
    setError('');
    setStatus('idle');
  };

  return (
    <div className="av4-root">
      <div
        className="av4-ambient-bg"
        style={{ backgroundImage: `url(${salasMacroBackdrop})` }}
        aria-hidden="true"
      />
      <div className="av4-ambient-vignette" aria-hidden="true" />

      {/* Compact Institutional Top Bar */}
      <header className="av4-header">
        <div className="av4-header-inner">
          <Link to="/v4" className="av4-brand">
            <GekkoDropletMark size={20} color="#C8E05A" />
            <span className="av4-brand-word">Gekko</span>
            <span className="av4-brand-tag">ADMISIÓN · LEY 27.350</span>
          </Link>

          <Link to="/v4" className="av4-back-link">
            ← Volver a la portada
          </Link>
        </div>
      </header>

      {/* Single-Viewport Admission Pass Shell */}
      <main className="av4-main">
        <div className="av4-pass-shell">
          {/* Left Compact Live Darkroom Pass (clean architectural slate, zero muddy text overlap) */}
          <aside className="av4-pass-card" aria-label="Resumen vivo de tu solicitud">
            <div className="av4-pass-content">
              <div className="av4-pass-top">
                <span className="av4-pass-mono">PASE DE ADMISIÓN · REPROCANN</span>
                <span className="av4-pass-status">
                  {status === 'submitted' ? 'RECIBIDO' : selectedRoute.code}
                </span>
              </div>

              <div className="av4-pass-body">
                <h1 className="av4-pass-title">
                  {formData.nombre.trim() ? (
                    <>
                      Hola, <em>{formData.nombre.trim().split(' ')[0]}</em>
                    </>
                  ) : (
                    <>
                      Tu ingreso a <em>Gekko</em>
                    </>
                  )}
                </h1>
                <p className="av4-pass-sub">{selectedRoute.title}</p>

                <div className="av4-pass-divider" />

                <dl className="av4-pass-specs">
                  <div>
                    <dt>Próximo hito</dt>
                    <dd>{selectedRoute.nextMilestone}</dd>
                  </div>
                  <div>
                    <dt>Privacidad</dt>
                    <dd>No pedimos DNI ni datos clínicos en esta etapa.</dd>
                  </div>
                  <div>
                    <dt>Marco legal</dt>
                    <dd>Asociación Civil sin fines de lucro · Ley 27.350</dd>
                  </div>
                </dl>
              </div>

              <div className="av4-pass-foot">
                <span>RESPUESTA EN 24–48 HS HÁBILES</span>
                <a href={WHATSAPP_URL} target="_blank" rel="noopener noreferrer">
                  WhatsApp ↗
                </a>
              </div>
            </div>
          </aside>

          {/* Right Compact 3-Step Assistant */}
          <section className="av4-wizard" aria-label="Asistente de admisión">
            {status === 'submitted' ? (
              <div className="av4-success">
                <span className="av4-success-badge">SOLICITUD REGISTRADA</span>
                <h2>Recibimos tu solicitud de admisión</h2>
                <p>
                  Nuestro equipo revisará tu estado (<strong>{selectedRoute.title}</strong>) y se
                  pondrá en contacto por WhatsApp o correo para coordinar la entrevista de
                  bienvenida.
                </p>
                <div className="av4-success-actions">
                  <Link to="/v4" className="av4-btn-primary">
                    Volver al inicio
                  </Link>
                  <button type="button" className="av4-btn-secondary" onClick={resetAll}>
                    Cargar otra consulta
                  </button>
                </div>
              </div>
            ) : (
              <>
                <div className="av4-stepper" role="tablist" aria-label="Pasos de admisión">
                  {STEPS.map((s) => (
                    <button
                      key={s.id}
                      type="button"
                      role="tab"
                      aria-selected={step === s.id}
                      className={`av4-step-pill ${step === s.id ? 'is-active' : ''} ${step > s.id ? 'is-done' : ''}`}
                      onClick={() => {
                        if (s.id < step) setStep(s.id);
                      }}
                    >
                      {s.label}
                    </button>
                  ))}
                </div>

                <form className="av4-form" onSubmit={handleSubmit} noValidate>
                  {step === 1 && (
                    <div className="av4-step-pane">
                      <h2 className="av4-pane-title">¿En qué estado está tu REPROCANN?</h2>
                      <div className="av4-route-list">
                        {ROUTES.map((route) => {
                          const active = formData.reprocann === route.value;
                          return (
                            <label
                              key={route.value}
                              className={`av4-route-option ${active ? 'is-selected' : ''}`}
                            >
                              <input
                                type="radio"
                                name="reprocann"
                                value={route.value}
                                checked={active}
                                onChange={handleChange}
                              />
                              <span className="av4-route-opt-code">{route.code}</span>
                              <span className="av4-route-opt-main">
                                <strong>{route.title}</strong>
                                <em>{route.short}</em>
                              </span>
                            </label>
                          );
                        })}
                      </div>

                      <div className="av4-pane-actions">
                        <button
                          type="button"
                          className="av4-btn-primary"
                          onClick={() => goToStep(2)}
                        >
                          Continuar →
                        </button>
                      </div>
                    </div>
                  )}

                  {step === 2 && (
                    <div className="av4-step-pane">
                      <h2 className="av4-pane-title">Tus datos para coordinar la entrevista</h2>

                      <div className="av4-fields-grid">
                        <label className="av4-field is-full">
                          <span>Nombre y apellido *</span>
                          <input
                            type="text"
                            name="nombre"
                            value={formData.nombre}
                            onChange={handleChange}
                            placeholder="Ej. Sofía Méndez"
                            autoComplete="name"
                            required
                          />
                        </label>

                        <label className="av4-field">
                          <span>Correo electrónico *</span>
                          <input
                            type="email"
                            name="email"
                            value={formData.email}
                            onChange={handleChange}
                            placeholder="sofia@ejemplo.com"
                            autoComplete="email"
                            required
                          />
                        </label>

                        <label className="av4-field">
                          <span>WhatsApp / Teléfono *</span>
                          <input
                            type="tel"
                            name="telefono"
                            value={formData.telefono}
                            onChange={handleChange}
                            placeholder="11 5555-0000"
                            autoComplete="tel"
                            required
                          />
                        </label>

                        <label className="av4-field is-full">
                          <span>Consulta breve (opcional)</span>
                          <input
                            type="text"
                            name="consulta"
                            value={formData.consulta}
                            onChange={handleChange}
                            placeholder="Ej. Horario preferido o duda sobre la vinculación"
                          />
                        </label>
                      </div>

                      {error && (
                        <p className="av4-error" role="alert">
                          {error}
                        </p>
                      )}

                      <div className="av4-pane-actions">
                        <button
                          type="button"
                          className="av4-btn-secondary"
                          onClick={() => setStep(1)}
                        >
                          ← Atrás
                        </button>
                        <button
                          type="button"
                          className="av4-btn-primary"
                          onClick={() => goToStep(3)}
                        >
                          Revisar pase →
                        </button>
                      </div>
                    </div>
                  )}

                  {step === 3 && (
                    <div className="av4-step-pane">
                      <h2 className="av4-pane-title">Confirmá tu solicitud institucional</h2>

                      <div className="av4-review-box">
                        <div>
                          <span>Estado REPROCANN</span>
                          <strong>{selectedRoute.title}</strong>
                        </div>
                        <div>
                          <span>Nombre</span>
                          <strong>{formData.nombre}</strong>
                        </div>
                        <div>
                          <span>Contacto</span>
                          <strong>
                            {formData.email} · {formData.telefono}
                          </strong>
                        </div>
                        {formData.consulta.trim() && (
                          <div>
                            <span>Nota</span>
                            <strong>{formData.consulta.trim()}</strong>
                          </div>
                        )}
                      </div>

                      <p className="av4-legal-note">
                        Al enviar, solicitás una entrevista informativa de admisión como socio en
                        Gekko Club Social (Asociación Civil bajo Ley 27.350). Tus datos se tratan
                        bajo Ley 25.326 exclusivamente para coordinar tu ingreso.
                      </p>

                      {error && (
                        <p className="av4-error" role="alert">
                          {error}
                        </p>
                      )}

                      <div className="av4-pane-actions">
                        <button
                          type="button"
                          className="av4-btn-secondary"
                          onClick={() => setStep(2)}
                        >
                          ← Editar
                        </button>
                        <button
                          type="submit"
                          className="av4-btn-primary"
                          disabled={status === 'submitting'}
                        >
                          {status === 'submitting' ? 'Enviando...' : 'Enviar solicitud de admisión'}
                        </button>
                      </div>
                    </div>
                  )}
                </form>
              </>
            )}
          </section>
        </div>
      </main>

      {/* Always-Visible Compact Footer */}
      <footer className="av4-footer">
        <div className="av4-footer-inner" style={{ marginBottom: '0.75rem' }}>
          <LegalNoticeAccordion variant="dark" />
        </div>
        <div className="av4-footer-inner">
          <span>Gekko Club Social · Asociación Civil sin fines de lucro · Ley 27.350</span>
          <div className="av4-footer-links">
            <a href={INSTAGRAM_URL} target="_blank" rel="noopener noreferrer">
              <InstagramGummyIcon size={15} />
              {INSTAGRAM_HANDLE}
            </a>
            <a href={WHATSAPP_URL} target="_blank" rel="noopener noreferrer">
              <WhatsAppGummyIcon size={15} />
              WhatsApp
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
