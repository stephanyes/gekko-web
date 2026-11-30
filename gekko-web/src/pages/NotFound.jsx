import { Link } from 'react-router-dom';
import './Asociarse.css';
import './portal/Portal.css';

export default function NotFound() {
  return (
    <main className="admissions-main">
      <div className="admissions-container">
        <section className="portal-status-card" aria-labelledby="not-found-title">
          <div className="admissions-eyebrow">
            <span className="eyebrow-dot" aria-hidden="true" />
            <span className="eyebrow-text">ERROR 404</span>
          </div>

          <h1 id="not-found-title" className="admissions-headline" style={{ fontSize: 'clamp(1.9rem, 3.4vw, 2.85rem)' }}>
            Página <span className="headline-accent">no encontrada.</span>
          </h1>

          <p className="admissions-paragraph" style={{ marginBottom: '1.5rem' }}>
            La página que estás buscando no existe o fue movida a otra sección de Gekko Club Social.
          </p>

          <div className="portal-status-actions">
            <Link to="/" className="pill-btn pill-primary">
              Volver al Inicio
            </Link>
            <Link to="/geneticas" className="pill-btn pill-secondary">
              Ver Genéticas
            </Link>
            <Link to="/portal/login" rel="nofollow" className="pill-btn pill-secondary">
              Portal Socios
            </Link>
          </div>
        </section>
      </div>
    </main>
  );
}
