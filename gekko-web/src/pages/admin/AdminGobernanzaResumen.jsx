import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import AdminShell from '../../components/AdminShell';
import SidebarIcon from '../../components/SidebarIcon';
import {
  exportGovernanceBackup,
  getGovernanceOverview,
  updateGovernanceChecklistItem,
} from '../../api/governance';
import './AdminGovernance.css';

const PADRON_COLORS = ['#10b981', '#3b82f6', '#d4a359', '#8b5cf6'];

function downloadJson(filename, data) {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

function pct(value, total) {
  if (!total) return 0;
  return Math.round((value / total) * 100);
}

function formatIsoDateEs(iso) {
  if (!iso) return '—';
  const [y, m, d] = iso.split('-').map(Number);
  const date = new Date(Date.UTC(y, (m || 1) - 1, d || 1));
  return date.toLocaleDateString('es-AR', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  });
}

function formatShortDateEs(isoOrDate) {
  if (!isoOrDate) return '—';
  const d =
    typeof isoOrDate === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(isoOrDate)
      ? new Date(`${isoOrDate}T00:00:00Z`)
      : new Date(isoOrDate);
  if (Number.isNaN(d.getTime())) return String(isoOrDate);
  return d.toLocaleDateString('es-AR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    timeZone: 'UTC',
  });
}

function formatTodayHeader() {
  const raw = new Date().toLocaleDateString('es-AR', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
  return raw.charAt(0).toUpperCase() + raw.slice(1);
}

function PadronDonutChart({ categories, total }) {
  const size = 112;
  const strokeWidth = 14;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;

  const segments = (categories || []).reduce(
    (acc, cat, idx) => {
      const share = total > 0 ? cat.count / total : 0;
      const len = share * circumference;
      const offset = -acc.consumed;
      acc.consumed += len;
      acc.items.push({
        nombre: cat.nombre,
        count: cat.count,
        color: PADRON_COLORS[idx % PADRON_COLORS.length],
        len,
        offset,
      });
      return acc;
    },
    { consumed: 0, items: [] },
  ).items;

  return (
    <div className="resumen-padron-body">
      <div className="resumen-donut-wrap">
        <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} aria-hidden="true">
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke="rgba(148, 163, 184, 0.22)"
            strokeWidth={strokeWidth}
          />
          {segments.map((seg) => (
            <circle
              key={seg.nombre}
              cx={size / 2}
              cy={size / 2}
              r={radius}
              fill="none"
              stroke={seg.color}
              strokeWidth={strokeWidth}
              strokeDasharray={`${seg.len} ${circumference}`}
              strokeDashoffset={seg.offset}
              transform={`rotate(-90 ${size / 2} ${size / 2})`}
            />
          ))}
        </svg>
        <div className="resumen-donut-center">
          <span className="resumen-donut-num">{total}</span>
          <span className="resumen-donut-lbl">VIGENTES</span>
        </div>
      </div>

      <div className="resumen-legend">
        {segments.length === 0 ? (
          <p className="gov-kpi-note" style={{ margin: 0 }}>
            Todavía no hay socios vigentes aprobados en un acta de Comisión Directiva.
          </p>
        ) : (
          segments.map((seg) => (
            <div key={seg.nombre} className="resumen-legend-row">
              <span className="resumen-legend-name">
                <span className="resumen-legend-dot" style={{ backgroundColor: seg.color }} />
                {seg.nombre}
              </span>
              <strong>{seg.count}</strong>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

export default function AdminGobernanzaResumen() {
  const [overview, setOverview] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [busyId, setBusyId] = useState(null);
  const [checklistOpen, setChecklistOpen] = useState(false);

  useEffect(() => {
    let active = true;
    getGovernanceOverview()
      .then((data) => {
        if (!active) return;
        setOverview(data);
        setError('');
      })
      .catch((err) => {
        if (!active) return;
        setError(err?.message || 'No se pudo cargar el tablero de gobernanza.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleToggleChecklist = async (item) => {
    setBusyId(item.id);
    try {
      const updated = await updateGovernanceChecklistItem(item.id, {
        completed: !item.completed,
      });
      setOverview((prev) =>
        prev
          ? {
              ...prev,
              checklist: prev.checklist.map((c) => (c.id === item.id ? { ...c, ...updated } : c)),
            }
          : prev,
      );
    } catch (err) {
      setError(err?.message || 'No se pudo actualizar el ítem del checklist.');
    } finally {
      setBusyId(null);
    }
  };

  const handleBackup = async () => {
    try {
      const backup = await exportGovernanceBackup();
      const stamp = new Date().toISOString().slice(0, 10);
      downloadJson(`gekko-gobernanza-backup-${stamp}.json`, backup);
    } catch (err) {
      setError(err?.message || 'Error al exportar backup JSON.');
    }
  };

  const sem = overview?.semaphores;
  const counts = overview?.counts;
  const creds = overview?.credentialsSummary;
  const credsAlertCount = (creds?.porVencer ?? 0) + (creds?.vencidas ?? 0);
  const daysSinceCd = sem?.cdPeriodicity?.daysSinceLastMeeting;

  return (
    <AdminShell>
      <div className="gov-wrap">
        <header className="gov-header">
          <div>
            <h1>Resumen IGJ &amp; Gobernanza</h1>
            <p className="gov-subtitle">
              {formatTodayHeader()} ·{' '}
              {overview?.entity?.legalName || 'GEKKO CULTIVO MEDICINAL ASOCIACIÓN CIVIL'} ·
              Inscripción N° {overview?.entity?.igjRegistrationNumber || '2431'} (Libro{' '}
              {overview?.entity?.igjBook || '5 AC'})
            </p>
          </div>
          <div className="gov-actions">
            <Link to="/admin/contratos?tab=estatuto" className="gov-btn">
              Guía del Estatuto
            </Link>
            <button type="button" className="gov-btn" onClick={handleBackup}>
              Exportar Backup JSON
            </button>
            <Link to="/admin?tab=igj" className="gov-btn gov-btn-primary">
              Ver Padrón IGJ
            </Link>
          </div>
        </header>

        {error && <div className="gov-alert-banner is-error">{error}</div>}

        {loading ? (
          <div className="gov-card">Cargando estado societario...</div>
        ) : overview ? (
          <>
            {/* Bloque superior: Hero + 4 KPIs a la izquierda; Credenciales + Padrón Donut a la derecha */}
            <section className="resumen-top-grid">
              <div className="resumen-main-col">
                <section className="gov-hero">
                  <div>
                    <div className="gov-hero-eyebrow">Lo próximo · Regla de Consistencia</div>
                    <h2>
                      {counts.pendingQueue === 0
                        ? 'Sin pendientes para la próxima reunión'
                        : `${counts.pendingQueue} ${counts.pendingQueue === 1 ? 'pendiente' : 'pendientes'} sin tratar`}
                    </h2>
                    <p>
                      Nada se aplica en el padrón ni en el tarifario hasta que se aprueba y numera
                      en un acta.
                    </p>
                  </div>
                  <div className="gov-actions">
                    <Link to="/admin/actas" className="gov-btn gov-btn-accent">
                      Nueva acta →
                    </Link>
                    <Link to="/admin/pendientes" className="gov-btn">
                      Ver la bandeja
                    </Link>
                  </div>
                </section>

                <div className="resumen-kpi-2x2">
                  <article className="gov-card">
                    <div className="resumen-kpi-head">
                      <span className="resumen-icon-chip is-amber">
                        <SidebarIcon name="inbox" size={16} />
                      </span>
                      <h3 className="gov-card-title">Pendientes</h3>
                    </div>
                    <div className="gov-kpi-value">{counts.pendingQueue}</div>
                    <p className="gov-kpi-note">
                      {counts.pendingQueue === 0
                        ? 'La bandeja está al día.'
                        : `Para tratar en la próxima reunión (${counts.pendingMembers} solicitudes de ingreso).`}
                    </p>
                    <Link to="/admin/pendientes" className="gov-card-link">
                      Ver la bandeja →
                    </Link>
                  </article>

                  <article className="gov-card">
                    <div className="resumen-kpi-head">
                      <span
                        className={`resumen-icon-chip ${credsAlertCount > 0 ? 'is-danger' : 'is-green'}`}
                      >
                        <SidebarIcon name="leaf" size={16} />
                      </span>
                      <h3 className="gov-card-title">Credenciales REPROCANN</h3>
                    </div>
                    <div className="gov-kpi-value">{credsAlertCount}</div>
                    <p className="gov-kpi-note">
                      {credsAlertCount === 0
                        ? 'No hay credenciales vencidas ni por vencer pronto.'
                        : `${creds?.vencidas ?? 0} vencidas · ${creds?.porVencer ?? 0} por vencer en los próximos 60 días.`}
                    </p>
                    <Link to="/admin/reprocann" className="gov-card-link">
                      Ver módulo REPROCANN →
                    </Link>
                  </article>

                  <article className="gov-card">
                    <div className="resumen-kpi-head">
                      <span className="resumen-icon-chip is-amber">
                        <SidebarIcon name="book" size={16} />
                      </span>
                      <h3 className="gov-card-title">Sin escanear</h3>
                    </div>
                    <div className="gov-kpi-value">{sem.unscannedMinutesCount}</div>
                    <p className="gov-kpi-note">
                      {sem.unscannedMinutesCount === 0
                        ? 'Todas las actas confirmadas tienen su folio firmado subido.'
                        : `Actas confirmadas a las que falta subir la foto o escaneo del libro firmado${
                            sem.overdueTranscriptionCount > 0
                              ? ` (${sem.overdueTranscriptionCount} llevan más de 15 días)`
                              : ''
                          }.`}
                    </p>
                    <Link to="/admin/libros" className="gov-card-link">
                      Subir escaneo →
                    </Link>
                  </article>

                  <article className="gov-card">
                    <div className="resumen-kpi-head">
                      <span className="resumen-icon-chip is-blue">
                        <SidebarIcon name="landmark" size={16} />
                      </span>
                      <h3 className="gov-card-title">Autoridades</h3>
                    </div>
                    <div className="gov-kpi-value">{counts.authoritiesActive}</div>
                    <p className="gov-kpi-note">
                      {sem.expiringAuthoritiesCount > 0
                        ? `${sem.expiringAuthoritiesCount} de ${counts.authoritiesActive} mandatos vencen en menos de 90 días.`
                        : sem.nextMandateExpiryDays != null
                          ? `Mandatos vigentes · el próximo vencimiento es dentro de ${sem.nextMandateExpiryDays} días.`
                          : 'Todavía no cargaste las autoridades vigentes.'}
                    </p>
                    <Link to="/admin/autoridades" className="gov-card-link">
                      Ver autoridades →
                    </Link>
                  </article>
                </div>
              </div>

              <div className="resumen-side-col">
                <article className="gov-card">
                  <div className="gov-header" style={{ marginBottom: 0 }}>
                    <h3 className="gov-card-title">Credenciales</h3>
                    <span className="gov-kpi-note">{creds?.total ?? 0} registradas</span>
                  </div>
                  <div className="gov-meter-list">
                    {[
                      { label: 'Vigentes', val: creds?.vigentes ?? 0, cls: '' },
                      {
                        label: 'Por vencer (próximos 60 días)',
                        val: creds?.porVencer ?? 0,
                        cls: 'is-warn',
                      },
                      { label: 'Vencidas', val: creds?.vencidas ?? 0, cls: 'is-danger' },
                      { label: 'En trámite', val: creds?.enTramite ?? 0, cls: 'is-info' },
                    ].map((row) => {
                      const p = pct(row.val, creds?.total ?? 0);
                      return (
                        <div key={row.label} className="gov-meter-row">
                          <div className="gov-meter-head">
                            <span>{row.label}</span>
                            <strong>
                              {row.val} · {p}%
                            </strong>
                          </div>
                          <div className="gov-progress-track">
                            <div
                              className={`gov-progress-fill ${row.cls}`}
                              style={{ width: `${p}%` }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </article>

                <article className="gov-card" style={{ flex: 1 }}>
                  <div className="gov-header" style={{ marginBottom: 0 }}>
                    <h3 className="gov-card-title">El padrón</h3>
                    <span className="gov-kpi-note">
                      Tope {sem.memberCap.activeMembers} de {sem.memberCap.hardLimit} socios (Art.
                      10°)
                    </span>
                  </div>

                  <PadronDonutChart
                    categories={overview.padronByCategory}
                    total={sem.memberCap.activeMembers}
                  />

                  <Link to="/admin?tab=igj" className="gov-card-link">
                    Ver el padrón oficial IGJ →
                  </Link>
                </article>
              </div>
            </section>

            {/* Bloque medio: La Bandeja + El Libro (últimas actas) */}
            <section className="resumen-mid-grid">
              <article className="gov-card">
                <div className="gov-header" style={{ marginBottom: 0 }}>
                  <h3 className="gov-card-title">La Bandeja</h3>
                  <span className="gov-kpi-note">{counts.pendingQueue} sin tratar</span>
                </div>
                {overview.recentPending.length === 0 ? (
                  <p className="gov-kpi-note">No hay movimientos pendientes por aprobar.</p>
                ) : (
                  <div>
                    {overview.recentPending.slice(0, 5).map((p, idx) => (
                      <div key={p.id} className="resumen-tray-row">
                        <span className="resumen-tray-index">{idx + 1}</span>
                        <div>
                          <div className="gov-check-title">{p.title}</div>
                          <div className="gov-check-desc">
                            {p.targetOrgan === 'CD' ? 'Comisión Directiva' : 'Asamblea'} ·{' '}
                            {formatShortDateEs(p.createdAt)}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
                <Link to="/admin/pendientes" className="gov-card-link">
                  Ver la bandeja →
                </Link>
              </article>

              <article className="gov-card">
                <div className="gov-header" style={{ marginBottom: 0 }}>
                  <h3 className="gov-card-title">El Libro</h3>
                  <span className="gov-kpi-note">Últimas actas</span>
                </div>
                {overview.recentMinutes.length === 0 ? (
                  <p className="gov-kpi-note">
                    Todavía no hay actas confirmadas en los libros rubricados.
                  </p>
                ) : (
                  <div>
                    {overview.recentMinutes.map((m) => (
                      <div
                        key={m.id}
                        className="resumen-tray-row"
                        style={{ justifyContent: 'space-between', alignItems: 'center' }}
                      >
                        <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'flex-start' }}>
                          <span className="resumen-book-code">
                            {m.organ} {String(m.number).padStart(4, '0')}
                          </span>
                          <div>
                            <div className="gov-check-title">{m.firstTopic}</div>
                            <div className="gov-check-desc">
                              {formatShortDateEs(m.meetingDate)}
                              {m.folioFrom && m.folioTo
                                ? ` · folio ${m.folioFrom}/${m.folioTo}`
                                : ' · falta folio y escaneo'}
                            </div>
                          </div>
                        </div>
                        <span
                          className={`gov-badge ${
                            m.status === 'SIGNED_SCANNED' ? 'gov-badge-ok' : 'gov-badge-warn'
                          }`}
                        >
                          {m.status === 'SIGNED_SCANNED' ? 'Escaneada' : 'Sin escaneo'}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
                <Link to="/admin/libros" className="gov-card-link">
                  Ver el libro →
                </Link>
              </article>
            </section>

            {/* Plazos estatutarios en lenguaje claro */}
            <section className="gov-card">
              <div className="gov-header" style={{ marginBottom: 0 }}>
                <h3 className="gov-card-title">Plazos del Estatuto</h3>
                <Link to="/admin/contratos?tab=estatuto" className="gov-kpi-note">
                  Ver Guía del Estatuto →
                </Link>
              </div>
              <div className="resumen-deadlines-grid">
                <div className="resumen-deadline-box">
                  <span className="resumen-deadline-label">Última reunión de Comisión Directiva</span>
                  <strong className="resumen-deadline-val">
                    {daysSinceCd === null || daysSinceCd === undefined
                      ? 'Sin actas registradas aún'
                      : daysSinceCd === 0
                        ? 'Hoy'
                        : `Hace ${daysSinceCd} ${daysSinceCd === 1 ? 'día' : 'días'}`}
                  </strong>
                  <span className="gov-kpi-note">
                    El estatuto exige al menos 1 reunión cada 3 meses (avisa a los 75 días).
                  </span>
                </div>

                <div className="resumen-deadline-box">
                  <span className="resumen-deadline-label">Cierre del año contable</span>
                  <strong className="resumen-deadline-val">
                    {formatIsoDateEs(sem.fiscalDeadlines.nextFiscalCloseDate)}
                  </strong>
                  <span className="gov-kpi-note">
                    {sem.fiscalDeadlines.daysToFiscalClose === 0
                      ? 'Cierra hoy.'
                      : `Faltan ${sem.fiscalDeadlines.daysToFiscalClose} ${
                          sem.fiscalDeadlines.daysToFiscalClose === 1 ? 'día' : 'días'
                        }.`}
                  </span>
                </div>

                <div className="resumen-deadline-box">
                  <span className="resumen-deadline-label">Fecha límite Asamblea Anual</span>
                  <strong className="resumen-deadline-val">
                    {formatIsoDateEs(sem.fiscalDeadlines.nextOrdinaryAssemblyDeadline)}
                  </strong>
                  <span className="gov-kpi-note">
                    Faltan {sem.fiscalDeadlines.daysToOrdinaryAssemblyDeadline} días (avisar a socios
                    20 días antes).
                  </span>
                </div>
              </div>
            </section>

            {/* Checklist inicial IGJ / ARCA (colapsable con progreso) */}
            {(() => {
              const totalItems = overview.checklist.length;
              const doneItems = overview.checklist.filter((c) => c.completed).length;
              const allDone = totalItems > 0 && doneItems === totalItems;
              return (
                <section className="gov-card">
                  <div className="gov-header" style={{ marginBottom: 0 }}>
                    <div>
                      <h3 className="gov-card-title">
                        Checklist de Puesta en Marcha (IGJ / ARCA)
                      </h3>
                      <p className="gov-kpi-note" style={{ marginTop: '0.25rem' }}>
                        {allDone
                          ? `Completado (${doneItems} de ${totalItems} trámites iniciales listos).`
                          : `${doneItems} de ${totalItems} trámites iniciales completados (se guarda en la base de datos).`}
                      </p>
                    </div>
                    <div className="gov-actions">
                      <span
                        className={`gov-badge ${allDone ? 'gov-badge-ok' : 'gov-badge-warn'}`}
                      >
                        {doneItems} de {totalItems}
                      </span>
                      <button
                        type="button"
                        className="gov-btn gov-btn-sm"
                        onClick={() => setChecklistOpen((v) => !v)}
                      >
                        {checklistOpen ? 'Ocultar checklist' : 'Ver checklist'}
                      </button>
                    </div>
                  </div>
                  <div className="gov-progress-track">
                    <div
                      className={`gov-progress-fill ${allDone ? '' : 'is-warn'}`}
                      style={{ width: `${pct(doneItems, totalItems)}%` }}
                    />
                  </div>
                  {checklistOpen && (
                    <div className="gov-checklist">
                      {overview.checklist.map((item) => (
                        <label key={item.id} className="gov-check-row">
                          <input
                            type="checkbox"
                            checked={item.completed}
                            disabled={busyId === item.id}
                            onChange={() => handleToggleChecklist(item)}
                          />
                          <div>
                            <div className={`gov-check-title ${item.completed ? 'is-done' : ''}`}>
                              {item.title}
                            </div>
                            <div className="gov-check-desc">{item.description}</div>
                          </div>
                        </label>
                      ))}
                    </div>
                  )}
                </section>
              );
            })()}
          </>
        ) : null}
      </div>
    </AdminShell>
  );
}
