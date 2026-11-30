import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAdmin } from '../../data/adminContext';
import { IS_DEMO_MODE } from '../../utils/siteConfig';
import '../Asociarse.css';
import './Portal.css';

export default function PortalLogin() {
  const navigate = useNavigate();
  const location = useLocation();
  const { socios, socioActivoId, loginSocio } = useAdmin();

  const [showPass, setShowPass] = useState(false);
  const [loginData, setLoginData] = useState({
    email: IS_DEMO_MODE ? 'martin.gomez@email.com' : '',
    password: IS_DEMO_MODE ? 'GekkoDemo2026' : '',
  });

  const redirectTo = location.state?.from?.pathname || '/portal/resumen';

  const handleLoginSubmit = (e) => {
    e.preventDefault();
    loginSocio(loginData.email);
    navigate(redirectTo, { replace: true });
  };

  return (
    <main className="portal-auth-main">
      <div className="admissions-container">
        <div className="portal-auth-grid">
          {/* Columna Izquierda: Copys compactos alineados verticalmente con el form */}
          <section className="admissions-copy portal-auth-copy">
            <div className="admissions-eyebrow">
              <span className="eyebrow-text">PORTAL DE SOCIOS</span>
            </div>

            <h1 className="admissions-headline">
              Ingresá a tu <span className="headline-accent">legajo medicinal.</span>
            </h1>

            <p className="admissions-paragraph">
              Consultá tu cupo mensual, descargá análisis cromatográficos por lote y coordiná envíos o retiros en CABA bajo Ley 27.350.
            </p>

            <div className="admissions-steps">
              <div className="step-card">
                <div className="step-content">
                  <h3>Dispensario, análisis QR y carnet digital</h3>
                  <p>Todo tu seguimiento en el club y vigencia REPROCANN en un solo lugar.</p>
                </div>
              </div>
              <div className="step-card">
                <div className="step-content">
                  <h3>¿Todavía no sos socio?</h3>
                  <p>
                    Completá tu solicitud de ingreso desde{' '}
                    <Link to="/asociarse" className="portal-inline-link">
                      Admisión de Socios →
                    </Link>
                  </p>
                </div>
              </div>
            </div>
          </section>

          {/* Columna Derecha: Formulario centrado */}
          <section className="admissions-form-section" aria-label="Acceso al portal">
            <div className="form-card portal-auth-card">
              <div className="form-header">
                <h2 className="form-header-title">Iniciar sesión</h2>
                <Link to="/asociarse" className="form-header-pill" style={{ textDecoration: 'none' }}>
                  ASOCIARSE →
                </Link>
              </div>

              <form className="admissions-form" onSubmit={handleLoginSubmit}>
                <div className="form-group">
                  <label htmlFor="login-email" className="form-label">
                    EMAIL O DNI VINCULADO *
                  </label>
                  <input
                    id="login-email"
                    name="email"
                    type="text"
                    className="form-input"
                    required
                    autoComplete="username"
                    autoCorrect="off"
                    autoCapitalize="none"
                    spellCheck={false}
                    placeholder="tuemail@ejemplo.com"
                    value={loginData.email}
                    onChange={(e) => setLoginData((p) => ({ ...p, email: e.target.value }))}
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="login-pass" className="form-label">
                    CONTRASEÑA *
                  </label>
                  <div className="portal-password-wrap">
                    <input
                      id="login-pass"
                      name="password"
                      type={showPass ? 'text' : 'password'}
                      className="form-input"
                      required
                      minLength={6}
                      autoComplete="current-password"
                      style={{ paddingInlineEnd: '96px' }}
                      value={loginData.password}
                      onChange={(e) => setLoginData((p) => ({ ...p, password: e.target.value }))}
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

                <div className="form-footer">
                  <span className="form-privacy-note">
                    Datos clínicos resguardados bajo Ley 25.326.
                  </span>
                  <button type="submit" className="pill-btn pill-primary form-submit-btn">
                    INGRESAR AL PORTAL
                  </button>
                </div>
              </form>

              {IS_DEMO_MODE && (
                <div className="portal-demo-strip">
                  <span className="form-label">Acceso rápido demo (prototipo):</span>
                  <div className="portal-demo-actions">
                    {socios.slice(0, 2).map((s) => (
                      <button
                        key={s.id}
                        type="button"
                        className={`admin-btn admin-btn-sm ${
                          socioActivoId === s.id ? 'admin-btn-dark' : 'admin-btn-outline'
                        }`}
                        onClick={() => {
                          loginSocio(s.id);
                          navigate(redirectTo, { replace: true });
                        }}
                      >
                        {s.nombre} (#{s.id})
                      </button>
                    ))}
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
