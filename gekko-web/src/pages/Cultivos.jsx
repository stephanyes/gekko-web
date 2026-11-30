// src/pages/Cultivos.jsx
import { useEffect, useRef, useState } from 'react';
import './Cultivos.css';
import foto1 from '../assets/1.webp';
import foto2 from '../assets/2.webp';
import cogolloLight from '../assets/cogollo_light.webp';

const roomsData = [
  {
    id: 'sala-1',
    tag: 'SALA 1: VEGETACIÓN',
    name: 'Vegetación & Madres',
    desc: 'Espacio optimizado para preservar genéticas madre selectas y promover un desarrollo radicular vigoroso antes de la etapa floral.',
    specs: [
      { label: 'Fotoperíodo', val: '18 / 6 hs' },
      { label: 'Iluminación', val: 'LED Spectrum' },
      { label: 'Riego', val: 'Por pulsos' },
    ],
    slides: [
      {
        src: foto2,
        width: 820,
        height: 1458,
        alt: 'Foto Sala 1 - Visión General',
        caption: 'Dosel botánico en etapa vegetativa y nutrición controlada.',
      },
      {
        src: foto1,
        width: 820,
        height: 1458,
        alt: 'Foto Sala 1 - Sistema de Riego',
        caption: 'Nutrición orgánica y control de humedad relativa.',
      },
      {
        src: cogolloLight,
        width: 1400,
        height: 782,
        alt: 'Foto Sala 1 - Desarrollo Genético',
        caption: 'Estabilidad genética y selección fenotípica bajo espectro LED.',
      },
    ],
  },
  {
    id: 'sala-2',
    tag: 'SALA 2: FLORACIÓN',
    name: 'Floración High-Density',
    desc: 'Ambiente de floración con control de temperatura, flujo de aire unidireccional y espectro fotónico para maduración óptima de tricomas.',
    specs: [
      { label: 'Fotoperíodo', val: '12 / 12 hs' },
      { label: 'Temperatura', val: '21°C - 24°C' },
      { label: 'Extracción', val: 'Carbón activo' },
    ],
    slides: [
      {
        src: foto1,
        width: 820,
        height: 1458,
        alt: 'Foto Sala 2 - Floración',
        caption: 'Estructura floral en entorno controlado y maduración de resina.',
      },
      {
        src: foto2,
        width: 820,
        height: 1458,
        alt: 'Foto Sala 2 - Macro de flores',
        caption: 'Maduración de pistilos y densidad de tricomas botánicos.',
      },
      {
        src: cogolloLight,
        width: 1400,
        height: 782,
        alt: 'Foto Sala 2 - Cosecha Selecta',
        caption: 'Curado hermético y monitoreo térmico continuo.',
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
              key={index}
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
            key={index}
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
      <section className="page-header">
        <h1 className="page-title">Salas de cultivo</h1>
        <p className="page-subtitle">
          Espacios con atmósfera controlada, nutrición precisa e iluminación LED para asegurar estabilidad botánica y fitoterapéutica.
        </p>
      </section>

      {roomsData.map((room, roomIdx) => (
        <section className="room-section" id={room.id} key={room.id}>
          <div className="room-header">
            <div className="room-title-group">
              <span className="room-tag">{room.tag}</span>
              <h2 className="room-name">{room.name}</h2>
              <p className="room-desc">{room.desc}</p>
            </div>

            <div className="room-specs">
              {room.specs.map((spec, index) => (
                <div className="spec-pill" key={index}>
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
    </main>
  );
}
