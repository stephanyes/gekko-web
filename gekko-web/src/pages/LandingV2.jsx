import { useState, useEffect, useRef, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { publicApi } from '../api/endpoints';
import { GEKKO_FAQS } from '../data/faqs';
import { INSTAGRAM_HANDLE, INSTAGRAM_URL, IS_API_ENABLED, WHATSAPP_URL, buildWhatsAppSolicitudeUrl } from '../utils/siteConfig';
import { InstagramGummyIcon, WhatsAppGummyIcon } from '../components/GekkoIcons';
import LegalNoticeAccordion from '../components/LegalNoticeAccordion';
import { SolicitudeCartButton, SolicitudeQuickButton } from '../components/SolicitudeDrawer';
import landingV2Cover from '../assets/landing_v2_cover.webp';
import landingV2Finale from '../assets/landing_v2_finale.webp';
import aceiteV2Dark from '../assets/aceite_v2_dark.webp';
import aceiteV2Hero from '../assets/aceite_v2_hero.webp';
import salaFloracionGeneral from '../assets/sala_floracion_general.webp';
import salaCanopyLed from '../assets/sala_canopy_led.webp';
import sala2Sala from '../assets/sala_2_sala.webp';
import sala2Video from '../assets/sala_2_video.mp4';
import florFrutilato from '../assets/flor_frutilato.webp';
import florKingJuice from '../assets/flor_king_juice.webp';
import florCubanAffair from '../assets/flor_cuban_affair.webp';
import './LandingV2.css';

const SALAS_GALLERY = [
  {
    id: 'sala-1',
    label: 'Sala 1',
    headline: 'Sala 1 · Floración y clima controlado',
    photos: [
      {
        src: salaFloracionGeneral,
        alt: 'Vista general de Sala 1 en etapa de floración',
        caption: 'Cultivo parejo con control de temperatura y humedad',
      },
      {
        src: salaCanopyLed,
        alt: 'Canopy uniforme bajo iluminación LED en Sala 1',
        caption: 'Iluminación LED de espectro completo en toda la sala',
      },
    ],
  },
  {
    id: 'sala-2',
    label: 'Sala 2',
    headline: 'Sala 2 · Recorrido real y equipamiento',
    photos: [
      {
        type: 'video',
        src: sala2Video,
        poster: sala2Sala,
        alt: 'Recorrido en video por Sala 2 de Gekko',
        caption: 'Recorrido real por Sala 2 en plena etapa de cultivo',
      },
      {
        type: 'image',
        src: sala2Sala,
        alt: 'Vista general de Sala 2 con iluminación y estructura',
        caption: 'Sala 2 equipada con iluminación LED y ventilación continua',
      },
    ],
  },
];

const CATALOG_V2_FALLBACK = [
  {
    id: 'frutilato',
    category: 'flores',
    name: 'Frutilato',
    badge: 'Híbrida · Equilibrada',
    thcLabel: 'THC 21.4%',
    cbdLabel: 'CBD Equil.',
    intensityPct: 72,
    isOil: false,
    imgCard: florFrutilato,
    imgModal: florFrutilato,
    alt: 'Flor Frutilato cultivada en salas Gekko',
    terpenes: 'Frutal dulce · Cítrico suave',
    desc: 'Aroma a frutas maduras y notas cremosas. Ideal para bajar tensiones del día sin sentir pesadez.',
    specs: [
      { label: 'Tipo', val: 'Híbrida equilibrada' },
      { label: 'THC', val: '21.4%' },
      { label: 'CBD', val: 'Equilibrado' },
      { label: 'Aroma', val: 'Frutal · Cítrico' },
      { label: 'Momento sugerido', val: 'Día o tarde' },
      { label: 'Presentación', val: 'Flor seca analizada' },
    ],
  },
  {
    id: 'king-juice',
    category: 'flores',
    name: 'King Juice',
    badge: 'Sativa · Diurna',
    thcLabel: 'THC 23.0%',
    cbdLabel: 'CBD 1.1%',
    intensityPct: 80,
    isOil: false,
    imgCard: florKingJuice,
    imgModal: florKingJuice,
    alt: 'Flor King Juice cultivada en salas Gekko',
    terpenes: 'Cítrico intenso · Tropical',
    desc: 'Perfil fresco y cítrico pensado para uso diurno, manteniendo la mente despejada y energía pareja.',
    specs: [
      { label: 'Tipo', val: 'Sativa dominante' },
      { label: 'THC', val: '23.0%' },
      { label: 'CBD', val: '1.1%' },
      { label: 'Aroma', val: 'Cítrico · Tropical' },
      { label: 'Momento sugerido', val: 'Uso diurno' },
      { label: 'Presentación', val: 'Flor seca analizada' },
    ],
  },
  {
    id: 'cuban-affair',
    category: 'flores',
    name: 'Cuban Affair',
    badge: 'Índica · Nocturna',
    thcLabel: 'THC 24.2%',
    cbdLabel: 'CBD < 0.8%',
    intensityPct: 88,
    isOil: false,
    imgCard: florCubanAffair,
    imgModal: florCubanAffair,
    alt: 'Flor Cuban Affair cultivada en salas Gekko',
    terpenes: 'Terroso · Especiado suave',
    desc: 'Flores compactas con aroma terroso y especiado. Muy elegida para relajar el cuerpo y descansar mejor a la noche.',
    specs: [
      { label: 'Tipo', val: 'Índica dominante' },
      { label: 'THC', val: '24.2%' },
      { label: 'CBD', val: '< 0.8%' },
      { label: 'Aroma', val: 'Terroso · Especiado' },
      { label: 'Momento sugerido', val: 'Noche / descanso' },
      { label: 'Presentación', val: 'Flor seca analizada' },
    ],
  },
  {
    id: 'aceite-cbd-premium',
    category: 'aceites',
    name: 'Aceite CBD Premium',
    badge: 'Gotero 30 ml · Sublingual',
    thcLabel: 'THC < 0.3%',
    cbdLabel: 'CBD Full Spectrum',
    intensityPct: 90,
    isOil: true,
    imgCard: aceiteV2Dark,
    imgModal: aceiteV2Dark,
    alt: 'Frasco gotero ámbar 30 ml de Aceite CBD Premium Gekko',
    terpenes: 'Suave herbal · Sin combustión',
    desc: 'Aceite en frasco ámbar con gotero para dosificar fácil gota a gota, sin fumar ni vaporizar.',
    specs: [
      { label: 'Perfil', val: 'CBD Full Spectrum' },
      { label: 'THC', val: '< 0.3%' },
      { label: 'Envase', val: 'Gotero ámbar 30 ml' },
      { label: 'Uso', val: 'Sublingual (gotas)' },
      { label: 'Momento sugerido', val: 'Uso diario / noche' },
      { label: 'Verificación', val: 'Analizado en laboratorio' },
    ],
  },
];

const FILTERS_V2 = [
  { id: 'flores', label: 'Flores' },
  { id: 'aceites', label: 'Aceites' },
];

function mapApiItemV2(item, idx) {
  const tipoLower = String(item.tipo || '').toLowerCase();
  const isOil =
    tipoLower.includes('aceite') ||
    tipoLower.includes('extracto') ||
    tipoLower.includes('sublingual');
  const category = isOil ? 'aceites' : 'flores';
  const flowerImg =
    item.ratioPerfil === 'ALTO_THC'
      ? florKingJuice
      : item.ratioPerfil === 'BALANCEADO_1_1'
        ? florFrutilato
        : florCubanAffair;
  const isBalancedOil = isOil && (tipoLower.includes('1:1') || item.ratioPerfil === 'BALANCEADO_1_1');
  const oilImg = isBalancedOil ? aceiteV2Hero : aceiteV2Dark;
  const terpenosList = Array.isArray(item.terpenosTop) ? item.terpenosTop : [];
  const terpenes =
    terpenosList.length > 0 ? terpenosList.join(' · ') : item.terpenos || 'Perfil natural completo';

  return {
    id: `${item.genetica || 'item'}-${idx}`,
    category,
    name: item.genetica,
    badge: item.tipo,
    thcLabel: `THC ${item.thc}`,
    cbdLabel: `CBD ${item.cbd}`,
    intensityPct: isOil ? 86 : 78,
    isOil,
    imgCard: isOil ? oilImg : flowerImg,
    imgModal: isOil ? aceiteV2Dark : flowerImg,
    alt: `${item.genetica} — Gekko Club Social`,
    terpenes,
    desc: isOil
      ? `Formulación sublingual (${item.tipo}) pensada para dosificar gota a gota con precisión, sin fumar.`
      : `Variedad de nuestras salas (${item.tipo}) con perfil natural de ${item.thc} THC y ${item.cbd} CBD.`,
    specs: [
      { label: 'Tipo', val: item.tipo },
      { label: 'THC', val: item.thc },
      { label: 'CBD', val: item.cbd },
      { label: 'Aroma', val: terpenes },
      { label: 'Verificación', val: 'Analizado en laboratorio' },
      { label: 'Formato', val: isOil ? 'Gotero 30 ml' : 'Flor seca' },
    ],
  };
}

function DropletIcon({ className = 'lv2-droplet-mark' }) {
  return (
    <svg className={className} viewBox="40 30 190 245" fill="none" aria-hidden="true">
      <path
        fill="#D4A359"
        d="M103.6,72.3c9.1-10.5,19.2-20.4,30.3-29.8,26.7,22.6,48.7,49.1,66.1,79.5,10.1,17.6,19.1,37.7,19.7,57.9.6,19.6-7.6,39.8-20.7,54.4-16.1,18-39.4,29.7-63.9,29.8-14.3,0-22-6.6-17.1-21.5,3.5-10.7,9.3-23.6,16.9-31.5,8.2-8.5,23.1-16.8,35.4-14.6,2.5,1.6,4.1,2.5,4.8,2.8,7.8,2.9,16.6-1.7,16.2-10.7-.4-10.4-13.3-15.4-20.6-7.5-.8.8-1.6,1.7-2.4,2.7-.6.7-1.3,1.2-2.2,1.6-3.2,1.3-6.8,1.8-10.8,1.5-4.7-.4-8.2-3.9-6.3-8.7.9-2.3,2.3-4.7,4.1-7.2,2.7-3.7,6.1-7.8,10.1-12.4,1.2-1.3,2.4-2.3,3.8-3,3.2-.7,5.7-.9,7.9-2.2,12.9-8.2.5-27.4-12-19.6-3.9,2.5-5.8,6.1-5.5,10.9.3,4.5-1.5,6.7-4.5,10.6-2.4,3.1-11.1,14.4-15.8,14.4-7.6,0-6-16-5.6-21,.3-3.2,1.3-6,3.2-8.2,1.5-1.8,2.5-3.3,2.9-4.3,3.2-8.1-3.6-16.7-12.3-15.6-7.5.9-12.3,9.3-8.5,16.1.3.6,1.4,2.1,4,5.3.6,1.6.6,3.3.6,5.9,0,5.5-.7,20.2-5.4,23.5-5.5,3.8-15.5-4.6-15.6-10.4,0-1.2-.1-2.7-.3-4.3-1.8-5.6-5.4-8.7-10.7-9.3-13.9-1.6-17.5,19.8-3.4,22.4,4.4.8,7.1,1.5,10,4.5,1.9,1.9,3.7,4.2,5.3,6.8,9.5,15.3,1.5,31.5-12.8,40-11.4,6.7-23.7,4.7-31.2-5.9-7.5-10.5-10.7-25.5-10-37.5.5-8.1,2.4-16.5,5.7-25.3,11.2-29.4,29.6-55.9,50.6-80.1Z"
      />
    </svg>
  );
}

export default function LandingV2() {
  const rootRef = useRef(null);
  const coverRef = useRef(null);
  const itemDialogRef = useRef(null);
  const protocolDialogRef = useRef(null);

  const [headerVisible, setHeaderVisible] = useState(false);
  const [activeRoomIdx, setActiveRoomIdx] = useState(0);
  const [activeRoomPhotoIdx, setActiveRoomPhotoIdx] = useState(0);
  const [activeFilter, setActiveFilter] = useState('flores');
  const [activeCatalogIdx, setActiveCatalogIdx] = useState(0);
  const [liveItems, setLiveItems] = useState(null);
  const [selectedItem, setSelectedItem] = useState(null);

  useEffect(() => {
    document.title = 'Gekko Club Social — Flores y Aceites (v2)';
    document.documentElement.classList.add('lv2-snap-active');
    return () => {
      document.documentElement.classList.remove('lv2-snap-active');
    };
  }, []);

  useEffect(() => {
    if (!IS_API_ENABLED) return undefined;
    let active = true;
    publicApi
      .listGeneticas()
      .then((res) => {
        if (active && Array.isArray(res?.geneticas) && res.geneticas.length > 0) {
          setLiveItems(res.geneticas.map(mapApiItemV2));
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  // Scroll + pointer parallax without per-frame React re-renders
  useEffect(() => {
    const rootEl = rootRef.current;
    if (!rootEl) return undefined;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let rafId = 0;

    const updateScroll = () => {
      rafId = 0;
      const y = window.scrollY || 0;
      const vh = window.innerHeight || 900;
      const progress = Math.min(1, Math.max(0, y / vh));

      setHeaderVisible(y > vh * 0.16);

      if (!prefersReduced && coverRef.current) {
        coverRef.current.style.setProperty('--cover-shift', `${(progress * 64).toFixed(1)}px`);
        coverRef.current.style.setProperty('--cover-zoom', (progress * 0.1).toFixed(4));
        coverRef.current.style.setProperty('--cover-title-y', `${(progress * -88).toFixed(1)}px`);
        coverRef.current.style.setProperty(
          '--cover-title-op',
          Math.max(0, 1 - progress * 1.45).toFixed(3),
        );
      }
    };

    const onScroll = () => {
      if (!rafId) rafId = window.requestAnimationFrame(updateScroll);
    };

    const onPointerMove = (e) => {
      if (prefersReduced) return;
      const nx = (e.clientX / window.innerWidth - 0.5) * 2;
      const ny = (e.clientY / window.innerHeight - 0.5) * 2;
      rootEl.style.setProperty('--px', nx.toFixed(3));
      rootEl.style.setProperty('--py', ny.toFixed(3));
    };

    updateScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('pointermove', onPointerMove, { passive: true });

    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('pointermove', onPointerMove);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, []);

  const catalogItems = useMemo(() => liveItems || CATALOG_V2_FALLBACK, [liveItems]);
  const oilHighlight = useMemo(
    () => catalogItems.find((it) => it.isOil) || CATALOG_V2_FALLBACK[3],
    [catalogItems],
  );

  const filteredItems = useMemo(
    () => catalogItems.filter((item) => item.category === activeFilter),
    [catalogItems, activeFilter],
  );

  const activeCatalogItem = filteredItems[activeCatalogIdx] || filteredItems[0] || catalogItems[0];

  const openItemDialog = (item) => {
    setSelectedItem(item);
    requestAnimationFrame(() => {
      if (itemDialogRef.current && !itemDialogRef.current.open) {
        itemDialogRef.current.showModal();
      }
    });
  };

  const closeItemDialog = () => {
    itemDialogRef.current?.close();
    setSelectedItem(null);
  };

  const openProtocolDialog = () => {
    if (protocolDialogRef.current && !protocolDialogRef.current.open) {
      protocolDialogRef.current.showModal();
    }
  };

  const scrollToSection = (id) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  };

  const activeRoom = SALAS_GALLERY[activeRoomIdx] || SALAS_GALLERY[0];
  const activeRoomPhoto = activeRoom.photos[activeRoomPhotoIdx] || activeRoom.photos[0];

  return (
    <div className="lv2-root" ref={rootRef}>
      {/* Sleek Frosted Top Bar (hidden at p = 0, revealed cleanly on scroll) */}
      <header
        className={`lv2-navbar ${headerVisible ? 'is-visible' : ''}`}
        aria-hidden={!headerVisible}
      >
        <div className="lv2-navbar-inner">
          <button
            type="button"
            className="lv2-wordmark-btn"
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            tabIndex={headerVisible ? 0 : -1}
          >
            <DropletIcon />
            <span>Gekko</span>
          </button>

          <nav className="lv2-nav-links" aria-label="Navegación principal">
            <button
              type="button"
              className="lv2-nav-link"
              onClick={() => scrollToSection('escena-salas')}
              tabIndex={headerVisible ? 0 : -1}
            >
              Salas
            </button>
            <button
              type="button"
              className="lv2-nav-link"
              onClick={() => scrollToSection('escena-aceites')}
              tabIndex={headerVisible ? 0 : -1}
            >
              Aceites
            </button>
            <button
              type="button"
              className="lv2-nav-link"
              onClick={() => scrollToSection('catalogo-v2')}
              tabIndex={headerVisible ? 0 : -1}
            >
              Catálogo
            </button>
            <button
              type="button"
              className="lv2-nav-link"
              onClick={() => scrollToSection('faq-v2')}
              tabIndex={headerVisible ? 0 : -1}
            >
              Preguntas
            </button>
          </nav>

          <div className="lv2-header-actions" style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <SolicitudeCartButton variant="dark" />
            <Link
              to="/v2/asociarse"
              className="lv2-btn-amber"
              tabIndex={headerVisible ? 0 : -1}
            >
              Asociarse
            </Link>
          </div>
        </div>
      </header>

      {/* ESCENA 1: Portada Monumental con Gota Ámbar + Mano Gekko */}
      <section className="lv2-scene lv2-cover" ref={coverRef} aria-label="Portada Gekko Club Social">
        <div className="lv2-plate lv2-cover-plate">
          <img
            src={landingV2Cover}
            alt="Conservatorio botánico oscuro con luz ámbar"
            fetchPriority="high"
          />
        </div>
        <div className="lv2-veil lv2-cover-veil" />

        <div className="lv2-cover-title-wrap">
          <span className="lv2-cover-kicker">ASOCIACIÓN CIVIL · LEY 27.350 · REPROCANN</span>
          <div className="lv2-cover-brand-lockup">
            <DropletIcon className="lv2-cover-emblem" />
            <h1 className="lv2-cover-title">GEKKO</h1>
          </div>
          <p className="lv2-cover-sub">
            Cultivo compartido, control de laboratorio y acompañamiento médico para socios con REPROCANN.
          </p>
        </div>

        <button
          type="button"
          className="lv2-cover-scroll-cue"
          onClick={() => scrollToSection('escena-salas')}
        >
          <span>Conocer el club</span>
          <span className="lv2-scroll-line" aria-hidden="true" />
        </button>
      </section>

      {/* ESCENA 2: Nuestras Salas (Sala 1 y Sala 2 — sin ubicación) */}
      <section className="lv2-scene" id="escena-salas" aria-labelledby="salas-v2-heading">
        <div className="lv2-plate">
          {activeRoomPhoto.type === 'video' ? (
            <video
              key={`bg-${activeRoomPhoto.src}`}
              src={activeRoomPhoto.src}
              poster={activeRoomPhoto.poster}
              autoPlay
              muted
              loop
              playsInline
              aria-hidden="true"
            />
          ) : (
            <img src={activeRoomPhoto.src} alt="" aria-hidden="true" loading="lazy" />
          )}
        </div>
        <div className="lv2-veil lv2-salas-veil" />

        <div className="lv2-scene-inner">
          <div className="lv2-salas-grid">
            <div>
              <span className="lv2-eyebrow">NUESTRAS SALAS</span>
              <h2 className="lv2-h2" id="salas-v2-heading">
                Dos salas equipadas y cuidado de punta a punta
              </h2>
              <p className="lv2-lead">
                Trabajamos con clima controlado, luz LED y análisis de laboratorio en cada cosecha
                para que los socios reciban siempre flores limpias y parejas.
              </p>

              <div className="lv2-metrics-row">
                <div className="lv2-metric-card">
                  <span className="lv2-metric-val">Salas</span>
                  <span className="lv2-metric-lbl">Cultivo propio en salas indoor</span>
                </div>
                <div className="lv2-metric-card">
                  <span className="lv2-metric-val">Analizado</span>
                  <span className="lv2-metric-lbl">Control de THC y CBD en laboratorio</span>
                </div>
                <div className="lv2-metric-card">
                  <span className="lv2-metric-val">Seguimiento</span>
                  <span className="lv2-metric-lbl">Orientación médica y REPROCANN</span>
                </div>
              </div>

              <button type="button" className="lv2-btn-ghost" onClick={openProtocolDialog}>
                Cómo asociarse
              </button>
            </div>

            <div className="lv2-salas-showcase">
              <div className="lv2-room-tabs" role="tablist" aria-label="Elegir sala">
                {SALAS_GALLERY.map((room, idx) => (
                  <button
                    key={room.id}
                    type="button"
                    role="tab"
                    aria-selected={idx === activeRoomIdx}
                    className={`lv2-room-tab ${idx === activeRoomIdx ? 'is-active' : ''}`}
                    onClick={() => {
                      setActiveRoomIdx(idx);
                      setActiveRoomPhotoIdx(0);
                    }}
                  >
                    {room.label}
                  </button>
                ))}
              </div>

              <figure className="lv2-salas-floating-card">
                {activeRoomPhoto.type === 'video' ? (
                  <video
                    key={activeRoomPhoto.src}
                    src={activeRoomPhoto.src}
                    poster={activeRoomPhoto.poster}
                    autoPlay
                    muted
                    loop
                    playsInline
                    controls
                    aria-label={activeRoomPhoto.alt}
                  />
                ) : (
                  <img src={activeRoomPhoto.src} alt={activeRoomPhoto.alt} loading="lazy" />
                )}
                <figcaption className="lv2-salas-caption">
                  <span>{activeRoomPhoto.caption}</span>
                  <strong>{activeRoom.label}</strong>
                </figcaption>
              </figure>

              <div className="lv2-salas-thumbs">
                {activeRoom.photos.map((ph, pIdx) => (
                  <button
                    key={ph.alt}
                    type="button"
                    className={`lv2-sala-thumb ${pIdx === activeRoomPhotoIdx ? 'is-active' : ''}`}
                    onClick={() => setActiveRoomPhotoIdx(pIdx)}
                    aria-label={`Ver vista ${pIdx + 1} de ${activeRoom.label}`}
                  >
                    <img
                      src={ph.type === 'video' ? ph.poster : ph.src}
                      alt={ph.alt}
                      loading="lazy"
                    />
                    {ph.type === 'video' && <span className="lv2-sala-thumb-badge">▶ Video</span>}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ESCENA 3: Aceites Sublinguales (CBD y Balanceados — Hero 16:9 Nano Banana) */}
      <section className="lv2-scene lv2-oil-scene" id="escena-aceites" aria-labelledby="aceites-v2-heading">
        <div className="lv2-plate lv2-oil-plate">
          <img
            src={aceiteV2Hero}
            alt="Frasco gotero ámbar 30 ml de Aceite Gekko con pipeta y gota dorada"
            loading="lazy"
          />
        </div>
        <div className="lv2-veil lv2-oil-veil" />

        <div className="lv2-scene-inner">
          <div className="lv2-oil-pocket">
            <span className="lv2-eyebrow">ACEITES SUBLINGUALES</span>
            <h2 className="lv2-h2" id="aceites-v2-heading">
              Dosificación fácil, sin fumar
            </h2>
            <p className="lv2-lead">
              Formulaciones en frasco ámbar con gotero — versiones ricas en CBD y balanceadas con
              THC según indicación médica, para medir cada toma con tranquilidad.
            </p>

            <div className="lv2-oil-specs">
              <div className="lv2-oil-spec">
                <span>Formulaciones</span>
                <strong>CBD y Balanceados</strong>
              </div>
              <div className="lv2-oil-spec">
                <span>Control</span>
                <strong>Analizados en laboratorio</strong>
              </div>
              <div className="lv2-oil-spec">
                <span>Envase</span>
                <strong>Gotero ámbar 30 ml</strong>
              </div>
              <div className="lv2-oil-spec">
                <span>Uso</span>
                <strong>Gotas sublinguales</strong>
              </div>
            </div>

            <div className="lv2-header-actions">
              <button
                type="button"
                className="lv2-btn-amber"
                onClick={() => openItemDialog(oilHighlight)}
              >
                Ver ficha destacada
              </button>
              <button
                type="button"
                className="lv2-btn-ghost"
                onClick={() => {
                  setActiveFilter('aceites');
                  setActiveCatalogIdx(0);
                  scrollToSection('catalogo-v2');
                }}
              >
                Ver aceites en catálogo
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* CATÁLOGO v2: Full-Bleed Editorial Cinema Stage + Filmstrip */}
      <section className="lv2-catalog-section" id="catalogo-v2" aria-label="Variedades y aceites del club">
        {activeCatalogItem && (
          <div className="lv2-stage-backdrop" aria-hidden="true">
            <img key={`bg-${activeCatalogItem.id}`} src={activeCatalogItem.imgCard} alt="" />
          </div>
        )}

        <div className="lv2-stage-inner">
          <div className="lv2-stage-switcher" role="tablist" aria-label="Categorías">
            {FILTERS_V2.map((f) => {
              const count = catalogItems.filter((it) => it.category === f.id).length;
              return (
                <button
                  key={f.id}
                  type="button"
                  role="tab"
                  aria-selected={activeFilter === f.id}
                  className={`lv2-stage-tab ${activeFilter === f.id ? 'is-active' : ''}`}
                  onClick={() => {
                    setActiveFilter(f.id);
                    setActiveCatalogIdx(0);
                  }}
                >
                  {f.label}
                  <span className="lv2-stage-tab-count">{count}</span>
                </button>
              );
            })}
          </div>

          {activeCatalogItem && (
            <div className="lv2-stage-main">
              <div className="lv2-stage-visual">
                <img
                  key={activeCatalogItem.id}
                  src={activeCatalogItem.imgCard}
                  alt={activeCatalogItem.alt}
                />
              </div>

              <div className="lv2-stage-info">
                <span className="lv2-eyebrow">{activeCatalogItem.badge}</span>
                <h2 className="lv2-stage-name">{activeCatalogItem.name}</h2>
                <p className="lv2-stage-desc">{activeCatalogItem.desc}</p>

                <div className="lv2-stage-metrics">
                  <div className="lv2-stage-metric">
                    <span>Perfil</span>
                    <strong>
                      {activeCatalogItem.thcLabel} · {activeCatalogItem.cbdLabel}
                    </strong>
                  </div>
                  <div className="lv2-stage-metric">
                    <span>Aroma</span>
                    <strong>{activeCatalogItem.terpenes}</strong>
                  </div>
                </div>

                <div className="lv2-stage-actions" style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', alignItems: 'center' }}>
                  <SolicitudeQuickButton variant="dark" item={activeCatalogItem} />
                  <button
                    type="button"
                    className="lv2-btn-amber"
                    onClick={() => openItemDialog(activeCatalogItem)}
                  >
                    Ver ficha completa →
                  </button>
                  <a
                    href={buildWhatsAppSolicitudeUrl({
                      items: [
                        {
                          name: activeCatalogItem.name,
                          lote: activeCatalogItem.lote,
                          unit: activeCatalogItem.category === 'aceites' ? 'frasco' : 'g',
                          quantity: activeCatalogItem.category === 'aceites' ? 1 : 5,
                        },
                      ],
                    })}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="lv2-btn-ghost"
                  >
                    O escribinos por WhatsApp ↗
                  </a>
                </div>
              </div>
            </div>
          )}

          <div className="lv2-filmstrip" role="tablist" aria-label="Seleccionar variedad">
            {filteredItems.map((item, idx) => (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={idx === activeCatalogIdx}
                className={`lv2-filmstrip-item ${idx === activeCatalogIdx ? 'is-active' : ''}`}
                onClick={() => setActiveCatalogIdx(idx)}
              >
                <img
                  src={item.imgCard}
                  alt=""
                  aria-hidden="true"
                  className="lv2-filmstrip-thumb"
                  loading="lazy"
                />
                <div className="lv2-filmstrip-meta">
                  <span className="lv2-filmstrip-num">{String(idx + 1).padStart(2, '0')}</span>
                  <span className="lv2-filmstrip-title">{item.name}</span>
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* PREGUNTAS FRECUENTES (Editorial 2-Column Obsidian Layout) */}
      <section className="lv2-faq-section" id="faq-v2" aria-labelledby="faq-v2-heading">
        <div className="lv2-faq-inner">
          <div className="lv2-faq-intro">
            <span className="lv2-eyebrow">PREGUNTAS FRECUENTES</span>
            <h2 className="lv2-h2" id="faq-v2-heading">
              Dudas habituales sobre el club
            </h2>
            <p className="lv2-lead">
              Lo más importante sobre el ingreso, la vinculación con REPROCANN y cómo acompañamos a
              cada socio.
            </p>
            <button type="button" className="lv2-btn-ghost" onClick={openProtocolDialog}>
              Ver pasos de ingreso
            </button>
          </div>

          <div className="lv2-faq-list">
            {GEKKO_FAQS.map((faq, idx) => (
              <details key={faq.num} name="faq-v2" className="lv2-faq-item" open={idx === 0}>
                <summary className="lv2-faq-summary">
                  <span>{faq.question}</span>
                  <span className="lv2-faq-plus" aria-hidden="true">+</span>
                </summary>
                <div className="lv2-faq-body">{faq.content}</div>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* Bloque final unificado para snap limpio de Cierre + Footer */}
      <div className="lv2-end-snap">
        {/* ESCENA 5: Cierre Institucional & Admisión REPROCANN (Sin duplicar WhatsApp) */}
        <section className="lv2-scene lv2-finale" id="escena-cierre" aria-labelledby="finale-v2-heading">
        <div className="lv2-plate">
          <img
            src={landingV2Finale}
            alt="Conservatorio botánico al atardecer en luz cálida"
            loading="lazy"
          />
        </div>
        <div className="lv2-veil lv2-finale-veil" />

        <div className="lv2-scene-inner lv2-finale-inner">
          <span className="lv2-eyebrow">ADMISIÓN Y ACOMPAÑAMIENTO</span>
          <h2 className="lv2-h2" id="finale-v2-heading">
            Te acompañamos en cada paso
          </h2>
          <p className="lv2-lead">
            Si ya tenés REPROCANN o necesitás orientación para iniciar la consulta médica y el
            trámite, completá tu solicitud de ingreso y te respondemos a la brevedad.
          </p>

          <div className="lv2-finale-actions">
            <Link to="/v2/asociarse" className="lv2-btn-amber">
              Solicitar admisión
            </Link>
            <button type="button" className="lv2-btn-ghost" onClick={openProtocolDialog}>
              Requisitos REPROCANN
            </button>
          </div>
        </div>
      </section>

      {/* Footer Completo v2 (Único punto de WhatsApp + Instagram + Accesos) */}
      <footer className="lv2-footer" id="footer-v2">
        <div className="lv2-footer-inner">
          <div className="lv2-footer-grid">
            <div>
              <div className="lv2-footer-brand-name">
                <DropletIcon />
                <span>GEKKO CLUB SOCIAL</span>
              </div>
              <span className="lv2-footer-sub">ASOCIACIÓN CIVIL SIN FINES DE LUCRO</span>
              <p className="lv2-footer-desc">
                Cultivo compartido en salas equipadas, control de laboratorio y acompañamiento médico
                para socios vinculados.
              </p>
              <div className="lv2-social-row">
                <a
                  href={INSTAGRAM_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="lv2-social-pill"
                >
                  <InstagramGummyIcon size={17} />
                  <span>{INSTAGRAM_HANDLE} ↗</span>
                </a>
                <a
                  href={WHATSAPP_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="lv2-social-pill"
                >
                  <WhatsAppGummyIcon size={17} />
                  <span>WhatsApp ↗</span>
                </a>
              </div>
            </div>

            <div className="lv2-footer-col">
              <h3>Secciones</h3>
              <ul className="lv2-footer-list">
                <li>
                  <button type="button" onClick={() => scrollToSection('escena-salas')}>
                    Salas
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => scrollToSection('escena-aceites')}>
                    Aceites
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => scrollToSection('catalogo-v2')}>
                    Catálogo
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => scrollToSection('faq-v2')}>
                    Preguntas frecuentes
                  </button>
                </li>
              </ul>
            </div>

            <div className="lv2-footer-col">
              <h3>Accesos</h3>
              <ul className="lv2-footer-list">
                <li><Link to="/v2/asociarse">Solicitar admisión</Link></li>
                <li><Link to="/">Inicio clásico</Link></li>
                <li><Link to="/cultivos">Salas (vista clásica)</Link></li>
              </ul>
            </div>

            <div className="lv2-footer-col">
              <h3>Marco legal</h3>
              <ul className="lv2-footer-list">
                <li>CABA, Argentina · Lunes a Viernes</li>
                <li>Ley Nacional 27.350 · REPROCANN</li>
                <li>Prohibida la venta al público general</li>
              </ul>
            </div>
          </div>

          <LegalNoticeAccordion variant="dark" />

          <div className="lv2-footer-bottom">
            <span>© 2026 Gekko Club Social · Asociación Civil</span>
            <span>Acceso exclusivo para socios vinculados · Ley 27.350</span>
          </div>
        </div>
      </footer>
      </div>

      {/* Modal Ficha (<dialog> nativo centrado) */}
      <dialog
        ref={itemDialogRef}
        className="lv2-dialog"
        aria-labelledby="lv2-dialog-title"
        onClick={(e) => {
          if (e.target === itemDialogRef.current) closeItemDialog();
        }}
      >
        {selectedItem && (
          <div className="lv2-dialog-grid">
            <div className="lv2-dialog-media">
              <img src={selectedItem.imgModal} alt={selectedItem.alt} />
              <span className="lv2-dialog-media-tag">{selectedItem.badge}</span>
            </div>
            <div className="lv2-dialog-content">
              <div className="lv2-dialog-top">
                <div>
                  <span className="lv2-eyebrow" style={{ marginBottom: '0.4rem' }}>
                    {selectedItem.isOil ? 'ACEITE SUBLINGUAL' : 'FLOR DE SALA GEKKO'}
                  </span>
                  <h3 id="lv2-dialog-title" style={{ margin: 0, fontFamily: 'var(--font-geom)', fontSize: '1.9rem' }}>
                    {selectedItem.name}
                  </h3>
                </div>
                <button
                  type="button"
                  className="lv2-dialog-close"
                  onClick={closeItemDialog}
                  aria-label="Cerrar ficha"
                >
                  ×
                </button>
              </div>

              <p style={{ margin: '0 0 0.85rem', lineHeight: 1.58, color: 'var(--lv2-ink-soft)' }}>
                {selectedItem.desc}
              </p>

              <div className="lv2-dialog-profile">
                <div className="lv2-dialog-profile-head">
                  <span>{selectedItem.thcLabel}</span>
                  <span>{selectedItem.cbdLabel}</span>
                </div>
                <div className="lv2-profile-bar" aria-hidden="true">
                  <div
                    className="lv2-profile-fill"
                    style={{ width: `${selectedItem.intensityPct || 78}%` }}
                  />
                </div>
              </div>

              <div className="lv2-specs-grid">
                {selectedItem.specs.map((sp) => (
                  <div key={sp.label} className="lv2-spec-box">
                    <span>{sp.label}</span>
                    <strong>{sp.val}</strong>
                  </div>
                ))}
              </div>

              <div className="lv2-dialog-actions" style={{ flexWrap: 'wrap' }}>
                <SolicitudeQuickButton variant="dark" item={selectedItem} />
                <Link to="/v2/asociarse" className="lv2-btn-amber">
                  Solicitar admisión
                </Link>
                <a
                  href={buildWhatsAppSolicitudeUrl({
                    items: [
                      {
                        name: selectedItem.name,
                        lote: selectedItem.lote,
                        unit: selectedItem.category === 'aceites' ? 'frasco' : 'g',
                        quantity: selectedItem.category === 'aceites' ? 1 : 5,
                      },
                    ],
                  })}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="lv2-btn-ghost"
                >
                  O escribinos por WhatsApp ↗
                </a>
              </div>

              <div className="lv2-dialog-note">
                Información exclusiva para socios con REPROCANN activo bajo Ley Nacional 27.350.
                La indicación corresponde siempre al profesional médico tratante.
              </div>
            </div>
          </div>
        )}
      </dialog>

      {/* Modal Protocolo REPROCANN (<dialog> nativo centrado) */}
      <dialog
        ref={protocolDialogRef}
        className="lv2-dialog lv2-info-dialog"
        aria-labelledby="lv2-protocol-title"
        onClick={(e) => {
          if (e.target === protocolDialogRef.current) protocolDialogRef.current?.close();
        }}
      >
        <div className="lv2-dialog-top">
          <div>
            <span className="lv2-eyebrow" style={{ marginBottom: '0.35rem' }}>
              LEY 27.350 · REPROCANN
            </span>
            <h3 id="lv2-protocol-title" style={{ margin: 0, fontFamily: 'var(--font-geom)', fontSize: '1.55rem' }}>
              Cómo asociarte a Gekko
            </h3>
          </div>
          <button
            type="button"
            className="lv2-dialog-close"
            onClick={() => protocolDialogRef.current?.close()}
            aria-label="Cerrar protocolo"
          >
            ×
          </button>
        </div>

        <ol className="lv2-step-list">
          <li>
            <strong>1. Charla inicial</strong>
            <p>
              Completás la solicitud o nos escribís por WhatsApp para contarte los requisitos y
              disponibilidad de cupos.
            </p>
          </li>
          <li>
            <strong>2. Consulta médica y REPROCANN</strong>
            <p>
              Un profesional habilitado evalúa tu caso y gestiona o vincula tu permiso en Mi
              Argentina.
            </p>
          </li>
          <li>
            <strong>3. Acceso como socio</strong>
            <p>
              Con la vinculación aprobada accedés al acompañamiento del club, a las variedades
              verificadas y al retiro coordinado.
            </p>
          </li>
        </ol>

        <div className="lv2-dialog-actions" style={{ marginBottom: 0 }}>
          <button
            type="button"
            className="lv2-btn-ghost"
            onClick={() => protocolDialogRef.current?.close()}
          >
            Cerrar
          </button>
          <Link to="/v2/asociarse" className="lv2-btn-amber">
            Ir a admisión
          </Link>
        </div>
      </dialog>
    </div>
  );
}
