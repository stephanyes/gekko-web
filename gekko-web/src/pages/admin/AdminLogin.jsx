import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAdmin } from '../../data/adminContext';
import { IS_API_ENABLED, IS_DEMO_MODE } from '../../utils/siteConfig';
import '../Asociarse.css';
import '../portal/Portal.css';

export default function AdminLogin() {
  const navigate = useNavigate();
  const location = useLocation();
  const { loginAdmin } = useAdmin();

  const [showPass, setShowPass] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [formData, setFormData] = useState({
    email: IS_DEMO_MODE ? 'admin@gekkoclub.org' : '',
    password: '',
  });

  const redirectTo = location.state?.from?.pathname || '/admin';

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setSubmitting(true);
    try {
      const cleanEmail = formData.email.trim();
      const cleanPassword = formData.password.trim();
      const ok = await loginAdmin(cleanEmail, cleanPassword);
      if (ok !== false) {
        navigate(redirectTo, { replace: true });
      }
    } catch (err) {
      setErrorMsg(err?.message || 'Credenciales inválidas');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="portal-auth-main">
      <div className="admissions-container">
        <div className="portal-auth-grid">
          <section className="admissions-copy portal-auth-copy">
            <div className="admissions-eyebrow">
              <span className="eyebrow-text">BACKOFFICE INTERNO</span>
            </div>

            <h1 className="admissions-headline">
              Gestión de socios y <span className="headline-accent">stock del club.</span>
            </h1>

            <p className="admissions-paragraph">
              Acceso restringido para comisión directiva, responsables de sede y equipo médico vinculado bajo Ley 27.350.
            </p>

            <div className="admissions-steps">
              <div className="step-card">
                <div className="step-content">
                  <h3>Control por roles y auditoría</h3>
                  <p>Padrón REPROCANN, stock del club, remitos QR y bitácora administrativa protegidos.</p>
                </div>
              </div>
            </div>
          </section>

          <section className="admissions-form-section" aria-label="Acceso administrativo">
            <div className="form-card portal-auth-card">
              <div className="form-header">
                <h2 className="form-header-title">Acceso del equipo</h2>
                <span className="form-header-pill">USO INTERNO</span>
              </div>

              <form className="admissions-form" onSubmit={handleSubmit}>
                <div className="form-group">
                  <label htmlFor="admin-email" className="form-label">
                    CORREO INSTITUCIONAL *
                  </label>
                  <input
                    id="admin-email"
                    name="email"
                    type="email"
                    className="form-input"
                    required
                    autoComplete="username"
                    spellCheck={false}
                    enterKeyHint="next"
                    aria-invalid={errorMsg ? 'true' : 'false'}
                    value={formData.email}
                    onChange={(e) => setFormData((p) => ({ ...p, email: e.target.value }))}
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="admin-pass" className="form-label">
                    CONTRASEÑA *
                  </label>
                  <div className="portal-password-wrap">
                    <input
                      id="admin-pass"
                      name="password"
                      type={showPass ? 'text' : 'password'}
                      className="form-input"
                      required
                      minLength={6}
                      autoComplete="current-password"
                      enterKeyHint="done"
                      aria-invalid={errorMsg ? 'true' : 'false'}
                      style={{ paddingInlineEnd: '96px' }}
                      value={formData.password}
                      onChange={(e) => setFormData((p) => ({ ...p, password: e.target.value }))}
                    />
                    <button
                      type="button"
                      className="portal-password-toggle"
                      aria-pressed={showPass}
                      aria-label={showPass ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                      onClick={() => setShowPass((v) => !v)}
                    >
                      {showPass ? 'Ocultar' : 'Mostrar'}
                    </button>
                  </div>
                </div>

                {errorMsg && (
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
                    {errorMsg}
                  </div>
                )}

                <div className="form-footer">
                  <span className="form-privacy-note">
                    {IS_API_ENABLED
                      ? 'Sesión cifrada en cookies HttpOnly + auditoría PostgreSQL.'
                      : 'Accesos auditados • Doble factor activo en roles médicos.'}
                  </span>
                  <button
                    type="submit"
                    className="pill-btn pill-primary form-submit-btn"
                    disabled={submitting}
                  >
                    {submitting ? 'VERIFICANDO...' : 'INGRESAR AL BACKOFFICE'}
                  </button>
                </div>
              </form>

              {IS_DEMO_MODE && (
                <div className="portal-demo-strip">
                  <span className="form-label">Acceso rápido demo (prototipo):</span>
                  <div className="portal-demo-actions">
                    <button
                      type="button"
                      className="admin-btn admin-btn-dark admin-btn-sm"
                      onClick={async () => {
                        await loginAdmin('admin@gekkoclub.org');
                        navigate(redirectTo, { replace: true });
                      }}
                    >
                      Entrar como Admin Sede Palermo
                    </button>
                    <Link to="/medico/login" className="admin-btn admin-btn-outline admin-btn-sm">
                      Ir al Portal Médico →
                    </Link>
                    <Link to="/" className="admin-btn admin-btn-outline admin-btn-sm">
                      Volver al sitio
                    </Link>
                  </div>
                </div>
              )}
            </div>
          </section>
        </div>
      </div>
    </main>
  );
}
