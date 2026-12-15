import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  mapAdminSocioFromApi,
  mapAuditLogFromApi,
  mapContratoFromApi,
  mapFinanzasMovementFromApi,
  mapHceFromApi,
  mapLoteFromApi,
  mapMedicoPacienteFromApi,
  mapPedidoEstadoToApi,
  mapPedidoFromApi,
  mapPlanFromApi,
  mapSocioResumenToSocio,
  mapSolicitudAltaFromApi,
  mapSolicitudCambioPlanFromApi,
} from '../api/adapters';
import {
  adminApi,
  authApi,
  documentsApi,
  medicoApi,
  privacyApi,
  publicApi,
  socioApi,
} from '../api/endpoints';
import { IS_API_ENABLED } from '../utils/siteConfig';
import { AdminContext, PENDING_ALTAS_KEY } from './adminContext';
import {
  EXTRA_GRAM_PRICE,
  MAX_TRANSPORT_GRAMS,
  MEMBERSHIP_PLANS,
  WELLNESS_PACK,
  getPlanByName,
} from './plans';
import {
  CIE10_CATALOG,
  INITIAL_EVENTOS_ADVERSOS,
  INITIAL_HCE_BY_SOCIO,
  INITIAL_MEDICOS_DIRECTORY,
  INITIAL_TURNOS_MEDICOS,
} from './medicoData';

const INITIAL_SOCIOS = [
  {
    id: 'GK-0142',
    nombre: 'Martín Ignacio Gómez',
    dni: '36.890.412',
    cuil: '20-36890412-4',
    estadoCivil: 'Soltero',
    profesion: 'Diseñador',
    email: 'martin.gomez@email.com',
    telefono: '+54 9 11 5412-8890',
    barrio: 'Palermo, CABA',
    domicilio: 'Thames 1840, Piso 4° B',
    desde: 'Marzo 2025',
    estado: 'ACTIVO',
    reprocannCodigo: '#REP-2026-88412-AR',
    reprocannExpediente: '#EXP-2026-88412',
    reprocannFechaEmision: '14 / Oct / 2025',
    reprocannVence: '14 / Oct / 2026',
    reprocannDiasRestantes: 210,
    reprocannEstado: 'APROBADO',
    reprocannArchivo: 'Certificado_REPROCANN_36890412.pdf',
    reprocannHistorial: [
      { id: 'REN-102', fecha: '14 / Oct / 2025', expediente: '#EXP-2026-88412', estado: 'APROBADO', detalle: 'Renovación anual aprobada (vigencia 1 año)' },
      { id: 'REN-041', fecha: '10 / Oct / 2024', expediente: '#EXP-2024-44109', estado: 'APROBADO', detalle: 'Alta inicial REPROCANN aprobada' },
    ],
    medico: 'Dra. Valeria Soria (MN 142.890)',
    patologia: 'Insomnio Crónico & Dolor Neuropático Lumbar',
    planNombre: 'Plan Equilibrio (30 g)',
    planTopeGramos: 30,
    cupoUsadoGramos: 25,
    goterosRetirados: 1,
    goterosIncluidos: 1,
    enviosUsados: 1,
    enviosIncluidos: 2,
    cuotaMonto: 360000,
    cuotaEstado: 'ABONADO',
    cuotaComprobante: '#REC-8821 (03/11)',
    adherenciaPct: 92,
    esquemaVia: 'Vaporización 180°C (Uso diurno) • Gotero Full Spectrum 1:1 (6 gotas nocturnas)',
    proximoControl: '10 de Febrero 2027 con Dra. Valeria M. Soria',
    dispensaciones: [
      { remito: '#PED-1094', fecha: '15 Nov 2026', detalle: '15 g • Cuban Linx', sub: 'Sala 2 - Catán', entrega: 'Thames 1840, Piso 4° B', franja: '14:00 a 16:00 hs', lote: '#CL-2604', lab: 'THC 22.8% • Lab. OK', estado: 'ENTREGADO' },
      { remito: '#PED-1041', fecha: '03 Nov 2026', detalle: '10 g • Early Lemon Berry', sub: '+ 1 Gotero 30ml 1:1', entrega: 'Thames 1840, Piso 4° B', franja: '15:00 a 17:00 hs', lote: '#ELB-2603', lab: 'THC 21.0% • Lab. OK', estado: 'ENTREGADO' },
      { remito: '#PED-0988', fecha: '18 Oct 2026', detalle: '20 g • Ghost Train Haze', sub: 'Sala 1 - Canning', entrega: 'Thames 1840, Piso 4° B', franja: '16:00 a 18:00 hs', lote: '#GTH-2602', lab: 'THC 24.5% • Lab. OK', estado: 'ENTREGADO' },
      { remito: '#PED-0912', fecha: '04 Oct 2026', detalle: '10 g • Mandarin Cookies', sub: 'Retiro Presencial Sede', entrega: 'Retiro en Sede Palermo', franja: '11:00 a 13:00 hs', lote: '#MC-2601', lab: 'THC 19.8% • Lab. OK', estado: 'ENTREGADO' },
      { remito: '#PED-0870', fecha: '19 Sep 2026', detalle: '15 g • Cuban Linx', sub: 'Sala 2 - Catán', entrega: 'Thames 1840, Piso 4° B', franja: '14:00 a 16:00 hs', lote: '#CL-2602', lab: 'THC 22.1% • Lab. OK', estado: 'ENTREGADO' },
      { remito: '#PED-0815', fecha: '05 Sep 2026', detalle: '15 g • Early Lemon Berry', sub: '+ 1 Gotero 30ml 1:1', entrega: 'Thames 1840, Piso 4° B', franja: '15:00 a 17:00 hs', lote: '#ELB-2601', lab: 'THC 20.6% • Lab. OK', estado: 'ENTREGADO' },
    ],
    bitacora: [
      { id: 14, fecha: '10 Nov 2026', hora: '16:40 hs', firmante: 'Dra. Valeria M. Soria (MN 142.890)', categoria: 'Clínica', lote: '#CL-2606 + 1:1', resumen: 'Control trimestral: buena respuesta', detalle: 'Excelente respuesta nocturna al gotero Full Spectrum 1:1 (6 gotas sublinguales). Se sugiere mantener genéticas cítricas (Cuban Linx / Early Lemon Berry) para uso diurno sin fatiga.' },
      { id: 13, fecha: '03 Nov 2026', hora: '11:15 hs', firmante: 'Admin Sede Palermo (L. Morales)', categoria: 'Admin / Cuota', lote: 'Plan Integral', resumen: 'Aporte Noviembre (#REC-8821)', detalle: 'Recepción y conciliación de comprobante correspondiente al aporte de sostenimiento Noviembre ($68.000 ARS). Cupo mensual de 30 g habilitado en portal.' },
      { id: 12, fecha: '18 Oct 2026', hora: '14:20 hs', firmante: 'Dra. Valeria M. Soria (MN 142.890)', categoria: 'Clínica', lote: '#GTH-2602', resumen: 'Alivio dolor lumbar (Ghost Train)', detalle: 'El paciente reporta alivio sostenido del dolor lumbar con vaporización a 180°C. No se registran efectos adversos ni taquicardia.' },
      { id: 11, fecha: '02 Sep 2026', hora: '12:30 hs', firmante: 'Auditoría Legal ONG', categoria: 'Legal ONG', lote: 'Domicilio CABA', resumen: 'Domicilio CABA verificado OK', detalle: 'Cambio de domicilio a Thames 1840, Piso 4° B (Palermo) validado contra certificado REPROCANN para habilitar logística segura Ley 27.350.' },
      { id: 10, fecha: '18 Nov 2025', hora: '15:00 hs', firmante: 'Dra. Valeria M. Soria (MN 142.890)', categoria: 'Clínica', lote: 'Inicio Esquema', resumen: 'Consulta de admisión terapéutica', detalle: 'Evaluación inicial positiva para tratamiento fitoterapéutico integral con ratio equilibrado 1:1 nocturno y sativa diurna.' },
      { id: 9, fecha: '14 Oct 2025', hora: '17:00 hs', firmante: 'Admin Sede Palermo', categoria: 'Legal ONG', lote: 'Credencial CR80', resumen: 'Alta & entrega de credencial', detalle: 'Declaración jurada y consentimiento informado firmados en sede. Credencial física CR80 entregada en mano con código QR de transporte verificado.' },
    ],
  },
  {
    id: 'GK-0138',
    nombre: 'Camila Ruiz',
    dni: '38.412.091',
    cuil: '27-38412091-1',
    estadoCivil: 'Casada',
    profesion: 'Arquitecta',
    email: 'camila.ruiz@email.com',
    telefono: '+54 9 11 6204-3190',
    barrio: 'Belgrano, CABA',
    domicilio: 'Av. Cabildo 2410, Piso 8° A',
    desde: 'Mayo 2025',
    estado: 'ACTIVO',
    reprocannCodigo: '#REP-2026-74109-AR',
    reprocannExpediente: '#EXP-2026-74109',
    reprocannFechaEmision: '22 / Ene / 2026',
    reprocannVence: '22 / Ene / 2027',
    reprocannDiasRestantes: 310,
    reprocannEstado: 'APROBADO',
    reprocannArchivo: 'Certificado_REPROCANN_38412091.pdf',
    reprocannHistorial: [
      { id: 'REN-110', fecha: '22 / Ene / 2026', expediente: '#EXP-2026-74109', estado: 'APROBADO', detalle: 'Emisión inicial vinculada a Gekko' },
    ],
    medico: 'Dr. Nicolás Echeverría (MN 119.304)',
    patologia: 'Migraña Crónica & Ansiedad Generalizada',
    planNombre: 'Plan Plus (15 g)',
    planTopeGramos: 15,
    cupoUsadoGramos: 10,
    goterosRetirados: 0,
    goterosIncluidos: 0,
    enviosUsados: 1,
    enviosIncluidos: 1,
    cuotaMonto: 195000,
    cuotaEstado: 'ABONADO',
    cuotaComprobante: '#REC-8790 (02/11)',
    adherenciaPct: 88,
    esquemaVia: 'Vaporización 175°C • Microdosis diurna Limoneno',
    proximoControl: '15 de Enero 2027',
    dispensaciones: [
      { remito: '#PED-1099', fecha: '18 Nov 2026', detalle: '10 g • Early Lemon Berry', sub: 'Envío CABA en camino', entrega: 'Av. Cabildo 2410, Piso 8° A', franja: '15:00 a 17:00 hs', lote: '#ELB-2603', lab: 'THC 21.0% • Lab. OK', estado: 'EN CAMINO' },
    ],
    bitacora: [
      { id: 1, fecha: '02 Nov 2026', hora: '10:30 hs', firmante: 'Admin Sede Palermo', categoria: 'Admin / Cuota', lote: 'Plan Inicial', resumen: 'Cuota social acreditada', detalle: 'Aporte mensual acreditado por transferencia bancaria.' },
    ],
  },
  {
    id: 'GK-0088',
    nombre: 'Sofía Pellegrini',
    dni: '33.745.102',
    cuil: '',
    estadoCivil: '',
    profesion: 'Docente',
    email: 'sofia.pellegrini@email.com',
    telefono: '+54 9 11 4901-7712',
    barrio: 'Villa Crespo, CABA',
    domicilio: 'Av. Corrientes 4890, Piso 2° C',
    desde: 'Enero 2025',
    estado: 'ACTIVO',
    reprocannCodigo: '#REP-2025-51004-AR',
    reprocannExpediente: '#EXP-2025-51004',
    reprocannFechaEmision: '01 / Dic / 2025',
    reprocannVence: '01 / Dic / 2026',
    reprocannDiasRestantes: 6,
    reprocannEstado: 'APROBADO',
    reprocannArchivo: 'Certificado_REPROCANN_33745102.pdf',
    reprocannHistorial: [
      { id: 'REN-088', fecha: '01 / Dic / 2025', expediente: '#EXP-2025-51004', estado: 'APROBADO', detalle: 'Vence en <= 7 días • Aviso enviado' },
    ],
    medico: 'Dra. Valeria Soria (MN 142.890)',
    patologia: 'Fibromialgia',
    planNombre: 'Plan Equilibrio (30 g)',
    planTopeGramos: 30,
    cupoUsadoGramos: 20,
    goterosRetirados: 1,
    goterosIncluidos: 1,
    enviosUsados: 1,
    enviosIncluidos: 2,
    cuotaMonto: 360000,
    cuotaEstado: 'PENDIENTE',
    cuotaComprobante: 'Vence 10/11',
    adherenciaPct: 95,
    esquemaVia: 'Gotero 1:1 + Flores Nocturnas',
    proximoControl: '24 de Noviembre 2026',
    dispensaciones: [],
    bitacora: [
      { id: 1, fecha: '14 Nov 2026', hora: '09:40 hs', firmante: 'Auditoría Legal ONG', categoria: 'Legal ONG', lote: 'REPROCANN', resumen: 'Aviso vencimiento en 9 días', detalle: 'Se envió recordatorio por WhatsApp para renovar trámite en Mi Argentina.' },
    ],
  },
  {
    id: 'GK-0104',
    nombre: 'Facundo Giménez',
    dni: '35.120.884',
    cuil: '20-35120884-8',
    estadoCivil: 'Soltero',
    profesion: '',
    email: 'facu.gimenez@email.com',
    telefono: '+54 9 11 5521-4098',
    barrio: 'Caballito, CABA',
    domicilio: 'Av. Pedro Goyena 820, Piso 6° B',
    desde: 'Febrero 2025',
    estado: 'ACTIVO',
    reprocannCodigo: '#REP-2025-60118-AR',
    reprocannExpediente: '#EXP-2025-60118',
    reprocannFechaEmision: '09 / Dic / 2025',
    reprocannVence: '09 / Dic / 2026',
    reprocannDiasRestantes: 14,
    reprocannEstado: 'APROBADO',
    reprocannArchivo: 'Certificado_REPROCANN_35120884.pdf',
    reprocannHistorial: [
      { id: 'REN-092', fecha: '09 / Dic / 2025', expediente: '#EXP-2025-60118', estado: 'APROBADO', detalle: 'Certificado vigente en alerta <= 15 días' },
    ],
    medico: 'Dr. Nicolás Echeverría (MN 119.304)',
    patologia: 'Estrés Postraumático & Insomnio',
    planNombre: 'Plan Plenitud (40 g)',
    planTopeGramos: 40,
    cupoUsadoGramos: 20,
    goterosRetirados: 1,
    goterosIncluidos: 1,
    enviosUsados: 2,
    enviosIncluidos: 3,
    cuotaMonto: 460000,
    cuotaEstado: 'ABONADO',
    cuotaComprobante: '#REC-8812 (04/11)',
    adherenciaPct: 90,
    esquemaVia: 'Vaporización + Extracto nocturno',
    proximoControl: '02 de Diciembre 2026',
    dispensaciones: [],
    bitacora: [],
  },
  {
    id: 'GK-0151',
    nombre: 'Tomás Roldán',
    dni: '31.882.004',
    cuil: '20-31882004-3',
    estadoCivil: 'Casado',
    profesion: 'Ingeniero',
    email: 'tomas.roldan@email.com',
    telefono: '+54 9 11 4401-9022',
    barrio: 'Colegiales, CABA',
    domicilio: 'Freire 1420, Piso 1°',
    desde: 'Abril 2025',
    estado: 'ACTIVO',
    reprocannCodigo: '#REP-2025-19402-AR',
    reprocannExpediente: '#EXP-2026-19402',
    reprocannFechaEmision: '21 / Dic / 2025',
    reprocannVence: '21 / Dic / 2026',
    reprocannDiasRestantes: 26,
    reprocannEstado: 'EN_PROCESO',
    reprocannArchivo: 'Certificado_REPROCANN_31882004.pdf',
    reprocannHistorial: [
      { id: 'REN-115', fecha: '20 / Nov / 2026', expediente: '#EXP-2026-19402', estado: 'EN_PROCESO', detalle: 'Re-autorización iniciada a 26 días del vencimiento' },
      { id: 'REN-051', fecha: '21 / Dic / 2025', expediente: '#EXP-2025-19402', estado: 'APROBADO', detalle: 'Certificado anterior' },
    ],
    medico: 'Dra. Sofía Méndez (MN 158.210)',
    patologia: 'Ansiedad Generalizada',
    planNombre: 'Plan Plus (15 g)',
    planTopeGramos: 15,
    cupoUsadoGramos: 5,
    goterosRetirados: 0,
    goterosIncluidos: 0,
    enviosUsados: 1,
    enviosIncluidos: 1,
    cuotaMonto: 195000,
    cuotaEstado: 'ABONADO',
    cuotaComprobante: '#REC-8830 (08/11)',
    adherenciaPct: 91,
    esquemaVia: 'Flores balanceadas diurnas',
    proximoControl: '18 de Diciembre 2026',
    dispensaciones: [
      { remito: '#PED-1065', fecha: '08 Nov 2026', detalle: '5 g • Early Lemon Berry', sub: 'Retiro en Sede Palermo', entrega: 'Sede Palermo Hollywood', franja: '11:00 a 13:00 hs', lote: '#ELB-2603', lab: 'THC 21.0% • Lab. OK', estado: 'ENTREGADO' },
    ],
    bitacora: [],
  },
  {
    id: 'GK-0155',
    nombre: 'Joaquín Sosa',
    dni: '39.210.445',
    cuil: '',
    estadoCivil: '',
    profesion: '',
    email: 'joaquin.sosa@email.com',
    telefono: '+54 9 11 6112-3380',
    barrio: 'Almagro, CABA',
    domicilio: 'Medrano 410, Depto 3',
    desde: 'Noviembre 2026',
    estado: 'PAUSADO',
    reprocannCodigo: 'En trámite',
    reprocannExpediente: '#EXP-2026-99104',
    reprocannFechaEmision: 'Pendiente',
    reprocannVence: 'Pendiente Mi Argentina',
    reprocannDiasRestantes: 0,
    reprocannEstado: 'EN_PROCESO',
    reprocannArchivo: 'Sin_Archivo.pdf',
    reprocannHistorial: [
      { id: 'REN-118', fecha: '22 / Nov / 2026', expediente: '#EXP-2026-99104', estado: 'EN_PROCESO', detalle: 'Trámite inicial en curso • Pendiente firma contractual' },
    ],
    medico: 'Dra. Sofía Méndez (MN 158.210)',
    patologia: 'Dolor cervical crónico',
    planNombre: 'Plan Esencial (10 g)',
    planTopeGramos: 10,
    cupoUsadoGramos: 0,
    goterosRetirados: 0,
    goterosIncluidos: 0,
    enviosUsados: 0,
    enviosIncluidos: 1,
    cuotaMonto: 130000,
    cuotaEstado: 'PENDIENTE',
    cuotaComprobante: 'Alta nueva',
    adherenciaPct: 100,
    esquemaVia: 'Pendiente primera entrevista',
    proximoControl: 'Diciembre 2026',
    dispensaciones: [],
    bitacora: [],
  },
  {
    id: 'GK-0160',
    nombre: 'Valentina Morales',
    dni: '41.320.518',
    cuil: '',
    estadoCivil: '',
    profesion: '',
    email: 'valen.morales@email.com',
    telefono: '+54 9 11 6814-2090',
    barrio: 'Núñez, CABA',
    domicilio: 'Av. del Libertador 7420, Piso 5° A',
    desde: 'Noviembre 2026',
    estado: 'PAUSADO',
    reprocannCodigo: '',
    reprocannExpediente: '',
    reprocannFechaEmision: '',
    reprocannVence: '',
    reprocannDiasRestantes: 0,
    reprocannEstado: 'SIN_CARGAR',
    reprocannArchivo: '',
    reprocannHistorial: [],
    medico: '',
    patologia: 'Consulta inicial pendiente',
    planNombre: '',
    planTopeGramos: 0,
    cupoUsadoGramos: 0,
    goterosRetirados: 0,
    goterosIncluidos: 0,
    enviosUsados: 0,
    enviosIncluidos: 0,
    cuotaMonto: 0,
    cuotaEstado: 'SIN_PLAN',
    cuotaComprobante: '',
    adherenciaPct: 0,
    esquemaVia: 'Pendiente evaluación médica',
    proximoControl: 'Sin turno asignado',
    dispensaciones: [],
    bitacora: [],
  },
  {
    id: 'GK-0158',
    nombre: 'Héctor Raúl Méndez',
    dni: '14.620.831',
    cuil: '20-14620831-3',
    estadoCivil: 'Viudo',
    profesion: 'Jubilado',
    accesoWeb: 'SIN_CUENTA_WEB',
    contactoAsistido: 'Hija: Laura Méndez (+54 9 11 4520-8812)',
    email: '',
    telefono: '+54 9 11 4520-8812',
    barrio: 'Caballito, CABA',
    domicilio: 'Av. Rivadavia 5140, Piso 2° C',
    desde: 'Agosto 2026',
    estado: 'ACTIVO',
    reprocannCodigo: '#REP-2026-44109-AR',
    reprocannExpediente: '#EXP-2026-44109',
    reprocannFechaEmision: '12 / Ago / 2026',
    reprocannVence: '12 / Ago / 2027',
    reprocannDiasRestantes: 259,
    reprocannEstado: 'APROBADO',
    reprocannArchivo: 'Certificado_REPROCANN_GK0158.pdf',
    reprocannHistorial: [
      {
        id: 'REN-905',
        fecha: '12 Ago 2026',
        expediente: '#EXP-2026-44109',
        estado: 'APROBADO',
        detalle: 'Carga presencial en sede (gestión asistida sin cuenta web)',
      },
    ],
    medico: 'Dra. Valeria Soria (MN 142.890)',
    patologia: 'G47.0 — Insomnio crónico y artrosis',
    planNombre: 'Plan Esencial (15 g)',
    planTopeGramos: 15,
    cupoUsadoGramos: 10,
    goterosRetirados: 1,
    goterosIncluidos: 0,
    enviosUsados: 0,
    enviosIncluidos: 1,
    cuotaMonto: 195000,
    cuotaEstado: 'ABONADO',
    cuotaComprobante: '#REC-8891 (Efectivo Sede)',
    adherenciaPct: 95,
    esquemaVia: 'Gotero sublingual nocturno + microdosis suave',
    proximoControl: 'Enero 2027',
    dispensaciones: [
      {
        fecha: '10 Nov 2026',
        remito: '#PED-1091',
        detalle: '10 g Early Lemon Berry + 1 Gotero 1:1',
        lote: '#ELB-2603',
        estado: 'ENTREGADO',
        modalidad: 'Retiro Presencial en Sede (Asistido)',
      },
    ],
    bitacora: [
      {
        id: 'BIT-901',
        fecha: '10 Nov 2026',
        categoria: 'Legal ONG',
        firmante: 'Admin Sede Palermo',
        resumen: 'Retiro presencial en sede (paciente sin cuenta web)',
        detalle: 'Retiro registrado por administración con autorización familiar y control REPROCANN vigente.',
      },
    ],
  },
];

const INITIAL_SOLICITUDES = [
  {
    id: 'SOL-304',
    nombre: 'Lucía Fernández',
    dni: '40.118.920',
    cuil: '27-40118920-6',
    estadoCivil: 'Soltera',
    profesion: 'Lic. en Psicología',
    email: 'lu.fernandez@email.com',
    telefono: '11 5842-9910',
    hace: 'Hace 2 hs',
    reprocann: '#REP-2026-95102-AR',
    reprocannVence: 'Nov 2027',
    barrio: 'Colegiales, CABA',
    domicilio: 'Conde 1120, Piso 3° A',
    patologia: 'Dolor crónico articular',
    planSugerido: 'Plan Equilibrio (30 g)',
    origen: '/asociarse',
    estado: 'NUEVA',
  },
  {
    id: 'SOL-305',
    nombre: 'Tomás Agustín Agüero',
    dni: '39.440.112',
    cuil: '',
    estadoCivil: '',
    profesion: '',
    email: 'tomas.aguero@email.com',
    telefono: '11 6319-4402',
    hace: 'Hace 5 hs',
    reprocann: 'En trámite (Indicación médica adjunta)',
    reprocannVence: 'Pendiente Mi Argentina',
    barrio: 'Núñez, CABA',
    domicilio: 'Manuela Pedraza 1940, PB',
    patologia: 'Trastorno del sueño',
    planSugerido: 'Plan Esencial (10 g)',
    origen: 'Portal Socios',
    estado: 'EN_PROCESO',
  },
];

const INITIAL_CONTRATOS_DELEGACIONES = [
  {
    id: 'DOC-101',
    numeroCorrelativo: '#CTR-0042',
    tipo: 'CONTRATO_ASOCIATIVO',
    socioId: 'GK-0142',
    socioNombre: 'Martín Ignacio Gómez',
    estado: 'ARCHIVADO',
    origenFirma: 'REMOTO_PORTAL',
    archivoGenerado: 'Contrato_Asociativo_CTR-0042_GK-0142.pdf',
    archivoFirmado: 'Contrato_CTR-0042_Firmado.pdf',
    presidenteOng: 'Mateo Villalba (Pres. Gekko)',
    estudioJuridico: 'Palomino y Asociados',
    createdAt: '14 Nov 2026',
    updatedAt: '15 Nov 2026',
  },
  {
    id: 'DOC-102',
    numeroCorrelativo: '#DEL-0042',
    tipo: 'DELEGACION_CULTIVO',
    socioId: 'GK-0142',
    socioNombre: 'Martín Ignacio Gómez',
    estado: 'ARCHIVADO',
    origenFirma: 'REMOTO_PORTAL',
    archivoGenerado: 'Delegacion_Cultivo_DEL-0042_GK-0142.pdf',
    archivoFirmado: 'Delegacion_DEL-0042_Firmada.pdf',
    presidenteOng: 'Mateo Villalba (Pres. Gekko)',
    estudioJuridico: 'Palomino y Asociados',
    createdAt: '14 Nov 2026',
    updatedAt: '15 Nov 2026',
  },
  {
    id: 'DOC-103',
    numeroCorrelativo: '#CTR-0040',
    tipo: 'CONTRATO_ASOCIATIVO',
    socioId: 'GK-0138',
    socioNombre: 'Camila Ruiz',
    estado: 'ARCHIVADO',
    origenFirma: 'REMOTO_PORTAL',
    archivoGenerado: 'Contrato_Asociativo_CTR-0040_GK-0138.pdf',
    archivoFirmado: 'Contrato_CTR-0040_Firmado.pdf',
    presidenteOng: 'Mateo Villalba (Pres. Gekko)',
    estudioJuridico: 'Palomino y Asociados',
    createdAt: '02 Nov 2026',
    updatedAt: '03 Nov 2026',
  },
  {
    id: 'DOC-104',
    numeroCorrelativo: '#DEL-0040',
    tipo: 'DELEGACION_CULTIVO',
    socioId: 'GK-0138',
    socioNombre: 'Camila Ruiz',
    estado: 'FIRMADO',
    origenFirma: 'REMOTO_PORTAL',
    archivoGenerado: 'Delegacion_Cultivo_DEL-0040_GK-0138.pdf',
    archivoFirmado: 'Delegacion_DEL-0040_Firmada.pdf',
    presidenteOng: 'Mateo Villalba (Pres. Gekko)',
    estudioJuridico: 'Palomino y Asociados',
    createdAt: '02 Nov 2026',
    updatedAt: '18 Nov 2026',
  },
  {
    id: 'DOC-105',
    numeroCorrelativo: '#CTR-0043',
    tipo: 'CONTRATO_ASOCIATIVO',
    socioId: 'GK-0088',
    socioNombre: 'Sofía Pellegrini',
    estado: 'ENVIADO',
    origenFirma: null,
    archivoGenerado: 'Contrato_Asociativo_CTR-0043_GK-0088.pdf',
    archivoFirmado: '',
    presidenteOng: 'Mateo Villalba (Pres. Gekko)',
    estudioJuridico: 'Palomino y Asociados',
    createdAt: '23 Nov 2026',
    updatedAt: '23 Nov 2026',
  },
  {
    id: 'DOC-106',
    numeroCorrelativo: '#DEL-0041',
    tipo: 'DELEGACION_CULTIVO',
    socioId: 'GK-0088',
    socioNombre: 'Sofía Pellegrini',
    estado: 'ARCHIVADO',
    origenFirma: 'PRESENCIAL_CLUB',
    archivoGenerado: 'Delegacion_Cultivo_DEL-0041_GK-0088.pdf',
    archivoFirmado: 'Delegacion_DEL-0041_SedeClub.jpg',
    presidenteOng: 'Mateo Villalba (Pres. Gekko)',
    estudioJuridico: 'Palomino y Asociados',
    createdAt: '10 Nov 2026',
    updatedAt: '11 Nov 2026',
  },
  {
    id: 'DOC-108',
    numeroCorrelativo: '#CTR-0044',
    tipo: 'CONTRATO_ASOCIATIVO',
    socioId: 'GK-0158',
    socioNombre: 'Héctor Raúl Méndez',
    estado: 'ARCHIVADO',
    origenFirma: 'PRESENCIAL_CLUB',
    archivoGenerado: 'Contrato_Asociativo_CTR-0044_GK-0158.pdf',
    archivoFirmado: 'Contrato_CTR-0044_SedeClub.pdf',
    presidenteOng: 'Mateo Villalba (Pres. Gekko)',
    estudioJuridico: 'Palomino y Asociados',
    createdAt: '12 Ago 2026',
    updatedAt: '12 Ago 2026',
  },
  {
    id: 'DOC-109',
    numeroCorrelativo: '#DEL-0044',
    tipo: 'DELEGACION_CULTIVO',
    socioId: 'GK-0158',
    socioNombre: 'Héctor Raúl Méndez',
    estado: 'ARCHIVADO',
    origenFirma: 'PRESENCIAL_CLUB',
    archivoGenerado: 'Delegacion_Cultivo_DEL-0044_GK-0158.pdf',
    archivoFirmado: 'Delegacion_DEL-0044_SedeClub.pdf',
    presidenteOng: 'Mateo Villalba (Pres. Gekko)',
    estudioJuridico: 'Palomino y Asociados',
    createdAt: '12 Ago 2026',
    updatedAt: '12 Ago 2026',
  },
  {
    id: 'DOC-107',
    numeroCorrelativo: '#CTR-0041',
    tipo: 'CONTRATO_ASOCIATIVO',
    socioId: 'GK-0104',
    socioNombre: 'Facundo Giménez',
    estado: 'FIRMADO',
    origenFirma: 'PRESENCIAL_CLUB',
    archivoGenerado: 'Contrato_Asociativo_CTR-0041_GK-0104.pdf',
    archivoFirmado: 'Contrato_CTR-0041_SedeClub.pdf',
    presidenteOng: 'Mateo Villalba (Pres. Gekko)',
    estudioJuridico: 'Palomino y Asociados',
    createdAt: '12 Nov 2026',
    updatedAt: '24 Nov 2026',
  },
  {
    id: 'DOC-108',
    numeroCorrelativo: '#CTR-0044',
    tipo: 'CONTRATO_ASOCIATIVO',
    socioId: 'GK-0151',
    socioNombre: 'Tomás Roldán',
    estado: 'ARCHIVADO',
    origenFirma: 'REMOTO_PORTAL',
    archivoGenerado: 'Contrato_Asociativo_CTR-0044_GK-0151.pdf',
    archivoFirmado: 'Contrato_CTR-0044_Firmado.pdf',
    presidenteOng: 'Mateo Villalba (Pres. Gekko)',
    estudioJuridico: 'Palomino y Asociados',
    createdAt: '08 Nov 2026',
    updatedAt: '09 Nov 2026',
  },
  {
    id: 'DOC-109',
    numeroCorrelativo: '#DEL-0043',
    tipo: 'DELEGACION_CULTIVO',
    socioId: 'GK-0151',
    socioNombre: 'Tomás Roldán',
    estado: 'FIRMADO',
    origenFirma: 'PRESENCIAL_CLUB',
    archivoGenerado: 'Delegacion_Cultivo_DEL-0043_GK-0151.pdf',
    archivoFirmado: 'Delegacion_DEL-0043_Firmada_Club.pdf',
    presidenteOng: 'Mateo Villalba (Pres. Gekko)',
    estudioJuridico: 'Palomino y Asociados',
    createdAt: '22 Nov 2026',
    updatedAt: '24 Nov 2026',
  },
];

const INITIAL_AUDIT_LOGS = [
  {
    id: 'AUD-505',
    fechaHora: '24 Nov 2026 • 19:40',
    actor: 'Admin Sede Palermo',
    actorRol: 'ADMIN',
    accion: 'FIRMA_PRESENCIAL_CLUB',
    entidadId: '#DEL-0043',
    detalle: 'Subió foto/PDF firmado en el club para Tomás Roldán (#GK-0151). Semáforo recalculado → ACTIVO.',
  },
  {
    id: 'AUD-504',
    fechaHora: '24 Nov 2026 • 17:15',
    actor: 'Admin Sede Palermo',
    actorRol: 'ADMIN',
    accion: 'FIRMA_PRESENCIAL_CLUB',
    entidadId: '#CTR-0041',
    detalle: 'Cargó contrato firmado presencialmente para Facundo Giménez (#GK-0104).',
  },
  {
    id: 'AUD-503',
    fechaHora: '23 Nov 2026 • 16:05',
    actor: 'Sistema Outbox',
    actorRol: 'ADMIN',
    accion: 'CONTRATO_ENVIADO',
    entidadId: '#CTR-0043',
    detalle: 'Contrato Asociativo #CTR-0043 enviado al portal de Sofía Pellegrini (#GK-0088).',
  },
  {
    id: 'AUD-502',
    fechaHora: '20 Nov 2026 • 11:20',
    actor: 'Admin Sede Palermo',
    actorRol: 'ADMIN',
    accion: 'REPROCANN_ALERTA_7D',
    entidadId: '#GK-0088',
    detalle: 'Notificación de vencimiento REPROCANN (<= 7 días) enviada a Sofía Pellegrini y médico asignado.',
  },
  {
    id: 'AUD-501',
    fechaHora: '15 Nov 2026 • 18:10',
    actor: 'Admin Sede Palermo',
    actorRol: 'ADMIN',
    accion: 'DOCUMENTO_ARCHIVADO',
    entidadId: '#CTR-0042',
    detalle: 'Archivó Contrato #CTR-0042 y Delegación #DEL-0042 de Martín Gómez (#GK-0142).',
  },
  {
    id: 'AUD-500',
    fechaHora: '14 Nov 2026 • 15:30',
    actor: 'Admin Sede Palermo',
    actorRol: 'ADMIN',
    accion: 'ALTA_SOCIO_INGRESO',
    entidadId: '#GK-0160',
    detalle: 'Registró ingreso inicial de Valentina Morales (#GK-0160) pendiente de plan, médico y REPROCANN.',
  },
  {
    id: 'AUD-499',
    fechaHora: '12 Nov 2026 • 13:05',
    actor: 'Admin Sede Palermo',
    actorRol: 'ADMIN',
    accion: 'REPROCANN_ALERTA_15D',
    entidadId: '#GK-0104',
    detalle: 'Recordatorio de vencimiento REPROCANN (<= 15 días) enviado a Facundo Giménez (#GK-0104).',
  },
  {
    id: 'AUD-498',
    fechaHora: '11 Nov 2026 • 17:45',
    actor: 'Admin Sede Palermo',
    actorRol: 'ADMIN',
    accion: 'FIRMA_PRESENCIAL_CLUB',
    entidadId: '#DEL-0041',
    detalle: 'Cargó delegación presencial firmada en sede para Sofía Pellegrini (#GK-0088).',
  },
  {
    id: 'AUD-497',
    fechaHora: '08 Nov 2026 • 10:20',
    actor: 'Admin Sede Palermo',
    actorRol: 'ADMIN',
    accion: 'CUOTA_CONCILIADA',
    entidadId: '#GK-0151',
    detalle: 'Concilió aporte mensual noviembre de Tomás Roldán (#GK-0151) por $195.000 ARS.',
  },
  {
    id: 'AUD-496',
    fechaHora: '03 Nov 2026 • 11:15',
    actor: 'Admin Sede Palermo',
    actorRol: 'ADMIN',
    accion: 'CUOTA_CONCILIADA',
    entidadId: '#GK-0142',
    detalle: 'Concilió comprobante #REC-8821 de Martín Gómez (#GK-0142) por $360.000 ARS.',
  },
];

const INITIAL_AUDIT_TEMPLATE = {
  incluirPadronSemaforo: true,
  incluirReprocannExpedientes: true,
  incluirContratosArchivados: true,
  incluirHistorialRenovaciones: true,
  notasAuditor: 'Template temporal configurable bajo asesoría de Palomino y Asociados (Ley 27.350).',
};

function calcularSemaforoDesdeDocs(socioId, docs) {
  const propios = docs.filter((d) => d.socioId === socioId);
  if (propios.length === 0) return 'BLOQUEADO';
  const hasContratoOk = propios.some(
    (d) => d.tipo === 'CONTRATO_ASOCIATIVO' && (d.estado === 'FIRMADO' || d.estado === 'ARCHIVADO')
  );
  const hasDelegacionOk = propios.some(
    (d) => d.tipo === 'DELEGACION_CULTIVO' && (d.estado === 'FIRMADO' || d.estado === 'ARCHIVADO')
  );
  return hasContratoOk && hasDelegacionOk ? 'ACTIVO' : 'PENDIENTE';
}

const INITIAL_LOTES = [
  {
    codigo: '#CL-2606',
    genetica: 'Cuban Linx',
    tipo: 'Sativa Dominante',
    sala: 'Sala 2 - Catán',
    cosecha: '02/10/2026 (Curado 44 días)',
    ubicacion: 'Sala 2 - Catán',
    responsable: 'Ing. Agr. Lucas M. Varela',
    pesoInicialGr: 1450,
    stockActualGr: 320,
    unidad: 'g',
    thc: '22.8%',
    cbd: '0.6%',
    cbg: '1.4%',
    terpenos: '3.15%',
    terpenosTop: ['Terpinoleno 1.24%', 'Limoneno 0.98%', 'Beta-Mirceno 0.62%'],
    informePdf: 'Informe_Cromatografico_CONICET_Lote_CL2606.pdf',
    ensayo: '#AR-2026-9941',
    visiblePortal: true,
    alertaCritica: false,
  },
  {
    codigo: '#ELB-2603',
    genetica: 'Early Lemon Berry',
    tipo: 'Híbrida Sativa',
    sala: 'Sala 2 - Catán',
    cosecha: '18/09/2026 (Curado 52 días)',
    ubicacion: 'Sala 2 - Catán',
    responsable: 'Ing. Agr. Lucas M. Varela',
    pesoInicialGr: 1200,
    stockActualGr: 420,
    unidad: 'g',
    thc: '21.0%',
    cbd: '0.8%',
    cbg: '1.1%',
    terpenos: '2.85%',
    terpenosTop: ['Limoneno 1.12%', 'Mirceno 0.88%', 'Cariofileno 0.45%'],
    informePdf: 'Informe_Cromatografico_UBA_Lote_ELB2603.pdf',
    ensayo: '#AR-2026-9402',
    visiblePortal: true,
    alertaCritica: false,
  },
  {
    codigo: '#GTH-2602',
    genetica: 'Ghost Train Haze',
    tipo: 'Sativa Pura',
    sala: 'Sala 1 - Canning',
    cosecha: '10/09/2026 (Curado 58 días)',
    ubicacion: 'Sala 1 - Canning',
    responsable: 'Ing. Agr. Lucas M. Varela',
    pesoInicialGr: 1600,
    stockActualGr: 680,
    unidad: 'g',
    thc: '24.5%',
    cbd: '0.4%',
    cbg: '1.2%',
    terpenos: '2.60%',
    terpenosTop: ['Terpinoleno 1.05%', 'Mirceno 0.72%', 'Limoneno 0.51%'],
    informePdf: 'Informe_Cromatografico_CONICET_Lote_GTH2602.pdf',
    ensayo: '#AR-2026-9120',
    visiblePortal: true,
    alertaCritica: false,
  },
  {
    codigo: '#MC-2601',
    genetica: 'Mandarin Cookies',
    tipo: 'Índica Dominante',
    sala: 'Sala 1 - Canning',
    cosecha: '25/08/2026 (Curado 65 días)',
    ubicacion: 'Sala 1 - Canning',
    responsable: 'Ing. Agr. Lucas M. Varela',
    pesoInicialGr: 950,
    stockActualGr: 45,
    unidad: 'g',
    thc: '19.8%',
    cbd: '1.2%',
    cbg: '0.9%',
    terpenos: '2.40%',
    terpenosTop: ['Limoneno 0.94%', 'Cariofileno 0.78%', 'Linalool 0.34%'],
    informePdf: 'Informe_Cromatografico_UBA_Lote_MC2601.pdf',
    ensayo: '#AR-2026-8811',
    visiblePortal: true,
    alertaCritica: true,
  },
  {
    codigo: '#FS-12',
    genetica: 'Gotero Full Spectrum 1:1 (30ml)',
    tipo: 'Extracto Sublingual',
    sala: 'Sala 1 - Canning',
    cosecha: '05/10/2026 (Curado 40 días)',
    ubicacion: 'Sala 1 - Canning',
    responsable: 'Dr. Bioq. H. Méndez',
    pesoInicialGr: 40,
    stockActualGr: 3,
    unidad: 'frascos',
    thc: '15mg/ml',
    cbd: '15mg/ml',
    cbg: '2mg/ml',
    terpenos: 'Full Profile',
    terpenosTop: ['Mirceno', 'Cariofileno', 'Linalool'],
    informePdf: 'Informe_Cromatografico_CONICET_FS12.pdf',
    ensayo: '#AR-2026-9710',
    visiblePortal: true,
    alertaCritica: true,
  },
];

const INITIAL_PEDIDOS = [
  {
    remito: '#PED-1098',
    socioId: 'GK-0142',
    socioNombre: 'Martín Ignacio Gómez',
    dni: '36.890.412',
    reprocann: '#REP-2026-88412-AR',
    domicilio: 'Thames 1840, Piso 4° B',
    barrio: 'Palermo',
    franja: '14:00 a 16:00 hs',
    contenido: '15 g Cuban Linx',
    lote: '#CL-2606',
    precinto: 'PRC-88120',
    estado: 'ENTREGADO',
  },
  {
    remito: '#PED-1099',
    socioId: 'GK-0138',
    socioNombre: 'Camila Ruiz',
    dni: '38.412.091',
    reprocann: '#REP-2026-74109-AR',
    domicilio: 'Av. Cabildo 2410, Piso 8° A',
    barrio: 'Belgrano',
    franja: '15:00 a 17:00 hs',
    contenido: '10 g Early Lemon Berry',
    lote: '#ELB-2603',
    precinto: 'PRC-88124',
    estado: 'EN CAMINO',
  },
  {
    remito: '#PED-1102',
    socioId: 'GK-0104',
    socioNombre: 'Facundo Giménez',
    dni: '35.120.884',
    reprocann: '#REP-2025-60118-AR',
    domicilio: 'Av. Pedro Goyena 820, Piso 6° B',
    barrio: 'Caballito',
    franja: '16:00 a 18:00 hs',
    contenido: '20 g Ghost Train Haze',
    lote: '#GTH-2602',
    precinto: 'PRC-88129',
    estado: 'EN CAMINO',
  },
  {
    remito: '#PED-1105',
    socioId: 'GK-0088',
    socioNombre: 'Sofía Pellegrini',
    dni: '33.745.102',
    reprocann: '#REP-2025-51004-AR',
    domicilio: 'Av. Corrientes 4890, Piso 2° C',
    barrio: 'Villa Crespo',
    franja: '17:00 a 19:00 hs',
    contenido: '10 g Mandarin + 1 Gotero 1:1',
    lote: '#MC-2601',
    precinto: 'PRC-88135',
    estado: 'EN PREPARACIÓN',
  },
];

const AUTH_STORAGE_KEY = 'gekko-auth-session';

function readStoredAuth() {
  try {
    const raw = sessionStorage.getItem(AUTH_STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function readPendingAltas() {
  try {
    const raw = sessionStorage.getItem(PENDING_ALTAS_KEY);
    if (!raw) return [];
    sessionStorage.removeItem(PENDING_ALTAS_KEY);
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

const INITIAL_FINANZAS_MOVIMIENTOS = [
  {
    id: 'FIN-201',
    periodo: '2026-11',
    fecha: '18 Nov 2026',
    tipo: 'INGRESO',
    categoria: 'CUOTA_SOCIAL',
    concepto: 'Cuota Social Noviembre — Martín Ignacio Gómez (#GK-0142)',
    montoArs: 360000,
    medioPago: 'Transferencia',
    comprobante: '#REC-8821',
    socioId: 'GK-0142',
    pedidoRemito: '',
    gramosDispensados: 0,
  },
  {
    id: 'FIN-202',
    periodo: '2026-11',
    fecha: '15 Nov 2026',
    tipo: 'INGRESO',
    categoria: 'EXCEDENTE_DISPENSACION',
    concepto: 'Excedente dispensación 15 g fuera de plan — Pedido #PED-1102',
    montoArs: 195000,
    medioPago: 'Mercado Pago',
    comprobante: '#MP-77410',
    socioId: 'GK-0104',
    pedidoRemito: '#PED-1102',
    gramosDispensados: 15,
  },
  {
    id: 'FIN-203',
    periodo: '2026-11',
    fecha: '12 Nov 2026',
    tipo: 'INGRESO',
    categoria: 'CUOTA_SOCIAL',
    concepto: 'Cuota Social Noviembre — Facundo Giménez (#GK-0104)',
    montoArs: 460000,
    medioPago: 'Transferencia',
    comprobante: '#REC-8812',
    socioId: 'GK-0104',
    pedidoRemito: '',
    gramosDispensados: 0,
  },
  {
    id: 'FIN-204',
    periodo: '2026-11',
    fecha: '10 Nov 2026',
    tipo: 'INGRESO',
    categoria: 'CUOTA_SOCIAL',
    concepto: 'Cuota Social Noviembre — Camila Ruiz & Tomás Roldán',
    montoArs: 390000,
    medioPago: 'Transferencia',
    comprobante: '#REC-8790 / #REC-8830',
    socioId: 'GK-0138',
    pedidoRemito: '',
    gramosDispensados: 0,
  },
  {
    id: 'FIN-205',
    periodo: '2026-11',
    fecha: '11 Nov 2026',
    tipo: 'EGRESO',
    categoria: 'LABORATORIO',
    concepto: 'Ensayo cromatográfico UBA/CONICET — Lote #ELB-2603',
    montoArs: 185000,
    medioPago: 'Transferencia',
    comprobante: 'FC-C #00412',
    socioId: '',
    pedidoRemito: '',
    gramosDispensados: 0,
  },
  {
    id: 'FIN-206',
    periodo: '2026-11',
    fecha: '09 Nov 2026',
    tipo: 'EGRESO',
    categoria: 'LOGISTICA',
    concepto: 'Cadetería & Logística CABA (4 entregas con precinto)',
    montoArs: 92000,
    medioPago: 'Efectivo Sede',
    comprobante: 'LIQ-NOV-02',
    socioId: '',
    pedidoRemito: '',
    gramosDispensados: 0,
  },
  {
    id: 'FIN-207',
    periodo: '2026-11',
    fecha: '05 Nov 2026',
    tipo: 'EGRESO',
    categoria: 'INSUMOS_CULTIVO',
    concepto: 'Nutrientes orgánicos, sustrato y filtros Sala 1 & Sala 2',
    montoArs: 265000,
    medioPago: 'Transferencia',
    comprobante: 'FC-A #00891',
    socioId: '',
    pedidoRemito: '',
    gramosDispensados: 0,
  },
  {
    id: 'FIN-190',
    periodo: '2026-10',
    fecha: '28 Oct 2026',
    tipo: 'INGRESO',
    categoria: 'CUOTA_SOCIAL',
    concepto: 'Cierre consolidado aportes Octubre 2026 (4 socios)',
    montoArs: 1210000,
    medioPago: 'Transferencia',
    comprobante: 'CIERRE-OCT-26',
    socioId: '',
    pedidoRemito: '',
    gramosDispensados: 0,
  },
  {
    id: 'FIN-191',
    periodo: '2026-10',
    fecha: '21 Oct 2026',
    tipo: 'EGRESO',
    categoria: 'HONORARIOS',
    concepto: 'Asesoramiento jurídico mensual & mantenimiento sede',
    montoArs: 410000,
    medioPago: 'Transferencia',
    comprobante: 'FC-C #00389',
    socioId: '',
    pedidoRemito: '',
    gramosDispensados: 0,
  },
];

// Serie histórica consolidada para análisis de crecimiento mensual (6 meses) y anual
const INITIAL_FINANZAS_HISTORICO = [
  { periodo: '2026-06', label: 'Jun 26', ingresos: 820000, egresos: 495000, sociosActivos: 4, gramosDispensados: 45, excedentesArs: 65000 },
  { periodo: '2026-07', label: 'Jul 26', ingresos: 940000, egresos: 510000, sociosActivos: 4, gramosDispensados: 52, excedentesArs: 91000 },
  { periodo: '2026-08', label: 'Ago 26', ingresos: 1060000, egresos: 480000, sociosActivos: 5, gramosDispensados: 60, excedentesArs: 117000 },
  { periodo: '2026-09', label: 'Sep 26', ingresos: 1150000, egresos: 530000, sociosActivos: 5, gramosDispensados: 64, excedentesArs: 130000 },
];

const INITIAL_FINANZAS_ANUAL = [
  { year: '2025', label: 'Año 2025 (Consolidado)', ingresos: 7420000, egresos: 4380000, gramosDispensados: 485 },
];

function buildSolicitudFromPayload(payload, idxOffset = 0) {
  return {
    id: `SOL-${306 + idxOffset}`,
    nombre: payload.nombre,
    dni: payload.dni || 'A validar',
    cuil: payload.cuil || '',
    estadoCivil: payload.estadoCivil || '',
    profesion: payload.profesion || '',
    email: payload.email,
    telefono: payload.telefono || '11 5000-0000',
    hace: 'Recién enviada',
    reprocann: payload.reprocann || 'En trámite',
    reprocannVence: 'Pendiente validación',
    barrio: payload.barrio || 'CABA',
    domicilio: payload.domicilio || 'A confirmar',
    patologia: payload.patologia || 'Consulta fitoterapéutica',
    planSugerido: 'Plan Equilibrio (30 g)',
    origen: payload.origen || 'Web /asociarse',
    estado: 'NUEVA',
  };
}

export function AdminProvider({ children }) {
  const [socios, setSocios] = useState(INITIAL_SOCIOS);
  const [solicitudesAlta, setSolicitudesAlta] = useState(() => {
    const pending = readPendingAltas().map((p, idx) =>
      buildSolicitudFromPayload(p, INITIAL_SOLICITUDES.length + idx)
    );
    return [...pending, ...INITIAL_SOLICITUDES];
  });
  const [solicitudesCambioPlan, setSolicitudesCambioPlan] = useState([]);
  const [contratosDelegaciones, setContratosDelegaciones] = useState(INITIAL_CONTRATOS_DELEGACIONES);
  const [auditLogs, setAuditLogs] = useState(INITIAL_AUDIT_LOGS);
  const [auditLogsTotal, setAuditLogsTotal] = useState(null);
  const [auditReportTemplate, setAuditReportTemplate] = useState(INITIAL_AUDIT_TEMPLATE);
  const [finanzasMovimientos, setFinanzasMovimientos] = useState(INITIAL_FINANZAS_MOVIMIENTOS);
  const [medicosDirectory, setMedicosDirectory] = useState(INITIAL_MEDICOS_DIRECTORY);
  const [turnosMedicos, setTurnosMedicos] = useState(INITIAL_TURNOS_MEDICOS);
  const [eventosAdversos, setEventosAdversos] = useState(INITIAL_EVENTOS_ADVERSOS);
  const [hcePorSocio, setHcePorSocio] = useState(INITIAL_HCE_BY_SOCIO);
  const [lotes, setLotes] = useState(INITIAL_LOTES);
  const [pedidos, setPedidos] = useState(INITIAL_PEDIDOS);
  const [membershipPlans, setMembershipPlans] = useState(() =>
    MEMBERSHIP_PLANS.map((p) => ({ ...p }))
  );
  const [extraGramPrice, setExtraGramPrice] = useState(EXTRA_GRAM_PRICE);
  const [wellnessPack, setWellnessPack] = useState(WELLNESS_PACK);
  const [simularCuentaNueva, setSimularCuentaNueva] = useState(false);
  const [authSession, setAuthSession] = useState(() =>
    IS_API_ENABLED ? null : readStoredAuth(),
  );
  const [authLoading, setAuthLoading] = useState(IS_API_ENABLED);
  const [reporteMinSaludApi, setReporteMinSaludApi] = useState(null);
  const [socioActivoId, setSocioActivoId] = useState(() => {
    const stored = readStoredAuth();
    return stored?.role === 'SOCIO' && stored?.socioId ? stored.socioId : 'GK-0142';
  });
  const [carrito, setCarrito] = useState([]);
  const [toastMsg, setToastMsg] = useState('');
  const [toastDetail, setToastDetail] = useState('');
  const [toastType, setToastType] = useState('success');
  const [activeDialogEl, setActiveDialogEl] = useState(null);
  const toastTimerRef = useRef(null);

  const persistAuth = (nextSession) => {
    setAuthSession(nextSession);
    try {
      if (nextSession) {
        sessionStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(nextSession));
      } else {
        sessionStorage.removeItem(AUTH_STORAGE_KEY);
      }
    } catch {
      // Storage unavailable in restricted browser context
    }
  };

  const socioActualBase = socios.find((s) => s.id === socioActivoId) || socios[0];

  const socioActual = useMemo(
    () =>
      simularCuentaNueva
        ? {
            ...socioActualBase,
            estado: 'PAUSADO',
            planNombre: '',
            planTopeGramos: 0,
            cupoUsadoGramos: 0,
            goterosIncluidos: 0,
            goterosRetirados: 0,
            enviosIncluidos: 0,
            enviosUsados: 0,
            cuotaMonto: 0,
            cuotaEstado: 'SIN_PLAN',
            cuotaComprobante: 'Pendiente de asignación',
            reprocannCodigo: '',
            reprocannExpediente: '',
            reprocannEstado: 'SIN_CARGAR',
            reprocannVence: 'Sin cargar',
            reprocannDiasRestantes: 0,
            reprocannArchivo: '',
            medico: '',
            patologia: 'Pendiente de entrevista inicial',
            proximoControl: 'Pendiente de asignación',
            dispensaciones: [],
          }
        : socioActualBase,
    [simularCuentaNueva, socioActualBase]
  );

  const getExtraGramPriceForSocio = useCallback(
    () => Number(extraGramPrice),
    [extraGramPrice]
  );

  const clearToast = useCallback(() => {
    if (toastTimerRef.current) {
      clearTimeout(toastTimerRef.current);
      toastTimerRef.current = null;
    }
    setToastMsg('');
    setToastDetail('');
  }, []);

  const notify = (msg, type = 'success', detail = '') => {
    if (toastTimerRef.current) {
      clearTimeout(toastTimerRef.current);
    }
    setToastMsg(msg);
    setToastDetail(detail);
    setToastType(type);
    toastTimerRef.current = setTimeout(() => {
      setToastMsg('');
      setToastDetail('');
      toastTimerRef.current = null;
    }, detail ? 5000 : 4000);
  };

  const buildSessionFromApiUser = useCallback((user) => {
    if (!user) return null;
    return {
      id: user.id,
      role: user.role,
      email: user.email,
      socioId: user.socioId || null,
      patientUuid: user.patientUuid || null,
      matricula: user.matriculaNacional || '',
      mfaEnabled: Boolean(user.mfaEnabled),
      mfaVerified: Boolean(user.mfaVerified),
      mfaSetupRequired: Boolean(user.mfaSetupRequired),
      nombre:
        user.role === 'ADMIN'
          ? 'Dirección & Administración ONG'
          : user.role === 'DIRECTOR_MEDICO'
            ? 'Dirección Médica'
            : user.role === 'MEDICO'
              ? 'Médico Prescriptor'
              : user.email,
      nombreCorto: user.email.split('@')[0],
    };
  }, []);

  const hydrateForUser = useCallback(async (user) => {
    if (!IS_API_ENABLED || !user) return;
    try {
      if (user.role === 'ADMIN') {
        const [
          sociosRes,
          lotesRes,
          pedidosRes,
          solAltaRes,
          planCambiosRes,
          finanzasRes,
          planesRes,
          auditRes,
          contratosRes,
        ] = await Promise.allSettled([
          adminApi.listSocios(),
          adminApi.listLotes(),
          adminApi.listPedidos(),
          adminApi.listSolicitudesAlta(),
          adminApi.listCambiosPlan(),
          adminApi.listFinanzas(),
          adminApi.listPlanes(),
          adminApi.listAuditoria(100),
          adminApi.listContratos(),
        ]);

        const mappedSocios =
          sociosRes.status === 'fulfilled' && Array.isArray(sociosRes.value?.socios)
            ? sociosRes.value.socios.map(mapAdminSocioFromApi)
            : null;
        if (mappedSocios) {
          setSocios(mappedSocios);
        }
        const mappedPlans =
          planesRes.status === 'fulfilled' && Array.isArray(planesRes.value?.planes)
            ? planesRes.value.planes.map(mapPlanFromApi)
            : null;
        if (mappedPlans) {
          setMembershipPlans(mappedPlans);
        }
        const plansById = new Map((mappedPlans || []).map((p) => [p.id, p]));
        const sociosById = new Map((mappedSocios || []).map((s) => [s.id, s]));

        if (lotesRes.status === 'fulfilled' && Array.isArray(lotesRes.value?.lotes)) {
          setLotes(lotesRes.value.lotes.map(mapLoteFromApi));
        }
        if (pedidosRes.status === 'fulfilled' && Array.isArray(pedidosRes.value?.pedidos)) {
          setPedidos(pedidosRes.value.pedidos.map(mapPedidoFromApi));
        }
        if (
          solAltaRes.status === 'fulfilled' &&
          Array.isArray(solAltaRes.value?.solicitudes)
        ) {
          setSolicitudesAlta(
            solAltaRes.value.solicitudes.map(mapSolicitudAltaFromApi),
          );
        }
        if (
          planCambiosRes.status === 'fulfilled' &&
          Array.isArray(planCambiosRes.value?.solicitudes)
        ) {
          setSolicitudesCambioPlan(
            planCambiosRes.value.solicitudes
              .filter((sol) => sol.estado === 'PENDIENTE')
              .map((sol) =>
                mapSolicitudCambioPlanFromApi(sol, { plansById, sociosById }),
              ),
          );
        }
        const rawMovements =
          finanzasRes.status === 'fulfilled'
            ? finanzasRes.value?.movements ?? finanzasRes.value?.movimientos
            : null;
        if (Array.isArray(rawMovements)) {
          setFinanzasMovimientos(rawMovements.map(mapFinanzasMovementFromApi));
        }
        if (planesRes.status === 'fulfilled') {
          if (planesRes.value?.tarifasGlobales?.precioGramoExcedenteArs) {
            setExtraGramPrice(planesRes.value.tarifasGlobales.precioGramoExcedenteArs);
          }
          if (planesRes.value?.tarifasGlobales?.precioPackBienestarArs) {
            setWellnessPack((prev) => ({
              ...prev,
              precio: planesRes.value.tarifasGlobales.precioPackBienestarArs,
            }));
          }
        }
        if (auditRes.status === 'fulfilled' && Array.isArray(auditRes.value?.logs)) {
          setAuditLogs(auditRes.value.logs.map(mapAuditLogFromApi));
          setAuditLogsTotal(
            typeof auditRes.value?.total === 'number'
              ? auditRes.value.total
              : auditRes.value.logs.length,
          );
        }
        if (
          contratosRes.status === 'fulfilled' &&
          Array.isArray(contratosRes.value?.contratos)
        ) {
          setContratosDelegaciones(
            contratosRes.value.contratos.map(mapContratoFromApi),
          );
        }
      } else if (user.role === 'SOCIO') {
        const [resumenRes, lotesRes, pedidosRes, credRes, contratosRes, hceRes] =
          await Promise.allSettled([
            socioApi.getResumen(),
            socioApi.listLotes(),
            socioApi.listPedidos(),
            socioApi.getCredencial(),
            socioApi.listContratos(),
            socioApi.getHceResumen(),
          ]);

        const apiPedidos =
          pedidosRes.status === 'fulfilled' && Array.isArray(pedidosRes.value?.pedidos)
            ? pedidosRes.value.pedidos
            : [];
        const credencial =
          credRes.status === 'fulfilled' ? credRes.value?.credencial : null;

        if (resumenRes.status === 'fulfilled' && resumenRes.value?.socio) {
          const mappedSocio = mapSocioResumenToSocio(
            resumenRes.value,
            apiPedidos,
            credencial,
          );
          setSocios([mappedSocio]);
          setSocioActivoId(mappedSocio.id);
          if (resumenRes.value?.tarifasVigentes?.precioGramoExcedenteArs) {
            setExtraGramPrice(resumenRes.value.tarifasVigentes.precioGramoExcedenteArs);
          }
          if (resumenRes.value?.tarifasVigentes?.precioPackBienestarArs) {
            setWellnessPack((prev) => ({
              ...prev,
              precio: resumenRes.value.tarifasVigentes.precioPackBienestarArs,
            }));
          }
          if (hceRes.status === 'fulfilled' && hceRes.value) {
            setHcePorSocio((prev) => ({
              ...prev,
              [mappedSocio.id]: mapHceFromApi(hceRes.value),
            }));
          }
        }
        if (lotesRes.status === 'fulfilled' && Array.isArray(lotesRes.value?.lotes)) {
          setLotes(lotesRes.value.lotes.map(mapLoteFromApi));
        }
        setPedidos(apiPedidos.map(mapPedidoFromApi));
        if (
          contratosRes.status === 'fulfilled' &&
          Array.isArray(contratosRes.value?.contratos)
        ) {
          setContratosDelegaciones(
            contratosRes.value.contratos.map(mapContratoFromApi),
          );
        }
      } else if (user.role === 'DIRECTOR_MEDICO' || user.role === 'MEDICO') {
        if (!user.mfaVerified) return;
        const calls = [medicoApi.listPacientes(), medicoApi.listTurnos()];
        if (user.role === 'DIRECTOR_MEDICO') {
          calls.push(medicoApi.getReporteMinSalud());
        }
        const [pacRes, turnosRes, repRes] = await Promise.allSettled(calls);
        if (pacRes.status === 'fulfilled' && Array.isArray(pacRes.value?.pacientes)) {
          setSocios(pacRes.value.pacientes.map(mapMedicoPacienteFromApi));
        }
        if (turnosRes.status === 'fulfilled' && Array.isArray(turnosRes.value?.turnos)) {
          setTurnosMedicos(
            turnosRes.value.turnos.map((t) => ({
              id: t.id,
              socioId: t.socioId,
              socioNombre: t.socio?.nombre || t.socioId,
              fecha: new Date(t.fechaHora).toISOString().slice(0, 10),
              hora: new Date(t.fechaHora).toTimeString().slice(0, 5),
              modalidad: t.modalidad,
              estado: t.estado,
              motivo: t.motivoOperativo || 'Seguimiento clínico',
            })),
          );
        }
        if (repRes?.status === 'fulfilled') {
          setReporteMinSaludApi(repRes.value);
        }
      }
    } catch {
      // Mantiene estado previo si hay error parcial de red
    }
  }, []);

  const refreshSessionFromApi = useCallback(async () => {
    if (!IS_API_ENABLED) return null;
    try {
      const res = await authApi.me();
      const user = res?.user || null;
      const session = buildSessionFromApiUser(user);
      setAuthSession(session);
      if (user) {
        await hydrateForUser(user);
      }
      return user;
    } catch {
      setAuthSession(null);
      return null;
    }
  }, [buildSessionFromApiUser, hydrateForUser]);

  const lastSyncRef = useRef(0);

  const refreshLiveData = useCallback(
    async ({ force = false } = {}) => {
      if (!IS_API_ENABLED || !authSession) return;
      const now = Date.now();
      if (!force && now - lastSyncRef.current < 2000) return;
      lastSyncRef.current = now;
      await hydrateForUser(authSession);
    },
    [authSession, hydrateForUser],
  );

  // Sincronización automática al volver a enfocar la pestaña (Admin <-> Socio casi en vivo)
  useEffect(() => {
    if (!IS_API_ENABLED || !authSession || typeof window === 'undefined') return undefined;
    const onVisible = () => {
      if (document.visibilityState === 'visible') {
        refreshLiveData();
      }
    };
    const onFocus = () => {
      refreshLiveData();
    };
    window.addEventListener('focus', onFocus);
    document.addEventListener('visibilitychange', onVisible);
    return () => {
      window.removeEventListener('focus', onFocus);
      document.removeEventListener('visibilitychange', onVisible);
    };
  }, [authSession, refreshLiveData]);

  useEffect(() => {
    if (!IS_API_ENABLED) return;
    let active = true;
    (async () => {
      try {
        const res = await authApi.me();
        if (!active) return;
        const user = res?.user || null;
        setAuthSession(buildSessionFromApiUser(user));
        if (user) {
          await hydrateForUser(user);
        }
      } catch {
        if (active) setAuthSession(null);
      } finally {
        if (active) setAuthLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [buildSessionFromApiUser, hydrateForUser]);

  const loginSocio = async (identificador, password) => {
    if (IS_API_ENABLED) {
      const res = await authApi.login({
        email: (identificador || '').trim(),
        password: (password || '').trim(),
      });
      const user = res?.user;
      if (!user || user.role !== 'SOCIO') {
        await authApi.logout().catch(() => {});
        throw new Error('Esta cuenta no corresponde a un Socio del portal.');
      }
      setAuthSession(buildSessionFromApiUser(user));
      await hydrateForUser(user);
      notify(`Sesión iniciada: ${user.email}`);
      return user;
    }

    const query = (identificador || '').trim().toLowerCase();
    const matched =
      socios.find(
        (s) =>
          s.email.toLowerCase() === query ||
          s.dni.replace(/\./g, '') === query.replace(/\./g, '') ||
          s.id.toLowerCase() === query
      ) || socios.find((s) => s.id === socioActivoId) || socios[0];

    setSocioActivoId(matched.id);
    persistAuth({
      role: 'SOCIO',
      socioId: matched.id,
      nombre: matched.nombre,
      email: matched.email,
    });
    notify(`Sesión iniciada: ${matched.nombre} (#${matched.id})`);
    return matched;
  };

  const loginAdmin = async (email = 'admin@gekkoclub.org', password) => {
    if (IS_API_ENABLED) {
      const res = await authApi.login({
        email: (email || '').trim(),
        password: (password || '').trim(),
      });
      const user = res?.user;
      if (!user || user.role !== 'ADMIN') {
        await authApi.logout().catch(() => {});
        throw new Error('Esta cuenta no tiene permisos de Backoffice Admin.');
      }
      setAuthSession(buildSessionFromApiUser(user));
      await hydrateForUser(user);
      notify('Acceso administrativo habilitado');
      return user;
    }

    const cleanEmail = (email || '').trim() || 'admin@gekkoclub.org';
    persistAuth({
      role: 'ADMIN',
      nombre: 'Dirección & Sede Palermo',
      email: cleanEmail,
    });
    notify('Acceso administrativo habilitado');
    return true;
  };

  const loginMedico = async (
    identificador = 'directora@gekkoclub.org',
    password,
    totpCode,
  ) => {
    if (IS_API_ENABLED) {
      const res = await authApi.login({
        email: (identificador || '').trim(),
        password: (password || '').trim(),
        ...(totpCode ? { totpCode: totpCode.trim() } : {}),
      });
      const user = res?.user;
      if (!user || (user.role !== 'DIRECTOR_MEDICO' && user.role !== 'MEDICO')) {
        await authApi.logout().catch(() => {});
        throw new Error('Esta cuenta no corresponde a un profesional médico.');
      }
      setAuthSession(buildSessionFromApiUser(user));
      if (!user.mfaSetupRequired) {
        await hydrateForUser(user);
        notify(
          user.role === 'DIRECTOR_MEDICO'
            ? `Sesión Directora Médica: ${user.email}`
            : `Sesión Médico Prescriptor: ${user.email}`,
        );
      }
      return user;
    }

    const query = (identificador || '').trim().toLowerCase();
    const matched =
      medicosDirectory.find(
        (m) =>
          m.email.toLowerCase() === query ||
          m.role.toLowerCase() === query ||
          m.nombreCorto.toLowerCase().includes(query)
      ) || medicosDirectory[0];

    persistAuth({
      role: matched.role,
      medicoId: matched.id,
      nombre: matched.nombre,
      nombreCorto: matched.nombreCorto,
      matricula: `${matched.matriculaNacional} / ${matched.matriculaProvincial}`,
      email: matched.email,
      mfaVerified: true,
    });
    notify(
      matched.role === 'DIRECTOR_MEDICO'
        ? `Sesión Directora Médica: ${matched.nombreCorto}`
        : `Sesión Médico Prescriptor: ${matched.nombreCorto}`
    );
    return matched;
  };

  const logout = async () => {
    if (IS_API_ENABLED) {
      await authApi.logout().catch(() => {});
      setAuthSession(null);
      setCarrito([]);
      notify('Sesión cerrada');
      return;
    }
    persistAuth(null);
    notify('Sesión cerrada');
  };

  // Aprobar solicitud pendiente -> crea nuevo socio
  const aprobarSolicitud = async (solId, planNombre = 'Plan Equilibrio (30 g)') => {
    const sol = solicitudesAlta.find((s) => s.id === solId);
    if (!sol) return;
    const planObj =
      membershipPlans.find((p) => p.nombre === planNombre) ||
      getPlanByName(planNombre);

    if (IS_API_ENABLED) {
      try {
        const res = await adminApi.aprobarSolicitudAlta(solId, {
          planId: planObj.id,
        });
        await hydrateForUser(authSession);
        notify(`✔ Socio ${sol.nombre} aprobado (#${res?.socio?.id || solId})`);
      } catch (err) {
        notify(err?.message || 'No se pudo aprobar la solicitud', 'error');
      }
      return;
    }
    const newId = `GK-${143 + socios.length}`;
    const newSocio = {
      id: newId,
      nombre: sol.nombre,
      dni: sol.dni,
      cuil: sol.cuil || '',
      estadoCivil: sol.estadoCivil || '',
      profesion: sol.profesion || '',
      email: sol.email,
      telefono: `+54 9 ${sol.telefono}`,
      barrio: sol.barrio,
      domicilio: sol.domicilio,
      desde: 'Noviembre 2026',
      estado: 'ACTIVO',
      reprocannCodigo: sol.reprocann,
      reprocannExpediente: '#EXP-2026-NUEVO',
      reprocannFechaEmision: 'Hoy',
      reprocannVence: sol.reprocannVence,
      reprocannDiasRestantes: 360,
      reprocannEstado: sol.reprocann.toLowerCase().includes('trámite') ? 'EN_PROCESO' : 'APROBADO',
      reprocannArchivo: `Certificado_REPROCANN_${sol.dni.replace(/\./g, '')}.pdf`,
      reprocannHistorial: [
        {
          id: `REN-${Date.now().toString().slice(-4)}`,
          fecha: 'Hoy',
          expediente: '#EXP-2026-NUEVO',
          estado: sol.reprocann.toLowerCase().includes('trámite') ? 'EN_PROCESO' : 'APROBADO',
          detalle: `Ingreso desde ${sol.origen}`,
        },
      ],
      medico: 'Dra. Valeria Soria (MN 142.890)',
      patologia: sol.patologia,
      planNombre: planObj.nombre,
      planTopeGramos: planObj.gramos,
      cupoUsadoGramos: 0,
      goterosRetirados: 0,
      goterosIncluidos: planObj.goterosIncluidos,
      enviosUsados: 0,
      enviosIncluidos: planObj.enviosIncluidos,
      cuotaMonto: planObj.precio,
      cuotaEstado: 'PENDIENTE',
      cuotaComprobante: 'Alta nueva',
      adherenciaPct: 100,
      esquemaVia: 'A definir en primera entrevista',
      proximoControl: 'Diciembre 2026',
      dispensaciones: [],
      bitacora: [
        {
          id: 1,
          fecha: '18 Nov 2026',
          hora: 'Ahora',
          firmante: 'Admin Sede CABA',
          categoria: 'Legal ONG',
          lote: 'Alta Inicial',
          resumen: `Socio aprobado desde ${sol.origen}`,
          detalle: `Vinculación validada y membresía ${planObj.nombre} asignada.`,
        },
      ],
    };
    setSocios((prev) => [newSocio, ...prev]);
    setSolicitudesAlta((prev) => prev.filter((s) => s.id !== solId));
    notify(`✔ Socio ${sol.nombre} aprobado y asignado con legajo #${newId}`);
  };

  const agregarSocioManual = async (payload) => {
    const planObj =
      membershipPlans.find((p) => p.nombre === payload.planNombre) ||
      getPlanByName(payload.planNombre);
    const sinCuentaWeb = payload.accesoWeb === 'SIN_CUENTA_WEB';

    if (IS_API_ENABLED) {
      try {
        const res = await adminApi.createSocio({
          nombre: (payload.nombre || '').trim(),
          dni: (payload.dni || '').trim(),
          cuil: (payload.cuil || '').trim() || undefined,
          estadoCivil: (payload.estadoCivil || '').trim() || undefined,
          profesion: (payload.profesion || '').trim() || undefined,
          accesoWeb: sinCuentaWeb ? 'SIN_CUENTA_WEB' : 'CON_CUENTA_WEB',
          contactoAsistido: (payload.contactoAsistido || '').trim() || undefined,
          email: sinCuentaWeb ? undefined : (payload.email || '').trim() || undefined,
          telefono: (payload.telefono || '+54 9 11 0000-0000').trim(),
          barrio: (payload.barrio || 'Palermo, CABA').trim(),
          domicilio: (payload.domicilio || 'Declarado en REPROCANN').trim(),
          planId: planObj.id,
        });
        await hydrateForUser(authSession);
        notify(
          `✔ Alta ${sinCuentaWeb ? 'asistida (sin cuenta web)' : 'manual'} guardada: ${payload.nombre} (#${res?.socio?.id || 'OK'})`,
        );
      } catch (err) {
        notify(err?.message || 'Error al crear socio', 'error');
      }
      return;
    }
    const newId = `GK-${145 + socios.length}`;
    setSocios((prev) => [
      {
        id: newId,
        nombre: payload.nombre,
        dni: payload.dni,
        cuil: payload.cuil || '',
        estadoCivil: payload.estadoCivil || '',
        profesion: payload.profesion || '',
        accesoWeb: sinCuentaWeb ? 'SIN_CUENTA_WEB' : 'CON_CUENTA_WEB',
        contactoAsistido: payload.contactoAsistido || '',
        email: sinCuentaWeb ? '' : payload.email || '',
        telefono: payload.telefono || '+54 9 11 0000-0000',
        barrio: payload.barrio || 'Palermo, CABA',
        domicilio: payload.domicilio || 'Declarado en REPROCANN',
        desde: 'Noviembre 2026',
        estado: 'ACTIVO',
        reprocannCodigo: payload.reprocannCodigo || '#REP-2026-NUEVO',
        reprocannExpediente: payload.reprocannExpediente || '#EXP-2026-MANUAL',
        reprocannFechaEmision: 'Hoy',
        reprocannVence: '18 / Nov / 2027',
        reprocannDiasRestantes: 365,
        reprocannEstado: 'APROBADO',
        reprocannArchivo: `Certificado_${payload.dni}.pdf`,
        reprocannHistorial: [
          {
            id: `REN-${Date.now().toString().slice(-4)}`,
            fecha: 'Hoy',
            expediente: payload.reprocannExpediente || '#EXP-2026-MANUAL',
            estado: 'APROBADO',
            detalle: sinCuentaWeb
              ? 'Carga manual presencial en sede (sin cuenta web)'
              : 'Carga manual presencial en sede',
          },
        ],
        medico: payload.medico || 'Dra. Valeria Soria (MN 142.890)',
        patologia: payload.patologia || 'Fitoterapia bajo indicación',
        planNombre: planObj.nombre,
        planTopeGramos: planObj.gramos,
        cupoUsadoGramos: 0,
        goterosRetirados: 0,
        goterosIncluidos: planObj.goterosIncluidos,
        enviosUsados: 0,
        enviosIncluidos: planObj.enviosIncluidos,
        cuotaMonto: planObj.precio,
        cuotaEstado: 'ABONADO',
        cuotaComprobante: 'Alta presencial sede',
        adherenciaPct: 100,
        esquemaVia: 'Esquema inicial asignado en sede',
        proximoControl: 'Febrero 2027',
        dispensaciones: [],
        bitacora: [],
      },
      ...prev,
    ]);
    appendAudit(
      sinCuentaWeb ? 'ALTA_SOCIO_ASISTIDO' : 'ALTA_SOCIO_MANUAL',
      `#${newId}`,
      `${sinCuentaWeb ? 'Alta presencial sin cuenta web' : 'Alta manual en sede'} de ${payload.nombre} (#${newId}).`
    );
    notify(
      `✔ Alta ${sinCuentaWeb ? 'asistida (sin cuenta web)' : 'manual'} cargada: ${payload.nombre} (#${newId})`
    );
  };

  const registrarDispensacionAsistida = async (
    socioId,
    { loteCodigo, cantidad, modalidad = 'Retiro Presencial en Sede (Asistido)', observacion = '' }
  ) => {
    const socio = socios.find((s) => s.id === socioId);
    const lote = lotes.find((l) => l.codigo === loteCodigo);
    const qty = Math.max(1, Math.floor(Number(cantidad) || 0));
    if (!socio || !lote) {
      notify('No se encontró el socio o el lote seleccionado.', 'error');
      return false;
    }

    if (IS_API_ENABLED) {
      try {
        const res = await adminApi.createPedidoAsistido({
          socioId,
          modalidad: modalidad.includes('Sede') ? 'SEDE' : 'DOMICILIO',
          franja: modalidad.includes('Sede') ? 'Presencial en Sede' : 'A coordinar',
          indicaciones: (observacion || '').trim() || undefined,
          declaracionLey27350: true,
          items: [{ loteCodigo, cantidad: qty }],
        });
        await hydrateForUser(authSession);
        notify(`✔ Dispensación asistida registrada (${res?.pedido?.remito || 'OK'})`);
        return true;
      } catch (err) {
        notify(err?.message || 'Error al registrar dispensación asistida', 'error');
        return false;
      }
    }
    if (socio.reprocannEstado !== 'APROBADO') {
      notify('Bloqueado por Ley 27.350: el socio no tiene REPROCANN APROBADO vigente.', {
        type: 'error',
      });
      return false;
    }
    if (lote.unidad === 'g' && qty > 40) {
      notify('Bloqueado por Ley 27.350: tope legal máximo de 40 g por dispensación/traslado.', {
        type: 'error',
      });
      return false;
    }
    if (lote.stockActualGr < qty) {
      notify(`Stock insuficiente en ${lote.codigo} (disponible: ${lote.stockActualGr} ${lote.unidad}).`, {
        type: 'error',
      });
      return false;
    }

    const remitoNum = `#PED-${1104 + pedidos.length}`;
    const precintoNum = `GK-${4200 + (pedidos.length + 1) * 13}`;
    const fechaHoy = new Date().toLocaleDateString('es-AR', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
    const esFlor = lote.unidad === 'g';
    const detalleTexto = esFlor ? `${qty} g ${lote.genetica}` : `${qty} ${lote.genetica}`;
    const estadoInicial = modalidad.includes('Sede') ? 'ENTREGADO' : 'EN PREPARACIÓN';

    // Descontar stock del lote en vivo
    setLotes((prev) =>
      prev.map((l) => {
        if (l.codigo !== lote.codigo) return l;
        const nuevoStock = Math.max(0, l.stockActualGr - qty);
        return {
          ...l,
          stockActualGr: nuevoStock,
          critico: l.unidad === 'g' ? nuevoStock < 100 : nuevoStock <= 5,
        };
      })
    );

    // Calcular excedente fuera de plan (tarifa única global)
    let excedenteMonto = 0;
    if (esFlor) {
      const disponiblePlan = Math.max(0, (socio.planTopeGramos || 0) - (socio.cupoUsadoGramos || 0));
      const gramosExcedente = Math.max(0, qty - disponiblePlan);
      excedenteMonto = gramosExcedente * Number(extraGramPrice);
    }

    // Actualizar legajo del socio
    setSocios((prev) =>
      prev.map((s) =>
        s.id === socioId
          ? {
              ...s,
              cupoUsadoGramos: s.cupoUsadoGramos + (esFlor ? qty : 0),
              goterosRetirados: s.goterosRetirados + (esFlor ? 0 : qty),
              dispensaciones: [
                {
                  fecha: fechaHoy,
                  remito: remitoNum,
                  detalle: detalleTexto,
                  lote: lote.codigo,
                  estado: estadoInicial,
                  modalidad,
                },
                ...s.dispensaciones,
              ],
            }
          : s
      )
    );

    // Agregar pedido/remito en trazabilidad operativa
    setPedidos((prev) => [
      {
        remito: remitoNum,
        socioId: socio.id,
        socioNombre: socio.nombre,
        dni: socio.dni,
        reprocann: socio.reprocannCodigo || 'Validado en sede',
        domicilio: modalidad.includes('Sede') ? 'Retiro Presencial en Sede CABA' : socio.domicilio,
        barrio: socio.barrio,
        franja: modalidad.includes('Sede') ? 'Presencial en Sede' : 'A coordinar por WhatsApp',
        contenido: detalleTexto,
        lote: lote.codigo,
        precinto: precintoNum,
        estado: estadoInicial,
        fecha: fechaHoy,
        observacion: observacion || 'Dispensación asistida registrada por Admin',
      },
      ...prev,
    ]);

    // Registrar movimiento financiero si hubo excedente
    if (excedenteMonto > 0) {
      setFinanzasMovimientos((prev) => [
        {
          id: `MOV-${500 + prev.length + 1}`,
          fecha: fechaHoy,
          periodo: '2026-11',
          tipo: 'INGRESO',
          categoria: 'EXCEDENTE_GRAMOS',
          concepto: `Excedente dispensación asistida ${remitoNum} (${socio.nombre})`,
          socioId: socio.id,
          montoArs: excedenteMonto,
          medioPago: 'Efectivo Sede',
          comprobante: remitoNum,
        },
        ...prev,
      ]);
    }

    appendAudit(
      'DISPENSACION_ASISTIDA_ADMIN',
      remitoNum,
      `Registró dispensación asistida (${detalleTexto}, Lote ${lote.codigo}) para ${socio.nombre} (#${socio.id})${observacion ? ` — ${observacion}` : ''}.`
    );

    notify(
      `✔ Dispensación asistida ${remitoNum} registrada (${detalleTexto})`,
      excedenteMonto > 0
        ? `Stock actualizado en ${lote.codigo} • Excedente registrado: $${excedenteMonto.toLocaleString('es-AR')}`
        : `Stock actualizado en ${lote.codigo} y auditado en legajo #${socio.id}`
    );
    return true;
  };

  const toggleEstadoSocio = async (socioId, options = {}) => {
    const { darDeBaja = false, motivo } = options;
    if (IS_API_ENABLED) {
      const target = socios.find((s) => s.id === socioId);
      const nextEstado = darDeBaja
        ? 'PAUSADO'
        : target?.estado === 'ACTIVO'
          ? 'PAUSADO'
          : 'ACTIVO';
      try {
        await adminApi.toggleSocioEstado(socioId, {
          estadoManual: nextEstado,
          ...(darDeBaja ? { darDeBaja: true } : {}),
          ...(motivo ? { motivo } : {}),
        });
        await hydrateForUser(authSession);
        notify(
          darDeBaja
            ? `✔ Baja operativa de ${target?.nombre || socioId}: acceso revocado y enviado a Pendientes de Actas`
            : `Estado de ${target?.nombre || socioId} actualizado a ${nextEstado}`,
        );
      } catch (err) {
        notify(err?.message || 'No se pudo cambiar el estado del socio', 'error');
      }
      return;
    }
    setSocios((prev) =>
      prev.map((s) => {
        if (s.id !== socioId) return s;
        const nuevo = s.estado === 'ACTIVO' ? 'PAUSADO' : 'ACTIVO';
        notify(`Estado de ${s.nombre} actualizado a ${nuevo}`);
        return { ...s, estado: nuevo };
      })
    );
  };

  const cambiarPlanSocio = (socioId, planNombre) => {
    const planObj = getPlanByName(planNombre);
    setSocios((prev) =>
      prev.map((s) =>
        s.id === socioId
          ? {
              ...s,
              planNombre: planObj.nombre,
              planTopeGramos: planObj.gramos,
              goterosIncluidos: planObj.goterosIncluidos,
              enviosIncluidos: planObj.enviosIncluidos,
              cuotaMonto: planObj.precio,
            }
          : s
      )
    );
    notify(`✔ Membresía actualizada a ${planObj.nombre}`);
  };

  const registrarPagoSocio = async (socioId) => {
    if (IS_API_ENABLED) {
      const socio = socios.find((s) => s.id === socioId);
      const periodo = new Date().toISOString().slice(0, 7);
      try {
        await adminApi.registrarPagoCuota(socioId, {
          periodo,
          montoArs: socio?.cuotaMonto || 130000,
          medioPago: 'Transferencia',
          comprobanteRef: `REC-${Date.now().toString().slice(-5)}`,
        });
        await hydrateForUser(authSession);
        notify('✔ Pago de cuota social registrado en PostgreSQL y Caja');
      } catch (err) {
        notify(err?.message || 'Error al registrar pago de cuota', 'error');
      }
      return;
    }
    const socio = socios.find((s) => s.id === socioId);
    const comprobante = `#REC-${Math.floor(8900 + Math.random() * 900)}`;
    setSocios((prev) =>
      prev.map((s) =>
        s.id === socioId
          ? { ...s, cuotaEstado: 'ABONADO', cuotaComprobante: `${comprobante} (Hoy)` }
          : s
      )
    );
    if (socio) {
      setFinanzasMovimientos((prev) => [
        {
          id: `FIN-${210 + prev.length}`,
          periodo: '2026-11',
          fecha: 'Hoy',
          tipo: 'INGRESO',
          categoria: 'CUOTA_SOCIAL',
          concepto: `Cuota Social — ${socio.nombre} (#${socio.id})`,
          montoArs: socio.cuotaMonto,
          medioPago: 'Transferencia',
          comprobante,
          socioId: socio.id,
          pedidoRemito: '',
          gramosDispensados: 0,
        },
        ...prev,
      ]);
    }
    notify('✔ Pago de cuota social registrado en el legajo y en Caja');
  };

  const agregarNotaBitacora = async (socioId, nota) => {
    if (IS_API_ENABLED) {
      const catRaw = String(nota.categoria || '').toUpperCase();
      const categoriaApi = catRaw.includes('CUOTA') || catRaw.includes('ADMIN')
        ? 'ADMIN_CUOTA'
        : catRaw.includes('LEGAL')
          ? 'LEGAL_ONG'
          : 'SEGUIMIENTO_OPERATIVO';
      try {
        await adminApi.addBitacoraNota(socioId, {
          categoria: categoriaApi,
          firmante: (nota.firmante || authSession?.nombre || 'Admin Sede').trim(),
          loteRef: (nota.lote || '').trim() || undefined,
          resumen: (nota.resumen || '').trim(),
          detalle: (nota.detalle || '').trim(),
        });
        notify('✔ Nueva nota incorporada a la bitácora del legajo');
      } catch (err) {
        notify(err?.message || 'Error al guardar nota en bitácora', 'error');
      }
      return;
    }
    setSocios((prev) =>
      prev.map((s) => {
        if (s.id !== socioId) return s;
        const nextId = (s.bitacora[0]?.id || 0) + 1;
        return {
          ...s,
          bitacora: [
            {
              id: nextId,
              fecha: '18 Nov 2026',
              hora: 'Ahora',
              firmante: nota.firmante,
              categoria: nota.categoria,
              lote: nota.lote || 'Seguimiento',
              resumen: nota.resumen,
              detalle: nota.detalle,
            },
            ...s.bitacora,
          ],
        };
      })
    );
    notify('✔ Nueva nota incorporada con firma digital al legajo');
  };

  const agregarLote = async (nuevoLote) => {
    if (IS_API_ENABLED) {
      const tipoLower = String(nuevoLote.tipo || '').toLowerCase();
      const ratioPerfil = tipoLower.includes('cbd')
        ? 'ALTO_CBD'
        : tipoLower.includes('1:1') || tipoLower.includes('balance')
          ? 'BALANCEADO_1_1'
          : 'ALTO_THC';
      try {
        await adminApi.createLote({
          codigo: (nuevoLote.codigo || '').trim(),
          genetica: (nuevoLote.genetica || '').trim(),
          tipo: (nuevoLote.tipo || 'Híbrida').trim(),
          ratioPerfil,
          sala: (nuevoLote.sala || nuevoLote.ubicacion || 'Sala 1 - Canning').trim(),
          fechaCurado:
            nuevoLote.fechaCurado || new Date().toISOString().slice(0, 10),
          responsable: (nuevoLote.responsable || 'Responsable Cultivo').trim(),
          pesoInicial: Math.max(1, Number(nuevoLote.pesoInicialGr || nuevoLote.stockActualGr || 100)),
          unidad: nuevoLote.unidad === 'frascos' ? 'FRASCOS' : 'GRAMOS',
          thc: (nuevoLote.thc || '0%').trim(),
          cbd: (nuevoLote.cbd || '0%').trim(),
          cbg: (nuevoLote.cbg || '0%').trim(),
          terpenos: (nuevoLote.terpenos || '0%').trim(),
          terpenosTop: Array.isArray(nuevoLote.terpenosTop)
            ? nuevoLote.terpenosTop
            : [],
          ensayo: (nuevoLote.ensayo || `#AR-${Date.now().toString().slice(-4)}`).trim(),
          visiblePortal: nuevoLote.visiblePortal !== false,
        });
        await hydrateForUser(authSession);
        notify(`✔ Lote ${nuevoLote.codigo} (${nuevoLote.genetica}) guardado en PostgreSQL`);
      } catch (err) {
        notify(err?.message || 'Error al crear lote', 'error');
      }
      return;
    }
    setLotes((prev) => [nuevoLote, ...prev]);
    notify(`✔ Lote ${nuevoLote.codigo} (${nuevoLote.genetica}) ingresado al stock del club`);
  };

  const toggleVisibilidadLote = async (codigo) => {
    const target = lotes.find((l) => l.codigo === codigo);
    if (!target) return;
    const estabaVisible = target.visiblePortal;
    if (IS_API_ENABLED) {
      try {
        await adminApi.toggleLoteVisibilidad(codigo, !estabaVisible);
        await hydrateForUser(authSession);
      } catch (err) {
        notify(err?.message || 'Error al cambiar visibilidad del lote', 'error');
        return;
      }
    } else {
      setLotes((prev) =>
        prev.map((l) => (l.codigo === codigo ? { ...l, visiblePortal: !l.visiblePortal } : l))
      );
    }
    notify(
      estabaVisible
        ? `Lote ${target.codigo} (${target.genetica}) pausado en el portal`
        : `Lote ${target.codigo} (${target.genetica}) reactivado en el portal`,
      estabaVisible ? 'warning' : 'success',
      estabaVisible
        ? 'Se ocultó del Dispensario Web para evitar reservas sobre este stock.'
        : 'Vuelve a figurar visible y disponible en el Dispensario del Portal de Socios.'
    );
  };

  const actualizarEstadoPedido = async (remito, nuevoEstado) => {
    if (IS_API_ENABLED) {
      try {
        const estadoApi = mapPedidoEstadoToApi(nuevoEstado);
        if (estadoApi === 'CANCELADO') {
          await adminApi.cancelarPedido(remito, 'Cancelación operativa desde Backoffice');
          await hydrateForUser(authSession);
          notify(`Pedido ${remito} actualizado a "${nuevoEstado}"`);
        } else {
          const res = await adminApi.actualizarEstadoPedido(remito, estadoApi);
          await hydrateForUser(authSession);
          const exc = res?.excedenteLedgerMovement;
          notify(
            exc
              ? `Pedido ${remito} entregado · Ingreso por excedente asentado en Caja (+$${Number(exc.montoArs).toLocaleString('es-AR')} ARS)`
              : `Pedido ${remito} actualizado a "${nuevoEstado}"`,
          );
        }
      } catch (err) {
        notify(err?.message || 'No se pudo actualizar el pedido', 'error');
      }
      return;
    }
    setPedidos((prev) => prev.map((p) => (p.remito === remito ? { ...p, estado: nuevoEstado } : p)));
    notify(`Pedido ${remito} actualizado a "${nuevoEstado}"`);
  };

  // --- Acciones del Portal de Socios ---
  const agregarAlCarrito = (lote, gramos) => {
    const qty = Number(gramos);
    const gramosFloresActuales = carrito
      .filter((item) => item.unidad === 'g')
      .reduce((acc, item) => acc + item.gramos, 0);

    if (lote.unidad === 'g' && gramosFloresActuales + qty > MAX_TRANSPORT_GRAMS) {
      notify(
        `Máximo ${MAX_TRANSPORT_GRAMS} g por envío o retiro (límite de traslado REPROCANN en vía pública).`
      );
      return;
    }

    setCarrito((prev) => {
      const idx = prev.findIndex((item) => item.codigo === lote.codigo);
      if (idx >= 0) {
        const next = [...prev];
        next[idx] = { ...next[idx], gramos: next[idx].gramos + qty };
        return next;
      }
      return [
        ...prev,
        {
          codigo: lote.codigo,
          genetica: lote.genetica,
          gramos: qty,
          tipo: lote.unidad === 'g' ? 'Flores Secas' : 'Extracto Sublingual',
          unidad: lote.unidad,
        },
      ];
    });
    notify(`Agregado: ${qty} ${lote.unidad} de ${lote.genetica} (${lote.codigo}) a tu solicitud`);
  };

  const quitarDelCarrito = (codigo) => {
    setCarrito((prev) => prev.filter((item) => item.codigo !== codigo));
  };

  const vaciarCarrito = () => setCarrito([]);

  const confirmarPedidoSocio = async ({ modalidad, franja, indicaciones }) => {
    if (!socioActual || carrito.length === 0) return null;

    if (IS_API_ENABLED) {
      try {
        const res = await socioApi.createPedido({
          modalidad: modalidad === 'SEDE' ? 'SEDE' : 'DOMICILIO',
          franja: franja || '14:00 a 18:00 hs',
          indicaciones: indicaciones || undefined,
          declaracionLey27350: true,
          items: carrito.map((item) => ({
            loteCodigo: item.codigo,
            cantidad: Number(item.gramos),
          })),
        });
        setCarrito([]);
        await hydrateForUser(authSession);
        notify(`✔ Pedido ${res.pedido.remito} confirmado con QR legal Ley 27.350`);
        return mapPedidoFromApi(res.pedido);
      } catch (err) {
        notify(err?.message || 'No se pudo confirmar el pedido', 'error');
        return null;
      }
    }

    if (socioActual.estado !== 'ACTIVO') {
      notify(
        'Tu membresía está pausada. Contactá a Administración antes de confirmar un pedido.',
        'error'
      );
      return null;
    }

    if (
      socioActual.reprocannEstado !== 'APROBADO' ||
      Number(socioActual.reprocannDiasRestantes || 0) <= 0
    ) {
      notify(
        'Para dispensar necesitás un certificado REPROCANN aprobado y vigente. Revisalo en Mi Membresía.',
        'error'
      );
      return null;
    }

    const totalGramos = carrito
      .filter((i) => i.unidad === 'g')
      .reduce((acc, i) => acc + i.gramos, 0);
    const totalGoteros = carrito
      .filter((i) => i.unidad !== 'g')
      .reduce((acc, i) => acc + i.gramos, 0);

    if (totalGramos > MAX_TRANSPORT_GRAMS) {
      notify(
        `Cada traslado o retiro no puede superar ${MAX_TRANSPORT_GRAMS} g (REPROCANN). Reducí tu pedido actual.`,
        'error'
      );
      return null;
    }

    const saldoPlanAntes = Math.max(0, socioActual.planTopeGramos - socioActual.cupoUsadoGramos);
    const gramosExcedente = Math.max(0, totalGramos - saldoPlanAntes);
    const goterosRestantes = Math.max(0, socioActual.goterosIncluidos - socioActual.goterosRetirados);
    const goterosExcedente = Math.max(0, totalGoteros - goterosRestantes);
    const precioExtraSocio = getExtraGramPriceForSocio(socioActual);
    const totalAdicional =
      gramosExcedente * precioExtraSocio + goterosExcedente * wellnessPack.precio;

    const newRemito = `#PED-${1106 + pedidos.length}`;
    const newPrecinto = `PRC-${88140 + pedidos.length}`;
    const summaryText = carrito.map((i) => `${i.gramos} ${i.unidad} ${i.genetica}`).join(' + ');
    const primerLote = carrito[0]?.codigo || '#CL-2606';
    const fechaHoy = new Intl.DateTimeFormat('es-AR', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    }).format(new Date());

    const nuevoPedido = {
      remito: newRemito,
      fecha: fechaHoy,
      socioId: socioActual.id,
      socioNombre: socioActual.nombre,
      dni: socioActual.dni,
      reprocann: socioActual.reprocannCodigo,
      domicilio: modalidad === 'DOMICILIO' ? socioActual.domicilio : 'Retiro en Sede Palermo',
      barrio: modalidad === 'DOMICILIO' ? socioActual.barrio : 'Sede Club',
      franja,
      contenido: summaryText,
      lote: primerLote,
      precinto: newPrecinto,
      indicaciones,
      totalAdicional,
      estado: 'EN PREPARACIÓN',
    };

    setPedidos((prev) => [nuevoPedido, ...prev]);
    if (totalAdicional > 0) {
      setFinanzasMovimientos((prev) => [
        {
          id: `FIN-${210 + prev.length}`,
          periodo: '2026-11',
          fecha: 'Hoy',
          tipo: 'INGRESO',
          categoria: 'EXCEDENTE_DISPENSACION',
          concepto: `Excedente dispensación (${gramosExcedente} g) — ${newRemito}`,
          montoArs: totalAdicional,
          medioPago: 'Transferencia',
          comprobante: newRemito,
          socioId: socioActual.id,
          pedidoRemito: newRemito,
          gramosDispensados: totalGramos,
        },
        ...prev,
      ]);
    }
    setLotes((prev) =>
      prev.map((l) => {
        const match = carrito.find((c) => c.codigo === l.codigo);
        if (!match) return l;
        return { ...l, stockActualGr: Math.max(0, l.stockActualGr - match.gramos) };
      })
    );
    setSocios((prev) =>
      prev.map((s) => {
        if (s.id !== socioActual.id) return s;
        return {
          ...s,
          cupoUsadoGramos: s.cupoUsadoGramos + totalGramos,
          goterosRetirados: s.goterosRetirados + totalGoteros,
          enviosUsados: modalidad === 'DOMICILIO' ? s.enviosUsados + 1 : s.enviosUsados,
          dispensaciones: [
            {
              remito: newRemito,
              fecha: fechaHoy,
              detalle: summaryText,
              sub: modalidad === 'DOMICILIO' ? `Envío CABA (${franja})` : `Retiro en Sede (${franja})`,
              entrega: modalidad === 'DOMICILIO' ? socioActual.domicilio : 'Retiro en Sede Palermo',
              franja,
              lote: primerLote,
              lab: 'Lab. OK',
              estado: 'EN PREPARACIÓN',
            },
            ...s.dispensaciones,
          ],
        };
      })
    );
    setCarrito([]);
    notify(
      totalAdicional > 0
        ? `Pedido ${newRemito} confirmado. Excedente fuera de plan: $${totalAdicional.toLocaleString('es-AR')} ARS.`
        : `Pedido confirmado (${newRemito}). Remito QR generado y enviado a Sede para preparación.`
    );
    return nuevoPedido;
  };

  const actualizarReprocannSocio = (socioId, { codigo, archivo }) => {
    const cleanCode = (codigo || '').trim();
    const cleanFile = (archivo || '').trim();
    setSocios((prev) =>
      prev.map((s) =>
        s.id === socioId
          ? {
              ...s,
              reprocannCodigo: cleanCode || s.reprocannCodigo,
              reprocannArchivo: cleanFile || s.reprocannArchivo,
              reprocannEstado: 'EN_PROCESO',
              reprocannVence: 'Pendiente de validación',
              reprocannDiasRestantes: 0,
              reprocannHistorial: [
                {
                  codigo: cleanCode || s.reprocannCodigo,
                  estado: 'EN_PROCESO',
                  fecha: 'Hoy',
                  notas: `Cargado por socio desde Portal (${cleanFile || 'PDF adjunto'}). Pendiente validación Admin/Médico.`,
                },
                ...(s.reprocannHistorial || []),
              ],
            }
          : s
      )
    );
    appendAudit(
      'REPROCANN_CARGA_PORTAL',
      `#${socioId}`,
      `Socio cargó documentación REPROCANN (${cleanCode || 'sin código'} • ${cleanFile || 'PDF'}). Queda EN_PROCESO hasta validación profesional.`,
      authSession?.nombre || `Socio #${socioId}`,
      authSession?.role || 'SOCIO'
    );
    notify('✔ Certificado REPROCANN enviado. Queda en revisión hasta validación de Administración o tu Médico.');
  };

  const solicitarBajaPrivacidad = async (socioId, motivo = '') => {
    if (IS_API_ENABLED) {
      try {
        await privacyApi.requestDelete(
          motivo.trim() || 'Solicitud de baja Ley 25.326 desde Portal Socio',
        );
        notify(
          '✔ Solicitud de baja procesada (Ley 25.326). HCE retenida en guarda legal 10 años (Ley 26.529).',
        );
      } catch (err) {
        notify(err?.message || 'Error al registrar solicitud de baja', 'error');
      }
      return;
    }
    appendAudit(
      'PRIVACY_DELETE_REQUEST',
      `#${socioId}`,
      `Socio solicitó baja/supresión comercial (Ley 25.326). HCE, consentimientos y logs retenidos en guarda legal por 10 años (Ley 26.529).${motivo ? ` Motivo: ${motivo}` : ''}`,
      authSession?.nombre || `Socio #${socioId}`,
      authSession?.role || 'SOCIO'
    );
    notify(
      '✔ Solicitud de baja registrada (Ley 25.326). Tu historia clínica y consentimientos quedan en guarda legal bloqueada por 10 años (Ley 26.529).'
    );
  };

  const actualizarPerfilSocio = (
    socioId,
    { telefono, email, domicilio, barrio, obraSocial, contactoEmergencia }
  ) => {
    setSocios((prev) =>
      prev.map((s) =>
        s.id === socioId
          ? {
              ...s,
              telefono: (telefono ?? s.telefono).trim(),
              email: (email ?? s.email).trim(),
              domicilio: (domicilio ?? s.domicilio).trim(),
              barrio: (barrio ?? s.barrio).trim(),
            }
          : s
      )
    );
    if (obraSocial !== undefined || contactoEmergencia !== undefined) {
      setHcePorSocio((prev) => {
        const curr = prev[socioId] || {
          evaHistorial: [],
          evoluciones: [],
          planTerapeutico: null,
          documentosClinicos: [],
        };
        return {
          ...prev,
          [socioId]: {
            ...curr,
            obraSocial: obraSocial !== undefined ? obraSocial.trim() : curr.obraSocial,
            contactoEmergencia:
              contactoEmergencia !== undefined ? contactoEmergencia.trim() : curr.contactoEmergencia,
          },
        };
      });
    }
    appendAudit(
      'PERFIL_SOCIO_ACTUALIZADO',
      `#${socioId}`,
      `Socio actualizó datos de contacto/domicilio desde el Portal de Socios.`,
      authSession?.nombre || `Socio #${socioId}`,
      authSession?.role || 'SOCIO'
    );
    notify('✔ Datos de perfil actualizados correctamente');
  };

  const actualizarPlanMembresia = async (planId, updates) => {
    const prevPlan = membershipPlans.find((p) => p.id === planId);
    if (!prevPlan) return;
    const nextGramos = Math.max(1, Number(updates.gramos ?? prevPlan.gramos));
    const nextPrecio = Math.max(0, Number(updates.precio ?? prevPlan.precio));
    const nextPrecioGramo = Math.round(nextPrecio / nextGramos);
    const nextEnvios = Math.max(0, Number(updates.enviosIncluidos ?? prevPlan.enviosIncluidos));
    const nextGoteros = Math.max(0, Number(updates.goterosIncluidos ?? prevPlan.goterosIncluidos));
    const nextNombre = (updates.nombre || prevPlan.nombre).trim();
    const nextDesc = (updates.descripcion ?? prevPlan.descripcion).trim();

    if (IS_API_ENABLED) {
      try {
        await adminApi.updatePlanPrecio(planId, {
          nombre: nextNombre,
          gramosTope: nextGramos,
          precioMensual: nextPrecio,
          precioGramo: nextPrecioGramo,
          enviosIncluidos: nextEnvios,
          goterosIncluidos: nextGoteros,
          descripcion: nextDesc,
        });
        await hydrateForUser(authSession);
        notify(`✔ ${nextNombre} actualizado en PostgreSQL`);
      } catch (err) {
        notify(err?.message || 'Error al actualizar el plan', 'error');
      }
      return;
    }

    setMembershipPlans((prev) =>
      prev.map((p) =>
        p.id === planId
          ? {
              ...p,
              nombre: nextNombre,
              gramos: nextGramos,
              precio: nextPrecio,
              precioGramo: nextPrecioGramo,
              enviosIncluidos: nextEnvios,
              goterosIncluidos: nextGoteros,
              descripcion: nextDesc,
            }
          : p
      )
    );

    setSocios((prev) =>
      prev.map((s) =>
        s.planNombre === prevPlan.nombre
          ? {
              ...s,
              planNombre: nextNombre,
              planTopeGramos: nextGramos,
              cuotaMonto: nextPrecio,
              enviosIncluidos: nextEnvios,
              goterosIncluidos: nextGoteros,
            }
          : s
      )
    );

    appendAudit(
      'PLAN_MEMBRESIA_ACTUALIZADO',
      planId,
      `Actualizó ${nextNombre}: $${nextPrecio.toLocaleString('es-AR')}/mes (${nextGramos}g • $${nextPrecioGramo.toLocaleString('es-AR')}/g incluido), ${nextEnvios} envíos.`
    );
    notify(`✔ ${nextNombre} actualizado en todo el sistema`);
  };

  const ajustarStockLote = async (loteCodigo, { nuevoStock, tipo = 'AJUSTE_MERMA', motivo = '' }) => {
    const target = lotes.find((l) => l.codigo === loteCodigo);
    if (!target) return;
    const nextVal = Math.max(0, Number(nuevoStock));
    const diff = nextVal - target.stockActualGr;
    const isCrit = target.unidad === 'g' ? nextVal < 100 : nextVal <= 5;

    if (IS_API_ENABLED) {
      try {
        await adminApi.ajustarStockLote(loteCodigo, {
          nuevoStock: nextVal,
          motivo: motivo.trim() || `Ajuste ${tipo}`,
        });
        await hydrateForUser(authSession);
        notify(`✔ Stock de ${target.genetica} (${loteCodigo}) actualizado a ${nextVal} ${target.unidad}`);
      } catch (err) {
        notify(err?.message || 'No se pudo registrar el ajuste de stock', 'error');
      }
      return;
    }

    setLotes((prev) =>
      prev.map((l) =>
        l.codigo === loteCodigo
          ? { ...l, stockActualGr: nextVal, alertaCritica: isCrit }
          : l
      )
    );
    appendAudit(
      'STOCK_AJUSTE_MANUAL',
      loteCodigo,
      `Ajuste ${tipo} en ${target.genetica} (${loteCodigo}): ${target.stockActualGr} → ${nextVal} ${target.unidad} (${diff >= 0 ? `+${diff}` : diff}).${motivo ? ` Motivo: ${motivo.trim()}` : ''}`
    );
    notify(`✔ Stock de ${target.genetica} (${loteCodigo}) actualizado a ${nextVal} ${target.unidad}`);
  };

  const actualizarConfigPrecios = async ({ extraGramPrice: nextExtra, wellnessPackPrecio }) => {
    if (IS_API_ENABLED) {
      try {
        await adminApi.updateConfigPrecios({
          ...(nextExtra !== undefined
            ? { precioGramoExcedenteArs: Math.max(0, Number(nextExtra)) }
            : {}),
          ...(wellnessPackPrecio !== undefined
            ? { precioPackBienestarArs: Math.max(0, Number(wellnessPackPrecio)) }
            : {}),
        });
        await hydrateForUser(authSession);
        notify('✔ Tarifario general actualizado en PostgreSQL');
      } catch (err) {
        notify(err?.message || 'No se pudo actualizar el tarifario', 'error');
      }
      return;
    }
    if (nextExtra !== undefined) {
      const val = Math.max(0, Number(nextExtra));
      setExtraGramPrice(val);
    }
    if (wellnessPackPrecio !== undefined) {
      const val = Math.max(0, Number(wellnessPackPrecio));
      setWellnessPack((prev) => ({ ...prev, precio: val }));
    }
    appendAudit(
      'CONFIG_PRECIOS_ACTUALIZADA',
      'TARIFARIO',
      `Actualizó tarifario base (excedente base: $${Number(nextExtra ?? extraGramPrice).toLocaleString('es-AR')}/g, Pack Bienestar: $${Number(wellnessPackPrecio ?? wellnessPack.precio).toLocaleString('es-AR')}).`
    );
    notify('✔ Tarifario general actualizado');
  };

  const solicitarAltaPortal = async (payload) => {
    if (IS_API_ENABLED) {
      try {
        const res = await publicApi.createSolicitudAlta({
          nombre: payload.nombre,
          email: payload.email,
          telefono: payload.telefono || '11 0000-0000',
          barrio: payload.barrio || 'CABA (a confirmar)',
          domicilio: payload.domicilio || 'A confirmar en entrevista',
          tieneReprocann: String(payload.reprocann || '')
            .toLowerCase()
            .includes('aprob'),
          reprocannEstado: payload.reprocann || 'En trámite',
          motivoConsulta:
            payload.motivoConsulta || payload.consulta || undefined,
          planSugeridoId: payload.planSugeridoId || 'equilibrio-30',
          origen: payload.origen || '/asociarse',
          consentimientoAceptado: true,
        });
        notify(
          `Solicitud recibida (#${res.solicitud.id}). Nuestro equipo la revisará desde Admisión.`,
        );
        return res.solicitud;
      } catch (err) {
        notify(err?.message || 'No se pudo enviar la solicitud', 'error');
        throw err;
      }
    }
    const newSol = {
      id: `SOL-${306 + solicitudesAlta.length}`,
      nombre: payload.nombre,
      dni: payload.dni || 'A validar',
      email: payload.email,
      telefono: payload.telefono || '11 5000-0000',
      hace: 'Recién enviada',
      reprocann: payload.reprocann || 'En trámite',
      reprocannVence: 'Pendiente validación',
      barrio: payload.barrio || 'CABA',
      domicilio: payload.domicilio || 'A confirmar',
      patologia: payload.patologia || 'Consulta fitoterapéutica',
      planSugerido: 'Plan Equilibrio (30 g)',
      origen: payload.origen || 'Web /asociarse',
    };
    setSolicitudesAlta((prev) => [newSol, ...prev]);
    notify(`Solicitud recibida (#${newSol.id}). Nuestro equipo la revisará desde Admisión.`);
  };

  const solicitarCambioPlanSocio = async (socioId, planSolicitadoNombre, motivo = '') => {
    const socio = socios.find((s) => s.id === socioId);
    if (!socio) return false;
    if (socio.planNombre === planSolicitadoNombre) return false;

    const planNuevo =
      membershipPlans.find((p) => p.nombre === planSolicitadoNombre) ||
      getPlanByName(planSolicitadoNombre);

    if (IS_API_ENABLED) {
      try {
        const res = await socioApi.solicitarCambioPlan({
          planSolicitadoId: planNuevo.id,
          motivo: motivo.trim() || 'Ajuste mensual de cobertura',
        });
        notify(
          `Solicitud #${res.solicitud.id} enviada a Administración para cambio a ${planNuevo.nombre}`,
        );
        return true;
      } catch (err) {
        notify(err?.message || 'No se pudo enviar el cambio de plan', 'error');
        return false;
      }
    }

    const yaTienePendiente = solicitudesCambioPlan.some((r) => r.socioId === socioId);
    if (yaTienePendiente) {
      notify('Ya tenés una solicitud de cambio de plan en revisión por Administración.');
      return false;
    }

    const nuevaSol = {
      id: `CP-${401 + solicitudesCambioPlan.length}`,
      socioId: socio.id,
      socioNombre: socio.nombre,
      dni: socio.dni,
      planActual: socio.planNombre,
      planSolicitado: planNuevo.nombre,
      cuotaActual: socio.cuotaMonto,
      cuotaNueva: planNuevo.precio,
      motivo: motivo.trim() || 'Ajuste mensual de cobertura',
      fecha: 'Hoy',
    };
    setSolicitudesCambioPlan((prev) => [nuevaSol, ...prev]);
    notify(`Solicitud #${nuevaSol.id} enviada a Administración para cambio a ${planNuevo.nombre}`);
    return true;
  };

  const resolverSolicitudCambioPlan = async (solicitudId, aprobar) => {
    const sol = solicitudesCambioPlan.find((r) => r.id === solicitudId);
    if (!sol) return;
    if (IS_API_ENABLED) {
      try {
        if (aprobar) {
          await adminApi.aprobarCambioPlan(solicitudId);
          notify(`✔ Cambio de plan #${solicitudId} aprobado`);
        } else {
          await adminApi.rechazarCambioPlan(solicitudId);
          notify(`Solicitud de cambio de plan #${solicitudId} rechazada`);
        }
        await hydrateForUser(authSession);
      } catch (err) {
        notify(err?.message || 'Error al resolver cambio de plan', 'error');
      }
      return;
    }
    if (aprobar) {
      cambiarPlanSocio(sol.socioId, sol.planSolicitado);
      agregarNotaBitacora(sol.socioId, {
        categoria: 'Admin / Cuota',
        firmante: 'Administración Sede Palermo',
        lote: sol.planSolicitado,
        resumen: `Cambio de plan aprobado (${sol.id})`,
        detalle: `Pasó de ${sol.planActual} a ${sol.planSolicitado}. Motivo: ${sol.motivo}`,
      });
    } else {
      notify(`Solicitud de cambio de plan #${sol.id} rechazada`);
    }
    setSolicitudesCambioPlan((prev) => prev.filter((r) => r.id !== solicitudId));
  };

  const appendAudit = (
    accion,
    entidadId,
    detalle,
    actor = 'Admin Sede Palermo',
    actorRol = 'ADMIN'
  ) => {
    setAuditLogs((prev) => [
      {
        id: `AUD-${506 + prev.length}`,
        fechaHora: 'Hoy • Ahora',
        actor,
        actorRol,
        accion,
        entidadId,
        detalle,
      },
      ...prev,
    ]);
  };

  const getSemaforoSocio = useCallback(
    (socioId) => calcularSemaforoDesdeDocs(socioId, contratosDelegaciones),
    [contratosDelegaciones]
  );

  const actualizarEstadoSolicitud = async (solId, nuevoEstado) => {
    if (IS_API_ENABLED && nuevoEstado === 'RECHAZADA') {
      try {
        await adminApi.rechazarSolicitudAlta(solId, {
          motivo: 'Rechazada desde bandeja de admisión',
        });
        await hydrateForUser(authSession);
        notify(`Solicitud ${solId} marcada como RECHAZADA`);
      } catch (err) {
        notify(err?.message || 'No se pudo actualizar la solicitud', 'error');
      }
      return;
    }
    setSolicitudesAlta((prev) =>
      prev.map((s) => (s.id === solId ? { ...s, estado: nuevoEstado } : s))
    );
    notify(`Solicitud ${solId} marcada como ${nuevoEstado.replace('_', ' ')}`);
  };

  const generarDocumentoLegal = async ({
    socioId,
    tipo,
    varianteRes1780 = 'ONG_INSCRIPTA',
  }) => {
    const socio = socios.find((s) => s.id === socioId);
    if (!socio) return null;
    if (IS_API_ENABLED) {
      try {
        const res = await adminApi.generarContrato({
          socioId,
          tipo,
          ...(tipo === 'DELEGACION_CULTIVO' ? { varianteRes1780 } : {}),
        });
        await hydrateForUser(authSession);
        notify(
          `✔ Documento legal generado (#${res?.contrato?.numeroCorrelativo || 'OK'}) para ${socio.nombre}`,
        );
        return res?.contrato || null;
      } catch (err) {
        notify(err?.message || 'Error al generar documento legal', 'error');
        return null;
      }
    }
    const prefix = tipo === 'CONTRATO_ASOCIATIVO' ? 'CTR' : 'DEL';
    const existingOfType = contratosDelegaciones.filter((d) => d.tipo === tipo).length;
    const correlativo = `#${prefix}-${String(45 + existingOfType).padStart(4, '0')}`;
    const doc = {
      id: `DOC-${110 + contratosDelegaciones.length}`,
      numeroCorrelativo: correlativo,
      tipo,
      socioId: socio.id,
      socioNombre: socio.nombre,
      estado: 'GENERADO',
      origenFirma: null,
      archivoGenerado: `${tipo === 'CONTRATO_ASOCIATIVO' ? 'Contrato_Asociativo' : 'Delegacion_Cultivo'}_${correlativo.replace('#', '')}_${socio.id}.pdf`,
      archivoFirmado: '',
      presidenteOng: 'Mateo Villalba (Pres. Gekko)',
      estudioJuridico: 'Palomino y Asociados',
      createdAt: 'Hoy',
      updatedAt: 'Hoy',
    };
    setContratosDelegaciones((prev) => [doc, ...prev]);
    appendAudit('DOCUMENTO_GENERADO', correlativo, `Generó ${tipo === 'CONTRATO_ASOCIATIVO' ? 'Contrato Asociativo' : 'Delegación de Cultivo'} ${correlativo} para ${socio.nombre} (#${socio.id}).`);
    notify(`${correlativo} generado con datos de ${socio.nombre} y respaldo Palomino y Asociados`);
    return doc;
  };

  const marcarDocumentoEnviado = (docId) => {
    const target = contratosDelegaciones.find((d) => d.id === docId);
    if (!target) return;
    setContratosDelegaciones((prev) =>
      prev.map((d) => (d.id === docId ? { ...d, estado: 'ENVIADO', updatedAt: 'Hoy' } : d))
    );
    appendAudit('DOCUMENTO_ENVIADO', target.numeroCorrelativo, `Envió ${target.numeroCorrelativo} al portal de ${target.socioNombre} (#${target.socioId}).`);
    notify(`${target.numeroCorrelativo} enviado a ${target.socioNombre}`);
  };

  const subirFirmaDocumento = async ({
    docId,
    socioId,
    tipo = 'CONTRATO_ASOCIATIVO',
    archivoNombre,
    archivoFile = null,
    origenFirma = 'PRESENCIAL_CLUB',
  }) => {
    if (IS_API_ENABLED) {
      try {
        let targetDocId = docId;
        if (!targetDocId && authSession?.role !== 'SOCIO') {
          if (!socioId) {
            notify('Seleccioná un socio antes de registrar la firma presencial', 'warning');
            return;
          }
          const genRes = await adminApi.generarContrato({ socioId, tipo });
          targetDocId = genRes?.contrato?.id;
        }
        if (!targetDocId) {
          notify('No se encontró el contrato a vincular', 'error');
          return;
        }

        let uploadedDocId;
        if (archivoFile instanceof File) {
          const uploadRes = await documentsApi.upload(archivoFile, {
            tipo:
              tipo === 'DELEGACION_CULTIVO'
                ? 'DELEGACION_FIRMADA'
                : 'CONTRATO_FIRMADO',
            socioId: socioId || authSession?.socioId || undefined,
          });
          uploadedDocId = uploadRes?.document?.id;
        }

        if (authSession?.role === 'SOCIO') {
          if (!uploadedDocId) {
            notify('Seleccioná un archivo PDF o imagen firmado para subir', 'warning');
            return;
          }
          await socioApi.firmarContrato(targetDocId, {
            documentId: uploadedDocId,
          });
          await hydrateForUser(authSession);
          notify('✔ Contrato firmado, verificado en S3 y registrado en tu legajo');
        } else {
          await adminApi.validarContrato(targetDocId, {
            ...(uploadedDocId ? { documentId: uploadedDocId } : {}),
            origenFirma,
          });
          await hydrateForUser(authSession);
          notify('✔ Firma presencial archivada en S3 y semáforo documental recalculado');
        }
      } catch (err) {
        notify(err?.message || 'Error al registrar firma del contrato', 'error');
      }
      return;
    }
    const cleanFile = (archivoNombre || '').trim() || `Firma_${origenFirma === 'PRESENCIAL_CLUB' ? 'Club' : 'Portal'}_${Date.now()}.pdf`;
    if (docId) {
      const target = contratosDelegaciones.find((d) => d.id === docId);
      if (!target) return;
      setContratosDelegaciones((prev) =>
        prev.map((d) =>
          d.id === docId
            ? { ...d, estado: 'FIRMADO', origenFirma, archivoFirmado: cleanFile, updatedAt: 'Hoy' }
            : d
        )
      );
      appendAudit(
        origenFirma === 'PRESENCIAL_CLUB' ? 'FIRMA_PRESENCIAL_CLUB' : 'FIRMA_REMOTA_PORTAL',
        target.numeroCorrelativo,
        `Cargó archivo firmado (${cleanFile}) para ${target.socioNombre} (#${target.socioId}).`
      );
      notify(`✔ Firma cargada para ${target.numeroCorrelativo} (${origenFirma === 'PRESENCIAL_CLUB' ? 'Presencial Club' : 'Portal Paciente'})`);
      return;
    }

    const socio = socios.find((s) => s.id === socioId);
    if (!socio) return;
    const prefix = tipo === 'CONTRATO_ASOCIATIVO' ? 'CTR' : 'DEL';
    const existingOfType = contratosDelegaciones.filter((d) => d.tipo === tipo).length;
    const correlativo = `#${prefix}-${String(45 + existingOfType).padStart(4, '0')}`;
    const doc = {
      id: `DOC-${110 + contratosDelegaciones.length}`,
      numeroCorrelativo: correlativo,
      tipo,
      socioId: socio.id,
      socioNombre: socio.nombre,
      estado: 'FIRMADO',
      origenFirma,
      archivoGenerado: `${correlativo.replace('#', '')}_Escaneado_Sede.pdf`,
      archivoFirmado: cleanFile,
      presidenteOng: 'Mateo Villalba (Pres. Gekko)',
      estudioJuridico: 'Palomino y Asociados',
      createdAt: 'Hoy',
      updatedAt: 'Hoy',
    };
    setContratosDelegaciones((prev) => [doc, ...prev]);
    appendAudit(
      'FIRMA_PRESENCIAL_CLUB',
      correlativo,
      `Registro directo firmado en Club (${cleanFile}) para ${socio.nombre} (#${socio.id}).`
    );
    notify(`✔ ${correlativo} cargado como firmado en el Club y vinculado a ${socio.nombre}`);
  };

  const archivarDocumento = async (docId) => {
    const target = contratosDelegaciones.find((d) => d.id === docId);
    if (!target) return;
    if (IS_API_ENABLED) {
      try {
        await adminApi.validarContrato(docId);
        await hydrateForUser(authSession);
        notify(`✔ ${target.numeroCorrelativo} validado y archivado en legajo legal`);
      } catch (err) {
        notify(err?.message || 'Error al archivar contrato', 'error');
      }
      return;
    }
    setContratosDelegaciones((prev) =>
      prev.map((d) => (d.id === docId ? { ...d, estado: 'ARCHIVADO', updatedAt: 'Hoy' } : d))
    );
    appendAudit('DOCUMENTO_ARCHIVADO', target.numeroCorrelativo, `Archivó ${target.numeroCorrelativo} en legajo de ${target.socioNombre}.`);
    notify(`✔ ${target.numeroCorrelativo} archivado en legajo legal`);
  };

  const registrarRenovacionReprocann = async (socioId, { codigo, numeroExpediente, fechaEmision, venceEl, estado = 'EN_PROCESO', notas = '' }) => {
    const socio = socios.find((s) => s.id === socioId);
    if (!socio) return;
    if (IS_API_ENABLED && socio.reprocannId && (estado === 'APROBADO' || estado === 'VENCIDO')) {
      try {
        await adminApi.validarReprocann(socio.reprocannId, { estado });
        await hydrateForUser(authSession);
        notify(`✔ Certificado REPROCANN de ${socio.nombre} actualizado a ${estado}`);
      } catch (err) {
        notify(err?.message || 'Error al validar certificado REPROCANN', 'error');
      }
      return;
    }
    const dias = estado === 'APROBADO' ? 365 : estado === 'VENCIDO' ? 0 : Math.max(15, socio.reprocannDiasRestantes);
    setSocios((prev) =>
      prev.map((s) =>
        s.id === socioId
          ? {
              ...s,
              reprocannCodigo: codigo || s.reprocannCodigo,
              reprocannExpediente: numeroExpediente || s.reprocannExpediente,
              reprocannFechaEmision: fechaEmision || s.reprocannFechaEmision,
              reprocannVence: venceEl || s.reprocannVence,
              reprocannEstado: estado,
              reprocannDiasRestantes: dias,
              reprocannHistorial: [
                {
                  id: `REN-${Date.now().toString().slice(-4)}`,
                  fecha: fechaEmision || 'Hoy',
                  expediente: numeroExpediente || s.reprocannExpediente,
                  estado,
                  detalle: notas.trim() || `Actualización de trámite (${estado})`,
                },
                ...(s.reprocannHistorial || []),
              ],
            }
          : s
      )
    );
    appendAudit('REPROCANN_ACTUALIZADO', socioId, `Registró ${estado} con expediente ${numeroExpediente || socio.reprocannExpediente} para ${socio.nombre}.`);
    notify(`✔ Trámite REPROCANN actualizado para ${socio.nombre}`);
  };

  const enviarAlertaReprocann = async (socioId, ventanaDias) => {
    const socio = socios.find((s) => s.id === socioId);
    if (!socio) return;
    if (IS_API_ENABLED) {
      try {
        const res = await adminApi.runReprocannAlerts();
        notify(
          `✔ Barrido de alertas REPROCANN ejecutado (${res?.alertasEmitidas ?? 0} avisos emitidos a Mailpit/SMTP)`,
        );
      } catch (err) {
        notify(err?.message || 'Error al ejecutar alertas REPROCANN', 'error');
      }
      return;
    }
    appendAudit(`REPROCANN_ALERTA_${ventanaDias}D`, socioId, `Aviso automático (<= ${ventanaDias} días) enviado a ${socio.nombre} y ${socio.medico}.`);
    notify(`Aviso <= ${ventanaDias} días enviado a ${socio.nombre} y a su médico`);
  };

  const asignarMedicoSocio = (socioId, medicoNombre) => {
    const socio = socios.find((s) => s.id === socioId);
    if (!socio) return;
    setSocios((prev) => prev.map((s) => (s.id === socioId ? { ...s, medico: medicoNombre } : s)));
    appendAudit('MEDICO_ASIGNADO', socioId, `Asignó a ${medicoNombre} como profesional tratante de ${socio.nombre}.`);
    notify(`✔ Profesional asignado: ${medicoNombre}`);
  };

  const actualizarCamposOpcionalesSocio = (socioId, { cuil, estadoCivil, profesion }) => {
    setSocios((prev) =>
      prev.map((s) =>
        s.id === socioId
          ? { ...s, cuil: cuil ?? s.cuil, estadoCivil: estadoCivil ?? s.estadoCivil, profesion: profesion ?? s.profesion }
          : s
      )
    );
    appendAudit('LEGAJO_ACTUALIZADO', socioId, `Actualizó datos opcionales (CUIL/estado civil/profesión) en ficha #${socioId}.`);
    notify('✔ Datos complementarios actualizados en el legajo');
  };

  const actualizarTemplateAuditoria = (patch) => {
    setAuditReportTemplate((prev) => ({ ...prev, ...patch }));
  };

  const escapeCsvCell = (raw) => {
    const str = raw == null ? '' : String(raw);
    const neutralized = /^[=+\-@\t\r]/.test(str) ? `'${str}` : str;
    return `"${neutralized.replace(/"/g, '""')}"`;
  };

  const exportarReporteAuditoria = () => {
    appendAudit('AUDITORIA_EXPORTADA', 'TEMPLATE-V1', 'Exportó reporte configurable de auditoría ONG (Palomino y Asociados).');
    const lines = [
      'SocioID,Nombre,TipoSocio,Semaforo,REPROCANN_Estado,REPROCANN_Expediente,Vencimiento,ContratosFirmados',
      ...socios.map((s) => {
        const sem = calcularSemaforoDesdeDocs(s.id, contratosDelegaciones);
        const docsCount = contratosDelegaciones.filter(
          (d) => d.socioId === s.id && (d.estado === 'FIRMADO' || d.estado === 'ARCHIVADO')
        ).length;
        return [
          escapeCsvCell(s.id),
          escapeCsvCell(s.nombre),
          escapeCsvCell(s.tipoSocio || 'Sin categoría'),
          escapeCsvCell(sem),
          escapeCsvCell(s.reprocannEstado),
          escapeCsvCell(s.reprocannExpediente),
          escapeCsvCell(s.reprocannVence),
          Number(docsCount) || 0,
        ].join(',');
      }),
    ];
    try {
      const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = 'Gekko_Reporte_Auditoria_ONG.csv';
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);
    } catch {
      // Fallback en entornos sin descarga Blob
    }
    notify('✔ Reporte de Auditoría generado (Gekko_Reporte_Auditoria_ONG.csv)');
  };

  const exportarReporteConsolidadoReprocann = () => {
    const tpl = auditReportTemplate;
    if (
      !tpl.incluirPadronSemaforo &&
      !tpl.incluirReprocannExpedientes &&
      !tpl.incluirContratosArchivados &&
      !tpl.incluirHistorialRenovaciones
    ) {
      notify('Seleccioná al menos 1 bloque para generar el reporte consolidado', 'warning');
      return;
    }

    const headers = [];
    if (tpl.incluirPadronSemaforo) {
      headers.push('SocioID', 'Nombre', 'TipoSocio', 'EstadoSocio', 'SemaforoLegal');
    } else {
      headers.push('SocioID', 'Nombre');
    }
    if (tpl.incluirReprocannExpedientes) {
      headers.push('REPROCANN_Estado', 'REPROCANN_Codigo', 'REPROCANN_Expediente', 'FechaEmision', 'Vencimiento', 'DiasRestantes');
    }
    if (tpl.incluirContratosArchivados) {
      headers.push('ContratosFirmadosArchivados', 'ContratosCorrelativos');
    }
    if (tpl.incluirHistorialRenovaciones) {
      headers.push('HistorialRenovaciones');
    }

    const rows = socios.map((s) => {
      const cols = [];
      if (tpl.incluirPadronSemaforo) {
        const sem = calcularSemaforoDesdeDocs(s.id, contratosDelegaciones);
        cols.push(
          escapeCsvCell(s.id),
          escapeCsvCell(s.nombre),
          escapeCsvCell(s.tipoSocio || 'Sin categoría'),
          escapeCsvCell(s.estado || 'ACTIVO'),
          escapeCsvCell(sem),
        );
      } else {
        cols.push(escapeCsvCell(s.id), escapeCsvCell(s.nombre));
      }

      if (tpl.incluirReprocannExpedientes) {
        cols.push(
          escapeCsvCell(s.reprocannEstado || 'SIN_CARGAR'),
          escapeCsvCell(s.reprocannCodigo || ''),
          escapeCsvCell(s.reprocannExpediente || ''),
          escapeCsvCell(s.reprocannFechaEmision || ''),
          escapeCsvCell(s.reprocannVence || ''),
          Number.isFinite(s.reprocannDiasRestantes) ? s.reprocannDiasRestantes : '',
        );
      }

      if (tpl.incluirContratosArchivados) {
        const docs = contratosDelegaciones.filter(
          (d) => d.socioId === s.id && (d.estado === 'FIRMADO' || d.estado === 'ARCHIVADO'),
        );
        cols.push(
          docs.length,
          escapeCsvCell(docs.map((d) => `${d.numeroCorrelativo} (${d.estado})`).join(' | ')),
        );
      }

      if (tpl.incluirHistorialRenovaciones) {
        const hist = (s.reprocannHistorial || [])
          .map((h) => `${h.fecha || '—'} · ${h.expediente || 'S/N'} (${h.estado}): ${h.detalle || ''}`)
          .join(' | ');
        cols.push(escapeCsvCell(hist || 'Sin renovaciones'));
      }

      return cols.join(',');
    });

    appendAudit(
      'REPROCANN_CONSOLIDADO_EXPORTADO',
      'REPROCANN-CSV',
      `Exportó reporte consolidado REPROCANN (${socios.length} legajos).`,
    );

    try {
      const blob = new Blob([[headers.join(','), ...rows].join('\n')], {
        type: 'text/csv;charset=utf-8;',
      });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `Gekko_Reporte_Consolidado_REPROCANN_${new Date().toISOString().slice(0, 10)}.csv`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);
      notify('✔ Reporte consolidado REPROCANN exportado');
    } catch {
      notify('No se pudo descargar el reporte consolidado REPROCANN', 'error');
    }
  };

  const registrarMovimientoFinanciero = async (payload) => {
    const monto = Number(payload.montoArs);
    if (!Number.isFinite(monto) || monto <= 0) {
      notify('Ingresá un monto válido mayor a $0 ARS', 'warning');
      return null;
    }
    if (IS_API_ENABLED) {
      try {
        const res = await adminApi.createMovimientoFinanciero({
          periodo: payload.periodo || new Date().toISOString().slice(0, 7),
          tipo: payload.tipo || 'INGRESO',
          categoria: payload.categoria || 'OTRO',
          concepto: (payload.concepto || '').trim() || 'Movimiento operativo de sede',
          montoArs: Math.round(monto),
          medioPago: (payload.medioPago || 'Transferencia').trim(),
          comprobanteRef: (payload.comprobante || '').trim() || undefined,
          proveedorNombre: (payload.proveedorNombre || '').trim() || undefined,
          proveedorCuit: (payload.proveedorCuit || '').trim() || undefined,
          documentoId: payload.documentoId || undefined,
          socioId: (payload.socioId || '').trim() || undefined,
          pedidoRemito: (payload.pedidoRemito || '').trim() || undefined,
        });
        await hydrateForUser(authSession);
        notify(
          `✔ ${payload.tipo === 'EGRESO' ? 'Egreso' : 'Ingreso'} asentado en Ledger ($${monto.toLocaleString('es-AR')} ARS)`,
        );
        return res?.movement || null;
      } catch (err) {
        notify(err?.message || 'Error al registrar movimiento financiero', 'error');
        return null;
      }
    }
    const mov = {
      id: `FIN-${210 + finanzasMovimientos.length}`,
      periodo: payload.periodo || '2026-11',
      fecha: 'Hoy',
      tipo: payload.tipo || 'INGRESO',
      categoria: payload.categoria || 'OTRO',
      concepto: (payload.concepto || '').trim() || 'Movimiento operativo de sede',
      montoArs: monto,
      medioPago: payload.medioPago || 'Transferencia',
      comprobante: (payload.comprobante || '').trim() || 'S/C',
      socioId: payload.socioId || '',
      pedidoRemito: payload.pedidoRemito || '',
      gramosDispensados: Number(payload.gramosDispensados) || 0,
    };
    setFinanzasMovimientos((prev) => [mov, ...prev]);
    appendAudit(
      mov.tipo === 'INGRESO' ? 'CAJA_INGRESO' : 'CAJA_EGRESO',
      mov.id,
      `Registró ${mov.tipo} de $${monto.toLocaleString('es-AR')} ARS (${mov.categoria}): ${mov.concepto}.`
    );
    notify(`✔ ${mov.tipo === 'INGRESO' ? 'Ingreso' : 'Egreso'} registrado ($${monto.toLocaleString('es-AR')} ARS)`);
    return mov;
  };

  const exportarResumenFinanzas = (periodo = '2026-11') => {
    const filtrados =
      periodo === 'ALL'
        ? finanzasMovimientos
        : finanzasMovimientos.filter((m) => m.periodo === periodo);
    appendAudit('FINANZAS_EXPORTADA', periodo, `Exportó resumen de caja (${filtrados.length} movimientos) para período ${periodo}.`);
    const lines = [
      'ID,Periodo,Fecha,Tipo,Categoria,Concepto,MontoARS,MedioPago,Comprobante',
      ...filtrados.map((m) =>
        [
          escapeCsvCell(m.id),
          escapeCsvCell(m.periodo),
          escapeCsvCell(m.fecha),
          escapeCsvCell(m.tipo),
          escapeCsvCell(m.categoria),
          escapeCsvCell(m.concepto),
          Number(m.montoArs) || 0,
          escapeCsvCell(m.medioPago),
          escapeCsvCell(m.comprobante),
        ].join(',')
      ),
    ];
    try {
      const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `Gekko_Resumen_Caja_${periodo}.csv`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);
    } catch {
      // Fallback sin descarga Blob
    }
    notify(`✔ Resumen mensual (${periodo}) exportado en CSV`);
  };

  const makeMockSha256 = (seed) => {
    const base = `${seed}-${Date.now()}`;
    let hash = 0;
    for (let i = 0; i < base.length; i += 1) {
      hash = (hash * 31 + base.charCodeAt(i)) >>> 0;
    }
    return `${hash.toString(16).padStart(8, '0')}9a4f8b2c1d6e7031a8c5f204`;
  };

  const registrarAccesoClinico = useCallback((socioId, accion = 'VIEW_MEDICAL_RECORD') => {
    const actor = authSession?.nombre || 'Equipo Médico';
    const actorRol = authSession?.role || 'MEDICO';
    setAuditLogs((prev) => [
      {
        id: `AUD-${506 + prev.length}`,
        fechaHora: 'Hoy • Ahora',
        actor,
        actorRol,
        accion,
        entidadId: `#${socioId}`,
        detalle:
          accion === 'EXPORT_MEDICAL_RECORD'
            ? `Exportó HCE completa del legajo #${socioId} (Ley 26.529).`
            : accion === 'ACCESS_DENIED_MEDICAL_RECORD'
              ? `Intento bloqueado de lectura sobre HCE del legajo #${socioId} (Secreto Médico / RBAC).`
              : `Consultó Historia Clínica Electrónica del legajo #${socioId} (ISO 27799).`,
      },
      ...prev,
    ]);
  }, [authSession]);

  const actualizarEstadoTurno = async (turnoId, nuevoEstado) => {
    if (IS_API_ENABLED) {
      try {
        await medicoApi.updateTurno(turnoId, { estado: nuevoEstado });
        await hydrateForUser(authSession);
        notify(`✔ Turno actualizado a ${nuevoEstado}`);
      } catch (err) {
        notify(err?.message || 'Error al actualizar turno', 'error');
      }
      return;
    }
    const target = turnosMedicos.find((t) => t.id === turnoId);
    if (!target) return;
    setTurnosMedicos((prev) =>
      prev.map((t) => (t.id === turnoId ? { ...t, estado: nuevoEstado } : t))
    );
    appendAudit(
      'TURNO_MEDICO_ESTADO',
      turnoId,
      `Turno de ${target.socioNombre} (#${target.socioId}) marcado como ${nuevoEstado}.`,
      authSession?.nombre || target.medicoNombre,
      authSession?.role || 'MEDICO'
    );
    notify(`Turno ${turnoId} actualizado a ${nuevoEstado}`);
  };

  const crearTurnoMedico = async ({
    socioId,
    fechaIso = '2026-11-26',
    horaInicio = '15:00',
    fechaHora,
    modalidad = 'VIRTUAL',
    motivo,
  }) => {
    const socio = socios.find((s) => s.id === socioId);
    if (!socio) return null;
    if (IS_API_ENABLED) {
      try {
        const isoDateTime = `${fechaIso || new Date().toISOString().slice(0, 10)}T${horaInicio || '15:00'}:00.000Z`;
        const res = await medicoApi.createTurno({
          socioId,
          fechaHora: isoDateTime,
          modalidad: modalidad === 'PRESENCIAL' ? 'PRESENCIAL' : 'VIRTUAL',
          motivoOperativo: (motivo || '').trim() || 'Control evolutivo REPROCANN',
        });
        await hydrateForUser(authSession);
        notify(`✔ Turno agendado para ${socio.nombre}`);
        return res?.turno || null;
      } catch (err) {
        notify(err?.message || 'Error al agendar turno médico', 'error');
        return null;
      }
    }
    const medicoNombre = authSession?.nombre || socio.medico || medicosDirectory[0].nombre;
    const [, mm, dd] = (fechaIso || '2026-11-26').split('-');
    const labelFecha = (fechaHora || '').trim() || `${dd}/${mm} • ${horaInicio} hs`;
    const nuevo = {
      id: `TRN-${306 + turnosMedicos.length}`,
      socioId: socio.id,
      socioNombre: socio.nombre,
      medicoNombre,
      fechaIso: fechaIso || '2026-11-26',
      horaInicio: horaInicio || '15:00',
      fechaHora: labelFecha,
      modalidad,
      motivo: (motivo || '').trim() || 'Control evolutivo y renovación REPROCANN',
      estado: 'PENDIENTE',
    };
    setTurnosMedicos((prev) => [nuevo, ...prev]);
    appendAudit(
      'TURNO_MEDICO_CREADO',
      nuevo.id,
      `Agendó turno ${nuevo.modalidad} (${nuevo.fechaHora}) para ${socio.nombre} (#${socio.id}).`,
      medicoNombre,
      authSession?.role || 'MEDICO'
    );
    notify(`✔ Turno ${nuevo.id} agendado para ${socio.nombre}`);
    return nuevo;
  };

  const vincularOCargarPacienteMedico = ({
    modo = 'VINCULAR',
    dni,
    nombre,
    email,
    telefono,
    cie10Code = 'G47.0',
    reprocannEstado = 'EN_PROCESO',
  }) => {
    const actorNombre = authSession?.nombre || medicosDirectory[0].nombre;
    const actorRol = authSession?.role || 'MEDICO';
    const cleanDni = (dni || '').replace(/\./g, '').trim();
    const existente = socios.find((s) => s.dni.replace(/\./g, '') === cleanDni);

    if (modo === 'VINCULAR' && existente) {
      setSocios((prev) =>
        prev.map((s) => (s.id === existente.id ? { ...s, medico: actorNombre } : s))
      );
      appendAudit(
        'MEDICO_PACIENTE_VINCULADO',
        `#${existente.id}`,
        `${actorNombre} vinculó al socio existente ${existente.nombre} (DNI ${existente.dni}) a su padrón clínico.`,
        actorNombre,
        actorRol
      );
      notify(`✔ ${existente.nombre} (#${existente.id}) vinculado a tus pacientes`);
      return existente;
    }

    const nuevoId = `GK-${String(161 + socios.length).padStart(4, '0')}`;
    const cieItem = CIE10_CATALOG.find((c) => c.code === cie10Code) || CIE10_CATALOG[0];
    const nuevoSocio = {
      id: nuevoId,
      nombre: (nombre || '').trim() || 'Paciente Nuevo',
      dni: (dni || '').trim() || '40.000.000',
      cuil: '',
      estadoCivil: '',
      profesion: '',
      email: (email || '').trim() || 'paciente@email.com',
      telefono: (telefono || '').trim() || '+54 9 11 5000-0000',
      barrio: 'CABA',
      domicilio: 'A confirmar en admisión',
      desde: 'Hoy',
      estado: 'PAUSADO',
      reprocannCodigo: reprocannEstado === 'APROBADO' ? '#REP-2026-NUEVO' : 'En trámite',
      reprocannExpediente: '#EXP-2026-NUEVO',
      reprocannFechaEmision: 'Pendiente',
      reprocannVence: reprocannEstado === 'APROBADO' ? 'Nov 2027' : 'Pendiente Mi Argentina',
      reprocannDiasRestantes: reprocannEstado === 'APROBADO' ? 360 : 0,
      reprocannEstado,
      reprocannArchivo: 'Sin_Archivo.pdf',
      reprocannHistorial: [],
      medico: actorNombre,
      patologia: cieItem.label,
      planNombre: '',
      planTopeGramos: 0,
      cupoUsadoGramos: 0,
      goterosRetirados: 0,
      goterosIncluidos: 0,
      enviosUsados: 0,
      enviosIncluidos: 0,
      cuotaMonto: 0,
      cuotaEstado: 'SIN_PLAN',
      cuotaComprobante: '',
      adherenciaPct: 100,
      esquemaVia: 'Pendiente evaluación',
      proximoControl: 'A confirmar',
      dispensaciones: [],
      bitacora: [],
    };
    setSocios((prev) => [nuevoSocio, ...prev]);
    setHcePorSocio((prev) => ({
      ...prev,
      [nuevoId]: {
        cie10Code: cieItem.code,
        cie10Label: cieItem.label,
        comorbilidades: '',
        anamnesis: 'Ficha clínica inicial creada desde Portal Médico.',
        medicacionConcomitante: '',
        alertaCyp450: false,
        obraSocial: '',
        contactoEmergencia: '',
        consentimientoBilateral: false,
        ddjjFirmada: false,
        evaHistorial: [],
        evoluciones: [],
        planTerapeutico: null,
        documentosClinicos: [],
      },
    }));
    appendAudit(
      'PACIENTE_ALTA_CLINICA',
      `#${nuevoId}`,
      `${actorNombre} creó ficha clínica inicial para ${nuevoSocio.nombre} (DNI ${nuevoSocio.dni}).`,
      actorNombre,
      actorRol
    );
    notify(`✔ Paciente ${nuevoSocio.nombre} (#${nuevoId}) cargado en el Portal Médico`);
    return nuevoSocio;
  };

  const guardarAnamnesisHce = async (socioId, payload) => {
    const cieItem = CIE10_CATALOG.find((c) => c.code === payload.cie10Code);
    const label = payload.cie10Label || cieItem?.label || '';
    if (IS_API_ENABLED) {
      const socio = socios.find((s) => s.id === socioId);
      if (socio?.patientUuid) {
        try {
          await medicoApi.saveAnamnesis(socio.patientUuid, {
            cie10Code: (payload.cie10Code || 'G47.0').trim(),
            cie10Label: label || 'Evaluación terapéutica',
            comorbilidades: (payload.comorbilidades || '').trim() || undefined,
            anamnesisCannabica:
              (payload.anamnesis || payload.anamnesisCannabica || '').trim() || undefined,
            medicacionConcomitante:
              (payload.medicacionConcomitante || '').trim() || undefined,
            alertaCyp450: Boolean(payload.alertaCyp450),
          });
          await loadPacienteHce(socioId, socio.patientUuid);
          notify('✔ Anamnesis cifrada (AES-256-GCM) guardada en schema clinical');
        } catch (err) {
          notify(err?.message || 'Error al guardar anamnesis', 'error');
        }
        return;
      }
    }
    setHcePorSocio((prev) => {
      const curr = prev[socioId] || {
        evaHistorial: [],
        evoluciones: [],
        planTerapeutico: null,
        documentosClinicos: [],
      };
      return {
        ...prev,
        [socioId]: {
          ...curr,
          ...payload,
          cie10Label: label,
        },
      };
    });
    appendAudit(
      'HCE_ANAMNESIS_ACTUALIZADA',
      `#${socioId}`,
      `Actualizó anamnesis cannábica y CIE-10 (${payload.cie10Code || 'S/D'}) para legajo #${socioId}.`,
      authSession?.nombre || 'Equipo Médico',
      authSession?.role || 'MEDICO'
    );
    notify('✔ Anamnesis cannábica y codificación CIE-10 guardadas');
  };

  const agregarEvolucionHce = async (
    socioId,
    { resumen, detalle, evaDolor = 5, evaSueno = 5, evaAnsiedad = 5, crisisSem = 2, isAddendum = false, rectifiesId = null }
  ) => {
    if (IS_API_ENABLED) {
      const socio = socios.find((s) => s.id === socioId);
      if (socio?.patientUuid) {
        try {
          const res = await medicoApi.addEvolucion(socio.patientUuid, {
            resumen:
              (resumen || '').trim() ||
              (isAddendum ? 'Nota aclaratoria (Fe de erratas)' : 'Evolución clínica'),
            notas: (detalle || '').trim() || 'Registro evolutivo clínico',
            evaDolor: isAddendum ? undefined : Number(evaDolor),
            evaSueno: isAddendum ? undefined : Number(evaSueno),
            evaAnsiedad: isAddendum ? undefined : Number(evaAnsiedad),
            frecuenciaCrisisSem: isAddendum ? undefined : Number(crisisSem),
            isAddendum: Boolean(isAddendum),
            ...(rectifiesId ? { rectifiesEvolutionId: rectifiesId } : {}),
          });
          await loadPacienteHce(socioId, socio.patientUuid);
          notify(
            isAddendum
              ? '✔ Fe de erratas (isAddendum) firmada — evolución original inmutable'
              : '✔ Evolución clínica firmada en schema clinical (append-only)',
          );
          return res?.evolution || null;
        } catch (err) {
          notify(err?.message || 'Error al guardar evolución clínica', 'error');
          return null;
        }
      }
    }
    const firmante = authSession?.nombre || 'Dra. Valeria Soria (MN 142.890)';
    const nuevaEvo = {
      id: `EVO-${120 + (hcePorSocio[socioId]?.evoluciones?.length || 0) + 1}`,
      fecha: 'Hoy',
      hora: 'Ahora',
      firmante,
      resumen: (resumen || '').trim() || (isAddendum ? 'Nota aclaratoria (Fe de erratas)' : 'Evolución clínica'),
      detalle: (detalle || '').trim(),
      evaDolor: Number(evaDolor),
      evaSueno: Number(evaSueno),
      evaAnsiedad: Number(evaAnsiedad),
      isAddendum,
      rectifiesId,
      firmaTipo: 'ELECTRONICA',
      sha256: makeMockSha256(`evo-${socioId}`),
    };
    setHcePorSocio((prev) => {
      const curr = prev[socioId] || {
        cie10Code: '',
        cie10Label: '',
        comorbilidades: '',
        anamnesis: '',
        medicacionConcomitante: '',
        alertaCyp450: false,
        consentimientoBilateral: false,
        ddjjFirmada: false,
        evaHistorial: [],
        evoluciones: [],
        planTerapeutico: null,
        documentosClinicos: [],
      };
      const nextEva = isAddendum
        ? curr.evaHistorial
        : [
            ...(curr.evaHistorial || []),
            {
              fecha: 'Hoy',
              dolor: Number(evaDolor),
              sueno: Number(evaSueno),
              ansiedad: Number(evaAnsiedad),
              crisisSem: Number(crisisSem),
            },
          ];
      return {
        ...prev,
        [socioId]: {
          ...curr,
          evaHistorial: nextEva,
          evoluciones: [nuevaEvo, ...(curr.evoluciones || [])],
        },
      };
    });
    appendAudit(
      isAddendum ? 'HCE_ADDENDUM_AGREGADO' : 'HCE_EVOLUCION_FIRMADA',
      `#${socioId}`,
      `${firmante} firmó ${isAddendum ? `fe de erratas sobre ${rectifiesId}` : 'nueva evolución append-only'} (SHA-256: ${nuevaEvo.sha256.slice(0, 12)}...).`,
      firmante,
      authSession?.role || 'MEDICO'
    );
    notify(isAddendum ? '✔ Nota aclaratoria agregada (original preservado)' : '✔ Evolución clínica firmada (append-only)');
    return nuevaEvo;
  };

  const guardarPlanTerapeutico = async (
    socioId,
    { ratioTarget = 'BALANCEADO_1_1', via = 'MIXTO', posologia = '', lotesSugeridos = [] }
  ) => {
    if (IS_API_ENABLED) {
      const socio = socios.find((s) => s.id === socioId);
      if (socio?.patientUuid) {
        try {
          await medicoApi.addOrientacion(socio.patientUuid, {
            ratioTarget,
            viaAdministracion: via,
            posologiaSugerida: (posologia || '').trim() || 'Orientación terapéutica sugerida',
          });
          await loadPacienteHce(socioId, socio.patientUuid);
          notify('✔ Orientación terapéutica guardada en schema clinical');
        } catch (err) {
          notify(err?.message || 'Error al guardar orientación terapéutica', 'error');
        }
        return;
      }
    }
    const firmante = authSession?.nombre || 'Dra. Valeria Soria (MN 142.890)';
    setHcePorSocio((prev) => {
      const curr = prev[socioId] || { evaHistorial: [], evoluciones: [], documentosClinicos: [] };
      return {
        ...prev,
        [socioId]: {
          ...curr,
          planTerapeutico: {
            ratioTarget,
            via,
            posologia: (posologia || '').trim(),
            lotesSugeridos: Array.isArray(lotesSugeridos) ? lotesSugeridos.slice(0, 2) : [],
          },
        },
      };
    });
    appendAudit(
      'ORIENTACION_CLINICA_ACTUALIZADA',
      `#${socioId}`,
      `${firmante} actualizó orientación terapéutica sugerida (${ratioTarget} • ${via}).`,
      firmante,
      authSession?.role || 'MEDICO'
    );
    notify('✔ Orientación terapéutica sugerida guardada (no bloqueante)');
  };

  const registrarEventoAdverso = async (
    socioId,
    { loteCodigo = '', sintoma, severidad = 'LEVE', conducta, reportadoOrigen = 'MEDICO' }
  ) => {
    const socio = socios.find((s) => s.id === socioId);
    if (!socio) return null;
    if (IS_API_ENABLED) {
      try {
        if (authSession?.role === 'SOCIO') {
          await socioApi.reportarEfectoAdverso({
            loteCodigoRef: (loteCodigo || '').trim() || undefined,
            symptom: (sintoma || '').trim(),
            severity: severidad,
          });
          await hydrateForUser(authSession);
          notify('✔ Reporte de farmacovigilancia enviado a tu equipo médico');
          return { ok: true };
        }
        if (socio.patientUuid) {
          await medicoApi.addEventoAdverso(socio.patientUuid, {
            loteCodigoRef: (loteCodigo || '').trim() || undefined,
            symptom: (sintoma || '').trim(),
            severity: severidad,
            actionTaken: (conducta || '').trim() || undefined,
          });
          await loadPacienteHce(socioId, socio.patientUuid);
          notify('✔ Evento de farmacovigilancia registrado en schema clinical');
          return { ok: true };
        }
      } catch (err) {
        notify(err?.message || 'Error al registrar evento adverso', 'error');
        return null;
      }
    }
    const medicoNombre =
      reportadoOrigen === 'PORTAL_SOCIO'
        ? socio.medico || 'Equipo Médico'
        : authSession?.nombre || socio.medico || 'Equipo Médico';
    const nuevo = {
      id: `FV-${103 + eventosAdversos.length}`,
      socioId: socio.id,
      socioNombre: socio.nombre,
      medicoNombre,
      fecha: 'Hoy',
      loteCodigo,
      sintoma: (sintoma || '').trim(),
      severidad,
      conducta: (conducta || '').trim() || 'En seguimiento clínico',
      reportadoOrigen,
      estado: 'ABIERTO',
    };
    setEventosAdversos((prev) => [nuevo, ...prev]);
    appendAudit(
      'FARMACOVIGILANCIA_REGISTRO',
      nuevo.id,
      `${reportadoOrigen === 'PORTAL_SOCIO' ? 'Socio reportó' : 'Registró'} evento adverso ${severidad} (${nuevo.sintoma}) en #${socio.id}.`,
      reportadoOrigen === 'PORTAL_SOCIO' ? socio.nombre : medicoNombre,
      authSession?.role || (reportadoOrigen === 'PORTAL_SOCIO' ? 'SOCIO' : 'MEDICO')
    );
    notify(`✔ Evento de farmacovigilancia ${nuevo.id} registrado`);
    return nuevo;
  };

  const actualizarEstadoEventoAdverso = (eventoId, estado, conducta) => {
    setEventosAdversos((prev) =>
      prev.map((ev) =>
        ev.id === eventoId ? { ...ev, estado, conducta: conducta ?? ev.conducta } : ev
      )
    );
    appendAudit(
      'FARMACOVIGILANCIA_SEGUIMIENTO',
      eventoId,
      `Actualizó evento adverso ${eventoId} a estado ${estado}.`,
      authSession?.nombre || 'Equipo Médico',
      authSession?.role || 'MEDICO'
    );
    notify(`✔ Evento ${eventoId} actualizado a ${estado}`);
  };

  const subirDocumentoClinico = (socioId, { tipo = 'INFORME_MEDICO', titulo, archivoNombre }) => {
    const firmante = authSession?.nombre || 'Dra. Valeria Soria (MN 142.890)';
    const cleanFile = (archivoNombre || '').trim() || `${tipo}_${socioId}.pdf`;
    const doc = {
      id: `CDOC-${210 + Date.now().toString().slice(-3)}`,
      tipo,
      titulo: (titulo || '').trim() || cleanFile,
      fecha: 'Hoy',
      firmante,
      archivo: cleanFile,
      sha256: makeMockSha256(cleanFile),
      firmaTipo: 'ELECTRONICA',
    };
    setHcePorSocio((prev) => {
      const curr = prev[socioId] || { evaHistorial: [], evoluciones: [], planTerapeutico: null, documentosClinicos: [] };
      return {
        ...prev,
        [socioId]: {
          ...curr,
          consentimientoBilateral: tipo === 'CONSENTIMIENTO_BILATERAL' ? true : curr.consentimientoBilateral,
          documentosClinicos: [doc, ...(curr.documentosClinicos || [])],
        },
      };
    });
    appendAudit(
      'DOCUMENTO_CLINICO_FIRMADO',
      `#${socioId}`,
      `Cargó ${tipo} (${cleanFile}) con hash SHA-256 ${doc.sha256.slice(0, 12)}...`,
      firmante,
      authSession?.role || 'MEDICO'
    );
    notify(`✔ Documento clínico cargado y firmado (SHA-256 verificado)`);
    return doc;
  };

  const exportarHcePaciente = (socioId, formato = 'JSON') => {
    const socio = socios.find((s) => s.id === socioId);
    const hce = hcePorSocio[socioId] || {};
    registrarAccesoClinico(socioId, 'EXPORT_MEDICAL_RECORD');
    try {
      const content =
        formato === 'JSON'
          ? JSON.stringify(
              {
                norma: 'Ley 26.529 / ISO 13606 / CIE-10',
                exportadoEl: new Date().toISOString(),
                paciente: socio ? { id: socio.id, nombre: socio.nombre, dni: socio.dni } : { id: socioId },
                hce,
              },
              null,
              2
            )
          : `GEKKO HCE LEY 26.529\nPaciente: ${socio?.nombre || socioId}\nCIE-10: ${hce.cie10Code || '-'} ${hce.cie10Label || ''}\nEvoluciones: ${(hce.evoluciones || []).length}\n`;
      const blob = new Blob([content], { type: 'application/json;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `HCE_${socioId}_Ley26529.${formato.toLowerCase()}`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);
    } catch {
      // Fallback sin descarga Blob
    }
    notify(`✔ HCE de #${socioId} exportada (${formato}) y registrada en auditoría`);
  };

  const exportarInformeSemestralMinSalud = () => {
    const lines = [
      'CIE10,Diagnostico,CantidadPacientes,RatioSugerido,EVA_Dolor_Ultimo',
      ...Object.values(hcePorSocio).map((hce) => {
        const lastEva = hce.evaHistorial?.[hce.evaHistorial.length - 1];
        return [
          escapeCsvCell(hce.cie10Code || 'SIN_CARGA'),
          escapeCsvCell(hce.cie10Label || 'En evaluación'),
          1,
          escapeCsvCell(hce.planTerapeutico?.ratioTarget || 'SIN_PAUTA'),
          lastEva?.dolor ?? '',
        ].join(',');
      }),
    ];
    appendAudit(
      'INFORME_SEMESTRAL_MINSALUD',
      '2026-S2',
      'Directora Médica exportó informe semestral estadístico anonimizado para Ministerio de Salud.',
      authSession?.nombre || 'Directora Médica',
      authSession?.role || 'DIRECTOR_MEDICO'
    );
    try {
      const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = 'Gekko_Informe_Semestral_MinSalud_Anonimizado.csv';
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);
    } catch {
      // Fallback sin descarga Blob
    }
    notify('✔ Informe Semestral anonimizado (MinSalud) exportado en CSV');
  };

  const agregarMedicoColaborador = ({
    nombreCorto,
    email,
    matriculaNacional,
    matriculaProvincial = '',
    especialidad = 'Medicina Clínica & Cannabis Medicinal',
  }) => {
    const cleanName = (nombreCorto || '').trim();
    const cleanMn = (matriculaNacional || '').trim();
    if (!cleanName || !cleanMn) return null;
    const nuevo = {
      id: `MED-${String(medicosDirectory.length + 1).padStart(2, '0')}`,
      nombre: `${cleanName} (${cleanMn})`,
      nombreCorto: cleanName,
      email: (email || '').trim().toLowerCase() || `medico${medicosDirectory.length + 1}@gekkoclub.org`,
      role: 'MEDICO',
      matriculaNacional: cleanMn,
      matriculaProvincial: (matriculaProvincial || '').trim() || 'MP pendiente',
      especialidad,
      mfaActivo: true,
      estado: 'ACTIVO',
    };
    setMedicosDirectory((prev) => [...prev, nuevo]);
    appendAudit(
      'MEDICO_COLABORADOR_ALTA',
      nuevo.id,
      `Directora Médica dio de alta a ${nuevo.nombre} con 2FA habilitado.`,
      authSession?.nombre || 'Directora Médica',
      authSession?.role || 'DIRECTOR_MEDICO'
    );
    notify(`✔ Médico prescriptor agregado: ${nuevo.nombre}`);
    return nuevo;
  };

  const extraerComprobanteFinanciero = async (file) => {
    if (!IS_API_ENABLED) {
      throw new Error('La extracción automática requiere modo API activo (VITE_DEMO_MODE=false).');
    }
    if (!(file instanceof File)) {
      throw new Error('No se recibió un archivo válido.');
    }
    return adminApi.extraerComprobanteFinanciero(file);
  };

  const subirDocumentoS3 = async (file, { tipo, socioId } = {}) => {
    if (!IS_API_ENABLED || !(file instanceof File)) return null;
    try {
      const res = await documentsApi.upload(file, {
        tipo,
        socioId: socioId || authSession?.socioId || undefined,
      });
      notify(`✔ Archivo ${file.name} subido a almacenamiento privado S3`);
      return res?.document || null;
    } catch (err) {
      notify(err?.message || 'Error al subir archivo seguro', 'error');
      return null;
    }
  };

  const triggerPresignedDownload = (targetUrl) => {
    if (!targetUrl || typeof window === 'undefined') return false;
    const parseSafeHref = () => {
      try {
        const parsed = new URL(String(targetUrl), window.location.origin);
        if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
          return null;
        }
        return parsed.href;
      } catch {
        return null;
      }
    };
    const safeHref = parseSafeHref();
    if (!safeHref) return false;
    const popup = window.open(safeHref, '_blank', 'noopener,noreferrer');
    if (!popup && typeof document !== 'undefined') {
      const link = document.createElement('a');
      link.href = safeHref;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      document.body.appendChild(link);
      link.click();
      link.remove();
    }
    return true;
  };

  const abrirDocumentoS3 = async (documentId, { inline = false } = {}) => {
    if (!IS_API_ENABLED || !documentId) return null;
    try {
      const res = await documentsApi.getDownloadUrl(documentId, { inline });
      const targetUrl = res?.url || res?.downloadUrl;
      if (!targetUrl) {
        notify('El servidor no devolvió el enlace de descarga seguro', 'error');
        return null;
      }
      triggerPresignedDownload(targetUrl);
      notify(
        inline
          ? '✔ Abriendo documento desde almacenamiento seguro S3'
          : '✔ Descargando comprobante desde almacenamiento seguro S3',
      );
      return res;
    } catch (err) {
      notify(err?.message || 'No se pudo obtener enlace de descarga seguro', 'error');
      return null;
    }
  };

  const abrirContratoPdf = async (
    contratoId,
    { inline = true, version } = {},
  ) => {
    if (!contratoId) return null;
    if (!IS_API_ENABLED) {
      notify('Vista previa de contrato PDF disponible con backend activo');
      return null;
    }
    try {
      const res =
        authSession?.role === 'SOCIO'
          ? await socioApi.getContratoPdf(contratoId, { inline, version })
          : await adminApi.getContratoPdf(contratoId, { inline, version });
      const targetUrl = res?.url || res?.downloadUrl;
      if (!targetUrl) {
        notify('El servidor no devolvió el enlace del contrato PDF', 'error');
        return null;
      }
      triggerPresignedDownload(targetUrl);
      notify(
        inline
          ? '✔ Abriendo PDF del contrato desde S3 privado'
          : '✔ Descargando PDF del contrato desde S3 privado',
      );
      return res;
    } catch (err) {
      notify(err?.message || 'No se pudo obtener el PDF del contrato', 'error');
      return null;
    }
  };

  const abrirRemitoPdf = async (remito, { inline = true } = {}) => {
    if (!remito) return null;
    if (!IS_API_ENABLED) {
      notify('Remito PDF con QR S3 disponible con backend activo');
      return null;
    }
    try {
      const res =
        authSession?.role === 'SOCIO'
          ? await socioApi.getRemitoPdf(remito)
          : await adminApi.getRemitoPdf(remito, { inline });
      const targetUrl = res?.url || res?.downloadUrl;
      if (!targetUrl) {
        notify('El servidor no devolvió el enlace del remito PDF', 'error');
        return null;
      }
      triggerPresignedDownload(targetUrl);
      notify(
        inline
          ? `✔ Abriendo PDF del remito ${remito} desde S3 privado`
          : `✔ Descargando PDF del remito ${remito} desde S3 privado`,
      );
      return res;
    } catch (err) {
      notify(err?.message || 'No se pudo obtener el PDF del remito', 'error');
      return null;
    }
  };

  const habilitarCuentaWebSocio = async (socioId, { email, password }) => {
    if (!IS_API_ENABLED) {
      notify('Habilitación de cuenta web solo disponible con backend activo');
      return null;
    }
    try {
      const res = await adminApi.habilitarCuentaWeb(socioId, {
        email: (email || '').trim(),
        password: (password || '').trim(),
      });
      await hydrateForUser(authSession);
      notify(`✔ Cuenta web habilitada para legajo #${socioId}`);
      return res;
    } catch (err) {
      notify(err?.message || 'Error al habilitar cuenta web', 'error');
      return null;
    }
  };

  const loadSocioBitacora = useCallback(async (socioId) => {
    if (!IS_API_ENABLED || !socioId) return [];
    try {
      const res = await adminApi.listBitacora(socioId);
      const notas = Array.isArray(res?.notas) ? res.notas : [];
      setSocios((prev) =>
        prev.map((s) =>
          s.id === socioId
            ? {
                ...s,
                bitacora: notas.map((n) => ({
                  id: n.id,
                  fecha: new Date(n.createdAt).toLocaleDateString('es-AR'),
                  hora: new Date(n.createdAt).toLocaleTimeString('es-AR', {
                    hour: '2-digit',
                    minute: '2-digit',
                  }),
                  firmante: n.firmante,
                  categoria: n.categoria,
                  lote: n.loteRef || 'Seguimiento',
                  resumen: n.resumen,
                  detalle: n.detalle,
                })),
              }
            : s,
        ),
      );
      return notas;
    } catch {
      return [];
    }
  }, []);

  const descargarRemitoPdf = async (remito) => {
    if (!IS_API_ENABLED) {
      notify(`Descargando constancia PDF ${remito}...`);
      return null;
    }
    try {
      const res = await socioApi.getRemitoPdf(remito);
      const targetUrl = res?.url || res?.downloadUrl;
      if (!targetUrl) {
        notify('El servidor no devolvió el enlace de descarga del remito', 'error');
        return null;
      }
      triggerPresignedDownload(targetUrl);
      notify(`✔ Remito PDF ${remito} listo para descarga`);
      return res;
    } catch (err) {
      notify(err?.message || 'No se pudo obtener el remito PDF', 'error');
      return null;
    }
  };

  const loadPacienteHce = useCallback(async (socioId, patientUuid) => {
    if (!IS_API_ENABLED || !patientUuid) return null;
    try {
      const apiHce = await medicoApi.getHce(patientUuid);
      const mapped = mapHceFromApi(apiHce);
      setHcePorSocio((prev) => ({ ...prev, [socioId]: mapped }));
      return mapped;
    } catch {
      return null;
    }
  }, []);

  const validarQrOperativo = async (qrToken) => {
    if (!IS_API_ENABLED) {
      notify('QR validado en modo prototipo');
      return { ok: true };
    }
    try {
      const res = await adminApi.validarQrOperativo(qrToken);
      await hydrateForUser(authSession);
      notify(`✔ Entrega confirmada por QR (${res?.pedido?.remito || 'OK'})`);
      return res;
    } catch (err) {
      notify(err?.message || 'QR inválido o adulterado', 'error');
      throw err;
    }
  };

  const exportarMisDatosPrivacidad = async () => {
    if (!IS_API_ENABLED) {
      notify('Exportación Ley 25.326 simulada en modo demo');
      return null;
    }
    try {
      const data = await privacyApi.exportMyData();
      const blob = new Blob([JSON.stringify(data, null, 2)], {
        type: 'application/json',
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `gekko-datos-ley25326-${socioActivoId}.json`;
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      notify('✔ Copia de datos personales (Ley 25.326) descargada');
      return data;
    } catch (err) {
      notify(err?.message || 'Error al exportar datos personales', 'error');
      return null;
    }
  };

  return (
    <AdminContext.Provider
      value={{
        socios,
        medicosLista: medicosDirectory.map((m) => m.nombre),
        medicosDirectory,
        cie10Catalog: CIE10_CATALOG,
        turnosMedicos,
        eventosAdversos,
        hcePorSocio,
        socioActual,
        socioActivoId,
        setSocioActivoId,
        authSession,
        authLoading,
        refreshSessionFromApi,
        refreshLiveData,
        reporteMinSaludApi,
        descargarRemitoPdf,
        extraerComprobanteFinanciero,
        subirDocumentoS3,
        abrirDocumentoS3,
        abrirContratoPdf,
        abrirRemitoPdf,
        habilitarCuentaWebSocio,
        loadSocioBitacora,
        loadPacienteHce,
        validarQrOperativo,
        exportarMisDatosPrivacidad,
        loginSocio,
        loginAdmin,
        loginMedico,
        logout,
        registrarAccesoClinico,
        actualizarEstadoTurno,
        crearTurnoMedico,
        vincularOCargarPacienteMedico,
        guardarAnamnesisHce,
        agregarEvolucionHce,
        guardarPlanTerapeutico,
        registrarEventoAdverso,
        actualizarEstadoEventoAdverso,
        subirDocumentoClinico,
        exportarHcePaciente,
        exportarInformeSemestralMinSalud,
        agregarMedicoColaborador,
        solicitudesAlta,
        solicitudesCambioPlan,
        contratosDelegaciones,
        auditLogs,
        auditLogsTotal,
        auditReportTemplate,
        finanzasMovimientos,
        finanzasHistorico: INITIAL_FINANZAS_HISTORICO,
        finanzasAnualBase: INITIAL_FINANZAS_ANUAL,
        getSemaforoSocio,
        lotes,
        pedidos,
        carrito,
        membershipPlans,
        extraGramPrice,
        wellnessPack,
        getExtraGramPriceForSocio,
        simularCuentaNueva,
        setSimularCuentaNueva,
        actualizarPerfilSocio,
        actualizarPlanMembresia,
        actualizarConfigPrecios,
        toastMsg,
        toastDetail,
        toastType,
        activeDialogEl,
        setActiveDialogEl,
        notify,
        clearToast,
        aprobarSolicitud,
        actualizarEstadoSolicitud,
        agregarSocioManual,
        registrarDispensacionAsistida,
        toggleEstadoSocio,
        cambiarPlanSocio,
        solicitarCambioPlanSocio,
        resolverSolicitudCambioPlan,
        registrarPagoSocio,
        agregarNotaBitacora,
        generarDocumentoLegal,
        marcarDocumentoEnviado,
        subirFirmaDocumento,
        archivarDocumento,
        registrarRenovacionReprocann,
        enviarAlertaReprocann,
        asignarMedicoSocio,
        actualizarCamposOpcionalesSocio,
        actualizarTemplateAuditoria,
        exportarReporteAuditoria,
        exportarReporteConsolidadoReprocann,
        registrarMovimientoFinanciero,
        exportarResumenFinanzas,
        agregarLote,
        ajustarStockLote,
        toggleVisibilidadLote,
        actualizarEstadoPedido,
        agregarAlCarrito,
        quitarDelCarrito,
        vaciarCarrito,
        confirmarPedidoSocio,
        actualizarReprocannSocio,
        solicitarBajaPrivacidad,
        solicitarAltaPortal,
      }}
    >
      {children}
    </AdminContext.Provider>
  );
}

export default AdminProvider;
