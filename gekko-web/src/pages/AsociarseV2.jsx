import { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { publicApi } from '../api/endpoints';
import { queuePendingAlta, useAdminOptional } from '../data/adminContext';
import { INSTAGRAM_HANDLE, INSTAGRAM_URL, IS_API_ENABLED, WHATSAPP_URL } from '../utils/siteConfig';
import { InstagramGummyIcon, WhatsAppGummyIcon } from '../components/GekkoIcons';
import LegalNoticeAccordion from '../components/LegalNoticeAccordion';
import asociarseV2Bg from '../assets/asociarse_v2_bg.webp';
import './AsociarseV2.css';

function DropletIcon() {
  return (
    <svg width="22" height="22" viewBox="40 30 190 245" fill="none" aria-hidden="true">
      <path
        fill="#D4A359"
        d="M103.6,72.3c9.1-10.5,19.2-20.4,30.3-29.8,26.7,22.6,48.7,49.1,66.1,79.5,10.1,17.6,19.1,37.7,19.7,57.9.6,19.6-7.6,39.8-20.7,54.4-16.1,18-39.4,29.7-63.9,29.8-14.3,0-22-6.6-17.1-21.5,3.5-10.7,9.3-23.6,16.9-31.5,8.2-8.5,23.1-16.8,35.4-14.6,2.5,1.6,4.1,2.5,4.8,2.8,7.8,2.9,16.6-1.7,16.2-10.7-.4-10.4-13.3-15.4-20.6-7.5-.8.8-1.6,1.7-2.4,2.7-.6.7-1.3,1.2-2.2,1.6-3.2,1.3-6.8,1.8-10.8,1.5-4.7-.4-8.2-3.9-6.3-8.7.9-2.3,2.3-4.7,4.1-7.2,2.7-3.7,6.1-7.8,10.1-12.4,1.2-1.3,2.4-2.3,3.8-3,3.2-.7,5.7-.9,7.9-2.2,12.9-8.2.5-27.4-12-19.6-3.9,2.5-5.8,6.1-5.5,10.9.3,4.5-1.5,6.7-4.5,10.6-2.4,3.1-11.1,14.4-15.8,14.4-7.6,0-6-16-5.6-21,.3-3.2,1.3-6,3.2-8.2,1.5-1.8,2.5-3.3,2.9-4.3,3.2-8.1-3.6-16.7-12.3-15.6-7.5.9-12.3,9.3-8.5,16.1.3.6,1.4,2.1,4,5.3.6,1.6.6,3.3.6,5.9,0,5.5-.7,20.2-5.4,23.5-5.5,3.8-15.5-4.6-15.6-10.4,0-1.2-.1-2.7-.3-4.3-1.8-5.6-5.4-8.7-10.7-9.3-13.9-1.6-17.5,19.8-3.4,22.4,4.4.8,7.1,1.5,10,4.5,1.9,1.9,3.7,4.2,5.3,6.8,9.5,15.3,1.5,31.5-12.8,40-11.4,6.7-23.7,4.7-31.2-5.9-7.5-10.5-10.7-25.5-10-37.5.5-8.1,2.4-16.5,5.7-25.3,11.2-29.4,29.6-55.9,50.6-80.1Z"
      />
    </svg>
  );
}

export default function AsociarseV2() {
  const rootRef = useRef(null);
  const admin = useAdminOptional();
  const [formData, setFormData] = useState({
    nombre: '',
    codigoArea: '',
    celular: '',
    email: '',
    reprocann: 'aprobado',
    consulta: '',
  });
  const [status, setStatus] = useState('idle');
  const [submitError, setSubmitError] = useState('');

  useEffect(() => {
    document.title = 'Solicitar Admisión — Gekko Club Social (v2)';
  }, []);

  useEffect(() => {
    const rootEl = rootRef.current;
    if (!rootEl) return undefined;
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return undefined;

    const onPointerMove = (e) => {
      const nx = (e.clientX / window.innerWidth - 0.5) * 2;
      const ny = (e.clientY / window.innerHeight - 0.5) * 2;
      rootEl.style.setProperty('--px', nx.toFixed(3));
      rootEl.style.setProperty('--py', ny.toFixed(3));
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    return () => window.removeEventListener('pointermove', onPointerMove);
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    if (name === 'codigoArea' || name === 'celular') {
      setFormData((prev) => ({ ...prev, [name]: value.replace(/[^\d\s-]/g, '') }));
      return;
    }
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitError('');
    setStatus('submitting');

    const telefonoCompleto = [formData.codigoArea, formData.celular].filter(Boolean).join(' ').trim();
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
          origen: '/v2/asociarse',
          consentimientoAceptado: true,
        });
        setStatus('submitted');
        setFormData({
          nombre: '',
          codigoArea: '',
          celular: '',
          email: '',
          reprocann: 'aprobado',
          consulta: '',
        });
      } catch (err) {
        setSubmitError(err?.message || 'No pudimos enviar la solicitud. Intentá de nuevo.');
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
        origen: 'Web /v2/asociarse',
      };
      if (admin?.solicitarAltaPortal) {
        admin.solicitarAltaPortal(altaPayload);
      } else {
        queuePendingAlta(altaPayload);
      }
      setStatus('submitted');
      setFormData({
        nombre: '',
        codigoArea: '',
        celular: '',
        email: '',
        reprocann: 'aprobado',
        consulta: '',
      });
    }, 450);
  };

  return (
    <div className="av2-root" ref={rootRef}>
      {/* Escena 16:9 Nano Banana de fondo con paralaje sutil */}
      <div className="av2-backdrop" aria-hidden="true">
        <img src={asociarseV2Bg} alt="" fetchPriority="high" />
      </div>
      <div className="av2-backdrop-veil" aria-hidden="true" />

      <header className="av2-navbar">
        <div className="av2-navbar-inner">
          <Link to="/v2" className="av2-brand-link">
            <DropletIcon />
            <span>Gekko</span>
          </Link>

          <div className="av2-nav-actions">
            <Link to="/v2" className="av2-back-link">
              ← Volver al inicio
            </Link>
          </div>
        </div>
      </header>

      <main className="av2-main">
        <div className="av2-grid">
          <div>
            <span className="av2-eyebrow">ADMISIÓN · LEY 27.350</span>
            <h1 className="av2-title">Sumate a Gekko</h1>
            <p className="av2-lead">
              Completá tus datos para coordinar una charla inicial. Si todavía no tenés REPROCANN, te
              acompañamos paso a paso con profesionales habilitados.
            </p>

            <ol className="av2-timeline">
              <li className="av2-timeline-item">
                <span className="av2-timeline-num">01</span>
                <strong>Charla y cupos</strong>
                <p>Te escribimos por WhatsApp o email para contarte cómo funciona la Asociación.</p>
              </li>
              <li className="av2-timeline-item">
                <span className="av2-timeline-num">02</span>
                <strong>Evaluación médica y REPROCANN</strong>
                <p>Validamos tu credencial activa o te orientamos para iniciar tu vinculación.</p>
              </li>
              <li className="av2-timeline-item">
                <span className="av2-timeline-num">03</span>
                <strong>Alta como socio</strong>
                <p>Accedés al acompañamiento del club, a las variedades verificadas y a retiros en CABA.</p>
              </li>
            </ol>

            <div className="av2-direct-strip">
              <a
                href={WHATSAPP_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="av2-social-btn"
              >
                <WhatsAppGummyIcon size={17} />
                <span>WhatsApp ↗</span>
              </a>
              <a
                href={INSTAGRAM_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="av2-social-btn"
              >
                <InstagramGummyIcon size={17} />
                <span>{INSTAGRAM_HANDLE} ↗</span>
              </a>
            </div>
          </div>

          <section className="av2-form-card" aria-labelledby="av2-form-heading">
            <h2 className="av2-form-title" id="av2-form-heading">
              Solicitud de ingreso
            </h2>
            <p className="av2-form-sub">
              Tus datos son confidenciales y se usan solo para coordinar la entrevista (Ley 25.326).
            </p>

            {status === 'submitted' ? (
              <div className="av2-success-box" role="status">
                <h3>¡Recibimos tu solicitud!</h3>
                <p>
                  Nuestro equipo se va a poner en contacto con vos a la brevedad para continuar con la
                  orientación.
                </p>
                <Link
                  to="/v2"
                  className="av2-submit-btn"
                  style={{ display: 'inline-block', textDecoration: 'none', width: 'auto', paddingInline: '2rem' }}
                >
                  Volver a Gekko
                </Link>
              </div>
            ) : (
              <form className="av2-form" onSubmit={handleSubmit}>
                {submitError && (
                  <div className="av2-alert-error" role="alert">
                    {submitError}
                  </div>
                )}

                <div className="av2-field-two">
                  <div className="av2-field">
                    <label className="av2-label" htmlFor="av2-nombre">
                      Nombre y apellido
                    </label>
                    <input
                      id="av2-nombre"
                      name="nombre"
                      type="text"
                      required
                      minLength={2}
                      className="av2-input"
                      placeholder="Ej. María Gómez"
                      value={formData.nombre}
                      onChange={handleChange}
                    />
                  </div>

                  <div className="av2-field">
                    <label className="av2-label" htmlFor="av2-email">
                      Email
                    </label>
                    <input
                      id="av2-email"
                      name="email"
                      type="email"
                      required
                      className="av2-input"
                      placeholder="tu@email.com"
                      value={formData.email}
                      onChange={handleChange}
                    />
                  </div>
                </div>

                <div className="av2-field-row">
                  <div className="av2-field">
                    <label className="av2-label" htmlFor="av2-area">
                      Cód. área
                    </label>
                    <input
                      id="av2-area"
                      name="codigoArea"
                      type="tel"
                      inputMode="numeric"
                      required
                      className="av2-input"
                      placeholder="11"
                      value={formData.codigoArea}
                      onChange={handleChange}
                    />
                  </div>
                  <div className="av2-field">
                    <label className="av2-label" htmlFor="av2-cel">
                      WhatsApp / Celular
                    </label>
                    <input
                      id="av2-cel"
                      name="celular"
                      type="tel"
                      inputMode="numeric"
                      required
                      className="av2-input"
                      placeholder="1234-5678"
                      value={formData.celular}
                      onChange={handleChange}
                    />
                  </div>
                </div>

                <div className="av2-field">
                  <span className="av2-label">Estado de tu REPROCANN</span>
                  <div className="av2-radio-grid">
                    <label className="av2-radio-opt">
                      <input
                        type="radio"
                        name="reprocann"
                        value="aprobado"
                        checked={formData.reprocann === 'aprobado'}
                        onChange={handleChange}
                      />
                      <span>Ya lo tengo</span>
                    </label>
                    <label className="av2-radio-opt">
                      <input
                        type="radio"
                        name="reprocann"
                        value="en_curso"
                        checked={formData.reprocann === 'en_curso'}
                        onChange={handleChange}
                      />
                      <span>En trámite</span>
                    </label>
                    <label className="av2-radio-opt">
                      <input
                        type="radio"
                        name="reprocann"
                        value="sin_tramite"
                        checked={formData.reprocann === 'sin_tramite'}
                        onChange={handleChange}
                      />
                      <span>Todavía no</span>
                    </label>
                  </div>
                </div>

                <div className="av2-field">
                  <label className="av2-label" htmlFor="av2-consulta">
                    Consulta (opcional)
                  </label>
                  <textarea
                    id="av2-consulta"
                    name="consulta"
                    className="av2-textarea"
                    placeholder="Contanos brevemente si buscás flores, aceites o tenés alguna duda..."
                    value={formData.consulta}
                    onChange={handleChange}
                  />
                </div>

                <button
                  type="submit"
                  className="av2-submit-btn"
                  disabled={status === 'submitting'}
                >
                  {status === 'submitting' ? 'Enviando...' : 'Enviar solicitud →'}
                </button>

                <p className="av2-form-note">
                  Asociación Civil sin fines de lucro bajo Ley 27.350. Prohibida la venta al público.
                </p>
              </form>
            )}
          </section>
        </div>
      </main>

      <footer className="av2-footer-bar">
        <div className="av2-footer-bar-inner" style={{ marginBottom: '0.75rem' }}>
          <LegalNoticeAccordion variant="dark" />
        </div>
        <div className="av2-footer-bar-inner">
          <span>© 2026 Gekko Club Social · Asociación Civil (Ley 27.350)</span>
          <div style={{ display: 'flex', gap: '1.25rem', flexWrap: 'wrap' }}>
            <a href={INSTAGRAM_URL} target="_blank" rel="noopener noreferrer">
              {INSTAGRAM_HANDLE} ↗
            </a>
            <a href={WHATSAPP_URL} target="_blank" rel="noopener noreferrer">
              WhatsApp ↗
            </a>
            <Link to="/v2">Inicio v2</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
