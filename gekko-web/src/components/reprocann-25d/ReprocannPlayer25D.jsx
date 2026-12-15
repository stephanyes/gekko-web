import { motion } from 'motion/react';
import { Link } from 'react-router-dom';
import { WHATSAPP_URL } from '../../utils/siteConfig';
import { WhatsAppGummyIcon } from '../GekkoIcons';
import { REPROCANN_25D_ROUTES } from './reprocann25dData';
import ReprocannMap25D from './ReprocannMap25D';
import './Reprocann25D.css';

const CINEMATIC_EASE = [0.22, 1, 0.36, 1];

/**
 * Sección Proceso REPROCANN (Ley 27.350).
 * Mapa estático de rutas convergentes + Ficha Player con CSS Grid Stack
 * (las 3 rutas viven en la misma celda para garantizar 0 px de salto en cualquier resolución).
 */
export default function ReprocannPlayer25D({ activeRouteId, onSelectRoute }) {
  const activeRoute =
    REPROCANN_25D_ROUTES.find((r) => r.id === activeRouteId) || REPROCANN_25D_ROUTES[0];

  return (
    <section className="r25-root" aria-labelledby="r25-heading">
      {/* Atmósfera oscura con contraluz dinámico suave */}
      <div className="r25-atmosphere" aria-hidden="true">
        <div className="r25-studio-beam" />
        <motion.div
          className="r25-dynamic-glow"
          animate={{
            top: activeRoute.glowY,
            background: `radial-gradient(circle at 50% 50%, ${activeRoute.glowPrimary} 0%, ${activeRoute.glowSecondary} 44%, transparent 72%)`,
          }}
          transition={{ duration: 0.75, ease: CINEMATIC_EASE }}
        />
        <div className="r25-arch-grid" />
        <div className="r25-film-grain" />
      </div>

      <div className="r25-shell">
        {/* Cabecera + selector compacto de rutas sincronizado con el mapa */}
        <header className="r25-header">
          <div>
            <span className="r25-eyebrow">
              <span className="r25-eyebrow-dot" aria-hidden="true" />
              PROCESO REPROCANN · LEY 27.350
            </span>
            <h1 id="r25-heading" className="r25-title">
              Elegí tu punto de partida y <em>seguí tu ruta</em>
            </h1>
          </div>

          <div className="r25-route-tabs" role="tablist" aria-label="Seleccionar ruta REPROCANN">
            {REPROCANN_25D_ROUTES.map((route) => {
              const isActive = route.id === activeRoute.id;
              return (
                <button
                  key={route.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  className={`r25-route-tab ${isActive ? 'is-active' : ''}`}
                  onClick={() => onSelectRoute(route.id)}
                >
                  <span className="r25-tab-code">{route.code}</span>
                  <span className="r25-tab-label">{route.shortLabel}</span>
                </button>
              );
            })}
          </div>
        </header>

        {/* Cuerpo 2 columnas: Mapa estático (izq) + Ficha Player con Grid Stack (der) */}
        <div className="r25-grid">
          <ReprocannMap25D activeRouteId={activeRoute.id} onSelectRoute={onSelectRoute} />

          {/* Columna Derecha: Ficha Player con altura 100% estable vía CSS Grid Stack */}
          <aside className="r25-player-card" aria-label={`Detalle de ${activeRoute.code}`}>
            <div className="r25-stack-grid">
              {REPROCANN_25D_ROUTES.map((route) => {
                const isActive = route.id === activeRoute.id;
                return (
                  <div
                    key={route.id}
                    className={`r25-player-body ${isActive ? 'is-active' : 'is-inactive'}`}
                    aria-hidden={!isActive}
                  >
                    <div className="r25-player-head">
                      <span className="r25-route-badge">{route.code}</span>
                      <span className="r25-eta-pill">{route.eta}</span>
                    </div>

                    <h2 className="r25-route-title">{route.title}</h2>
                    <p className="r25-route-summary">{route.summary}</p>

                    <ol className="r25-steps-list">
                      {route.steps.map((st) => (
                        <li key={st.num} className="r25-step-item">
                          <span className="r25-step-num">{st.num}</span>
                          <div>
                            <strong>{st.title}</strong>
                            <p>{st.desc}</p>
                          </div>
                        </li>
                      ))}
                    </ol>

                    <div className="r25-reqs">
                      <span className="r25-reqs-label">Requisitos breves</span>
                      <ul>
                        {route.requirements.map((req) => (
                          <li key={req}>
                            <span className="r25-req-check" aria-hidden="true">✓</span>
                            <span>{req}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Footer anclado abajo fuera del crossfade (0 parpadeo, 0 saltos) */}
            <div className="r25-player-foot">
              <p className="r25-legal-note">
                Asociación Civil sin fines de lucro · Tope legal 40 g o 6 frascos (Ley 27.350).
              </p>
              <div className="r25-foot-actions">
                <Link
                  to={`/v7/asociarse?estado=${activeRoute.id}&paso=2`}
                  state={{ preselectedRoute: activeRoute.id, initialStep: 2 }}
                  className="r25-btn-gold"
                >
                  Seguir con {activeRoute.code.replace('RUTA', 'Ruta')} →
                </Link>
                <a
                  href={WHATSAPP_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="r25-btn-wa-ghost"
                >
                  <WhatsAppGummyIcon size={15} />
                  <span>Consultar por WhatsApp ↗</span>
                </a>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </section>
  );
}
