import { useCallback, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { CULTIVO_25D_STAGES } from './cultivo25dData';
import './Cultivo25D.css';

const CINEMATIC_EASE = [0.22, 1, 0.36, 1];

const mediaFade = {
  initial: { opacity: 0 },
  animate: { opacity: 1, transition: { duration: 0.32, ease: CINEMATIC_EASE } },
  exit: { opacity: 0, transition: { duration: 0.22, ease: CINEMATIC_EASE } },
};

const cardFade = {
  initial: { opacity: 0, y: 6 },
  animate: { opacity: 1, y: 0, transition: { duration: 0.18, ease: CINEMATIC_EASE } },
  exit: { opacity: 0, y: -4, transition: { duration: 0.14, ease: CINEMATIC_EASE } },
};

function ChevronIcon({ dir = 'left' }) {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d={dir === 'left' ? 'M14.5 6.5L9 12l5.5 5.5' : 'M9.5 6.5L15 12l-5.5 5.5'}
        stroke="currentColor"
        strokeWidth="1.9"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/**
 * Cultivo 2.0 — Visor Real Estático por Etapas + Ficha Técnica en Full View.
 */
export default function CultivoPlayer25D({
  onOpenTraceabilityDrawer,
  onGoToReprocann,
  onOpenLightbox,
}) {
  // Arranca en Etapa 02 (Floración LED) mostrando el video real del cultivo
  const [stageIdx, setStageIdx] = useState(1);
  const [mediaIdx, setMediaIdx] = useState(0);
  const [videoPlaying, setVideoPlaying] = useState(true);
  const videoRef = useRef(null);
  const touchStartXRef = useRef(null);

  const count = CULTIVO_25D_STAGES.length;
  const stage = CULTIVO_25D_STAGES[stageIdx] || CULTIVO_25D_STAGES[0];
  const progressPct = ((stageIdx + 1) / count) * 100;

  // Arma la lista de medios de la etapa (video/foto principal + fotos adicionales sin duplicar)
  const stageMediaList = [
    stage.media,
    ...stage.gallery
      .filter((g) => g.src !== stage.media.src)
      .map((g) => ({
        type: 'image',
        src: g.src,
        alt: g.alt,
        caption: g.caption,
      })),
  ];

  const safeMediaIdx = Math.min(mediaIdx, stageMediaList.length - 1);
  const activeMedia = stageMediaList[safeMediaIdx] || stage.media;

  const selectStage = useCallback((idx) => {
    setStageIdx(idx);
    setMediaIdx(0);
    setVideoPlaying(true);
  }, []);

  const stepStage = useCallback(
    (delta) => {
      setStageIdx((prev) => (prev + delta + count) % count);
      setMediaIdx(0);
      setVideoPlaying(true);
    },
    [count]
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
      stepStage(dx < 0 ? 1 : -1);
    }
  };

  const toggleVideo = () => {
    const vid = videoRef.current;
    if (!vid) return;
    if (vid.paused) {
      vid.play().catch(() => {});
      setVideoPlaying(true);
    } else {
      vid.pause();
      setVideoPlaying(false);
    }
  };

  const openStageGallery = () => {
    if (!onOpenLightbox) return;
    onOpenLightbox(
      stage.gallery.map((g) => ({
        ...g,
        shortLabel: g.title,
        lightSurface: false,
      })),
      0
    );
  };

  return (
    <section
      className="cl25-root"
      aria-labelledby="cl25-heading"
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      <div className="cl25-shell">
        <div className="cl25-grid">
          {/* COLUMNA IZQUIERDA: Visor Real Estático + Flechas + Línea de tiempo */}
          <div className="cl25-left-col">
            <div className="cl25-viewer-frame">
              {/* Media principal con crossfade puro */}
              <div className="cl25-media-box">
                <AnimatePresence mode="wait" initial={false}>
                  <motion.div
                    key={`${stage.id}-${safeMediaIdx}`}
                    variants={mediaFade}
                    initial="initial"
                    animate="animate"
                    exit="exit"
                    className="cl25-media-layer"
                  >
                    {activeMedia.type === 'video' ? (
                      <video
                        ref={videoRef}
                        className="cl25-media-el"
                        src={activeMedia.src}
                        poster={activeMedia.poster}
                        autoPlay
                        muted
                        loop
                        playsInline
                        preload="metadata"
                      />
                    ) : (
                      <img
                        src={activeMedia.src}
                        alt={activeMedia.alt}
                        className="cl25-media-el"
                      />
                    )}
                  </motion.div>
                </AnimatePresence>
                <div className="cl25-media-vignette" aria-hidden="true" />
              </div>

              {/* Indicadores discretos (barras finas) si la etapa tiene más de 1 medio */}
              {stageMediaList.length > 1 && (
                <div className="cl25-media-dots" role="tablist" aria-label="Medios de la etapa">
                  {stageMediaList.map((_, idx) => (
                    <button
                      key={idx}
                      type="button"
                      role="tab"
                      aria-selected={idx === safeMediaIdx}
                      aria-label={`Ver registro ${idx + 1} de ${stageMediaList.length}`}
                      className={`cl25-media-dot ${idx === safeMediaIdx ? 'is-active' : ''}`}
                      onClick={() => {
                        setMediaIdx(idx);
                        setVideoPlaying(true);
                      }}
                    />
                  ))}
                </div>
              )}

              {/* Controles discretos en esquina superior derecha */}
              <div className="cl25-viewer-controls">
                {activeMedia.type === 'video' && (
                  <button
                    type="button"
                    className="cl25-ctrl-pill"
                    onClick={toggleVideo}
                    aria-label={videoPlaying ? 'Pausar video' : 'Reproducir video'}
                  >
                    {videoPlaying ? 'Pausar' : 'Reproducir'}
                  </button>
                )}
                <button
                  type="button"
                  className="cl25-ctrl-pill"
                  onClick={openStageGallery}
                  aria-label="Ver fotos de esta etapa en pantalla completa"
                >
                  Pantalla completa ↗
                </button>
              </div>

              {/* Flechas centradas verticalmente en bordes izquierdo y derecho del visor */}
              <button
                type="button"
                className="cl25-visor-arrow is-prev"
                onClick={() => stepStage(-1)}
                aria-label="Etapa anterior"
              >
                <ChevronIcon dir="left" />
              </button>
              <button
                type="button"
                className="cl25-visor-arrow is-next"
                onClick={() => stepStage(1)}
                aria-label="Siguiente etapa"
              >
                <ChevronIcon dir="right" />
              </button>

              {/* 2 Badges de telemetría estáticos en bordes inferiores del visor (desktop) */}
              <div className="cl25-hud-badges is-desktop">
                {stage.telemetry.map((item, idx) => (
                  <div key={idx} className={`cl25-hud-badge is-pos-${idx}`}>
                    <span className="cl25-hud-dot" aria-hidden="true" />
                    <AnimatePresence mode="wait" initial={false}>
                      <motion.div
                        key={`${stage.id}-tel-${idx}`}
                        variants={cardFade}
                        initial="initial"
                        animate="animate"
                        exit="exit"
                        className="cl25-hud-badge-copy"
                      >
                        <span>{item.label}</span>
                        <strong>{item.value}</strong>
                      </motion.div>
                    </AnimatePresence>
                  </div>
                ))}
              </div>
            </div>

            {/* Badges compactos en mobile (debajo del visor) */}
            <div className="cl25-hud-badges is-mobile">
              {stage.telemetry.map((item, idx) => (
                <div key={idx} className="cl25-hud-badge">
                  <span className="cl25-hud-dot" aria-hidden="true" />
                  <div className="cl25-hud-badge-copy">
                    <span>{item.label}</span>
                    <strong>{item.value}</strong>
                  </div>
                </div>
              ))}
            </div>

            {/* Barra de línea de tiempo dedicada 100% a las 4 etapas (grid-cols-4) */}
            <div className="cl25-timeline-bar">
              <div className="cl25-timeline-track" aria-hidden="true">
                <motion.span
                  className="cl25-timeline-fill"
                  initial={false}
                  animate={{ width: `${progressPct}%` }}
                  transition={{ duration: 0.4, ease: CINEMATIC_EASE }}
                />
              </div>

              <div className="cl25-timeline-steps" role="tablist" aria-label="Etapas del ciclo de cultivo">
                {CULTIVO_25D_STAGES.map((st, idx) => {
                  const isActive = idx === stageIdx;
                  return (
                    <button
                      key={st.id}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      className={`cl25-time-btn ${isActive ? 'is-active' : ''}`}
                      onClick={() => selectStage(idx)}
                    >
                      <span className="cl25-time-num">{st.num}</span>
                      <span className="cl25-time-label">{st.shortLabel}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* COLUMNA DERECHA: Ficha Técnica en Full View (cero scroll interno) */}
          <aside className="cl25-player-card" aria-label={`Ficha técnica de ${stage.title}`}>
            <div className="cl25-player-content">
              <div className="cl25-player-head">
                <span className="cl25-eyebrow">{stage.eyebrow}</span>
                <span className="cl25-equip-badge">{stage.equipBadge}</span>
              </div>

              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={stage.id}
                  variants={cardFade}
                  initial="initial"
                  animate="animate"
                  exit="exit"
                  className="cl25-title-block"
                >
                  <h1 id="cl25-heading">{stage.title}</h1>
                  <p>{stage.description}</p>
                </motion.div>
              </AnimatePresence>

              {/* 3 barras de control persistentes */}
              <div className="cl25-metrics-section">
                <span className="cl25-section-label">Variables de control</span>
                <ul className="cl25-metrics-list">
                  {stage.metrics.map((m, idx) => (
                    <li key={idx} className="cl25-metric-row">
                      <div className="cl25-metric-meta">
                        <AnimatePresence mode="wait" initial={false}>
                          <motion.strong
                            key={`${stage.id}-mn-${idx}`}
                            variants={cardFade}
                            initial="initial"
                            animate="animate"
                            exit="exit"
                          >
                            {m.name}
                          </motion.strong>
                        </AnimatePresence>
                        <AnimatePresence mode="wait" initial={false}>
                          <motion.span
                            key={`${stage.id}-md-${idx}`}
                            variants={cardFade}
                            initial="initial"
                            animate="animate"
                            exit="exit"
                          >
                            {m.note}
                          </motion.span>
                        </AnimatePresence>
                      </div>
                      <div className="cl25-bar-track" aria-hidden="true">
                        <motion.span
                          className="cl25-bar-fill"
                          initial={false}
                          animate={{ width: `${m.level}%` }}
                          transition={{ duration: 0.6, delay: idx * 0.04, ease: CINEMATIC_EASE }}
                        />
                      </div>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Checklist completo de bitácora */}
              <div className="cl25-trace-section">
                <span className="cl25-section-label">Registro en bitácora · Ley 27.350</span>
                <AnimatePresence mode="wait" initial={false}>
                  <motion.ul
                    key={`${stage.id}-chk`}
                    variants={cardFade}
                    initial="initial"
                    animate="animate"
                    exit="exit"
                    className="cl25-check-list"
                  >
                    {stage.checklist.map((item) => (
                      <li key={item}>
                        <span className="cl25-check-mark" aria-hidden="true">✓</span>
                        <span>{item}</span>
                      </li>
                    ))}
                  </motion.ul>
                </AnimatePresence>
              </div>
            </div>

            {/* Footer anclado abajo */}
            <div className="cl25-player-foot">
              <button
                type="button"
                className="cl25-btn-gold"
                onClick={onGoToReprocann}
              >
                Ver proceso REPROCANN ↓
              </button>
              <button
                type="button"
                className="cl25-btn-ghost"
                onClick={onOpenTraceabilityDrawer}
              >
                Cómo trazamos cada ciclo →
              </button>
            </div>
          </aside>
        </div>
      </div>
    </section>
  );
}
