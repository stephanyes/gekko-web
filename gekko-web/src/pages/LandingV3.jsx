import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { INSTAGRAM_HANDLE, INSTAGRAM_URL, WHATSAPP_URL, buildWhatsAppSolicitudeUrl } from '../utils/siteConfig';
import { InstagramGummyIcon, WhatsAppGummyIcon } from '../components/GekkoIcons';
import LegalNoticeAccordion from '../components/LegalNoticeAccordion';
import { SolicitudeCartButton, SolicitudeQuickButton } from '../components/SolicitudeDrawer';
import './LandingV3.css';

import heroBotanical from '../assets/v3/v3_hero_botanical.webp';
import frutilatoStudio from '../assets/v3/v3_frutilato_studio.webp';
import kingJuiceStudio from '../assets/v3/v3_king_juice_studio.webp';
import cubanAffairStudio from '../assets/v3/v3_cuban_affair_studio.webp';
import aceiteEditorial from '../assets/v3/v3_aceite_editorial.webp';

import sala1Floracion from '../assets/sala_floracion_general.webp';
import sala1Vegetacion from '../assets/sala_vegetacion_panoramica.webp';
import sala1Riego from '../assets/sala_riego_pulsos.webp';

import sala2General from '../assets/sala_2_sala.webp';
import sala2BarrasLed from '../assets/sala2_barras_led.webp';
import sala2Tricomas from '../assets/sala2_macro_tricomas.webp';

function GekkoDropletMark({ size = 20 }) {
  return (
    <svg width={size} height={size} viewBox="40 30 190 245" fill="none" aria-hidden="true">
      <path
        fill="#D4A359"
        d="M103.6,72.3c9.1-10.5,19.2-20.4,30.3-29.8,26.7,22.6,48.7,49.1,66.1,79.5,10.1,17.6,19.1,37.7,19.7,57.9.6,19.6-7.6,39.8-20.7,54.4-16.1,18-39.4,29.7-63.9,29.8-14.3,0-22-6.6-17.1-21.5,3.5-10.7,9.3-23.6,16.9-31.5,8.2-8.5,23.1-16.8,35.4-14.6,2.5,1.6,4.1,2.5,4.8,2.8,7.8,2.9,16.6-1.7,16.2-10.7-.4-10.4-13.3-15.4-20.6-7.5-.8.8-1.6,1.7-2.4,2.7-.6.7-1.3,1.2-2.2,1.6-3.2,1.3-6.8,1.8-10.8,1.5-4.7-.4-8.2-3.9-6.3-8.7.9-2.3,2.3-4.7,4.1-7.2,2.7-3.7,6.1-7.8,10.1-12.4,1.2-1.3,2.4-2.3,3.8-3,3.2-.7,5.7-.9,7.9-2.2,12.9-8.2.5-27.4-12-19.6-3.9,2.5-5.8,6.1-5.5,10.9.3,4.5-1.5,6.7-4.5,10.6-2.4,3.1-11.1,14.4-15.8,14.4-7.6,0-6-16-5.6-21,.3-3.2,1.3-6,3.2-8.2,1.5-1.8,2.5-3.3,2.9-4.3,3.2-8.1-3.6-16.7-12.3-15.6-7.5.9-12.3,9.3-8.5,16.1.3.6,1.4,2.1,4,5.3.6,1.6.6,3.3.6,5.9,0,5.5-.7,20.2-5.4,23.5-5.5,3.8-15.5-4.6-15.6-10.4,0-1.2-.1-2.7-.3-4.3-1.8-5.6-5.4-8.7-10.7-9.3-13.9-1.6-17.5,19.8-3.4,22.4,4.4.8,7.1,1.5,10,4.5,1.9,1.9,3.7,4.2,5.3,6.8,9.5,15.3,1.5,31.5-12.8,40-11.4,6.7-23.7,4.7-31.2-5.9-7.5-10.5-10.7-25.5-10-37.5.5-8.1,2.4-16.5,5.7-25.3,11.2-29.4,29.6-55.9,50.6-80.1Z"
      />
    </svg>
  );
}

const CATALOG_ITEMS = [
  {
    id: 'frutilato',
    name: 'Frutilato',
    kicker: 'Flor terapéutica · Cultivo colectivo',
    bg: '#F3F1E4',
    accent: '#1A382B',
    aura: '#DCE4C9',
    img: frutilatoStudio,
    alt: 'Flor botánica Frutilato cultivada en las salas de Gekko Club Social',
    story:
      'Una genética luminosa de perfil cítrico y frutal que nuestros socios suelen elegir para acompañar la jornada con calma y claridad, sin pesadez.',
    terpenes: ['Limoneno', 'Cariofileno', 'Mirceno'],
    moment: 'Uso diurno / equilibrio suave',
    origin: 'Ciclos controlados en Sala 1 y Sala 2',
  },
  {
    id: 'king-juice',
    name: 'King Juice',
    kicker: 'Flor terapéutica · Perfil cítrico-ámbar',
    bg: '#F4EBE2',
    accent: '#B07824',
    aura: '#EFE0C4',
    img: kingJuiceStudio,
    alt: 'Flor botánica King Juice con pistilos ámbar cultivada en Gekko Club Social',
    story:
      'Notas marcadas de cáscara de naranja y frutos rojos, con una presencia resinosa cálida pensada para bajar el ritmo al cierre del día.',
    terpenes: ['Limoneno', 'Linalool', 'Pineno'],
    moment: 'Tarde / distensión progresiva',
    origin: 'Lotes trazados con seguimiento de sala',
  },
  {
    id: 'cuban-affair',
    name: 'Cuban Affair',
    kicker: 'Flor terapéutica · Perfil herbal profundo',
    bg: '#EBF0EA',
    accent: '#0E2219',
    aura: '#C8DDD0',
    img: cubanAffairStudio,
    alt: 'Flor botánica Cuban Affair de verde profundo cultivada en Gekko Club Social',
    story:
      'Aroma herbal, especiado y terroso de estructura densa. Elegida por socios que buscan descanso nocturno sostenido y acompañamiento corporal.',
    terpenes: ['Mirceno', 'Humuleno', 'Cariofileno'],
    moment: 'Noche / descanso profundo',
    origin: 'Curado lento y trazabilidad por lote',
  },
  {
    id: 'aceite',
    name: 'Aceite Full-Spectrum',
    kicker: 'Derivado fitoterapéutico · Frasco 30 ml',
    bg: '#F7F1E3',
    accent: '#B07824',
    aura: '#EEDDB7',
    img: aceiteEditorial,
    alt: 'Frasco gotero de vidrio ámbar de aceite full-spectrum de Gekko Club Social',
    story:
      'Extracto estandarizado en vehículo oleoso pensado para dosificación diaria simple y acompañada junto al equipo médico de la asociación.',
    terpenes: ['Espectro completo', 'Dosificación por gota', 'Lote trazado'],
    moment: 'Según pauta médica individual',
    origin: 'Exclusivo para socios con REPROCANN activo',
  },
];

const ROOMS = [
  {
    id: 'sala-1',
    name: 'Sala 1',
    eyebrow: 'Infraestructura real · Ciclo completo',
    title: 'Orden, pulso y cuidado diario en cada mesa.',
    description:
      'Nuestra primera sala sostiene ciclos parejos todo el año: vegetación separada, iluminación LED Omnigrow y Growtech, y riego por pulsos con nuestras propias fórmulas de sales.',
    specs: [
      { label: 'Iluminación', value: 'LED Omnigrow y Growtech' },
      { label: 'Nutrición', value: 'Fórmulas propias de sales · Riego por pulsos' },
      { label: 'Seguimiento', value: 'Bitácora diaria de ciclo y lote' },
    ],
    scenes: [
      {
        id: 's1-floracion',
        label: 'Floración general',
        caption: 'Canopy uniforme en etapa de floración bajo espectro completo.',
        tag: 'Foto real · Sala 1',
        img: sala1Floracion,
        alt: 'Vista general de la etapa de floración en la Sala 1 de Gekko',
      },
      {
        id: 's1-vegetacion',
        label: 'Vegetación',
        caption: 'Desarrollo estructural sano antes del pasaje a floración.',
        tag: 'Foto real · Sala 1',
        img: sala1Vegetacion,
        alt: 'Panorámica del sector de vegetación en la Sala 1 de Gekko',
      },
      {
        id: 's1-riego',
        label: 'Riego por pulsos',
        caption: 'Distribución pareja de agua y nuestras fórmulas propias de sales.',
        tag: 'Foto real · Sala 1',
        img: sala1Riego,
        alt: 'Sistema de riego por pulsos instalado en las mesas de Sala 1',
      },
    ],
  },
  {
    id: 'sala-2',
    name: 'Sala 2',
    eyebrow: 'Infraestructura real · Alta precisión',
    title: 'Más espacio para la comunidad, mismo rigor artesanal.',
    description:
      'La segunda sala amplía la capacidad colectiva combinando luminarias Omnigrow y Growtech, nutrición diseñada a medida con fórmulas propias de sales y control fino antes de cosecha.',
    specs: [
      { label: 'Iluminación', value: 'Barras LED Omnigrow y Growtech' },
      { label: 'Nutrición', value: 'Fórmulas propias de sales minerales' },
      { label: 'Cosecha', value: 'Punto óptimo verificado en macro' },
    ],
    scenes: [
      {
        id: 's2-general',
        label: 'Vista de sala',
        caption: 'Disposición limpia y pasillos amplios para el trabajo diario.',
        tag: 'Foto real · Sala 2',
        img: sala2General,
        alt: 'Vista interior completa de la Sala 2 de Gekko Club Social',
      },
      {
        id: 's2-led',
        label: 'Barras LED',
        caption: 'Cobertura homogénea de luz para flores parejas en todo el dosel.',
        tag: 'Foto real · Sala 2',
        img: sala2BarrasLed,
        alt: 'Barras LED de espectro completo encendidas sobre el cultivo en Sala 2',
      },
      {
        id: 's2-macro',
        label: 'Macro de tricomas',
        caption: 'Inspección real de resina para definir el momento exacto de cosecha.',
        tag: 'Foto real · Sala 2',
        img: sala2Tricomas,
        alt: 'Fotografía macro real de tricomas maduros en flor de Sala 2',
      },
    ],
  },
];

function V3MediaViewer({ items, activeIndex, onChangeIndex, onClose }) {
  const dialogRef = useRef(null);
  const [isZoomed, setIsZoomed] = useState(false);
  const [origin, setOrigin] = useState({ x: 50, y: 50 });

  const isOpen = activeIndex !== null && items.length > 0 && Boolean(items[activeIndex]);
  const current = isOpen ? items[activeIndex] : null;
  const hasMultiple = items.length > 1;

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (isOpen) {
      if (!dialog.open) dialog.showModal();
    } else if (dialog.open) {
      dialog.close();
    }
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'ArrowLeft' && hasMultiple) {
        e.preventDefault();
        setIsZoomed(false);
        onChangeIndex((activeIndex - 1 + items.length) % items.length);
      } else if (e.key === 'ArrowRight' && hasMultiple) {
        e.preventDefault();
        setIsZoomed(false);
        onChangeIndex((activeIndex + 1) % items.length);
      }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [isOpen, hasMultiple, activeIndex, items.length, onChangeIndex]);

  const handleSelectIndex = (idx) => {
    setIsZoomed(false);
    setOrigin({ x: 50, y: 50 });
    onChangeIndex(idx);
  };

  const handleClose = () => {
    setIsZoomed(false);
    setOrigin({ x: 50, y: 50 });
    onClose();
  };

  const handlePointerMove = (e) => {
    if (!isZoomed) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = Math.max(0, Math.min(100, ((e.clientX - rect.left) / rect.width) * 100));
    const y = Math.max(0, Math.min(100, ((e.clientY - rect.top) / rect.height) * 100));
    setOrigin({ x, y });
  };

  const handleBackdropClick = (e) => {
    if (e.target === dialogRef.current) {
      handleClose();
    }
  };

  return (
    <dialog
      ref={dialogRef}
      className="v3-viewer-dialog"
      aria-label={current ? `Vista detallada: ${current.title}` : 'Visor de imagen'}
      onClose={handleClose}
      onClick={handleBackdropClick}
    >
      {current && (
        <div className={`v3-viewer-sheet ${current.tone === 'dark' ? 'is-dark' : 'is-light'}`}>
          <div
            className={`v3-viewer-canvas ${isZoomed ? 'is-zoomed' : ''}`}
            style={current.canvasBg ? { backgroundColor: current.canvasBg } : undefined}
            onClick={() => setIsZoomed((prev) => !prev)}
            onPointerMove={handlePointerMove}
            role="button"
            tabIndex={0}
            aria-label={isZoomed ? 'Alejar imagen' : 'Acercar imagen 2x para ver detalle'}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                setIsZoomed((prev) => !prev);
              }
            }}
          >
            <img
              key={current.src}
              src={current.src}
              alt={current.alt}
              className={`v3-viewer-img ${current.fit === 'cover' ? 'is-cover' : 'is-contain'}`}
              style={
                isZoomed
                  ? { transform: 'scale(2)', transformOrigin: `${origin.x}% ${origin.y}%` }
                  : undefined
              }
            />
            <span className="v3-viewer-zoom-hint" aria-hidden="true">
              {isZoomed ? 'Clic para alejar (1×)' : 'Clic para acercar (2×)'}
            </span>
          </div>

          <aside className="v3-viewer-aside">
            <div className="v3-viewer-top">
              <span className="v3-viewer-counter">
                {String(activeIndex + 1).padStart(2, '0')} / {String(items.length).padStart(2, '0')}
              </span>
              <button
                type="button"
                className="v3-viewer-close"
                onClick={handleClose}
                aria-label="Cerrar visor"
              >
                Cerrar ×
              </button>
            </div>

            <div className="v3-viewer-body">
              <span className="v3-viewer-kicker">{current.tag}</span>
              <h3 className="v3-viewer-title">{current.title}</h3>
              <p className="v3-viewer-desc">{current.caption}</p>

              {current.chips?.length > 0 && (
                <div className="v3-viewer-chips">
                  {current.chips.map((chip) => (
                    <span key={chip} className="v3-viewer-chip">
                      {chip}
                    </span>
                  ))}
                </div>
              )}
            </div>

            <div className="v3-viewer-footer">
              {hasMultiple && (
                <div className="v3-viewer-strip" aria-label="Elegir imagen">
                  {items.map((item, idx) => (
                    <button
                      key={`${item.title}-${idx}`}
                      type="button"
                      className={`v3-viewer-thumb ${idx === activeIndex ? 'is-active' : ''}`}
                      onClick={() => handleSelectIndex(idx)}
                      aria-label={`Ver ${item.title}`}
                      aria-pressed={idx === activeIndex}
                    >
                      <img src={item.src} alt="" />
                    </button>
                  ))}
                </div>
              )}

              {hasMultiple && (
                <div className="v3-viewer-nav">
                  <button
                    type="button"
                    className="v3-viewer-nav-btn"
                    onClick={() =>
                      handleSelectIndex((activeIndex - 1 + items.length) % items.length)
                    }
                  >
                    ← Anterior
                  </button>
                  <button
                    type="button"
                    className="v3-viewer-nav-btn"
                    onClick={() => handleSelectIndex((activeIndex + 1) % items.length)}
                  >
                    Siguiente →
                  </button>
                </div>
              )}
            </div>
          </aside>
        </div>
      )}
    </dialog>
  );
}

export default function LandingV3() {
  const [selectedCatalogId, setSelectedCatalogId] = useState(CATALOG_ITEMS[0].id);
  const [selectedRoomId, setSelectedRoomId] = useState(ROOMS[0].id);
  const [selectedSceneIdx, setSelectedSceneIdx] = useState(0);
  const [lightboxState, setLightboxState] = useState({ group: null, index: null });

  useEffect(() => {
    document.title = 'Gekko Club Social · Asociación Civil REPROCANN';
    document.documentElement.classList.add('v3-snap-active');
    return () => {
      document.documentElement.classList.remove('v3-snap-active');
    };
  }, []);

  const activeItem = CATALOG_ITEMS.find((item) => item.id === selectedCatalogId) || CATALOG_ITEMS[0];
  const activeRoom = ROOMS.find((room) => room.id === selectedRoomId) || ROOMS[0];
  const activeScene = activeRoom.scenes[selectedSceneIdx] || activeRoom.scenes[0];

  const catalogLightboxItems = useMemo(
    () =>
      CATALOG_ITEMS.map((item) => ({
        src: item.img,
        alt: item.alt,
        tag: item.kicker,
        title: item.name,
        caption: item.story,
        chips: item.terpenes,
        canvasBg: item.bg,
        tone: 'light',
        fit: 'contain',
      })),
    []
  );

  const roomLightboxItems = useMemo(
    () =>
      ROOMS.flatMap((room) =>
        room.scenes.map((scene) => ({
          src: scene.img,
          alt: scene.alt,
          tag: scene.tag,
          title: `${room.name} · ${scene.label}`,
          caption: scene.caption,
          chips: room.specs.map((s) => s.value),
          canvasBg: '#09150F',
          tone: 'dark',
          fit: 'cover',
        }))
      ),
    []
  );

  const openCatalogLightbox = () => {
    const idx = CATALOG_ITEMS.findIndex((item) => item.id === activeItem.id);
    setLightboxState({ group: 'catalog', index: idx >= 0 ? idx : 0 });
  };

  const openRoomLightbox = () => {
    const offset = activeRoom.id === 'sala-2' ? ROOMS[0].scenes.length : 0;
    setLightboxState({ group: 'rooms', index: offset + selectedSceneIdx });
  };

  const activeLightboxItems =
    lightboxState.group === 'catalog'
      ? catalogLightboxItems
      : lightboxState.group === 'rooms'
        ? roomLightboxItems
        : [];

  const handleRoomChange = (roomId) => {
    setSelectedRoomId(roomId);
    setSelectedSceneIdx(0);
  };

  return (
    <div className="v3-root">
      <header className="v3-header">
        <div className="v3-container v3-header-inner">
          <Link to="/v3" className="v3-brand" aria-label="Gekko Club Social">
            <span className="v3-brand-badge">
              <GekkoDropletMark size={20} />
            </span>
            <span>
              <span className="v3-brand-name">Gekko Club Social</span>
              <span className="v3-brand-sub">Asociación Civil · Ley 27.350</span>
            </span>
          </Link>

          <nav className="v3-nav" aria-label="Navegación principal">
            <a href="#comunidad">Comunidad</a>
            <a href="#catalogo">Catálogo</a>
            <a href="#salas">Las Salas</a>
            <a href="#sumarte">Cómo sumarte</a>
          </nav>

          <div className="v3-header-actions" style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <SolicitudeCartButton variant="warm" />
            <Link to="/v3/asociarse" className="v3-btn v3-btn-primary">
              Asociarme
            </Link>
          </div>
        </div>
      </header>

      <main>
        {/* Beat 1: Hero Editorial Comunitario */}
        <section className="v3-hero v3-snap-section" aria-labelledby="v3-hero-heading">
          <div className="v3-container">
            <div className="v3-hero-stage">
              <img
                src={heroBotanical}
                alt="Mesa editorial con luz natural, frasco gotero ámbar y rama botánica"
                className="v3-hero-bg"
                fetchPriority="high"
              />
              <div className="v3-hero-scrim" aria-hidden="true" />

              <div className="v3-hero-content">
                <span className="v3-eyebrow">
                  <span className="v3-eyebrow-dot" aria-hidden="true" />
                  Asociación Civil sin fines de lucro · REPROCANN
                </span>
                <h1 id="v3-hero-heading" className="v3-hero-title">
                  Cultivo colectivo, <em>cuidado real</em> y puertas abiertas.
                </h1>
                <p className="v3-hero-lead">
                  Somos una comunidad regulada bajo la Ley 27.350. Cultivamos de forma transparente
                  en salas propias, con trazabilidad por lote y acompañamiento médico para cada socio.
                </p>
                <div className="v3-hero-ctas">
                  <Link to="/v3/asociarse" className="v3-btn v3-btn-primary">
                    Quiero asociarme
                  </Link>
                  <a href="#salas" className="v3-btn v3-btn-ghost">
                    Recorrer las salas
                  </a>
                </div>
              </div>
            </div>

            <div className="v3-hero-strip" aria-label="Pilares institucionales">
              <div className="v3-strip-item">
                <span className="v3-strip-label">Marco legal</span>
                <span className="v3-strip-value">Ley 27.350 · Vinculación REPROCANN</span>
              </div>
              <div className="v3-strip-item">
                <span className="v3-strip-label">Naturaleza</span>
                <span className="v3-strip-value">Asociación Civil sin fines de lucro</span>
              </div>
              <div className="v3-strip-item">
                <span className="v3-strip-label">Cuidado integral</span>
                <span className="v3-strip-value">Acompañamiento médico y trazabilidad</span>
              </div>
            </div>
          </div>
        </section>

        {/* Beat 2: Comunidad */}
        <section id="comunidad" className="v3-community v3-snap-section">
          <div className="v3-container">
            <div className="v3-section-head">
              <div>
                <span className="v3-eyebrow">
                  <span className="v3-eyebrow-dot" aria-hidden="true" />
                  Por qué existimos
                </span>
                <h2 className="v3-h2">
                  Un club hecho por personas, <em>no una vidriera comercial.</em>
                </h2>
              </div>
              <p className="v3-section-desc">
                En Gekko no hay venta al público ni intermediarios. Compartimos el esfuerzo del
                cultivo en comunidad para que cada socio acceda a flores y aceites con origen claro.
              </p>
            </div>

            <div className="v3-pillars">
              <article className="v3-pillar">
                <span className="v3-pillar-num">01 / COMUNIDAD</span>
                <h3>Asociación abierta y transparente</h3>
                <p>
                  Cada socio participa bajo estatuto civil, cuota social solidaria y vinculación
                  vigente en REPROCANN, con reglas claras desde el primer día.
                </p>
              </article>
              <article className="v3-pillar">
                <span className="v3-pillar-num">02 / SALUD</span>
                <h3>Acompañamiento médico real</h3>
                <p>
                  Trabajamos junto a profesionales de la salud para orientar perfiles, dosis y
                  seguimiento clínico respetando tu privacidad y tu historia médica.
                </p>
              </article>
              <article className="v3-pillar">
                <span className="v3-pillar-num">03 / ORIGEN</span>
                <h3>Sabés exactamente qué cultivamos</h3>
                <p>
                  Desde la selección de madres hasta el curado en frasco, cada ciclo queda
                  registrado por sala y lote para que siempre sepas qué estás recibiendo.
                </p>
              </article>
            </div>
          </div>
        </section>

        {/* Beat 3: Catalogo Vivo con Cambio Dinamico de Atmosfera */}
        <section
          id="catalogo"
          className="v3-catalog v3-snap-section"
          style={{
            '--v3-cat-bg': activeItem.bg,
            '--v3-cat-accent': activeItem.accent,
            '--v3-cat-aura': activeItem.aura,
          }}
        >
          <div className="v3-container">
            <div className="v3-section-head">
              <div>
                <span className="v3-eyebrow">
                  <span className="v3-eyebrow-dot" aria-hidden="true" />
                  Catálogo colectivo
                </span>
                <h2 className="v3-h2">
                  Nuestras genéticas y <em>derivados terapéuticos.</em>
                </h2>
              </div>
              <p className="v3-section-desc">
                Explorá las variedades que rotan en nuestros ciclos de cultivo y el aceite
                estandarizado de la asociación. Acceso exclusivo para socios vinculados.
              </p>
            </div>

            <div className="v3-catalog-tabs" role="tablist" aria-label="Seleccionar genética o derivado">
              {CATALOG_ITEMS.map((item) => {
                const isSelected = item.id === activeItem.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    className="v3-tab-btn"
                    onClick={() => setSelectedCatalogId(item.id)}
                  >
                    <span className="v3-tab-dot" aria-hidden="true" />
                    {item.name}
                  </button>
                );
              })}
            </div>

            <div className="v3-catalog-grid" role="tabpanel">
              <button
                type="button"
                className="v3-catalog-visual"
                onClick={openCatalogLightbox}
                aria-label={`Ampliar imagen de ${activeItem.name}`}
              >
                <span className="v3-zoom-pill" aria-hidden="true">
                  Ampliar
                </span>
                <div className="v3-catalog-aura" aria-hidden="true" />
                <img
                  key={activeItem.id}
                  src={activeItem.img}
                  alt={activeItem.alt}
                  className="v3-catalog-img"
                  loading="lazy"
                />
              </button>

              <div className="v3-catalog-info">
                <span className="v3-cat-kicker">{activeItem.kicker}</span>
                <h3 className="v3-cat-title">{activeItem.name}</h3>
                <p className="v3-cat-story">{activeItem.story}</p>

                <div className="v3-cat-tags" aria-label="Perfil aromático y notas">
                  {activeItem.terpenes.map((terp) => (
                    <span key={terp} className="v3-cat-tag">
                      {terp}
                    </span>
                  ))}
                </div>

                <div className="v3-cat-meta">
                  <div className="v3-cat-meta-item">
                    <span>Orientación habitual</span>
                    <strong>{activeItem.moment}</strong>
                  </div>
                  <div className="v3-cat-meta-item">
                    <span>Origen y trazabilidad</span>
                    <strong>{activeItem.origin}</strong>
                  </div>
                </div>

                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', alignItems: 'center', marginTop: '14px' }}>
                  <SolicitudeQuickButton variant="warm" item={activeItem} />
                  <a
                    href={buildWhatsAppSolicitudeUrl({
                      items: [
                        {
                          name: activeItem.name,
                          unit: /aceite/i.test(activeItem.name) ? 'frasco' : 'g',
                          quantity: /aceite/i.test(activeItem.name) ? 1 : 5,
                        },
                      ],
                    })}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="v3-btn v3-btn-secondary"
                  >
                    O escribinos por WhatsApp ↗
                  </a>
                </div>

                <p className="v3-cat-note">
                  La disponibilidad depende de cada cosecha colectiva y se coordina únicamente
                  dentro de la asociación para socios con vinculación REPROCANN vigente.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Beat 4: Las Salas de Cultivo (Pabellon Dark Botanical suavizado) */}
        <section id="salas" className="v3-rooms v3-snap-section">
          <div className="v3-rooms-shell">
            <div className="v3-rooms-head">
              <div className="v3-rooms-head-copy">
                <span className="v3-eyebrow">
                  <span className="v3-eyebrow-dot" aria-hidden="true" />
                  Puertas adentro
                </span>
                <h2 className="v3-h2">
                  Así son nuestras <em>salas reales de cultivo.</em>
                </h2>
                <p className="v3-section-desc">
                  Recorré el trabajo real de Sala 1 y Sala 2. Tocá cualquier foto para ampliarla y
                  explorar los detalles de cada etapa.
                </p>
              </div>

              <div className="v3-room-switcher" role="tablist" aria-label="Seleccionar sala de cultivo">
                {ROOMS.map((room) => (
                  <button
                    key={room.id}
                    type="button"
                    role="tab"
                    aria-selected={room.id === activeRoom.id}
                    className="v3-room-tab"
                    onClick={() => handleRoomChange(room.id)}
                  >
                    {room.name}
                  </button>
                ))}
              </div>
            </div>

            <div className="v3-room-layout">
              <div className="v3-room-media">
                <button
                  type="button"
                  className="v3-room-stage"
                  onClick={openRoomLightbox}
                  aria-label={`Ampliar foto: ${activeScene.label} (${activeRoom.name})`}
                >
                  <span className="v3-zoom-pill" aria-hidden="true">
                    Ampliar
                  </span>
                  <img
                    key={activeScene.id}
                    src={activeScene.img}
                    alt={activeScene.alt}
                    className="v3-room-photo"
                    loading="lazy"
                  />
                  <div className="v3-room-caption">
                    <div>
                      <strong>{activeScene.label}</strong>
                      <span>{activeScene.caption}</span>
                    </div>
                    <span className="v3-room-badge">{activeScene.tag}</span>
                  </div>
                </button>

                <div className="v3-room-thumbs" aria-label={`Escenas de ${activeRoom.name}`}>
                  {activeRoom.scenes.map((scene, index) => (
                    <button
                      key={scene.id}
                      type="button"
                      aria-pressed={index === selectedSceneIdx}
                      className="v3-thumb-btn"
                      onClick={() => setSelectedSceneIdx(index)}
                    >
                      <img src={scene.img} alt={scene.alt} loading="lazy" />
                      <span className="v3-thumb-label">{scene.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              <aside className="v3-room-panel">
                <div>
                  <span className="v3-eyebrow">{activeRoom.eyebrow}</span>
                  <h3>{activeRoom.title}</h3>
                  <p>{activeRoom.description}</p>
                </div>

                <ul className="v3-room-specs">
                  {activeRoom.specs.map((spec) => (
                    <li key={spec.label}>
                      <span>{spec.label}</span>
                      <strong>{spec.value}</strong>
                    </li>
                  ))}
                </ul>

                <div>
                  <Link to="/v3/asociarse" className="v3-btn v3-btn-light">
                    Conocer requisitos de ingreso
                  </Link>
                </div>
              </aside>
            </div>
          </div>
        </section>

        {/* Beat 5: Como sumarte + Manifiesto */}
        <section id="sumarte" className="v3-join v3-snap-section">
          <div className="v3-container">
            <div className="v3-section-head">
              <div>
                <span className="v3-eyebrow">
                  <span className="v3-eyebrow-dot" aria-hidden="true" />
                  Paso a paso
                </span>
                <h2 className="v3-h2">
                  Sumarte a la comunidad es <em>claro y acompañado.</em>
                </h2>
              </div>
              <p className="v3-section-desc">
                Te guiamos en cada paso administrativo y médico para que tu vinculación con la
                asociación quede ordenada desde el primer día.
              </p>
            </div>

            <div className="v3-steps">
              <article className="v3-step">
                <span className="v3-step-num">01</span>
                <h3>Charla e ingreso</h3>
                <p>
                  Completás la solicitud inicial y te contamos cómo funciona la asociación, las
                  normas de convivencia y la cuota social.
                </p>
              </article>
              <article className="v3-step">
                <span className="v3-step-num">02</span>
                <h3>Vinculación REPROCANN</h3>
                <p>
                  Si ya tenés trámite activo lo vinculamos con Gekko; si todavía no, te orientamos
                  con el equipo médico para gestionarlo.
                </p>
              </article>
              <article className="v3-step">
                <span className="v3-step-num">03</span>
                <h3>Acompañamiento continuo</h3>
                <p>
                  Una vez activo como socio, seguís el estado de cada ciclo, consultás trazabilidad
                  de lotes y coordinás tus retiros dentro del marco legal.
                </p>
              </article>
            </div>

            <div className="v3-manifesto">
              <div className="v3-manifesto-copy">
                <span className="v3-eyebrow" style={{ color: '#D4A359' }}>
                  Gekko Club Social · Asociación Civil
                </span>
                <h2>Cultivar en comunidad es cuidar mejor la salud de todos.</h2>
                <p>
                  Si querés conocer el club, consultar requisitos de asociación o iniciar tu
                  vinculación REPROCANN, escribinos y te acompañamos sin vueltas.
                </p>
              </div>
              <Link to="/v3/asociarse" className="v3-btn v3-btn-light">
                Iniciar solicitud de asociación
              </Link>
            </div>
          </div>
        </section>
      </main>

      <footer className="v3-footer">
        <div className="v3-container">
          <div className="v3-footer-grid">
            <div>
              <Link to="/v3" className="v3-footer-brand">
                <span className="v3-brand-badge">
                  <GekkoDropletMark size={20} />
                </span>
                <span>
                  <span className="v3-brand-name">Gekko Club Social</span>
                  <span className="v3-brand-sub">Asociación Civil · CABA</span>
                </span>
              </Link>
              <p className="v3-footer-about">
                Asociación Civil sin fines de lucro dedicada al cultivo solidario, trazabilidad
                botánica y acompañamiento médico bajo Ley Nacional 27.350 y REPROCANN.
              </p>
            </div>

            <div className="v3-footer-col">
              <h4>Recorrido</h4>
              <ul className="v3-footer-list">
                <li><a href="#comunidad">Comunidad</a></li>
                <li><a href="#catalogo">Catálogo colectivo</a></li>
                <li><a href="#salas">Las Salas</a></li>
                <li><a href="#sumarte">Cómo sumarte</a></li>
              </ul>
            </div>

            <div className="v3-footer-col">
              <h4>Asociación</h4>
              <ul className="v3-footer-list">
                <li><Link to="/v3/asociarse">Solicitar admisión</Link></li>
                <li><Link to="/verificar">Verificar trazabilidad QR</Link></li>
                <li><Link to="/">Sitio principal</Link></li>
                <li><Link to="/v2">Explorar versión anterior</Link></li>
              </ul>
            </div>

            <div className="v3-footer-col">
              <h4>Contacto directo</h4>
              <ul className="v3-footer-list">
                <li>
                  <a href={WHATSAPP_URL} target="_blank" rel="noopener noreferrer">
                    <WhatsAppGummyIcon size={16} />
                    WhatsApp institucional
                  </a>
                </li>
                <li>
                  <a href={INSTAGRAM_URL} target="_blank" rel="noopener noreferrer">
                    <InstagramGummyIcon size={16} />
                    {INSTAGRAM_HANDLE}
                  </a>
                </li>
              </ul>
            </div>
          </div>

          <LegalNoticeAccordion variant="dark" />

          <div className="v3-footer-bottom">
            <span>
              © {new Date().getFullYear()} Gekko Club Social · Asociación Civil sin fines de lucro.
            </span>
            <span>
              Uso exclusivo para socios vinculados · Ley 27.350 · Protección de Datos Ley 25.326.
            </span>
          </div>
        </div>
      </footer>

      <V3MediaViewer
        items={activeLightboxItems}
        activeIndex={lightboxState.index}
        onChangeIndex={(nextIdx) =>
          setLightboxState((prev) => ({ ...prev, index: nextIdx }))
        }
        onClose={() => setLightboxState({ group: null, index: null })}
      />
    </div>
  );
}
