import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import './Cultivos.css';
import salaCanopyLed from '../assets/sala_canopy_led.webp';
import salaRiegoPulsos from '../assets/sala_riego_pulsos.webp';
import salaVegetacionPanoramica from '../assets/sala_vegetacion_panoramica.webp';
import salaFloracionGeneral from '../assets/sala_floracion_general.webp';
import salaLedEspectro from '../assets/sala_led_espectro.webp';
import salaFloresDetalle from '../assets/sala_flores_detalle.webp';
import {
  ClimateLeafIcon,
  LeafAeroIcon,
  BadgeCheckIcon,
  FlaskLabIcon,
} from '../components/GekkoIcons';

const MEASURED_PARAMS = [
  {
    icon: <ClimateLeafIcon size={30} />,
    title: 'Clima y VPD',
    desc: 'Temperatura, humedad relativa y flujo de aire medidos en cada etapa.',
  },
  {
    icon: <LeafAeroIcon size={26} body="#1A382B" detail="#D4A359" />,
    title: 'Espectro LED parejo',
    desc: 'Barras de espectro completo calibradas sobre toda la superficie de cultivo.',
  },
  {
    icon: <BadgeCheckIcon size={26} body="#0D8A5E" detail="#F8F9F6" />,
    title: 'Riego por pulsos',
    desc: 'Mesas elevadas de drenaje con riego automatizado y nutrición orgánica.',
  },
  {
    icon: <FlaskLabIcon size={26} body="#0D8A5E" detail="#F8F9F6" />,
    title: 'Lotes testeados',
    desc: 'Testeamos cada cosecha para compartir datos reales de potencia y terpenos.',
  },
];

const ROOMS_DATA = [
  {
    id: 'sala-1',
    tag: 'SALA 1 • VEGETACIÓN Y DESARROLLO',
    name: 'Vegetación & Estructura',
    desc: 'Salas cerradas sobre mesas de drenaje con riego automatizado por líneas, malla de contención y control diario de parámetros para formar un dosel sano y parejo antes de pasar a floración.',
    specs: [
      { label: 'Fotoperíodo', val: '18 / 6 hs' },
      { label: 'Iluminación', val: 'LED Barras' },
      { label: 'Riego', val: 'Automatizado' },
    ],
    slides: [
      {
        src: salaCanopyLed,
        width: 1400,
        height: 1050,
        alt: 'Dosel vegetal parejo bajo barras LED de espectro completo en sala cerrada',
        caption: 'Dosel uniforme bajo barras LED de espectro completo y malla de soporte.',
      },
      {
        src: salaRiegoPulsos,
        width: 1400,
        height: 1050,
        alt: 'Mesas elevadas de drenaje y sistema de riego por goteo automatizado',
        caption: 'Mesas elevadas de drenaje con riego automatizado y control de nutrición.',
      },
      {
        src: salaVegetacionPanoramica,
        width: 1400,
        height: 1050,
        alt: 'Vista panorámica de la sala de vegetación equipada en ambiente limpio',
        caption: 'Ambiente cerrado de fácil higienización y circulación de aire controlada.',
      },
    ],
  },
  {
    id: 'sala-2',
    tag: 'SALA 2 • FLORACIÓN CONTROLADA',
    name: 'Floración & Maduración',
    desc: 'Entorno dedicado a la etapa floral con control térmico y de humedad, espectro optimizado y seguimiento de maduración para expresar el perfil aromático y cannabinoide de cada variedad.',
    specs: [
      { label: 'Fotoperíodo', val: '12 / 12 hs' },
      { label: 'Temperatura', val: '21°C – 24°C' },
      { label: 'Filtrado', val: 'Carbón activo' },
    ],
    slides: [
      {
        src: salaFloracionGeneral,
        width: 1400,
        height: 1050,
        alt: 'Vista general de la sala de floración equipada con luminarias LED en línea',
        caption: 'Sala de floración completa con distribución lumínica uniforme sobre toda la mesa.',
      },
      {
        src: salaLedEspectro,
        width: 1400,
        height: 1050,
        alt: 'Luminaria LED de espectro completo sobre dosel en floración',
        caption: 'Luminarias LED de alta eficiencia y lectura continua de clima en sala.',
      },
      {
        src: salaFloresDetalle,
        width: 1200,
        height: 900,
        alt: 'Detalle de formación floral y pistilos en malla de cultivo',
        caption: 'Desarrollo floral parejo y seguimiento diario de maduración antes del corte.',
      },
    ],
  },
];

function RoomCarousel({ slides, roomName, isFirstRoom }) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const trackRef = useRef(null);

  const goToSlide = (rawIndex) => {
    const idx = (rawIndex + slides.length) % slides.length;
    setCurrentIndex(idx);
    const track = trackRef.current;
    if (!track) return;
    track.scrollTo({
      left: idx * track.clientWidth,
      behavior: 'smooth',
    });
  };

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return undefined;

    const findClosestIndex = () => {
      const width = track.clientWidth;
      if (!width) return 0;
      const idx = Math.round(track.scrollLeft / width);
      return Math.max(0, Math.min(idx, slides.length - 1));
    };

    if ('onscrollsnapchange' in HTMLElement.prototype) {
      const onSnap = (event) => {
        const idx = [...track.children].indexOf(event.snapTargetInline);
        setCurrentIndex(idx >= 0 ? idx : findClosestIndex());
      };
      track.addEventListener('scrollsnapchange', onSnap);
      return () => track.removeEventListener('scrollsnapchange', onSnap);
    }

    let rafId = null;
    const onScroll = () => {
      if (rafId) return;
      rafId = requestAnimationFrame(() => {
        rafId = null;
        setCurrentIndex(findClosestIndex());
      });
    };
    track.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      track.removeEventListener('scroll', onScroll);
    };
  }, [slides.length]);

  return (
    <section
      className="carousel-wrapper"
      aria-roledescription="carousel"
      aria-label={`Galería de ${roomName}`}
    >
      <span className="carousel-counter-pill" aria-live="polite">
        0{currentIndex + 1} / 0{slides.length}
      </span>

      <div
        ref={trackRef}
        className="carousel-track"
        tabIndex={0}
        aria-label={`Deslizar fotos de ${roomName}`}
      >
        {slides.map((slide, index) => {
          const isInitialLcp = isFirstRoom && index === 0;
          return (
            <div
              className="carousel-slide"
              key={slide.alt}
              role="group"
              aria-roledescription="slide"
              aria-label={`${index + 1} de ${slides.length}`}
            >
              <img
                src={slide.src}
                alt={slide.alt}
                width={slide.width}
                height={slide.height}
                draggable={false}
                fetchPriority={isInitialLcp ? 'high' : index > 0 ? 'low' : undefined}
                loading={isInitialLcp ? undefined : 'lazy'}
                decoding="async"
              />
              <div className="slide-caption">{slide.caption}</div>
            </div>
          );
        })}
      </div>

      <button
        type="button"
        className="carousel-btn prev"
        onClick={() => goToSlide(currentIndex - 1)}
        aria-label="Imagen anterior"
      >
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <polyline points="15 18 9 12 15 6" />
        </svg>
      </button>
      <button
        type="button"
        className="carousel-btn next"
        onClick={() => goToSlide(currentIndex + 1)}
        aria-label="Siguiente imagen"
      >
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <polyline points="9 18 15 12 9 6" />
        </svg>
      </button>

      <div className="carousel-dots" role="group" aria-label="Elegir imagen">
        {slides.map((slide, index) => (
          <button
            type="button"
            key={slide.alt}
            className={`dot ${index === currentIndex ? 'active' : ''}`}
            aria-label={`Ir a imagen ${index + 1}: ${slide.alt}`}
            aria-current={index === currentIndex ? 'true' : undefined}
            onClick={() => goToSlide(index)}
          />
        ))}
      </div>
    </section>
  );
}

export default function Cultivos() {
  return (
    <main className="page-container cultivos-page">
      <section className="cultivos-hero-header">
        <div className="cultivos-kicker-pill">
          <ClimateLeafIcon size={22} />
          <span>SALAS EQUIPADAS • PARÁMETROS MEDIDOS EN CADA CICLO</span>
        </div>
        <h1 className="page-title">Salas de cultivo</h1>
        <p className="page-subtitle">
          Cultivamos en salas cerradas con clima, espectro lumínico y riego medidos de punta a punta, demostrando nuestro trabajo con instalaciones reales y flores estables en cada cosecha.
        </p>
      </section>

      {/* Franja de Parámetros Medidos (con íconos gummy) */}
      <section className="cultivos-params-grid" aria-label="Parámetros medidos en sala">
        {MEASURED_PARAMS.map((param) => (
          <article className="cultivos-param-card" key={param.title}>
            <div className="cultivos-param-dock">{param.icon}</div>
            <div className="cultivos-param-text">
              <h2>{param.title}</h2>
              <p>{param.desc}</p>
            </div>
          </article>
        ))}
      </section>

      {ROOMS_DATA.map((room, roomIdx) => (
        <section className="room-section" id={room.id} key={room.id}>
          <div className="room-header">
            <div className="room-title-group">
              <span className="room-tag">{room.tag}</span>
              <h2 className="room-name">{room.name}</h2>
              <p className="room-desc">{room.desc}</p>
            </div>

            <div className="room-specs">
              {room.specs.map((spec) => (
                <div className="spec-pill" key={spec.label}>
                  <span className="spec-label">{spec.label}</span>
                  <span className="spec-val">{spec.val}</span>
                </div>
              ))}
            </div>
          </div>

          <RoomCarousel
            slides={room.slides}
            roomName={room.name}
            isFirstRoom={roomIdx === 0}
          />
        </section>
      ))}

      {/* Banner de cierre hacia Genéticas y Admisión */}
      <section className="cultivos-bottom-cta">
        <div className="cultivos-bottom-copy">
          <span className="cultivos-bottom-eyebrow">DE LA SALA AL SOCIO</span>
          <h2>Conocé las variedades y lotes testeados</h2>
          <p>
            Cada tanda cosechada en estas salas se registra por lote y se analiza para compartir su perfil de cannabinoides y terpenos con los socios.
          </p>
        </div>
        <div className="cultivos-bottom-actions">
          <Link to="/geneticas" className="pill-btn pill-primary">
            Ver genéticas y lotes ↗
          </Link>
          <Link to="/asociarse" className="cultivos-ghost-btn">
            Solicitar admisión
          </Link>
        </div>
      </section>
    </main>
  );
}
