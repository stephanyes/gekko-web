import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { INSTAGRAM_HANDLE, INSTAGRAM_URL, WHATSAPP_URL, buildWhatsAppSolicitudeUrl } from '../utils/siteConfig';
import { InstagramGummyIcon, WhatsAppGummyIcon } from '../components/GekkoIcons';
import LegalNoticeAccordion from '../components/LegalNoticeAccordion';
import { SolicitudeCartButton, SolicitudeQuickButton } from '../components/SolicitudeDrawer';
import './LandingV5.css';

import florFrutilato from '../assets/flor_frutilato.webp';
import florKingJuice from '../assets/flor_king_juice.webp';
import florCubanAffair from '../assets/flor_cuban_affair.webp';
import aceiteWarm from '../assets/aceite_v2_warm.webp';

import sala1Floracion from '../assets/sala_floracion_general.webp';
import sala1Vegetacion from '../assets/sala_vegetacion_panoramica.webp';
import sala1Riego from '../assets/sala_riego_pulsos.webp';

import sala2General from '../assets/sala_2_sala.webp';
import sala2BarrasLed from '../assets/sala2_barras_led.webp';
import sala2Tricomas from '../assets/sala2_macro_tricomas.webp';

function GekkoMark({ size = 22, color = '#D4A359' }) {
  return (
    <svg width={size} height={size} viewBox="40 30 190 245" fill="none" aria-hidden="true">
      <path
        fill={color}
        d="M103.6,72.3c9.1-10.5,19.2-20.4,30.3-29.8,26.7,22.6,48.7,49.1,66.1,79.5,10.1,17.6,19.1,37.7,19.7,57.9.6,19.6-7.6,39.8-20.7,54.4-16.1,18-39.4,29.7-63.9,29.8-14.3,0-22-6.6-17.1-21.5,3.5-10.7,9.3-23.6,16.9-31.5,8.2-8.5,23.1-16.8,35.4-14.6,2.5,1.6,4.1,2.5,4.8,2.8,7.8,2.9,16.6-1.7,16.2-10.7-.4-10.4-13.3-15.4-20.6-7.5-.8.8-1.6,1.7-2.4,2.7-.6.7-1.3,1.2-2.2,1.6-3.2,1.3-6.8,1.8-10.8,1.5-4.7-.4-8.2-3.9-6.3-8.7.9-2.3,2.3-4.7,4.1-7.2,2.7-3.7,6.1-7.8,10.1-12.4,1.2-1.3,2.4-2.3,3.8-3,3.2-.7,5.7-.9,7.9-2.2,12.9-8.2.5-27.4-12-19.6-3.9,2.5-5.8,6.1-5.5,10.9.3,4.5-1.5,6.7-4.5,10.6-2.4,3.1-11.1,14.4-15.8,14.4-7.6,0-6-16-5.6-21,.3-3.2,1.3-6,3.2-8.2,1.5-1.8,2.5-3.3,2.9-4.3,3.2-8.1-3.6-16.7-12.3-15.6-7.5.9-12.3,9.3-8.5,16.1.3.6,1.4,2.1,4,5.3.6,1.6.6,3.3.6,5.9,0,5.5-.7,20.2-5.4,23.5-5.5,3.8-15.5-4.6-15.6-10.4,0-1.2-.1-2.7-.3-4.3-1.8-5.6-5.4-8.7-10.7-9.3-13.9-1.6-17.5,19.8-3.4,22.4,4.4.8,7.1,1.5,10,4.5,1.9,1.9,3.7,4.2,5.3,6.8,9.5,15.3,1.5,31.5-12.8,40-11.4,6.7-23.7,4.7-31.2-5.9-7.5-10.5-10.7-25.5-10-37.5.5-8.1,2.4-16.5,5.7-25.3,11.2-29.4,29.6-55.9,50.6-80.1Z"
      />
    </svg>
  );
}

const CATALOG_FILTERS = [
  { id: 'all', label: 'Todas (4)' },
  { id: 'dia', label: 'Día y foco' },
  { id: 'tarde', label: 'Tarde y calma' },
  { id: 'noche', label: 'Noche y descanso' },
  { id: 'aceite', label: 'Sin combustión' },
];

const VARIETIES = [
  {
    id: 'frutilato',
    name: 'Frutilato',
    format: 'Flor entera curada',
    filterTags: ['dia', 'tarde'],
    momentLabel: 'Día y tarde · Equilibrio amable',
    aromaHeadline: 'Frutas maduras, cítrico suave y fondo cremoso',
    summary:
      'Una variedad luminosa y muy elegida por socios que buscan soltar tensiones durante la jornada manteniendo claridad mental y liviandad.',
    terpenes: [
      { name: 'Limoneno', plain: 'Aporta frescura cítrica y sensación despejada' },
      { name: 'Cariofileno', plain: 'Nota especiada cálida asociada a alivio corporal' },
      { name: 'Mirceno', plain: 'Fondo frutal suave que redondea la calma' },
    ],
    lotRef: 'Trazabilidad por lote · Sala 1 y Sala 2',
    curingNote: 'Secado lento en cámara y frasco de curado monitoreado.',
    img: florFrutilato,
    alt: 'Fotografía real de flor Frutilato cultivada en las salas de Gekko Club Social',
  },
  {
    id: 'king-juice',
    name: 'King Juice',
    format: 'Flor entera curada',
    filterTags: ['dia', 'tarde'],
    momentLabel: 'Mañana y tarde · Energía despejada',
    aromaHeadline: 'Cáscara de naranja, frutos rojos y resina tibia',
    summary:
      'Perfil cítrico vibrante con un toque dulce que acompaña actividades creativas o el cierre activo de la tarde sin generar pesadez.',
    terpenes: [
      { name: 'Limoneno', plain: 'Aroma cítrico intenso que levanta el ánimo' },
      { name: 'Linalool', plain: 'Matiz floral sutil que suaviza el estrés' },
      { name: 'Pineno', plain: 'Toque fresco herbal ligado a foco y claridad' },
    ],
    lotRef: 'Trazabilidad por lote · Sala 2',
    curingNote: 'Cosechada en punto óptimo de resina verificado en macro.',
    img: florKingJuice,
    alt: 'Fotografía real de flor King Juice con pistilos ámbar cultivada en Gekko Club Social',
  },
  {
    id: 'cuban-affair',
    name: 'Cuban Affair',
    format: 'Flor entera curada',
    filterTags: ['noche'],
    momentLabel: 'Noche · Descanso profundo',
    aromaHeadline: 'Herbal profundo, tierra húmeda y especias suaves',
    summary:
      'Flores densas de aroma sobrio y envolvente. Es la opción habitual entre socios que priorizan bajar revoluciones y acompañar el descanso nocturno.',
    terpenes: [
      { name: 'Mirceno', plain: 'Perfil terroso vinculado a relajación física sostenida' },
      { name: 'Humuleno', plain: 'Nota seca y amaderada que equilibra el aroma' },
      { name: 'Cariofileno', plain: 'Carácter especiado suave de acompañamiento corporal' },
    ],
    lotRef: 'Trazabilidad por lote · Sala 1',
    curingNote: 'Curado prolongado para preservar aceites esenciales naturales.',
    img: florCubanAffair,
    alt: 'Fotografía real de flor Cuban Affair de estructura compacta cultivada en Gekko',
  },
  {
    id: 'aceite-full-spectrum',
    name: 'Aceite Full-Spectrum',
    format: 'Gotero ámbar 30 ml · Sublingual',
    filterTags: ['aceite', 'tarde', 'noche'],
    momentLabel: 'Uso diario · Según pauta médica',
    aromaHeadline: 'Herbal suave y limpio, sin combustión',
    summary:
      'Extracto en vehículo oleoso pensado para quienes prefieren una toma simple gota a gota, fácil de medir y acompañar junto al equipo médico del club.',
    terpenes: [
      { name: 'Espectro completo', plain: 'Conserva cannabinoides y terpenos naturales de la planta' },
      { name: 'Dosificación exacta', plain: 'Pipeta graduada para ajustar gota a gota sin fumar' },
      { name: 'Control por lote', plain: 'Estandarizado y trazado desde origen para socios' },
    ],
    lotRef: 'Trazabilidad por lote · Extracto estandarizado',
    curingNote: 'Envasado en vidrio ámbar para proteger estabilidad y frescura.',
    img: aceiteWarm,
    alt: 'Frasco gotero ámbar de 30 ml de Aceite Full-Spectrum de Gekko Club Social',
  },
];

const ROOMS = [
  {
    id: 'sala-1',
    code: 'Sala 1',
    tagline: 'Ciclo completo y pulso diario',
    summary:
      'Espacios separados de vegetación y floración para sostener ciclos parejos todo el año, con iluminación LED Omnigrow y Growtech y riego automatizado por pulsos.',
    highlights: [
      { label: 'Iluminación', value: 'LED Omnigrow y Growtech' },
      { label: 'Nutrición', value: 'Riego por pulsos con fórmulas propias de sales minerales' },
      { label: 'Ambiente', value: 'Control continuo de clima, ventilación y bitácora de lote' },
    ],
    photos: [
      {
        id: 's1-floracion',
        label: 'Floración general',
        caption: 'Canopy uniforme en etapa de floración bajo espectro LED completo.',
        img: sala1Floracion,
        alt: 'Vista general de la etapa de floración en Sala 1 de Gekko Club Social',
      },
      {
        id: 's1-vegetacion',
        label: 'Vegetación separada',
        caption: 'Desarrollo estructural sano antes del pasaje a floración.',
        img: sala1Vegetacion,
        alt: 'Sector de vegetación en Sala 1 de Gekko Club Social',
      },
      {
        id: 's1-riego',
        label: 'Riego por pulsos',
        caption: 'Distribución pareja de agua y nuestras fórmulas propias de sales minerales.',
        img: sala1Riego,
        alt: 'Sistema de riego automatizado por pulsos en Sala 1 de Gekko',
      },
    ],
  },
  {
    id: 'sala-2',
    code: 'Sala 2',
    tagline: 'Precisión lumínica y control de resina',
    summary:
      'Nuestra segunda sala amplía el cultivo colectivo con barras LED Omnigrow y Growtech, nutrición mineral diseñada por el equipo e inspección macro de tricomas antes de cosechar.',
    highlights: [
      { label: 'Iluminación', value: 'Barras LED Omnigrow y Growtech' },
      { label: 'Nutrición', value: 'Fórmulas propias de sales minerales por etapa' },
      { label: 'Cosecha', value: 'Inspección óptica de tricomas para cortar en el punto exacto' },
    ],
    photos: [
      {
        id: 's2-general',
        label: 'Vista de Sala 2',
        caption: 'Pasillos limpios, ventilación continua y mesas ordenadas en plena floración.',
        img: sala2General,
        alt: 'Vista interior real de Sala 2 de cultivo de Gekko Club Social',
      },
      {
        id: 's2-led',
        label: 'Barras LED',
        caption: 'Cobertura homogénea de luz para flores parejas en todo el dosel.',
        img: sala2BarrasLed,
        alt: 'Barras LED Omnigrow y Growtech encendidas en Sala 2 de Gekko',
      },
      {
        id: 's2-tricomas',
        label: 'Macro de tricomas',
        caption: 'Seguimiento real de resina para definir el momento óptimo de cosecha.',
        img: sala2Tricomas,
        alt: 'Fotografía macro real de tricomas maduros en flor de Sala 2',
      },
    ],
  },
];

const REPROCANN_STATES = [
  {
    id: 'aprobado',
    badge: 'Camino directo',
    label: 'Ya tengo REPROCANN aprobado',
    shortDesc: 'Contás con tu credencial vigente y querés vincularte con la asociación.',
    whatYouNeed: 'Tener a mano tu código de vinculación de Mi Argentina para la charla inicial.',
    howWeHelp: 'Revisamos tu credencial, te explicamos el estatuto y coordinamos el alta como socio.',
    nextStep: 'Entrevista breve de bienvenida y vinculación directa con Gekko.',
  },
  {
    id: 'en_curso',
    badge: 'En seguimiento',
    label: 'Lo tengo en trámite',
    shortDesc: 'Ya hiciste la consulta médica y estás esperando la aprobación en el sistema.',
    whatYouNeed: 'Solo tus datos de contacto; no hace falta esperar a que salga el PDF para hablar.',
    howWeHelp: 'Adelantamos la entrevista informativa y te explicamos cómo funciona el club.',
    nextStep: 'Dejamos todo listo para vincular tu permiso apenas se apruebe.',
  },
  {
    id: 'sin_tramite',
    badge: 'Desde cero',
    label: 'Todavía no inicié',
    shortDesc: 'Querés entender cómo funciona la Ley 27.350 y empezar bien asesorado.',
    whatYouNeed: 'Ningún papel previo: arrancás con una charla clara y sin vueltas.',
    howWeHelp: 'Te orientamos sobre los requisitos vigentes y te acercamos contacto con médicos habilitados.',
    nextStep: 'Consulta médica, inicio del registro REPROCANN y posterior vinculación.',
  },
];

const V5_FAQS = [
  {
    q: '¿Qué es exactamente Gekko Club Social?',
    a: 'Somos una Asociación Civil sin fines de lucro en Buenos Aires regulada por la Ley Nacional 27.350 y el programa REPROCANN. Cultivamos de forma colectiva y transparente exclusivamente para nuestros socios vinculados.',
  },
  {
    q: '¿Puedo sumarme si todavía no tengo REPROCANN?',
    a: 'Sí. Muchas personas nos escriben antes de iniciar el trámite. Te explicamos los pasos claros y te orientamos con profesionales de la salud habilitados para evaluar tu caso.',
  },
  {
    q: '¿Hay venta al público o se puede pasar a comprar?',
    a: 'No. Gekko no es un comercio, tienda ni growshop. El acceso a flores y aceites trazados es exclusivo para socios con vinculación REPROCANN vigente, sostenido por una cuota social solidaria.',
  },
  {
    q: '¿Qué datos me piden en la solicitud inicial?',
    a: 'Solo tu nombre, correo, WhatsApp y el estado de tu REPROCANN para poder contactarte. En esta instancia web no pedimos DNI ni información de tu historia clínica (Ley 25.326).',
  },
  {
    q: '¿Cómo sé qué variedad o aceite es adecuado para mí?',
    a: 'Cada socio cuenta con acompañamiento médico y orientación sobre perfiles aromáticos y formatos. La indicación terapéutica siempre la define el profesional de la salud tratante.',
  },
];

function V5SideDrawer({ drawer, onClose, onSelectVariety, onSelectRoomPhoto }) {
  const closeBtnRef = useRef(null);
  const isOpen = Boolean(drawer);

  useEffect(() => {
    if (!isOpen) return undefined;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const timer = window.setTimeout(() => {
      closeBtnRef.current?.focus();
    }, 40);

    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.clearTimeout(timer);
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const isVariety = drawer.type === 'variety';
  const isCompare = drawer.type === 'compare';
  const isRoom = drawer.type === 'room';

  const currentVariety = isVariety ? drawer.item : null;
  const nextVariety = currentVariety
    ? VARIETIES[(VARIETIES.findIndex((v) => v.id === currentVariety.id) + 1) % VARIETIES.length]
    : null;

  const currentRoom = isRoom ? drawer.room : null;
  const currentPhoto =
    isRoom && currentRoom ? currentRoom.photos[drawer.photoIndex] || currentRoom.photos[0] : null;

  return (
    <div
      className="v5-drawer-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label={
        isVariety
          ? `Ficha de ${currentVariety.name}`
          : isCompare
            ? 'Comparador de variedades'
            : `Inspección de ${currentRoom.code}`
      }
      onClick={onClose}
    >
      <div
        className={`v5-drawer-panel ${isRoom ? 'is-dark' : ''}`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="v5-drawer-handle" aria-hidden="true" />

        <div className="v5-drawer-header">
          <div>
            <span className="v5-drawer-kicker">
              {isVariety && currentVariety.format}
              {isCompare && 'Comparativa rápida · Catálogo Gekko'}
              {isRoom && `${currentRoom.code} · Fotografía real`}
            </span>
            <h3 className="v5-drawer-title">
              {isVariety && currentVariety.name}
              {isCompare && 'Dos perfiles lado a lado'}
              {isRoom && currentRoom.tagline}
            </h3>
          </div>

          <button
            ref={closeBtnRef}
            type="button"
            className="v5-drawer-close"
            onClick={onClose}
            aria-label="Cerrar panel"
          >
            Cerrar ×
          </button>
        </div>

        <div className="v5-drawer-body">
          {isVariety && currentVariety && (
            <>
              <div className="v5-drawer-hero-media">
                <img src={currentVariety.img} alt={currentVariety.alt} />
                <span className="v5-drawer-media-pill">{currentVariety.momentLabel}</span>
              </div>

              <div className="v5-drawer-section">
                <span className="v5-drawer-label">Perfil aromático</span>
                <p className="v5-drawer-aroma">{currentVariety.aromaHeadline}</p>
                <p className="v5-drawer-copy">{currentVariety.summary}</p>
              </div>

              <div className="v5-drawer-section">
                <span className="v5-drawer-label">Terpenos y notas en simple</span>
                <ul className="v5-drawer-terpene-list">
                  {currentVariety.terpenes.map((t) => (
                    <li key={t.name}>
                      <strong>{t.name}</strong>
                      <span>{t.plain}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="v5-drawer-trace-box">
                <div>
                  <span>Origen y trazabilidad</span>
                  <strong>{currentVariety.lotRef}</strong>
                </div>
                <p>{currentVariety.curingNote}</p>
              </div>

              <p className="v5-drawer-legal">
                Acceso exclusivo para socios con vinculación REPROCANN vigente (Ley 27.350). La
                indicación corresponde siempre al profesional médico tratante.
              </p>
            </>
          )}

          {isCompare && drawer.items?.length === 2 && (
            <div className="v5-compare-grid">
              {drawer.items.map((item) => (
                <article key={item.id} className="v5-compare-col">
                  <div className="v5-compare-thumb">
                    <img src={item.img} alt={item.alt} />
                  </div>
                  <h4>{item.name}</h4>
                  <span className="v5-compare-format">{item.format}</span>

                  <dl className="v5-compare-specs">
                    <div>
                      <dt>Momento habitual</dt>
                      <dd>{item.momentLabel}</dd>
                    </div>
                    <div>
                      <dt>Notas aromáticas</dt>
                      <dd>{item.aromaHeadline}</dd>
                    </div>
                    <div>
                      <dt>Terpenos clave</dt>
                      <dd>{item.terpenes.map((t) => t.name).join(' · ')}</dd>
                    </div>
                    <div>
                      <dt>Trazabilidad</dt>
                      <dd>{item.lotRef}</dd>
                    </div>
                  </dl>

                  <button
                    type="button"
                    className="v5-link-btn"
                    onClick={() => onSelectVariety(item)}
                  >
                    Ver ficha completa →
                  </button>
                </article>
              ))}
            </div>
          )}

          {isRoom && currentRoom && currentPhoto && (
            <>
              <figure className="v5-drawer-room-stage">
                <img src={currentPhoto.img} alt={currentPhoto.alt} />
                <figcaption>
                  <strong>{currentPhoto.label}</strong>
                  <span>{currentPhoto.caption}</span>
                </figcaption>
              </figure>

              <div className="v5-drawer-room-strip" role="tablist" aria-label={`Fotos de ${currentRoom.code}`}>
                {currentRoom.photos.map((ph, idx) => (
                  <button
                    key={ph.id}
                    type="button"
                    role="tab"
                    aria-selected={idx === drawer.photoIndex}
                    className={`v5-drawer-room-thumb ${idx === drawer.photoIndex ? 'is-active' : ''}`}
                    onClick={() => onSelectRoomPhoto(idx)}
                  >
                    <img src={ph.img} alt={ph.alt} />
                    <span>{ph.label}</span>
                  </button>
                ))}
              </div>

              <p className="v5-drawer-copy is-dark">{currentRoom.summary}</p>

              <dl className="v5-drawer-room-specs">
                {currentRoom.highlights.map((h) => (
                  <div key={h.label}>
                    <dt>{h.label}</dt>
                    <dd>{h.value}</dd>
                  </div>
                ))}
              </dl>
            </>
          )}
        </div>

        <div className="v5-drawer-footer">
          {isVariety && nextVariety ? (
            <>
              <button
                type="button"
                className="v5-btn-ghost"
                onClick={() => onSelectVariety(nextVariety)}
              >
                Siguiente: {nextVariety.name} →
              </button>
              <Link to="/v5/asociarse" className="v5-btn-primary" onClick={onClose}>
                Solicitar admisión
              </Link>
            </>
          ) : (
            <>
              <button type="button" className="v5-btn-ghost" onClick={onClose}>
                Seguir recorriendo
              </button>
              <Link to="/v5/asociarse" className="v5-btn-primary" onClick={onClose}>
                Asociarme al club
              </Link>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

export default function LandingV5() {
  const [activeFilter, setActiveFilter] = useState('all');
  const [compareIds, setCompareIds] = useState([]);
  const [selectedReproId, setSelectedReproId] = useState('aprobado');
  const [drawer, setDrawer] = useState(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    document.title = 'Gekko Club Social · Asociación Civil REPROCANN en Buenos Aires';
  }, []);

  const filteredVarieties = useMemo(() => {
    if (activeFilter === 'all') return VARIETIES;
    return VARIETIES.filter((v) => v.filterTags.includes(activeFilter));
  }, [activeFilter]);

  const compareItems = useMemo(
    () => compareIds.map((id) => VARIETIES.find((v) => v.id === id)).filter(Boolean),
    [compareIds]
  );

  const activeRepro = useMemo(
    () => REPROCANN_STATES.find((s) => s.id === selectedReproId) || REPROCANN_STATES[0],
    [selectedReproId]
  );

  const toggleCompare = (id) => {
    setCompareIds((prev) => {
      if (prev.includes(id)) return prev.filter((item) => item !== id);
      if (prev.length >= 2) return [prev[1], id];
      return [...prev, id];
    });
  };

  const openVarietyDrawer = (item) => {
    setDrawer({ type: 'variety', item });
  };

  const openCompareDrawer = () => {
    if (compareItems.length === 2) {
      setDrawer({ type: 'compare', items: compareItems });
    }
  };

  const openRoomDrawer = (room, photoIndex = 0) => {
    setDrawer({ type: 'room', room, photoIndex });
  };

  return (
    <div className="v5-root">
      {/* Navbar ligera y fija — SIN botón "Soy socio" */}
      <header className="v5-header">
        <div className="v5-container v5-header-inner">
          <a href="#inicio" className="v5-brand" aria-label="Gekko Club Social — Inicio">
            <span className="v5-brand-icon">
              <GekkoMark size={20} color="#D4A359" />
            </span>
            <span className="v5-brand-text">
              <strong>Gekko</strong>
              <span>Club Social · Buenos Aires</span>
            </span>
          </a>

          <nav className="v5-nav" aria-label="Navegación principal">
            <a href="#el-club">El Club</a>
            <a href="#catalogo">Catálogo</a>
            <a href="#salas">Salas</a>
            <a href="#reprocann">REPROCANN</a>
          </nav>

          <div className="v5-header-actions" style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <SolicitudeCartButton variant="warm" />
            <Link to="/v5/asociarse" className="v5-btn-primary v5-nav-cta">
              Asociarme
            </Link>
            <button
              type="button"
              className="v5-menu-toggle"
              aria-expanded={mobileMenuOpen}
              aria-controls="v5-mobile-nav"
              aria-label={mobileMenuOpen ? 'Cerrar menú' : 'Abrir menú'}
              onClick={() => setMobileMenuOpen((prev) => !prev)}
            >
              {mobileMenuOpen ? '×' : '≡'}
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <nav id="v5-mobile-nav" className="v5-mobile-nav" aria-label="Menú móvil">
            <a href="#el-club" onClick={() => setMobileMenuOpen(false)}>El Club</a>
            <a href="#catalogo" onClick={() => setMobileMenuOpen(false)}>Catálogo</a>
            <a href="#salas" onClick={() => setMobileMenuOpen(false)}>Salas</a>
            <a href="#reprocann" onClick={() => setMobileMenuOpen(false)}>REPROCANN</a>
            <Link
              to="/v5/asociarse"
              className="v5-btn-primary"
              onClick={() => setMobileMenuOpen(false)}
            >
              Solicitar admisión
            </Link>
          </nav>
        )}
      </header>

      <main>
        {/* 1. HERO EDITORIAL ASIMÉTRICO (Warm Botanical, diurno, fotos reales protagonistas) */}
        <section id="inicio" className="v5-hero">
          <div className="v5-container v5-hero-grid">
            <div className="v5-hero-copy">
              <span className="v5-kicker">
                <span className="v5-kicker-dot" aria-hidden="true" />
                Asociación Civil · Ley 27.350 · REPROCANN
              </span>

              <h1 className="v5-hero-title">
                Un club botánico pensado para acompañar tu salud con claridad.
              </h1>

              <p className="v5-hero-lead">
                En Gekko cultivamos de forma colectiva en Buenos Aires para socios vinculados bajo
                REPROCANN: salas propias, flores y aceites trazados por lote y acompañamiento médico
                real.
              </p>

              <div className="v5-hero-actions">
                <Link to="/v5/asociarse" className="v5-btn-primary">
                  Solicitar admisión
                </Link>
                <a href="#catalogo" className="v5-btn-secondary">
                  Explorar variedades
                </a>
              </div>

              <div className="v5-hero-notes" aria-label="Puntos clave del club">
                <span>Sin fines de lucro</span>
                <span aria-hidden="true">·</span>
                <span>Acompañamiento médico</span>
                <span aria-hidden="true">·</span>
                <span>Trazabilidad de origen</span>
              </div>
            </div>

            <div className="v5-hero-mosaic" aria-label="Fotografías reales de cultivo y flores Gekko">
              <figure className="v5-mosaic-primary">
                <img
                  src={sala1Floracion}
                  alt="Sala 1 de cultivo en etapa de floración en Gekko Club Social"
                  fetchPriority="high"
                />
                <figcaption>
                  <span>Sala 1 · Cultivo colectivo real</span>
                </figcaption>
              </figure>

              <figure className="v5-mosaic-accent">
                <img
                  src={florFrutilato}
                  alt="Flor Frutilato cultivada en las salas de Gekko Club Social"
                />
                <figcaption>
                  <strong>Frutilato</strong>
                  <span>Cosecha trazada por lote</span>
                </figcaption>
              </figure>
            </div>
          </div>
        </section>

        {/* 2. EL CLUB · IDENTIDAD EN FILA ABIERTA (sin cajas repetitivas) */}
        <section id="el-club" className="v5-ethos">
          <div className="v5-container">
            <div className="v5-ethos-head">
              <span className="v5-kicker">Cómo funciona Gekko</span>
              <h2 className="v5-h2">
                Puertas abiertas, criterio técnico y cero vueltas burocráticas.
              </h2>
            </div>

            <div className="v5-ethos-list">
              <article className="v5-ethos-item">
                <h3>Asociación civil, no comercio</h3>
                <p>
                  No vendemos al público ni funcionamos como tienda. Compartimos el esfuerzo del
                  cultivo entre socios vinculados bajo estatuto y cuota social solidaria.
                </p>
              </article>

              <article className="v5-ethos-item">
                <h3>Acompañamiento médico cercano</h3>
                <p>
                  Trabajamos junto a profesionales de la salud habilitados para orientar cada caso,
                  tanto si ya tenés tu credencial como si estás dando el primer paso.
                </p>
              </article>

              <article className="v5-ethos-item">
                <h3>Sabés exactamente qué recibís</h3>
                <p>
                  Cada flor y aceite nace en nuestras salas con bitácora de ciclo, control ambiental
                  y seguimiento por lote para garantizar consistencia y cuidado.
                </p>
              </article>
            </div>
          </div>
        </section>

        {/* 3. CATÁLOGO SENSORIAL INTERACTIVO + COMPARADOR */}
        <section id="catalogo" className="v5-catalog">
          <div className="v5-container">
            <div className="v5-section-top">
              <div>
                <span className="v5-kicker">Catálogo sensorial</span>
                <h2 className="v5-h2">Flores y derivados explicados sin jerga.</h2>
              </div>
              <p className="v5-section-lead">
                Filtrá por momento del día o marcá dos opciones para compararlas lado a lado. Acceso
                exclusivo para socios con REPROCANN activo.
              </p>
            </div>

            <div className="v5-filter-bar" role="tablist" aria-label="Filtrar variedades por perfil">
              {CATALOG_FILTERS.map((filter) => {
                const isActive = activeFilter === filter.id;
                return (
                  <button
                    key={filter.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    className={`v5-filter-pill ${isActive ? 'is-active' : ''}`}
                    onClick={() => setActiveFilter(filter.id)}
                  >
                    {filter.label}
                  </button>
                );
              })}
            </div>

            <div className="v5-catalog-grid">
              {filteredVarieties.map((item) => {
                const isCompared = compareIds.includes(item.id);
                return (
                  <article
                    key={item.id}
                    className={`v5-variety-card ${isCompared ? 'is-compared' : ''}`}
                  >
                    <button
                      type="button"
                      className="v5-variety-media"
                      onClick={() => openVarietyDrawer(item)}
                      aria-label={`Abrir ficha completa de ${item.name}`}
                    >
                      <img src={item.img} alt={item.alt} loading="lazy" decoding="async" />
                      <span className="v5-variety-moment">{item.momentLabel}</span>
                    </button>

                    <div className="v5-variety-body">
                      <div className="v5-variety-head">
                        <div>
                          <span className="v5-variety-format">{item.format}</span>
                          <h3>{item.name}</h3>
                        </div>
                        <button
                          type="button"
                          className={`v5-compare-toggle ${isCompared ? 'is-active' : ''}`}
                          aria-pressed={isCompared}
                          onClick={() => toggleCompare(item.id)}
                        >
                          {isCompared ? '✓ En comparador' : '+ Comparar'}
                        </button>
                      </div>

                      <p className="v5-variety-aroma">{item.aromaHeadline}</p>
                      <p className="v5-variety-desc">{item.summary}</p>

                      <div className="v5-terpene-pills" aria-label="Notas de terpenos">
                        {item.terpenes.map((t) => (
                          <span key={t.name} className="v5-terpene-pill">
                            {t.name}
                          </span>
                        ))}
                      </div>

                      <div style={{ marginTop: '10px', display: 'flex', flexWrap: 'wrap', gap: '8px', alignItems: 'center' }}>
                        <SolicitudeQuickButton
                          variant="warm"
                          item={{ ...item, lote: item.lotRef }}
                        />
                        <a
                          href={buildWhatsAppSolicitudeUrl({
                            items: [
                              {
                                name: item.name,
                                lote: item.lotRef,
                                unit: item.category === 'aceite' || /aceite/i.test(item.name) ? 'frasco' : 'g',
                                quantity: item.category === 'aceite' || /aceite/i.test(item.name) ? 1 : 5,
                              },
                            ],
                          })}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="v5-link-btn"
                        >
                          WhatsApp ↗
                        </a>
                      </div>

                      <div className="v5-variety-foot">
                        <span className="v5-variety-lot">{item.lotRef}</span>
                        <button
                          type="button"
                          className="v5-link-btn"
                          onClick={() => openVarietyDrawer(item)}
                        >
                          Ver ficha →
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        {/* 4. LAS SALAS DE CULTIVO (Díptico abierto en Dark Botanical · 100% fotos reales, cero video) */}
        <section id="salas" className="v5-rooms">
          <div className="v5-container">
            <div className="v5-section-top is-dark">
              <div>
                <span className="v5-kicker is-dark">Nuestras salas</span>
                <h2 className="v5-h2 is-dark">Sala 1 y Sala 2, a puertas abiertas.</h2>
              </div>
              <p className="v5-section-lead is-dark">
                Fotografía real de nuestros dos espacios de cultivo: iluminación LED Omnigrow y
                Growtech, riego automatizado por pulsos con fórmulas propias de sales minerales y
                control ambiental diario. Tocá cualquier foto para inspeccionarla en detalle.
              </p>
            </div>

            <div className="v5-rooms-diptych">
              {ROOMS.map((room) => (
                <article key={room.id} className="v5-room-column">
                  <div className="v5-room-column-head">
                    <span className="v5-room-badge">{room.code}</span>
                    <h3>{room.tagline}</h3>
                    <p>{room.summary}</p>
                  </div>

                  <div className="v5-room-mosaic">
                    <button
                      type="button"
                      className="v5-room-photo-main"
                      onClick={() => openRoomDrawer(room, 0)}
                      aria-label={`Ampliar ${room.photos[0].label} de ${room.code}`}
                    >
                      <img
                        src={room.photos[0].img}
                        alt={room.photos[0].alt}
                        loading="lazy"
                        decoding="async"
                      />
                      <span className="v5-photo-tag">{room.photos[0].label} ↗</span>
                    </button>

                    <div className="v5-room-photo-pair">
                      {room.photos.slice(1).map((photo, offsetIdx) => (
                        <button
                          key={photo.id}
                          type="button"
                          className="v5-room-photo-sub"
                          onClick={() => openRoomDrawer(room, offsetIdx + 1)}
                          aria-label={`Ampliar ${photo.label} de ${room.code}`}
                        >
                          <img src={photo.img} alt={photo.alt} loading="lazy" decoding="async" />
                          <span className="v5-photo-tag">{photo.label} ↗</span>
                        </button>
                      ))}
                    </div>
                  </div>

                  <dl className="v5-room-highlights">
                    {room.highlights.map((item) => (
                      <div key={item.label}>
                        <dt>{item.label}</dt>
                        <dd>{item.value}</dd>
                      </div>
                    ))}
                  </dl>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* 5. CAMINO REPROCANN CONECTADO A /v5/asociarse */}
        <section id="reprocann" className="v5-repro">
          <div className="v5-container">
            <div className="v5-section-top">
              <div>
                <span className="v5-kicker">Camino REPROCANN</span>
                <h2 className="v5-h2">Contanos en qué etapa estás hoy.</h2>
              </div>
              <p className="v5-section-lead">
                Elegí tu situación actual para ver al instante qué necesitás y continuar tu
                solicitud ya adaptada a tu caso.
              </p>
            </div>

            <div className="v5-repro-cards" role="tablist" aria-label="Elegir estado de REPROCANN">
              {REPROCANN_STATES.map((state) => {
                const isSelected = state.id === selectedReproId;
                return (
                  <button
                    key={state.id}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    className={`v5-repro-card ${isSelected ? 'is-active' : ''}`}
                    onClick={() => setSelectedReproId(state.id)}
                  >
                    <span className="v5-repro-badge">{state.badge}</span>
                    <strong>{state.label}</strong>
                    <p>{state.shortDesc}</p>
                  </button>
                );
              })}
            </div>

            <div className="v5-repro-detail" aria-live="polite">
              <div className="v5-repro-detail-grid">
                <div>
                  <span className="v5-repro-detail-label">Qué necesitás hoy</span>
                  <p>{activeRepro.whatYouNeed}</p>
                </div>
                <div>
                  <span className="v5-repro-detail-label">Cómo te acompaña Gekko</span>
                  <p>{activeRepro.howWeHelp}</p>
                </div>
                <div>
                  <span className="v5-repro-detail-label">Próximo paso</span>
                  <p>{activeRepro.nextStep}</p>
                </div>
              </div>

              <div className="v5-repro-detail-cta">
                <Link
                  to={`/v5/asociarse?estado=${activeRepro.id}`}
                  className="v5-btn-primary"
                >
                  Continuar mi solicitud ({activeRepro.badge.toLowerCase()}) →
                </Link>
                <span className="v5-repro-privacy">
                  Toma menos de 2 minutos · No pedimos DNI ni historia clínica online.
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* 6. PREGUNTAS CLAVE */}
        <section className="v5-faq" aria-labelledby="v5-faq-heading">
          <div className="v5-container v5-faq-grid">
            <div className="v5-faq-intro">
              <span className="v5-kicker">Dudas habituales</span>
              <h2 id="v5-faq-heading" className="v5-h2">
                Respuestas claras antes de escribirnos.
              </h2>
              <p className="v5-section-lead">
                Si preferís hacernos una consulta directa antes de completar la solicitud, podés
                escribirnos por WhatsApp institucional.
              </p>
              <a
                href={WHATSAPP_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="v5-btn-secondary v5-wa-inline"
              >
                <WhatsAppGummyIcon size={18} />
                Consultar por WhatsApp
              </a>
            </div>

            <div className="v5-faq-list">
              {V5_FAQS.map((item, idx) => (
                <details key={item.q} className="v5-faq-item" open={idx === 0}>
                  <summary>
                    <span>{item.q}</span>
                    <span className="v5-faq-icon" aria-hidden="true">+</span>
                  </summary>
                  <p>{item.a}</p>
                </details>
              ))}
            </div>
          </div>
        </section>
      </main>

      {/* 7. CIERRE Y FOOTER INSTITUCIONAL DARK BOTANICAL */}
      <footer className="v5-footer">
        <div className="v5-container">
          <div className="v5-closing-banner">
            <div>
              <span className="v5-kicker is-dark">Admisión abierta</span>
              <h2>¿Querés conocer el club y sumarte?</h2>
              <p>
                Completá la solicitud de ingreso y coordinamos una charla breve para acompañarte en
                la vinculación bajo Ley 27.350.
              </p>
            </div>
            <div className="v5-closing-actions">
              <Link to="/v5/asociarse" className="v5-btn-amber">
                Solicitar admisión
              </Link>
              <a
                href={WHATSAPP_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="v5-btn-dark-ghost"
              >
                <WhatsAppGummyIcon size={17} />
                WhatsApp
              </a>
            </div>
          </div>

          <div className="v5-footer-bottom">
            <div className="v5-footer-brand">
              <GekkoMark size={18} color="#D4A359" />
              <span>Gekko Club Social · Asociación Civil sin fines de lucro · Buenos Aires</span>
            </div>

            <div className="v5-footer-links">
              <a href={INSTAGRAM_URL} target="_blank" rel="noopener noreferrer">
                <InstagramGummyIcon size={16} />
                {INSTAGRAM_HANDLE}
              </a>
              <Link to="/v5/asociarse">Admisión</Link>
              <Link to="/verificar">Verificar QR</Link>
            </div>
          </div>

          <p className="v5-footer-legal">
            Actividad regulada bajo Ley Nacional 27.350 y programa REPROCANN (Argentina). Prohibida
            la venta al público general. Datos protegidos bajo Ley 25.326.
          </p>

          <LegalNoticeAccordion variant="dark" />
        </div>
      </footer>

      {/* Barra flotante discreta del comparador */}
      {compareItems.length > 0 && (
        <aside className="v5-compare-dock" aria-label="Comparador de variedades">
          <div className="v5-compare-dock-inner">
            <div className="v5-compare-dock-names">
              {compareItems.map((item) => (
                <span key={item.id} className="v5-compare-chip">
                  {item.name}
                  <button
                    type="button"
                    aria-label={`Quitar ${item.name} del comparador`}
                    onClick={() => toggleCompare(item.id)}
                  >
                    ×
                  </button>
                </span>
              ))}
              {compareItems.length === 1 && (
                <span className="v5-compare-hint">Elegí 1 variedad más para comparar</span>
              )}
            </div>

            <div className="v5-compare-dock-actions">
              <button
                type="button"
                className="v5-compare-clear"
                onClick={() => setCompareIds([])}
              >
                Limpiar
              </button>
              <button
                type="button"
                className="v5-btn-amber"
                disabled={compareItems.length < 2}
                onClick={openCompareDrawer}
              >
                Comparar ({compareItems.length}/2) →
              </button>
            </div>
          </div>
        </aside>
      )}

      {/* Sistema unificado de Side Drawer (Desktop) / Bottom Sheet (Mobile) */}
      <V5SideDrawer
        drawer={drawer}
        onClose={() => setDrawer(null)}
        onSelectVariety={(item) => setDrawer({ type: 'variety', item })}
        onSelectRoomPhoto={(photoIndex) =>
          setDrawer((prev) => (prev && prev.type === 'room' ? { ...prev, photoIndex } : prev))
        }
      />
    </div>
  );
}
