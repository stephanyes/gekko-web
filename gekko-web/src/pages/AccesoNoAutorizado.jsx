import { Link, useNavigate } from 'react-router-dom';
import { useAdmin } from '../data/adminContext';
import './Asociarse.css';
import './portal/Portal.css';

export default function AccesoNoAutorizado({ requiredRole, currentRole }) {
  const navigate = useNavigate();
  const { authSession, logout } = useAdmin();

  const resolvedCurrent = currentRole || authSession?.role || null;
  const homeByRole = resolvedCurrent === 'ADMIN' ? '/admin' : resolvedCurrent === 'SOCIO' ? '/portal/resumen' : '/';
  const loginDestino = requiredRole === 'ADMIN' ? '/admin/login' : '/portal/login';

  return (
    <main className="admissions-main">
      <div className="admissions-container">
        <section className="portal-status-card" aria-labelledby="forbidden-title">
          <div className="admissions-eyebrow">
            <span className="eyebrow-dot" aria-hidden="true" />
            <span className="eyebrow-text">ACCESO RESTRINGIDO</span>
          </div>

          <h1 id="forbidden-title" className="admissions-headline" style={{ fontSize: 'clamp(1.9rem, 3.4vw, 2.85rem)' }}>
            Permisos <span className="headline-accent">insuficientes.</span>
          </h1>

          <p className="admissions-paragraph" style={{ marginBottom: '1.5rem' }}>
            {resolvedCurrent === 'SOCIO' && requiredRole === 'ADMIN'
              ? 'Tu sesión activa pertenece al Portal de Socios. No tenés permisos para ingresar al panel administrativo ni consultar datos de otros miembros.'
              : resolvedCurrent === 'ADMIN' && requiredRole === 'SOCIO'
              ? 'Estás autenticado con un perfil administrativo interno. Para ver el portal como paciente, iniciá sesión desde el acceso de socios.'
              : 'No contás con las credenciales necesarias para acceder a esta sección privada.'}
          </p>

          <div className="portal-status-actions">
            <Link to={homeByRole} className="pill-btn pill-primary">
              {resolvedCurrent === 'ADMIN'
                ? 'Volver al Backoffice'
                : resolvedCurrent === 'SOCIO'
                ? 'Ir a mi Portal'
                : 'Volver al Inicio'}
            </Link>

            <button
              type="button"
              className="pill-btn pill-secondary"
              onClick={() => {
                logout();
                navigate(loginDestino, { replace: true });
              }}
            >
              Cambiar de cuenta
            </button>
          </div>
        </section>
      </div>
    </main>
  );
}
