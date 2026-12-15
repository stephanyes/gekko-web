import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { INSTAGRAM_HANDLE, INSTAGRAM_URL, WHATSAPP_URL, buildWhatsAppSolicitudeUrl } from '../utils/siteConfig';
import { InstagramGummyIcon, WhatsAppGummyIcon } from '../components/GekkoIcons';
import LegalNoticeAccordion from '../components/LegalNoticeAccordion';
import { SolicitudeCartButton, SolicitudeQuickButton } from '../components/SolicitudeDrawer';
import './LandingV4.css';

import heroDarkroom from '../assets/v4/v4_hero_darkroom.webp';
import frutilatoSpecimen from '../assets/v3/v3_frutilato_studio.webp';
import kingJuiceSpecimen from '../assets/v4/v4_king_juice_specimen.webp';
import cubanAffairSpecimen from '../assets/v4/v4_cuban_affair_specimen.webp';
import aceiteSpecimen from '../assets/v4/v4_aceite_specimen.webp';
import reprocannExplainer from '../assets/v4/v4_reprocann_explainer.webp';
import salasMacroBackdrop from '../assets/v4/v4_salas_macro_backdrop.webp';

import florFrutilatoReal from '../assets/flor_frutilato.webp';
import sala2Video from '../assets/sala_2_video.mp4';
import sala1Floracion from '../assets/sala_floracion_general.webp';
import sala1Vegetacion from '../assets/sala_vegetacion_panoramica.webp';
import sala1Riego from '../assets/sala_riego_pulsos.webp';
import sala2General from '../assets/sala_2_sala.webp';
import sala2BarrasLed from '../assets/sala2_barras_led.webp';
import sala2Tricomas from '../assets/sala2_macro_tricomas.webp';

function GekkoDropletMark({ size = 20, color = '#C8E05A' }) {
  return (
    <svg width={size} height={size} viewBox="40 30 190 245" fill="none" aria-hidden="true">
      <path
        fill={color}
        d="M103.6,72.3c9.1-10.5,19.2-20.4,30.3-29.8,26.7,22.6,48.7,49.1,66.1,79.5,10.1,17.6,19.1,37.7,19.7,57.9.6,19.6-7.6,39.8-20.7,54.4-16.1,18-39.4,29.7-63.9,29.8-14.3,0-22-6.6-17.1-21.5,3.5-10.7,9.3-23.6,16.9-31.5,8.2-8.5,23.1-16.8,35.4-14.6,2.5,1.6,4.1,2.5,4.8,2.8,7.8,2.9,16.6-1.7,16.2-10.7-.4-10.4-13.3-15.4-20.6-7.5-.8.8-1.6,1.7-2.4,2.7-.6.7-1.3,1.2-2.2,1.6-3.2,1.3-6.8,1.8-10.8,1.5-4.7-.4-8.2-3.9-6.3-8.7.9-2.3,2.3-4.7,4.1-7.2,2.7-3.7,6.1-7.8,10.1-12.4,1.2-1.3,2.4-2.3,3.8-3,3.2-.7,5.7-.9,7.9-2.2,12.9-8.2.5-27.4-12-19.6-3.9,2.5-5.8,6.1-5.5,10.9.3,4.5-1.5,6.7-4.5,10.6-2.4,3.1-11.1,14.4-15.8,14.4-7.6,0-6-16-5.6-21,.3-3.2,1.3-6,3.2-8.2,1.5-1.8,2.5-3.3,2.9-4.3,3.2-8.1-3.6-16.7-12.3-15.6-7.5.9-12.3,9.3-8.5,16.1.3.6,1.4,2.1,4,5.3.6,1.6.6,3.3.6,5.9,0,5.5-.7,20.2-5.4,23.5-5.5,3.8-15.5-4.6-15.6-10.4,0-1.2-.1-2.7-.3-4.3-1.8-5.6-5.4-8.7-10.7-9.3-13.9-1.6-17.5,19.8-3.4,22.4,4.4.8,7.1,1.5,10,4.5,1.9,1.9,3.7,4.2,5.3,6.8,9.5,15.3,1.5,31.5-12.8,40-11.4,6.7-23.7,4.7-31.2-5.9-7.5-10.5-10.7-25.5-10-37.5.5-8.1,2.4-16.5,5.7-25.3,11.2-29.4,29.6-55.9,50.6-80.1Z"
      />
    </svg>
  );
}

const CATALOG_SPECIMENS = [
  {
    id: 'frutilato',
    index: '01',
    name: 'Frutilato',
    subtitle: 'Flor terapéutica · Cultivo colectivo',
    lot: 'LOTE GK-FRU · SALA 1 / 2',
    img: frutilatoSpecimen,
    realImg: florFrutilatoReal,
    alt: 'Espécimen botánico Frutilato cultivado en las salas de Gekko Club Social',
    story:
      'Perfil cítrico y frutal de presencia luminosa. Nuestros socios suelen elegirla para acompañar la jornada con claridad y equilibrio suave, sin pesadez.',
    terpenes: ['Limoneno', 'Cariofileno', 'Mirceno'],
    orientation: 'Uso diurno · Equilibrio suave',
    traceability: 'Ciclo controlado en Sala 1 y Sala 2 con bitácora de lote',
  },
  {
    id: 'king-juice',
    index: '02',
    name: 'King Juice',
    subtitle: 'Flor terapéutica · Perfil cítrico-ámbar',
    lot: 'LOTE GK-KJU · SALA 2',
    img: kingJuiceSpecimen,
    alt: 'Espécimen botánico King Juice con pistilos ámbar sobre plinto mineral',
    story:
      'Notas marcadas de cáscara de naranja y frutos rojos sobre una resina cálida, orientada a bajar el ritmo y sostener la distensión al cierre del día.',
    terpenes: ['Limoneno', 'Linalool', 'Pineno'],
    orientation: 'Tarde · Distensión progresiva',
    traceability: 'Seguimiento ambiental diario y curado monitoreado',
  },
  {
    id: 'cuban-affair',
    index: '03',
    name: 'Cuban Affair',
    subtitle: 'Flor terapéutica · Perfil herbal profundo',
    lot: 'LOTE GK-CUB · SALA 1',
    img: cubanAffairSpecimen,
    alt: 'Espécimen botánico Cuban Affair de verde profundo sobre plinto mineral',
    story:
      'Aroma herbal, especiado y terroso de estructura densa. Elegida por socios que priorizan el descanso nocturno sostenido y el acompañamiento corporal.',
    terpenes: ['Mirceno', 'Humuleno', 'Cariofileno'],
    orientation: 'Noche · Descanso profundo',
    traceability: 'Curado lento y trazabilidad completa por lote',
  },
  {
    id: 'aceite',
    index: '04',
    name: 'Aceite Full-Spectrum',
    subtitle: 'Derivado fitoterapéutico · Frasco 30 ml',
    lot: 'LOTE GK-OIL · EXTRACTO ESTANDARIZADO',
    img: aceiteSpecimen,
    alt: 'Frasco gotero de vidrio ámbar de aceite full-spectrum de Gekko Club Social',
    story:
      'Extracto en vehículo oleoso pensado para una dosificación diaria precisa y simple, siempre acompañada por el equipo médico de la asociación.',
    terpenes: ['Espectro completo', 'Dosificación por gota', 'Vidrio ámbar 30 ml'],
    orientation: 'Según pauta médica individual',
    traceability: 'Exclusivo para socios vinculados bajo REPROCANN',
  },
];

const ROOMS_DATA = [
  {
    id: 'sala-1',
    code: 'SALA 01',
    title: 'Ciclo completo y pulso diario',
    summary:
      'Vegetación y floración en ambientes separados, iluminación LED Omnigrow y Growtech y riego automatizado por pulsos con nuestras propias fórmulas de sales minerales.',
    specs: [
      { k: 'Iluminación', v: 'LED Omnigrow & Growtech' },
      { k: 'Nutrición', v: 'Fórmulas propias de sales · Riego por pulsos' },
      { k: 'Registro', v: 'Bitácora diaria de ciclo, EC/pH y lote' },
    ],
    photos: [
      {
        id: 's1-floracion',
        label: 'Floración general',
        caption: 'Canopy parejo en etapa de floración bajo espectro LED completo.',
        img: sala1Floracion,
        alt: 'Vista general de floración en Sala 1 de Gekko Club Social',
      },
      {
        id: 's1-vegetacion',
        label: 'Vegetación',
        caption: 'Desarrollo estructural parejo previo al paso a floración.',
        img: sala1Vegetacion,
        alt: 'Sector de vegetación en Sala 1 de Gekko',
      },
      {
        id: 's1-riego',
        label: 'Riego por pulsos',
        caption: 'Líneas de riego automatizado con nuestras propias fórmulas de sales minerales.',
        img: sala1Riego,
        alt: 'Sistema de riego por pulsos en Sala 1 de Gekko',
      },
    ],
  },
  {
    id: 'sala-2',
    code: 'SALA 02',
    title: 'Alta densidad LED y macro de resina',
    summary:
      'Barras LED de espectro calibrado, control térmico y de humedad en tiempo real y seguimiento óptico de maduración de tricomas antes de cada cosecha.',
    specs: [
      { k: 'Espectro', v: 'Barras LED Omnigrow & Growtech' },
      { k: 'Nutrición', v: 'Sales minerales formuladas por el equipo' },
      { k: 'Control óptico', v: 'Inspección macro de tricomas por lote' },
    ],
    photos: [
      {
        id: 's2-general',
        label: 'Vista general Sala 2',
        caption: 'Mesa principal de cultivo en floración avanzada.',
        img: sala2General,
        alt: 'Vista general de la Sala 2 de cultivo de Gekko',
      },
      {
        id: 's2-led',
        label: 'Barras LED',
        caption: 'Distribución lumínica uniforme con equipos Omnigrow y Growtech.',
        img: sala2BarrasLed,
        alt: 'Barras LED en Sala 2 de Gekko Club Social',
      },
      {
        id: 's2-tricomas',
        label: 'Macro real de tricomas',
        caption: 'Lectura directa de resina para definir el punto exacto de cosecha.',
        img: sala2Tricomas,
        alt: 'Fotografía macro real de tricomas en Sala 2 de Gekko',
      },
    ],
  },
];

const REPROCANN_ROUTES = [
  {
    id: 'aprobado',
    shortLabel: 'Ya tengo aprobado',
    stationY: 22,
    code: 'RUTA A · DIRECTA',
    title: 'Ya tengo REPROCANN aprobado',
    summary: 'Contás con tu credencial vigente y querés vincularla con la asociación.',
    steps: [
      'Compartís tu estado en la solicitud de admisión (sin subir datos sensibles acá).',
      'Coordinamos la charla de bienvenida institucional y revisamos tu código de vinculación.',
      'Validamos la vinculación con la Asociación Civil y activamos tu acompañamiento como socio.',
    ],
    eta: 'Ingreso coordinado en la primera entrevista',
    pathD: 'M 215 118 C 300 118, 305 245, 390 250',
  },
  {
    id: 'en_curso',
    shortLabel: 'En trámite',
    stationY: 50,
    code: 'RUTA B · SEGUIMIENTO',
    title: 'Mi trámite está en curso',
    summary: 'Ya hiciste la consulta médica y estás esperando la aprobación en el sistema.',
    steps: [
      'Dejás tu solicitud para reservar tu entrevista informativa mientras avanza el registro.',
      'Te explicamos la documentación institucional y resolvemos dudas sobre el vínculo asociativo.',
      'Apenas se aprueba tu credencial, completamos la vinculación sin demoras.',
    ],
    eta: 'Entrevista previa + vinculación al aprobarse',
    pathD: 'M 215 280 L 390 280',
  },
  {
    id: 'sin_tramite',
    shortLabel: 'Todavía no inicié',
    stationY: 78,
    code: 'RUTA C · DESDE CERO',
    title: 'Todavía no inicié el trámite',
    summary: 'Querés empezar bien asesorado bajo Ley 27.350 junto a profesionales de la salud.',
    steps: [
      'Te orientamos sobre los pasos del registro REPROCANN y los requisitos vigentes.',
      'Te acercamos canales de consulta con profesionales médicos habilitados para evaluar tu caso.',
      'Una vez iniciado o aprobado el trámite, te acompañamos en la vinculación con Gekko.',
    ],
    eta: 'Orientación inicial + consulta médica + vinculación',
    pathD: 'M 215 442 C 300 442, 305 315, 390 310',
  },
];

function V4CinemaLightbox({ items, activeIndex, onChangeIndex, onClose }) {
  const isOpen = activeIndex !== null && items.length > 0 && Boolean(items[activeIndex]);
  const current = isOpen ? items[activeIndex] : null;
  const hasMultiple = items.length > 1;

  useEffect(() => {
    if (!isOpen) return undefined;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      } else if (hasMultiple && e.key === 'ArrowLeft') {
        e.preventDefault();
        onChangeIndex((activeIndex - 1 + items.length) % items.length);
      } else if (hasMultiple && e.key === 'ArrowRight') {
        e.preventDefault();
        onChangeIndex((activeIndex + 1) % items.length);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [isOpen, hasMultiple, activeIndex, items.length, onChangeIndex, onClose]);

  if (!isOpen || !current) return null;

  return (
    <div
      className="v4-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label={current.title || current.alt}
      onClick={onClose}
    >
      <div className="v4-modal-sheet" onClick={(e) => e.stopPropagation()}>
        <div className="v4-modal-stage">
          <img
            src={current.src}
            alt={current.alt}
            className="v4-modal-img"
            decoding="async"
          />

          {hasMultiple && (
            <div className="v4-modal-thumbs" role="tablist" aria-label="Miniaturas de la galería">
              {items.map((item, idx) => (
                <button
                  key={`${item.src}-${idx}`}
                  type="button"
                  role="tab"
                  aria-selected={idx === activeIndex}
                  className={`v4-modal-thumb ${idx === activeIndex ? 'is-active' : ''}`}
                  onClick={() => onChangeIndex(idx)}
                >
                  <img src={item.src} alt="" />
                </button>
              ))}
            </div>
          )}
        </div>

        <aside className="v4-modal-aside">
          <div className="v4-modal-aside-top">
            <span className="v4-modal-counter">
              {String(activeIndex + 1).padStart(2, '0')} / {String(items.length).padStart(2, '0')}
            </span>
            <button
              type="button"
              className="v4-modal-close"
              onClick={onClose}
              aria-label="Cerrar vista ampliada"
            >
              Cerrar ×
            </button>
          </div>

          <div className="v4-modal-aside-body">
            {current.tag && <span className="v4-mono-tag-dark">{current.tag}</span>}
            {current.title && <h3 className="v4-modal-title">{current.title}</h3>}
            {current.caption && <p className="v4-modal-caption">{current.caption}</p>}
          </div>

          <div className="v4-modal-aside-foot">
            {hasMultiple ? (
              <div className="v4-modal-nav-row">
                <button
                  type="button"
                  className="v4-modal-nav-btn"
                  onClick={() => onChangeIndex((activeIndex - 1 + items.length) % items.length)}
                >
                  ← Anterior
                </button>
                <button
                  type="button"
                  className="v4-modal-nav-btn is-primary"
                  onClick={() => onChangeIndex((activeIndex + 1) % items.length)}
                >
                  Siguiente →
                </button>
              </div>
            ) : (
              <span className="v4-modal-kbd">ESC para cerrar</span>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}

function SpecimenCard({ item, onOpenLightbox }) {
  return (
    <article className="v4-specimen-card">
      <div
        className="v4-specimen-stage"
        onClick={() => onOpenLightbox(item)}
      >
        <img
          src={item.img}
          alt={item.alt}
          className="v4-specimen-img"
          loading="lazy"
          decoding="async"
        />

        <span className="v4-specimen-index">{item.index}</span>
      </div>

      <div className="v4-specimen-meta">
        <div className="v4-specimen-top">
          <span className="v4-mono-tag">{item.lot}</span>
          <button
            type="button"
            className="v4-expand-btn"
            onClick={() => onOpenLightbox(item)}
          >
            Ampliar ficha ↗
          </button>
        </div>

        <h3 className="v4-specimen-name">{item.name}</h3>
        <p className="v4-specimen-sub">{item.subtitle}</p>
        <p className="v4-specimen-story">{item.story}</p>

        <div className="v4-terpene-row" aria-label="Perfil terpénico y atributos">
          {item.terpenes.map((terp) => (
            <span key={terp} className="v4-terpene-chip">
              {terp}
            </span>
          ))}
        </div>

        <div className="v4-specimen-foot" style={{ flexWrap: 'wrap', gap: '8px' }}>
          <span className="v4-specimen-orient">{item.orientation}</span>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', alignItems: 'center' }}>
            <SolicitudeQuickButton
              variant="warm"
              item={{ ...item, lote: item.lot }}
            />
            <a
              href={buildWhatsAppSolicitudeUrl({
                items: [
                  {
                    name: item.name,
                    lote: item.lot,
                    unit: /aceite/i.test(item.name) ? 'frasco' : 'g',
                    quantity: /aceite/i.test(item.name) ? 1 : 5,
                  },
                ],
              })}
              target="_blank"
              rel="noopener noreferrer"
              className="v4-specimen-request"
            >
              <WhatsAppGummyIcon size={15} />
              O escribinos ↗
            </a>
          </div>
        </div>
      </div>
    </article>
  );
}

export default function LandingV4() {
  const reelWrapRef = useRef(null);
  const reelViewportRef = useRef(null);
  const reelTrackRef = useRef(null);
  const portalRef = useRef(null);
  const videoRef = useRef(null);

  const [navTheme, setNavTheme] = useState('dark');
  const [heroShift, setHeroShift] = useState(0);
  const [reelProgress, setReelProgress] = useState(0);
  const [reelMaxShift, setReelMaxShift] = useState(0);
  const [portalProgress, setPortalProgress] = useState(0);
  const [activeRoomId, setActiveRoomId] = useState('sala-2');
  const [activeRouteId, setActiveRouteId] = useState('aprobado');
  const [videoPlaying, setVideoPlaying] = useState(true);
  const [lightboxState, setLightboxState] = useState({ items: [], index: null });

  const activeRoom = useMemo(
    () => ROOMS_DATA.find((r) => r.id === activeRoomId) || ROOMS_DATA[0],
    [activeRoomId]
  );

  const activeRoute = useMemo(
    () => REPROCANN_ROUTES.find((r) => r.id === activeRouteId) || REPROCANN_ROUTES[0],
    [activeRouteId]
  );

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let rafId = 0;

    const updateOnScroll = () => {
      rafId = 0;
      const vh = window.innerHeight || 900;
      const sy = window.scrollY || 0;

      // Adaptive navbar surface based on current scene
      const catalogEl = document.getElementById('catalogo');
      const salasEl = document.getElementById('salas');
      const reproEl = document.getElementById('reprocann');
      const cierreEl = document.getElementById('cierre');

      const probe = 64;
      const inLight =
        (catalogEl &&
          catalogEl.getBoundingClientRect().top <= probe &&
          catalogEl.getBoundingClientRect().bottom > probe) ||
        (reproEl &&
          reproEl.getBoundingClientRect().top <= probe &&
          reproEl.getBoundingClientRect().bottom > probe);

      if (cierreEl && cierreEl.getBoundingClientRect().top <= probe) {
        setNavTheme('dark');
      } else if (salasEl && salasEl.getBoundingClientRect().top <= probe && salasEl.getBoundingClientRect().bottom > probe) {
        setNavTheme('dark');
      } else {
        setNavTheme(inLight ? 'light' : 'dark');
      }

      if (prefersReduced) {
        setHeroShift(0);
        setReelProgress(0);
        setPortalProgress(1);
        return;
      }

      // Hero subtle parallax
      setHeroShift(Math.min(1, Math.max(0, sy / vh)));

      // Sideways reel exact pixel overflow & horizontal progress (desktop)
      if (reelViewportRef.current && reelTrackRef.current) {
        const overflowPx = Math.max(
          0,
          reelTrackRef.current.scrollWidth - reelViewportRef.current.clientWidth
        );
        setReelMaxShift(overflowPx);
      }

      if (reelWrapRef.current) {
        const rect = reelWrapRef.current.getBoundingClientRect();
        const scrollable = Math.max(1, rect.height - vh);
        const raw = -rect.top / scrollable;
        setReelProgress(Math.min(1, Math.max(0, raw)));
      }

      // Salas scroll-film expansion progress
      if (portalRef.current) {
        const rect = portalRef.current.getBoundingClientRect();
        const raw = (vh - rect.top) / (vh * 0.95);
        setPortalProgress(Math.min(1, Math.max(0, raw)));
      }
    };

    const onScroll = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(updateOnScroll);
      }
    };

    updateOnScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  const jumpToSpecimen = (idx) => {
    if (!reelWrapRef.current) return;
    if (window.innerWidth < 960) {
      const strip = reelWrapRef.current.querySelector('.v4-reel-track');
      if (strip) {
        const card = strip.children[idx];
        if (card) card.scrollIntoView({ behavior: 'smooth', inline: 'start', block: 'nearest' });
      }
      return;
    }
    const rect = reelWrapRef.current.getBoundingClientRect();
    const topAbs = rect.top + window.scrollY;
    const scrollable = Math.max(1, rect.height - window.innerHeight);
    const targetY = topAbs + (idx / (CATALOG_SPECIMENS.length - 1)) * scrollable;
    window.scrollTo({ top: targetY, behavior: 'smooth' });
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

  const openSpecimenLightbox = (item) => {
    const items = [
      {
        src: item.img,
        alt: item.alt,
        tag: item.lot,
        title: item.name,
        caption: `${item.story} (${item.traceability}).`,
      },
    ];
    if (item.realImg) {
      items.push({
        src: item.realImg,
        alt: `Fotografía real en sala de ${item.name}`,
        tag: `FOTO REAL · ${item.name.toUpperCase()}`,
        title: `${item.name} en floración`,
        caption: `${item.name} en etapa de floración real dentro de las salas de Gekko Club Social.`,
      });
    }
    setLightboxState({ items, index: 0 });
  };

  const openRoomGalleryLightbox = (photos, roomCode, startIndex) => {
    const items = photos.map((photo) => ({
      src: photo.img,
      alt: photo.alt,
      tag: `${roomCode} · FOTOGRAFÍA REAL`,
      title: photo.label,
      caption: photo.caption,
    }));
    setLightboxState({ items, index: startIndex });
  };

  const activeSpecimenIdx = Math.min(
    CATALOG_SPECIMENS.length - 1,
    Math.round(reelProgress * (CATALOG_SPECIMENS.length - 1))
  );

  return (
    <div className="v4-root">
      {/* Adaptive Floating Cinema Navbar — SIN botón "Soy socio" */}
      <header className={`v4-nav is-${navTheme}`}>
        <div className="v4-nav-inner">
          <a href="#inicio" className="v4-brand" aria-label="Gekko Club Social — Inicio">
            <GekkoDropletMark
              size={22}
              color={navTheme === 'dark' ? '#C8E05A' : '#3E6B48'}
            />
            <span className="v4-brand-word">Gekko</span>
            <span className="v4-brand-meta">ASOC. CIVIL</span>
          </a>

          <nav className="v4-nav-links" aria-label="Navegación principal">
            <a href="#catalogo">Catálogo</a>
            <a href="#salas">Salas</a>
            <a href="#reprocann">REPROCANN</a>
            <a href="#cierre">Contacto</a>
          </nav>

          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <SolicitudeCartButton variant={navTheme === 'dark' ? 'dark' : 'warm'} />
            <Link to="/v4/asociarse" className="v4-nav-cta">
              Solicitar admisión
            </Link>
          </div>
        </div>
      </header>

      <main>
        {/* ESCENA 01 · HERO DARKROOM CINEMA */}
        <section id="inicio" className="v4-hero">
          <div
            className="v4-hero-media"
            style={{
              transform: `scale(${1 + heroShift * 0.06}) translateY(${heroShift * 28}px)`,
            }}
            aria-hidden="true"
          >
            <img
              src={heroDarkroom}
              alt=""
              className="v4-hero-img"
              fetchPriority="high"
            />
            <div className="v4-hero-scrim" />
          </div>

          <div className="v4-hero-content">
            <div className="v4-hero-copy">
              <p className="v4-eyebrow">
                <span className="v4-dot" />
                LEY 27.350 · REPROCANN · ASOCIACIÓN CIVIL SIN FINES DE LUCRO
              </p>

              <h1 className="v4-hero-title">
                Cultivo <em>colectivo</em>, trazabilidad real y acompañamiento médico.
              </h1>

              <p className="v4-hero-lead">
                Somos una Asociación Civil en Argentina dedicada al acceso seguro y acompañado
                para socios con REPROCANN. Salas indoor propias, genéticas trazadas lote por lote
                y seguimiento clínico humano.
              </p>

              <div className="v4-hero-actions">
                <Link to="/v4/asociarse" className="v4-btn-lime">
                  Solicitar admisión
                </Link>
                <a href="#catalogo" className="v4-btn-ghost">
                  Ver catálogo ↓
                </a>
              </div>
            </div>

            <div className="v4-hero-footer-bar">
              <span>01 / CINE BOTÁNICO MINERAL</span>
              <span>SALA 1 &amp; SALA 2 · LED OMNIGROW / GROWTECH</span>
              <span>CABA · ARGENTINA</span>
            </div>
          </div>
        </section>

        {/* ESCENA 02 · CATÁLOGO VIVO · SIDEWAYS REEL + LUPA MACRO */}
        <section id="catalogo" ref={reelWrapRef} className="v4-reel-section">
          <div className="v4-reel-sticky">
            <div className="v4-reel-header">
              <div>
                <p className="v4-eyebrow-light">02 / CATÁLOGO DE VARIEDADES</p>
                <h2 className="v4-section-title-light">
                  Catálogo de genéticas y <em>extracto</em>
                </h2>
              </div>

              <div className="v4-reel-controls">
                <div className="v4-reel-pills" role="tablist" aria-label="Seleccionar variedad del catálogo">
                  {CATALOG_SPECIMENS.map((item, idx) => (
                    <button
                      key={item.id}
                      type="button"
                      role="tab"
                      aria-selected={activeSpecimenIdx === idx}
                      className={`v4-reel-pill ${activeSpecimenIdx === idx ? 'is-active' : ''}`}
                      onClick={() => jumpToSpecimen(idx)}
                    >
                      <span>{item.index}</span> {item.name}
                    </button>
                  ))}
                </div>
                <p className="v4-reel-hint">
                  Deslizá para recorrer el catálogo · Tocá cualquier variedad para ampliar o solicitar por WhatsApp
                </p>
              </div>
            </div>

            <div className="v4-reel-viewport" ref={reelViewportRef}>
              <div
                ref={reelTrackRef}
                className="v4-reel-track"
                style={{ '--v4-reel-shift': `${-reelProgress * reelMaxShift}px` }}
              >
                {CATALOG_SPECIMENS.map((item) => (
                  <SpecimenCard
                    key={item.id}
                    item={item}
                    onOpenLightbox={openSpecimenLightbox}
                  />
                ))}
              </div>
            </div>

            <div className="v4-reel-progress-bar" aria-hidden="true">
              <div
                className="v4-reel-progress-fill"
                style={{ transform: `scaleX(${0.15 + reelProgress * 0.85})` }}
              />
            </div>
          </div>
        </section>

        {/* ESCENA 03 · PORTAL DE SALAS · SCROLL-FILM INMERSIVO */}
        <section id="salas" ref={portalRef} className="v4-salas-section">
          <div
            className="v4-salas-backdrop"
            style={{ backgroundImage: `url(${salasMacroBackdrop})` }}
            aria-hidden="true"
          />

          <div className="v4-salas-inner">
            <div className="v4-salas-head">
              <div>
                <p className="v4-eyebrow">
                  <span className="v4-dot" />
                  03 / PORTAL DE SALAS REALES
                </p>
                <h2 className="v4-section-title-dark">
                  Infraestructura <em>real</em>, sin filtros ni stock.
                </h2>
              </div>

              <div className="v4-room-tabs" role="tablist" aria-label="Elegir sala de cultivo">
                {ROOMS_DATA.map((room) => (
                  <button
                    key={room.id}
                    type="button"
                    role="tab"
                    aria-selected={activeRoomId === room.id}
                    className={`v4-room-tab ${activeRoomId === room.id ? 'is-active' : ''}`}
                    onClick={() => setActiveRoomId(room.id)}
                  >
                    {room.code}
                  </button>
                ))}
              </div>
            </div>

            {/* Compact 2-Column Cinema Layout: Video + Specs (Left) & Room Narrative + Expandable Photos (Right) */}
            <div className="v4-salas-cinema">
              <div className="v4-salas-media-col">
                <div
                  className="v4-portal-frame"
                  style={{
                    '--v4-portal-scale': 0.96 + portalProgress * 0.04,
                    '--v4-portal-radius': `${Math.max(12, 22 - portalProgress * 10)}px`,
                  }}
                >
                  <video
                    ref={videoRef}
                    className="v4-portal-video"
                    src={sala2Video}
                    poster={sala2General}
                    autoPlay
                    muted
                    loop
                    playsInline
                    preload="metadata"
                  />
                  <div className="v4-portal-hud">
                    <div className="v4-portal-hud-left">
                      <span className="v4-hud-badge">REC · VIDEO REAL SALA 2</span>
                      <span className="v4-hud-spec">
                        LED Omnigrow &amp; Growtech · Sales propias
                      </span>
                    </div>
                    <button
                      type="button"
                      className="v4-video-toggle"
                      onClick={toggleVideo}
                    >
                      {videoPlaying ? 'Pausar' : 'Reproducir'}
                    </button>
                  </div>
                </div>

                <dl className="v4-room-specs-bar">
                  {activeRoom.specs.map((spec) => (
                    <div key={spec.k} className="v4-spec-chip">
                      <dt>{spec.k}</dt>
                      <dd>{spec.v}</dd>
                    </div>
                  ))}
                </dl>
              </div>

              <div className="v4-salas-info-col">
                <div className="v4-room-info">
                  <span className="v4-mono-tag-dark">{activeRoom.code} · INFRAESTRUCTURA REAL</span>
                  <h3 className="v4-room-title">{activeRoom.title}</h3>
                  <p className="v4-room-summary">{activeRoom.summary}</p>
                </div>

                <div className="v4-room-photos" aria-label={`Fotos reales de ${activeRoom.code}`}>
                  {activeRoom.photos.map((photo, idx) => (
                    <button
                      key={photo.id}
                      type="button"
                      className="v4-photo-tile"
                      onClick={() => openRoomGalleryLightbox(activeRoom.photos, activeRoom.code, idx)}
                    >
                      <img src={photo.img} alt={photo.alt} loading="lazy" decoding="async" />
                      <span className="v4-photo-caption">
                        <strong>{photo.label}</strong>
                        <em>Ver foto ↗</em>
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ESCENA 04 · VISUAL EXPLAINER INTERACTIVO REPROCANN */}
        <section id="reprocann" className="v4-explainer-section">
          <div className="v4-explainer-inner">
            <div className="v4-explainer-head">
              <div>
                <p className="v4-eyebrow-light">04 / VISUAL EXPLAINER · PROCESO REPROCANN</p>
                <h2 className="v4-section-title-light">
                  Elegí tu punto de partida y <em>seguí tu ruta</em>
                </h2>
              </div>
              <p className="v4-explainer-lead">
                Sin vueltas ni formularios eternos: tocá en qué etapa estás hoy para ver cómo
                acompañamos tu vinculación con la Asociación Civil bajo Ley 27.350.
              </p>
            </div>

            {/* Route Selector Pills */}
            <div className="v4-route-selector" role="tablist" aria-label="Elegir estado REPROCANN">
              {REPROCANN_ROUTES.map((route) => (
                <button
                  key={route.id}
                  type="button"
                  role="tab"
                  aria-selected={activeRouteId === route.id}
                  className={`v4-route-btn ${activeRouteId === route.id ? 'is-active' : ''}`}
                  onClick={() => setActiveRouteId(route.id)}
                >
                  <span className="v4-route-code">{route.code}</span>
                  <strong>{route.shortLabel}</strong>
                </button>
              ))}
            </div>

            {/* Layered Visual Map (Nano Banana 3 base + SVG illuminated paths + HTML accessible nodes) */}
            <div className="v4-explainer-stage">
              <div className="v4-map-canvas">
                <img
                  src={reprocannExplainer}
                  alt="Diagrama arquitectónico-botánico de los tres caminos hacia la vinculación REPROCANN con Gekko Club Social"
                  className="v4-map-img"
                  loading="lazy"
                  decoding="async"
                />

                {/* Illuminated SVG Route Overlay aligned to the 3 stations -> central hub -> greenhouse */}
                <svg
                  className="v4-map-svg"
                  viewBox="0 0 1000 562"
                  preserveAspectRatio="none"
                  aria-hidden="true"
                >
                  {REPROCANN_ROUTES.map((route) => {
                    const isActive = route.id === activeRouteId;
                    return (
                      <path
                        key={route.id}
                        d={route.pathD}
                        className={`v4-svg-track ${isActive ? 'is-active' : ''}`}
                      />
                    );
                  })}
                  <path
                    d="M 505 280 C 575 280, 560 400, 625 405 C 655 408, 675 390, 695 375"
                    className="v4-svg-track is-hub-out"
                  />
                </svg>

                {/* Crisp HTML Accessible Node Labels (Zero AI text!) */}
                {REPROCANN_ROUTES.map((route, idx) => (
                  <button
                    key={route.id}
                    type="button"
                    className={`v4-map-hotspot ${activeRouteId === route.id ? 'is-active' : ''}`}
                    style={{ top: `${route.stationY}%`, left: '15.2%' }}
                    onClick={() => setActiveRouteId(route.id)}
                    aria-label={route.shortLabel}
                  >
                    <span className="v4-hotspot-pill v4-hotspot-desktop">{route.shortLabel}</span>
                    <span className="v4-hotspot-pill v4-hotspot-mobile">
                      {idx === 0 ? 'A' : idx === 1 ? 'B' : 'C'}
                    </span>
                  </button>
                ))}

                <div className="v4-map-label is-hub" style={{ top: '81%', left: '42.5%' }}>
                  <span>Acompañamiento médico y vinculación</span>
                </div>
                <div className="v4-map-label is-dest" style={{ top: '84%', left: '78%' }}>
                  <span>Socio activo · Cultivo trazado</span>
                </div>
              </div>

              <div className="v4-map-mobile-legend" aria-hidden="true">
                <span><strong>A / B / C</strong> Tu estado inicial</span>
                <span><strong>Centro</strong> Acompañamiento médico y vinculación</span>
                <span><strong>Destino</strong> Socio activo · Cultivo trazado</span>
              </div>

              {/* Active Path Detail Panel */}
              <div className="v4-route-detail" aria-live="polite">
                <div className="v4-route-detail-head">
                  <span className="v4-mono-tag">{activeRoute.code}</span>
                  <span className="v4-eta-pill">{activeRoute.eta}</span>
                </div>
                <h3 className="v4-route-detail-title">{activeRoute.title}</h3>
                <p className="v4-route-detail-summary">{activeRoute.summary}</p>

                <ol className="v4-route-steps">
                  {activeRoute.steps.map((stepText, i) => (
                    <li key={stepText}>
                      <span className="v4-step-num">0{i + 1}</span>
                      <span>{stepText}</span>
                    </li>
                  ))}
                </ol>

                <div className="v4-route-detail-cta">
                  <Link
                    to={`/v4/asociarse?estado=${activeRoute.id}`}
                    className="v4-btn-chlorophyll"
                  >
                    Iniciar admisión con esta ruta →
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ESCENA 05 · CIERRE INSTITUCIONAL + FOOTER DARKROOM */}
        <section id="cierre" className="v4-closing-section">
          <div className="v4-closing-inner">
            <p className="v4-eyebrow">
              <span className="v4-dot" />
              05 / ADMISIÓN INSTITUCIONAL
            </p>
            <h2 className="v4-closing-title">
              ¿Querés sumarte a <em>Gekko Club Social</em>?
            </h2>
            <p className="v4-closing-lead">
              Completá tu solicitud de admisión en menos de dos minutos. Nuestro equipo coordina
              una entrevista breve para acompañarte en la vinculación bajo Ley 27.350.
            </p>

            <div className="v4-closing-actions">
              <Link to="/v4/asociarse" className="v4-btn-lime">
                Solicitar admisión ahora
              </Link>
              <a
                href={WHATSAPP_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="v4-btn-ghost"
              >
                <WhatsAppGummyIcon size={18} />
                Consultar por WhatsApp
              </a>
            </div>
          </div>

          <footer className="v4-footer">
            <div className="v4-footer-inner">
              <div className="v4-footer-brand">
                <GekkoDropletMark size={18} color="#C8E05A" />
                <span>Gekko Club Social · Asociación Civil sin fines de lucro</span>
              </div>

              <p className="v4-footer-legal">
                Actividad regulada bajo Ley Nacional 27.350 y programa REPROCANN (Argentina).
                Acceso exclusivo para socios vinculados con acompañamiento médico.
              </p>

              <div className="v4-footer-links">
                <a
                  href={INSTAGRAM_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="v4-social-link"
                >
                  <InstagramGummyIcon size={16} />
                  {INSTAGRAM_HANDLE}
                </a>
                <Link to="/v4/asociarse" className="v4-social-link">
                  Admisión
                </Link>
              </div>
              <LegalNoticeAccordion variant="dark" />
            </div>
          </footer>
        </section>
      </main>

      <V4CinemaLightbox
        items={lightboxState.items}
        activeIndex={lightboxState.index}
        onChangeIndex={(nextIdx) =>
          setLightboxState((prev) => ({ ...prev, index: nextIdx }))
        }
        onClose={() => setLightboxState({ items: [], index: null })}
      />
    </div>
  );
}
