import { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import AdminShell from '../../components/AdminShell';
import { ObligacionesReprocannPanel } from './AdminObligacionesReprocann';
import AdminDialog from '../../components/AdminDialog';
import AdminPagination from '../../components/AdminPagination';
import { GlossaryHint } from '../../components/AdminGlossary';
import ReprocannCredentialCard from '../../components/ReprocannCredentialCard';
import { useAdmin } from '../../data/adminContext';
import { RES_1780_TEMPLATES } from '../../data/res1780Templates';

const REPRO_PER_PAGE = 5;
const HISTORIAL_PER_PAGE = 3;
const RES_1780_ALL_TEMPLATES = Object.values(RES_1780_TEMPLATES);

function getVentanaBadge(socio) {
  if (socio.reprocannEstado === 'SIN_CARGAR') {
    return { label: 'SIN CARGAR', cls: 'admin-pill-cream' };
  }
  if (socio.reprocannEstado === 'VENCIDO' || socio.reprocannDiasRestantes <= 0) {
    return { label: 'VENCIDO / SIN VIGENCIA', cls: 'admin-pill-danger' };
  }
  if (socio.reprocannEstado === 'EN_PROCESO') {
    return { label: 'EN PROCESO', cls: 'admin-pill-blue' };
  }
  if (socio.reprocannDiasRestantes <= 7) {
    return { label: `Vence en ${socio.reprocannDiasRestantes} d (crítico)`, cls: 'admin-pill-danger' };
  }
  if (socio.reprocannDiasRestantes <= 15) {
    return { label: `Vence en ${socio.reprocannDiasRestantes} d (próximo)`, cls: 'admin-pill-warn' };
  }
  if (socio.reprocannDiasRestantes <= 30) {
    return { label: `Vence en ${socio.reprocannDiasRestantes} d (preventivo)`, cls: 'admin-pill-blue' };
  }
  return { label: 'APROBADO', cls: 'admin-pill-green' };
}

export default function AdminReprocann() {
  const {
    socios,
    auditReportTemplate,
    actualizarTemplateAuditoria,
    exportarReporteAuditoria,
    exportarReporteConsolidadoReprocann,
    registrarRenovacionReprocann,
    enviarAlertaReprocann,
  } = useAdmin();

  const [seccionActiva, setSeccionActiva] = useState('SEGUIMIENTO'); // SEGUIMIENTO | AUDITORIA
  const [ventana, setVentana] = useState('TODOS');
  const [paginaTabla, setPaginaTabla] = useState(1);
  const [paginaHistorial, setPaginaHistorial] = useState(1);
  const [socioActivoId, setSocioActivoId] = useState(() => socios[2]?.id || socios[0]?.id || 'GK-0142');
  const [modalOpen, setModalOpen] = useState(false);
  const [renovacionForm, setRenovacionForm] = useState({
    codigo: '',
    numeroExpediente: '',
    fechaEmision: 'Hoy',
    venceEl: 'Nov 2027',
    estado: 'EN_PROCESO',
    notas: '',
  });

  const kpis = useMemo(() => {
    const d7 = socios.filter((s) => s.reprocannDiasRestantes > 0 && s.reprocannDiasRestantes <= 7).length;
    const d15 = socios.filter((s) => s.reprocannDiasRestantes > 0 && s.reprocannDiasRestantes <= 15).length;
    const d30 = socios.filter((s) => s.reprocannDiasRestantes > 0 && s.reprocannDiasRestantes <= 30).length;
    const enProc = socios.filter(
      (s) => s.reprocannEstado === 'EN_PROCESO' || s.reprocannEstado === 'VENCIDO' || s.reprocannDiasRestantes <= 0
    ).length;
    return { d7, d15, d30, enProc };
  }, [socios]);

  const sociosFiltrados = useMemo(() => {
    return socios.filter((s) => {
      if (ventana === '7D') return s.reprocannDiasRestantes > 0 && s.reprocannDiasRestantes <= 7;
      if (ventana === '15D') return s.reprocannDiasRestantes > 0 && s.reprocannDiasRestantes <= 15;
      if (ventana === '30D') return s.reprocannDiasRestantes > 0 && s.reprocannDiasRestantes <= 30;
      if (ventana === 'PROCESO') {
        return s.reprocannEstado === 'EN_PROCESO' || s.reprocannEstado === 'VENCIDO' || s.reprocannDiasRestantes <= 0;
      }
      return true;
    });
  }, [socios, ventana]);

  const socioSeleccionado = socios.find((s) => s.id === socioActivoId) || sociosFiltrados[0] || socios[0];

  const totalPagTabla = Math.max(1, Math.ceil(sociosFiltrados.length / REPRO_PER_PAGE));
  const pagTablaSegura = Math.min(paginaTabla, totalPagTabla);
  const sociosPaginados = sociosFiltrados.slice(
    (pagTablaSegura - 1) * REPRO_PER_PAGE,
    pagTablaSegura * REPRO_PER_PAGE
  );

  const historialCompleto = socioSeleccionado?.reprocannHistorial || [];
  const totalPagHist = Math.max(1, Math.ceil(historialCompleto.length / HISTORIAL_PER_PAGE));
  const pagHistSegura = Math.min(paginaHistorial, totalPagHist);
  const historialPaginado = historialCompleto.slice(
    (pagHistSegura - 1) * HISTORIAL_PER_PAGE,
    pagHistSegura * HISTORIAL_PER_PAGE
  );

  const abrirRenovacion = (socio) => {
    setSocioActivoId(socio.id);
    setRenovacionForm({
      codigo: socio.reprocannCodigo || '',
      numeroExpediente: socio.reprocannExpediente || '#EXP-2026-',
      fechaEmision: 'Hoy',
      venceEl: 'Nov 2027',
      estado: 'EN_PROCESO',
      notas: '',
    });
    setModalOpen(true);
  };

  const handleRenovacionSubmit = (e) => {
    e.preventDefault();
    if (!socioSeleccionado) return;
    registrarRenovacionReprocann(socioSeleccionado.id, renovacionForm);
    setModalOpen(false);
  };

  const [searchParams, setSearchParams] = useSearchParams();
  const [reproTab, setReproTab] = useState(() =>
    searchParams.get('tab') === 'obligaciones' ? 'OBLIGACIONES' : 'CREDENCIALES',
  );

  return (
    <AdminShell>
      <section className="admin-banner">
        <div className="admin-banner-info">
          <Link to="/admin" className="admin-breadcrumb">
            ← Volver a Asociados
          </Link>
          <h1 className="admin-title">
            REPROCANN — Credenciales y Obligaciones
            <GlossaryHint termKey="REPROCANN" />
          </h1>
          <p className="admin-subtitle">
            Vencimientos de credenciales, vinculación y calendario de DDJJ / Informes Res. 1780.
          </p>
        </div>
        {reproTab === 'CREDENCIALES' && (
          <div className="admin-banner-actions">
            <button type="button" className="admin-btn admin-btn-primary" onClick={exportarReporteAuditoria}>
              Exportar Reporte Auditoría (CSV)
            </button>
          </div>
        )}
      </section>

      <div className="admin-tabs" role="tablist" aria-label="Vistas de REPROCANN">
        <button
          type="button"
          role="tab"
          aria-selected={reproTab === 'CREDENCIALES'}
          className="admin-tab-btn"
          onClick={() => {
            setReproTab('CREDENCIALES');
            setSearchParams({});
          }}
        >
          Credenciales &amp; Vinculación
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={reproTab === 'OBLIGACIONES'}
          className="admin-tab-btn"
          onClick={() => {
            setReproTab('OBLIGACIONES');
            setSearchParams({ tab: 'obligaciones' });
          }}
        >
          Obligaciones DDJJ &amp; Res. 1780
        </button>
      </div>

      {reproTab === 'OBLIGACIONES' ? (
        <ObligacionesReprocannPanel embedded />
      ) : (
        <>

      <section className="admin-kpi-grid" aria-label="Indicadores de vencimientos REPROCANN">
        <article className="admin-kpi-card">
          <div className="admin-kpi-top">
            <span className="admin-kpi-label">Vencen en 7 días o menos</span>
            <span className="admin-pill admin-pill-danger">Urgente</span>
          </div>
          <div className="admin-kpi-value" style={{ color: '#DC2626' }}>
            {kpis.d7}
          </div>
          <p className="admin-kpi-sub">Aviso prioritario a paciente y médico</p>
        </article>

        <article className="admin-kpi-card is-featured">
          <div className="admin-kpi-top">
            <span className="admin-kpi-label">Vencen en 15 días o menos</span>
            <span className="admin-pill admin-pill-warn">Seguimiento</span>
          </div>
          <div className="admin-kpi-value">{kpis.d15}</div>
          <p className="admin-kpi-sub">Ventana recomendada de re-autorización</p>
        </article>

        <article className="admin-kpi-card">
          <div className="admin-kpi-top">
            <span className="admin-kpi-label">Vencen en 30 días o menos</span>
            <span className="admin-pill admin-pill-blue">Preventivo</span>
          </div>
          <div className="admin-kpi-value" style={{ color: '#2563EB' }}>
            {kpis.d30}
          </div>
          <p className="admin-kpi-sub">Primer recordatorio automático</p>
        </article>

        <article className="admin-kpi-card">
          <div className="admin-kpi-top">
            <span className="admin-kpi-label">En proceso / Sin vigencia</span>
            <span className="admin-pill admin-pill-cream">Trámite</span>
          </div>
          <div className="admin-kpi-value">{kpis.enProc}</div>
          <p className="admin-kpi-sub">Con seguimiento de expediente</p>
        </article>
      </section>

      <div className="admin-tabs" role="tablist" aria-label="Vistas del módulo REPROCANN">
        <button
          type="button"
          role="tab"
          aria-selected={seccionActiva === 'SEGUIMIENTO'}
          aria-pressed={seccionActiva === 'SEGUIMIENTO'}
          className="admin-tab-btn"
          onClick={() => setSeccionActiva('SEGUIMIENTO')}
        >
          Seguimiento &amp; Vencimientos ({socios.length})
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={seccionActiva === 'AUDITORIA'}
          aria-pressed={seccionActiva === 'AUDITORIA'}
          className="admin-tab-btn"
          onClick={() => setSeccionActiva('AUDITORIA')}
        >
          Modelos Res. 1780/2025 &amp; Auditoría ({RES_1780_ALL_TEMPLATES.length})
        </button>
      </div>

      {seccionActiva === 'SEGUIMIENTO' ? (
      <div className="admin-grid-split-wide">
        <section className="admin-card" aria-labelledby="repro-table-title">
          <div className="admin-card-head">
            <div>
              <h2 id="repro-table-title" className="admin-card-title">
                Seguimiento por ventana de vencimiento ({sociosFiltrados.length})
              </h2>
            </div>
            <div className="admin-tabs" role="group" aria-label="Filtrar por ventana REPROCANN">
              {[
                { id: 'TODOS', label: 'Todos' },
                { id: '7D', label: `7 días o menos (${kpis.d7})` },
                { id: '15D', label: `15 días o menos (${kpis.d15})` },
                { id: '30D', label: `30 días o menos (${kpis.d30})` },
                { id: 'PROCESO', label: `En proceso / Sin vigencia (${kpis.enProc})` },
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  className="admin-tab-btn"
                  aria-pressed={ventana === tab.id}
                  onClick={() => {
                    setVentana(tab.id);
                    setPaginaTabla(1);
                  }}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          <div
            tabIndex={0}
            role="region"
            aria-labelledby="repro-caption"
            className="admin-table-wrapper admin-table-stable"
          >
            <table className="admin-table admin-table-fixed">
              <caption id="repro-caption">Estado de certificados REPROCANN y expedientes</caption>
              <colgroup>
                <col style={{ width: '30%' }} />
                <col style={{ width: '28%' }} />
                <col style={{ width: '23%' }} />
                <col style={{ width: '19%' }} />
              </colgroup>
              <thead>
                <tr>
                  <th>Paciente</th>
                  <th>Expediente &amp; Vigencia</th>
                  <th>Estado / Ventana</th>
                  <th style={{ textAlign: 'center' }}>Acciones</th>
                </tr>
              </thead>
              <tbody>
                {sociosPaginados.length === 0 ? (
                  <tr>
                    <td colSpan={4}>No hay pacientes dentro de esta ventana de vencimiento.</td>
                  </tr>
                ) : (
                  sociosPaginados.map((s) => {
                    const badge = getVentanaBadge(s);
                    const isSelected = socioSeleccionado?.id === s.id;
                    const daysHint = s.reprocannDiasRestantes <= 7 ? 7 : s.reprocannDiasRestantes <= 15 ? 15 : 30;
                    return (
                      <tr
                        key={s.id}
                        className={`admin-clickable-row ${isSelected ? 'is-selected-row' : ''}`}
                      >
                        <th scope="row">
                          <button
                            type="button"
                            className="admin-row-select-btn"
                            onClick={() => {
                              setSocioActivoId(s.id);
                              setPaginaHistorial(1);
                            }}
                          >
                            <span
                              className="admin-cell-main"
                              style={{ display: 'inline-flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}
                            >
                              <span>{s.nombre}</span>
                              <span className="admin-repro-id-chip">#{s.id}</span>
                            </span>
                            <span className="admin-cell-sub">{s.medico || 'Sin médico asignado'}</span>
                          </button>
                        </th>
                        <td data-label="Expediente">
                          <span className="admin-cell-main">{s.reprocannExpediente || 'Sin expediente'}</span>
                          <span className="admin-cell-sub">
                            Emitido: {s.reprocannFechaEmision || '—'}
                          </span>
                          <span className="admin-cell-sub">
                            Vence: {s.reprocannVence || '—'}
                          </span>
                        </td>
                        <td data-label="Estado">
                          <span className={`admin-pill ${badge.cls}`} style={{ whiteSpace: 'nowrap' }}>
                            {badge.label}
                          </span>
                        </td>
                        <td data-label="Acciones" style={{ textAlign: 'center' }}>
                          <div className="admin-repro-actions">
                            <button
                              type="button"
                              className="admin-btn admin-btn-amber admin-btn-sm"
                              onClick={() => enviarAlertaReprocann(s.id, daysHint)}
                            >
                              Avisar
                            </button>
                            <button
                              type="button"
                              className="admin-btn admin-btn-outline admin-btn-sm"
                              onClick={() => abrirRenovacion(s)}
                            >
                              Renovar
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>

          <AdminPagination
            totalItems={sociosFiltrados.length}
            pageSize={REPRO_PER_PAGE}
            currentPage={pagTablaSegura}
            onPageChange={setPaginaTabla}
            itemLabel="trámites REPROCANN"
          />
        </section>

        <div className="portal-col-stack">
          {socioSeleccionado && (
            <section className="admin-card" aria-labelledby="preview-cred-repro-title">
              <div className="admin-card-head" style={{ marginBottom: 12 }}>
                <div>
                  <p className="admin-eyebrow">Referencia visual REPROCANN</p>
                  <h2 id="preview-cred-repro-title" className="admin-card-title">
                    Credencial del socio
                  </h2>
                </div>
                <span className="admin-pill admin-pill-blue">Frente / Dorso</span>
              </div>
              <ReprocannCredentialCard
                compact
                nombre={socioSeleccionado.nombre}
                dni={socioSeleccionado.dni || 'Protegido'}
                ubicacion={`CABA / ${String(socioSeleccionado.barrio || 'SEDE ONG').toUpperCase()}`}
                domicilio={socioSeleccionado.domicilio || 'Asociación Civil Gekko · Sede registrada'}
                codigoPostal="CABA"
                idTramite={socioSeleccionado.reprocannCodigo || socioSeleccionado.reprocannExpediente || 'Pendiente'}
                fechaEmision={socioSeleccionado.reprocannFechaEmision || '—'}
                fechaVencimiento={socioSeleccionado.reprocannVence || 'Pendiente'}
                modalidad="Paciente vinculado a ONG"
                estado={socioSeleccionado.reprocannEstado || 'PENDIENTE'}
              />
            </section>
          )}

          <section className="admin-card" aria-labelledby="historial-repro-title">
            <div className="admin-card-head">
              <div>
                <p className="admin-eyebrow">Historial de renovaciones</p>
                <h2 id="historial-repro-title" className="admin-card-title">
                  {socioSeleccionado ? socioSeleccionado.nombre : 'Seleccioná un paciente'}
                </h2>
              </div>
              {socioSeleccionado && (
                <button
                  type="button"
                  className="admin-btn admin-btn-primary admin-btn-sm"
                  onClick={() => abrirRenovacion(socioSeleccionado)}
                >
                  + Registrar trámite
                </button>
              )}
            </div>

            {socioSeleccionado && (
              <>
                <div className="admin-audit-list admin-audit-list-stable">
                  {historialPaginado.length === 0 ? (
                    <div className="admin-row-card">
                      <span className="admin-cell-sub">Sin renovaciones registradas todavía.</span>
                    </div>
                  ) : (
                    historialPaginado.map((item) => (
                      <article key={item.id} className="admin-audit-item">
                        <span className="admin-audit-meta">
                          {item.fecha} • {item.expediente} ({item.estado})
                        </span>
                        <span className="admin-audit-text">{item.detalle}</span>
                      </article>
                    ))
                  )}
                </div>
                <AdminPagination
                  totalItems={historialCompleto.length}
                  pageSize={HISTORIAL_PER_PAGE}
                  currentPage={pagHistSegura}
                  onPageChange={setPaginaHistorial}
                  itemLabel="renovaciones"
                />
              </>
            )}
          </section>
        </div>
      </div>
      ) : (
      <div className="admin-grid-2 admin-repro-auditoria-grid">
        <section className="admin-card" aria-labelledby="res1780-repro-title">
          <div className="admin-card-head" style={{ marginBottom: 6, flexWrap: 'nowrap', alignItems: 'flex-start' }}>
            <div>
              <p className="admin-eyebrow">Ministerio de Salud · Res. 1780/2025</p>
              <h2 id="res1780-repro-title" className="admin-card-title">
                Modelos Oficiales REPROCANN
              </h2>
            </div>
            <Link
              to="/admin/contratos?tab=res1780"
              className="admin-btn admin-btn-outline admin-btn-sm"
              style={{ flexShrink: 0, whiteSpace: 'nowrap' }}
            >
              Dossier (8 pts) →
            </Link>
          </div>
          <p className="admin-cell-sub" style={{ marginBottom: 14 }}>
            Formularios oficiales en blanco para vinculación de pacientes, Dirección Médica y Responsable Técnico de Cultivo.
          </p>
          <div className="admin-repro-tpl-list">
            {RES_1780_ALL_TEMPLATES.map((tpl) => (
              <div key={tpl.id} className="admin-repro-tpl-row">
                <div className="admin-res1780-tpl-info">
                  <span className="admin-repro-tpl-name">{tpl.nombre}</span>
                  <span className="admin-cell-sub">{tpl.nota}</span>
                </div>
                <div className="admin-repro-tpl-btns">
                  <a
                    href={tpl.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="admin-btn admin-btn-outline admin-btn-sm"
                  >
                    Ver PDF ↗
                  </a>
                  <a
                    href={tpl.href}
                    download={tpl.archivo}
                    className="admin-btn admin-btn-primary admin-btn-sm"
                  >
                    Descargar
                  </a>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="admin-template-card" aria-labelledby="audit-template-title">
          <div>
            <span className="admin-pill admin-pill-blue">Exportación para auditoría ONG</span>
            <h2 id="audit-template-title" className="admin-card-title" style={{ marginTop: 10 }}>
              Reporte consolidado REPROCANN (CSV)
            </h2>
            <p className="admin-cell-sub">
              Seleccioná los bloques del padrón e historial que querés incluir en la planilla de auditoría institucional.
            </p>
          </div>

          <div className="admin-check-list">
            <label className="admin-check-item">
              <input
                type="checkbox"
                checked={auditReportTemplate.incluirPadronSemaforo}
                onChange={(e) => actualizarTemplateAuditoria({ incluirPadronSemaforo: e.target.checked })}
              />
              Padrón y semáforo automático por paciente
            </label>
            <label className="admin-check-item">
              <input
                type="checkbox"
                checked={auditReportTemplate.incluirReprocannExpedientes}
                onChange={(e) => actualizarTemplateAuditoria({ incluirReprocannExpedientes: e.target.checked })}
              />
              Certificados REPROCANN y números de expediente
            </label>
            <label className="admin-check-item">
              <input
                type="checkbox"
                checked={auditReportTemplate.incluirContratosArchivados}
                onChange={(e) => actualizarTemplateAuditoria({ incluirContratosArchivados: e.target.checked })}
              />
              Contratos asociativos y delegaciones archivadas
            </label>
            <label className="admin-check-item">
              <input
                type="checkbox"
                checked={auditReportTemplate.incluirHistorialRenovaciones}
                onChange={(e) => actualizarTemplateAuditoria({ incluirHistorialRenovaciones: e.target.checked })}
              />
              Historial de renovaciones y cambios de estado
            </label>
          </div>

          <div className="admin-repro-export-summary">
            <div className="admin-repro-export-stat">
              <span className="admin-repro-export-lbl">Legajos incluidos</span>
              <strong className="admin-repro-export-val">{socios.length} socios</strong>
            </div>
            <div className="admin-repro-export-stat">
              <span className="admin-repro-export-lbl">En proceso / sin vigencia</span>
              <strong className="admin-repro-export-val">{kpis.enProc} trámites</strong>
            </div>
            <div className="admin-repro-export-stat">
              <span className="admin-repro-export-lbl">Bloques activos</span>
              <strong className="admin-repro-export-val">
                {[
                  auditReportTemplate.incluirPadronSemaforo,
                  auditReportTemplate.incluirReprocannExpedientes,
                  auditReportTemplate.incluirContratosArchivados,
                  auditReportTemplate.incluirHistorialRenovaciones,
                ].filter(Boolean).length}{' '}
                / 4 secciones
              </strong>
            </div>
            <div className="admin-repro-export-stat">
              <span className="admin-repro-export-lbl">Formato de salida</span>
              <strong className="admin-repro-export-val">CSV UTF-8 (Excel)</strong>
            </div>
          </div>

          <button
            type="button"
            className="admin-btn admin-btn-dark"
            style={{ marginTop: 'auto' }}
            onClick={exportarReporteConsolidadoReprocann}
          >
            Generar CSV Consolidado REPROCANN
          </button>
        </section>
      </div>
      )}

      <footer className="admin-footer-legal-strip">
        <span>Protocolo de auditoría y resguardo documental Ley 27.350</span>
        <span>
          Respaldo jurídico:{' '}
          <a href="https://palominoyasociados.com.ar/" target="_blank" rel="noopener noreferrer">
            Palomino y Asociados ↗
          </a>
        </span>
      </footer>

      <AdminDialog
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={`Registrar Renovación / Expediente — ${socioSeleccionado?.nombre || ''}`}
      >
        <form onSubmit={handleRenovacionSubmit} className="admin-form-grid">
          <div className="admin-field">
            <label htmlFor="rep-cod" className="admin-label">
              Código REPROCANN
            </label>
            <input
              id="rep-cod"
              type="text"
              className="admin-input"
              required
              value={renovacionForm.codigo}
              onChange={(e) => setRenovacionForm((p) => ({ ...p, codigo: e.target.value }))}
            />
          </div>
          <div className="admin-field">
            <label htmlFor="rep-exp" className="admin-label">
              N° de Expediente *
            </label>
            <input
              id="rep-exp"
              type="text"
              className="admin-input"
              required
              placeholder="#EXP-2026-..."
              value={renovacionForm.numeroExpediente}
              onChange={(e) => setRenovacionForm((p) => ({ ...p, numeroExpediente: e.target.value }))}
            />
          </div>
          <div className="admin-field">
            <label htmlFor="rep-est" className="admin-label">
              Estado del trámite
            </label>
            <select
              id="rep-est"
              className="admin-select"
              value={renovacionForm.estado}
              onChange={(e) => setRenovacionForm((p) => ({ ...p, estado: e.target.value }))}
            >
              <option value="APROBADO">Aprobado (Vigente 1 año)</option>
              <option value="EN_PROCESO">En proceso / Re-autorización</option>
              <option value="VENCIDO">Vencido</option>
            </select>
          </div>
          <div className="admin-field">
            <label htmlFor="rep-vence" className="admin-label">
              Fecha de vencimiento
            </label>
            <input
              id="rep-vence"
              type="text"
              className="admin-input"
              value={renovacionForm.venceEl}
              onChange={(e) => setRenovacionForm((p) => ({ ...p, venceEl: e.target.value }))}
            />
          </div>
          <div className="admin-field admin-field-full">
            <label htmlFor="rep-notas" className="admin-label">
              Observación de renovación
            </label>
            <textarea
              id="rep-notas"
              className="admin-textarea"
              placeholder="Ej: Renovación iniciada 15 días antes del vencimiento..."
              value={renovacionForm.notas}
              onChange={(e) => setRenovacionForm((p) => ({ ...p, notas: e.target.value }))}
            />
          </div>
          <div className="admin-dialog-actions">
            <button type="button" className="admin-btn admin-btn-outline" onClick={() => setModalOpen(false)}>
              Cancelar
            </button>
            <button type="submit" className="admin-btn admin-btn-primary">
              Guardar en Historial
            </button>
          </div>
        </form>
      </AdminDialog>
        </>
      )}
    </AdminShell>
  );
}
