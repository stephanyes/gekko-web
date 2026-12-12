import { useState, useRef, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import PortalShell from '../../components/PortalShell';
import MobileCardCarousel from '../../components/MobileCardCarousel';
import { useAdmin } from '../../data/adminContext';
import { MAX_TRANSPORT_GRAMS } from '../../data/plans';
import { toBatchSlug } from '../../utils/formatters';

const MOBILE_TABS = ['CATALOGO', 'PEDIDO'];

export default function PortalDispensario() {
  const {
    lotes,
    socioActual,
    carrito,
    getExtraGramPriceForSocio,
    agregarAlCarrito,
    quitarDelCarrito,
    vaciarCarrito,
    refreshLiveData,
  } = useAdmin();
  const extraGramPriceSocio = getExtraGramPriceForSocio(socioActual);
  const [filtro, setFiltro] = useState('TODOS');
  const [busqueda, setBusqueda] = useState('');
  const [cantidades, setCantidades] = useState({});
  const [isDragging, setIsDragging] = useState(false);
  const [mobileTab, setMobileTab] = useState('CATALOGO');
  const [isCompactLayout, setIsCompactLayout] = useState(() =>
    typeof window !== 'undefined' ? window.matchMedia('(max-width: 768px)').matches : false,
  );
  const carouselRef = useRef(null);
  const dragRef = useRef({ active: false, startX: 0, scrollLeft: 0, moved: false });
  const listenersRef = useRef(null);

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 768px)');
    const onChange = (e) => setIsCompactLayout(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  // Refresco en vivo del stock/visibilidad del dispensario (al entrar y cada 10s si está visible)
  useEffect(() => {
    if (!refreshLiveData) return undefined;
    refreshLiveData({ force: true });
    const intervalId = window.setInterval(() => {
      if (document.visibilityState === 'visible') {
        refreshLiveData({ force: true });
      }
    }, 10_000);
    return () => window.clearInterval(intervalId);
  }, [refreshLiveData]);

  const cleanupListeners = () => {
    document.body.classList.remove('is-dragging-carousel');
    if (listenersRef.current) {
      window.removeEventListener('mousemove', listenersRef.current.onMove);
      window.removeEventListener('mouseup', listenersRef.current.onUp);
      window.removeEventListener('blur', listenersRef.current.onUp);
      listenersRef.current = null;
    }
  };

  useEffect(() => cleanupListeners, []);

  const handleMouseDown = (e) => {
    if (e.button !== 0 || !carouselRef.current || e.target.closest('button, a, input')) return;
    e.preventDefault();
    window.getSelection()?.removeAllRanges();
    dragRef.current = {
      active: true,
      startX: e.clientX,
      scrollLeft: carouselRef.current.scrollLeft,
      moved: false,
    };

    const onMove = (moveEvt) => {
      if (!dragRef.current.active || !carouselRef.current) return;
      const dx = moveEvt.clientX - dragRef.current.startX;
      if (Math.abs(dx) > 5) {
        dragRef.current.moved = true;
        setIsDragging(true);
        document.body.classList.add('is-dragging-carousel');
      }
      if (dragRef.current.moved) {
        carouselRef.current.scrollLeft = dragRef.current.scrollLeft - dx;
      }
    };

    const onUp = () => {
      dragRef.current.active = false;
      setIsDragging(false);
      cleanupListeners();
      requestAnimationFrame(() => {
        dragRef.current.moved = false;
      });
    };

    cleanupListeners();
    listenersRef.current = { onMove, onUp };
    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);
    window.addEventListener('blur', onUp);
  };

  const handleClickCapture = (e) => {
    if (dragRef.current.moved) {
      e.preventDefault();
      e.stopPropagation();
      dragRef.current.moved = false;
    }
  };

  const resetCarouselScroll = () => {
    if (carouselRef.current) {
      carouselRef.current.scrollTo({ left: 0, behavior: 'auto' });
    }
  };

  const scrollCarousel = (dir) => {
    if (!carouselRef.current) return;
    const step = Math.max(300, carouselRef.current.clientWidth * 0.85);
    carouselRef.current.scrollBy({ left: dir * step, behavior: 'smooth' });
  };

  const lotesVisibles = lotes.filter((l) => {
    if (!l.visiblePortal || l.stockActualGr <= 0) return false;
    if (filtro === 'FLORES' && l.unidad !== 'g') return false;
    if (filtro === 'EXTRACTOS' && l.unidad === 'g') return false;
    const q = busqueda.trim().toLowerCase();
    return !q || l.genetica.toLowerCase().includes(q) || l.codigo.toLowerCase().includes(q);
  });

  const gramosEnCarrito = carrito
    .filter((i) => i.unidad === 'g')
    .reduce((acc, i) => acc + i.gramos, 0);
  const goterosEnCarrito = carrito
    .filter((i) => i.unidad !== 'g')
    .reduce((acc, i) => acc + i.gramos, 0);
  const cupoDisponiblePlan = Math.max(0, socioActual.planTopeGramos - socioActual.cupoUsadoGramos);
  const excedenteGramos = Math.max(0, gramosEnCarrito - cupoDisponiblePlan);
  const excedenteMonto = excedenteGramos * extraGramPriceSocio;
  const reprocannHabilitado =
    socioActual.estado === 'ACTIVO' &&
    socioActual.reprocannEstado === 'APROBADO' &&
    Number(socioActual.reprocannDiasRestantes || 0) > 0;

  const getLoteSlideLabel = useCallback(
    (l, idx, total) => `${idx + 1} de ${total}: ${l.genetica} (${l.codigo})`,
    [],
  );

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
      document.getElementById(`disp-tab-${key}`)?.focus();
    }
  };

  const renderStrainCard = (l) => {
    const selQty = cantidades[l.codigo] ?? (l.unidad === 'g' ? 10 : 1);
    const opciones = l.unidad === 'g' ? [5, 10, 15] : [1, 2];

    return (
      <article key={l.codigo} className="portal-strain-card">
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px' }}>
            <span className="admin-pill admin-pill-gold">Lote {l.codigo}</span>
            <span className="admin-pill admin-pill-green">
              Disponible
            </span>
          </div>

          <h2 className="admin-card-title">{l.genetica}</h2>
          <p className="admin-info-sub">
            {l.tipo} • {l.sala}
          </p>

          <div className="admin-info-box" style={{ gap: '4px' }}>
            <span className="admin-info-lbl">Perfil Analítico (Laboratorio)</span>
            <span className="admin-info-val">
              THC {l.thc} | CBD {l.cbd} | Terpenos {l.terpenos}
            </span>
            <span className="admin-info-sub">{l.terpenosTop.join(', ')}</span>
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          <div className="portal-pouch-row" role="group" aria-label={`Elegir formato de ${l.genetica}`}>
            {opciones.map((op) => (
              <button
                key={op}
                type="button"
                className="admin-tab-btn"
                style={{ justifyContent: 'center' }}
                aria-selected={selQty === op}
                onClick={() => setCantidades((p) => ({ ...p, [l.codigo]: op }))}
              >
                {op} {l.unidad}
              </button>
            ))}
          </div>

          <button
            type="button"
            className="admin-btn admin-btn-dark"
            onClick={() => agregarAlCarrito(l, selQty)}
          >
            + Agregar {selQty} {l.unidad} al Pedido
          </button>

          <Link
            to={`/portal/dispensario/lote/${toBatchSlug(l.codigo)}`}
            className="admin-btn admin-btn-outline admin-btn-sm"
          >
            Ver Informe Cromatográfico →
          </Link>
        </div>
      </article>
    );
  };

  return (
    <PortalShell>
      <section className="admin-banner admin-banner-mobile-center">
        <div className="admin-banner-info">
          <h1 className="admin-title">Dispensario</h1>
          <p className="admin-subtitle">
            Incluidos en tu plan: {cupoDisponiblePlan} g • Excedente adicional: ${extraGramPriceSocio.toLocaleString('es-AR')}/g • Máx. {MAX_TRANSPORT_GRAMS} g por traslado.
          </p>
        </div>
      </section>

      {!reprocannHabilitado && (
        <div className="portal-alert-banner" role="status">
          <div>
            <strong>REPROCANN pendiente de aprobación o membresía pausada</strong>
            <p className="admin-cell-sub" style={{ color: 'inherit' }}>
              Podés consultar las genéticas y sus informes de laboratorio, pero el checkout requiere REPROCANN aprobado y vigente.
            </p>
          </div>
          <Link to="/portal/membresia" className="admin-btn admin-btn-outline admin-btn-sm">
            Ver Mi Membresía →
          </Link>
        </div>
      )}

      {isCompactLayout && (
        <div
          className="admin-logistica-tablist"
          role="tablist"
          aria-label="Secciones del dispensario"
        >
          {[
            { key: 'CATALOGO', label: `Disponibles (${lotesVisibles.length})` },
            {
              key: 'PEDIDO',
              label: `Tu Pedido (${gramosEnCarrito}g${goterosEnCarrito > 0 ? `+${goterosEnCarrito}u` : ''})`,
            },
          ].map((tab, idx) => {
            const selected = mobileTab === tab.key;
            return (
              <button
                key={tab.key}
                id={`disp-tab-${tab.key}`}
                type="button"
                role="tab"
                className="admin-logistica-tab"
                aria-selected={selected}
                aria-controls={`disp-panel-${tab.key}`}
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

      <div className="portal-disp-split">
        {/* Columna Izquierda: Filtros, buscador y carrusel */}
        <section
          id="disp-panel-CATALOGO"
          role={isCompactLayout ? 'tabpanel' : undefined}
          aria-labelledby={isCompactLayout ? 'disp-tab-CATALOGO' : undefined}
          aria-label={isCompactLayout ? undefined : 'Catálogo de variedades'}
          hidden={isCompactLayout && mobileTab !== 'CATALOGO'}
          className="admin-card"
        >
          <div className="admin-controls-bar">
            {!isCompactLayout && (
              <div className="admin-tabs" role="group" aria-label="Filtrar catálogo por tipo">
                {[
                  { id: 'TODOS', label: 'Todos los Lotes' },
                  { id: 'FLORES', label: 'Flores Secas' },
                  { id: 'EXTRACTOS', label: 'Aceites y Extractos' },
                ].map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    className="admin-tab-btn"
                    aria-selected={filtro === t.id}
                    onClick={() => {
                      setFiltro(t.id);
                      resetCarouselScroll();
                    }}
                  >
                    {t.label}
                  </button>
                ))}
              </div>
            )}

            <div className="portal-search-actions" style={isCompactLayout ? { width: '100%' } : undefined}>
              <search style={isCompactLayout ? { width: '100%' } : undefined}>
                <form className="admin-search-form" onSubmit={(e) => e.preventDefault()}>
                  <label htmlFor="buscar-lote" className="admin-sr-only">
                    Buscar variedad o código de lote
                  </label>
                  <input
                    id="buscar-lote"
                    type="search"
                    className="admin-input"
                    placeholder="Buscar variedad o lote..."
                    value={busqueda}
                    onChange={(e) => {
                      setBusqueda(e.target.value);
                      resetCarouselScroll();
                    }}
                  />
                </form>
              </search>

              {!isCompactLayout && lotesVisibles.length > 1 && (
                <div className="portal-carousel-controls" role="group" aria-label="Desplazar catálogo">
                  <button
                    type="button"
                    className="portal-carousel-arrow"
                    aria-label="Ver variedades anteriores"
                    onClick={() => scrollCarousel(-1)}
                  >
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="M15 18l-6-6 6-6" />
                    </svg>
                  </button>
                  <button
                    type="button"
                    className="portal-carousel-arrow"
                    aria-label="Ver siguientes variedades"
                    onClick={() => scrollCarousel(1)}
                  >
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="M9 18l6-6-6-6" />
                    </svg>
                  </button>
                </div>
              )}
            </div>
          </div>

          {isCompactLayout ? (
            <MobileCardCarousel
              key={`${filtro}-${busqueda}`}
              items={lotesVisibles}
              getKey={(l) => l.codigo}
              getSlideLabel={getLoteSlideLabel}
              carouselLabel="Catálogo de variedades disponibles"
              headerLeft={
                <div className="admin-ruta-filters" role="group" aria-label="Filtrar catálogo por tipo">
                  {[
                    { id: 'TODOS', label: 'Todos' },
                    { id: 'FLORES', label: 'Flores' },
                    { id: 'EXTRACTOS', label: 'Aceites' },
                  ].map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      className="admin-ruta-filter-btn"
                      style={{ paddingInline: '7px', fontSize: '0.7rem' }}
                      aria-pressed={filtro === t.id}
                      onClick={() => setFiltro(t.id)}
                    >
                      {t.label}
                    </button>
                  ))}
                </div>
              }
              emptyContent={
                <div className="admin-info-box" style={{ textAlign: 'center', gap: '10px' }}>
                  <span className="admin-cell-main">No encontramos variedades con ese filtro o búsqueda.</span>
                  <button
                    type="button"
                    className="admin-btn admin-btn-outline admin-btn-sm"
                    onClick={() => {
                      setFiltro('TODOS');
                      setBusqueda('');
                    }}
                  >
                    Limpiar filtros
                  </button>
                </div>
              }
              renderSlide={renderStrainCard}
            />
          ) : lotesVisibles.length === 0 ? (
            <div className="admin-row-card">
              <span className="admin-cell-main">No encontramos variedades con ese filtro o búsqueda.</span>
              <button
                type="button"
                className="admin-btn admin-btn-outline admin-btn-sm"
                onClick={() => {
                  setFiltro('TODOS');
                  setBusqueda('');
                }}
              >
                Limpiar filtros
              </button>
            </div>
          ) : (
            <div
              ref={carouselRef}
              className={`portal-disp-carousel ${isDragging ? 'is-dragging' : ''}`}
              role="region"
              aria-label="Carrusel de variedades disponibles"
              onMouseDown={handleMouseDown}
              onClickCapture={handleClickCapture}
            >
              {lotesVisibles.map(renderStrainCard)}
            </div>
          )}
        </section>

        {/* Columna Derecha: Ticket Fijo "Tu pedido" */}
        <aside
          id="disp-panel-PEDIDO"
          role={isCompactLayout ? 'tabpanel' : undefined}
          aria-labelledby={isCompactLayout ? 'disp-tab-PEDIDO' : 'resumen-sol-title'}
          hidden={isCompactLayout && mobileTab !== 'PEDIDO'}
          className="admin-card is-dark portal-ticket-card"
        >
          <div style={isCompactLayout ? { textAlign: 'center' } : undefined}>
            <h2 id="resumen-sol-title" className="admin-card-title">
              Tu pedido ({gramosEnCarrito} g{goterosEnCarrito > 0 ? ` + ${goterosEnCarrito} u.` : ''})
            </h2>
            <p className="admin-subtitle" style={{ marginTop: 4 }}>
              {carrito.length === 0
                ? `Cupo incluido disponible: ${cupoDisponiblePlan} g`
                : excedenteGramos > 0
                ? `Incluye ${excedenteGramos} g excedentes (+$${excedenteMonto.toLocaleString('es-AR')} ARS)`
                : `Saldo restante en tu plan: ${cupoDisponiblePlan - gramosEnCarrito} g`}
            </p>
          </div>

          <div className="portal-ticket-list">
            {carrito.length === 0 ? (
              <div className="portal-ticket-empty">
                <strong style={{ fontSize: '0.92rem', color: 'var(--p2-ink)' }}>
                  Todavía no agregaste variedades
                </strong>
                <span className="admin-cell-sub" style={{ color: 'var(--p2-muted)' }}>
                  Elegí una genética del catálogo para sumarla a tu solicitud.
                </span>
              </div>
            ) : (
              carrito.map((item) => (
                <div key={item.codigo} className="portal-cart-item">
                  <div>
                    <span className="admin-cell-main" style={{ color: 'var(--p2-ink)' }}>
                      {item.genetica} • {item.gramos} {item.unidad}
                    </span>
                    <span className="admin-cell-sub" style={{ color: 'var(--p2-muted)' }}>
                      Lote {item.codigo} • {item.tipo}
                    </span>
                  </div>
                  <button
                    type="button"
                    className="admin-btn admin-btn-outline admin-btn-sm"
                    onClick={() => quitarDelCarrito(item.codigo)}
                    aria-label={`Quitar ${item.genetica}`}
                  >
                    Quitar
                  </button>
                </div>
              ))
            )}
          </div>

          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'flex-end',
              gap: '8px',
              marginTop: 'auto',
              minBlockSize: '92px',
              flexShrink: 0,
            }}
          >
            {carrito.length > 0 && (
              <button
                type="button"
                className="admin-btn admin-btn-ghost-dark"
                onClick={vaciarCarrito}
              >
                Vaciar pedido
              </button>
            )}
            {carrito.length > 0 ? (
              <Link to="/portal/dispensario/checkout" className="admin-btn admin-btn-gold">
                Confirmar pedido →
              </Link>
            ) : (
              <button
                type="button"
                className="admin-btn admin-btn-ghost-dark"
                style={{ opacity: 0.65, cursor: 'default' }}
                disabled
              >
                Agregá variedades para continuar
              </button>
            )}
          </div>
        </aside>
      </div>
    </PortalShell>
  );
}
