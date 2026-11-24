import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import AdminShell from '../../components/AdminShell';
import MobileCardCarousel from '../../components/MobileCardCarousel';
import { useAdmin } from '../../data/adminContext';

const MOBILE_SECTIONS = ['NOTAS', 'NUEVA', 'ESQUEMA'];
const CATEGORIAS = ['TODAS', 'Clínica', 'Legal ONG', 'Admin / Cuota'];

export default function AdminSocioBitacora() {
  const { id } = useParams();
  const { socios, agregarNotaBitacora, notify } = useAdmin();
  const socio = socios.find((s) => s.id === id) || socios[0];

  const [categoriaFiltro, setCategoriaFiltro] = useState('TODAS');
  const [busqueda, setBusqueda] = useState('');
  const [pagina, setPagina] = useState(1);
  const [mobileSection, setMobileSection] = useState('NOTAS');
  const [isCompactLayout, setIsCompactLayout] = useState(() =>
    typeof window !== 'undefined' ? window.matchMedia('(max-width: 768px)').matches : false,
  );

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 768px)');
    const onChange = (e) => setIsCompactLayout(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  const [formNota, setFormNota] = useState({
    categoria: 'Clínica',
    firmante: socio.medico || 'Dra. Valeria M. Soria (MN 142.890)',
    lote: '',
    resumen: '',
    detalle: '',
  });

  const notasFiltradas = socio.bitacora.filter((n) => {
    const matchCat = categoriaFiltro === 'TODAS' || n.categoria === categoriaFiltro;
    const q = busqueda.trim().toLowerCase();
    const matchQ =
      !q ||
      n.resumen.toLowerCase().includes(q) ||
      n.detalle.toLowerCase().includes(q) ||
      n.firmante.toLowerCase().includes(q) ||
      (n.lote || '').toLowerCase().includes(q);
    return matchCat && matchQ;
  });

  const porPagina = 3;
  const totalPaginas = Math.max(1, Math.ceil(notasFiltradas.length / porPagina));
  const paginaSegura = Math.min(pagina, totalPaginas);
  const notasVisibles = notasFiltradas.slice(
    (paginaSegura - 1) * porPagina,
    paginaSegura * porPagina,
  );

  const handleTabKeyDown = (e, idx) => {
    let nextIdx = null;
    if (e.key === 'ArrowRight') nextIdx = (idx + 1) % MOBILE_SECTIONS.length;
    else if (e.key === 'ArrowLeft')
      nextIdx = (idx - 1 + MOBILE_SECTIONS.length) % MOBILE_SECTIONS.length;
    else if (e.key === 'Home') nextIdx = 0;
    else if (e.key === 'End') nextIdx = MOBILE_SECTIONS.length - 1;

    if (nextIdx !== null) {
      e.preventDefault();
      const nextKey = MOBILE_SECTIONS[nextIdx];
      setMobileSection(nextKey);
      document.getElementById(`bitacora-tab-${nextKey}`)?.focus();
    }
  };

  const handleSubmitNota = (e) => {
    e.preventDefault();
    const firmante = formNota.firmante.trim();
    const resumen = formNota.resumen.trim();
    const detalle = formNota.detalle.trim();

    if (!firmante || !resumen || !detalle) {
      notify('Completá firmante, título breve y detalle de la nota antes de guardar.', 'error');
      return;
    }

    agregarNotaBitacora(socio.id, {
      ...formNota,
      firmante,
      lote: formNota.lote.trim() || 'Seguimiento general',
      resumen,
      detalle,
    });
    setFormNota((prev) => ({ ...prev, lote: '', resumen: '', detalle: '' }));
    setCategoriaFiltro('TODAS');
    setBusqueda('');
    setPagina(1);
    if (isCompactLayout) {
      setMobileSection('NOTAS');
    }
  };

  const renderFiltroControles = (idSuffix) => (
    <>
      <search>
        <form className="admin-search-form" onSubmit={(e) => e.preventDefault()}>
          <label htmlFor={`buscar-nota-${idSuffix}`} className="admin-sr-only">
            Buscar en notas
          </label>
          <input
            id={`buscar-nota-${idSuffix}`}
            type="search"
            className="admin-input"
            placeholder="Buscar texto, lote o firmante..."
            value={busqueda}
            onChange={(e) => {
              setBusqueda(e.target.value);
              setPagina(1);
            }}
          />
        </form>
      </search>

      <div className="admin-tabs" role="group" aria-label="Filtrar notas por categoría">
        {CATEGORIAS.map((cat) => (
          <button
            key={cat}
            type="button"
            className="admin-tab-btn"
            aria-pressed={categoriaFiltro === cat}
            onClick={() => {
              setCategoriaFiltro(cat);
              setPagina(1);
            }}
          >
            {cat === 'TODAS' ? `Todas (${socio.bitacora.length})` : cat}
          </button>
        ))}
      </div>
    </>
  );

  const showNueva = !isCompactLayout || mobileSection === 'NUEVA';
  const showEsquema = !isCompactLayout || mobileSection === 'ESQUEMA';
  const showNotas = !isCompactLayout || mobileSection === 'NOTAS';
  const showLeftCol = showNueva || showEsquema;

  return (
    <AdminShell>
      <section className="admin-banner admin-banner-mobile-center">
        <div className="admin-banner-info">
          <Link to={`/admin/socios/${socio.id}`} className="admin-breadcrumb">
            ← VOLVER A FICHA (#{socio.id})
          </Link>
          <div className="admin-title-row">
            <h1 className="admin-title">Bitácora • {socio.nombre}</h1>
            <span className="admin-tag admin-tag-success">✔ {socio.bitacora.length} NOTAS</span>
            <span className="admin-tag admin-tag-dark-gold">LEGAJO #{socio.id}</span>
          </div>
          <p className="admin-subtitle">
            {socio.medico} • {socio.patologia}
          </p>
        </div>

        <div className="admin-banner-actions">
          <button
            type="button"
            className="admin-btn admin-btn-ghost-dark"
            onClick={() => notify(`Exportando Bitácora PDF del socio #${socio.id}...`)}
          >
            Exportar PDF
          </button>
          <Link to={`/admin/socios/${socio.id}`} className="admin-btn admin-btn-gold">
            ← Volver a Ficha
          </Link>
        </div>
      </section>

      {isCompactLayout && (
        <div
          className="admin-logistica-tablist"
          role="tablist"
          aria-label="Secciones de la bitácora del socio"
        >
          {[
            { key: 'NOTAS', label: `Notas (${socio.bitacora.length})` },
            { key: 'NUEVA', label: 'Nueva Nota' },
            { key: 'ESQUEMA', label: 'Esquema' },
          ].map((tab, idx) => {
            const isSelected = mobileSection === tab.key;
            return (
              <button
                key={tab.key}
                id={`bitacora-tab-${tab.key}`}
                type="button"
                role="tab"
                className="admin-logistica-tab"
                aria-selected={isSelected}
                aria-controls={`bitacora-panel-${tab.key}`}
                tabIndex={isSelected ? 0 : -1}
                onClick={() => setMobileSection(tab.key)}
                onKeyDown={(e) => handleTabKeyDown(e, idx)}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      )}

      <div className="admin-bitacora-grid">
        {/* Columna Izquierda: Nueva Nota + Esquema Terapéutico */}
        <div className="admin-bitacora-col" hidden={!showLeftCol}>
          <section
            id="bitacora-panel-NUEVA"
            role={isCompactLayout ? 'tabpanel' : undefined}
            aria-labelledby={isCompactLayout ? 'bitacora-tab-NUEVA' : 'nueva-nota-title'}
            hidden={!showNueva}
            className="admin-card"
          >
            <div className="admin-card-head admin-card-head-mobile-center">
              <div>
                <h2 id="nueva-nota-title" className="admin-card-title">
                  Nueva nota
                </h2>
              </div>
              <span className="admin-pill admin-pill-green">Firma Digital</span>
            </div>

            <form onSubmit={handleSubmitNota} className="admin-form-grid" noValidate>
              <div className="admin-field">
                <label htmlFor="bit-cat" className="admin-label">
                  Categoría de la Nota
                </label>
                <select
                  id="bit-cat"
                  className="admin-select"
                  value={formNota.categoria}
                  onChange={(e) => setFormNota((p) => ({ ...p, categoria: e.target.value }))}
                >
                  <option value="Clínica">Seguimiento Clínico</option>
                  <option value="Legal ONG">Auditoría Legal ONG</option>
                  <option value="Admin / Cuota">Administrativa / Cuota</option>
                </select>
              </div>

              <div className="admin-field">
                <label htmlFor="bit-firm" className="admin-label">
                  Profesional / Firmante *
                </label>
                <input
                  id="bit-firm"
                  type="text"
                  className="admin-input"
                  required
                  placeholder="Ej: Dra. Valeria M. Soria (MN 142.890)"
                  value={formNota.firmante}
                  onChange={(e) => setFormNota((p) => ({ ...p, firmante: e.target.value }))}
                />
              </div>

              <div className="admin-field">
                <label htmlFor="bit-lote" className="admin-label">
                  Lote / Esquema Evaluado
                </label>
                <input
                  id="bit-lote"
                  type="text"
                  className="admin-input"
                  placeholder="Ej: Cuban Linx (#CL-2606) + 1:1"
                  value={formNota.lote}
                  onChange={(e) => setFormNota((p) => ({ ...p, lote: e.target.value }))}
                />
              </div>

              <div className="admin-field">
                <label htmlFor="bit-res" className="admin-label">
                  Título Breve *
                </label>
                <input
                  id="bit-res"
                  type="text"
                  className="admin-input"
                  required
                  placeholder="Ej: Ajuste dosis nocturna 1:1"
                  value={formNota.resumen}
                  onChange={(e) => setFormNota((p) => ({ ...p, resumen: e.target.value }))}
                />
              </div>

              <div className="admin-field admin-field-full">
                <label htmlFor="bit-det" className="admin-label">
                  Detalle de Evolución o Acta Auditable *
                </label>
                <textarea
                  id="bit-det"
                  className="admin-textarea"
                  required
                  placeholder="Escribí el detalle completo para el historial cronológico del socio..."
                  value={formNota.detalle}
                  onChange={(e) => setFormNota((p) => ({ ...p, detalle: e.target.value }))}
                />
              </div>

              <div className="admin-field-full admin-bitacora-submit-bar">
                <p className="admin-bitacora-submit-caption">
                  Sellado de tiempo automático • Registro inmutable en legajo
                </p>
                <div className="admin-bitacora-submit-actions">
                  <button
                    type="button"
                    className="admin-btn admin-btn-ghost-dark admin-btn-sm"
                    onClick={() =>
                      setFormNota((p) => ({ ...p, lote: '', resumen: '', detalle: '' }))
                    }
                  >
                    Limpiar
                  </button>
                  <button type="submit" className="admin-btn admin-btn-gold admin-btn-sm">
                    Guardar Nota ✔
                  </button>
                </div>
              </div>
            </form>
          </section>

          <section
            id="bitacora-panel-ESQUEMA"
            role={isCompactLayout ? 'tabpanel' : undefined}
            aria-labelledby={isCompactLayout ? 'bitacora-tab-ESQUEMA' : 'esq-title'}
            hidden={!showEsquema}
            className="admin-card"
          >
            <div className="admin-card-head admin-card-head-mobile-center">
              <div>
                <h2 id="esq-title" className="admin-card-title">
                  Esquema terapéutico
                </h2>
              </div>
              <span className="admin-pill admin-pill-green">Paciente Estable</span>
            </div>

            <div className="admin-info-box" style={{ gap: '10px' }}>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  gap: '6px',
                  flexWrap: 'wrap',
                }}
              >
                <span className="admin-info-val">
                  Adherencia al Tratamiento: {socio.adherenciaPct}% (Óptima)
                </span>
                <span style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--accent-ink)' }}>
                  Sin efectos adversos
                </span>
              </div>
              <div className="admin-progress-track">
                <div
                  className="admin-progress-fill"
                  style={{ '--progress': socio.adherenciaPct / 100 }}
                />
              </div>
              <span className="admin-info-sub">{socio.esquemaVia}</span>
            </div>

            <div className="admin-row-card">
              <div>
                <span className="admin-cell-main">Próximo control médico</span>
                <span className="admin-cell-sub">{socio.proximoControl}</span>
              </div>
              <button
                type="button"
                className="admin-btn admin-btn-dark admin-btn-sm"
                onClick={() => notify('Recordatorio de control programado en agenda médica')}
              >
                Agendar Control
              </button>
            </div>
          </section>
        </div>

        {/* Columna Derecha: Historial Unificado (Lista + Lectura completa sin scroll horizontal) */}
        <section
          id="bitacora-panel-NOTAS"
          role={isCompactLayout ? 'tabpanel' : undefined}
          aria-labelledby={isCompactLayout ? 'bitacora-tab-NOTAS' : 'hist-notas-title'}
          hidden={!showNotas}
          className="admin-card admin-bitacora-history"
        >
          {isCompactLayout ? (
            <MobileCardCarousel
              items={notasFiltradas}
              carouselLabel="Historial de notas del socio"
              getKey={(n) => n.id}
              getSlideLabel={(n) => `Nota #${n.id}: ${n.resumen}`}
              headerLeft={
                <h2 id="hist-notas-title" className="admin-card-title">
                  Historial ({notasFiltradas.length})
                </h2>
              }
              subHeader={
                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                  {renderFiltroControles('mob')}
                </div>
              }
              emptyContent={
                <div className="admin-info-box" style={{ textAlign: 'center' }}>
                  <span className="admin-info-sub">
                    No se encontraron notas con ese filtro o búsqueda.
                  </span>
                </div>
              }
              renderSlide={(n) => (
                <article className="admin-ruta-slide" style={{ cursor: 'default' }}>
                  <div className="admin-ruta-slide-head">
                    <div className="admin-ruta-slide-top">
                      <span className="admin-ruta-remito-code">
                        Nota #{n.id} • {n.fecha}
                      </span>
                      <span className="admin-pill admin-pill-gold">✔ {n.categoria}</span>
                    </div>
                    <span className="admin-cell-main">{n.resumen}</span>
                    <span className="admin-cell-sub">
                      {n.hora} • {n.lote}
                    </span>
                  </div>
                  <div className="admin-ruta-slide-body">
                    <div className="admin-ruta-slide-row">
                      <span className="admin-ruta-slide-lbl">Firmante</span>
                      <span className="admin-cell-main" style={{ fontSize: '0.84rem' }}>
                        {n.firmante}
                      </span>
                    </div>
                    <div className="admin-ruta-slide-row">
                      <span className="admin-ruta-slide-lbl">Detalle</span>
                      <p className="admin-bitacora-note-body" style={{ margin: 0 }}>
                        “{n.detalle}”
                      </p>
                    </div>
                  </div>
                </article>
              )}
            />
          ) : (
            <>
              <div className="admin-card-head" style={{ alignItems: 'center' }}>
                <div>
                  <h2 id="hist-notas-title" className="admin-card-title">
                    Historial de notas ({notasFiltradas.length})
                  </h2>
                </div>
                <search style={{ flex: '1 1 220px', maxInlineSize: '280px' }}>
                  <form className="admin-search-form" onSubmit={(e) => e.preventDefault()}>
                    <label htmlFor="buscar-nota-desk" className="admin-sr-only">
                      Buscar en notas
                    </label>
                    <input
                      id="buscar-nota-desk"
                      type="search"
                      className="admin-input"
                      placeholder="Buscar texto, lote o firmante..."
                      value={busqueda}
                      onChange={(e) => {
                        setBusqueda(e.target.value);
                        setPagina(1);
                      }}
                    />
                  </form>
                </search>
              </div>

              <div className="admin-tabs" role="group" aria-label="Filtrar notas por categoría">
                {CATEGORIAS.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    className="admin-tab-btn"
                    aria-pressed={categoriaFiltro === cat}
                    onClick={() => {
                      setCategoriaFiltro(cat);
                      setPagina(1);
                    }}
                  >
                    {cat === 'TODAS' ? `Todas (${socio.bitacora.length})` : cat}
                  </button>
                ))}
              </div>

              <div className="admin-bitacora-list">
                {notasVisibles.length === 0 ? (
                  <div className="admin-info-box" style={{ textAlign: 'center', padding: '24px' }}>
                    <span className="admin-info-sub">
                      No se encontraron notas con ese filtro o búsqueda.
                    </span>
                  </div>
                ) : (
                  notasVisibles.map((n) => (
                    <article key={n.id} className="admin-bitacora-note-card">
                      <div className="admin-bitacora-note-top">
                        <span className="admin-cell-sub" style={{ marginTop: 0 }}>
                          <strong>Nota #{n.id}</strong> • {n.fecha} ({n.hora})
                        </span>
                        <span className="admin-pill admin-pill-green">✔ {n.categoria}</span>
                      </div>
                      <span className="admin-cell-main">{n.resumen}</span>
                      <span className="admin-bitacora-note-meta">
                        {n.firmante}
                        {n.lote ? ` • ${n.lote}` : ''}
                      </span>
                      <p className="admin-bitacora-note-body">“{n.detalle}”</p>
                    </article>
                  ))
                )}
              </div>

              <nav
                className="admin-table-pagination"
                aria-label="Paginación del historial de notas"
              >
                <span className="admin-cell-sub" style={{ marginTop: 0 }}>
                  Página {paginaSegura} de {totalPaginas} • {notasFiltradas.length} notas
                </span>
                <div className="admin-ruta-controls">
                  <button
                    type="button"
                    className="admin-ruta-nav-btn"
                    onClick={() => setPagina(Math.max(1, paginaSegura - 1))}
                    disabled={paginaSegura <= 1}
                    aria-label="Página anterior de notas"
                  >
                    ‹
                  </button>
                  <span className="admin-ruta-counter" aria-live="polite">
                    {paginaSegura} / {totalPaginas}
                  </span>
                  <button
                    type="button"
                    className="admin-ruta-nav-btn"
                    onClick={() => setPagina(Math.min(totalPaginas, paginaSegura + 1))}
                    disabled={paginaSegura >= totalPaginas}
                    aria-label="Página siguiente de notas"
                  >
                    ›
                  </button>
                </div>
              </nav>
            </>
          )}
        </section>
      </div>
    </AdminShell>
  );
}
