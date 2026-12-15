import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { INSTAGRAM_HANDLE, INSTAGRAM_URL, WHATSAPP_URL, buildWhatsAppSolicitudeUrl } from '../utils/siteConfig';
import { InstagramGummyIcon, WhatsAppGummyIcon } from '../components/GekkoIcons';
import LegalNoticeAccordion from '../components/LegalNoticeAccordion';
import { SolicitudeCartButton, SolicitudeQuickButton } from '../components/SolicitudeDrawer';
import './LandingV6.css';

import frutilatoStudio from '../assets/v3/v3_frutilato_studio.webp';
import kingJuiceStudio from '../assets/v3/v3_king_juice_studio.webp';
import cubanAffairStudio from '../assets/v3/v3_cuban_affair_studio.webp';
import florFrutilatoReal from '../assets/flor_frutilato.webp';
import florKingJuiceReal from '../assets/flor_king_juice.webp';
import florCubanAffairReal from '../assets/flor_cuban_affair.webp';

import aceiteFondoBlanco from '../assets/aceite_fondo_blanco.webp';
import aceiteEditorial from '../assets/v3/v3_aceite_editorial.webp';
import aceiteWarmReal from '../assets/aceite_v2_warm.webp';
import aceiteHeroReal from '../assets/aceite_v2_hero.webp';

import salaFloracionGeneral from '../assets/sala_floracion_general.webp';
import salaLedEspectro from '../assets/sala_led_espectro.webp';
import salaRiegoPulsos from '../assets/sala_riego_pulsos.webp';
import sala2BarrasLed from '../assets/sala2_barras_led.webp';
import sala2MacroTricomas from '../assets/sala2_macro_tricomas.webp';

function GekkoMark({ size = 20, color = '#D4A359' }) {
  return (
    <svg width={size} height={size} viewBox="40 30 190 245" fill="none" aria-hidden="true">
      <path
        fill={color}
        d="M103.6,72.3c9.1-10.5,19.2-20.4,30.3-29.8,26.7,22.6,48.7,49.1,66.1,79.5,10.1,17.6,19.1,37.7,19.7,57.9.6,19.6-7.6,39.8-20.7,54.4-16.1,18-39.4,29.7-63.9,29.8-14.3,0-22-6.6-17.1-21.5,3.5-10.7,9.3-23.6,16.9-31.5,8.2-8.5,23.1-16.8,35.4-14.6,2.5,1.6,4.1,2.5,4.8,2.8,7.8,2.9,16.6-1.7,16.2-10.7-.4-10.4-13.3-15.4-20.6-7.5-.8.8-1.6,1.7-2.4,2.7-.6.7-1.3,1.2-2.2,1.6-3.2,1.3-6.8,1.8-10.8,1.5-4.7-.4-8.2-3.9-6.3-8.7.9-2.3,2.3-4.7,4.1-7.2,2.7-3.7,6.1-7.8,10.1-12.4,1.2-1.3,2.4-2.3,3.8-3,3.2-.7,5.7-.9,7.9-2.2,12.9-8.2.5-27.4-12-19.6-3.9,2.5-5.8,6.1-5.5,10.9.3,4.5-1.5,6.7-4.5,10.6-2.4,3.1-11.1,14.4-15.8,14.4-7.6,0-6-16-5.6-21,.3-3.2,1.3-6,3.2-8.2,1.5-1.8,2.5-3.3,2.9-4.3,3.2-8.1-3.6-16.7-12.3-15.6-7.5.9-12.3,9.3-8.5,16.1.3.6,1.4,2.1,4,5.3.6,1.6.6,3.3.6,5.9,0,5.5-.7,20.2-5.4,23.5-5.5,3.8-15.5-4.6-15.6-10.4,0-1.2-.1-2.7-.3-4.3-1.8-5.6-5.4-8.7-10.7-9.3-13.9-1.6-17.5,19.8-3.4,22.4,4.4.8,7.1,1.5,10,4.5,1.9,1.9,3.7,4.2,5.3,6.8,9.5,15.3,1.5,31.5-12.8,40-11.4,6.7-23.7,4.7-31.2-5.9-7.5-10.5-10.7-25.5-10-37.5.5-8.1,2.4-16.5,5.7-25.3,11.2-29.4,29.6-55.9,50.6-80.1Z"
      />
    </svg>
  );
}

const VIEWS = [
  { id: 'catalogo', label: 'Catálogo' },
  { id: 'cultivo', label: 'Cultivo' },
  { id: 'como-asociarme', label: 'Cómo asociarme' },
];

const CATALOG_DATA = {
  flores: [
    {
      id: 'frutilato',
      category: 'flores',
      name: 'Frutilato',
      displayWord: 'FRUTILATO',
      format: 'Flor entera curada',
      description:
        'Aroma a frutas maduras y cítrico suave. Muy elegida para acompañar la jornada con calma y claridad, sin pesadez.',
      aromaPills: ['Frutal dulce', 'Cítrico suave', 'Fondo cremoso'],
      toneBg: '#EFECE2',
      toneTint: 'rgba(26, 56, 43, 0.05)',
      accentColor: '#1A382B',
      stageImg: frutilatoStudio,
      stageAlt: 'Close-up de flor Frutilato cultivada en Gekko Club Social',
      realImg: florFrutilatoReal,
      realAlt: 'Fotografía macro real en sala de flor Frutilato con tricomas visibles',
      thumbImg: florFrutilatoReal,
      composition: {
        cannabinoids: 'THC 21.4% · CBD equilibrado',
        orientation: 'Día y tarde · Claridad suave',
      },
      terpenes: [
        { name: 'Limoneno', level: 88, note: 'Frescura cítrica' },
        { name: 'Cariofileno', level: 74, note: 'Especiado cálido' },
        { name: 'Mirceno', level: 62, note: 'Frutal amable' },
      ],
      budTraits: [
        { label: 'Cogollo', value: 'Estructura media-compacta, cálices escarchados' },
        { label: 'Curado', value: 'Secado lento controlado y frasco trazado' },
      ],
      traceability: 'Lote trazado y analizado · Uso exclusivo para socios',
      drawerNotes:
        'Cultivada bajo iluminación LED de espectro completo con nutrición mineral propia. Cada cosecha se registra por ciclo, fecha de corte y perfil cromatográfico antes de quedar disponible para socios vinculados.',
    },
    {
      id: 'king-juice',
      category: 'flores',
      name: 'King Juice',
      displayWord: 'KING JUICE',
      format: 'Flor entera curada',
      description:
        'Notas vibrantes de cáscara de naranja y frutos rojos. Pensada para sostener energía despejada durante el día y la tarde.',
      aromaPills: ['Cítrico intenso', 'Frutos rojos', 'Resina tibia'],
      toneBg: '#F3ECE0',
      toneTint: 'rgba(176, 120, 36, 0.06)',
      accentColor: '#96641B',
      stageImg: kingJuiceStudio,
      stageAlt: 'Close-up de flor King Juice con pistilos ámbar de Gekko Club Social',
      realImg: florKingJuiceReal,
      realAlt: 'Fotografía macro real en sala de flor King Juice con pistilos ámbar y resina',
      thumbImg: florKingJuiceReal,
      composition: {
        cannabinoids: 'THC 23.0% · CBD 1.1%',
        orientation: 'Mañana y tarde · Foco activo',
      },
      terpenes: [
        { name: 'Limoneno', level: 92, note: 'Naranja fresca' },
        { name: 'Linalool', level: 68, note: 'Matiz floral' },
        { name: 'Pineno', level: 64, note: 'Herbal despejado' },
      ],
      budTraits: [
        { label: 'Cogollo', value: 'Pistilos ámbar marcados y resina brillante' },
        { label: 'Curado', value: 'Punto óptimo verificado en macro de tricomas' },
      ],
      traceability: 'Lote trazado y analizado · Uso exclusivo para socios',
      drawerNotes:
        'Cosechada tras lectura óptica de tricomas para conservar su fracción terpénica cítrica intacta. Disponible únicamente para socios con vinculación REPROCANN vigente.',
    },
    {
      id: 'cuban-affair',
      category: 'flores',
      name: 'Cuban Affair',
      displayWord: 'CUBAN AFFAIR',
      format: 'Flor entera curada',
      description:
        'Perfil herbal, terroso y especiado de estructura densa. Elegida habitualmente para relajar el cuerpo y descansar a la noche.',
      aromaPills: ['Herbal profundo', 'Tierra húmeda', 'Especiado'],
      toneBg: '#E7ECE7',
      toneTint: 'rgba(26, 56, 43, 0.07)',
      accentColor: '#153024',
      stageImg: cubanAffairStudio,
      stageAlt: 'Close-up de flor Cuban Affair de tono verde profundo cultivada en Gekko',
      realImg: florCubanAffairReal,
      realAlt: 'Fotografía macro real en sala de flor Cuban Affair de estructura densa',
      thumbImg: florCubanAffairReal,
      composition: {
        cannabinoids: 'THC 24.2% · CBD < 0.8%',
        orientation: 'Noche · Descanso corporal',
      },
      terpenes: [
        { name: 'Mirceno', level: 90, note: 'Terroso envolvente' },
        { name: 'Humuleno', level: 76, note: 'Amaderado seco' },
        { name: 'Cariofileno', level: 70, note: 'Especia suave' },
      ],
      budTraits: [
        { label: 'Cogollo', value: 'Compacto, verde oscuro y alta cobertura resinosa' },
        { label: 'Curado', value: 'Maduración lenta para preservar aceites esenciales' },
      ],
      traceability: 'Lote trazado y analizado · Uso exclusivo para socios',
      drawerNotes:
        'Selección de floración cuidada con control de humedad de cámara. Su trazabilidad permite conocer la fecha de cosecha y el perfil de cannabinoides del lote asignado.',
    },
  ],
  aceites: [
    {
      id: 'aceite-cbd-full',
      category: 'aceites',
      name: 'Aceite CBD Full-Spectrum',
      displayWord: 'FULL SPECTRUM',
      format: 'Gotero ámbar 30 ml · Sublingual',
      description:
        'Extracto rico en CBD de espectro completo en vehículo oleoso. Pensado para dosificar gota a gota, sin fumar ni vaporizar.',
      aromaPills: ['Herbal limpio', 'Sin combustión', 'Dosificación precisa'],
      toneBg: '#F3EEE3',
      toneTint: 'rgba(176, 120, 36, 0.07)',
      accentColor: '#96641B',
      stageImg: aceiteFondoBlanco,
      stageAlt: 'Frasco gotero ámbar 30 ml de Aceite CBD Full-Spectrum Gekko',
      wideBottle: true,
      realImg: aceiteWarmReal,
      realAlt: 'Frasco gotero ámbar 30 ml de Aceite CBD Gekko sobre piedra en luz cálida',
      thumbImg: aceiteWarmReal,
      composition: {
        cannabinoids: 'CBD Full-Spectrum · THC < 0.3%',
        orientation: 'Uso diario · Según pauta médica',
      },
      terpenes: [
        { name: 'Beta-cariofileno', level: 82, note: 'Base herbal suave' },
        { name: 'Linalool', level: 68, note: 'Nota calma' },
        { name: 'Bisabolol', level: 60, note: 'Fondo delicado' },
      ],
      budTraits: [
        { label: 'Extracto', value: 'Espectro completo en aceite vehicular estable' },
        { label: 'Envase', value: 'Vidrio ámbar 30 ml con pipeta graduada' },
      ],
      traceability: 'Estandarizado por lote · Acompañamiento médico',
      drawerNotes:
        'Formulación sublingual elaborada con trazabilidad por lote para que puedas ajustar cada toma con precisión junto al profesional médico tratante, evitando la vía inhalatoria.',
    },
    {
      id: 'aceite-balanceado',
      category: 'aceites',
      name: 'Aceite Balanceado 1:1',
      displayWord: 'BALANCE 1:1',
      format: 'Gotero ámbar 30 ml · Sublingual',
      description:
        'Proporción equilibrada de CBD y THC para acompañamiento terapéutico sostenido bajo indicación médica individual.',
      aromaPills: ['Botánico suave', 'Ratio 1:1', 'Gota a gota'],
      toneBg: '#ECE8DE',
      toneTint: 'rgba(26, 56, 43, 0.06)',
      accentColor: '#1A382B',
      stageImg: aceiteEditorial,
      stageAlt: 'Frasco gotero ámbar con pipeta y gota de Aceite Balanceado 1:1 Gekko',
      realImg: aceiteHeroReal,
      realAlt: 'Frasco gotero ámbar 30 ml y pipeta con gota dorada de aceite Gekko',
      thumbImg: aceiteHeroReal,
      composition: {
        cannabinoids: 'Ratio 1:1 · CBD / THC equilibrado',
        orientation: 'Tarde y noche · Pauta médica',
      },
      terpenes: [
        { name: 'Mirceno', level: 80, note: 'Botánico cálido' },
        { name: 'Cariofileno', level: 74, note: 'Soporte corporal' },
        { name: 'Limoneno', level: 58, note: 'Nota ligera' },
      ],
      budTraits: [
        { label: 'Extracto', value: 'Sinergia equilibrada de cannabinoides y terpenos' },
        { label: 'Envase', value: 'Vidrio ámbar 30 ml protegido contra luz UV' },
      ],
      traceability: 'Estandarizado por lote · Exclusivo socios REPROCANN',
      drawerNotes:
        'Preparado en proporción 1:1 para casos donde el equipo médico sugiere combinar el perfil calmante del CBD con el acompañamiento del THC en dosis medidas gota a gota.',
    },
  ],
};

const CULTIVO_PHOTOS = [
  {
    id: 'floracion-led',
    label: 'Floración bajo LED',
    caption: 'Dosel parejo bajo luminarias LED Omnigrow de espectro completo.',
    src: salaFloracionGeneral,
    alt: 'Cultivo indoor en etapa de floración bajo barras LED Omnigrow en Gekko Club Social',
  },
  {
    id: 'espectro-led',
    label: 'Omnigrow y Growtech',
    caption: 'Combinación de equipos LED Omnigrow y Growtech calibrados por etapa.',
    src: salaLedEspectro,
    alt: 'Barras LED Growtech y Omnigrow encendidas sobre el cultivo colectivo de Gekko',
  },
  {
    id: 'riego-pulsos',
    label: 'Riego por pulsos',
    caption: 'Líneas automatizadas con nuestras propias fórmulas de sales minerales.',
    src: salaRiegoPulsos,
    alt: 'Sistema de riego automatizado por pulsos en las mesas de cultivo de Gekko',
  },
  {
    id: 'cogollo-led',
    label: 'Floración avanzada',
    caption: 'Desarrollo uniforme de flores y resina limpia en ambiente controlado.',
    src: sala2BarrasLed,
    alt: 'Cogollo real con tricomas visibles bajo barras LED en el cultivo de Gekko',
  },
  {
    id: 'macro-tricomas',
    label: 'Macro de tricomas',
    caption: 'Inspección óptica de resina para definir el punto exacto de cosecha.',
    src: sala2MacroTricomas,
    alt: 'Fotografía macro real de tricomas maduros en flor cultivada en Gekko',
  },
];

const CULTIVO_PILLARS = [
  {
    num: '01',
    title: 'Iluminación LED Omnigrow y Growtech',
    desc: 'Barras de espectro completo distribuidas de forma homogénea para lograr flores parejas y estables en todo el cultivo.',
  },
  {
    num: '02',
    title: 'Riego por pulsos y sales propias',
    desc: 'Riego automatizado por pulsos utilizando fórmulas propias de sales minerales calibradas para cada semana del ciclo.',
  },
  {
    num: '03',
    title: 'Control ambiental y trazabilidad',
    desc: 'Clima, humedad y ventilación monitoreados a diario, con lectura macro de tricomas antes de cada cosecha y registro por lote.',
  },
];

const REPROCANN_PATHS = [
  {
    id: 'aprobado',
    tag: 'Camino directo',
    title: 'Ya tengo REPROCANN aprobado',
    summary: 'Contás con credencial vigente y querés vincularla con la asociación.',
    steps: [
      {
        num: '01',
        title: 'Completás tu solicitud breve',
        desc: 'Solo datos de contacto; en esta instancia web no pedimos DNI ni historia clínica.',
      },
      {
        num: '02',
        title: 'Charla de bienvenida',
        desc: 'Te contamos cómo funciona el estatuto, la cuota social solidaria y revisamos tu código de vinculación.',
      },
      {
        num: '03',
        title: 'Vinculación y alta como socio',
        desc: 'Validamos tu permiso en REPROCANN y activamos tu acompañamiento dentro del club.',
      },
    ],
  },
  {
    id: 'en_curso',
    tag: 'En seguimiento',
    title: 'Lo tengo en trámite',
    summary: 'Ya hiciste la consulta médica y estás esperando la aprobación en el sistema.',
    steps: [
      {
        num: '01',
        title: 'Dejás tu solicitud anticipada',
        desc: 'No hace falta esperar a que salga el PDF aprobado para conocernos y sacarte dudas.',
      },
      {
        num: '02',
        title: 'Entrevista informativa previa',
        desc: 'Coordinamos una charla breve para explicarte las normas de convivencia y cómo funciona el cultivo colectivo.',
      },
      {
        num: '03',
        title: 'Vinculación apenas se aprueba',
        desc: 'Apenas recibís tu credencial vigente, completamos la vinculación sin demoras.',
      },
    ],
  },
  {
    id: 'sin_tramite',
    tag: 'Desde cero',
    title: 'Todavía no inicié',
    summary: 'Querés entender cómo funciona la Ley 27.350 y arrancar bien asesorado.',
    steps: [
      {
        num: '01',
        title: 'Orientación clara y sin vueltas',
        desc: 'Te explicamos los pasos vigentes del registro REPROCANN y qué documentación se requiere.',
      },
      {
        num: '02',
        title: 'Consulta médica habilitada',
        desc: 'Te acercamos contacto con profesionales de la salud habilitados para evaluar tu caso clínico.',
      },
      {
        num: '03',
        title: 'Seguimiento hasta la vinculación',
        desc: 'Una vez iniciado o aprobado el permiso, te acompañamos para sumarte a la asociación.',
      },
    ],
  },
];

const V6_FAQS = [
  {
    q: '¿Gekko es una tienda o funciona como comercio?',
    a: 'No. Somos una Asociación Civil sin fines de lucro en Buenos Aires bajo Ley 27.350 y REPROCANN. No vendemos al público: el cultivo colectivo es exclusivo para socios vinculados.',
  },
  {
    q: '¿Qué datos piden para iniciar la admisión?',
    a: 'Solo tu nombre, correo, WhatsApp y el estado de tu REPROCANN para coordinar una charla. Protegemos tu privacidad bajo Ley 25.326 y no pedimos DNI ni historia clínica online.',
  },
  {
    q: '¿Cómo sé qué flor o aceite se adapta a mi caso?',
    a: 'Trabajamos con acompañamiento médico. La orientación terapéutica y la pauta de uso siempre las define el profesional de la salud tratante.',
  },
];

function V6FullscreenViewer({ viewer, onClose, onChangeIndex, isDarkSurface = false }) {
  const dialogRef = useRef(null);
  const [isZoomed, setIsZoomed] = useState(false);
  const [origin, setOrigin] = useState({ x: 50, y: 50 });

  const isOpen = Boolean(viewer && viewer.items.length > 0);
  const current = isOpen ? viewer.items[viewer.index] || viewer.items[0] : null;
  const hasMultiple = isOpen && viewer.items.length > 1;

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (isOpen) {
      if (!dialog.open) dialog.showModal();
    } else if (dialog.open) {
      dialog.close();
    }
  }, [isOpen]);

  const handleClose = useCallback(() => {
    setIsZoomed(false);
    setOrigin({ x: 50, y: 50 });
    onClose();
  }, [onClose]);

  const handleSelect = useCallback(
    (nextIdx) => {
      setIsZoomed(false);
      setOrigin({ x: 50, y: 50 });
      onChangeIndex(nextIdx);
    },
    [onChangeIndex]
  );

  useEffect(() => {
    if (!isOpen) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'ArrowLeft' && hasMultiple) {
        e.preventDefault();
        handleSelect((viewer.index - 1 + viewer.items.length) % viewer.items.length);
      } else if (e.key === 'ArrowRight' && hasMultiple) {
        e.preventDefault();
        handleSelect((viewer.index + 1) % viewer.items.length);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, hasMultiple, viewer, handleSelect]);

  const handlePointerMove = (e) => {
    if (!isZoomed) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = Math.max(0, Math.min(100, ((e.clientX - rect.left) / rect.width) * 100));
    const y = Math.max(0, Math.min(100, ((e.clientY - rect.top) / rect.height) * 100));
    setOrigin({ x, y });
  };

  return (
    <dialog
      ref={dialogRef}
      className={`v6-lightbox ${isDarkSurface ? 'is-dark' : 'is-warm'}`}
      aria-label={current ? `Vista detalle: ${current.title}` : 'Visor de imagen'}
      onClose={handleClose}
      onClick={(e) => {
        if (e.target === dialogRef.current) handleClose();
      }}
    >
      {current && (
        <div className="v6-lightbox-shell">
          <div className="v6-lightbox-topbar">
            <div className="v6-lightbox-meta">
              <span className="v6-lightbox-count">
                {String(viewer.index + 1).padStart(2, '0')} /{' '}
                {String(viewer.items.length).padStart(2, '0')}
              </span>
              <strong>{current.title}</strong>
              {current.subtitle && <span className="v6-lightbox-sub">{current.subtitle}</span>}
            </div>

            <div className="v6-lightbox-controls">
              <button
                type="button"
                className={`v6-lightbox-btn ${isZoomed ? 'is-active' : ''}`}
                onClick={() => setIsZoomed((prev) => !prev)}
                aria-pressed={isZoomed}
              >
                {isZoomed ? 'Alejar 1×' : 'Zoom 2×'}
              </button>
              <button
                type="button"
                className="v6-lightbox-btn is-close"
                onClick={handleClose}
                aria-label="Cerrar vista en pantalla completa"
              >
                Cerrar ×
              </button>
            </div>
          </div>

          <div className="v6-lightbox-stage-wrap">
            {hasMultiple && (
              <button
                type="button"
                className="v6-lightbox-arrow is-prev"
                aria-label="Foto anterior"
                onClick={() =>
                  handleSelect((viewer.index - 1 + viewer.items.length) % viewer.items.length)
                }
              >
                ←
              </button>
            )}

            <div
              className={`v6-lightbox-canvas ${isZoomed ? 'is-zoomed' : ''} ${
                current.lightSurface ? 'is-light-plate' : ''
              }`}
              onClick={() => setIsZoomed((prev) => !prev)}
              onPointerMove={handlePointerMove}
              role="button"
              tabIndex={0}
              aria-label={isZoomed ? 'Alejar imagen' : 'Acercar imagen 2x para inspeccionar detalle'}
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
                className="v6-lightbox-img"
                style={
                  isZoomed
                    ? { transform: 'scale(2)', transformOrigin: `${origin.x}% ${origin.y}%` }
                    : undefined
                }
              />
            </div>

            {hasMultiple && (
              <button
                type="button"
                className="v6-lightbox-arrow is-next"
                aria-label="Foto siguiente"
                onClick={() => handleSelect((viewer.index + 1) % viewer.items.length)}
              >
                →
              </button>
            )}
          </div>

          <div className="v6-lightbox-bottom">
            <p className="v6-lightbox-caption">{current.caption}</p>
            {hasMultiple && (
              <div className="v6-lightbox-thumbs" role="tablist" aria-label="Elegir toma">
                {viewer.items.map((item, idx) => (
                  <button
                    key={`${item.title}-${idx}`}
                    type="button"
                    role="tab"
                    aria-selected={idx === viewer.index}
                    className={`v6-lightbox-thumb ${idx === viewer.index ? 'is-active' : ''}`}
                    onClick={() => handleSelect(idx)}
                  >
                    <img src={item.src} alt="" />
                    <span>{item.shortLabel || `Vista ${idx + 1}`}</span>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </dialog>
  );
}

function V6SideDrawer({ drawer, onClose, selectedReproId }) {
  const closeBtnRef = useRef(null);
  const isOpen = Boolean(drawer);

  useEffect(() => {
    if (!isOpen) return undefined;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const focusTimer = window.setTimeout(() => {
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
      window.clearTimeout(focusTimer);
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="v6-drawer-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label={drawer.title}
      onClick={onClose}
    >
      <aside className="v6-drawer-panel" onClick={(e) => e.stopPropagation()}>
        <div className="v6-drawer-handle" aria-hidden="true" />

        <div className="v6-drawer-head">
          <div>
            <span className="v6-drawer-kicker">{drawer.kicker}</span>
            <h3 className="v6-drawer-title">{drawer.title}</h3>
          </div>
          <button
            ref={closeBtnRef}
            type="button"
            className="v6-drawer-close"
            onClick={onClose}
            aria-label="Cerrar panel lateral"
          >
            Cerrar ×
          </button>
        </div>

        <div className="v6-drawer-body">
          {drawer.type === 'item' && drawer.item && (
            <>
              <div className="v6-drawer-callout">
                <span>Origen y control de lote</span>
                <strong>{drawer.item.traceability}</strong>
                <p>{drawer.item.drawerNotes}</p>
              </div>

              <div className="v6-drawer-block">
                <h4>Cómo accedés dentro del club</h4>
                <ol className="v6-drawer-steps">
                  <li>
                    <strong>Vinculación REPROCANN vigente:</strong> la asociación acompaña
                    exclusivamente a socios registrados bajo Ley Nacional 27.350.
                  </li>
                  <li>
                    <strong>Orientación profesional:</strong> el perfil de uso y la pauta se definen
                    con acompañamiento médico individual.
                  </li>
                  <li>
                    <strong>Sin fines de lucro:</strong> el cultivo colectivo se sostiene mediante
                    cuota social solidaria, sin venta al público.
                  </li>
                </ol>
              </div>
            </>
          )}

          {drawer.type === 'cultivo' && (
            <>
              <div className="v6-drawer-callout">
                <span>Estándar técnico unificado</span>
                <strong>LED Omnigrow &amp; Growtech · Fórmulas propias de sales</strong>
                <p>
                  Cada ciclo se planifica desde la selección de madres hasta el curado en cámara,
                  registrando riego por pulsos, parámetros ambientales y punto de cosecha.
                </p>
              </div>

              <div className="v6-drawer-block">
                <h4>Recorrido completo del lote</h4>
                <ol className="v6-drawer-steps">
                  <li>
                    <strong>01 · Propagación y estructura:</strong> crecimiento sano y parejo antes
                    de pasar a floración.
                  </li>
                  <li>
                    <strong>02 · Floración controlada:</strong> iluminación LED Omnigrow y Growtech
                    junto a riego automatizado por pulsos con sales minerales propias.
                  </li>
                  <li>
                    <strong>03 · Cosecha en punto macro:</strong> inspección directa de tricomas para
                    definir el corte óptimo.
                  </li>
                  <li>
                    <strong>04 · Secado, curado y registro:</strong> conservación cuidada para
                    preservar terpenos y entrega trazada exclusiva para socios.
                  </li>
                </ol>
              </div>
            </>
          )}

          {drawer.type === 'reprocann' && (
            <>
              <div className="v6-drawer-callout">
                <span>Marco legal · Buenos Aires</span>
                <strong>Asociación Civil sin fines de lucro · Ley 27.350</strong>
                <p>
                  En la solicitud web solo pedimos tus datos de contacto y el estado de tu trámite.
                  Tus datos se resguardan bajo Ley 25.326.
                </p>
              </div>

              <div className="v6-drawer-block">
                <h4>Preguntas frecuentes</h4>
                <div className="v6-drawer-faqs">
                  {V6_FAQS.map((faq) => (
                    <details key={faq.q} className="v6-drawer-faq" open={faq === V6_FAQS[0]}>
                      <summary>{faq.q}</summary>
                      <p>{faq.a}</p>
                    </details>
                  ))}
                </div>
              </div>

              <div className="v6-drawer-channels">
                <span>Canales institucionales</span>
                <div className="v6-drawer-channel-row">
                  <a href={WHATSAPP_URL} target="_blank" rel="noopener noreferrer">
                    <WhatsAppGummyIcon size={16} />
                    WhatsApp ↗
                  </a>
                  <a href={INSTAGRAM_URL} target="_blank" rel="noopener noreferrer">
                    <InstagramGummyIcon size={16} />
                    {INSTAGRAM_HANDLE} ↗
                  </a>
                </div>
              </div>
            </>
          )}
        </div>

        <div className="v6-drawer-foot">
          <button type="button" className="v6-btn-ghost" onClick={onClose}>
            Seguir recorriendo
          </button>
          <Link
            to={`/v6/asociarse?estado=${selectedReproId}`}
            className="v6-btn-primary"
            onClick={onClose}
          >
            Solicitar admisión →
          </Link>
        </div>
      </aside>
    </div>
  );
}

export default function LandingV6() {
  const [activeView, setActiveView] = useState(() => {
    if (typeof window === 'undefined') return 'catalogo';
    const hash = window.location.hash.replace('#', '');
    return VIEWS.some((v) => v.id === hash) ? hash : 'catalogo';
  });

  const [category, setCategory] = useState('flores');
  const [itemIndex, setItemIndex] = useState(0);
  const [cultivoPhotoIdx, setCultivoPhotoIdx] = useState(0);
  const [selectedReproId, setSelectedReproId] = useState('aprobado');
  const [viewer, setViewer] = useState(null);
  const [drawer, setDrawer] = useState(null);

  const dragStartXRef = useRef(null);

  const items = CATALOG_DATA[category];
  const activeItem = items[itemIndex] || items[0];
  const activeCultivoPhoto = CULTIVO_PHOTOS[cultivoPhotoIdx] || CULTIVO_PHOTOS[0];
  const activeRepro = useMemo(
    () => REPROCANN_PATHS.find((p) => p.id === selectedReproId) || REPROCANN_PATHS[0],
    [selectedReproId]
  );

  useEffect(() => {
    document.title = 'Gekko Club Social · Vitrina Botánica & REPROCANN en Buenos Aires';
    document.documentElement.classList.add('v6-viewport-lock');
    return () => {
      document.documentElement.classList.remove('v6-viewport-lock');
      document.documentElement.classList.remove('v6-dark-surface');
    };
  }, []);

  useEffect(() => {
    if (activeView === 'cultivo') {
      document.documentElement.classList.add('v6-dark-surface');
    } else {
      document.documentElement.classList.remove('v6-dark-surface');
    }
  }, [activeView]);

  const handleViewChange = useCallback((viewId) => {
    setActiveView(viewId);
    if (typeof window !== 'undefined') {
      window.history.replaceState(null, '', `#${viewId}`);
      window.scrollTo({ top: 0, behavior: 'instant' });
    }
  }, []);

  const handleCategoryChange = (nextCategory) => {
    setCategory(nextCategory);
    setItemIndex(0);
  };

  const stepCatalog = useCallback(
    (delta) => {
      setItemIndex((prev) => (prev + delta + items.length) % items.length);
    },
    [items.length]
  );

  useEffect(() => {
    if (activeView !== 'catalogo' || viewer || drawer) return undefined;
    const onKeyDown = (e) => {
      if (e.target && ['INPUT', 'TEXTAREA', 'SELECT'].includes(e.target.tagName)) return;
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        stepCatalog(-1);
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        stepCatalog(1);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeView, viewer, drawer, stepCatalog]);

  const handlePointerDownStage = (e) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    dragStartXRef.current = e.clientX;
  };

  const handlePointerUpStage = (e) => {
    if (dragStartXRef.current === null) return;
    const dx = e.clientX - dragStartXRef.current;
    dragStartXRef.current = null;
    if (Math.abs(dx) > 48) {
      stepCatalog(dx < 0 ? 1 : -1);
    }
  };

  const openCatalogFullscreen = () => {
    const isFlower = activeItem.category === 'flores';
    setViewer({
      index: 0,
      items: [
        {
          src: activeItem.realImg,
          alt: activeItem.realAlt,
          title: activeItem.name,
          subtitle: isFlower ? 'Fotografía macro real en sala' : 'Presentación real 30 ml',
          caption: isFlower
            ? `${activeItem.name} en etapa de floración real: observá la densidad de tricomas y textura del cogollo.`
            : `${activeItem.name} en frasco gotero de vidrio ámbar de 30 ml para dosificación sublingual.`,
          shortLabel: isFlower ? 'Macro en sala' : 'Frasco real',
          lightSurface: false,
        },
        {
          src: activeItem.stageImg,
          alt: activeItem.stageAlt,
          title: activeItem.name,
          subtitle: isFlower ? 'Vista limpia de espécimen' : 'Detalle de envase',
          caption: `${activeItem.format} · ${activeItem.composition.cannabinoids}.`,
          shortLabel: isFlower ? 'Espécimen limpio' : 'Detalle limpio',
          lightSurface: true,
        },
      ],
    });
  };

  const openCultivoFullscreen = (startIdx = cultivoPhotoIdx) => {
    setViewer({
      index: startIdx,
      items: CULTIVO_PHOTOS.map((photo) => ({
        src: photo.src,
        alt: photo.alt,
        title: `Nuestro cultivo · ${photo.label}`,
        subtitle: 'Fotografía real · Buenos Aires',
        caption: photo.caption,
        shortLabel: photo.label,
        lightSurface: false,
      })),
    });
  };

  const isDarkView = activeView === 'cultivo';

  return (
    <div
      className={`v6-root ${isDarkView ? 'is-dark-view' : ''}`}
      style={
        activeView === 'catalogo'
          ? {
              '--v6-stage-bg': activeItem.toneBg,
              '--v6-stage-tint': activeItem.toneTint,
              '--v6-stage-accent': activeItem.accentColor,
            }
          : undefined
      }
    >
      {/* Navbar minimalista fijo */}
      <header className="v6-header">
        <div className="v6-header-inner">
          <button
            type="button"
            className="v6-brand"
            onClick={() => handleViewChange('catalogo')}
            aria-label="Gekko Club Social — Ir al catálogo"
          >
            <span className="v6-brand-badge">
              <GekkoMark size={19} color="#D4A359" />
            </span>
            <span className="v6-brand-copy">
              <strong>Gekko</strong>
              <span>Club Social · Buenos Aires</span>
            </span>
          </button>

          <nav className="v6-nav-segmented" aria-label="Secciones principales">
            {VIEWS.map((view) => {
              const isCurrent = activeView === view.id;
              return (
                <button
                  key={view.id}
                  type="button"
                  className={`v6-nav-tab ${isCurrent ? 'is-active' : ''}`}
                  aria-current={isCurrent ? 'page' : undefined}
                  onClick={() => handleViewChange(view.id)}
                >
                  {view.label}
                </button>
              );
            })}
          </nav>

          <div className="v6-header-actions">
            <SolicitudeCartButton variant={isDarkView ? 'dark' : 'warm'} />
            <Link to={`/v6/asociarse?estado=${selectedReproId}`} className="v6-header-cta">
              Asociarme
            </Link>
          </div>
        </div>

        {/* Barra compacta de vistas en mobile (1 toque, sin menú desplegable) */}
        <nav className="v6-mobile-switcher" aria-label="Cambiar vista">
          {VIEWS.map((view) => {
            const isCurrent = activeView === view.id;
            return (
              <button
                key={view.id}
                type="button"
                className={`v6-mobile-tab ${isCurrent ? 'is-active' : ''}`}
                aria-current={isCurrent ? 'page' : undefined}
                onClick={() => handleViewChange(view.id)}
              >
                {view.label}
              </button>
            );
          })}
        </nav>
      </header>

      <main className="v6-main">
        {/* ============================================================
            VISTA 1 · EXPLORADOR VITRINA FLORES / ACEITES
           ============================================================ */}
        {activeView === 'catalogo' && (
          <section
            className="v6-stage-view"
            aria-label="Explorador interactivo de Flores y Aceites"
            onPointerDown={handlePointerDownStage}
            onPointerUp={handlePointerUpStage}
          >
            <div className="v6-stage-top">
              <div className="v6-division-switch" role="tablist" aria-label="División del catálogo">
                <button
                  type="button"
                  role="tab"
                  aria-selected={category === 'flores'}
                  className={`v6-division-btn ${category === 'flores' ? 'is-active' : ''}`}
                  onClick={() => handleCategoryChange('flores')}
                >
                  <span>Flores</span>
                  <span className="v6-division-count">03</span>
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={category === 'aceites'}
                  className={`v6-division-btn ${category === 'aceites' ? 'is-active' : ''}`}
                  onClick={() => handleCategoryChange('aceites')}
                >
                  <span>Aceites</span>
                  <span className="v6-division-count">02</span>
                </button>
              </div>

              <p className="v6-stage-legal-pill">
                <span className="v6-status-dot" aria-hidden="true" />
                Asociación Civil sin fines de lucro · Ley 27.350 · REPROCANN
              </p>
            </div>

            <div className="v6-stage-grid" key={activeItem.id}>
              {/* Columna Izquierda: Índice + Nombre + Descripción humana + Pills */}
              <div className="v6-col-left">
                <div className="v6-index-line">
                  <span className="v6-index-num">
                    {String(itemIndex + 1).padStart(2, '0')} /{' '}
                    {String(items.length).padStart(2, '0')}
                  </span>
                  <span className="v6-index-sep" aria-hidden="true" />
                  <span className="v6-index-format">{activeItem.format}</span>
                </div>

                <h1 className="v6-item-name">{activeItem.name}</h1>
                <p className="v6-item-desc">{activeItem.description}</p>

                <div className="v6-aroma-pills" aria-label="Notas aromáticas principales">
                  {activeItem.aromaPills.map((note) => (
                    <span key={note} className="v6-aroma-pill">
                      {note}
                    </span>
                  ))}
                </div>

                <div className="v6-left-actions">
                  <div className="v6-actions-primary">
                    <SolicitudeQuickButton
                      variant="warm"
                      item={{ ...activeItem, category }}
                    />
                    <a
                      href={buildWhatsAppSolicitudeUrl({
                        items: [
                          {
                            name: activeItem.name,
                            unit: category === 'aceites' ? 'frasco' : 'g',
                            quantity: category === 'aceites' ? 1 : 5,
                          },
                        ],
                      })}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="v6-wa-pill"
                    >
                      <WhatsAppGummyIcon size={15} />
                      <span>WhatsApp</span>
                    </a>
                  </div>
                  <button
                    type="button"
                    className="v6-drawer-trigger"
                    onClick={() =>
                      setDrawer({
                        type: 'item',
                        kicker: `${activeItem.format} · Trazabilidad`,
                        title: activeItem.name,
                        item: activeItem,
                      })
                    }
                  >
                    Ver trazabilidad y REPROCANN →
                  </button>
                </div>
              </div>

              {/* Centro: Tipografía gigante detrás + Foto macro protagonista clicable */}
              <div className="v6-col-center">
                <span className="v6-backdrop-word" aria-hidden="true">
                  {activeItem.displayWord}
                </span>

                <button
                  type="button"
                  className={`v6-hero-figure ${
                    activeItem.category === 'aceites' ? 'is-oil' : 'is-flower'
                  }`}
                  onClick={openCatalogFullscreen}
                  aria-label={`Abrir ${activeItem.name} en pantalla completa`}
                >
                  <img
                    src={activeItem.stageImg}
                    alt={activeItem.stageAlt}
                    className={`v6-hero-img ${activeItem.wideBottle ? 'is-wide-bottle' : ''}`}
                    fetchPriority="high"
                  />
                  <span className="v6-fullscreen-hint">
                    <span>Ampliar vista detalle ↗</span>
                  </span>
                </button>
              </div>

              {/* Columna Derecha: Ficha de Composición y Cogollo / Extracto */}
              <aside
                className="v6-spec-card"
                aria-label={`Ficha técnica de ${activeItem.name}`}
              >
                <div className="v6-spec-head">
                  <span className="v6-spec-title">
                    {activeItem.category === 'flores'
                      ? 'Composición y cogollo'
                      : 'Composición y extracto'}
                  </span>
                  <span className="v6-spec-badge">Lote trazado</span>
                </div>

                <div className="v6-spec-composition">
                  <div>
                    <span className="v6-spec-label">Perfil de cannabinoides</span>
                    <strong>{activeItem.composition.cannabinoids}</strong>
                  </div>
                  <div>
                    <span className="v6-spec-label">Orientación de uso</span>
                    <strong>{activeItem.composition.orientation}</strong>
                  </div>
                </div>

                <div className="v6-spec-section">
                  <span className="v6-spec-label">Terpenos dominantes</span>
                  <ul className="v6-terpene-list">
                    {activeItem.terpenes.map((terp) => (
                      <li key={terp.name} className="v6-terpene-row">
                        <div className="v6-terpene-meta">
                          <strong>{terp.name}</strong>
                          <span>{terp.note}</span>
                        </div>
                        <div className="v6-terpene-bar" aria-hidden="true">
                          <span style={{ width: `${terp.level}%` }} />
                        </div>
                      </li>
                    ))}
                  </ul>
                </div>

                <dl className="v6-bud-traits">
                  {activeItem.budTraits.map((trait) => (
                    <div key={trait.label}>
                      <dt>{trait.label}</dt>
                      <dd>{trait.value}</dd>
                    </div>
                  ))}
                </dl>

                <p className="v6-spec-foot">{activeItem.traceability}</p>
              </aside>
            </div>

            {/* Dock Inferior: Carousel circular táctil */}
            <div className="v6-dock-bar">
              <div className="v6-dock-inner">
                <button
                  type="button"
                  className="v6-dock-arrow"
                  onClick={() => stepCatalog(-1)}
                  aria-label="Variedad anterior"
                >
                  ←
                </button>

                <div
                  className="v6-dock-thumbs"
                  role="tablist"
                  aria-label={`Seleccionar dentro de ${category}`}
                >
                  {items.map((item, idx) => {
                    const isActive = idx === itemIndex;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        role="tab"
                        aria-selected={isActive}
                        aria-label={item.name}
                        className={`v6-dock-item ${isActive ? 'is-active' : ''}`}
                        onClick={() => setItemIndex(idx)}
                      >
                        <span className="v6-dock-circle">
                          <img src={item.thumbImg} alt="" loading="lazy" />
                        </span>
                        <span className="v6-dock-label">{item.name}</span>
                      </button>
                    );
                  })}
                </div>

                <button
                  type="button"
                  className="v6-dock-arrow"
                  onClick={() => stepCatalog(1)}
                  aria-label="Variedad siguiente"
                >
                  →
                </button>
              </div>
            </div>
          </section>
        )}

        {/* ============================================================
            VISTA 2 · NUESTRO CULTIVO (UNIFICADO, FOTOS REALES, CERO VIDEO)
           ============================================================ */}
        {activeView === 'cultivo' && (
          <section className="v6-cultivo-view" aria-labelledby="v6-cultivo-heading">
            <div className="v6-cultivo-grid">
              <div className="v6-cultivo-media">
                <button
                  type="button"
                  className="v6-cultivo-stage"
                  onClick={() => openCultivoFullscreen(cultivoPhotoIdx)}
                  aria-label={`Ampliar foto en pantalla completa: ${activeCultivoPhoto.label}`}
                >
                  <img
                    key={activeCultivoPhoto.id}
                    src={activeCultivoPhoto.src}
                    alt={activeCultivoPhoto.alt}
                    className="v6-cultivo-img"
                  />
                  <div className="v6-cultivo-overlay">
                    <div>
                      <span className="v6-cultivo-tag">Fotografía real · Nuestro cultivo</span>
                      <strong>{activeCultivoPhoto.label}</strong>
                      <p>{activeCultivoPhoto.caption}</p>
                    </div>
                    <span className="v6-cultivo-expand">Full-Screen ↗</span>
                  </div>
                </button>

                <div className="v6-cultivo-strip" role="tablist" aria-label="Fotos reales del cultivo">
                  {CULTIVO_PHOTOS.map((photo, idx) => (
                    <button
                      key={photo.id}
                      type="button"
                      role="tab"
                      aria-selected={idx === cultivoPhotoIdx}
                      className={`v6-cultivo-thumb ${idx === cultivoPhotoIdx ? 'is-active' : ''}`}
                      onClick={() => setCultivoPhotoIdx(idx)}
                    >
                      <img src={photo.src} alt="" loading="lazy" />
                      <span>{photo.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="v6-cultivo-info">
                <span className="v6-eyebrow-dark">Nuestro cultivo · Buenos Aires</span>
                <h1 id="v6-cultivo-heading" className="v6-cultivo-title">
                  Cultivo colectivo indoor, parejo y transparente.
                </h1>
                <p className="v6-cultivo-lead">
                  Cuidamos cada ciclo en un entorno limpio y controlado para que cada socio reciba
                  flores consistentes, trazadas y libres de improvisación.
                </p>

                <ol className="v6-cultivo-pillars">
                  {CULTIVO_PILLARS.map((pillar) => (
                    <li key={pillar.num} className="v6-pillar-row">
                      <span className="v6-pillar-num">{pillar.num}</span>
                      <div>
                        <h2>{pillar.title}</h2>
                        <p>{pillar.desc}</p>
                      </div>
                    </li>
                  ))}
                </ol>

                <div className="v6-cultivo-actions">
                  <button
                    type="button"
                    className="v6-btn-amber"
                    onClick={() =>
                      setDrawer({
                        type: 'cultivo',
                        kicker: 'Protocolo técnico · Lote a lote',
                        title: 'Cómo trazamos cada ciclo',
                      })
                    }
                  >
                    Ver protocolo de trazabilidad →
                  </button>
                  <button
                    type="button"
                    className="v6-btn-dark-ghost"
                    onClick={() => handleViewChange('como-asociarme')}
                  >
                    Cómo asociarme
                  </button>
                </div>
              </div>
            </div>
          </section>
        )}

        {/* ============================================================
            VISTA 3 · CÓMO ASOCIARME (CAMINO REPROCANN PASO A PASO)
           ============================================================ */}
        {activeView === 'como-asociarme' && (
          <section className="v6-repro-view" aria-labelledby="v6-repro-heading">
            <div className="v6-repro-shell">
              <div className="v6-repro-head">
                <div>
                  <span className="v6-eyebrow-light">Ingreso paso a paso · Ley 27.350</span>
                  <h1 id="v6-repro-heading" className="v6-repro-title">
                    Elegí tu punto de partida con REPROCANN.
                  </h1>
                </div>
                <p className="v6-repro-lead">
                  Seleccioná tu situación actual para ver exactamente qué sigue y pasar a tu
                  solicitud de admisión adaptada a tu caso.
                </p>
              </div>

              <div
                className="v6-repro-options"
                role="tablist"
                aria-label="Seleccioná tu estado de REPROCANN"
              >
                {REPROCANN_PATHS.map((path) => {
                  const isSelected = path.id === selectedReproId;
                  return (
                    <button
                      key={path.id}
                      type="button"
                      role="tab"
                      aria-selected={isSelected}
                      className={`v6-repro-option ${isSelected ? 'is-active' : ''}`}
                      onClick={() => setSelectedReproId(path.id)}
                    >
                      <span className="v6-repro-tag">{path.tag}</span>
                      <strong>{path.title}</strong>
                      <span>{path.summary}</span>
                    </button>
                  );
                })}
              </div>

              <div className="v6-repro-roadmap" aria-live="polite">
                <div className="v6-repro-roadmap-head">
                  <span>Qué sigue en tu caso</span>
                  <strong>{activeRepro.title}</strong>
                </div>

                <ol className="v6-repro-steps">
                  {activeRepro.steps.map((step) => (
                    <li key={step.num} className="v6-repro-step">
                      <span className="v6-repro-step-num">{step.num}</span>
                      <h2>{step.title}</h2>
                      <p>{step.desc}</p>
                    </li>
                  ))}
                </ol>

                <div className="v6-repro-cta-row">
                  <div className="v6-repro-cta-left">
                    <Link
                      to={`/v6/asociarse?estado=${activeRepro.id}`}
                      className="v6-btn-primary"
                    >
                      Iniciar mi solicitud paso a paso →
                    </Link>
                    <button
                      type="button"
                      className="v6-btn-ghost"
                      onClick={() =>
                        setDrawer({
                          type: 'reprocann',
                          kicker: 'Requisitos y privacidad · Ley 25.326',
                          title: 'Guía rápida REPROCANN',
                        })
                      }
                    >
                      Requisitos y preguntas frecuentes
                    </button>
                  </div>
                  <span className="v6-repro-note">
                    Menos de 2 minutos · Sin DNI ni datos clínicos en esta etapa.
                  </span>
                </div>
              </div>

              <LegalNoticeAccordion variant="warm" />

              <footer className="v6-mini-footer">
                <span>
                  Gekko Club Social · Asociación Civil sin fines de lucro · Ley 27.350 · Prohibida
                  la venta al público.
                </span>
                <div className="v6-mini-footer-links">
                  <a href={WHATSAPP_URL} target="_blank" rel="noopener noreferrer">
                    WhatsApp
                  </a>
                  <a href={INSTAGRAM_URL} target="_blank" rel="noopener noreferrer">
                    {INSTAGRAM_HANDLE}
                  </a>
                  <Link to="/verificar">Verificar QR</Link>
                </div>
              </footer>
            </div>
          </section>
        )}
      </main>

      {/* Lightbox Modal Detalle */}
      <V6FullscreenViewer
        viewer={viewer}
        isDarkSurface={isDarkView}
        onClose={() => setViewer(null)}
        onChangeIndex={(nextIdx) =>
          setViewer((prev) => (prev ? { ...prev, index: nextIdx } : null))
        }
      />

      {/* Side Drawer (Desktop) / Bottom Sheet (Mobile) */}
      <V6SideDrawer
        drawer={drawer}
        onClose={() => setDrawer(null)}
        selectedReproId={selectedReproId}
      />
    </div>
  );
}
