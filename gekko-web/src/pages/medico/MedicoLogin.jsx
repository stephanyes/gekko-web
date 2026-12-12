import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { authApi } from '../../api/endpoints';
import { useAdmin } from '../../data/adminContext';
import { IS_API_ENABLED, IS_DEMO_MODE } from '../../utils/siteConfig';
import '../Asociarse.css';
import '../portal/Portal.css';

export default function MedicoLogin() {
  const navigate = useNavigate();
  const location = useLocation();
  const { loginMedico, refreshSessionFromApi } = useAdmin();

  const [showPass, setShowPass] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [setup2fa, setSetup2fa] = useState(null); // { secret, otpauthUri }
  const [setupCode, setSetupCode] = useState('');
  const [formData, setFormData] = useState({
    email: IS_DEMO_MODE ? 'directora@gekkoclub.org' : '',
    password: '',
    totp: '',
  });

  const redirectTo = location.state?.from?.pathname || '/medico';

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setSubmitting(true);
    try {
      const result = await loginMedico(
        formData.email.trim(),
        formData.password.trim(),
        formData.totp.trim() || undefined,
      );
      if (result?.mfaSetupRequired && IS_API_ENABLED) {
        const enrolled = await authApi.setup2fa();
        setSetup2fa(enrolled);
        return;
      }
      if (result !== false) {
        navigate(redirectTo, { replace: true });
      }
    } catch (err) {
      setErrorMsg(err?.message || 'Error al iniciar sesión profesional');
    } finally {
      setSubmitting(false);
    }
  };

  const handleConfirm2faSetup = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setSubmitting(true);
    try {
      await authApi.verify2fa(setupCode.trim());
      if (refreshSessionFromApi) {
        await refreshSessionFromApi();
      }
      navigate(redirectTo, { replace: true });
    } catch (err) {
      setErrorMsg(err?.message || 'Código TOTP inválido. Verificá los 6 dígitos.');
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
              <span className="eyebrow-text">PORTAL MÉDICO • LEY 27.350 &amp; 26.529</span>
            </div>

            <h1 className="admissions-headline">
              Historia Clínica Digital y <span className="headline-accent">seguimiento REPROCANN.</span>
            </h1>

            <p className="admissions-paragraph">
              Acceso clínico exclusivo para la Dirección Médica y profesionales prescriptores vinculados. Toda consulta sobre legajos clínicos queda registrada bajo auditoría ISO 27799.
            </p>

            <div className="admissions-steps">
              <div className="step-card">
                <div className="step-content">
                  <h3>Secreto Médico &amp; Trazabilidad</h3>
                  <p>
                    Aislamiento estricto frente al Backoffice administrativo, anamnesis CIE-10, escalas EVA, farmacovigilancia y firma electrónica con 2FA.
                  </p>
                </div>
              </div>
            </div>
          </section>

          <section className="admissions-form-section" aria-label="Acceso del equipo médico">
            <div className="form-card portal-auth-card">
              <div className="form-header">
                <h2 className="form-header-title">
                  {setup2fa ? 'Activar 2FA obligatorio' : 'Ingreso Profesional'}
                </h2>
                <span className="form-header-pill">2FA ACTIVO</span>
              </div>

              {setup2fa ? (
                <form className="admissions-form" onSubmit={handleConfirm2faSetup}>
                  <p style={{ fontSize: '0.9rem', color: 'var(--ink-muted)', margin: 0 }}>
                    Tu cuenta médica requiere activar doble factor (RFC 6238). Cargá esta clave en Google Authenticator o Authy e ingresá el código de 6 dígitos:
                  </p>
                  <div
                    style={{
                      padding: '0.85rem 1rem',
                      borderRadius: '10px',
                      background: 'var(--surface-alt, rgba(26,56,43,0.06))',
                      fontFamily: 'monospace',
                      fontSize: '0.9rem',
                      wordBreak: 'break-all',
                    }}
                  >
                    <strong>Secreto Base32:</strong> {setup2fa.secret}
                  </div>
                  <div className="form-group">
                    <label htmlFor="med-totp-setup" className="form-label">
                      CÓDIGO DE VERIFICACIÓN (6 DÍGITOS) *
                    </label>
                    <input
                      id="med-totp-setup"
                      name="totpSetup"
                      type="text"
                      inputMode="numeric"
                      autoComplete="one-time-code"
                      enterKeyHint="done"
                      maxLength={6}
                      required
                      className="form-input"
                      placeholder="123456"
                      value={setupCode}
                      onChange={(e) => setSetupCode(e.target.value.replace(/\D/g, ''))}
                    />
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
                      Protección obligatoria de Historia Clínica (Ley 26.529).
                    </span>
                    <button
                      type="submit"
                      className="pill-btn pill-primary form-submit-btn"
                      disabled={submitting}
                    >
                      {submitting ? 'ACTIVANDO...' : 'VERIFICAR Y ENTRAR'}
                    </button>
                  </div>
                </form>
              ) : (
                <form className="admissions-form" onSubmit={handleSubmit}>
                  <div className="form-group">
                    <label htmlFor="med-email" className="form-label">
                      CORREO PROFESIONAL *
                    </label>
                    <input
                      id="med-email"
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
                    <label htmlFor="med-pass" className="form-label">
                      CONTRASEÑA *
                    </label>
                    <div className="portal-password-wrap">
                      <input
                        id="med-pass"
                        name="password"
                        type={showPass ? 'text' : 'password'}
                        className="form-input"
                        required
                        minLength={6}
                        autoComplete="current-password"
                        enterKeyHint="next"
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

                  <div className="form-group">
                    <label htmlFor="med-totp" className="form-label">
                      CÓDIGO 2FA (TOTP) {IS_DEMO_MODE ? '*' : '(SI YA ESTÁ ACTIVO)'}
                    </label>
                    <input
                      id="med-totp"
                      name="totp"
                      type="text"
                      inputMode="numeric"
                      autoComplete="one-time-code"
                      enterKeyHint="done"
                      maxLength={6}
                      className="form-input"
                      required={IS_DEMO_MODE}
                      placeholder="6 dígitos (ej. Google Authenticator)"
                      value={formData.totp}
                      onChange={(e) =>
                        setFormData((p) => ({
                          ...p,
                          totp: e.target.value.replace(/\D/g, ''),
                        }))
                      }
                    />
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
                      Accesos cifrados TLS + registro NTP en audit_logs.
                    </span>
                    <button
                      type="submit"
                      className="pill-btn pill-primary form-submit-btn"
                      disabled={submitting}
                    >
                      {submitting ? 'VERIFICANDO...' : 'INGRESAR AL PORTAL MÉDICO'}
                    </button>
                  </div>
                </form>
              )}

              {IS_DEMO_MODE && (
                <div className="portal-demo-strip">
                  <span className="form-label">Accesos demo por rol clínico:</span>
                  <div className="portal-demo-actions">
                    <button
                      type="button"
                      className="admin-btn admin-btn-dark admin-btn-sm"
                      onClick={async () => {
                        await loginMedico('directora@gekkoclub.org');
                        navigate('/medico', { replace: true });
                      }}
                    >
                      Directora Médica (Dra. Valeria Soria)
                    </button>
                    <button
                      type="button"
                      className="admin-btn admin-btn-outline admin-btn-sm"
                      onClick={async () => {
                        await loginMedico('sofia.mendez@gekkoclub.org');
                        navigate('/medico', { replace: true });
                      }}
                    >
                      Médica Prescriptora (Dra. Sofía Méndez)
                    </button>
                    <Link to="/admin/login" className="admin-btn admin-btn-outline admin-btn-sm">
                      Backoffice Admin →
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
