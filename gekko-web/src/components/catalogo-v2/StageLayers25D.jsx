import { AnimatePresence, motion } from 'motion/react';
import DynamicGlowLayer from './DynamicGlowLayer';
import MicroscopeReticleLayer from './MicroscopeReticleLayer';
import AmbientParticlesLayer from './AmbientParticlesLayer';

const CINEMATIC_EASE = [0.22, 1, 0.36, 1];

const heroVariants = {
  enter: (direction) => ({
    x: direction >= 0 ? 84 : -84,
    opacity: 0,
    scale: 0.92,
    filter: 'blur(10px)',
  }),
  center: {
    x: 0,
    opacity: 1,
    scale: 1,
    filter: 'blur(0px)',
    transition: {
      duration: 0.62,
      ease: CINEMATIC_EASE,
    },
  },
  exit: (direction) => ({
    x: direction >= 0 ? -84 : 84,
    opacity: 0,
    scale: 0.92,
    filter: 'blur(10px)',
    transition: {
      duration: 0.46,
      ease: CINEMATIC_EASE,
    },
  }),
};

const wordmarkVariants = {
  enter: (direction) => ({
    x: direction >= 0 ? 40 : -40,
    opacity: 0,
  }),
  center: {
    x: 0,
    opacity: 1,
    transition: { duration: 0.7, ease: CINEMATIC_EASE },
  },
  exit: (direction) => ({
    x: direction >= 0 ? -40 : 40,
    opacity: 0,
    transition: { duration: 0.4, ease: CINEMATIC_EASE },
  }),
};

/**
 * Orquesta las capas de profundidad 2.5D alineadas al mismo eje central (`--c25-hero-cx`):
 * - Z-0: DynamicGlowLayer (contraluz radial por cepa/aceite + haz diagonal + grano 0.03)
 * - Z-1: MicroscopeReticleLayer (grilla técnica enmascarada + anillos concéntricos)
 * - Z-1.5: Tipografía gigante en outline fino centrada con el producto
 * - Z-2 (back): AmbientParticlesLayer detrás del producto
 * - Z-2 (hero): Cogollo o gotero flotando con tilt sutil y transición slide + motion-blur
 * - Z-2.5 (front): AmbientParticlesLayer con blur(2px) pasando por delante de los bordes
 */
export default function StageLayers25D({ strain, direction, parallax }) {
  const {
    prefersReduced,
    glowX,
    glowY,
    reticleX,
    reticleY,
    typeX,
    typeY,
    heroRotateX,
    heroRotateY,
    heroX,
    heroY,
    shadowX,
    shadowY,
  } = parallax;

  return (
    <div className="c25-stage-layers" aria-hidden="false">
      {/* Z-0: Contraluz dinámico por cepa/aceite + haz diagonal + grano */}
      <DynamicGlowLayer
        glowPrimary={strain.glowPrimary}
        glowSecondary={strain.glowSecondary}
        glowX={glowX}
        glowY={glowY}
      />

      {/* Z-1: Retícula de microscopio / laboratorio centrada detrás del producto */}
      <MicroscopeReticleLayer reticleX={reticleX} reticleY={reticleY} />

      {/* Z-1.5: Tipografía gigante de fondo alineada con el eje del producto */}
      <motion.div
        className="c25-layer-z1"
        style={{ x: typeX, y: typeY }}
        aria-hidden="true"
      >
        <AnimatePresence mode="wait" custom={direction}>
          <motion.span
            key={strain.id}
            custom={direction}
            variants={wordmarkVariants}
            initial="enter"
            animate="center"
            exit="exit"
            className="c25-bg-wordmark"
          >
            {strain.displayTitle}
          </motion.span>
        </AnimatePresence>
      </motion.div>

      {/* Z-2 (back): Micro-partículas en suspensión detrás del producto */}
      <AmbientParticlesLayer plane="back" />

      {/* Z-2 (hero): Capa Hero / Cogollo o Gotero con inclinación 3D y flotación sutil */}
      <div className="c25-layer-z2">
        <motion.div
          className={`c25-hero-rig ${strain.isBottle ? 'is-bottle-rig' : ''}`}
          style={{
            x: heroX,
            y: heroY,
            rotateX: heroRotateX,
            rotateY: heroRotateY,
            transformStyle: 'preserve-3d',
          }}
        >
          {/* Sombra proyectada dinámica de contacto/flotación */}
          <motion.div
            className={`c25-dynamic-shadow ${strain.isBottle ? 'is-bottle-shadow' : ''}`}
            style={{ x: shadowX, y: shadowY }}
            aria-hidden="true"
          />

          {/* Flotación casi imperceptible */}
          <motion.div
            className="c25-float-carrier"
            animate={prefersReduced ? undefined : { y: strain.isBottle ? [-4, 4, -4] : [-5, 5, -5] }}
            transition={{
              duration: 6.4,
              repeat: Infinity,
              ease: 'easeInOut',
            }}
          >
            <AnimatePresence mode="popLayout" custom={direction} initial={false}>
              <motion.figure
                key={strain.id}
                custom={direction}
                variants={heroVariants}
                initial="enter"
                animate="center"
                exit="exit"
                className={`c25-specimen-figure ${strain.hasAlpha ? 'is-alpha' : 'is-feathered'} ${
                  strain.isBottle ? 'is-bottle' : ''
                }`}
              >
                <img
                  src={strain.heroImage}
                  alt={strain.heroAlt}
                  className="c25-specimen-img"
                  draggable="false"
                  fetchPriority="high"
                />
              </motion.figure>
            </AnimatePresence>
          </motion.div>
        </motion.div>
      </div>

      {/* Z-2.5 (front): 4 partículas suaves con blur(2px) por delante de los bordes */}
      <AmbientParticlesLayer plane="front" />
    </div>
  );
}
