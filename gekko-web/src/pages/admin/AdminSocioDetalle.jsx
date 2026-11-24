import { useState, useRef, useEffect, useCallback } from 'react';
import { Link, useParams } from 'react-router-dom';
import AdminShell from '../../components/AdminShell';
import AdminDialog from '../../components/AdminDialog';
import MobileCardCarousel from '../../components/MobileCardCarousel';
import { useAdmin } from '../../data/adminContext';
import { MEMBERSHIP_PLANS } from '../../data/plans';

const MOBILE_TABS = [
  { id: 'LEGAJO', tabId: 'tab-socio-legajo', label: 'Legajo' },
  { id: 'CUPO', tabId: 'tab-socio-cupo', label: 'Cupo' },
  { id: 'ENTREGAS', tabId: 'tab-socio-entregas', label: 'Entregas' },
  { id: 'NOTAS', tabId: 'tab-socio-notas', label: 'Notas' },
];

export default function AdminSocioDetalle() {
  const { id } = useParams();
  const {
    socios,
    toggleEstadoSocio,
    cambiarPlanSocio,
    registrarPagoSocio,
    agregarNotaBitacora,
    notify,
  } = useAdmin();

  const socio = socios.find((s) => s.id === id) || socios[0];
  const [modalPlanOpen, setModalPlanOpen] = useState(false);
  const [modalNotaOpen, setModalNotaOpen] = useState(false);
  const [planSeleccionado, setPlanSeleccionado] = useState(socio.planNombre);
  const [isCompactLayout, setIsCompactLayout] = useState(
    () => typeof window !== 'undefined' && window.matchMedia('(max-width: 768px)').matches
  );
  const [mobileSection, setMobileSection] = useState('LEGAJO');
  const tabRefs = useRef({});
  const [nuevaNota, setNuevaNota] = useState({
    categoria: 'Clínica',
    firmante: 'Dra. Valeria M. Soria (MN 142.890)',
    resumen: '',
    detalle: '',
  });

  useEffect(() => {
    const mql = window.matchMedia('(max-width: 768px)');
    const onChange = (e) => setIsCompactLayout(e.matches);
    mql.addEventListener('change', onChange);
    return () => mql.removeEventListener('change', onChange);
  }, []);

  const cupoPorcentaje = Math.min(
    100,
    Math.round((socio.cupoUsadoGramos / socio.planTopeGramos) * 100)
  );
  const restantesPlan = Math.max(0, socio.planTopeGramos - socio.cupoUsadoGramos);

  const selectMobileTab = (sectionId) => {
    setMobileSection(sectionId);
    tabRefs.current[sectionId]?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  };

  const handleTabKeyDown = (e, currentIdx) => {
    let nextIdx = null;
    if (e.key === 'ArrowRight') nextIdx = (currentIdx + 1) % MOBILE_TABS.length;
    else if (e.key === 'ArrowLeft') nextIdx = (currentIdx - 1 + MOBILE_TABS.length) % MOBILE_TABS.length;
    else if (e.key === 'Home') nextIdx = 0;
    else if (e.key === 'End') nextIdx = MOBILE_TABS.length - 1;
    if (nextIdx === null) return;

    e.preventDefault();
    const target = MOBILE_TABS[nextIdx];
    selectMobileTab(target.id);
    tabRefs.current[target.id]?.focus();
  };

  const getDispSlideLabel = useCallback(
    (d, idx, total) => `Dispensación ${idx + 1} de ${total}: ${d.detalle}`,
    []
  );

  const getNotaSlideLabel = useCallback(
    (n, idx, total) => `Nota ${idx + 1} de ${total}: ${n.categoria}, ${n.fecha}`,
    []
  );

  const handlePlanSubmit = (e) => {
    e.preventDefault();
    cambiarPlanSocio(socio.id, planSeleccionado);
    setModalPlanOpen(false);
  };

  const handleNotaSubmit = (e) => {
    e.preventDefault();
    agregarNotaBitacora(socio.id, {
      ...nuevaNota,
      resumen: nuevaNota.resumen || nuevaNota.detalle.slice(0, 48),
    });
    setNuevaNota({
      categoria: 'Clínica',
      firmante: 'Dra. Valeria M. Soria (MN 142.890)',
      resumen: '',
      detalle: '',
    });
    setModalNotaOpen(false);
  };

  return (
    <AdminShell>
      {/* Banner Header con Badges Semánticos Inline (Penpot 25) */}
      <section className="admin-banner admin-banner-mobile-center">
        <div className="admin-banner-info">
          <Link to="/admin" className="admin-breadcrumb">
            ← VOLVER AL PADRÓN • LEGAJO AUDITADO
          </Link>
          <div className="admin-title-row">
            <h1 className="admin-title">
              {socio.nombre} • #{socio.id}
            </h1>
            <span
              className={`admin-tag ${
                socio.estado === 'ACTIVO' ? 'admin-tag-success' : 'admin-pill-warn'
              }`}
            >
              {socio.estado === 'ACTIVO' ? '✔ SOCIO ACTIVO' : '● PAUSADO'}
            </span>
            <span className="admin-tag admin-tag-dark-gold">
              {socio.cuotaEstado === 'ABONADO' ? 'CUOTA AL DÍA (NOV)' : 'CUOTA PENDIENTE'}
            </span>
          </div>
          <p className="admin-subtitle">
            DNI {socio.dni} • {socio.barrio} • Desde {socio.desde} • Tel: {socio.telefono}
          </p>
        </div>

        <div className="admin-banner-actions">
          <button
            type="button"
            className="admin-btn admin-btn-ghost-dark"
            onClick={() => toggleEstadoSocio(socio.id)}
          >
            {socio.estado === 'ACTIVO' ? 'Pausar / Dar Baja' : 'Reactivar Socio'}
          </button>
          <button
            type="button"
            className="admin-btn admin-btn-gold"
            onClick={() => notify(`✔ Legajo #${socio.id} guardado y auditado`)}
          >
            Guardar Cambios
          </button>
        </div>
      </section>

      {/* Tabs de sección solo en Mobile (<= 768px) */}
      {isCompactLayout && (
        <div className="admin-logistica-tablist" role="tablist" aria-label="Secciones del legajo del socio">
          {MOBILE_TABS.map((tab, idx) => {
            const isSelected = mobileSection === tab.id;
            return (
              <button
                key={tab.id}
                ref={(el) => {
                  tabRefs.current[tab.id] = el;
                }}
                type="button"
                role="tab"
                id={tab.tabId}
                tabIndex={isSelected ? 0 : -1}
                aria-selected={isSelected}
                className="admin-logistica-tab"
                onClick={() => selectMobileTab(tab.id)}
                onKeyDown={(e) => handleTabKeyDown(e, idx)}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      )}

      <div className="admin-grid-2">
        {/* Fila 1 Columna 1: Legajo REPROCANN */}
        <section
          className="admin-card"
          aria-labelledby={isCompactLayout ? 'tab-socio-legajo' : 'legajo-title'}
          role={isCompactLayout ? 'tabpanel' : undefined}
          hidden={isCompactLayout && mobileSection !== 'LEGAJO'}
        >
          <div className="admin-card-head admin-card-head-mobile-center">
            <div>
              <h2 id="legajo-title" className="admin-card-title">
                REPROCANN &amp; Médico
              </h2>
            </div>
            <span className="admin-pill admin-pill-green">Vinculado a ONG Gekko</span>
          </div>

          <div className="admin-subgrid-2">
            <div className="admin-info-box">
              <span className="admin-info-lbl">Trámite &amp; Código REPROCANN</span>
              <span className="admin-info-val">{socio.reprocannCodigo}</span>
              <span className="admin-info-sub">Validado con QR oficial Mi Argentina</span>
            </div>
            <div className="admin-info-box">
              <span className="admin-info-lbl">Vigencia del Certificado</span>
              <span className="admin-info-val">Vence: {socio.reprocannVence}</span>
              <span
                className="admin-info-sub"
                style={{ color: socio.reprocannDiasRestantes <= 30 ? 'var(--accent-ink)' : '#10B981', fontWeight: 700 }}
              >
                ● {socio.reprocannDiasRestantes} días restantes
              </span>
            </div>
            <div className="admin-info-box">
              <span className="admin-info-lbl">Profesional Médico Tratante</span>
              <span className="admin-info-val">{socio.medico}</span>
              <span className="admin-info-sub">Patología: {socio.patologia}</span>
            </div>
            <div className="admin-info-box">
              <span className="admin-info-lbl">Domicilio Declarado en CABA</span>
              <span className="admin-info-val">{socio.domicilio}</span>
              <span className="admin-info-sub">Habilitado para logística segura Ley 27.350</span>
            </div>
          </div>

          <div className="admin-dark-bar">
            <div>
              <span className="admin-cell-main" style={{ color: '#F8F9F6' }}>
                {socio.reprocannArchivo}
              </span>
              <span className="admin-cell-sub" style={{ color: '#A7B8AE' }}>
                Firma Digital Ministerio de Salud • Verificado
              </span>
            </div>
            <div className="admin-dark-bar-actions" style={{ display: 'flex', gap: '8px' }}>
              <button
                type="button"
                className="admin-btn admin-btn-ghost-dark admin-btn-sm"
                onClick={() => notify(`Abriendo ${socio.reprocannArchivo}...`)}
              >
                Ver Archivo
              </button>
              <button
                type="button"
                className="admin-btn admin-btn-gold admin-btn-sm"
                onClick={() => notify('Selector de archivo REPROCANN PDF listo')}
              >
                Subir Nuevo
              </button>
            </div>
          </div>
        </section>

        {/* Fila 1 Columna 2: Historial de Dispensación */}
        <section
          className="admin-card"
          aria-labelledby={isCompactLayout ? 'tab-socio-entregas' : 'disp-title'}
          role={isCompactLayout ? 'tabpanel' : undefined}
          hidden={isCompactLayout && mobileSection !== 'ENTREGAS'}
        >
          <div className="admin-card-head admin-card-head-mobile-center">
            <div>
              <p className="admin-eyebrow">Trazabilidad de lotes entregados</p>
              <h2 id="disp-title" className="admin-card-title">
                Historial de dispensaciones
              </h2>
            </div>
            {!isCompactLayout && (
              <Link to="/admin/stock" className="admin-btn admin-btn-dark admin-btn-sm">
                Ver Stock del Club →
              </Link>
            )}
          </div>

          {isCompactLayout ? (
            <MobileCardCarousel
              items={socio.dispensaciones}
              getKey={(d) => d.remito}
              getSlideLabel={getDispSlideLabel}
              carouselLabel="Historial de dispensaciones del socio"
              headerLeft={
                socio.dispensaciones.length > 0 ? (
                  <Link to="/admin/stock" className="admin-btn admin-btn-dark admin-btn-sm">
                    Ver Stock →
                  </Link>
                ) : null
              }
              emptyContent={
                <div className="admin-info-box" style={{ textAlign: 'center', gap: '12px' }}>
                  <span className="admin-cell-main">No hay dispensaciones registradas para este socio todavía.</span>
                  <Link to="/admin/stock" className="admin-btn admin-btn-dark admin-btn-sm" style={{ width: '100%' }}>
                    Ver Stock del Club →
                  </Link>
                </div>
              }
              renderSlide={(d) => (
                <>
                  <div className="admin-ruta-slide-head">
                    <div className="admin-ruta-slide-top">
                      <span className="admin-ruta-remito-code">{d.remito}</span>
                      <span className="admin-pill admin-pill-green">✔ {d.estado}</span>
                    </div>
                    <span className="admin-cell-main">{d.detalle}</span>
                    <span className="admin-cell-sub">{d.fecha}</span>
                  </div>

                  <div className="admin-ruta-slide-body">
                    <div className="admin-ruta-slide-row">
                      <span className="admin-ruta-slide-lbl">Detalle</span>
                      <span className="admin-cell-sub" style={{ color: 'var(--ink)' }}>
                        {d.sub}
                      </span>
                    </div>
                    <div className="admin-ruta-slide-row">
                      <span className="admin-ruta-slide-lbl">Lote &amp; Laboratorio</span>
                      <span className="admin-cell-main" style={{ color: 'var(--accent-ink)' }}>
                        {d.lote}
                      </span>
                      <span className="admin-cell-sub">{d.lab}</span>
                    </div>
                  </div>
                </>
              )}
            />
          ) : (
            <div tabIndex={0} role="region" aria-labelledby="disp-caption" className="admin-table-wrapper">
              <table className="admin-table">
                <caption id="disp-caption">Historial de lotes entregados al socio</caption>
                <thead>
                  <tr>
                    <th>Fecha / Remito</th>
                    <th>Genética &amp; Cantidad</th>
                    <th>Lote</th>
                    <th>Estado</th>
                  </tr>
                </thead>
                <tbody>
                  {socio.dispensaciones.length === 0 ? (
                    <tr>
                      <td colSpan={4}>No hay dispensaciones registradas para este socio todavía.</td>
                    </tr>
                  ) : (
                    socio.dispensaciones.map((d) => (
                      <tr key={d.remito}>
                        <th scope="row">
                          <span className="admin-cell-main">{d.fecha}</span>
                          <span className="admin-cell-sub">Remito {d.remito}</span>
                        </th>
                        <td data-label="Genética">
                          <div>
                            <span className="admin-cell-main">{d.detalle}</span>
                            <span className="admin-cell-sub">{d.sub}</span>
                          </div>
                        </td>
                        <td data-label="Lote">
                          <div>
                            <span className="admin-cell-main" style={{ color: 'var(--accent-ink)' }}>
                              {d.lote}
                            </span>
                            <span className="admin-cell-sub">{d.lab}</span>
                          </div>
                        </td>
                        <td data-label="Estado">
                          <span className="admin-pill admin-pill-green">✔ {d.estado}</span>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          )}
        </section>

        {/* Fila 2 Columna 1: Membresía & Cupo Mensual */}
        <section
          className="admin-card"
          aria-labelledby={isCompactLayout ? 'tab-socio-cupo' : 'membresia-title'}
          role={isCompactLayout ? 'tabpanel' : undefined}
          hidden={isCompactLayout && mobileSection !== 'CUPO'}
        >
          <div className="admin-card-head admin-card-head-mobile-center">
            <div>
              <p className="admin-eyebrow">Cupo Noviembre</p>
              <h2 id="membresia-title" className="admin-card-title">
                {socio.planNombre}
              </h2>
            </div>
            <button
              type="button"
              className="admin-btn admin-btn-outline admin-btn-sm"
              onClick={() => {
                setPlanSeleccionado(socio.planNombre);
                setModalPlanOpen(true);
              }}
            >
              Cambiar de Plan
            </button>
          </div>

          <div className="admin-info-box" style={{ gap: '10px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '8px' }}>
              <span className="admin-info-val">
                Flores Secas Dispensadas: {socio.cupoUsadoGramos} g de {socio.planTopeGramos} g incluidos
              </span>
              <span style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--accent-ink)' }}>
                Restan {restantesPlan} g incluidos (máx. 40 g por traslado)
              </span>
            </div>
            <div className="admin-progress-track" aria-label={`Cupo utilizado ${cupoPorcentaje}%`}>
              <div className="admin-progress-fill" style={{ '--progress': cupoPorcentaje / 100 }} />
            </div>
            <span className="admin-info-sub">
              Extractos: {socio.goterosRetirados} / {socio.goterosIncluidos} Gotero 30ml • Logística CABA:{' '}
              {socio.enviosUsados} / {socio.enviosIncluidos} envíos bonificados
            </span>
          </div>

          <div className="admin-row-card">
            <div>
              <span className="admin-cell-main">Cuota Social Noviembre 2026</span>
              <span className="admin-cell-sub">
                Aporte Sostenimiento de Cultivo: ${socio.cuotaMonto.toLocaleString('es-AR')} ARS •{' '}
                {socio.cuotaComprobante}
              </span>
            </div>
            {socio.cuotaEstado === 'ABONADO' ? (
              <span className="admin-pill admin-pill-green">✔ Abonado</span>
            ) : (
              <button
                type="button"
                className="admin-btn admin-btn-dark admin-btn-sm"
                onClick={() => registrarPagoSocio(socio.id)}
              >
                Registrar Pago
              </button>
            )}
          </div>
        </section>

        {/* Fila 2 Columna 2: Bitácora Clínica & Auditoría + Link a 25B */}
        <section
          className="admin-card"
          aria-labelledby={isCompactLayout ? 'tab-socio-notas' : 'bit-title'}
          role={isCompactLayout ? 'tabpanel' : undefined}
          hidden={isCompactLayout && mobileSection !== 'NOTAS'}
        >
          <div className="admin-card-head admin-card-head-mobile-center">
            <div>
              <p className="admin-eyebrow">Observaciones del equipo</p>
              <h2 id="bit-title" className="admin-card-title">
                Últimas notas
              </h2>
            </div>
            {!isCompactLayout && (
              <button
                type="button"
                className="admin-btn admin-btn-outline admin-btn-sm"
                onClick={() => setModalNotaOpen(true)}
              >
                + Agregar Nota
              </button>
            )}
          </div>

          {isCompactLayout ? (
            <MobileCardCarousel
              items={socio.bitacora}
              getKey={(nota) => nota.id}
              getSlideLabel={getNotaSlideLabel}
              carouselLabel="Notas en bitácora del socio"
              headerLeft={
                socio.bitacora.length > 0 ? (
                  <button
                    type="button"
                    className="admin-btn admin-btn-outline admin-btn-sm"
                    onClick={() => setModalNotaOpen(true)}
                  >
                    + Agregar Nota
                  </button>
                ) : null
              }
              emptyContent={
                <div className="admin-info-box" style={{ textAlign: 'center', gap: '12px' }}>
                  <span className="admin-cell-main">No hay notas cargadas todavía.</span>
                  <button
                    type="button"
                    className="admin-btn admin-btn-outline admin-btn-sm"
                    style={{ width: '100%' }}
                    onClick={() => setModalNotaOpen(true)}
                  >
                    + Agregar Nota
                  </button>
                </div>
              }
              renderSlide={(nota) => (
                <>
                  <div className="admin-ruta-slide-head">
                    <div className="admin-ruta-slide-top">
                      <span className="admin-ruta-remito-code">{nota.categoria}</span>
                      <span className="admin-pill admin-pill-cream">{nota.fecha}</span>
                    </div>
                    <span className="admin-cell-main">{nota.firmante}</span>
                  </div>
                  <div className="admin-ruta-slide-body">
                    <p style={{ fontSize: '0.86rem', color: 'var(--ink)', lineHeight: 1.55 }}>
                      “{nota.detalle}”
                    </p>
                  </div>
                </>
              )}
            />
          ) : (
            socio.bitacora.slice(0, 2).map((nota) => (
              <article key={nota.id} className="admin-info-box" style={{ gap: '6px' }}>
                <span className="admin-cell-main">
                  {nota.firmante} • {nota.fecha} ({nota.categoria})
                </span>
                <p style={{ fontSize: '0.85rem', color: 'var(--ink-muted)', lineHeight: 1.5 }}>
                  “{nota.detalle}”
                </p>
              </article>
            ))
          )}

          <div
            style={{
              display: 'flex',
              justifyContent: isCompactLayout ? 'center' : 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: '8px',
              marginBlockStart: 'auto',
            }}
          >
            {!isCompactLayout && (
              <span className="admin-info-sub">
                Mostrando {Math.min(2, socio.bitacora.length)} de {socio.bitacora.length} notas en legajo
              </span>
            )}
            <Link
              to={`/admin/socios/${socio.id}/bitacora`}
              className={isCompactLayout ? 'admin-btn admin-btn-dark admin-btn-sm' : 'admin-breadcrumb'}
              style={isCompactLayout ? { width: '100%' } : { fontSize: '0.78rem' }}
            >
              VER HISTORIAL COMPLETO ({socio.bitacora.length}) →
            </Link>
          </div>
        </section>
      </div>

      {/* Modal Cambiar Plan */}
      <AdminDialog open={modalPlanOpen} onClose={() => setModalPlanOpen(false)} title="Cambiar Plan de Membresía">
        <form onSubmit={handlePlanSubmit} className="admin-form-grid">
          <div className="admin-field admin-field-full">
            <label htmlFor="select-plan" className="admin-label">
              Seleccioná la nueva membresía mensual
            </label>
            <select
              id="select-plan"
              className="admin-select"
              value={planSeleccionado}
              onChange={(e) => setPlanSeleccionado(e.target.value)}
            >
              {MEMBERSHIP_PLANS.map((pl) => (
                <option key={pl.id} value={pl.nombre}>
                  {pl.nombre} (${pl.precio.toLocaleString('es-AR')} / mes)
                </option>
              ))}
            </select>
          </div>
          <div className="admin-dialog-actions">
            <button type="button" className="admin-btn admin-btn-outline" onClick={() => setModalPlanOpen(false)}>
              Cancelar
            </button>
            <button type="submit" className="admin-btn admin-btn-gold">
              Guardar Plan
            </button>
          </div>
        </form>
      </AdminDialog>

      {/* Modal Agregar Nota */}
      <AdminDialog open={modalNotaOpen} onClose={() => setModalNotaOpen(false)} title="Nueva Nota en Bitácora del Socio">
        <form onSubmit={handleNotaSubmit} className="admin-form-grid">
          <div className="admin-field">
            <label htmlFor="nota-cat" className="admin-label">
              Categoría
            </label>
            <select
              id="nota-cat"
              className="admin-select"
              value={nuevaNota.categoria}
              onChange={(e) => setNuevaNota((p) => ({ ...p, categoria: e.target.value }))}
            >
              <option value="Clínica">Seguimiento Clínico</option>
              <option value="Legal ONG">Auditoría Legal ONG</option>
              <option value="Admin / Cuota">Administrativa / Cuota</option>
            </select>
          </div>
          <div className="admin-field">
            <label htmlFor="nota-firm" className="admin-label">
              Firmante
            </label>
            <input
              id="nota-firm"
              type="text"
              className="admin-input"
              required
              value={nuevaNota.firmante}
              onChange={(e) => setNuevaNota((p) => ({ ...p, firmante: e.target.value }))}
            />
          </div>
          <div className="admin-field admin-field-full">
            <label htmlFor="nota-det" className="admin-label">
              Evolución Médica u Observación *
            </label>
            <textarea
              id="nota-det"
              className="admin-textarea"
              required
              placeholder="Describí la respuesta terapéutica, ajuste de dosis o validación legal..."
              value={nuevaNota.detalle}
              onChange={(e) => setNuevaNota((p) => ({ ...p, detalle: e.target.value }))}
            />
          </div>
          <div className="admin-dialog-actions">
            <button type="button" className="admin-btn admin-btn-outline" onClick={() => setModalNotaOpen(false)}>
              Cancelar
            </button>
            <button type="submit" className="admin-btn admin-btn-gold">
              Guardar Nota ✔
            </button>
          </div>
        </form>
      </AdminDialog>
    </AdminShell>
  );
}
