import { AnimatePresence, motion } from 'motion/react';
import { buildWhatsAppSolicitudeUrl } from '../../utils/siteConfig';
import { WhatsAppGummyIcon } from '../GekkoIcons';
import { SolicitudeQuickButton } from '../SolicitudeDrawer';

const CINEMATIC_EASE = [0.22, 1, 0.36, 1];

const textFade = {
  initial: { opacity: 0, y: 8 },
  animate: { opacity: 1, y: 0, transition: { duration: 0.3, ease: CINEMATIC_EASE } },
  exit: { opacity: 0, y: -8, transition: { duration: 0.18, ease: CINEMATIC_EASE } },
};

/**
 * Capa Z-3: HUD "Player" persistente (Flores y Aceites sin saltos de altura).
 * El contenedor y los tracks de barras jamás se desmontan: las barras interpolan
 * fluidamente y los textos hacen crossfade vertical corto.
 */
export default function PersistentHudPanel({
  strain,
  total,
  solicitudeItem,
  onOpenTraceability,
}) {
  const isOil = strain.category === 'aceites';

  return (
    <aside className="c25-hud-panel" aria-label={`Ficha técnica de ${strain.name}`}>
      {/* Cabecera de lote e identidad */}
      <div className="c25-hud-head">
        <div className="c25-hud-meta-row">
          <span className="c25-hud-index">
            {strain.indexLabel} / {String(total).padStart(2, '0')}
          </span>
          <span className="c25-hud-lote">{strain.lote}</span>
        </div>

        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={strain.id}
            variants={textFade}
            initial="initial"
            animate="animate"
            exit="exit"
            className="c25-hud-title-block"
          >
            <h1>{strain.name}</h1>
            <p className="c25-hud-orientation">
              {strain.format} · {strain.orientation}
            </p>
            <p className="c25-hud-desc">{strain.description}</p>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Métricas principales (THC/CBD en flores · Ratio/Concentración + Volumen/Vehículo en aceites) */}
      <div className="c25-hud-section">
        <span className="c25-hud-label">{strain.metricsTitle}</span>

        <div className="c25-cannabinoid-grid">
          {strain.primaryMetrics.map((metric, idx) => (
            <div key={idx} className="c25-stat-row">
              <div className="c25-stat-meta">
                <AnimatePresence mode="wait" initial={false}>
                  <motion.strong
                    key={`${strain.id}-ml-${idx}`}
                    variants={textFade}
                    initial="initial"
                    animate="animate"
                    exit="exit"
                  >
                    {metric.label}
                  </motion.strong>
                </AnimatePresence>
                <AnimatePresence mode="wait" initial={false}>
                  <motion.span
                    key={`${strain.id}-mv-${idx}`}
                    variants={textFade}
                    initial="initial"
                    animate="animate"
                    exit="exit"
                  >
                    {metric.valueLabel}
                  </motion.span>
                </AnimatePresence>
              </div>
              <div className="c25-bar-track" aria-hidden="true">
                <motion.span
                  className={`c25-bar-fill is-${metric.tone}`}
                  initial={false}
                  animate={{ width: `${metric.pct}%` }}
                  transition={{ duration: 0.65, ease: CINEMATIC_EASE }}
                />
              </div>
            </div>
          ))}
        </div>

        {strain.specsMeta && (
          <div className="c25-oil-specs">
            {strain.specsMeta.map((spec) => (
              <div key={spec.label} className="c25-oil-spec-chip">
                <span>{spec.label}</span>
                <strong>{spec.value}</strong>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Terpenos dominantes / Perfil botánico (3 slots fijos) */}
      <div className="c25-hud-section">
        <span className="c25-hud-label">{strain.terpenesTitle}</span>
        <ul className="c25-terp-list">
          {strain.terpenes.map((terp, idx) => (
            <li key={idx} className="c25-stat-row">
              <div className="c25-stat-meta">
                <AnimatePresence mode="wait" initial={false}>
                  <motion.strong
                    key={`${strain.id}-tn-${idx}`}
                    variants={textFade}
                    initial="initial"
                    animate="animate"
                    exit="exit"
                  >
                    {terp.name}
                  </motion.strong>
                </AnimatePresence>
                <AnimatePresence mode="wait" initial={false}>
                  <motion.span
                    key={`${strain.id}-td-${idx}`}
                    variants={textFade}
                    initial="initial"
                    animate="animate"
                    exit="exit"
                  >
                    {terp.note}
                  </motion.span>
                </AnimatePresence>
              </div>
              <div className="c25-bar-track" aria-hidden="true">
                <motion.span
                  className="c25-bar-fill is-mixed"
                  initial={false}
                  animate={{ width: `${terp.level}%` }}
                  transition={{ duration: 0.68, delay: idx * 0.04, ease: CINEMATIC_EASE }}
                />
              </div>
            </li>
          ))}
        </ul>
      </div>

      {/* Perfil aromático + nota de lote */}
      <div className="c25-hud-section">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={`${strain.id}-aroma`}
            variants={textFade}
            initial="initial"
            animate="animate"
            exit="exit"
            className="c25-aroma-row"
            aria-label="Perfil aromático"
          >
            {strain.aromaProfile.map((note) => (
              <span key={note} className="c25-aroma-pill">
                {note}
              </span>
            ))}
          </motion.div>
        </AnimatePresence>

        <AnimatePresence mode="wait" initial={false}>
          <motion.p
            key={`${strain.id}-note`}
            variants={textFade}
            initial="initial"
            animate="animate"
            exit="exit"
            className="c25-batch-note"
          >
            {strain.batchNote}
          </motion.p>
        </AnimatePresence>
      </div>

      {/* Acciones persistentes */}
      <div className="c25-hud-actions">
        <div className="c25-hud-actions-row">
          {solicitudeItem && <SolicitudeQuickButton variant="dark" item={solicitudeItem} />}
          <a
            href={buildWhatsAppSolicitudeUrl({
              items: [
                {
                  name: strain.name,
                  lote: strain.lote,
                  unit: isOil ? 'frasco' : 'g',
                  quantity: isOil ? 1 : 5,
                },
              ],
            })}
            target="_blank"
            rel="noopener noreferrer"
            className="c25-wa-btn"
          >
            <WhatsAppGummyIcon size={15} />
            <span>WhatsApp</span>
          </a>
        </div>

        {onOpenTraceability && (
          <button type="button" className="c25-trace-link" onClick={onOpenTraceability}>
            Ver trazabilidad y REPROCANN →
          </button>
        )}
      </div>
    </aside>
  );
}
