import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import AdminShell from '../../components/AdminShell';
import AdminDialog from '../../components/AdminDialog';
import AdminPagination from '../../components/AdminPagination';
import { useAdmin } from '../../data/adminContext';

const AUDIT_PER_PAGE = 8;
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const ACTION_LABELS = {
  AUTH_LOGIN_SUCCESS: 'Inicio de sesión exitoso',
  AUTH_LOGIN_FAILED: 'Intento de acceso fallido',
  AUTH_LOGOUT: 'Cierre de sesión',
  AUTH_REFRESH: 'Renovación de sesión',
  AUTH_MFA_VERIFIED: 'Verificación 2FA completada',
  AUTH_MFA_SETUP: 'Configuración 2FA iniciada',
  GLOBAL_PRICING_UPDATED: 'Tarifas globales actualizadas',
  PLAN_PRICING_UPDATED: 'Plan de membresía actualizado',
  FINANZAS_MOVEMENT_CREATED: 'Movimiento de caja registrado',
  SOCIO_CREATED: 'Alta de socio registrada',
  SOCIO_UPDATED: 'Ficha de socio actualizada',
  SOCIO_PAUSED: 'Socio pausado',
  SOCIO_ESTADO_ACTUALIZADO: 'Estado de socio actualizado',
  SOCIO_BAJA_OPERATIVA: 'Baja operativa de socio (enviada a Acta)',
  STAFF_USER_STATUS_UPDATED: 'Acceso de usuario staff actualizado',
  SOLICITUD_ALTA_APPROVED: 'Solicitud de alta aprobada',
  SOLICITUD_ALTA_REJECTED: 'Solicitud de alta rechazada',
  REPROCANN_UPDATED: 'REPROCANN actualizado',
  REPROCANN_VALIDATED: 'REPROCANN validado',
  LOTE_CREATED: 'Nuevo lote ingresado',
  LOTE_STOCK_ADJUSTED: 'Ajuste de stock en lote',
  LOTE_STOCK_AJUSTADO: 'Ajuste de stock en lote',
  LOTE_VISIBILIDAD_ACTUALIZADA: 'Visibilidad de lote actualizada',
  LIST_CLINICAL_PATIENTS: 'Consulta de padrón clínico',
  REPROCANN_DAILY_SWEEP_EXECUTED: 'Control diario de vencimientos REPROCANN',
  SOCIO_VIEW_OWN_HCE: 'Consulta de historia clínica propia',
  MEDICO_VIEW_HCE: 'Lectura de historia clínica',
  PEDIDO_CREATED: 'Pedido registrado',
  PEDIDO_STATUS_UPDATED: 'Estado de pedido actualizado',
  PEDIDO_CANCELED: 'Pedido cancelado (stock devuelto)',
  CONTRATO_SIGNED: 'Contrato firmado',
  CONTRATO_FIRMADO: 'Contrato firmado',
  CONTRATO_GENERADO: 'Documento legal generado',
  CONTRATO_ARCHIVADO: 'Documento legal archivado',
  CONTRATO_PDF_URL_ISSUED: 'PDF de contrato consultado',
  CONTRATO_PRESENCIAL_CLUB: 'Firma presencial registrada en club',
  DOCUMENT_UPLOADED: 'Documento subido a resguardo',
  DOCUMENT_SCAN_CLEAN: 'Documento verificado (sin amenazas)',
  DOCUMENT_DOWNLOAD_URL_ISSUED: 'Descarga de documento autorizada',
  DOCUMENT_REJECTED_SECURITY: 'Documento rechazado por seguridad',
};

const ACTION_FALLBACK_DETAILS = {
  SOCIO_VIEW_OWN_HCE: 'El socio consultó su resumen clínico personal',
  MEDICO_VIEW_HCE: 'Acceso auditado a historia clínica del paciente',
  LIST_CLINICAL_PATIENTS: 'Listado de pacientes clínicos consultado',
  REPROCANN_DAILY_SWEEP_EXECUTED: 'Barrido automático de vencimientos REPROCANN',
};

const ENTITY_LABELS = {
  'identity.reprocann_certificates': { primary: 'Certificados REPROCANN', secondary: 'Control automático' },
  'identity.contratos_delegaciones': { primary: 'Contrato / Delegación', secondary: 'Legajo legal ONG' },
  'identity.documents': { primary: 'Documento resguardado', secondary: 'Bóveda S3 privada' },
  'identity.movimientos_financieros': { primary: 'Movimiento de caja', secondary: 'Finanzas ONG' },
  'identity.solicitudes_alta': { primary: 'Solicitud de alta', secondary: 'Admisión ONG' },
  'identity.users': { primary: 'Cuenta de usuario', secondary: 'Seguridad / Acceso' },
  users: { primary: 'Cuenta de usuario', secondary: 'Seguridad / Acceso' },
  'clinical.medical_records': { primary: 'Historia Clínica (HCE)', secondary: 'Registro clínico' },
  'identity.socios': { primary: 'Padrón de Socios', secondary: 'Gestión ONG' },
  'identity.lotes': { primary: 'Inventario de Lotes', secondary: 'Stock sede' },
  'identity.pedidos': { primary: 'Pedidos', secondary: 'Logística' },
};

const ROLE_LABELS = {
  ADMIN: 'Administrador ONG',
  DIRECTOR_MEDICO: 'Dirección Médica',
  MEDICO: 'Médico Prescriptor',
  SOCIO: 'Socio',
  RESPONSABLE_CULTIVO: 'Responsable de Cultivo',
  SISTEMA: 'Sistema',
};

const METADATA_KEY_LABELS = {
  reason: 'Motivo',
  motivo: 'Motivo',
  concepto: 'Concepto',
  descripcion: 'Descripción',
  notas: 'Notas',
  mfaVerified: '2FA verificado',
  precioPackBienestarArs: 'Pack Bienestar',
  precioGramoExcedenteArs: 'Gramo excedente',
  precioMensual: 'Cuota mensual',
  montoArs: 'Monto',
  tipo: 'Tipo',
  categoria: 'Categoría',
  estado: 'Estado',
  planNombre: 'Plan',
  planId: 'Plan',
  loteCodigo: 'Lote',
  visiblePortal: 'Visible en portal',
  socioId: 'Socio',
  correlativo: 'Correlativo',
  varianteRes1780: 'Modelo Res. 1780',
  inline: 'Acción',
  version: 'Versión',
  semaforoEstado: 'Semáforo legal',
  origenFirma: 'Origen firma',
  previousStock: 'Stock anterior',
  stockAnterior: 'Stock anterior',
  nuevoStock: 'Stock nuevo',
  stockNuevo: 'Stock nuevo',
  diferencia: 'Diferencia',
  delta: 'Diferencia',
  evaluated: 'Evaluados',
  alertsCount: 'Alertas',
  autoExpiredCount: 'Vencidos auto',
  origen: 'Origen',
  ip: 'IP',
};

const METADATA_SORT_ORDER = [
  'tipo',
  'correlativo',
  'socioId',
  'varianteRes1780',
  'inline',
  'version',
  'semaforoEstado',
  'origenFirma',
  'previousStock',
  'stockAnterior',
  'nuevoStock',
  'stockNuevo',
  'diferencia',
  'delta',
  'evaluated',
  'alertsCount',
  'autoExpiredCount',
  'precioPackBienestarArs',
  'precioGramoExcedenteArs',
  'montoArs',
  'mfaVerified',
  'reason',
];

// Claves técnicas de infraestructura/criptografía que NO se vuelcan crudas en la tabla principal
const TABLE_HIDDEN_KEYS = new Set([
  'pdfGeneradoKey',
  'archivoFirmadoKey',
  'objectKey',
  'storageKey',
  's3Key',
  'pdfGeneradoSha256',
  'archivoFirmadoSha256',
  'fileSha256',
  'sha256',
  'mimeType',
  'sizeBytes',
  'expiresInSeconds',
  'engine',
  'path',
  'method',
]);

const SHA_KEYS = new Set([
  'pdfGeneradoSha256',
  'archivoFirmadoSha256',
  'fileSha256',
  'sha256',
]);

const LONG_TEXT_KEYS = new Set(['motivo', 'concepto', 'descripcion', 'notas', 'observacion', 'detalle']);

const METADATA_VALUE_LABELS = {
  wrong_password: 'Contraseña incorrecta',
  user_not_found: 'Usuario inexistente',
  account_locked: 'Cuenta bloqueada',
  invalid_token: 'Token inválido',
  mfa_required: '2FA requerido',
  INGRESO: 'Ingreso',
  EGRESO: 'Egreso',
  APROBADO: 'Aprobado',
  RECHAZADO: 'Rechazado',
  PENDIENTE: 'Pendiente',
  ACTIVO: 'Activo',
  CONTRATO_ASOCIATIVO: 'Contrato Asociativo',
  DELEGACION_CULTIVO: 'Delegación de Cultivo',
  CONTRATO_FIRMADO: 'Contrato firmado',
  DELEGACION_FIRMADA: 'Delegación firmada',
  COMPROBANTE_FINANCIERO: 'Comprobante financiero',
  ONG_INSCRIPTA: 'ONG inscripta',
  ONG_EN_TRAMITE: 'ONG en trámite',
  PRESENCIAL_CLUB: 'Presencial en sede',
  REMOTO_PORTAL: 'Portal Socios',
  generado: 'PDF generado',
  firmado: 'PDF firmado',
};

function isUuid(val) {
  return typeof val === 'string' && UUID_RE.test(val.trim());
}

function shortId(val) {
  if (!val) return '—';
  const str = String(val).trim();
  if (isUuid(str)) return `#${str.slice(0, 8)}`;
  return str;
}

function humanizeAction(accion = '') {
  const key = String(accion || '').trim().toUpperCase();
  if (ACTION_LABELS[key]) return ACTION_LABELS[key];
  if (!key) return 'Evento registrado';
  return key
    .toLowerCase()
    .split('_')
    .map((w) => (w ? w[0].toUpperCase() + w.slice(1) : ''))
    .join(' ');
}

function humanizeMetaKey(key) {
  if (METADATA_KEY_LABELS[key]) return METADATA_KEY_LABELS[key];
  return String(key)
    .replace(/([a-z])([A-Z])/g, '$1 $2')
    .replace(/_/g, ' ')
    .replace(/^./, (c) => c.toUpperCase());
}

function formatMetaValue(key, value, identityLookup) {
  if (value === null || value === undefined || value === '') return '—';
  if (key === 'inline') return value ? 'Vista previa' : 'Descarga';
  if (key === 'correlativo' && typeof value === 'number') {
    return `#${String(value).padStart(4, '0')}`;
  }
  if (key === 'socioId' && identityLookup?.has(String(value))) {
    return identityLookup.get(String(value)).label;
  }
  if (typeof value === 'boolean') return value ? 'Sí' : 'No';
  if (typeof value === 'number') {
    if (/ars|precio|monto|cuota/i.test(key)) {
      return `$${value.toLocaleString('es-AR')} ARS`;
    }
    if ((key === 'diferencia' || key === 'delta') && value > 0) {
      return `+${value.toLocaleString('es-AR')}`;
    }
    return value.toLocaleString('es-AR');
  }
  const str = String(value);
  if (METADATA_VALUE_LABELS[str]) return METADATA_VALUE_LABELS[str];
  if (isUuid(str)) return shortId(str);
  return str;
}

function buildStructuredDetail(obj, identityLookup) {
  const entries = Object.entries(obj).filter(([, v]) => v !== undefined && v !== null && v !== '');
  if (entries.length === 0) return null;

  entries.sort(([ka], [kb]) => {
    const ia = METADATA_SORT_ORDER.indexOf(ka);
    const ib = METADATA_SORT_ORDER.indexOf(kb);
    if (ia === -1 && ib === -1) return 0;
    if (ia === -1) return 1;
    if (ib === -1) return -1;
    return ia - ib;
  });

  const stats = [];
  const notes = [];
  const forensic = [];
  let hasSha = false;

  for (const [k, v] of entries) {
    if (SHA_KEYS.has(k)) {
      hasSha = true;
      forensic.push({ key: humanizeMetaKey(k), val: String(v), isHash: true });
      continue;
    }
    if (TABLE_HIDDEN_KEYS.has(k)) {
      forensic.push({ key: humanizeMetaKey(k), val: String(v), isHash: false });
      continue;
    }
    const label = humanizeMetaKey(k);
    const formatted = formatMetaValue(k, v, identityLookup);
    if (LONG_TEXT_KEYS.has(k) || formatted.length > 36) {
      notes.push({ key: label, val: formatted });
    } else {
      stats.push({ key: label, val: formatted });
    }
  }

  if (hasSha) {
    stats.push({ key: 'Integridad', val: 'SHA-256 ✓' });
  }

  if (stats.length === 0 && notes.length === 0 && forensic.length > 0) {
    return null;
  }

  return { kind: 'kv', stats, notes, forensic };
}

function parseDetailEntries(log, identityLookup) {
  let forensicFallback = [];
  if (log.metadata && typeof log.metadata === 'object' && !Array.isArray(log.metadata)) {
    const structured = buildStructuredDetail(log.metadata, identityLookup);
    if (structured) return structured;
    forensicFallback = Object.entries(log.metadata)
      .filter(([, v]) => v !== undefined && v !== null && v !== '')
      .map(([k, v]) => ({ key: humanizeMetaKey(k), val: String(v), isHash: SHA_KEYS.has(k) }));
  }

  const raw = String(log.detalle || '').trim();
  if (raw.startsWith('{') && raw.endsWith('}')) {
    try {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
        const structured = buildStructuredDetail(parsed, identityLookup);
        if (structured) return structured;
        if (forensicFallback.length === 0) {
          forensicFallback = Object.entries(parsed)
            .filter(([, v]) => v !== undefined && v !== null && v !== '')
            .map(([k, v]) => ({ key: humanizeMetaKey(k), val: String(v), isHash: SHA_KEYS.has(k) }));
        }
      }
    } catch {
      // Fallback to plain text
    }
  }

  const actionKey = String(log.accion || '').trim().toUpperCase();
  if (ACTION_FALLBACK_DETAILS[actionKey]) {
    return { kind: 'text', text: ACTION_FALLBACK_DETAILS[actionKey], forensic: forensicFallback };
  }
  if (ENTITY_LABELS[raw]) {
    return { kind: 'text', text: ENTITY_LABELS[raw].primary, forensic: forensicFallback };
  }

  return {
    kind: 'text',
    text: forensicFallback.length > 0 ? 'Consulta técnica registrada' : raw || 'Sin detalle adicional',
    forensic: forensicFallback,
  };
}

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
  if (accion.startsWith('AUTH_')) {
    return {
      categoria: 'OPERATIVO',
      label: accion.includes('FAILED') ? 'Acceso fallido' : 'Acceso / Sesión',
      cls: accion.includes('FAILED') ? 'admin-pill-danger' : 'admin-pill-blue',
    };
  }
  return { categoria: 'OPERATIVO', label: 'Operativo / Socio', cls: 'admin-pill-cream' };
}

export default function AdminAuditoria() {
  const { auditLogs, auditLogsTotal, socios, medicosDirectory, lotes, contratosDelegaciones, authSession, notify } = useAdmin();
  const [filtro, setFiltro] = useState('TODOS');
  const [busqueda, setBusqueda] = useState('');
  const [pagina, setPagina] = useState(1);
  const [eventoDetalle, setEventoDetalle] = useState(null);

  const identityLookup = useMemo(() => {
    const map = new Map();
    if (authSession?.id) {
      map.set(authSession.id, {
        label: authSession.email || authSession.nombre || 'Administrador ONG',
        sub: ROLE_LABELS[authSession.role] || authSession.role || 'ADMIN',
        href: null,
      });
    }
    for (const s of socios || []) {
      const info = {
        label: s.nombre,
        sub: `Socio #${s.id}`,
        href: `/admin/socios/${s.id}`,
      };
      if (s.id) map.set(s.id, info);
      if (s.patientUuid) map.set(s.patientUuid, info);
    }
    for (const m of medicosDirectory || []) {
      if (m.id) {
        map.set(m.id, {
          label: m.nombre,
          sub: m.rol || 'Equipo Médico',
          href: null,
        });
      }
    }
    for (const l of lotes || []) {
      if (l.codigo) {
        map.set(l.codigo, {
          label: l.codigo,
          sub: l.genetica || 'Lote de cosecha',
          href: '/admin/stock',
        });
      }
    }
    for (const c of contratosDelegaciones || []) {
      if (c.id) {
        map.set(c.id, {
          label: `${c.numeroCorrelativo}`,
          sub: c.socioNombre || c.socioId || 'Contrato / Delegación',
          href: '/admin/contratos',
        });
      }
    }
    return map;
  }, [authSession, socios, medicosDirectory, lotes, contratosDelegaciones]);

  const resolveActor = (log) => {
    const rawId = log.actorId || log.actor;
    const matched = rawId ? identityLookup.get(rawId) : null;
    const roleLabel = ROLE_LABELS[log.actorRol] || log.actorRol || 'ADMIN';

    if (log.actorEmail) {
      return {
        primary: log.actorEmail,
        secondary: roleLabel,
        shortRef: isUuid(rawId) ? shortId(rawId) : null,
        fullRef: rawId,
      };
    }
    if (matched) {
      return {
        primary: matched.label,
        secondary: roleLabel,
        shortRef: isUuid(rawId) ? shortId(rawId) : null,
        fullRef: rawId,
      };
    }
    if (isUuid(log.actor)) {
      return {
        primary: roleLabel,
        secondary: 'Usuario interno',
        shortRef: shortId(log.actor),
        fullRef: log.actor,
      };
    }
    return {
      primary: log.actor || 'Sistema',
      secondary: roleLabel,
      shortRef: null,
      fullRef: log.actor,
    };
  };

  const resolveEntity = (log) => {
    const raw = String(log.entidadId || '').trim();
    if (!raw || raw === '—') {
      return { primary: 'Sistema', secondary: '', shortRef: null, fullRef: '', href: null };
    }
    if (raw.toLowerCase() === 'gekko') {
      return {
        primary: 'Configuración ONG',
        secondary: 'Gekko Club Social',
        shortRef: null,
        fullRef: raw,
        href: null,
      };
    }
    if (ENTITY_LABELS[raw]) {
      return {
        primary: ENTITY_LABELS[raw].primary,
        secondary: ENTITY_LABELS[raw].secondary,
        shortRef: null,
        fullRef: raw,
        href: null,
      };
    }
    const matched = identityLookup.get(raw);
    if (matched) {
      return {
        primary: matched.label,
        secondary: matched.sub,
        shortRef: isUuid(raw) ? shortId(raw) : null,
        fullRef: raw,
        href: matched.href,
      };
    }
    const gkMatch = `${raw} ${log.detalle}`.match(/GK-(?:DEMO-)?\d+/);
    if (gkMatch) {
      const socioMatched = identityLookup.get(gkMatch[0]);
      return {
        primary: socioMatched ? socioMatched.label : `Socio #${gkMatch[0]}`,
        secondary: `#${gkMatch[0]}`,
        shortRef: null,
        fullRef: raw,
        href: `/admin/socios/${gkMatch[0]}`,
      };
    }
    if (isUuid(raw)) {
      const mappedEntity = log.entidad ? ENTITY_LABELS[log.entidad] : null;
      const entityType = mappedEntity
        ? mappedEntity.primary
        : log.entidad
          ? humanizeMetaKey(log.entidad.replace(/^(identity|clinical|outbox)\./i, ''))
          : log.accion?.startsWith('AUTH_')
            ? 'Cuenta de usuario'
            : 'Registro';
      return {
        primary: entityType,
        secondary: mappedEntity?.secondary || '',
        shortRef: shortId(raw),
        fullRef: raw,
        href: null,
      };
    }
    return {
      primary: raw,
      secondary:
        log.entidad && log.entidad !== raw
          ? ENTITY_LABELS[log.entidad]?.primary || log.entidad.replace(/^(identity|clinical|outbox)\./i, '')
          : '',
      shortRef: null,
      fullRef: raw,
      href: null,
    };
  };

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

  const enrichedLogs = useMemo(() => {
    return auditLogs.map((log) => {
      const meta = getCategoriaMeta(log.accion);
      const actionTitle = humanizeAction(log.accion);
      const actorInfo = resolveActor(log);
      const entityInfo = resolveEntity(log);
      const detailParsed = parseDetailEntries(log, identityLookup);
      const detailSearch =
        detailParsed.kind === 'kv'
          ? [...detailParsed.stats, ...detailParsed.notes].map((it) => `${it.key} ${it.val}`).join(' ')
          : detailParsed.text;

      return {
        log,
        meta,
        actionTitle,
        actorInfo,
        entityInfo,
        detailParsed,
        searchable: [
          log.id,
          log.accion,
          actionTitle,
          actorInfo.primary,
          actorInfo.secondary,
          entityInfo.primary,
          entityInfo.secondary,
          log.entidadId,
          detailSearch,
        ]
          .join(' ')
          .toLowerCase(),
      };
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [auditLogs, identityLookup]);

  const logsFiltrados = useMemo(() => {
    const q = busqueda.trim().toLowerCase();
    return enrichedLogs.filter(({ meta, searchable }) => {
      if (filtro === 'CLUB' && meta.categoria !== 'CLUB') return false;
      if (filtro === 'CONTRATOS' && meta.categoria !== 'CONTRATOS' && meta.categoria !== 'CLUB') return false;
      if (filtro === 'REPROCANN' && meta.categoria !== 'REPROCANN') return false;
      if (filtro === 'OPERATIVO' && meta.categoria !== 'OPERATIVO') return false;
      if (!q) return true;
      return searchable.includes(q);
    });
  }, [enrichedLogs, filtro, busqueda]);

  const totalPages = Math.max(1, Math.ceil(logsFiltrados.length / AUDIT_PER_PAGE));
  const paginaSegura = Math.min(pagina, totalPages);
  const logsPaginados = logsFiltrados.slice(
    (paginaSegura - 1) * AUDIT_PER_PAGE,
    paginaSegura * AUDIT_PER_PAGE
  );

  const handleExportarLogCsv = () => {
    const escapeCsvCell = (raw) => {
      const str = raw == null ? '' : String(raw);
      const neutralized = /^[=+\-@\t\r]/.test(str) ? `'${str}` : str;
      return `"${neutralized.replace(/"/g, '""')}"`;
    };
    const header = 'ID,Fecha,Accion,Actor,Rol,Entidad,EntidadID,Detalle';
    const rows = logsFiltrados.map(({ log, actionTitle, actorInfo, entityInfo, detailParsed }) => {
      const detalleTexto =
        detailParsed.kind === 'kv'
          ? [...detailParsed.stats, ...detailParsed.notes].map((it) => `${it.key}: ${it.val}`).join(' | ')
          : detailParsed.text;
      return [
        escapeCsvCell(log.id),
        escapeCsvCell(log.fechaHora || log.fecha || ''),
        escapeCsvCell(actionTitle),
        escapeCsvCell(actorInfo.primary),
        escapeCsvCell(actorInfo.secondary),
        escapeCsvCell(entityInfo.primary),
        escapeCsvCell(log.entidadId || ''),
        escapeCsvCell(detalleTexto),
      ].join(',');
    });
    try {
      const blob = new Blob([[header, ...rows].join('\n')], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `Gekko_Auditoria_Log_${new Date().toISOString().slice(0, 10)}.csv`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);
      notify(`✔ Log auditado exportado (${logsFiltrados.length} eventos)`);
    } catch {
      notify('No se pudo descargar el CSV del log de auditoría', 'error');
    }
  };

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
            onClick={handleExportarLogCsv}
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
          <div className="admin-kpi-value">{auditLogsTotal ?? resumen.total}</div>
          <p className="admin-kpi-sub">
            {auditLogsTotal && auditLogsTotal > auditLogs.length
              ? `Mostrando los últimos ${auditLogs.length} eventos`
              : 'Historial completo del sistema'}
          </p>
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
                placeholder="Buscar usuario, acción, detalle..."
                value={busqueda}
                onChange={(e) => {
                  setBusqueda(e.target.value);
                  setPagina(1);
                }}
              />
            </form>
          </search>
        </div>

        <div
          tabIndex={0}
          role="region"
          aria-labelledby="audit-caption"
          className="admin-table-wrapper admin-table-stable-lg"
        >
          <table className="admin-table admin-audit-table admin-table-fixed">
            <caption id="audit-caption">Registro histórico de eventos auditados del club</caption>
            <colgroup>
              <col style={{ width: '23%' }} />
              <col style={{ width: '14%' }} />
              <col style={{ width: '18%' }} />
              <col style={{ width: '15%' }} />
              <col style={{ width: '30%' }} />
            </colgroup>
            <thead>
              <tr>
                <th>Evento &amp; Fecha</th>
                <th>Categoría</th>
                <th>Actor Responsable</th>
                <th>Entidad</th>
                <th>Detalle</th>
              </tr>
            </thead>
            <tbody key={filtro}>
              {logsPaginados.length === 0 ? (
                <tr>
                  <td colSpan={5}>No hay eventos de auditoría que coincidan con el filtro aplicado.</td>
                </tr>
              ) : (
                logsPaginados.map((entry) => {
                  const { log, meta, actionTitle, actorInfo, entityInfo, detailParsed } = entry;
                  const hasForensic = (detailParsed.forensic?.length || 0) > 0;
                  return (
                  <tr
                    key={log.id}
                    className="admin-clickable-row"
                    onClick={() => setEventoDetalle(entry)}
                  >
                    <th scope="row">
                      <span className="admin-cell-main">{actionTitle}</span>
                      <span className="admin-cell-sub admin-audit-event-meta">
                        <span>{log.fechaHora}</span>
                        <code className="admin-audit-id-chip" title={`ID de evento: ${log.id}`}>
                          {shortId(log.id)}
                        </code>
                      </span>
                    </th>
                    <td data-label="Categoría">
                      <span className={`admin-pill ${meta.cls}`}>{meta.label}</span>
                    </td>
                    <td data-label="Actor">
                      <span className="admin-cell-main">{actorInfo.primary}</span>
                      <span className="admin-cell-sub admin-audit-event-meta">
                        <span>{actorInfo.secondary}</span>
                        {actorInfo.shortRef && (
                          <code className="admin-audit-id-chip" title={`ID de usuario: ${actorInfo.fullRef}`}>
                            {actorInfo.shortRef}
                          </code>
                        )}
                      </span>
                    </td>
                    <td data-label="Entidad">
                      {entityInfo.href ? (
                        <div className="admin-audit-entity-wrap">
                          <Link
                            to={entityInfo.href}
                            className="admin-audit-entity-inline-link"
                            title={entityInfo.secondary ? `${entityInfo.primary} — ${entityInfo.secondary}` : entityInfo.primary}
                            onClick={(e) => e.stopPropagation()}
                          >
                            <span className="admin-audit-entity-link-text">{entityInfo.primary}</span>
                            <span className="admin-audit-entity-arrow" aria-hidden="true">↗</span>
                          </Link>
                          {entityInfo.secondary && (
                            <span className="admin-cell-sub admin-audit-entity-sub" title={entityInfo.secondary}>
                              {entityInfo.secondary}
                            </span>
                          )}
                        </div>
                      ) : (
                        <div className="admin-audit-entity-wrap">
                          <span className="admin-cell-main">{entityInfo.primary}</span>
                          {(entityInfo.secondary || entityInfo.shortRef) && (
                            <span className="admin-cell-sub admin-audit-event-meta">
                              {entityInfo.secondary && <span>{entityInfo.secondary}</span>}
                              {entityInfo.shortRef && (
                                <code className="admin-audit-id-chip" title={`ID de entidad: ${entityInfo.fullRef}`}>
                                  {entityInfo.shortRef}
                                </code>
                              )}
                            </span>
                          )}
                        </div>
                      )}
                    </td>
                    <td data-label="Detalle">
                      {detailParsed.kind === 'kv' ? (
                        <div className="admin-audit-detail-stack">
                          {detailParsed.stats.length > 0 && (
                            <div className="admin-audit-kv-list">
                              {detailParsed.stats.map((item) => (
                                <span key={`${item.key}-${item.val}`} className="admin-audit-kv-chip">
                                  <span className="admin-audit-kv-key">{item.key}:</span>{' '}
                                  <span className="admin-audit-kv-val">{item.val}</span>
                                </span>
                              ))}
                              {hasForensic && (
                                <button
                                  type="button"
                                  className="admin-fin-detail-hint"
                                  style={{ background: 'none', border: 0, padding: '2px 4px', cursor: 'pointer' }}
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setEventoDetalle(entry);
                                  }}
                                >
                                  Evidencia técnica →
                                </button>
                              )}
                            </div>
                          )}
                          {detailParsed.notes.map((item) => (
                            <p key={`${item.key}-${item.val}`} className="admin-audit-note">
                              <span className="admin-audit-kv-key">{item.key}:</span>{' '}
                              <span className="admin-audit-text">{item.val}</span>
                            </p>
                          ))}
                        </div>
                      ) : (
                        <span className="admin-audit-text">{detailParsed.text}</span>
                      )}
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

      <AdminDialog
        open={Boolean(eventoDetalle)}
        onClose={() => setEventoDetalle(null)}
        title="Detalle del Evento de Auditoría"
      >
        {eventoDetalle && (
          <div className="admin-fin-detail-modal">
            <div className="admin-fin-detail-hero">
              <div>
                <span className={`admin-pill ${eventoDetalle.meta.cls}`}>
                  {eventoDetalle.meta.label}
                </span>
                <div className="admin-cell-main" style={{ marginTop: 8, fontSize: '1.05rem' }}>
                  {eventoDetalle.actionTitle}
                </div>
                <span className="admin-cell-sub">{eventoDetalle.log.fechaHora}</span>
              </div>
              <code className="admin-audit-id-chip" title={eventoDetalle.log.id}>
                {shortId(eventoDetalle.log.id)}
              </code>
            </div>

            <div className="admin-subgrid-2">
              <div className="admin-info-box">
                <span className="admin-info-lbl">Actor Responsable</span>
                <span className="admin-cell-main">{eventoDetalle.actorInfo.primary}</span>
                <span className="admin-cell-sub">{eventoDetalle.actorInfo.secondary}</span>
              </div>
              <div className="admin-info-box">
                <span className="admin-info-lbl">Entidad Afectada</span>
                <span className="admin-cell-main">{eventoDetalle.entityInfo.primary}</span>
                <span className="admin-cell-sub">
                  {eventoDetalle.entityInfo.secondary || eventoDetalle.entityInfo.shortRef || 'Registro del club'}
                </span>
              </div>
            </div>

            {eventoDetalle.detailParsed.kind === 'kv' && eventoDetalle.detailParsed.stats.length > 0 && (
              <div className="admin-info-box">
                <span className="admin-info-lbl">Resumen del evento</span>
                <div className="admin-audit-kv-list" style={{ marginTop: 6 }}>
                  {eventoDetalle.detailParsed.stats.map((it) => (
                    <span key={`${it.key}-${it.val}`} className="admin-audit-kv-chip">
                      <span className="admin-audit-kv-key">{it.key}:</span>{' '}
                      <span className="admin-audit-kv-val">{it.val}</span>
                    </span>
                  ))}
                </div>
              </div>
            )}

            {eventoDetalle.detailParsed.forensic?.length > 0 && (
              <div className="admin-info-box">
                <span className="admin-info-lbl">Evidencia técnica e integridad (Solo auditoría)</span>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginTop: 8 }}>
                  {eventoDetalle.detailParsed.forensic.map((f) => (
                    <div key={f.key} style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                      <span className="admin-cell-sub" style={{ fontWeight: 700 }}>{f.key}</span>
                      <code
                        style={{
                          fontSize: '0.73rem',
                          wordBreak: 'break-all',
                          padding: '6px 8px',
                          borderRadius: 6,
                          backgroundColor: 'var(--bg-card)',
                          border: '1px solid var(--border-subtle)',
                          color: 'var(--ink-muted)',
                        }}
                      >
                        {f.val}
                      </code>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="admin-fin-detail-id-line">
              <span>ID inmutable:</span>
              <code className="admin-audit-id-chip">{eventoDetalle.log.id}</code>
            </div>

            <div className="admin-dialog-actions">
              <button
                type="button"
                className="admin-btn admin-btn-dark"
                onClick={() => setEventoDetalle(null)}
              >
                Cerrar
              </button>
            </div>
          </div>
        )}
      </AdminDialog>
    </AdminShell>
  );
}
