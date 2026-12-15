import { useCallback } from 'react';
import { useMotionValue, useReducedMotion, useSpring, useTransform } from 'motion/react';

const SPRING_CONFIG = { stiffness: 115, damping: 22, mass: 0.7 };

/**
 * Hook 2.5D de 60fps basado en MotionValues (sin re-renders en mousemove).
 * - Desktop: inclinación 3D sutil (±8° para flores, ±4° para frascos de vidrio)
 *   + parallax diferenciado por capa Z-0 / Z-1 / Z-1.5 / Z-2 + sombra dinámica.
 * - Mobile / reduced-motion: mantiene los ejes en 0 para priorizar flotación suave y swipe.
 */
export function useParallax25D({ maxTilt = 8 } = {}) {
  const prefersReduced = useReducedMotion();

  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);

  const smoothX = useSpring(rawX, SPRING_CONFIG);
  const smoothY = useSpring(rawY, SPRING_CONFIG);

  // Z-0: Glow ambiental (desplazamiento suave)
  const glowX = useTransform(smoothX, [-0.5, 0.5], [-24, 24]);
  const glowY = useTransform(smoothY, [-0.5, 0.5], [-18, 18]);

  // Z-1: Retícula de microscopio (parallax muy sutil)
  const reticleX = useTransform(smoothX, [-0.5, 0.5], [10, -10]);
  const reticleY = useTransform(smoothY, [-0.5, 0.5], [8, -8]);

  // Z-1.5: Tipografía de fondo (más lenta que el producto para acentuar profundidad)
  const typeX = useTransform(smoothX, [-0.5, 0.5], [15, -15]);
  const typeY = useTransform(smoothY, [-0.5, 0.5], [10, -10]);

  // Z-2: Capa Hero (inclinación 3D parametrizada: ±8° flores / ±4° vidrio)
  const heroRotateY = useTransform(smoothX, [-0.5, 0.5], [-maxTilt, maxTilt]);
  const heroRotateX = useTransform(smoothY, [-0.5, 0.5], [maxTilt, -maxTilt]);
  const heroX = useTransform(smoothX, [-0.5, 0.5], [-16, 16]);
  const heroY = useTransform(smoothY, [-0.5, 0.5], [-12, 12]);

  // Sombra proyectada dinámica opuesta a la inclinación
  const shadowX = useTransform(smoothX, [-0.5, 0.5], [20, -20]);
  const shadowY = useTransform(smoothY, [-0.5, 0.5], [14, -8]);

  const handlePointerMove = useCallback(
    (e) => {
      if (prefersReduced || e.pointerType === 'touch') return;
      const rect = e.currentTarget.getBoundingClientRect();
      const nx = (e.clientX - rect.left) / rect.width - 0.5;
      const ny = (e.clientY - rect.top) / rect.height - 0.5;
      rawX.set(Math.max(-0.5, Math.min(0.5, nx)));
      rawY.set(Math.max(-0.5, Math.min(0.5, ny)));
    },
    [prefersReduced, rawX, rawY]
  );

  const handlePointerLeave = useCallback(() => {
    rawX.set(0);
    rawY.set(0);
  }, [rawX, rawY]);

  return {
    prefersReduced: Boolean(prefersReduced),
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
    handlePointerMove,
    handlePointerLeave,
  };
}
