import { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { GEKKO_FAQS } from '../data/faqs';
import {
  INSTAGRAM_HANDLE,
  INSTAGRAM_URL,
  WHATSAPP_URL,
  buildWhatsAppSolicitudeUrl,
} from '../utils/siteConfig';
import { InstagramGummyIcon, WhatsAppGummyIcon } from '../components/GekkoIcons';
import { LegalNoticeModalTrigger } from '../components/LegalNoticeAccordion';
import { SolicitudeCartButton, SolicitudeQuickButton } from '../components/SolicitudeDrawer';
import CatalogoV2Player from '../components/catalogo-v2/CatalogoV2Player';
import ReprocannPlayer25D from '../components/reprocann-25d/ReprocannPlayer25D';
import CultivoPlayer25D from '../components/cultivo-25d/CultivoPlayer25D';
import './LandingV7.css';

import heroDarkroom from '../assets/v4/v4_hero_darkroom.webp';
import landingV2Finale from '../assets/landing_v2_finale.webp';

import frutilatoStudio from '../assets/v7/v7_frutilato_studio.webp';
import kingJuiceStudio from '../assets/v7/v7_king_juice_studio.webp';
import cubanAffairStudio from '../assets/v7/v7_cuban_affair_studio.webp';
import florFrutilatoReal from '../assets/flor_frutilato.webp';
import florKingJuiceReal from '../assets/flor_king_juice.webp';
import florCubanAffairReal from '../assets/flor_cuban_affair.webp';

import aceiteCbdStudio from '../assets/v7/v7_aceite_cbd_studio.webp';
import aceiteBalanceadoStudio from '../assets/v7/v7_aceite_balanceado_studio.webp';
import aceiteWarmReal from '../assets/aceite_v2_warm.webp';
import aceiteHeroReal from '../assets/aceite_v2_hero.webp';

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

const VIEWS = [
  { id: 'inicio', label: 'Inicio' },
  { id: 'catalogo', label: 'Catálogo' },
  { id: 'catalogo-v2', label: 'Catálogo 2.5D' },
  { id: 'cultivo', label: 'Cultivo' },
  { id: 'reprocann', label: 'REPROCANN' },
  { id: 'preguntas', label: 'Preguntas' },
];

const CATALOG_DATA = {
  flores: [
    {
      id: 'frutilato',
      category: 'flores',
      lote: 'LOTE #05',
      name: 'Frutilato',
      displayWord: 'FRUTILATO',
      format: 'Flor entera curada',
      description:
        'Aroma a frutas maduras y cítrico suave. Muy elegida para acompañar la jornada con calma y claridad, sin pesadez.',
      aromaPills: ['Frutal dulce', 'Cítrico suave', 'Fondo cremoso'],
      toneBg: '#EEEAE0',
      toneTint: 'rgba(212, 163, 89, 0.14)',
      accentColor: '#9E6B1E',
      stageImg: frutilatoStudio,
      stageAlt: 'Fotografía de estudio Dark Botanical de flor Frutilato cultivada en Gekko Club Social',
      realImg: florFrutilatoReal,
      realAlt: 'Fotografía macro real en sala de flor Frutilato con tricomas visibles',
      thumbImg: frutilatoStudio,
      composition: {
        cannabinoids: 'THC 21.4% · CBD equilibrado',
        orientation: 'Día y tarde · Claridad suave',
      },
      terpenes: [
        { name: 'Limoneno', note: 'Frescura cítrica', level: 88 },
        { name: 'Cariofileno', note: 'Especiado cálido', level: 74 },
        { name: 'Mirceno', note: 'Frutal amable', level: 62 },
      ],
      budTraits: [
        { label: 'Cogollo', value: 'Estructura media-compacta, cálices escarchados' },
        { label: 'Curado', value: 'Secado lento controlado y frasco trazado' },
      ],
      traceability: 'Lote trazado y analizado · Uso exclusivo para socios',
      drawerNotes:
        'Cultivada en salas indoor propias con LED Omnigrow y Growtech, riego automatizado por pulsos y registro completo de cada cosecha.',
    },
    {
      id: 'king-juice',
      category: 'flores',
      lote: 'LOTE #07',
      name: 'King Juice',
      displayWord: 'KING JUICE',
      format: 'Flor entera curada',
      description:
        'Notas cítricas vivas y tropicales. Pensada para quienes buscan foco, claridad mental y acompañamiento diurno.',
      aromaPills: ['Cítrico vivo', 'Tropical', 'Pino fresco'],
      toneBg: '#F0ECE0',
      toneTint: 'rgba(186, 134, 46, 0.14)',
      accentColor: '#8F6218',
      stageImg: kingJuiceStudio,
      stageAlt: 'Fotografía de estudio Dark Botanical de flor King Juice con pistilos ámbar de Gekko Club Social',
      realImg: florKingJuiceReal,
      realAlt: 'Fotografía macro real en sala de flor King Juice con pistilos ámbar y resina',
      thumbImg: kingJuiceStudio,
      composition: {
        cannabinoids: 'THC 23.0% · CBD 1.1%',
        orientation: 'Mañana y día · Claridad activa',
      },
      terpenes: [
        { name: 'Terpinoleno', note: 'Cítrico brillante', level: 92 },
        { name: 'Pineno', note: 'Herbal fresco', level: 76 },
        { name: 'Limoneno', note: 'Cáscara dulce', level: 68 },
      ],
      budTraits: [
        { label: 'Cogollo', value: 'Pistilos ámbar definidos y resina cristalina' },
        { label: 'Curado', value: 'Preservación aromática en ambiente estable' },
      ],
      traceability: 'Lote trazado y analizado · Uso exclusivo para socios',
      drawerNotes:
        'Seguimiento de ciclo completo desde propagación hasta cosecha en punto macro de tricomas, con disponibilidad exclusiva para socios con REPROCANN.',
    },
    {
      id: 'cuban-affair',
      category: 'flores',
      lote: 'LOTE #04',
      name: 'Cuban Affair',
      displayWord: 'CUBAN AFFAIR',
      format: 'Flor entera curada',
      description:
        'Perfil herbal, terroso y especiado de estructura densa. Elegida habitualmente para relajar el cuerpo y descansar a la noche.',
      aromaPills: ['Herbal profundo', 'Tierra húmeda', 'Especiado'],
      toneBg: '#E7ECE7',
      toneTint: 'rgba(26, 56, 43, 0.12)',
      accentColor: '#1A382B',
      stageImg: cubanAffairStudio,
      stageAlt: 'Fotografía de estudio Dark Botanical de flor Cuban Affair cultivada en Gekko',
      realImg: florCubanAffairReal,
      realAlt: 'Fotografía macro real en sala de flor Cuban Affair de estructura densa',
      thumbImg: cubanAffairStudio,
      composition: {
        cannabinoids: 'THC 24.2% · CBD < 0.8%',
        orientation: 'Noche · Descanso corporal',
      },
      terpenes: [
        { name: 'Mirceno', note: 'Terroso envolvente', level: 90 },
        { name: 'Humuleno', note: 'Amaderado seco', level: 78 },
        { name: 'Cariofileno', note: 'Especia suave', level: 72 },
      ],
      budTraits: [
        { label: 'Cogollo', value: 'Compacto, verde oscuro y alta cobertura resinosa' },
        { label: 'Curado', value: 'Maduración lenta para preservar aceites esenciales' },
      ],
      traceability: 'Lote trazado y analizado · Uso exclusivo para socios',
      drawerNotes:
        'Cosechada bajo monitoreo ambiental continuo y entregada en envase identificado para socios vinculados bajo Ley Nacional 27.350.',
    },
  ],
  aceites: [
    {
      id: 'aceite-cbd-full',
      category: 'aceites',
      lote: 'LOTE #12',
      name: 'Aceite CBD Full-Spectrum',
      displayWord: 'ACEITE CBD',
      format: 'Gotero ámbar 30 ml · Sublingual',
      description:
        'Extracto rico en CBD de espectro completo en vehículo oleoso. Pensado para dosificar gota a gota, sin fumar ni vaporizar.',
      aromaPills: ['Herbal limpio', 'Sin combustión', 'Dosificación precisa'],
      toneBg: '#EFECE2',
      toneTint: 'rgba(212, 163, 89, 0.16)',
      accentColor: '#9E6B1E',
      stageImg: aceiteCbdStudio,
      stageAlt: 'Fotografía de estudio Dark Botanical del frasco gotero ámbar 30 ml de Aceite CBD Full-Spectrum Gekko',
      realImg: aceiteWarmReal,
      realAlt: 'Frasco gotero ámbar 30 ml de Aceite CBD Gekko sobre piedra en luz cálida',
      thumbImg: aceiteCbdStudio,
      composition: {
        cannabinoids: 'CBD Full-Spectrum · THC < 0.3%',
        orientation: 'Uso diario · Calma sin efecto psicoactivo',
      },
      terpenes: [
        { name: 'Linalool', note: 'Floral sereno', level: 82 },
        { name: 'Bisabolol', note: 'Suavidad herbal', level: 74 },
        { name: 'Mirceno', note: 'Base botánica', level: 64 },
      ],
      budTraits: [
        { label: 'Envase', value: 'Vidrio ámbar 30 ml con pipeta dosificadora' },
        { label: 'Vía de uso', value: 'Sublingual bajo pauta médica individual' },
      ],
      traceability: 'Lote analizado en laboratorio · Uso exclusivo para socios',
      drawerNotes:
        'Formulación sublingual en vehículo bio-orgánico con trazabilidad por lote. La pauta en gotas la define siempre el profesional médico tratante.',
    },
    {
      id: 'aceite-balanceado',
      category: 'aceites',
      lote: 'LOTE #14',
      name: 'Aceite Balanceado 1:1',
      displayWord: 'BALANCEADO',
      format: 'Gotero ámbar 30 ml · Sublingual',
      description:
        'Proporción equilibrada de CBD y THC para acompañamiento terapéutico sostenido bajo indicación médica individual.',
      aromaPills: ['Equilibrio 1:1', 'Botánico suave', 'Tarde y noche'],
      toneBg: '#ECECE5',
      toneTint: 'rgba(26, 56, 43, 0.13)',
      accentColor: '#1A382B',
      stageImg: aceiteBalanceadoStudio,
      stageAlt: 'Fotografía de estudio Dark Botanical del frasco gotero ámbar 30 ml de Aceite Balanceado 1:1 Gekko',
      realImg: aceiteHeroReal,
      realAlt: 'Frasco gotero ámbar 30 ml de Aceite Balanceado Gekko con gota dorada',
      thumbImg: aceiteBalanceadoStudio,
      wideBottle: true,
      composition: {
        cannabinoids: 'Ratio 1:1 · CBD / THC equilibrado',
        orientation: 'Tarde y noche · Acompañamiento profundo',
      },
      terpenes: [
        { name: 'Cariofileno', note: 'Cálido especiado', level: 84 },
        { name: 'Linalool', note: 'Descanso suave', level: 78 },
        { name: 'Limoneno', note: 'Nota fresca final', level: 58 },
      ],
      budTraits: [
        { label: 'Envase', value: 'Vidrio ámbar 30 ml con pipeta calibrada' },
        { label: 'Control', value: 'Lote numerado y analizado antes de entrega' },
      ],
      traceability: 'Lote analizado en laboratorio · Uso exclusivo para socios',
      drawerNotes:
        'Preparado en proporción 1:1 para casos donde el equipo médico sugiere combinar el perfil calmante del CBD con el acompañamiento del THC en dosis medidas gota a gota.',
    },
  ],
};

/* Visor Split estilo V3 (Imagen + zoom 2x a la izquierda, ficha + carrito + thumbs a la derecha) */
function V7MediaViewer({ viewer, onClose, onChangeIndex, tone = 'warm' }) {
  const dialogRef = useRef(null);
  const [isZoomed, setIsZoomed] = useState(false);
  const [origin, setOrigin] = useState({ x: 50, y: 50 });

  const isOpen = Boolean(viewer && viewer.items?.length > 0);
  const activeIndex = isOpen ? viewer.index : 0;
  const current = isOpen ? viewer.items[activeIndex] || viewer.items[0] : null;
  const hasMultiple = isOpen && viewer.items.length > 1;

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (isOpen && !dialog.open) {
      dialog.showModal();
    } else if (!isOpen && dialog.open) {
      dialog.close();
    }
  }, [isOpen]);

  const handleClose = useCallback(() => {
    setIsZoomed(false);
    setOrigin({ x: 50, y: 50 });
    onClose();
  }, [onClose]);

  const handleSelectIndex = useCallback(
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
        handleSelectIndex((activeIndex - 1 + viewer.items.length) % viewer.items.length);
      } else if (e.key === 'ArrowRight' && hasMultiple) {
        e.preventDefault();
        handleSelectIndex((activeIndex + 1) % viewer.items.length);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, hasMultiple, activeIndex, viewer, handleSelectIndex]);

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
      className={`v7-viewer-dialog is-${tone}`}
      aria-label={current ? `Vista detallada: ${current.title}` : 'Visor de imagen'}
      closedby="any"
      onClose={handleClose}
      onClick={(e) => {
        if (e.target === dialogRef.current) handleClose();
      }}
    >
      {current && (
        <div className="v7-viewer-sheet">
          <div
            className={`v7-viewer-canvas ${isZoomed ? 'is-zoomed' : ''} ${
              current.lightSurface ? 'is-light-plate' : ''
            }`}
            onClick={() => setIsZoomed((prev) => !prev)}
            onPointerMove={handlePointerMove}
            role="button"
            tabIndex={0}
            aria-label={isZoomed ? 'Alejar imagen' : 'Acercar imagen 2x'}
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
              className="v7-viewer-img"
              style={
                isZoomed
                  ? { transform: 'scale(2)', transformOrigin: `${origin.x}% ${origin.y}%` }
                  : undefined
              }
            />
            <span className="v7-viewer-zoom-hint" aria-hidden="true">
              {isZoomed ? 'Clic para alejar (1×)' : 'Clic para acercar (2×)'}
            </span>
          </div>

          <aside className="v7-viewer-aside">
            <div className="v7-viewer-top">
              <span className="v7-viewer-counter">
                {String(activeIndex + 1).padStart(2, '0')} / {String(viewer.items.length).padStart(2, '0')}
              </span>
              <button
                type="button"
                className="v7-viewer-close"
                onClick={handleClose}
                aria-label="Cerrar visor"
              >
                Cerrar ×
              </button>
            </div>

            <div className="v7-viewer-body">
              <span className="v7-viewer-kicker">{current.tag}</span>
              <h3 className="v7-viewer-title">{current.title}</h3>
              <p className="v7-viewer-desc">{current.caption}</p>

              {current.chips?.length > 0 && (
                <div className="v7-viewer-chips">
                  {current.chips.map((chip) => (
                    <span key={chip} className="v7-viewer-chip">
                      {chip}
                    </span>
                  ))}
                </div>
              )}

              {current.solicitudeItem && (
                <div className="v7-viewer-cart-block">
                  <SolicitudeQuickButton
                    variant={tone === 'dark' ? 'dark' : 'warm'}
                    item={current.solicitudeItem}
                  />
                  <a
                    href={buildWhatsAppSolicitudeUrl({
                      items: [
                        {
                          name: current.solicitudeItem.name,
                          lote: current.solicitudeItem.lote,
                          unit: current.solicitudeItem.category === 'aceites' ? 'frasco' : 'g',
                          quantity: current.solicitudeItem.category === 'aceites' ? 1 : 5,
                        },
                      ],
                    })}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="v7-viewer-wa"
                  >
                    <WhatsAppGummyIcon size={15} />
                    <span>WhatsApp ↗</span>
                  </a>
                </div>
              )}
            </div>

            <div className="v7-viewer-footer">
              {hasMultiple && (
                <div className="v7-viewer-strip" aria-label="Elegir toma">
                  {viewer.items.map((item, idx) => (
                    <button
                      key={`${item.title}-${idx}`}
                      type="button"
                      className={`v7-viewer-thumb ${idx === activeIndex ? 'is-active' : ''}`}
                      onClick={() => handleSelectIndex(idx)}
                      aria-label={`Ver ${item.shortLabel || item.title}`}
                      aria-pressed={idx === activeIndex}
                    >
                      <img src={item.src} alt="" />
                    </button>
                  ))}
                </div>
              )}

              {hasMultiple && (
                <div className="v7-viewer-nav">
                  <button
                    type="button"
                    className="v7-viewer-nav-btn"
                    onClick={() =>
                      handleSelectIndex((activeIndex - 1 + viewer.items.length) % viewer.items.length)
                    }
                  >
                    ← Anterior
                  </button>
                  <button
                    type="button"
                    className="v7-viewer-nav-btn"
                    onClick={() => handleSelectIndex((activeIndex + 1) % viewer.items.length)}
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

/* Side Drawer lateral estilo V6 (Trazabilidad y REPROCANN / Protocolo de ciclo) */
function V7SideDrawer({ drawer, onClose, selectedRouteId }) {
  const closeBtnRef = useRef(null);
  const isOpen = Boolean(drawer);

  useEffect(() => {
    if (!isOpen) return undefined;
    const focusTimer = window.setTimeout(() => closeBtnRef.current?.focus(), 40);
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.clearTimeout(focusTimer);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="v7-drawer-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label={drawer.title}
      onClick={onClose}
    >
      <aside className="v7-drawer-panel" onClick={(e) => e.stopPropagation()}>
        <div className="v7-drawer-head">
          <div>
            <span className="v7-drawer-kicker">{drawer.kicker}</span>
            <h3 className="v7-drawer-title">{drawer.title}</h3>
          </div>
          <button
            ref={closeBtnRef}
            type="button"
            className="v7-drawer-close"
            onClick={onClose}
            aria-label="Cerrar panel lateral"
          >
            Cerrar ×
          </button>
        </div>

        <div className="v7-drawer-body">
          {drawer.type === 'item' && drawer.item && (
            <>
              <div className="v7-drawer-callout">
                <span>Origen y control de lote</span>
                <strong>{drawer.item.traceability}</strong>
                <p>{drawer.item.drawerNotes}</p>
              </div>

              <div className="v7-drawer-block">
                <h4>Cómo accedés dentro del club</h4>
                <ol className="v7-drawer-steps">
                  <li>
                    <strong>Vinculación REPROCANN vigente:</strong> acompañamos exclusivamente a
                    socios registrados bajo Ley Nacional 27.350.
                  </li>
                  <li>
                    <strong>Orientación profesional:</strong> el perfil y la pauta se definen junto
                    al equipo médico tratante.
                  </li>
                  <li>
                    <strong>Sin fines de lucro:</strong> aportes solidarios de cultivo colectivo en
                    CABA, respetando el tope de 40 g o 6 frascos combinados por retiro.
                  </li>
                </ol>
              </div>
            </>
          )}

          {drawer.type === 'cultivo' && (
            <>
              <div className="v7-drawer-callout">
                <span>Estándar técnico unificado</span>
                <strong>LED Omnigrow &amp; Growtech · Fórmulas propias de sales</strong>
                <p>
                  Cada ciclo se planifica desde la selección de madres hasta el curado en cámara,
                  registrando riego por pulsos, parámetros ambientales y punto exacto de cosecha.
                </p>
              </div>

              <div className="v7-drawer-block">
                <h4>Recorrido completo del lote</h4>
                <ol className="v7-drawer-steps">
                  <li>
                    <strong>01 · Propagación y estructura:</strong> crecimiento sano y parejo antes
                    de pasar a floración.
                  </li>
                  <li>
                    <strong>02 · Floración controlada:</strong> LED Omnigrow y Growtech con riego
                    automatizado por pulsos.
                  </li>
                  <li>
                    <strong>03 · Cosecha en punto macro:</strong> inspección directa de tricomas.
                  </li>
                  <li>
                    <strong>04 · Curado y análisis:</strong> conservación estable y entrega trazada
                    para asociados.
                  </li>
                </ol>
              </div>
            </>
          )}
        </div>

        <div className="v7-drawer-foot">
          <button type="button" className="v7-btn-dark-ghost" onClick={onClose}>
            Seguir recorriendo
          </button>
          <Link
            to={`/v7/asociarse?estado=${selectedRouteId}`}
            className="v7-btn-gold"
            onClick={onClose}
          >
            Solicitar admisión →
          </Link>
        </div>
      </aside>
    </div>
  );
}

export default function LandingV7() {
  const [activeView, setActiveView] = useState(() => {
    if (typeof window === 'undefined') return 'inicio';
    const hash = window.location.hash.replace('#', '');
    return VIEWS.some((v) => v.id === hash) ? hash : 'inicio';
  });

  const [category, setCategory] = useState('flores');
  const [itemIndex, setItemIndex] = useState(0);
  const [activeRouteId, setActiveRouteId] = useState('aprobado');
  const [viewer, setViewer] = useState(null);
  const [drawer, setDrawer] = useState(null);

  const dragStartXRef = useRef(null);

  const items = CATALOG_DATA[category];
  const activeItem = items[itemIndex] || items[0];

  useEffect(() => {
    document.title = 'Gekko Club Social · Asociación Civil REPROCANN (CABA)';
  }, []);

  const handleViewChange = useCallback((viewId, { smooth = false } = {}) => {
    setActiveView(viewId);
    if (typeof window !== 'undefined') {
      window.history.replaceState(null, '', `#${viewId}`);
      window.scrollTo({ top: 0, behavior: smooth ? 'smooth' : 'instant' });
    }
  }, []);

  const hasSectionPrimaryCta = [
    'inicio',
    'catalogo',
    'catalogo-v2',
    'cultivo',
    'reprocann',
    'preguntas',
  ].includes(activeView);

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

  const openCatalogViewer = () => {
    const isFlower = activeItem.category === 'flores';
    setViewer({
      tone: 'dark',
      index: 0,
      items: [
        {
          src: activeItem.stageImg,
          alt: activeItem.stageAlt,
          tag: `${activeItem.lote} · ESTUDIO DARK BOTANICAL`,
          title: activeItem.name,
          caption: isFlower
            ? `${activeItem.description} (${activeItem.composition.cannabinoids}).`
            : `${activeItem.description} Frasco gotero ámbar de 30 ml.`,
          chips: [activeItem.composition.cannabinoids, ...activeItem.aromaPills],
          shortLabel: 'Estudio botánico',
          lightSurface: false,
          solicitudeItem: activeItem,
        },
        {
          src: activeItem.realImg,
          alt: activeItem.realAlt,
          tag: `${activeItem.lote} · ${isFlower ? 'MACRO EN SALA' : 'PRESENTACIÓN REAL'}`,
          title: activeItem.name,
          caption: `${activeItem.format} · ${activeItem.composition.orientation}.`,
          chips: activeItem.terpenes.map((t) => `${t.name}: ${t.note}`),
          shortLabel: isFlower ? 'Macro en sala' : 'Foto en sala',
          lightSurface: false,
          solicitudeItem: activeItem,
        },
      ],
    });
  };

  const openStageLightbox = (galleryItems, startIdx = 0) => {
    setViewer({
      tone: 'dark',
      index: startIdx,
      items: galleryItems,
    });
  };

  return (
    <div className="v7-root is-dark-view">
      {/* Cabecera fija con 5 vistas (1 pantalla por vista) + Carrito Solicitud */}
      <header className="v7-header">
        <div className="v7-header-inner">
          <button
            type="button"
            className="v7-brand"
            onClick={() => handleViewChange('inicio')}
            aria-label="Gekko Club Social — Inicio"
          >
            <span className="v7-brand-badge">
              <GekkoMark size={19} color="#D4A359" />
            </span>
            <span className="v7-brand-copy">
              <strong>GEKKO</strong>
              <span>Asociación Civil · CABA</span>
            </span>
          </button>

          <nav className="v7-nav-segmented" aria-label="Secciones principales">
            {VIEWS.map((view) => {
              const isCurrent = activeView === view.id;
              return (
                <button
                  key={view.id}
                  type="button"
                  className={`v7-nav-tab ${isCurrent ? 'is-active' : ''}`}
                  aria-current={isCurrent ? 'page' : undefined}
                  onClick={() => handleViewChange(view.id)}
                >
                  {view.label}
                </button>
              );
            })}
          </nav>

          <div className="v7-header-actions">
            <SolicitudeCartButton variant="dark" />
            <Link
              to={`/v7/asociarse?estado=${activeRouteId}`}
              className={`v7-header-cta ${hasSectionPrimaryCta ? 'is-ghost' : ''}`}
            >
              Asociarme
            </Link>
          </div>
        </div>

        {/* Switcher móvil compacto */}
        <nav className="v7-mobile-switcher" aria-label="Cambiar vista">
          {VIEWS.map((view) => {
            const isCurrent = activeView === view.id;
            return (
              <button
                key={view.id}
                type="button"
                className={`v7-mobile-tab ${isCurrent ? 'is-active' : ''}`}
                aria-current={isCurrent ? 'page' : undefined}
                onClick={() => handleViewChange(view.id)}
              >
                {view.label}
              </button>
            );
          })}
        </nav>
      </header>

      <main className="v7-main">
        {/* ============================================================
            VISTA 1 · INICIO (Hero Híbrido V2 GEKKO + V4 #inicio)
           ============================================================ */}
        {activeView === 'inicio' && (
          <section className="v7-hero-view" aria-labelledby="v7-hero-heading">
            <div className="v7-hero-bg" aria-hidden="true">
              <img src={heroDarkroom} alt="" fetchPriority="high" />
              <div className="v7-hero-scrim" />
            </div>

            <div className="v7-hero-shell">
              <div className="v7-hero-copy">
                <p className="v7-eyebrow">
                  <span className="v7-dot" />
                  LEY 27.350 · REPROCANN · ASOCIACIÓN CIVIL SIN FINES DE LUCRO
                </p>

                <div className="v7-hero-lockup">
                  <GekkoMark size={52} color="#D4A359" />
                  <span className="v7-hero-wordmark">GEKKO</span>
                </div>

                <h1 id="v7-hero-heading" className="v7-hero-title">
                  Cultivo <em>colectivo</em>, trazabilidad real y acompañamiento médico.
                </h1>

                <p className="v7-hero-lead">
                  Asociación Civil en CABA dedicada al acceso seguro y acompañado para socios con
                  REPROCANN. Cultivo indoor propio, flores y aceites trazados lote por lote y
                  seguimiento clínico humano.
                </p>

                <div className="v7-hero-actions">
                  <Link to="/v7/asociarse" className="v7-btn-gold">
                    Solicitar admisión →
                  </Link>
                  <button
                    type="button"
                    className="v7-btn-dark-ghost"
                    onClick={() => handleViewChange('catalogo')}
                  >
                    Explorar catálogo
                  </button>
                  <button
                    type="button"
                    className="v7-btn-dark-ghost"
                    onClick={() => {
                      handleCategoryChange('aceites');
                      handleViewChange('catalogo');
                    }}
                  >
                    Aceites sublinguales
                  </button>
                </div>
              </div>

              <div className="v7-hero-strip" aria-label="Pilares del club">
                <button
                  type="button"
                  className="v7-strip-card"
                  onClick={() => handleViewChange('catalogo')}
                >
                  <span>01 · Catálogo trazado</span>
                  <strong>Flores curadas y aceites 30 ml</strong>
                </button>
                <button
                  type="button"
                  className="v7-strip-card"
                  onClick={() => handleViewChange('cultivo')}
                >
                  <span>02 · Puertas adentro</span>
                  <strong>Cultivo indoor con LED y riego por pulsos</strong>
                </button>
                <button
                  type="button"
                  className="v7-strip-card"
                  onClick={() => handleViewChange('reprocann')}
                >
                  <span>03 · Marco legal</span>
                  <strong>Vinculación REPROCANN y equipo médico</strong>
                </button>
              </div>
            </div>
          </section>
        )}

        {/* ============================================================
            VISTA 2 · CATÁLOGO (Vitrina V6 Warm Botanical + Visor V3 + Aceites V2)
           ============================================================ */}
        {activeView === 'catalogo' && (
          <section
            className="v7-stage-view"
            aria-label="Catálogo de Flores y Aceites"
            onPointerDown={(e) => {
              if (e.pointerType === 'mouse' && e.button !== 0) return;
              dragStartXRef.current = e.clientX;
            }}
            onPointerUp={(e) => {
              if (dragStartXRef.current === null) return;
              const dx = e.clientX - dragStartXRef.current;
              dragStartXRef.current = null;
              if (Math.abs(dx) > 48) stepCatalog(dx < 0 ? 1 : -1);
            }}
          >
            <div className="v7-stage-top">
              <div className="v7-division-switch" role="tablist" aria-label="División del catálogo">
                <button
                  type="button"
                  role="tab"
                  aria-selected={category === 'flores'}
                  className={`v7-division-btn ${category === 'flores' ? 'is-active' : ''}`}
                  onClick={() => handleCategoryChange('flores')}
                >
                  <span>Flores</span>
                  <span className="v7-division-count">03</span>
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={category === 'aceites'}
                  className={`v7-division-btn ${category === 'aceites' ? 'is-active' : ''}`}
                  onClick={() => handleCategoryChange('aceites')}
                >
                  <span>Aceites Sublinguales</span>
                  <span className="v7-division-count">02</span>
                </button>
              </div>

              <p className="v7-stage-legal-pill">
                <span className="v7-status-dot" aria-hidden="true" />
                {category === 'aceites'
                  ? 'Gotero ámbar 30 ml · Dosificación sin combustión · Ley 27.350'
                  : 'Asociación Civil sin fines de lucro · Tope 40 g REPROCANN'}
              </p>
            </div>

            <div className="v7-stage-grid" key={activeItem.id}>
              <div className="v7-col-left">
                <div className="v7-index-line">
                  <span className="v7-index-num">
                    {String(itemIndex + 1).padStart(2, '0')} / {String(items.length).padStart(2, '0')}
                  </span>
                  <span className="v7-index-sep" aria-hidden="true" />
                  <span className="v7-index-format">{activeItem.format}</span>
                </div>

                <h1 className="v7-item-name">{activeItem.name}</h1>
                <p className="v7-item-desc">{activeItem.description}</p>

                <div className="v7-aroma-pills" aria-label="Notas aromáticas">
                  {activeItem.aromaPills.map((note) => (
                    <span key={note} className="v7-aroma-pill">
                      {note}
                    </span>
                  ))}
                </div>

                <div className="v7-left-actions">
                  <div className="v7-actions-primary">
                    <SolicitudeQuickButton variant="dark" item={activeItem} />
                    <a
                      href={buildWhatsAppSolicitudeUrl({
                        items: [
                          {
                            name: activeItem.name,
                            lote: activeItem.lote,
                            unit: category === 'aceites' ? 'frasco' : 'g',
                            quantity: category === 'aceites' ? 1 : 5,
                          },
                        ],
                      })}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="v7-wa-pill"
                    >
                      <WhatsAppGummyIcon size={15} />
                      <span>WhatsApp</span>
                    </a>
                  </div>

                  <button
                    type="button"
                    className="v7-drawer-trigger"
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

              <div className="v7-col-center">
                <span className="v7-backdrop-word" aria-hidden="true">
                  {activeItem.displayWord}
                </span>

                <button
                  type="button"
                  className={`v7-hero-figure ${category === 'aceites' ? 'is-oil' : 'is-flower'}`}
                  onClick={openCatalogViewer}
                  aria-label={`Ampliar detalle de ${activeItem.name}`}
                >
                  <div className="v7-stage-photo-frame">
                    <img
                      src={activeItem.stageImg}
                      alt={activeItem.stageAlt}
                      className="v7-hero-img"
                      fetchPriority="high"
                    />
                  </div>
                  <span className="v7-expand-hint">Ampliar detalle + zoom 2× ↗</span>
                </button>
              </div>

              <aside className="v7-spec-card" aria-label={`Ficha técnica de ${activeItem.name}`}>
                <div className="v7-spec-head">
                  <span className="v7-spec-title">
                    {category === 'flores' ? 'Composición y cogollo' : 'Composición y extracto'}
                  </span>
                  <span className="v7-spec-badge">{activeItem.lote}</span>
                </div>

                <div className="v7-spec-composition">
                  <div>
                    <span className="v7-spec-label">Perfil de cannabinoides</span>
                    <strong>{activeItem.composition.cannabinoids}</strong>
                  </div>
                  <div>
                    <span className="v7-spec-label">Orientación de uso</span>
                    <strong>{activeItem.composition.orientation}</strong>
                  </div>
                </div>

                <div className="v7-spec-section">
                  <span className="v7-spec-label">Terpenos dominantes</span>
                  <ul className="v7-terpene-list">
                    {activeItem.terpenes.map((terp) => (
                      <li key={terp.name} className="v7-terpene-row">
                        <div className="v7-terpene-meta">
                          <strong>{terp.name}</strong>
                          <span>{terp.note}</span>
                        </div>
                        <div className="v7-terpene-bar" aria-hidden="true">
                          <span style={{ width: `${terp.level}%` }} />
                        </div>
                      </li>
                    ))}
                  </ul>
                </div>

                <dl className="v7-bud-traits">
                  {activeItem.budTraits.map((trait) => (
                    <div key={trait.label}>
                      <dt>{trait.label}</dt>
                      <dd>{trait.value}</dd>
                    </div>
                  ))}
                </dl>
              </aside>
            </div>

            <div className="v7-dock-bar">
              <div className="v7-dock-inner">
                <button
                  type="button"
                  className="v7-dock-arrow"
                  onClick={() => stepCatalog(-1)}
                  aria-label="Variedad anterior"
                >
                  ←
                </button>
                <div className="v7-dock-thumbs" role="tablist" aria-label={`Seleccionar ${category}`}>
                  {items.map((item, idx) => (
                    <button
                      key={item.id}
                      type="button"
                      role="tab"
                      aria-selected={idx === itemIndex}
                      className={`v7-dock-item ${idx === itemIndex ? 'is-active' : ''}`}
                      onClick={() => setItemIndex(idx)}
                    >
                      <span className="v7-dock-circle">
                        <img src={item.thumbImg} alt="" loading="lazy" />
                      </span>
                      <span className="v7-dock-label">{item.name}</span>
                    </button>
                  ))}
                </div>
                <button
                  type="button"
                  className="v7-dock-arrow"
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
            VISTA 2B · CATÁLOGO V2 (Experiencia 2.5D Cinematográfica — Flores + Aceites)
           ============================================================ */}
        {activeView === 'catalogo-v2' && (
          <CatalogoV2Player
            solicitudeItemsById={{
              'cuban-affair': CATALOG_DATA.flores[2],
              'king-juice': CATALOG_DATA.flores[1],
              frutilato: CATALOG_DATA.flores[0],
              'aceite-cbd-full': CATALOG_DATA.aceites[0],
              'aceite-balanceado': CATALOG_DATA.aceites[1],
            }}
            onOpenTraceability={(itemId, cat) => {
              const pool = cat === 'aceites' ? CATALOG_DATA.aceites : CATALOG_DATA.flores;
              const target = pool.find((entry) => entry.id === itemId) || pool[0];
              setDrawer({
                type: 'item',
                kicker: `${target.format} · Trazabilidad`,
                title: target.name,
                item: target,
              });
            }}
          />
        )}

        {/* ============================================================
            VISTA 3 · CULTIVO 2.0 (Visor Real 2.5D por Etapas + Ficha Player Fija)
           ============================================================ */}
        {activeView === 'cultivo' && (
          <CultivoPlayer25D
            onOpenTraceabilityDrawer={() =>
              setDrawer({
                type: 'cultivo',
                kicker: 'Protocolo técnico · Lote a lote',
                title: 'Cómo trazamos cada ciclo',
              })
            }
            onGoToReprocann={() => handleViewChange('reprocann', { smooth: true })}
            onOpenLightbox={openStageLightbox}
          />
        )}

        {/* ============================================================
            VISTA 4 · REPROCANN (Mapa Interactivo 2.5D + Ficha Player Fija)
           ============================================================ */}
        {activeView === 'reprocann' && (
          <ReprocannPlayer25D
            activeRouteId={activeRouteId}
            onSelectRoute={setActiveRouteId}
          />
        )}

        {/* ============================================================
            VISTA 5 · PREGUNTAS + CIERRE "TE ACOMPAÑAMOS" (V2)
           ============================================================ */}
        {activeView === 'preguntas' && (
          <section className="v7-faq-view" aria-labelledby="v7-faq-heading">
            <div className="v7-faq-grid">
              <div className="v7-faq-col">
                <span className="v7-eyebrow">
                  <span className="v7-dot" />
                  PREGUNTAS FRECUENTES
                </span>
                <h1 id="v7-faq-heading" className="v7-section-title">
                  Dudas habituales sobre el club
                </h1>
                <div className="v7-faq-list">
                  {GEKKO_FAQS.map((faq, idx) => (
                    <details key={faq.num} name="v7-faq" className="v7-faq-item" open={idx === 0}>
                      <summary className="v7-faq-summary">
                        <span>{faq.question}</span>
                        <span className="v7-faq-plus" aria-hidden="true">+</span>
                      </summary>
                      <div className="v7-faq-body">{faq.content}</div>
                    </details>
                  ))}
                </div>
              </div>

              <aside className="v7-finale-card" aria-labelledby="v7-finale-heading">
                <img src={landingV2Finale} alt="" aria-hidden="true" className="v7-finale-bg" />
                <div className="v7-finale-overlay" aria-hidden="true" />
                <div className="v7-finale-content">
                  <span className="v7-eyebrow">ADMISIÓN Y ACOMPAÑAMIENTO</span>
                  <h2 id="v7-finale-heading">Te acompañamos en cada paso</h2>
                  <p>
                    Tanto si ya tenés tu credencial REPROCANN vigente como si necesitás orientación
                    médica para iniciar el trámite, coordinamos una entrevista breve sin compromiso.
                  </p>
                  <div className="v7-finale-actions">
                    <Link to="/v7/asociarse" className="v7-btn-gold">
                      Solicitar admisión →
                    </Link>
                    <a
                      href={WHATSAPP_URL}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="v7-btn-dark-ghost"
                    >
                      <WhatsAppGummyIcon size={16} />
                      <span>WhatsApp</span>
                    </a>
                  </div>
                </div>
              </aside>
            </div>
          </section>
        )}
      </main>

      {/* Footer institucional de 1 línea con trigger limpio al Aviso Legal */}
      <footer className="v7-footer">
        <div className="v7-footer-inner">
          <div className="v7-footer-row">
            <div className="v7-footer-brand">
              <GekkoMark size={17} color="#D4A359" />
              <span>
                © 2026 Gekko Club Social · Asociación Civil sin fines de lucro · CABA · Ley 27.350
              </span>
            </div>
            <div className="v7-footer-links">
              <LegalNoticeModalTrigger variant="dark" />
              <a href={WHATSAPP_URL} target="_blank" rel="noopener noreferrer">
                <WhatsAppGummyIcon size={15} />
                <span>WhatsApp</span>
              </a>
              <a href={INSTAGRAM_URL} target="_blank" rel="noopener noreferrer">
                <InstagramGummyIcon size={15} />
                <span>{INSTAGRAM_HANDLE}</span>
              </a>
              <Link to="/verificar">Verificar QR</Link>
            </div>
          </div>
        </div>
      </footer>

      <V7MediaViewer
        viewer={viewer}
        tone="dark"
        onClose={() => setViewer(null)}
        onChangeIndex={(nextIdx) =>
          setViewer((prev) => (prev ? { ...prev, index: nextIdx } : null))
        }
      />

      <V7SideDrawer
        drawer={drawer}
        onClose={() => setDrawer(null)}
        selectedRouteId={activeRouteId}
      />
    </div>
  );
}
