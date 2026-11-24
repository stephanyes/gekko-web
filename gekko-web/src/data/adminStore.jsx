import { useCallback, useRef, useState } from 'react';
import { AdminContext } from './adminContext';
import {
  EXTRA_GRAM_PRICE,
  MAX_TRANSPORT_GRAMS,
  WELLNESS_PACK,
  getPlanByName,
} from './plans';

const INITIAL_SOCIOS = [
  {
    id: 'GK-0142',
    nombre: 'Martín Ignacio Gómez',
    dni: '36.890.412',
    email: 'martin.gomez@email.com',
    telefono: '+54 9 11 5412-8890',
    barrio: 'Palermo, CABA',
    domicilio: 'Thames 1840, Piso 4° B',
    desde: 'Marzo 2025',
    estado: 'ACTIVO',
    reprocannCodigo: '#REP-2026-88412-AR',
    reprocannVence: '14 / Oct / 2026',
    reprocannDiasRestantes: 210,
    reprocannArchivo: 'Certificado_REPROCANN_36890412.pdf',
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
    email: 'camila.ruiz@email.com',
    telefono: '+54 9 11 6204-3190',
    barrio: 'Belgrano, CABA',
    domicilio: 'Av. Cabildo 2410, Piso 8° A',
    desde: 'Mayo 2025',
    estado: 'ACTIVO',
    reprocannCodigo: '#REP-2026-74109-AR',
    reprocannVence: '22 / Ene / 2027',
    reprocannDiasRestantes: 310,
    reprocannArchivo: 'Certificado_REPROCANN_38412091.pdf',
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
    email: 'sofia.pellegrini@email.com',
    telefono: '+54 9 11 4901-7712',
    barrio: 'Villa Crespo, CABA',
    domicilio: 'Av. Corrientes 4890, Piso 2° C',
    desde: 'Enero 2025',
    estado: 'ACTIVO',
    reprocannCodigo: '#REP-2025-51004-AR',
    reprocannVence: '27 / Nov / 2026',
    reprocannDiasRestantes: 9,
    reprocannArchivo: 'Certificado_REPROCANN_33745102.pdf',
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
    email: 'facu.gimenez@email.com',
    telefono: '+54 9 11 5521-4098',
    barrio: 'Caballito, CABA',
    domicilio: 'Av. Pedro Goyena 820, Piso 6° B',
    desde: 'Febrero 2025',
    estado: 'ACTIVO',
    reprocannCodigo: '#REP-2025-60118-AR',
    reprocannVence: '06 / Dic / 2026',
    reprocannDiasRestantes: 18,
    reprocannArchivo: 'Certificado_REPROCANN_35120884.pdf',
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
];

const INITIAL_SOLICITUDES = [
  {
    id: 'SOL-304',
    nombre: 'Lucía Fernández',
    dni: '40.118.920',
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
  },
  {
    id: 'SOL-305',
    nombre: 'Tomás Agustín Agüero',
    dni: '39.440.112',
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
  },
];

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

export function AdminProvider({ children }) {
  const [socios, setSocios] = useState(INITIAL_SOCIOS);
  const [solicitudesAlta, setSolicitudesAlta] = useState(INITIAL_SOLICITUDES);
  const [solicitudesCambioPlan, setSolicitudesCambioPlan] = useState([]);
  const [lotes, setLotes] = useState(INITIAL_LOTES);
  const [pedidos, setPedidos] = useState(INITIAL_PEDIDOS);
  const [authSession, setAuthSession] = useState(readStoredAuth);
  const [socioActivoId, setSocioActivoId] = useState(() => {
    const stored = readStoredAuth();
    return stored?.role === 'SOCIO' && stored?.socioId ? stored.socioId : 'GK-0142';
  });
  const [carrito, setCarrito] = useState([
    { codigo: '#CL-2606', genetica: 'Cuban Linx', gramos: 5, tipo: 'Flores Secas', unidad: 'g' },
  ]);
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

  const socioActual = socios.find((s) => s.id === socioActivoId) || socios[0];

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

  const loginSocio = (identificador) => {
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

  const loginAdmin = (email = 'admin@gekkoclub.org') => {
    const cleanEmail = (email || '').trim() || 'admin@gekkoclub.org';
    persistAuth({
      role: 'ADMIN',
      nombre: 'Dirección & Sede Palermo',
      email: cleanEmail,
    });
    notify('Acceso administrativo habilitado');
  };

  const logout = () => {
    persistAuth(null);
    notify('Sesión cerrada');
  };

  // Aprobar solicitud pendiente -> crea nuevo socio
  const aprobarSolicitud = (solId, planNombre = 'Plan Equilibrio (30 g)') => {
    const sol = solicitudesAlta.find((s) => s.id === solId);
    if (!sol) return;
    const planObj = getPlanByName(planNombre);
    const newId = `GK-${143 + socios.length}`;
    const newSocio = {
      id: newId,
      nombre: sol.nombre,
      dni: sol.dni,
      email: sol.email,
      telefono: `+54 9 ${sol.telefono}`,
      barrio: sol.barrio,
      domicilio: sol.domicilio,
      desde: 'Noviembre 2026',
      estado: 'ACTIVO',
      reprocannCodigo: sol.reprocann,
      reprocannVence: sol.reprocannVence,
      reprocannDiasRestantes: 360,
      reprocannArchivo: `Certificado_REPROCANN_${sol.dni.replace(/\./g, '')}.pdf`,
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

  const agregarSocioManual = (payload) => {
    const newId = `GK-${145 + socios.length}`;
    const planObj = getPlanByName(payload.planNombre);
    setSocios((prev) => [
      {
        id: newId,
        nombre: payload.nombre,
        dni: payload.dni,
        email: payload.email || 'sin-email@gekkoclub.org',
        telefono: payload.telefono || '+54 9 11 0000-0000',
        barrio: payload.barrio || 'Palermo, CABA',
        domicilio: payload.domicilio || 'Declarado en REPROCANN',
        desde: 'Noviembre 2026',
        estado: 'ACTIVO',
        reprocannCodigo: payload.reprocannCodigo || '#REP-2026-NUEVO',
        reprocannVence: '18 / Nov / 2027',
        reprocannDiasRestantes: 365,
        reprocannArchivo: `Certificado_${payload.dni}.pdf`,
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
    notify(`✔ Alta manual cargada: ${payload.nombre} (#${newId})`);
  };

  const toggleEstadoSocio = (socioId) => {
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

  const registrarPagoSocio = (socioId) => {
    setSocios((prev) =>
      prev.map((s) =>
        s.id === socioId
          ? { ...s, cuotaEstado: 'ABONADO', cuotaComprobante: `#REC-${Math.floor(8900 + Math.random() * 900)} (Hoy)` }
          : s
      )
    );
    notify('✔ Pago de cuota social registrado en el legajo');
  };

  const agregarNotaBitacora = (socioId, nota) => {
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

  const agregarLote = (nuevoLote) => {
    setLotes((prev) => [nuevoLote, ...prev]);
    notify(`✔ Lote ${nuevoLote.codigo} (${nuevoLote.genetica}) ingresado al stock del club`);
  };

  const toggleVisibilidadLote = (codigo) => {
    const target = lotes.find((l) => l.codigo === codigo);
    if (!target) return;
    const estabaVisible = target.visiblePortal;
    setLotes((prev) =>
      prev.map((l) => (l.codigo === codigo ? { ...l, visiblePortal: !l.visiblePortal } : l))
    );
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

  const actualizarEstadoPedido = (remito, nuevoEstado) => {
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

  const confirmarPedidoSocio = ({ modalidad, franja, indicaciones }) => {
    if (!socioActual || carrito.length === 0) return null;
    const totalGramos = carrito
      .filter((i) => i.unidad === 'g')
      .reduce((acc, i) => acc + i.gramos, 0);
    const totalGoteros = carrito
      .filter((i) => i.unidad !== 'g')
      .reduce((acc, i) => acc + i.gramos, 0);

    if (totalGramos > MAX_TRANSPORT_GRAMS) {
      notify(
        `Cada traslado o retiro no puede superar ${MAX_TRANSPORT_GRAMS} g (REPROCANN). Reducí tu pedido actual.`
      );
      return null;
    }

    const saldoPlanAntes = Math.max(0, socioActual.planTopeGramos - socioActual.cupoUsadoGramos);
    const gramosExcedente = Math.max(0, totalGramos - saldoPlanAntes);
    const goterosRestantes = Math.max(0, socioActual.goterosIncluidos - socioActual.goterosRetirados);
    const goterosExcedente = Math.max(0, totalGoteros - goterosRestantes);
    const totalAdicional =
      gramosExcedente * EXTRA_GRAM_PRICE + goterosExcedente * WELLNESS_PACK.precio;

    const newRemito = `#PED-${1106 + pedidos.length}`;
    const newPrecinto = `PRC-${88140 + pedidos.length}`;
    const summaryText = carrito.map((i) => `${i.gramos} ${i.unidad} ${i.genetica}`).join(' + ');
    const primerLote = carrito[0]?.codigo || '#CL-2606';

    const nuevoPedido = {
      remito: newRemito,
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
              fecha: '18 Nov 2026',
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
    setSocios((prev) =>
      prev.map((s) =>
        s.id === socioId
          ? {
              ...s,
              reprocannCodigo: codigo || s.reprocannCodigo,
              reprocannArchivo: archivo || s.reprocannArchivo,
              reprocannVence: '18 / Nov / 2027',
              reprocannDiasRestantes: 365,
            }
          : s
      )
    );
    notify('Certificado REPROCANN actualizado para validación de auditoría');
  };

  const solicitarAltaPortal = (payload) => {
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

  const solicitarCambioPlanSocio = (socioId, planSolicitadoNombre, motivo = '') => {
    const socio = socios.find((s) => s.id === socioId);
    if (!socio) return false;
    if (socio.planNombre === planSolicitadoNombre) return false;

    const yaTienePendiente = solicitudesCambioPlan.some((r) => r.socioId === socioId);
    if (yaTienePendiente) {
      notify('Ya tenés una solicitud de cambio de plan en revisión por Administración.');
      return false;
    }

    const planNuevo = getPlanByName(planSolicitadoNombre);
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

  const resolverSolicitudCambioPlan = (solicitudId, aprobar) => {
    const sol = solicitudesCambioPlan.find((r) => r.id === solicitudId);
    if (!sol) return;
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

  return (
    <AdminContext.Provider
      value={{
        socios,
        socioActual,
        socioActivoId,
        setSocioActivoId,
        authSession,
        loginSocio,
        loginAdmin,
        logout,
        solicitudesAlta,
        solicitudesCambioPlan,
        lotes,
        pedidos,
        carrito,
        toastMsg,
        toastDetail,
        toastType,
        activeDialogEl,
        setActiveDialogEl,
        notify,
        clearToast,
        aprobarSolicitud,
        agregarSocioManual,
        toggleEstadoSocio,
        cambiarPlanSocio,
        solicitarCambioPlanSocio,
        resolverSolicitudCambioPlan,
        registrarPagoSocio,
        agregarNotaBitacora,
        agregarLote,
        toggleVisibilidadLote,
        actualizarEstadoPedido,
        agregarAlCarrito,
        quitarDelCarrito,
        vaciarCarrito,
        confirmarPedidoSocio,
        actualizarReprocannSocio,
        solicitarAltaPortal,
      }}
    >
      {children}
    </AdminContext.Provider>
  );
}
