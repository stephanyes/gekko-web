import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import PortalShell from '../../components/PortalShell';
import { useAdmin } from '../../data/adminContext';
import { IS_DEMO_MODE } from '../../utils/siteConfig';
import { toBatchSlug } from '../../utils/formatters';

export default function PortalResumen() {
  const {
    socioActual,
    pedidos,
    lotes,
    contratosDelegaciones,
    hcePorSocio,
    getSemaforoSocio,
    simularCuentaNueva,
    setSimularCuentaNueva,
  } = useAdmin();

  const tienePlan = !simularCuentaNueva && socioActual.planTopeGramos > 0 && Boolean(socioActual.planNombre);
  const reprocannVigente =
    !simularCuentaNueva &&
    socioActual.reprocannEstado === 'APROBADO' &&
    Number(socioActual.reprocannDiasRestantes || 0) > 0;

  const topeGramos = tienePlan ? socioActual.planTopeGramos : 0;
  const usadoGramos = tienePlan ? socioActual.cupoUsadoGramos : 0;
  const cupoRestantePlan = Math.max(0, topeGramos - usadoGramos);
  const cupoPct = topeGramos > 0 ? Math.min(100, Math.round((usadoGramos / topeGramos) * 100)) : 0;
  const enviosRestantes = tienePlan
    ? Math.max(0, socioActual.enviosIncluidos - socioActual.enviosUsados)
    : 0;

  const misDocs = useMemo(
    () => (simularCuentaNueva ? [] : contratosDelegaciones.filter((d) => d.socioId === socioActual.id)),
    [contratosDelegaciones, socioActual.id, simularCuentaNueva]
  );

  const contratoDoc = misDocs.find((d) => d.tipo === 'CONTRATO_ASOCIATIVO') || null;
  const delegacionDoc = misDocs.find((d) => d.tipo === 'DELEGACION_CULTIVO') || null;
  const docsOkCount = misDocs.filter((d) => d.estado === 'FIRMADO' || d.estado === 'ARCHIVADO').length;
  const docsPendCount = misDocs.filter((d) => d.estado === 'GENERADO' || d.estado === 'ENVIADO').length;

  const semaforo = simularCuentaNueva ? 'PENDIENTE' : getSemaforoSocio(socioActual.id);
  const hce = simularCuentaNueva ? null : hcePorSocio[socioActual.id];
  const informesCount = hce?.documentosClinicos?.length || 0;

  const misPedidos = simularCuentaNueva ? [] : pedidos.filter((p) => p.socioId === socioActual.id);
  const ultimoPedido = misPedidos[0] || null;
  const lotesActivos = lotes.filter((l) => l.visiblePortal && l.stockActualGr > 0);

  const firstName = (socioActual.nombre || '').split(' ')[0] || socioActual.nombre;

  return (
    <PortalShell>
      {/* Cabecera clara editorial */}
      <section className="admin-banner">
        <div className="admin-banner-info">
          <span className="portal-eyebrow">MI ESTADO Y DOCUMENTACIÓN</span>
          <div className="admin-title-row">
            <h1 className="admin-title">Hola, {firstName}</h1>
            <span className="admin-tag admin-tag-success">SOCIO #{socioActual.id}</span>
            <span className="admin-tag admin-tag-dark-gold">
              {!tienePlan
                ? 'PLAN PENDIENTE'
                : socioActual.cuotaEstado === 'ABONADO'
                  ? 'CUOTA AL DÍA'
                  : 'CUOTA PENDIENTE'}
            </span>
          </div>
          <p className="admin-subtitle">
            {tienePlan ? socioActual.planNombre : 'Plan pendiente de asignación'} •{' '}
            {reprocannVigente
              ? `REPROCANN Vigente (${socioActual.reprocannDiasRestantes} días)`
              : 'REPROCANN pendiente de validación'}
          </p>
        </div>

        <div className="admin-banner-actions portal-resumen-actions">
          <Link to="/portal/membresia" className="admin-btn admin-btn-ghost-dark">
            Carnet QR
          </Link>
          <Link to="/portal/dispensario" className="admin-btn portal-btn-forest">
            Hacer Nuevo Pedido →
          </Link>
        </div>
      </section>

      {!reprocannVigente && (
        <div className="portal-alert-banner" role="status">
          <div>
            <strong>REPROCANN pendiente o vencido</strong>
            <p className="admin-cell-sub" style={{ color: 'inherit' }}>
              Para confirmar pedidos en el dispensario necesitás un certificado REPROCANN aprobado y vigente.
            </p>
          </div>
          <Link to="/portal/membresia" className="admin-btn admin-btn-outline admin-btn-sm">
            Gestionar REPROCANN →
          </Link>
        </div>
      )}

      {/* Grid principal: Semáforo + Cupo & Accesos rápidos */}
      <div className="portal-v2-grid-home">
        {/* Semáforo de Habilitación */}
        <section className="admin-card" aria-labelledby="semaforo-title">
          <div className="admin-card-head">
            <div>
              <h2 id="semaforo-title" className="admin-card-title">
                Semáforo de Habilitación
              </h2>
              <p className="admin-cell-sub">
                Calculado automáticamente según tu documentación y vigencia legal:
              </p>
            </div>
            <span
              className={`admin-pill ${
                semaforo === 'ACTIVO' && reprocannVigente
                  ? 'admin-pill-green'
                  : semaforo === 'BLOQUEADO'
                    ? 'admin-pill-danger'
                    : 'admin-pill-warn'
              }`}
            >
              {semaforo === 'ACTIVO' && reprocannVigente ? 'ACTIVO' : 'PENDIENTE'}
            </span>
          </div>

          <div className="portal-semaforo-list">
            <div className="portal-semaforo-item">
              <span
                className={`portal-semaforo-check ${
                  contratoDoc && (contratoDoc.estado === 'FIRMADO' || contratoDoc.estado === 'ARCHIVADO')
                    ? 'is-ok'
                    : 'is-warn'
                }`}
                aria-hidden="true"
              >
                {contratoDoc && (contratoDoc.estado === 'FIRMADO' || contratoDoc.estado === 'ARCHIVADO') ? '✓' : '!'}
              </span>
              <span>
                {contratoDoc
                  ? `Contrato Asociativo ${contratoDoc.numeroCorrelativo} (${contratoDoc.estado})`
                  : 'Contrato Asociativo pendiente de generación'}
              </span>
            </div>

            <div className="portal-semaforo-item">
              <span
                className={`portal-semaforo-check ${
                  delegacionDoc && (delegacionDoc.estado === 'FIRMADO' || delegacionDoc.estado === 'ARCHIVADO')
                    ? 'is-ok'
                    : 'is-warn'
                }`}
                aria-hidden="true"
              >
                {delegacionDoc && (delegacionDoc.estado === 'FIRMADO' || delegacionDoc.estado === 'ARCHIVADO')
                  ? '✓'
                  : '!'}
              </span>
              <span>
                {delegacionDoc
                  ? `Delegación de Cultivo ${delegacionDoc.numeroCorrelativo} (${delegacionDoc.estado})`
                  : 'Delegación de Cultivo pendiente de generación'}
              </span>
            </div>

            <div className="portal-semaforo-item">
              <span
                className={`portal-semaforo-check ${reprocannVigente ? 'is-ok' : 'is-danger'}`}
                aria-hidden="true"
              >
                {reprocannVigente ? '✓' : '!'}
              </span>
              <span>
                {reprocannVigente
                  ? `REPROCANN ${socioActual.reprocannCodigo} (Vence ${socioActual.reprocannVence})`
                  : `REPROCANN ${socioActual.reprocannEstado || 'Pendiente'} — Requiere validación`}
              </span>
            </div>
          </div>
        </section>

        {/* Columna derecha: Cupo mensual + 3 accesos rápidos */}
        <div className="portal-col-stack">
          <section className="admin-card" aria-labelledby="cupo-mes-title">
            <div className="admin-card-head">
              <h2 id="cupo-mes-title" className="admin-card-title">
                Cupo disponible este mes
              </h2>
              <span className={`admin-pill ${tienePlan ? 'admin-pill-green' : 'admin-pill-warn'}`}>
                {tienePlan ? `${cupoPct}% usado` : 'Sin plan'}
              </span>
            </div>

            <div className="admin-kpi-value" style={{ color: 'var(--p2-forest)' }}>
              {tienePlan ? `${cupoRestantePlan} g restantes` : 'Pendiente de asignación'}
            </div>
            <p className="admin-cell-sub">
              {tienePlan
                ? `de ${topeGramos} g mensuales • ${enviosRestantes} envío(s) CABA incluido(s) • Máx. 40 g por traslado`
                : 'Administración asignará tu membresía y cupo mensual tras validar tu alta.'}
            </p>
            <div className="admin-progress-track" aria-label={`Cupo utilizado ${cupoPct}%`}>
              <div className="admin-progress-fill" style={{ '--progress': cupoPct / 100 }} />
            </div>
          </section>

          <nav className="portal-quick-links" aria-label="Accesos rápidos del portal">
            <Link to="/portal/documentos" className="portal-quick-link-card">
              <div>
                <span className="admin-cell-main">Mis Contratos y Delegaciones</span>
                <span className="admin-cell-sub">
                  {misDocs.length === 0
                    ? 'Sin documentos emitidos aún'
                    : `${docsOkCount} firmado(s) • ${docsPendCount} pendiente(s) de firma`}
                </span>
              </div>
              <span className="portal-quick-link-arrow" aria-hidden="true">→</span>
            </Link>

            <Link to="/portal/historia-clinica" className="portal-quick-link-card">
              <div>
                <span className="admin-cell-main">Mis Informes Médicos</span>
                <span className="admin-cell-sub">
                  {informesCount > 0
                    ? `${informesCount} documento(s) firmado(s) • Exportación Ley 26.529`
                    : 'Evolución clínica, privacidad y farmacovigilancia'}
                </span>
              </div>
              <span className="portal-quick-link-arrow" aria-hidden="true">→</span>
            </Link>

            <Link to="/portal/historial" className="portal-quick-link-card">
              <div>
                <span className="admin-cell-main">Historial de Pedidos</span>
                <span className="admin-cell-sub">
                  {ultimoPedido
                    ? `Último: ${ultimoPedido.remito} (${ultimoPedido.estado}) • Remitos QR`
                    : 'Remitos QR descargables bajo Ley 27.350'}
                </span>
              </div>
              <span className="portal-quick-link-arrow" aria-hidden="true">→</span>
            </Link>
          </nav>
        </div>
      </div>

      {/* Variedades disponibles hoy */}
      <section className="admin-card" aria-labelledby="lotes-disponibles-title">
        <div className="admin-card-head">
          <div>
            <h2 id="lotes-disponibles-title" className="admin-card-title">
              Disponibles hoy en Dispensario ({lotesActivos.length})
            </h2>
            <p className="admin-cell-sub">
              Lotes con análisis cromatográfico verificado por laboratorio.
            </p>
          </div>
          <Link to="/portal/dispensario" className="admin-btn portal-btn-forest admin-btn-sm">
            Ir al Dispensario →
          </Link>
        </div>

        {lotesActivos.length === 0 ? (
          <div className="admin-info-box" style={{ textAlign: 'center', padding: 20 }}>
            <span className="admin-cell-main">No hay lotes visibles en el dispensario por ahora.</span>
          </div>
        ) : (
          <div className="admin-grid-3">
            {lotesActivos.slice(0, 3).map((l) => (
              <article key={l.codigo} className="admin-info-box" style={{ gap: 8 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                  <span className="admin-cell-main">{l.genetica}</span>
                  <span className="admin-pill admin-pill-green">Disponible</span>
                </div>
                <span className="admin-cell-sub">
                  {l.codigo} • {l.tipo} • THC {l.thc} • Terp. {l.terpenos}
                </span>
                <Link
                  to={`/portal/dispensario/lote/${toBatchSlug(l.codigo)}`}
                  className="admin-btn admin-btn-outline admin-btn-sm"
                  style={{ marginTop: 'auto' }}
                >
                  Informe Lab. →
                </Link>
              </article>
            ))}
          </div>
        )}
      </section>

      {IS_DEMO_MODE && (
        <div style={{ display: 'flex', justifyContent: 'center' }}>
          <button
            type="button"
            className="admin-btn admin-btn-outline admin-btn-sm"
            onClick={() => setSimularCuentaNueva((v) => !v)}
          >
            {simularCuentaNueva ? 'Volver a cuenta activa' : 'Simular cuenta nueva (todo el portal)'}
          </button>
        </div>
      )}
    </PortalShell>
  );
}
