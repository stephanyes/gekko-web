function formatShortDate(raw) {
  if (!raw) return '—';
  const d = new Date(raw);
  if (Number.isNaN(d.getTime())) return String(raw);
  return d.toLocaleDateString('es-AR', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

function formatDateTime(raw) {
  if (!raw) return '—';
  const d = new Date(raw);
  if (Number.isNaN(d.getTime())) return String(raw);
  const date = d.toLocaleDateString('es-AR', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
  const time = d.toLocaleTimeString('es-AR', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });
  return `${date} • ${time}`;
}

function diffDays(raw) {
  if (!raw) return null;
  const target = new Date(raw);
  if (Number.isNaN(target.getTime())) return null;
  return Math.floor((target.getTime() - Date.now()) / 86_400_000);
}

export function mapPedidoEstadoToUi(estado) {
  switch (estado) {
    case 'EN_PREPARACION':
      return 'EN PREPARACIÓN';
    case 'EN_CAMINO':
      return 'EN CAMINO';
    case 'ENTREGADO':
      return 'ENTREGADO';
    case 'CANCELADO':
      return 'CANCELADO';
    case 'PENDIENTE':
    default:
      return 'PENDIENTE';
  }
}

export function mapPedidoEstadoToApi(estado) {
  const norm = String(estado || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim()
    .toUpperCase()
    .replace(/\s+/g, '_');
  if (
    ['PENDIENTE', 'EN_PREPARACION', 'EN_CAMINO', 'ENTREGADO', 'CANCELADO'].includes(
      norm,
    )
  ) {
    return norm;
  }
  return 'EN_PREPARACION';
}

export function mapPlanFromApi(plan) {
  return {
    id: plan.id,
    nombre: plan.nombre,
    gramos: plan.gramosTope,
    gramosTope: plan.gramosTope,
    precio: plan.precioMensual,
    precioMensual: plan.precioMensual,
    precioGramo: plan.precioGramo,
    enviosIncluidos: plan.enviosIncluidos ?? 1,
    goterosIncluidos: plan.goterosIncluidos ?? 0,
    descripcion: plan.descripcion || '',
  };
}

export function mapLoteFromApi(lote) {
  const isGrams = lote.unidad === 'GRAMOS' || lote.unidad === 'g';
  const stock = Number(lote.stockActual ?? 0);
  const critico = isGrams ? stock < 100 : stock <= 5;
  const terpenosTop = Array.isArray(lote.terpenosTop) ? lote.terpenosTop : [];
  return {
    codigo: lote.codigo,
    genetica: lote.genetica,
    tipo: lote.tipo,
    ratioPerfil: lote.ratioPerfil,
    sala: lote.sala,
    ubicacion: lote.sala,
    cosecha: formatShortDate(lote.fechaCurado),
    fechaCurado: lote.fechaCurado,
    responsable: lote.responsable || 'Responsable Cultivo',
    pesoInicialGr: Number(lote.pesoInicial ?? stock),
    stockActualGr: stock,
    unidad: isGrams ? 'g' : 'frascos',
    unidadApi: lote.unidad,
    thc: lote.thc,
    cbd: lote.cbd,
    cbg: lote.cbg,
    terpenos: lote.terpenos,
    terpenosTop,
    informePdf: lote.coaDisponible ? `COA_${lote.codigo}.pdf` : '',
    ensayo: lote.ensayo,
    visiblePortal: lote.visiblePortal !== false,
    alertaCritica: critico,
    critico,
  };
}

export function mapPedidoFromApi(pedido) {
  const items = Array.isArray(pedido.items) ? pedido.items : [];
  const contenido =
    items.length > 0
      ? items
          .map(
            (i) =>
              `${i.cantidad} ${i.unidad === 'GRAMOS' ? 'g' : 'fr.'} ${i.geneticaSnapshot}`,
          )
          .join(' + ')
      : `${pedido.totalGramos} g`;
  const primaryLote = items[0]?.loteCodigo || '—';

  return {
    remito: pedido.remito,
    socioId: pedido.socioId,
    socioNombre: pedido.socio?.nombre || pedido.socioId,
    dni: pedido.socio?.dniMasked || '—',
    reprocann: pedido.socio?.reprocannCodigo || 'Validado',
    modalidad: pedido.modalidad,
    domicilio: pedido.domicilioSnapshot || 'Sede Institucional',
    barrio: pedido.barrioSnapshot || 'CABA',
    franja: pedido.franja || '—',
    contenido,
    detalle: contenido,
    sub: pedido.modalidad === 'SEDE' ? 'Retiro Presencial Sede' : pedido.barrioSnapshot,
    entrega: pedido.domicilioSnapshot,
    lote: primaryLote,
    lab: 'Trazado Ley 27.350',
    precinto: pedido.precinto,
    estado: mapPedidoEstadoToUi(pedido.estado),
    estadoApi: pedido.estado,
    totalGramos: pedido.totalGramos,
    totalDerivados: pedido.totalDerivados,
    excedenteArs: pedido.excedenteArs,
    qrToken: pedido.qrToken,
    tieneRemitoPdf: Boolean(pedido.tieneRemitoPdf),
    fecha: formatShortDate(pedido.createdAt),
    createdAt: pedido.createdAt,
    items,
  };
}

export function mapAdminSocioFromApi(s) {
  const cert = s.reprocann || null;
  const dias = cert?.venceEl ? diffDays(cert.venceEl) : null;
  return {
    id: s.id,
    accesoWeb: s.accesoWeb || 'CON_CUENTA_WEB',
    contactoAsistido: s.contactoAsistido || '',
    nombre: s.nombre,
    dni: s.dniMasked || '*****',
    cuil: '',
    estadoCivil: '',
    profesion: '',
    email: s.accesoWeb === 'SIN_CUENTA_WEB' ? '' : s.email || '',
    telefono: s.telefono || '',
    barrio: s.barrio || '',
    domicilio: s.domicilio || '',
    desde: s.desde || '—',
    estado: s.estadoManual || 'ACTIVO',
    semaforoEstado: s.semaforoEstado || 'PENDIENTE',
    tipoSocio: s.tipoSocio || 'Sin categoría',
    reprocannId: cert?.id || null,
    reprocannCodigo: cert?.codigo || 'Sin cargar',
    reprocannVence: cert?.venceEl ? formatShortDate(cert.venceEl) : '—',
    reprocannDiasRestantes: dias ?? 0,
    reprocannEstado: cert?.estado || 'SIN_CARGAR',
    reprocannArchivo: cert?.codigo ? `${cert.codigo}.pdf` : '',
    reprocannHistorial: cert
      ? [
          {
            id: cert.id,
            fecha: formatShortDate(cert.venceEl),
            expediente: cert.codigo,
            estado: cert.estado,
            detalle: `Vence: ${formatShortDate(cert.venceEl)}`,
          },
        ]
      : [],
    medico: 'Equipo Médico Gekko (Secreto Médico)',
    patologia: 'Reservado en Portal Médico (Ley 26.529)',
    planId: s.plan?.id || null,
    planNombre: s.plan?.nombre || 'Sin plan asignado',
    planTopeGramos: s.plan?.gramosTope ?? 0,
    cupoUsadoGramos: s.cupoUsadoGramos ?? 0,
    goterosRetirados: s.goterosRetirados ?? 0,
    goterosIncluidos: s.plan?.goterosIncluidos ?? 0,
    enviosUsados: s.enviosUsados ?? 0,
    enviosIncluidos: s.plan?.enviosIncluidos ?? 0,
    cuotaMonto: s.plan?.precioMensual ?? 0,
    cuotaEstado: s.cuotaEstado || (s.plan ? 'PENDIENTE' : 'SIN_PLAN'),
    cuotaComprobante: '',
    adherenciaPct: 100,
    esquemaVia: 'Reservado en Portal Médico',
    proximoControl: 'Coordinado en Portal Médico',
    dispensaciones: [],
    bitacora: [],
  };
}

export function mapSocioResumenToSocio(resumen, pedidos = [], credencial = null) {
  const s = resumen.socio;
  const plan = resumen.plan;
  const rep = resumen.reprocann;
  const cupo = resumen.cupoMensual;
  const dispensaciones = pedidos.map(mapPedidoFromApi);

  return {
    id: s.id,
    accesoWeb: 'CON_CUENTA_WEB',
    contactoAsistido: '',
    nombre: s.nombre,
    dni: 'Protegido (AES-256)',
    email: s.email || '',
    telefono: s.telefono || '',
    barrio: s.barrio || '',
    domicilio: s.domicilio || s.barrio || '',
    desde: s.desde || '—',
    estado: s.estadoManual || 'ACTIVO',
    semaforoEstado: s.semaforoEstado || 'PENDIENTE',
    reprocannCodigo: rep?.codigo || 'Sin cargar',
    reprocannVence: rep?.venceEl ? formatShortDate(rep.venceEl) : '—',
    reprocannDiasRestantes: rep?.diasRestantes ?? 0,
    reprocannEstado: rep?.estado || 'SIN_CARGAR',
    reprocannHistorial: rep
      ? [
          {
            id: 'REP-ACTUAL',
            fecha: formatShortDate(rep.venceEl),
            expediente: rep.codigo,
            estado: rep.estado,
            detalle: `Vigencia hasta ${formatShortDate(rep.venceEl)}`,
          },
        ]
      : [],
    planId: plan?.id || null,
    planNombre: plan?.nombre || 'Sin plan asignado',
    planTopeGramos: cupo?.gramosTope ?? plan?.gramosTope ?? 0,
    cupoUsadoGramos: cupo?.cupoUsadoGramos ?? 0,
    goterosRetirados: cupo?.goterosRetirados ?? 0,
    goterosIncluidos: cupo?.goterosIncluidos ?? plan?.goterosIncluidos ?? 0,
    enviosUsados: cupo?.enviosUsados ?? 0,
    enviosIncluidos: cupo?.enviosIncluidos ?? plan?.enviosIncluidos ?? 0,
    cuotaMonto: plan?.precioMensual ?? 0,
    cuotaEstado: cupo?.cuotaEstado || 'SIN_PLAN',
    cuotaComprobante: cupo?.periodo || '',
    adherenciaPct: 100,
    dispensaciones,
    bitacora: [],
    credencialQrToken: credencial?.qrToken || null,
    credencialQrUrl: credencial?.qrUrl || null,
    credencialQrPngDataUrl: credencial?.qrPngDataUrl || null,
  };
}

export function mapSolicitudAltaFromApi(sol) {
  return {
    id: sol.id,
    nombre: sol.nombre,
    dni: sol.dniMasked || 'A validar',
    email: sol.email,
    telefono: sol.telefono,
    barrio: sol.barrio,
    domicilio: sol.domicilio,
    reprocann: sol.reprocannEstado,
    tieneReprocann: sol.tieneReprocann,
    planSugeridoId: sol.planSugeridoId,
    origen: sol.origen,
    estado: sol.estado,
    hace: formatShortDate(sol.createdAt),
    patologia: sol.motivoConsulta || 'Consulta institucional (sin diagnóstico)',
  };
}

export function mapSolicitudCambioPlanFromApi(
  sol,
  { plansById = new Map(), sociosById = new Map() } = {},
) {
  const planActualObj = sol.planActual || plansById.get(sol.planActualId);
  const planNuevoObj = sol.planSolicitado || plansById.get(sol.planSolicitadoId);
  const socioObj = sol.socio || sociosById.get(sol.socioId);

  return {
    id: sol.id,
    socioId: sol.socioId,
    socioNombre: socioObj?.nombre || sol.socioId,
    planActualId: sol.planActualId,
    planActual: planActualObj?.nombre || sol.planActualId,
    planSolicitadoId: sol.planSolicitadoId,
    planSolicitado: planNuevoObj?.nombre || sol.planSolicitadoId,
    cuotaActual: Number(
      planActualObj?.precioMensual ?? planActualObj?.precio ?? 0,
    ),
    cuotaNueva: Number(
      planNuevoObj?.precioMensual ?? planNuevoObj?.precio ?? 0,
    ),
    motivo: sol.motivo,
    estado: sol.estado,
    fecha: formatShortDate(sol.createdAt),
  };
}

export function mapFinanzasMovementFromApi(mov) {
  return {
    id: mov.id,
    periodo: mov.periodo,
    fecha: formatShortDate(mov.createdAt),
    tipo: mov.tipo,
    categoria: mov.categoria,
    concepto: mov.concepto,
    montoArs: mov.montoArs,
    medioPago: mov.medioPago,
    comprobante: mov.comprobanteRef || '—',
    proveedorNombre: mov.proveedorNombre || '',
    proveedorCuit: mov.proveedorCuit || '',
    documentoId: mov.documentoId || null,
    socioId: mov.socioId || '',
    pedidoRemito: mov.pedidoRemito || '',
    gramosDispensados: 0,
  };
}

export function mapAuditLogFromApi(log) {
  return {
    id: log.eventId,
    fechaHora: formatDateTime(log.timestampUtc),
    actor: log.actorNombre || log.actorEmail || log.actorId || 'Sistema',
    actorId: log.actorId || null,
    actorEmail: log.actorEmail || null,
    actorRol: log.actorRole || 'SISTEMA',
    accion: log.action,
    entidad: log.entidad || '',
    entidadId: log.entidadId || log.entidad || '—',
    metadata: log.metadata && typeof log.metadata === 'object' ? log.metadata : null,
    detalle: log.metadata ? JSON.stringify(log.metadata) : log.entidad || '',
  };
}

export function mapContratoFromApi(c) {
  const prefix = c.tipo === 'CONTRATO_ASOCIATIVO' ? 'CTR' : 'DEL';
  return {
    id: c.id,
    numeroCorrelativo: `#${prefix}-${String(c.numeroCorrelativo).padStart(4, '0')}`,
    tipo: c.tipo,
    socioId: c.socioId,
    socioNombre: c.socio?.nombre || c.socioId,
    estado: c.estado,
    origenFirma: c.origenFirma,
    archivoGenerado: c.tienePdfGenerado
      ? `${prefix}-${String(c.numeroCorrelativo).padStart(4, '0')}_generado.pdf`
      : '',
    archivoFirmado: c.tieneArchivoFirmado
      ? `${prefix}-${String(c.numeroCorrelativo).padStart(4, '0')}_firmado.pdf`
      : '',
    presidenteOng: 'Presidencia Gekko Club Social',
    estudioJuridico: 'Palomino y Asociados',
    createdAt: formatShortDate(c.createdAt),
    updatedAt: formatShortDate(c.firmadoAt || c.enviadoAt || c.createdAt),
  };
}

export function mapMedicoPacienteFromApi(p) {
  return {
    id: p.socioId,
    patientUuid: p.patientUuid,
    nombre: p.nombre,
    barrio: p.barrio,
    estado: p.estadoManual || 'ACTIVO',
    semaforoEstado: p.semaforoEstado || 'PENDIENTE',
    reprocannEstado: p.reprocann?.estado || 'SIN_CARGAR',
    reprocannCodigo: p.reprocann?.codigo || 'Sin cargar',
    reprocannVence: p.reprocann?.venceEl ? formatShortDate(p.reprocann.venceEl) : '—',
    reprocannDiasRestantes: p.reprocann?.venceEl ? diffDays(p.reprocann.venceEl) ?? 0 : 0,
    cie10Code: p.hce?.cie10Code || '',
    patologia: p.hce ? `${p.hce.cie10Code} — ${p.hce.cie10Label}` : 'Sin anamnesis cargada',
    alertaCyp450: Boolean(p.hce?.alertaCyp450),
    adherenciaPct: p.hce?.adherenciaPct ?? 100,
    proximoControl: p.hce?.proximoControl || 'A definir',
    dispensaciones: [],
    bitacora: [],
  };
}

export function mapHceFromApi(apiHce) {
  const record = apiHce?.record || null;
  const evolutions = Array.isArray(apiHce?.evolutions) ? apiHce.evolutions : [];
  const plans = Array.isArray(apiHce?.treatmentPlans) ? apiHce.treatmentPlans : [];
  const adverseEvents = Array.isArray(apiHce?.adverseEvents)
    ? apiHce.adverseEvents
    : [];
  const latestPlan = plans[0] || null;

  return {
    patientUuid: apiHce?.patientUuid || record?.patientUuid || null,
    cie10Code: record?.cie10Code || '',
    cie10Label: record?.cie10Label || '',
    comorbilidades: record?.comorbilidades || '',
    anamnesisCannabica: record?.anamnesisCannabica || '',
    medicacionConcomitante: record?.medicacionConcomitante || '',
    alertaCyp450: Boolean(record?.alertaCyp450),
    adherenciaPct: record?.adherenciaPct ?? 100,
    proximoControl: record?.proximoControl || '',
    planTerapeutico: latestPlan
      ? {
          ratioTarget: latestPlan.ratioTarget,
          viaAdministracion: latestPlan.viaAdministracion,
          posologiaSugerida: latestPlan.posologiaSugerida,
          activo: latestPlan.activo,
        }
      : null,
    evoluciones: evolutions.map((ev) => ({
      id: ev.id,
      fecha: formatDateTime(ev.createdAt),
      resumen: ev.resumen,
      notas: ev.notas,
      evaDolor: ev.evaDolor,
      evaSueno: ev.evaSueno,
      evaAnsiedad: ev.evaAnsiedad,
      frecuenciaCrisisSem: ev.frecuenciaCrisisSem,
      isAddendum: Boolean(ev.isAddendum),
      rectifiesEvolutionId: ev.rectifiesEvolutionId || null,
      firmaTipo: ev.firmaTipo,
    })),
    eventosAdversos: adverseEvents.map((ae) => ({
      id: ae.id,
      fecha: formatShortDate(ae.createdAt),
      lote: ae.loteCodigoRef || '—',
      sintoma: ae.symptom,
      severidad: ae.severity,
      accion: ae.actionTaken || '',
      estado: ae.estado,
      origen: ae.reportadoOrigen,
    })),
  };
}
