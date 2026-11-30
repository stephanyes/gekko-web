import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import AdminShell from '../../components/AdminShell';
import AdminPagination from '../../components/AdminPagination';
import { useAdmin } from '../../data/adminContext';

const AUDIT_PER_PAGE = 8;

function getCategoriaMeta(accion = '') {
  if (accion.includes('PRESENCIAL_CLUB')) {
    return { categoria: 'CLUB', label: 'Firma en Club', cls: 'admin-pill-warn' };
  }
  if (accion.includes('CONTRATO') || accion.includes('DOCUMENTO') || accion.includes('FIRMA')) {
    return { categoria: 'CONTRATOS', label: 'Contrato / Doc.', cls: 'admin-pill-blue' };
  }
  if (accion.includes('REPROCANN') || accion.includes('AUDITORIA')) {
    return { categoria: 'REPROCANN', label: 'REPROCANN / Audit.', cls: 'admin-pill-green' };
  }
  return { categoria: 'OPERATIVO', label: 'Operativo / Socio', cls: 'admin-pill-cream' };
}

export default function AdminAuditoria() {
  const { auditLogs, notify } = useAdmin();
  const [filtro, setFiltro] = useState('TODOS');
  const [busqueda, setBusqueda] = useState('');
  const [pagina, setPagina] = useState(1);

  const resumen = useMemo(() => {
    const club = auditLogs.filter((l) => l.accion.includes('PRESENCIAL_CLUB')).length;
    const contratos = auditLogs.filter(
      (l) => l.accion.includes('CONTRATO') || l.accion.includes('DOCUMENTO') || l.accion.includes('FIRMA')
    ).length;
    const reprocann = auditLogs.filter(
      (l) => l.accion.includes('REPROCANN') || l.accion.includes('AUDITORIA')
    ).length;
    return { total: auditLogs.length, club, contratos, reprocann };
  }, [auditLogs]);

  const logsFiltrados = useMemo(() => {
    const q = busqueda.trim().toLowerCase();
    return auditLogs.filter((log) => {
      const meta = getCategoriaMeta(log.accion);
      if (filtro === 'CLUB' && meta.categoria !== 'CLUB') return false;
      if (filtro === 'CONTRATOS' && meta.categoria !== 'CONTRATOS' && meta.categoria !== 'CLUB') return false;
      if (filtro === 'REPROCANN' && meta.categoria !== 'REPROCANN') return false;
      if (filtro === 'OPERATIVO' && meta.categoria !== 'OPERATIVO') return false;
      if (!q) return true;
      return (
        log.detalle.toLowerCase().includes(q) ||
        log.actor.toLowerCase().includes(q) ||
        log.accion.toLowerCase().includes(q) ||
        log.entidadId.toLowerCase().includes(q)
      );
    });
  }, [auditLogs, filtro, busqueda]);

  const totalPages = Math.max(1, Math.ceil(logsFiltrados.length / AUDIT_PER_PAGE));
  const paginaSegura = Math.min(pagina, totalPages);
  const logsPaginados = logsFiltrados.slice(
    (paginaSegura - 1) * AUDIT_PER_PAGE,
    paginaSegura * AUDIT_PER_PAGE
  );

  return (
    <AdminShell>
      <section className="admin-banner">
        <div className="admin-banner-info">
          <Link to="/admin" className="admin-breadcrumb">
            ← Volver al Padrón
          </Link>
          <h1 className="admin-title">Auditoría &amp; Trazabilidad Inmutable</h1>
          <p className="admin-subtitle">
            Registro cronológico de firmas digitales o presenciales en el club, cambios de estado, alertas REPROCANN y movimientos críticos.
          </p>
        </div>
        <div className="admin-banner-actions">
          <Link to="/admin/contratos" className="admin-btn admin-btn-outline">
            Ir a Contratos →
          </Link>
          <button
            type="button"
            className="admin-btn admin-btn-primary"
            onClick={() => notify(`Log auditado exportado (${logsFiltrados.length} eventos)`)}
          >
            Exportar Log (CSV)
          </button>
        </div>
      </section>

      <section className="admin-kpi-grid" aria-label="Resumen de auditoría">
        <article className="admin-kpi-card is-featured">
          <div className="admin-kpi-top">
            <span className="admin-kpi-label">Eventos Registrados</span>
            <span className="admin-pill admin-pill-blue">Inmutable</span>
          </div>
          <div className="admin-kpi-value">{resumen.total}</div>
          <p className="admin-kpi-sub">Historial completo del sistema</p>
        </article>

        <article className="admin-kpi-card">
          <div className="admin-kpi-top">
            <span className="admin-kpi-label">Firmas Presenciales Club</span>
            <span className="admin-pill admin-pill-warn">Sede Palermo</span>
          </div>
          <div className="admin-kpi-value is-tone-amber">
            {resumen.club}
          </div>
          <p className="admin-kpi-sub">Escaneos o fotos cargados en sede</p>
        </article>

        <article className="admin-kpi-card">
          <div className="admin-kpi-top">
            <span className="admin-kpi-label">Contratos &amp; Delegaciones</span>
            <span className="admin-pill admin-pill-blue">Legal ONG</span>
          </div>
          <div className="admin-kpi-value">{resumen.contratos}</div>
          <p className="admin-kpi-sub">Emisiones, envíos y archivos</p>
        </article>

        <article className="admin-kpi-card">
          <div className="admin-kpi-top">
            <span className="admin-kpi-label">REPROCANN &amp; Reportes</span>
            <span className="admin-pill admin-pill-green">Ley 27.350</span>
          </div>
          <div className="admin-kpi-value is-tone-green">
            {resumen.reprocann}
          </div>
          <p className="admin-kpi-sub">Alertas y exportaciones auditadas</p>
        </article>
      </section>

      <section className="admin-card" aria-labelledby="audit-log-table-title">
        <div className="admin-padron-header-bar">
          <h2 id="audit-log-table-title" className="admin-card-title">
            Log de Auditoría ({logsFiltrados.length})
          </h2>

          <div className="admin-tabs" role="group" aria-label="Filtrar eventos de auditoría">
            {[
              { id: 'TODOS', label: 'Todos' },
              { id: 'CONTRATOS', label: 'Contratos y Firmas' },
              { id: 'CLUB', label: 'Firmados en Club' },
              { id: 'REPROCANN', label: 'REPROCANN' },
              { id: 'OPERATIVO', label: 'Operativo / Socios' },
            ].map((t) => (
              <button
                key={t.id}
                type="button"
                className="admin-tab-btn"
                aria-pressed={filtro === t.id}
                onClick={() => {
                  setFiltro(t.id);
                  setPagina(1);
                }}
              >
                {t.label}
              </button>
            ))}
          </div>

          <search>
            <form className="admin-search-form" onSubmit={(e) => e.preventDefault()}>
              <label htmlFor="buscar-audit" className="admin-sr-only">
                Buscar evento en auditoría
              </label>
              <input
                id="buscar-audit"
                type="search"
                className="admin-input"
                placeholder="Buscar actor, #GK, detalle..."
                value={busqueda}
                onChange={(e) => {
                  setBusqueda(e.target.value);
                  setPagina(1);
                }}
              />
            </form>
          </search>
        </div>

        <div tabIndex={0} role="region" aria-labelledby="audit-caption" className="admin-table-wrapper">
          <table className="admin-table">
            <caption id="audit-caption">Registro histórico de eventos auditados del club</caption>
            <thead>
              <tr>
                <th>Evento &amp; Fecha</th>
                <th>Categoría / Acción</th>
                <th>Actor Responsable</th>
                <th>Entidad</th>
                <th>Detalle</th>
              </tr>
            </thead>
            <tbody>
              {logsPaginados.length === 0 ? (
                <tr>
                  <td colSpan={5}>No hay eventos de auditoría que coincidan con el filtro aplicado.</td>
                </tr>
              ) : (
                logsPaginados.map((log) => {
                  const meta = getCategoriaMeta(log.accion);
                  const gkMatch = `${log.entidadId} ${log.detalle}`.match(/GK-\d+/);
                  return (
                    <tr key={log.id}>
                      <th scope="row">
                        <span className="admin-cell-main">{log.id}</span>
                        <span className="admin-cell-sub">{log.fechaHora}</span>
                      </th>
                      <td data-label="Categoría">
                        <span className={`admin-pill ${meta.cls}`}>{meta.label}</span>
                        <span className="admin-cell-sub">{log.accion}</span>
                      </td>
                      <td data-label="Actor">
                        <span className="admin-cell-main">{log.actor}</span>
                        <span className="admin-cell-sub">{log.actorRol || 'ADMIN'}</span>
                      </td>
                      <td data-label="Entidad">
                        {gkMatch ? (
                          <Link to={`/admin/socios/${gkMatch[0]}`} className="admin-btn admin-btn-outline admin-btn-sm">
                            {log.entidadId} →
                          </Link>
                        ) : (
                          <span className="admin-cell-main">{log.entidadId}</span>
                        )}
                      </td>
                      <td data-label="Detalle">
                        <span className="admin-audit-text">{log.detalle}</span>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        <AdminPagination
          totalItems={logsFiltrados.length}
          pageSize={AUDIT_PER_PAGE}
          currentPage={paginaSegura}
          onPageChange={setPagina}
          itemLabel="eventos"
        />
      </section>

      <footer className="admin-footer-legal-strip">
        <span>Registro de auditoría inmutable para control interno e inspecciones</span>
        <span>
          Asesoría Jurídica:{' '}
          <a href="https://palominoyasociados.com.ar/" target="_blank" rel="noopener noreferrer">
            Palomino y Asociados ↗
          </a>
        </span>
      </footer>
    </AdminShell>
  );
}
