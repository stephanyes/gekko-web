import { motion } from 'motion/react';

const CINEMATIC_EASE = [0.22, 1, 0.36, 1];

/**
 * Capa Z-0: Contraluz ambiental dinámico por cepa (radial rim glow sin viñeta negra)
 * + haz de luz diagonal de estudio + grano cinematográfico súper leve (0.03).
 */
export default function DynamicGlowLayer({ glowPrimary, glowSecondary, glowX, glowY }) {
  return (
    <div className="c25-layer-z0" aria-hidden="true">
      {/* Haz de luz diagonal muy tenue desde arriba a la izquierda */}
      <div className="c25-studio-beam" />

      {/* Contraluz radial principal detrás de la flor */}
      <motion.div
        className="c25-rim-glow-primary"
        style={{ x: glowX, y: glowY }}
        animate={{
          background: `radial-gradient(circle at 50% 50%, ${glowPrimary} 0%, ${glowSecondary} 42%, transparent 72%)`,
        }}
        transition={{ duration: 0.8, ease: CINEMATIC_EASE }}
      />

      {/* Acento de halo secundario más amplio y difuso */}
      <motion.div
        className="c25-rim-glow-secondary"
        animate={{
          background: `radial-gradient(ellipse 70% 60% at 38% 52%, ${glowSecondary} 0%, transparent 70%)`,
        }}
        transition={{ duration: 0.8, ease: CINEMATIC_EASE }}
      />

      {/* Grano cinematográfico muy leve */}
      <div className="c25-film-grain" />
    </div>
  );
}
