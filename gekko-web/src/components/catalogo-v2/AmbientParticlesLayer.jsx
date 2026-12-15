/**
 * Capa de micro-partículas ambientales en suspensión (CSS puro 60fps).
 * - plane="back": 12 partículas pequeñas y lentas detrás del cogollo.
 * - plane="front": 4 partículas levemente más grandes con blur(2px) por delante de los bordes.
 * En mobile se reduce automáticamente la cantidad a la mitad vía CSS.
 */
const BACK_PARTICLES = [
  { id: 'b1', left: '12%', top: '22%', size: 2.5, tone: 'bone', delay: '0s', dur: '15s' },
  { id: 'b2', left: '24%', top: '74%', size: 3, tone: 'gold', delay: '-3.2s', dur: '18s' },
  { id: 'b3', left: '36%', top: '18%', size: 2, tone: 'bone', delay: '-6.5s', dur: '14s' },
  { id: 'b4', left: '44%', top: '82%', size: 3, tone: 'bone', delay: '-2.1s', dur: '19s' },
  { id: 'b5', left: '54%', top: '28%', size: 2.5, tone: 'gold', delay: '-8.4s', dur: '16s' },
  { id: 'b6', left: '18%', top: '48%', size: 2, tone: 'gold', delay: '-4.8s', dur: '17s' },
  { id: 'b7', left: '62%', top: '66%', size: 2.5, tone: 'bone', delay: '-1.5s', dur: '15s' },
  { id: 'b8', left: '29%', top: '34%', size: 3.5, tone: 'bone', delay: '-9.2s', dur: '20s' },
  { id: 'b9', left: '48%', top: '14%', size: 2, tone: 'gold', delay: '-5.7s', dur: '16s' },
  { id: 'b10', left: '8%', top: '64%', size: 3, tone: 'bone', delay: '-7.3s', dur: '18s' },
  { id: 'b11', left: '58%', top: '46%', size: 2, tone: 'gold', delay: '-10.1s', dur: '15s' },
  { id: 'b12', left: '38%', top: '62%', size: 2.5, tone: 'bone', delay: '-3.9s', dur: '17s' },
];

const FRONT_PARTICLES = [
  { id: 'f1', left: '17%', top: '32%', size: 5.5, tone: 'gold', delay: '-1.8s', dur: '13s' },
  { id: 'f2', left: '52%', top: '24%', size: 6, tone: 'bone', delay: '-5.4s', dur: '15s' },
  { id: 'f3', left: '22%', top: '70%', size: 5, tone: 'bone', delay: '-8.2s', dur: '14s' },
  { id: 'f4', left: '50%', top: '74%', size: 6.5, tone: 'gold', delay: '-3.6s', dur: '16s' },
];

export default function AmbientParticlesLayer({ plane = 'back' }) {
  const list = plane === 'front' ? FRONT_PARTICLES : BACK_PARTICLES;

  return (
    <div
      className={`c25-particles-layer ${plane === 'front' ? 'is-front' : 'is-back'}`}
      aria-hidden="true"
    >
      {list.map((p) => (
        <span
          key={p.id}
          className={`c25-particle is-${p.tone}`}
          style={{
            left: p.left,
            top: p.top,
            width: `${p.size}px`,
            height: `${p.size}px`,
            animationDelay: p.delay,
            animationDuration: p.dur,
          }}
        />
      ))}
    </div>
  );
}
