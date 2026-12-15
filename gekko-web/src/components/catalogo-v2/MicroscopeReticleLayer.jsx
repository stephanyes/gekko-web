import { motion } from 'motion/react';

/**
 * Capa Z-1: Retícula de microscopio / laboratorio botánico centrada detrás de la flor.
 * SVG ultraliviano en #F8F9F6 (4%–7% opacidad) + grilla técnica enmascarada radialmente.
 */
export default function MicroscopeReticleLayer({ reticleX, reticleY }) {
  return (
    <div className="c25-layer-reticle" aria-hidden="true">
      {/* Grilla técnica de laboratorio con fade radial hacia los bordes */}
      <div className="c25-lab-grid" />

      {/* Retícula óptica concéntrica centrada detrás del cogollo */}
      <motion.div
        className="c25-reticle-rig"
        style={{ x: reticleX, y: reticleY }}
      >
        <svg
          className="c25-reticle-svg"
          viewBox="0 0 600 600"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          {/* Anillo exterior ultrafino */}
          <circle
            cx="300"
            cy="300"
            r="272"
            stroke="#F8F9F6"
            strokeOpacity="0.05"
            strokeWidth="1"
          />

          {/* Anillo intermedio punteado con rotación imperceptible */}
          <g className="c25-reticle-spin">
            <circle
              cx="300"
              cy="300"
              r="214"
              stroke="#F8F9F6"
              strokeOpacity="0.07"
              strokeWidth="1"
              strokeDasharray="3 12"
            />
          </g>

          {/* Anillo interior sutil */}
          <circle
            cx="300"
            cy="300"
            r="146"
            stroke="#F8F9F6"
            strokeOpacity="0.045"
            strokeWidth="1"
          />

          {/* Marcas de calibración en los ejes cardinales */}
          <g stroke="#F8F9F6" strokeOpacity="0.07" strokeWidth="1">
            <line x1="300" y1="16" x2="300" y2="34" />
            <line x1="300" y1="566" x2="300" y2="584" />
            <line x1="16" y1="300" x2="34" y2="300" />
            <line x1="566" y1="300" x2="584" y2="300" />
          </g>

          {/* Cruces discretas (+) en ejes cardinales */}
          <g stroke="#F8F9F6" strokeOpacity="0.065" strokeWidth="1">
            {/* Norte */}
            <line x1="300" y1="78" x2="300" y2="90" />
            <line x1="294" y1="84" x2="306" y2="84" />
            {/* Sur */}
            <line x1="300" y1="510" x2="300" y2="522" />
            <line x1="294" y1="516" x2="306" y2="516" />
            {/* Oeste */}
            <line x1="78" y1="300" x2="90" y2="300" />
            <line x1="84" y1="294" x2="84" y2="306" />
            {/* Este */}
            <line x1="510" y1="300" x2="522" y2="300" />
            <line x1="516" y1="294" x2="516" y2="306" />
          </g>
        </svg>
      </motion.div>
    </div>
  );
}
