import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import PortalShell from '../../components/PortalShell';
import { useAdmin } from '../../data/adminContext';
import { acortarNombrePdf, matchesBatchSlug } from '../../utils/formatters';

const MOBILE_TABS = ['ANALITICA', 'SANITARIO', 'PEDIR'];

export default function PortalInformeLab() {
  const { codigo } = useParams();
  const { lotes, socioActual, agregarAlCarrito, notify } = useAdmin();

  const lote = lotes.find((l) => matchesBatchSlug(l.codigo, codigo));

  if (!lote) {
    return (
      <PortalShell>
        <section className="admin-banner">
          <div className="admin-banner-info">
            <Link to="/portal/dispensario" className="admin-breadcrumb">
              ← Volver al Dispensario
            </Link>
            <h1 className="admin-title">Lote No Encontrado</h1>
            <p className="admin-subtitle">
              No existe un informe cromatográfico registrado para el código #{codigo || 'desconocido'}. Verificá el QR de la etiqueta o consultá el catálogo activo.
            </p>
          </div>
          <div className="admin-banner-actions">
            <Link to="/portal/dispensario" className="admin-btn portal-btn-forest">
              Ver Lotes Disponibles →
            </Link>
          </div>
        </section>
      </PortalShell>
    );
  }

  return (
    <PortalInformeLabInner
      key={lote.codigo}
      lote={lote}
      socioActual={socioActual}
      agregarAlCarrito={agregarAlCarrito}
      notify={notify}
    />
  );
}

function PortalInformeLabInner({ lote, socioActual, agregarAlCarrito, notify }) {

  const [gramos, setGramos] = useState(lote.unidad === 'g' ? 10 : 1);
  const [mobileTab, setMobileTab] = useState('ANALITICA');
  const [analiticaSubtab, setAnaliticaSubtab] = useState('CANNABINOIDES'); // 'CANNABINOIDES' | 'TERPENOS'
  const [isCompactLayout, setIsCompactLayout] = useState(() =>
    typeof window !== 'undefined' ? window.matchMedia('(max-width: 768px)').matches : false,
  );

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 768px)');
    const onChange = (e) => setIsCompactLayout(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  const cupoRestante = Math.max(0, socioActual.planTopeGramos - socioActual.cupoUsadoGramos);

  const terpenosDetalle = [
    { nombre: lote.terpenosTop[0] || 'Terpinoleno 1.24%', efecto: 'Foco diurno y energía', pct: 0.78 },
    { nombre: lote.terpenosTop[1] || 'Limoneno 0.98%', efecto: 'Elevación anímica y calma', pct: 0.62 },
    { nombre: lote.terpenosTop[2] || 'Beta-Mirceno 0.62%', efecto: 'Relajación muscular suave', pct: 0.41 },
  ];

  const handleTabKeyDown = (e, idx) => {
    let nextIdx = null;
    if (e.key === 'ArrowRight') nextIdx = (idx + 1) % MOBILE_TABS.length;
    else if (e.key === 'ArrowLeft')
      nextIdx = (idx - 1 + MOBILE_TABS.length) % MOBILE_TABS.length;
    else if (e.key === 'Home') nextIdx = 0;
    else if (e.key === 'End') nextIdx = MOBILE_TABS.length - 1;

    if (nextIdx !== null) {
      e.preventDefault();
      const key = MOBILE_TABS[nextIdx];
      setMobileTab(key);
      document.getElementById(`lab-tab-${key}`)?.focus();
    }
  };

  const showAnalitica = !isCompactLayout || mobileTab === 'ANALITICA';
  const showCannabinoides = !isCompactLayout || (mobileTab === 'ANALITICA' && analiticaSubtab === 'CANNABINOIDES');
  const showTerpenos = !isCompactLayout || (mobileTab === 'ANALITICA' && analiticaSubtab === 'TERPENOS');
  const showSanitario = !isCompactLayout || mobileTab === 'SANITARIO';
  const showPedir = !isCompactLayout || mobileTab === 'PEDIR';

  return (
    <PortalShell>
      <section className="admin-banner admin-banner-mobile-center">
        <div className="admin-banner-info">
          <Link to="/portal/dispensario" className="admin-breadcrumb">
            {isCompactLayout
              ? '← VOLVER AL DISPENSARIO'
              : '← VOLVER AL DISPENSARIO • TRAZABILIDAD ANALÍTICA DE LOTE'}
          </Link>
          <div className="admin-title-row">
            <h1 className="admin-title">
              {lote.genetica} ({lote.codigo})
            </h1>
            {isCompactLayout && <span className="admin-tag admin-tag-success">✔ APTO MEDICINAL</span>}
          </div>
          <p className="admin-subtitle">
            Ensayo {lote.ensayo} • {lote.sala} • Cosecha {lote.cosecha}
          </p>
        </div>

        <div className="admin-banner-actions">
          {!isCompactLayout && (
            <span className="admin-tag admin-tag-success">APTO USO FITOTERAPÉUTICO</span>
          )}
          <button
            type="button"
            className="admin-btn admin-btn-gold"
            onClick={() => notify(`Descargando ${acortarNombrePdf(lote.informePdf)}...`)}
          >
            Descargar Informe PDF
          </button>
        </div>
      </section>

      {isCompactLayout && (
        <div className="admin-logistica-tablist" role="tablist" aria-label="Secciones del informe de lote">
          {[
            { key: 'ANALITICA', label: 'Analítica' },
            { key: 'SANITARIO', label: 'Sanitario' },
            { key: 'PEDIR', label: 'Pedir Lote' },
          ].map((tab, idx) => {
            const selected = mobileTab === tab.key;
            return (
              <button
                key={tab.key}
                id={`lab-tab-${tab.key}`}
                type="button"
                role="tab"
                className="admin-logistica-tab"
                aria-selected={selected}
                aria-controls={`lab-panel-${tab.key}`}
                tabIndex={selected ? 0 : -1}
                onClick={() => setMobileTab(tab.key)}
                onKeyDown={(e) => handleTabKeyDown(e, idx)}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      )}

      {isCompactLayout && mobileTab === 'ANALITICA' && (
        <div className="admin-ruta-filters" role="group" aria-label="Subsecciones analíticas">
          {[
            { key: 'CANNABINOIDES', label: 'Cannabinoides (HPLC)' },
            { key: 'TERPENOS', label: 'Terpenos (GC-FID)' },
          ].map((sub) => (
            <button
              key={sub.key}
              type="button"
              className="admin-ruta-filter-btn"
              aria-pressed={analiticaSubtab === sub.key}
              onClick={() => setAnaliticaSubtab(sub.key)}
            >
              {sub.label}
            </button>
          ))}
        </div>
      )}

      <div className="admin-grid-split portal-lab-grid">
        {/* Columna Izquierda: Cannabinoides & Terpenos */}
        <div
          id="lab-panel-ANALITICA"
          role={isCompactLayout ? 'tabpanel' : undefined}
          aria-labelledby={isCompactLayout ? 'lab-tab-ANALITICA' : undefined}
          hidden={!showAnalitica}
          className="portal-col-stack"
        >
          <section className="admin-card" aria-labelledby="can-title" hidden={!showCannabinoides}>
            <div className="admin-card-head admin-card-head-mobile-center">
              <div>
                <h2 id="can-title" className="admin-card-title">
                  Cannabinoides (HPLC)
                </h2>
              </div>
              <span className="admin-pill admin-pill-gold">Lab. CONICET / UBA</span>
            </div>

            <div className="admin-subgrid-4 admin-subgrid-4-compact">
              <div className="admin-info-box" style={isCompactLayout ? { textAlign: 'center' } : undefined}>
                <span className="admin-info-lbl">THC Total</span>
                <span className="admin-info-val" style={{ fontSize: '1.25rem', fontFamily: 'var(--font-geom)' }}>
                  {lote.thc}
                </span>
                <span className="admin-info-sub">Activo principal</span>
              </div>
              <div className="admin-info-box" style={isCompactLayout ? { textAlign: 'center' } : undefined}>
                <span className="admin-info-lbl">CBD Total</span>
                <span className="admin-info-val" style={{ fontSize: '1.25rem', fontFamily: 'var(--font-geom)' }}>
                  {lote.cbd}
                </span>
                <span className="admin-info-sub">Modulador</span>
              </div>
              <div className="admin-info-box" style={isCompactLayout ? { textAlign: 'center' } : undefined}>
                <span className="admin-info-lbl">CBG Total</span>
                <span className="admin-info-val" style={{ fontSize: '1.25rem', fontFamily: 'var(--font-geom)' }}>
                  {lote.cbg}
                </span>
                <span className="admin-info-sub">Menor</span>
              </div>
              <div className="admin-info-box" style={isCompactLayout ? { textAlign: 'center' } : undefined}>
                <span className="admin-info-lbl">Terpenos</span>
                <span className="admin-info-val" style={{ fontSize: '1.25rem', fontFamily: 'var(--font-geom)', color: 'var(--accent-ink)' }}>
                  {lote.terpenos}
                </span>
                <span className="admin-info-sub">Efecto séquito</span>
              </div>
            </div>
          </section>

          <section className="admin-card" aria-labelledby="terp-title" hidden={!showTerpenos}>
            <h2 id="terp-title" className="admin-card-title">
              Terpenos (GC-FID)
            </h2>

            {terpenosDetalle.map((tp) => (
              <div key={tp.nombre} className="portal-bar-row">
                <div className="portal-bar-head">
                  <strong>{tp.nombre}</strong>
                  <span className="admin-info-sub">{tp.efecto}</span>
                </div>
                <div className="admin-progress-track">
                  <div className="admin-progress-fill" style={{ '--progress': tp.pct }} />
                </div>
              </div>
            ))}

            <p
              className="admin-info-sub"
              style={{ marginBlockStart: 'auto', textAlign: isCompactLayout ? 'center' : undefined }}
            >
              Temperatura ideal de vaporización sugerida: 175°C a 185°C.
            </p>
          </section>
        </div>

        {/* Columna Derecha: Pureza + Agregar a solicitud */}
        <div className="portal-col-stack" hidden={!showSanitario && !showPedir}>
          <section
            id="lab-panel-SANITARIO"
            role={isCompactLayout ? 'tabpanel' : undefined}
            aria-labelledby={isCompactLayout ? 'lab-tab-SANITARIO' : 'inoc-title'}
            hidden={!showSanitario}
            className="admin-card is-dark"
          >
            <h2 id="inoc-title" className="admin-card-title">
              Control sanitario
            </h2>

            {[
              { t: 'Hongos, Levaduras y Aflatoxinas', s: 'Ausencia total (<10 UFC/g)', p: 'APROBADO' },
              { t: 'Metales Pesados', s: 'No detectados (ND) • Agua ósmosis inversa', p: 'APROBADO' },
              { t: 'Pesticidas y Agroquímicos', s: '0% residuos • Cultivo orgánico certificado', p: 'LIBRE 100%' },
              { t: 'Conservación en Sede', s: `${lote.ubicacion}`, p: 'ÓPTIMO' },
            ].map((row) => (
              <div
                key={row.t}
                className="admin-row-card is-pill-row"
              >
                <div>
                  <span className="admin-cell-main">
                    {row.t}
                  </span>
                  <span className="admin-cell-sub">
                    {row.s}
                  </span>
                </div>
                <span className="admin-pill admin-pill-green">{row.p}</span>
              </div>
            ))}
          </section>

          <section
            id="lab-panel-PEDIR"
            role={isCompactLayout ? 'tabpanel' : undefined}
            aria-labelledby={isCompactLayout ? 'lab-tab-PEDIR' : 'sel-lote-title'}
            hidden={!showPedir}
            className="admin-card admin-card-mobile-center"
          >
            <h2 id="sel-lote-title" className="admin-card-title">
              Incluir {lote.genetica} ({lote.codigo})
            </h2>
            <p className="admin-info-sub">
              Disponibilidad en sede: Activa • Tu cupo restante: {cupoRestante} g
            </p>

            <div className="portal-pouch-row">
              {(lote.unidad === 'g' ? [5, 10, 15] : [1, 2]).map((op) => (
                <button
                  key={op}
                  type="button"
                  className="admin-tab-btn"
                  style={{ justifyContent: 'center' }}
                  aria-selected={gramos === op}
                  onClick={() => setGramos(op)}
                >
                  Pouch {op} {lote.unidad}
                </button>
              ))}
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginBlockStart: 'auto' }}>
              <button
                type="button"
                className="admin-btn admin-btn-gold"
                onClick={() => agregarAlCarrito(lote, gramos)}
              >
                + Agregar {gramos} {lote.unidad} a mi Solicitud
              </button>
              <Link to="/portal/dispensario/checkout" className="admin-btn admin-btn-outline">
                Ir al Checkout →
              </Link>
            </div>
          </section>
        </div>
      </div>
    </PortalShell>
  );
}
