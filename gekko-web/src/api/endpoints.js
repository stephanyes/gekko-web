import { apiFetch, uploadBinaryDocument } from './client';

export const authApi = {
  login: (payload) =>
    apiFetch('/auth/login', { method: 'POST', body: payload, skipRefresh: true }),
  logout: () => apiFetch('/auth/logout', { method: 'POST', skipRefresh: true }),
  me: () => apiFetch('/auth/me'),
  refresh: () => apiFetch('/auth/refresh', { method: 'POST', skipRefresh: true }),
  setup2fa: () => apiFetch('/auth/2fa/setup', { method: 'POST' }),
  verify2fa: (code) =>
    apiFetch('/auth/2fa/verify', { method: 'POST', body: { code } }),
  requestPasswordReset: (email) =>
    apiFetch('/auth/password/reset-request', {
      method: 'POST',
      body: { email },
      skipRefresh: true,
    }),
  confirmPasswordReset: (payload) =>
    apiFetch('/auth/password/reset-confirm', {
      method: 'POST',
      body: payload,
      skipRefresh: true,
    }),
};

export const publicApi = {
  listGeneticas: () => apiFetch('/public/geneticas', { skipRefresh: true }),
  verificarQr: (tokenOrUrl) =>
    apiFetch('/public/verificar-qr', {
      query: { t: tokenOrUrl },
      skipRefresh: true,
    }),
  createSolicitudAlta: (payload) =>
    apiFetch('/public/solicitudes-alta', {
      method: 'POST',
      body: payload,
      skipRefresh: true,
    }),
};

export const socioApi = {
  getResumen: () => apiFetch('/socio/resumen'),
  listLotes: () => apiFetch('/socio/lotes'),
  listPedidos: () => apiFetch('/socio/pedidos'),
  createPedido: (payload) =>
    apiFetch('/socio/pedidos', { method: 'POST', body: payload }),
  getRemitoPdf: (remito) =>
    apiFetch(`/socio/pedidos/${encodeURIComponent(remito)}/remito`),
  getCredencial: () => apiFetch('/socio/credencial'),
  solicitarCambioPlan: (payload) =>
    apiFetch('/socio/plan/solicitar-cambio', { method: 'POST', body: payload }),
  getHceResumen: () => apiFetch('/socio/historia-clinica/resumen'),
  reportarEfectoAdverso: (payload) =>
    apiFetch('/socio/efectos-adversos', { method: 'POST', body: payload }),
  listContratos: () => apiFetch('/socio/contratos'),
  getContratoPdf: (contratoId, { inline = false, version } = {}) =>
    apiFetch(`/socio/contratos/${encodeURIComponent(contratoId)}/pdf`, {
      query: {
        ...(inline ? { inline: '1' } : {}),
        ...(version ? { version } : {}),
      },
    }),
  firmarContrato: (contratoId, payload = {}) =>
    apiFetch(`/socio/contratos/${encodeURIComponent(contratoId)}/firmar`, {
      method: 'POST',
      body: payload,
    }),
};

export const privacyApi = {
  exportMyData: () => apiFetch('/privacy/export'),
  requestDelete: (motivo) =>
    apiFetch('/privacy/delete-request', {
      method: 'POST',
      body: { motivo },
    }),
};

export const documentsApi = {
  upload: uploadBinaryDocument,
  getStatus: (id) => apiFetch(`/documents/${encodeURIComponent(id)}/status`),
  getDownloadUrl: (id, { inline = false } = {}) =>
    apiFetch(`/documents/${encodeURIComponent(id)}/download-url`, {
      query: inline ? { inline: '1' } : undefined,
    }),
};

export const adminApi = {
  getDashboard: () => apiFetch('/admin/dashboard'),
  runReprocannAlerts: () =>
    apiFetch('/admin/alerts/reprocann/run', { method: 'POST' }),
  listSocios: () => apiFetch('/admin/socios'),
  createSocio: (payload) =>
    apiFetch('/admin/socios', { method: 'POST', body: payload }),
  toggleSocioEstado: (id, payload) =>
    apiFetch(`/admin/socios/${encodeURIComponent(id)}/pausar`, {
      method: 'POST',
      body: payload,
    }),
  habilitarCuentaWeb: (id, payload) =>
    apiFetch(`/admin/socios/${encodeURIComponent(id)}/habilitar-cuenta-web`, {
      method: 'POST',
      body: payload,
    }),
  listStaffUsers: () => apiFetch('/admin/staff'),
  createStaffUser: (payload) =>
    apiFetch('/admin/staff', {
      method: 'POST',
      body: payload,
    }),
  toggleStaffUserStatus: (id, payload) =>
    apiFetch(`/admin/staff/${encodeURIComponent(id)}/estado`, {
      method: 'POST',
      body: payload,
    }),
  listSolicitudesAlta: () => apiFetch('/admin/solicitudes-alta'),
  aprobarSolicitudAlta: (id, payload = {}) =>
    apiFetch(`/admin/solicitudes-alta/${encodeURIComponent(id)}/aprobar`, {
      method: 'POST',
      body: payload,
    }),
  rechazarSolicitudAlta: (id, payload = {}) =>
    apiFetch(`/admin/solicitudes-alta/${encodeURIComponent(id)}/rechazar`, {
      method: 'POST',
      body: payload,
    }),
  validarReprocann: (certId, payload) =>
    apiFetch(`/admin/reprocann/${encodeURIComponent(certId)}/validar`, {
      method: 'POST',
      body: payload,
    }),
  listLotes: () => apiFetch('/admin/lotes'),
  createLote: (payload) =>
    apiFetch('/admin/lotes', { method: 'POST', body: payload }),
  toggleLoteVisibilidad: (codigo, visiblePortal) =>
    apiFetch(`/admin/lotes/${encodeURIComponent(codigo)}/visibilidad`, {
      method: 'PATCH',
      body: { visiblePortal },
    }),
  ajustarStockLote: (codigo, payload) =>
    apiFetch(`/admin/lotes/${encodeURIComponent(codigo)}/stock`, {
      method: 'PATCH',
      body: payload,
    }),
  registrarMerma: (codigo, payload) =>
    apiFetch(`/admin/lotes/${encodeURIComponent(codigo)}/merma`, {
      method: 'POST',
      body: payload,
    }),
  listPedidos: () => apiFetch('/admin/pedidos'),
  getRemitoPdf: (remito, { inline = false } = {}) =>
    apiFetch(`/admin/pedidos/${encodeURIComponent(remito)}/remito`, {
      query: inline ? { inline: '1' } : undefined,
    }),
  createPedidoAsistido: (payload) =>
    apiFetch('/admin/pedidos/asistido', { method: 'POST', body: payload }),
  actualizarEstadoPedido: (remito, estado) =>
    apiFetch(`/admin/pedidos/${encodeURIComponent(remito)}/estado`, {
      method: 'PATCH',
      body: { estado },
    }),
  cancelarPedido: (remito, motivo) =>
    apiFetch(`/admin/pedidos/${encodeURIComponent(remito)}/cancelar`, {
      method: 'POST',
      body: { motivo },
    }),
  validarQrOperativo: (qrToken) =>
    apiFetch('/admin/operativo/scan', { method: 'POST', body: { qrToken } }),
  listFinanzas: (periodo) =>
    apiFetch('/admin/finanzas/movimientos', {
      query: periodo ? { periodo } : undefined,
    }),
  createMovimientoFinanciero: (payload) =>
    apiFetch('/admin/finanzas/movimientos', { method: 'POST', body: payload }),
  extraerComprobanteFinanciero: async (file) => {
    const buffer = await file.arrayBuffer();
    return apiFetch('/admin/finanzas/extraer-comprobante', {
      method: 'POST',
      body: buffer,
      headers: {
        'Content-Type': file.type || 'application/octet-stream',
        'x-filename': encodeURIComponent(file.name),
      },
    });
  },
  listBitacora: (socioId) =>
    apiFetch(`/admin/socios/${encodeURIComponent(socioId)}/bitacora`),
  addBitacoraNota: (socioId, payload) =>
    apiFetch(`/admin/socios/${encodeURIComponent(socioId)}/bitacora`, {
      method: 'POST',
      body: payload,
    }),
  listAuditoria: (limit = 100) =>
    apiFetch('/admin/auditoria', { query: { limit } }),
  listPlanes: () => apiFetch('/admin/planes'),
  updatePlanPrecio: (planId, payload) =>
    apiFetch(`/admin/planes/${encodeURIComponent(planId)}`, {
      method: 'PATCH',
      body: payload,
    }),
  updateConfigPrecios: (payload) =>
    apiFetch('/admin/config/precios', { method: 'PATCH', body: payload }),
  listCambiosPlan: () => apiFetch('/admin/plan-cambios'),
  aprobarCambioPlan: (id) =>
    apiFetch(`/admin/plan-cambios/${encodeURIComponent(id)}/aprobar`, {
      method: 'POST',
    }),
  rechazarCambioPlan: (id) =>
    apiFetch(`/admin/plan-cambios/${encodeURIComponent(id)}/rechazar`, {
      method: 'POST',
    }),
  registrarPagoCuota: (socioId, payload) =>
    apiFetch(`/admin/cuotas/${encodeURIComponent(socioId)}/registrar-pago`, {
      method: 'PATCH',
      body: payload,
    }),
  listContratos: () => apiFetch('/admin/contratos'),
  getContratoPdf: (id, { inline = false, version } = {}) =>
    apiFetch(`/admin/contratos/${encodeURIComponent(id)}/pdf`, {
      query: {
        ...(inline ? { inline: '1' } : {}),
        ...(version ? { version } : {}),
      },
    }),
  generarContrato: (payload) =>
    apiFetch('/admin/contratos/generar', { method: 'POST', body: payload }),
  validarContrato: (id, payload = {}) =>
    apiFetch(`/admin/contratos/${encodeURIComponent(id)}/validar`, {
      method: 'POST',
      body: payload,
    }),
};

export const medicoApi = {
  listPacientes: () => apiFetch('/medico/pacientes'),
  getHce: (patientUuid) =>
    apiFetch(`/medico/pacientes/${encodeURIComponent(patientUuid)}/hce`),
  saveAnamnesis: (patientUuid, payload) =>
    apiFetch(`/medico/pacientes/${encodeURIComponent(patientUuid)}/anamnesis`, {
      method: 'POST',
      body: payload,
    }),
  addEvolucion: (patientUuid, payload) =>
    apiFetch(
      `/medico/pacientes/${encodeURIComponent(patientUuid)}/evoluciones`,
      { method: 'POST', body: payload },
    ),
  addOrientacion: (patientUuid, payload) =>
    apiFetch(
      `/medico/pacientes/${encodeURIComponent(patientUuid)}/orientacion`,
      { method: 'POST', body: payload },
    ),
  addEventoAdverso: (patientUuid, payload) =>
    apiFetch(
      `/medico/pacientes/${encodeURIComponent(patientUuid)}/eventos-adversos`,
      { method: 'POST', body: payload },
    ),
  listTurnos: () => apiFetch('/medico/turnos'),
  createTurno: (payload) =>
    apiFetch('/medico/turnos', { method: 'POST', body: payload }),
  updateTurno: (id, payload) =>
    apiFetch(`/medico/turnos/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      body: payload,
    }),
  addMedicoEquipo: (payload) =>
    apiFetch('/medico/equipo/medicos', { method: 'POST', body: payload }),
  asignarPaciente: (payload) =>
    apiFetch('/medico/asignaciones', { method: 'POST', body: payload }),
  getReporteMinSalud: () => apiFetch('/medico/reportes/minsalud'),
};

export const cultivoApi = {
  getDemandaRatios: () => apiFetch('/cultivo/demanda-ratios'),
};
