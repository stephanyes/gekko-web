// src/pages/Asociarse.jsx
import { useState, useSyncExternalStore } from 'react';
import { publicApi } from '../api/endpoints';
import { queuePendingAlta, useAdminOptional } from '../data/adminContext';
import { IS_API_ENABLED, WHATSAPP_URL } from '../utils/siteConfig';
import {
  ShieldLegalIcon,
  DocMedIcon,
  HeartMedIcon,
  BadgeCheckIcon,
  WhatsAppGummyIcon,
} from '../components/GekkoIcons';
import './Asociarse.css';

const MOBILE_TABS = ['FORMULARIO', 'REQUISITOS'];
const COMPACT_QUERY = '(max-width: 768px)';

function subscribeCompactLayout(callback) {
  if (typeof window === 'undefined') return () => {};
  const mq = window.matchMedia(COMPACT_QUERY);
  mq.addEventListener('change', callback);
  return () => mq.removeEventListener('change', callback);
}

function getCompactLayoutSnapshot() {
  if (typeof window === 'undefined') return false;
  return window.matchMedia(COMPACT_QUERY).matches;
}

export default function Asociarse() {
  const admin = useAdminOptional();
  const [mobileTab, setMobileTab] = useState('FORMULARIO');
  const isCompactLayout = useSyncExternalStore(
    subscribeCompactLayout,
    getCompactLayoutSnapshot,
    () => false,
  );

  const handleTabKeyDown = (e, idx) => {
    let nextIdx = null;
    if (e.key === 'ArrowRight') nextIdx = (idx + 1) % MOBILE_TABS.length;
    else if (e.key === 'ArrowLeft')
      nextIdx = (idx - 1 + MOBILE_TABS.length) % MOBILE_TABS.length;
    else if (e.key === 'Home') nextIdx = 0;
    else if (e.key === 'End') nextIdx = MOBILE_TABS.length - 1;

    if (nextIdx !== null) {
      e.preventDefault();
      const key = MOBILE_TABS[nextIdx];
      setMobileTab(key);
      document.getElementById(`asociarse-tab-${key}`)?.focus();
    }
  };

  const [formData, setFormData] = useState({
    nombre: '',
    codigoArea: '',
    celular: '',
    email: '',
    reprocann: 'aprobado',
    consulta: ''
  });

  const [status, setStatus] = useState('idle'); // 'idle' | 'submitting' | 'submitted'
  const [submitError, setSubmitError] = useState('');

  const handleChange = (e) => {
    const { name, value } = e.target;
    if (name === 'codigoArea' || name === 'celular') {
      const soloNumeros = value.replace(/[^\d\s-]/g, '');
      setFormData((prev) => ({ ...prev, [name]: soloNumeros }));
      return;
    }
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleInvalidSync = (e) => {
    const field = e.target;
    const errorId = field.dataset.error;
    if (!errorId) return;
    if (!field.validity.valid) {
      field.setAttribute('aria-describedby', errorId);
    } else {
      field.removeAttribute('aria-describedby');
    }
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
          origen: '/asociarse',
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
        setSubmitError(err?.message || 'No se pudo enviar la solicitud. Intentá nuevamente.');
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
        origen: 'Web /asociarse',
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

      setTimeout(() => {
        setStatus('idle');
      }, 3500);
    }, 500);
  };
  return (
    <main className="admissions-main">
      <div className="admissions-container">
        {isCompactLayout && (
          <div className="admissions-mobile-top">
            <div className="admissions-eyebrow">
              <ShieldLegalIcon size={16} body="#D4A359" detail="#1A382B" />
              <span className="eyebrow-text">ADMISIÓN DE SOCIOS • LEY 27.350</span>
            </div>

            <h1 className="admissions-headline">
              Hablemos de acceso <span className="headline-accent">medicinal responsable.</span>
            </h1>

            <div className="admissions-tablist" role="tablist" aria-label="Admisión de socios">
              {[
                { key: 'FORMULARIO', label: 'Formulario de Ingreso' },
                { key: 'REQUISITOS', label: 'Cómo funciona (3)' },
              ].map((tab, idx) => {
                const selected = mobileTab === tab.key;
                return (
                  <button
                    key={tab.key}
                    id={`asociarse-tab-${tab.key}`}
                    type="button"
                    role="tab"
                    className="admissions-tab-btn"
                    aria-selected={selected}
                    aria-controls={`asociarse-panel-${tab.key}`}
                    tabIndex={selected ? 0 : -1}
                    onClick={() => setMobileTab(tab.key)}
                    onKeyDown={(e) => handleTabKeyDown(e, idx)}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        <div className="admissions-grid">
          {/* Columna Izquierda: Copys de la marca + 3 Pasos de Admisión */}
          <section
            id="asociarse-panel-REQUISITOS"
            role={isCompactLayout ? 'tabpanel' : undefined}
            aria-labelledby={isCompactLayout ? 'asociarse-tab-REQUISITOS' : undefined}
            hidden={isCompactLayout && mobileTab !== 'REQUISITOS'}
            className="admissions-copy"
          >
            {!isCompactLayout && (
              <>
                <div className="admissions-eyebrow">
                  <ShieldLegalIcon size={16} body="#D4A359" detail="#1A382B" />
                  <span className="eyebrow-text">ADMISIÓN DE SOCIOS • LEY 27.350</span>
                </div>

                <h1 className="admissions-headline">
                  Hablemos de acceso <span className="headline-accent">medicinal responsable.</span>
                </h1>
              </>
            )}

            <p className="admissions-paragraph">
              Escribinos para consultar requisitos de ingreso, vinculación en REPROCANN y cupos en nuestra Asociación Civil. Te respondemos con información clara sobre el proceso y nuestros lotes testeados.
            </p>

            <div className="admissions-steps">
              <div className="step-card">
                <div className="step-gummy-dock is-amber">
                  <DocMedIcon size={24} body="#B07824" detail="#F8F9F6" />
                </div>
                <div className="step-content">
                  <h3>01 · Estado REPROCANN o derivación médica</h3>
                  <p>Si ya tenés tu credencial vigente avanzamos con la vinculación; si todavía no la tenés, te orientamos con profesionales habilitados.</p>
                </div>
              </div>
              <div className="step-card">
                <div className="step-gummy-dock">
                  <HeartMedIcon size={24} body="#1A382B" detail="#F3EFE6" />
                </div>
                <div className="step-content">
                  <h3>02 · Entrevista y acompañamiento médico</h3>
                  <p>Evaluación personalizada para definir el perfil terapéutico adecuado y completar la documentación.</p>
                </div>
              </div>
              <div className="step-card">
                <div className="step-gummy-dock is-emerald">
                  <BadgeCheckIcon size={24} body="#0D8A5E" detail="#F8F9F6" />
                </div>
                <div className="step-content">
                  <h3>03 · Alta como socio y acceso en CABA</h3>
                  <p>Vinculación formal bajo Ley 27.350, acceso exclusivo a variedades trazadas y entregas seguras en CABA.</p>
                </div>
              </div>
            </div>

            <a
              href={WHATSAPP_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="admissions-wa-card"
            >
              <WhatsAppGummyIcon size={24} body="#10B981" detail="#07120D" />
              <div>
                <strong>¿Preferís consultar directo por WhatsApp?</strong>
                <span>Te respondemos de lunes a viernes sobre requisitos y cupos ↗</span>
              </div>
            </a>
          </section>

          {/* Columna Derecha: Tarjeta con Formulario */}
          <section
            id="asociarse-panel-FORMULARIO"
            role={isCompactLayout ? 'tabpanel' : undefined}
            aria-labelledby={isCompactLayout ? 'asociarse-tab-FORMULARIO' : undefined}
            hidden={isCompactLayout && mobileTab !== 'FORMULARIO'}
            className="admissions-form-section"
          >
            <div className="form-card">
              <div className="form-header">
                <h2 className="form-header-title">Enviar solicitud</h2>
                <span className="form-header-pill">● PORTAL SOCIOS</span>
              </div>

              <form className="admissions-form" onSubmit={handleSubmit}>
                {/* Fila 1: Nombre */}
                <div className="form-group">
                  <label htmlFor="nombre" className="form-label">
                    NOMBRE *
                  </label>
                  <input
                    type="text"
                    id="nombre"
                    name="nombre"
                    autoComplete="name"
                    className="form-input"
                    required
                    data-error="nombre-error"
                    placeholder="Tu nombre y apellido"
                    value={formData.nombre}
                    onChange={handleChange}
                    onBlur={handleInvalidSync}
                  />
                  <div id="nombre-error" className="form-error-msg">
                    Ingresá tu nombre y apellido completo.
                  </div>
                </div>

                {/* Fila 2: Teléfono (Código de Área + Celular) */}
                <div className="form-row-phone">
                  <div className="form-group">
                    <label htmlFor="codigoArea" className="form-label">
                      CÓD. ÁREA
                    </label>
                    <input
                      type="tel"
                      inputMode="numeric"
                      autoComplete="tel-area-code"
                      id="codigoArea"
                      name="codigoArea"
                      className="form-input"
                      maxLength={5}
                      placeholder="11 (sin 0)"
                      value={formData.codigoArea}
                      onChange={handleChange}
                    />
                  </div>
                  <div className="form-group">
                    <label htmlFor="celular" className="form-label">
                      CELULAR
                    </label>
                    <input
                      type="tel"
                      inputMode="numeric"
                      autoComplete="tel-local"
                      id="celular"
                      name="celular"
                      className="form-input"
                      maxLength={12}
                      placeholder="1234 5678 (sin 15)"
                      value={formData.celular}
                      onChange={handleChange}
                    />
                  </div>
                </div>

                {/* Fila 3: Email */}
                <div className="form-group">
                  <label htmlFor="email" className="form-label">
                    EMAIL *
                  </label>
                  <input
                    type="email"
                    id="email"
                    name="email"
                    autoComplete="email"
                    className="form-input"
                    required
                    data-error="email-error"
                    placeholder="tuemail@ejemplo.com"
                    value={formData.email}
                    onChange={handleChange}
                    onBlur={handleInvalidSync}
                  />
                  <div id="email-error" className="form-error-msg">
                    Ingresá un correo válido (ejemplo: tuemail@ejemplo.com).
                  </div>
                </div>

                {/* Fila 4: Estado REPROCANN (Pills táctiles sin dropdown nativo) */}
                <div className="form-group">
                  <span id="reprocann-label" className="form-label">
                    ESTADO REPROCANN
                  </span>
                  <div className="form-choice-row" role="radiogroup" aria-labelledby="reprocann-label">
                    {[
                      { value: 'aprobado', label: 'Aprobado' },
                      { value: 'en_curso', label: 'En curso' },
                      { value: 'no_tengo', label: 'No tengo' },
                    ].map((opt) => {
                      const active = formData.reprocann === opt.value;
                      return (
                        <button
                          key={opt.value}
                          type="button"
                          role="radio"
                          aria-checked={active}
                          className={`form-choice-btn ${active ? 'is-selected' : ''}`}
                          onClick={() => setFormData((prev) => ({ ...prev, reprocann: opt.value }))}
                        >
                          {opt.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Fila 5: Consulta */}
                <div className="form-group">
                  <label htmlFor="consulta" className="form-label">
                    CONSULTA *
                  </label>
                  <textarea
                    id="consulta"
                    name="consulta"
                    className="form-textarea"
                    required
                    placeholder="Contanos brevemente tu situación o consulta sobre vinculación..."
                    value={formData.consulta}
                    onChange={handleChange}
                  ></textarea>
                </div>

                {submitError && (
                  <div
                    role="alert"
                    aria-live="polite"
                    style={{
                      padding: '0.75rem 1rem',
                      borderRadius: '10px',
                      background: 'rgba(185, 28, 28, 0.12)',
                      border: '1px solid rgba(185, 28, 28, 0.35)',
                      color: 'var(--status-danger, #b91c1c)',
                      fontSize: '0.88rem',
                      fontWeight: 600,
                    }}
                  >
                    {submitError}
                  </div>
                )}

                {/* Botón Submit + Nota de Confidencialidad */}
                <div className="form-footer">
                  <span className="form-privacy-note">
                    Datos resguardados bajo confidencialidad médica (Ley 25.326).
                  </span>
                  <button
                    type="submit"
                    className="pill-btn pill-primary form-submit-btn"
                    disabled={status === 'submitting'}
                    style={{
                      opacity: status === 'submitting' ? 0.75 : 1,
                      backgroundColor: status === 'submitted' ? '#244b3a' : undefined
                    }}
                  >
                    {status === 'submitting'
                      ? 'ENVIANDO...'
                      : status === 'submitted'
                      ? 'SOLICITUD ENVIADA'
                      : 'ENVIAR CONSULTA'}
                  </button>
                </div>
              </form>
            </div>
          </section>
        </div>
      </div>
    </main>
  );
}