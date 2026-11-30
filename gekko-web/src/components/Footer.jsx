import { Link, useLocation } from 'react-router-dom';
import { GekkoDropletIcon, InstagramGummyIcon, WhatsAppGummyIcon } from './GekkoIcons';

export default function Footer() {
  const { pathname } = useLocation();

  const isInternalDashboard =
    (pathname.startsWith('/admin') && pathname !== '/admin/login') ||
    (pathname.startsWith('/medico') && pathname !== '/medico/login');

  if (isInternalDashboard) {
    return (
      <footer className="site-footer admin-compact-footer" id="footer">
        <div className="admin-compact-footer-inner">
          <span className="footer-copyright">© 2026 Gekko Club Social • Asociación Civil</span>
          <span className="footer-developer-credit">
            Ley 27.350 • Ley 26.529 • Uso interno autorizado
          </span>
        </div>
      </footer>
    );
  }

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="site-footer" id="footer">
      <div className="footer-inner">
        <div className="footer-main-grid">
          {/* 1. Left Area: Brand + Social Pills */}
          <div className="footer-brand-area">
            <div className="footer-brand-text-group">
              <div className="footer-brand-mark">
                <GekkoDropletIcon size={20} />
                <span className="footer-brand-name">GEKKO CLUB SOCIAL</span>
              </div>
              <span className="footer-brand-subtitle">ASOCIACIÓN CIVIL • LEY 27.350</span>
            </div>
            <p className="footer-brand-desc">
              Cultivo colaborativo en salas equipadas y fitoterapia con lotes testeados. Acompañamiento médico y entregas seguras en CABA, Argentina.
            </p>
            <div className="footer-social-row">
              <a
                href="https://instagram.com/gekkosocialclub"
                target="_blank"
                rel="noopener noreferrer"
                className="footer-social-pill"
              >
                <InstagramGummyIcon size={18} />
                <span>@gekkosocialclub ↗</span>
              </a>
              <a
                href="https://wa.me/5491199999999?text=Hola%20Gekko%2C%20quiero%20recibir%20informaci%C3%B3n%20para%20asociarme"
                target="_blank"
                rel="noopener noreferrer"
                className="footer-social-pill is-emerald"
              >
                <WhatsAppGummyIcon size={18} />
                <span>WhatsApp ↗</span>
              </a>
            </div>
            <div className="footer-reg-badge">
              <span className="footer-brand-tag">● REGISTRO OFICIAL REPROCANN · 2026</span>
            </div>
          </div>

          {/* 2. Right Area: 4-Column Sub-grid */}
          <div className="footer-nav-subgrid">
            <div className="footer-col">
              <h3 className="footer-col-header">NAVEGACIÓN</h3>
              <ul className="footer-nav-list">
                <li>
                  <Link to="/" className="footer-nav-link" onClick={scrollToTop}>
                    Inicio
                  </Link>
                </li>
                <li><Link to="/#club" className="footer-nav-link">El Club</Link></li>
                <li><Link to="/#proceso" className="footer-nav-link">Proceso</Link></li>
                <li><Link to="/#reprocann" className="footer-nav-link">REPROCANN</Link></li>
                <li><Link to="/geneticas" className="footer-nav-link">Genéticas y Lotes</Link></li>
                <li><Link to="/cultivos" className="footer-nav-link">Salas y Cultivo</Link></li>
                <li><Link to="/portal/login" rel="nofollow" className="footer-nav-link">Portal Socios</Link></li>
              </ul>
            </div>

            <div className="footer-col">
              <h3 className="footer-col-header">CUPOS Y ACCESO</h3>
              <p className="footer-text-block">Requisitos de ingreso, orientación REPROCANN y vinculación médica profesional.</p>
              <Link to="/asociarse" className="footer-ghost-btn">
                SOLICITAR INFO ↗
              </Link>
            </div>

            <div className="footer-col">
              <h3 className="footer-col-header">CONTACTO</h3>
              <ul className="footer-nav-list">
                <li className="footer-contact-item">CABA, Buenos Aires</li>
                <li className="footer-contact-item">Argentina</li>
                <li>
                  <a
                    href="https://instagram.com/gekkosocialclub"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="footer-contact-link"
                  >
                    Instagram: @gekkosocialclub ↗
                  </a>
                </li>
                <li className="footer-contact-item">Atención Lunes a Viernes</li>
              </ul>
            </div>

            <div className="footer-col">
              <h3 className="footer-col-header">MARCO LEGAL</h3>
              <p className="footer-text-block">
                Actividades enmarcadas estrictamente bajo la Ley 27.350 y el programa REPROCANN. Asociación Civil sin fines de lucro. Prohibida la comercialización a terceros o al público general.
              </p>
            </div>
          </div>
        </div>

        {/* Sub-footer Bottom Bar */}
        <div className="footer-bottom-bar">
          <div className="bottom-bar-left">
            <span className="footer-copyright">© 2026 Gekko Club Social • Todos los derechos reservados.</span>
          </div>

          <div className="bottom-bar-right">
            <span className="footer-developer-credit">Ley 27.350 · Ley 25.326 · Ley 26.529 • CABA, Argentina</span>
          </div>
        </div>

        {/* Mobile Compact Footer with Instagram Link */}
        <div className="footer-mobile-compact">
          <div className="footer-brand-mark">
            <GekkoDropletIcon size={18} />
            <span className="fmc-brand">GEKKO CLUB SOCIAL • ASOCIACIÓN CIVIL</span>
          </div>
          <div className="footer-social-row is-centered">
            <a
              href="https://instagram.com/gekkosocialclub"
              target="_blank"
              rel="noopener noreferrer"
              className="footer-social-pill"
            >
              <InstagramGummyIcon size={16} />
              <span>@gekkosocialclub ↗</span>
            </a>
            <a
              href="https://wa.me/5491199999999?text=Hola%20Gekko%2C%20quiero%20recibir%20informaci%C3%B3n%20para%20asociarme"
              target="_blank"
              rel="noopener noreferrer"
              className="footer-social-pill is-emerald"
            >
              <WhatsAppGummyIcon size={16} />
              <span>WhatsApp ↗</span>
            </a>
          </div>
          <span className="fmc-legal">Ley 27.350 • REPROCANN • CABA, Argentina</span>
          <span className="fmc-copy">© 2026 Todos los derechos reservados.</span>
        </div>
      </div>
    </footer>
  );
}
