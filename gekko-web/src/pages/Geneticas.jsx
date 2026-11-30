import { useState, useRef, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import './Geneticas.css';
import cogolloLight from '../assets/cogollo_light.webp';
import cogolloDark from '../assets/cogollo_dark.webp';
import foto1 from '../assets/1.webp';
import foto2 from '../assets/2.webp';
import aceite from '../assets/aceite.webp';
import { useActiveTheme } from '../utils/useActiveTheme';
import { FlaskLabIcon, ShieldLegalIcon, TrichomeIcon } from '../components/GekkoIcons';

const STRAINS_DATA = [
  {
    id: 'frutilato',
    lote: 'LOTE #05',
    category: 'flores',
    chemotype: 'hibrida',
    name: 'Frutilato',
    badge: 'Híbrida Cítrica',
    thcLabel: 'THC 21.4%',
    cbdLabel: 'CBD Equil.',
    barPct: 72,
    isCbdFocus: false,
    imgLight: cogolloLight,
    imgDark: cogolloDark,
    width: 1400,
    height: 782,
    altText: 'Flor terapéutica Frutilato cultivada en salas Gekko',
    terpenes: 'Limoneno · Mirceno · Cariofileno',
    desc: 'Destaca por un aroma dulzón intenso a frutas maduras y notas cremosas. Brinda un perfil equilibrado, óptimo para aliviar tensiones diarias sin perder claridad.',
    specs: [
      { label: 'Quimiotipo', val: 'Híbrida Cítrica' },
      { label: 'Potencia THC', val: '21.4%' },
      { label: 'Ratio CBD', val: 'Equilibrado' },
      { label: 'Terpenos', val: 'Limoneno · Mirceno' },
      { label: 'Maduración', val: '8–9 Semanas' },
      { label: 'Formato', val: 'Flor seca trazable' },
    ],
  },
  {
    id: 'king-juice',
    lote: 'LOTE #07',
    category: 'flores',
    chemotype: 'sativa',
    name: 'King Juice',
    badge: 'Sativa Dominante',
    thcLabel: 'THC 23.0%',
    cbdLabel: 'CBD 1.1%',
    barPct: 80,
    isCbdFocus: false,
    imgLight: foto1,
    imgDark: foto1,
    width: 820,
    height: 1458,
    altText: 'Sala de cultivo King Juice Gekko',
    terpenes: 'Terpinoleno · Pineno · Ocimeno',
    desc: 'Perfil cítrico intenso y tropical. Orientada a acompañamiento diurno con claridad mental y energía estable.',
    specs: [
      { label: 'Quimiotipo', val: 'Sativa Dominante' },
      { label: 'Potencia THC', val: '23.0%' },
      { label: 'Ratio CBD', val: '1.1%' },
      { label: 'Terpenos', val: 'Terpinoleno · Pineno' },
      { label: 'Maduración', val: '9–10 Semanas' },
      { label: 'Formato', val: 'Flor seca trazable' },
    ],
  },
  {
    id: 'cuban-affair',
    lote: 'LOTE #04',
    category: 'flores',
    chemotype: 'indica',
    name: 'Cuban Affair',
    badge: 'Índica Dominante',
    thcLabel: 'THC 24.2%',
    cbdLabel: 'CBD < 0.8%',
    barPct: 88,
    isCbdFocus: false,
    imgLight: foto2,
    imgDark: foto2,
    width: 820,
    height: 1458,
    altText: 'Cultivo Cuban Affair Gekko',
    terpenes: 'Cariofileno · Linalool · Humuleno',
    desc: 'Alta densidad de tricomas y notas terrosas especiadas. Indicada para relajación corporal y acompañamiento del descanso nocturno.',
    specs: [
      { label: 'Quimiotipo', val: 'Índica Dominante' },
      { label: 'Potencia THC', val: '24.2%' },
      { label: 'Ratio CBD', val: '< 0.8%' },
      { label: 'Terpenos', val: 'Cariofileno · Linalool' },
      { label: 'Maduración', val: '8 Semanas' },
      { label: 'Formato', val: 'Flor seca trazable' },
    ],
  },
  {
    id: 'aceite-cbd-premium',
    lote: 'LOTE #12',
    category: 'aceites',
    chemotype: 'cbd',
    name: 'Aceite CBD Premium',
    badge: 'Extracto Sublingual',
    thcLabel: 'THC < 0.3%',
    cbdLabel: 'Full Spectrum',
    barPct: 92,
    isCbdFocus: true,
    imgLight: aceite,
    imgDark: aceite,
    width: 966,
    height: 1200,
    altText: 'Gotero de Aceite CBD Premium 30ml Gekko',
    terpenes: 'Linalool · Bisabolol · Beta-Mirceno',
    desc: 'Formulación sublingual en aceite bio-orgánico de rápida absorción, ideal para dosificación diaria precisa y acompañamiento nocturno sin combustión.',
    specs: [
      { label: 'Quimiotipo', val: 'CBD Full Spectrum' },
      { label: 'Potencia THC', val: '< 0.3%' },
      { label: 'Perfil CBD', val: 'Full Spectrum' },
      { label: 'Terpenos', val: 'Linalool · Bisabolol' },
      { label: 'Presentación', val: 'Gotero 30 ml' },
      { label: 'Administración', val: 'Sublingual' },
    ],
  },
];

const FILTERS = [
  { id: 'all', label: 'Todas' },
  { id: 'flores', label: 'Flores' },
  { id: 'indica', label: 'Índica' },
  { id: 'sativa', label: 'Sativa' },
  { id: 'hibrida', label: 'Híbrida' },
  { id: 'aceites', label: 'Aceites CBD' },
];

export default function Geneticas() {
  const isDark = useActiveTheme() === 'dark';
  const [activeFilter, setActiveFilter] = useState('all');
  const [query, setQuery] = useState('');
  const [selectedStrain, setSelectedStrain] = useState(null);
  const dialogRef = useRef(null);

  const filteredStrains = useMemo(() => {
    const q = query.trim().toLowerCase();
    return STRAINS_DATA.filter((item) => {
      const matchesFilter =
        activeFilter === 'all' ||
        item.category === activeFilter ||
        item.chemotype === activeFilter;
      if (!matchesFilter) return false;
      if (!q) return true;
      return (
        item.name.toLowerCase().includes(q) ||
        item.terpenes.toLowerCase().includes(q) ||
        item.badge.toLowerCase().includes(q) ||
        item.lote.toLowerCase().includes(q)
      );
    });
  }, [activeFilter, query]);

  const openStrainModal = (strain) => {
    setSelectedStrain(strain);
  };

  // Open native modal dialog via showModal() when selectedStrain is set
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog || !selectedStrain) return;
    if (!dialog.open) {
      dialog.showModal();
    }
  }, [selectedStrain]);

  // Light-dismiss fallback for browsers without <dialog closedby="any"> (e.g. Safari)
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog || typeof HTMLDialogElement === 'undefined') return undefined;
    if ('closedBy' in HTMLDialogElement.prototype) return undefined;

    const isOutside = (e) => {
      const rect = dialog.getBoundingClientRect();
      return (
        e.clientX < rect.left ||
        e.clientX > rect.right ||
        e.clientY < rect.top ||
        e.clientY > rect.bottom
      );
    };

    let pressedOutside = false;
    const onPointerDown = (e) => {
      pressedOutside = isOutside(e);
    };
    const onPointerUp = (e) => {
      if (pressedOutside && isOutside(e)) {
        dialog.close();
      }
      pressedOutside = false;
    };

    dialog.addEventListener('pointerdown', onPointerDown);
    dialog.addEventListener('pointerup', onPointerUp);
    return () => {
      dialog.removeEventListener('pointerdown', onPointerDown);
      dialog.removeEventListener('pointerup', onPointerUp);
    };
  }, []);

  const handleDialogClose = () => {
    const dialog = dialogRef.current;
    if (dialog) dialog.returnValue = '';
    setSelectedStrain(null);
  };

  return (
    <main className="page-container geneticas-page">
      {/* Header Editorial */}
      <section className="gen-header">
        <div className="gen-kicker-pill">
          <TrichomeIcon size={22} />
          <span>VADEMÉCUM BOTÁNICO • USO INFORMATIVO PARA SOCIOS REPROCANN</span>
        </div>
        <h1 className="page-title">Genéticas &amp; Lotes Analizados</h1>
        <p className="page-subtitle">
          Perfiles de cannabinoides, terpenos y datos testeados por cosecha. Espacio informativo bajo la Ley Nacional 27.350 (no es una tienda abierta al público).
        </p>
      </section>

      {/* Sticky Compact Filter & Search Toolbar */}
      <section className="gen-toolbar" aria-label="Filtros de variedades">
        <div className="gen-filter-pills" role="group" aria-label="Filtrar por quimiotipo">
          {FILTERS.map((f) => (
            <button
              key={f.id}
              type="button"
              className={`gen-filter-pill ${activeFilter === f.id ? 'is-active' : ''}`}
              aria-pressed={activeFilter === f.id}
              onClick={() => setActiveFilter(f.id)}
            >
              {f.label}
              {f.id === 'all' ? ` (${STRAINS_DATA.length})` : ''}
            </button>
          ))}
        </div>

        <div className="gen-toolbar-right">
          <label className="gen-search-box" htmlFor="geneticas-search">
            <span className="sr-only">Buscar variedad o terpeno</span>
            <span aria-hidden="true" className="gen-search-icon">⌕</span>
            <input
              id="geneticas-search"
              name="q"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Buscar variedad o terpeno..."
            />
          </label>
          <span className="gen-count-badge" aria-live="polite">
            {filteredStrains.length} {filteredStrains.length === 1 ? 'LOTE' : 'LOTES'}
          </span>
        </div>
      </section>

      {/* Grid de Variedades */}
      {filteredStrains.length === 0 ? (
        <div className="gen-empty-state">
          <p>No encontramos variedades que coincidan con ese filtro o búsqueda.</p>
          <button
            type="button"
            className="pill-btn pill-secondary"
            onClick={() => {
              setActiveFilter('all');
              setQuery('');
            }}
          >
            Ver todas las variedades
          </button>
        </div>
      ) : (
        <section className="strains-grid-v2" aria-label="Listado de genéticas">
          {filteredStrains.map((strain, idx) => {
            const hasThemeVariant = strain.imgLight !== strain.imgDark;
            const imgSrc = isDark ? strain.imgDark : strain.imgLight;
            const blendClass = hasThemeVariant && !isDark ? ' is-light-cutout' : '';

            return (
              <article className="strain-card-v2" key={strain.id}>
                <div className="strain-media-v2">
                  <span className="strain-badge-v2">{strain.badge}</span>
                  <span className="strain-lote-v2">{strain.lote}</span>
                  <img
                    className={`strain-img-v2${blendClass}`}
                    src={imgSrc}
                    alt={strain.altText}
                    width={strain.width}
                    height={strain.height}
                    fetchPriority={idx === 0 ? 'high' : undefined}
                    loading={idx === 0 ? undefined : 'lazy'}
                    decoding="async"
                  />
                </div>

                <div className="strain-body-v2">
                  <h2 className="strain-name-v2">{strain.name}</h2>
                  <div className="strain-terpenes-v2">{strain.terpenes}</div>

                  <div className="strain-potency-block">
                    <div className="strain-potency-row">
                      <span className="potency-thc">{strain.thcLabel}</span>
                      <span className="potency-cbd">{strain.cbdLabel}</span>
                    </div>
                    <div className="potency-track" aria-hidden="true">
                      <div
                        className={`potency-fill ${strain.isCbdFocus ? 'is-emerald' : ''}`}
                        style={{ width: `${strain.barPct}%` }}
                      />
                    </div>
                  </div>

                  <div className="strain-coa-chip">
                    <FlaskLabIcon size={18} body="#0D8A5E" detail="#F8F9F6" />
                    <span>Lote testeado · Perfil disponible</span>
                  </div>

                  <button
                    type="button"
                    className="strain-detail-btn"
                    onClick={() => openStrainModal(strain)}
                  >
                    VER FICHA Y ANÁLISIS →
                  </button>
                </div>
              </article>
            );
          })}
        </section>
      )}

      {/* Traceability Banner */}
      <section className="lab-traceability-banner">
        <div className="lab-banner-copy">
          <span className="lab-banner-eyebrow">TRANSPARENCIA EN CADA COSECHA</span>
          <p className="lab-banner-text">
            Testeamos nuestros lotes para cumplir con la normativa y compartir con cada socio datos reales de potencia y perfil terpénico.
          </p>
        </div>
        <Link to="/asociarse" className="pill-btn pill-primary lab-banner-cta">
          SOLICITAR ADMISIÓN ↗
        </Link>
      </section>

      {/* Native <dialog> Ficha Técnica & Análisis */}
      <dialog
        ref={dialogRef}
        className="strain-dialog"
        aria-labelledby="strain-dialog-title"
        onClose={handleDialogClose}
        {...{ closedby: 'any' }}
      >
        {selectedStrain && (
          <div className="strain-dialog-inner">
            <form method="dialog" className="strain-dialog-close-form">
              <button
                type="submit"
                className="strain-dialog-close"
                aria-label="Cerrar ficha técnica"
                autoFocus
              >
                ×
              </button>
            </form>

            <div className="strain-dialog-grid">
              <div className="strain-dialog-media-col">
                <div className="strain-dialog-photo">
                  <img
                    src={isDark ? selectedStrain.imgDark : selectedStrain.imgLight}
                    alt={selectedStrain.altText}
                    width={selectedStrain.width}
                    height={selectedStrain.height}
                    className={
                      selectedStrain.imgLight !== selectedStrain.imgDark && !isDark
                        ? 'is-light-cutout'
                        : ''
                    }
                  />
                </div>

                <div className="strain-dialog-coa-box">
                  <div className="coa-icon-wrap">
                    <FlaskLabIcon size={24} body="#10B981" detail="#07120D" />
                  </div>
                  <div>
                    <strong>ANÁLISIS DE COSECHA ({selectedStrain.lote})</strong>
                    <p>Perfil de cannabinoides y terpenos verificado para socios vinculados.</p>
                  </div>
                </div>
              </div>

              <div className="strain-dialog-info-col">
                <span className="strain-dialog-pill">
                  ● {selectedStrain.badge} · {selectedStrain.lote}
                </span>
                <h2 id="strain-dialog-title" className="strain-dialog-title">
                  {selectedStrain.name}
                </h2>
                <p className="strain-dialog-desc">{selectedStrain.desc}</p>

                <dl className="strain-dialog-specs">
                  {selectedStrain.specs.map((spec) => (
                    <div key={spec.label} className="dialog-spec-cell">
                      <dt>{spec.label}</dt>
                      <dd>{spec.val}</dd>
                    </div>
                  ))}
                </dl>

                <div className="strain-dialog-legal">
                  <ShieldLegalIcon size={22} body="#D4A359" detail="#1A382B" />
                  <p>
                    Uso exclusivo para socios con REPROCANN activo bajo Ley Nacional 27.350. La disponibilidad actual de lotes se consulta dentro del Portal de Socios.
                  </p>
                </div>

                <div className="strain-dialog-actions">
                  <Link
                    to="/portal/login"
                    className="pill-btn pill-primary"
                    onClick={() => dialogRef.current?.close()}
                  >
                    Ingresar al Portal Socios ↗
                  </Link>
                  <Link
                    to="/asociarse"
                    className="pill-btn pill-secondary"
                    onClick={() => dialogRef.current?.close()}
                  >
                    Solicitar Admisión
                  </Link>
                </div>
              </div>
            </div>
          </div>
        )}
      </dialog>
    </main>
  );
}
