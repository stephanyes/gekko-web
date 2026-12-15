import { REPROCANN_25D_ROUTES, REPROCANN_SHARED_OUT_PATH } from './reprocann25dData';

function NodeIcon({ id }) {
  if (id === 'aprobado') {
    return (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path
          d="M12 3L5 6v5.5c0 4.6 3 8.6 7 9.5 4-.9 7-4.9 7-9.5V6l-7-3Z"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinejoin="round"
        />
        <path
          d="M9.2 12.2l1.9 1.9 3.8-4.1"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    );
  }
  if (id === 'en_curso') {
    return (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <circle cx="12" cy="12" r="8.5" stroke="currentColor" strokeWidth="1.6" />
        <path
          d="M12 7.5v4.7l3.2 1.8"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    );
  }
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle cx="12" cy="12" r="8.5" stroke="currentColor" strokeWidth="1.6" />
      <path
        d="M14.8 9.2l-1.9 4.7-4.7 1.9 1.9-4.7 4.7-1.9Z"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/**
 * Escenario Izquierdo: Mapa Interactivo Estático (Blueprint Botánico-Clínico).
 * Sin tilt ni desplazamiento físico en hover: feedback limpio por borde/opacidad
 * y pulso luminoso ámbar (#D4A359) recorriendo la ruta activa.
 */
export default function ReprocannMap25D({ activeRouteId, onSelectRoute }) {
  const activeRoute =
    REPROCANN_25D_ROUTES.find((r) => r.id === activeRouteId) || REPROCANN_25D_ROUTES[0];

  return (
    <div className="r25-map-stage">
      {/* Desktop Blueprint estático */}
      <div className="r25-blueprint-rig">
        {/* Capa SVG: Rutas convergentes + Hub de Calibración + Invernadero Arquitectónico */}
        <svg
          className="r25-blueprint-svg"
          viewBox="0 0 700 500"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
        >
          <defs>
            <filter id="r25AmberGlow" x="-30%" y="-30%" width="160%" height="160%">
              <feGaussianBlur stdDeviation="4" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
            <radialGradient id="r25GreenhouseGlow" cx="50%" cy="52%" r="50%">
              <stop offset="0%" stopColor="#D4A359" stopOpacity="0.34" />
              <stop offset="55%" stopColor="#10B981" stopOpacity="0.16" />
              <stop offset="100%" stopColor="#1A382B" stopOpacity="0" />
            </radialGradient>
            <radialGradient id="r25HubGlow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#D4A359" stopOpacity="0.28" />
              <stop offset="100%" stopColor="#D4A359" stopOpacity="0" />
            </radialGradient>
          </defs>

          {/* Marcas de calibración discretas de fondo */}
          <g stroke="#F8F9F6" strokeOpacity="0.06" strokeWidth="1">
            <line x1="252" y1="36" x2="252" y2="464" strokeDasharray="2 10" />
            <line x1="412" y1="36" x2="412" y2="464" strokeDasharray="2 10" />
            <line x1="606" y1="36" x2="606" y2="464" strokeDasharray="2 10" />
          </g>

          {/* 3 curvas de entrada (Nodos izquierda -> Centro Validación) */}
          {REPROCANN_25D_ROUTES.map((route) => {
            const isActive = route.id === activeRoute.id;
            return (
              <g key={route.id}>
                <path
                  d={route.pathIn}
                  stroke={isActive ? '#D4A359' : '#F8F9F6'}
                  strokeOpacity={isActive ? 0.55 : 0.16}
                  strokeWidth={isActive ? 2 : 1.2}
                  strokeLinecap="round"
                  className="r25-route-path"
                />

                {isActive && (
                  <path
                    d={route.pathIn}
                    stroke="#F5E6CC"
                    strokeWidth="2.4"
                    strokeLinecap="round"
                    filter="url(#r25AmberGlow)"
                    className="r25-route-pulse"
                  />
                )}
              </g>
            );
          })}

          {/* Tramo compartido (Centro Validación -> Asociación Gekko) */}
          <path
            d={REPROCANN_SHARED_OUT_PATH}
            stroke="#D4A359"
            strokeOpacity="0.65"
            strokeWidth="2"
            strokeLinecap="round"
          />
          <path
            d={REPROCANN_SHARED_OUT_PATH}
            stroke="#F5E6CC"
            strokeWidth="2.4"
            strokeLinecap="round"
            filter="url(#r25AmberGlow)"
            className="r25-route-pulse is-out"
          />

          {/* NODO CENTRO: Validación y Padrón */}
          <g transform="translate(412 250)">
            <circle r="54" fill="url(#r25HubGlow)" />
            <circle r="42" stroke="#F8F9F6" strokeOpacity="0.1" strokeWidth="1" />
            <g className="r25-hub-spin">
              <circle
                r="31"
                stroke="#D4A359"
                strokeOpacity="0.52"
                strokeWidth="1.2"
                strokeDasharray="3 8"
              />
            </g>
            <circle
              r="18"
              fill="#0B1B14"
              stroke="#D4A359"
              strokeOpacity="0.85"
              strokeWidth="1.4"
            />
            <path
              d="M -6 0.5 L -1.8 4.6 L 6.5 -4.2"
              stroke="#D4A359"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <g stroke="#F8F9F6" strokeOpacity="0.24" strokeWidth="1">
              <line x1="0" y1="-48" x2="0" y2="-40" />
              <line x1="0" y1="40" x2="0" y2="48" />
              <line x1="-48" y1="0" x2="-40" y2="0" />
              <line x1="40" y1="0" x2="48" y2="0" />
            </g>
          </g>

          {/* NODO DESTINO: Asociación Gekko (Invernadero arquitectónico isométrico) */}
          <g transform="translate(606 250)">
            <circle r="68" fill="url(#r25GreenhouseGlow)" />
            <circle r="54" stroke="#D4A359" strokeOpacity="0.22" strokeWidth="1" strokeDasharray="2 7" />

            <path
              d="M 0 36 L -40 16 L 0 -4 L 40 16 Z"
              fill="rgba(26, 56, 43, 0.45)"
              stroke="#F8F9F6"
              strokeOpacity="0.28"
              strokeWidth="1.2"
              strokeLinejoin="round"
            />
            <path
              d="M -36 14 L -36 -14 L 0 -34 L 36 -14 L 36 14 L 0 32 Z"
              fill="rgba(212, 163, 89, 0.08)"
              stroke="#F8F9F6"
              strokeOpacity="0.46"
              strokeWidth="1.2"
              strokeLinejoin="round"
            />
            <path
              d="M -36 -14 L 0 4 L 36 -14 M 0 -34 L 0 32"
              stroke="#D4A359"
              strokeOpacity="0.72"
              strokeWidth="1.2"
              strokeLinejoin="round"
            />
            <path
              d="M -18 -24 L 18 -5 M 18 -24 L -18 -5"
              stroke="#F8F9F6"
              strokeOpacity="0.22"
              strokeWidth="1"
            />
            <circle cx="0" cy="-2" r="4" fill="#D4A359" filter="url(#r25AmberGlow)" />
          </g>
        </svg>

        {/* Capa HTML interactiva: 3 Nodos de partida estáticos */}
        <div className="r25-origin-nodes">
          {REPROCANN_25D_ROUTES.map((route) => {
            const isActive = route.id === activeRoute.id;
            return (
              <button
                key={route.id}
                type="button"
                className={`r25-origin-node ${isActive ? 'is-active' : ''}`}
                onClick={() => onSelectRoute(route.id)}
                onMouseEnter={() => onSelectRoute(route.id)}
                aria-pressed={isActive}
              >
                <span className="r25-node-icon">
                  <NodeIcon id={route.id} />
                </span>
                <span className="r25-node-copy">
                  <span className="r25-node-code">{route.code}</span>
                  <strong>{route.nodeTitle}</strong>
                  <span className="r25-node-sub">{route.nodeSub}</span>
                </span>
              </button>
            );
          })}
        </div>

        {/* Etiquetas del Hub Central y Destino */}
        <div className="r25-landmark-label is-hub" aria-hidden="true">
          <span>VALIDACIÓN Y PADRÓN</span>
          <small>REPROCANN · Ley 27.350</small>
        </div>

        <div className="r25-landmark-label is-dest" aria-hidden="true">
          <span>ASOCIACIÓN GEKKO</span>
          <small>Acceso trazado</small>
        </div>
      </div>

      {/* Versión Mobile simplificada (< 768px) */}
      <div className="r25-mobile-flow">
        <div className="r25-mobile-pills" role="tablist" aria-label="Seleccionar ruta REPROCANN">
          {REPROCANN_25D_ROUTES.map((route) => {
            const isActive = route.id === activeRoute.id;
            return (
              <button
                key={route.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                className={`r25-mobile-pill ${isActive ? 'is-active' : ''}`}
                onClick={() => onSelectRoute(route.id)}
              >
                <span className="r25-mobile-pill-code">{route.code}</span>
                <strong>{route.shortLabel}</strong>
              </button>
            );
          })}
        </div>

        <div className="r25-mobile-mini-track" aria-hidden="true">
          <span>{activeRoute.code}</span>
          <div className="r25-mini-line">
            <span className="r25-mini-pulse" />
          </div>
          <span>Validación</span>
          <div className="r25-mini-line">
            <span className="r25-mini-pulse is-delayed" />
          </div>
          <span className="is-dest">Gekko</span>
        </div>
      </div>
    </div>
  );
}
