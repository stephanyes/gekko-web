import { useCallback, useEffect, useRef, useState } from 'react';
import { CATALOG_V2_CATEGORIES } from './catalogV2Data';
import { useParallax25D } from './useParallax25D';
import StageLayers25D from './StageLayers25D';
import PersistentHudPanel from './PersistentHudPanel';
import './CatalogoV2Player.css';

/**
 * Catálogo V2 — Experiencia 2.5D Cinematográfica (Flores + Aceites).
 * Soporta selector de categoría (Flores | Aceites), flechas laterales,
 * selector inferior, teclado (←/→), rueda suave y swipe horizontal en mobile.
 */
export default function CatalogoV2Player({
  categories = CATALOG_V2_CATEGORIES,
  solicitudeItemsById = {},
  onOpenTraceability,
}) {
  const [category, setCategory] = useState('flores');
  const [[activeIndex, direction], setSelection] = useState([0, 1]);

  const items = categories[category] || categories.flores;
  const count = items.length;
  const safeIndex = Math.min(activeIndex, count - 1);
  const currentStrain = items[safeIndex] || items[0];

  // Inclinación más sutil (±4°) para frascos de vidrio para evitar distorsión óptica
  const parallax = useParallax25D({ maxTilt: currentStrain.isBottle ? 4 : 8 });

  const touchStartXRef = useRef(null);
  const wheelLockRef = useRef(0);

  const handleCategoryChange = (nextCategory) => {
    if (nextCategory === category) return;
    setCategory(nextCategory);
    setSelection([0, nextCategory === 'aceites' ? 1 : -1]);
  };

  const goTo = useCallback(
    (targetIdx) => {
      setSelection(([prevIdx]) => {
        const normalized = ((targetIdx % count) + count) % count;
        if (normalized === prevIdx) return [prevIdx, 1];
        const dir = normalized > prevIdx ? 1 : -1;
        return [normalized, dir];
      });
    },
    [count]
  );

  const step = useCallback(
    (delta) => {
      setSelection(([prevIdx]) => {
        const nextIdx = (prevIdx + delta + count) % count;
        return [nextIdx, delta >= 0 ? 1 : -1];
      });
    },
    [count]
  );

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.target.closest('input, textarea, select')) return;
      if (e.key === 'ArrowRight') step(1);
      if (e.key === 'ArrowLeft') step(-1);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [step]);

  const handleWheel = useCallback(
    (e) => {
      if (Math.abs(e.deltaY) < 28 && Math.abs(e.deltaX) < 28) return;
      const now = performance.now();
      if (now - wheelLockRef.current < 720) return;
      wheelLockRef.current = now;
      const primaryDelta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
      step(primaryDelta > 0 ? 1 : -1);
    },
    [step]
  );

  const handleTouchStart = (e) => {
    if (e.touches.length !== 1) return;
    touchStartXRef.current = e.touches[0].clientX;
  };

  const handleTouchEnd = (e) => {
    if (touchStartXRef.current === null || e.changedTouches.length === 0) return;
    const dx = e.changedTouches[0].clientX - touchStartXRef.current;
    touchStartXRef.current = null;
    if (Math.abs(dx) > 48) {
      step(dx < 0 ? 1 : -1);
    }
  };

  const activeSolicitudeItem = solicitudeItemsById[currentStrain.id] || null;

  return (
    <section
      className="c25-player-root"
      aria-label="Catálogo 2.5D Cinematográfico — Gekko Club Social"
      onPointerMove={parallax.handlePointerMove}
      onPointerLeave={parallax.handlePointerLeave}
      onWheel={handleWheel}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      {/* Capas escenográficas Z-0, Z-1, Z-1.5, Z-2, Z-2.5 */}
      <StageLayers25D
        strain={currentStrain}
        direction={direction}
        parallax={parallax}
      />

      {/* Capa Z-3: Interfaz HUD fija en primer plano */}
      <div className="c25-hud-shell">
        <div className="c25-hud-topbar">
          <div className="c25-topbar-left">
            <div className="c25-cat-switch" role="tablist" aria-label="Categoría del catálogo">
              <button
                type="button"
                role="tab"
                aria-selected={category === 'flores'}
                className={`c25-cat-btn ${category === 'flores' ? 'is-active' : ''}`}
                onClick={() => handleCategoryChange('flores')}
              >
                <span>Flores</span>
                <span className="c25-cat-count">
                  {String(categories.flores.length).padStart(2, '0')}
                </span>
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={category === 'aceites'}
                className={`c25-cat-btn ${category === 'aceites' ? 'is-active' : ''}`}
                onClick={() => handleCategoryChange('aceites')}
              >
                <span>Aceites</span>
                <span className="c25-cat-count">
                  {String(categories.aceites.length).padStart(2, '0')}
                </span>
              </button>
            </div>
          </div>

          <span className="c25-legal-micro">
            {category === 'aceites'
              ? 'Gotero ámbar 30 ml · Tope legal 6 frascos REPROCANN'
              : 'Asociación Civil sin fines de lucro · Ley 27.350 · Tope 40 g REPROCANN'}
          </span>
        </div>

        <div className="c25-hud-main">
          {/* Flecha lateral izquierda */}
          <button
            type="button"
            className="c25-side-arrow is-prev"
            onClick={() => step(-1)}
            aria-label={category === 'aceites' ? 'Aceite anterior' : 'Cepa anterior'}
          >
            ←
          </button>

          {/* Espacio abierto central que deja respirar el producto en Z-2 */}
          <div className="c25-center-aperture" aria-hidden="true" />

          {/* Panel HUD persistente a la derecha */}
          <PersistentHudPanel
            strain={currentStrain}
            total={count}
            solicitudeItem={activeSolicitudeItem}
            onOpenTraceability={
              onOpenTraceability
                ? () => onOpenTraceability(currentStrain.id, category)
                : undefined
            }
          />

          {/* Flecha lateral derecha */}
          <button
            type="button"
            className="c25-side-arrow is-next"
            onClick={() => step(1)}
            aria-label={category === 'aceites' ? 'Siguiente aceite' : 'Siguiente cepa'}
          >
            →
          </button>
        </div>

        {/* Dock selector inferior persistente */}
        <div className="c25-bottom-dock">
          <div className="c25-dock-pills" role="tablist" aria-label={`Seleccionar ${category}`}>
            {items.map((s, idx) => {
              const isActive = idx === safeIndex;
              return (
                <button
                  key={s.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  className={`c25-dock-btn ${isActive ? 'is-active' : ''}`}
                  onClick={() => goTo(idx)}
                >
                  <span className="c25-dock-num">{s.indexLabel}</span>
                  <span className="c25-dock-name">{s.name}</span>
                </button>
              );
            })}
          </div>
          <span className="c25-dock-hint">
            Mové el cursor para profundidad 2.5D · Flechas, scroll o swipe para cambiar
          </span>
        </div>
      </div>
    </section>
  );
}
