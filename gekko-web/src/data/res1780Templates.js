// src/data/res1780Templates.js
// Biblioteca de modelos oficiales y checklist regulatorio — Resolución Ministerial 1780/2025 (REPROCANN / MINSAL)

function templateHref(filename) {
  const base =
    typeof import.meta !== 'undefined' && import.meta.env?.BASE_URL
      ? import.meta.env.BASE_URL
      : '/';
  const cleanBase = base.endsWith('/') ? base : `${base}/`;
  return `${cleanBase}templates/res-1780/${filename}`;
}

export const RES_1780_TEMPLATES = {
  ddjjOngInscripta: {
    id: 'ddjj-ong-inscripta',
    nombre: 'DDJJ Paciente — ONG inscripta',
    archivo: 'ddjj-paciente-ong-inscripta-res1780.pdf',
    href: templateHref('ddjj-paciente-ong-inscripta-res1780.pdf'),
    rol: 'ADMIN',
    nota: 'Para Asociaciones Civiles ya inscriptas ante REPROCANN.',
  },
  ddjjOngEnTramite: {
    id: 'ddjj-ong-en-tramite',
    nombre: 'DDJJ Paciente — ONG en trámite',
    archivo: 'ddjj-paciente-ong-en-tramite-res1780.pdf',
    href: templateHref('ddjj-paciente-ong-en-tramite-res1780.pdf'),
    rol: 'ADMIN',
    nota: 'Para Asociaciones Civiles con inscripción en curso ante REPROCANN.',
  },
  consentimientoBilateral: {
    id: 'consentimiento-bilateral',
    nombre: 'Consentimiento Informado Bilateral (Anexo III)',
    archivo: 'consentimiento-bilateral-anexo-iii-res1780.pdf',
    href: templateHref('consentimiento-bilateral-anexo-iii-res1780.pdf'),
    rol: 'MEDICO',
    nota: 'Obligatorio en ambos casos (Ley 26.529). El ejemplar firmado con datos clínicos se resguarda en HCE.',
  },
  designacionDirectorMedico: {
    id: 'designacion-director-medico',
    nombre: 'DDJJ Designación Director/a Médico/a',
    archivo: 'designacion-director-medico-res1780.pdf',
    href: templateHref('designacion-director-medico-res1780.pdf'),
    rol: 'MEDICO',
    nota: 'Requiere inscripción REFEPS, firma digital MINSAL y certificado de formación en cannabis medicinal.',
  },
  designacionResponsableCultivo: {
    id: 'designacion-responsable-cultivo',
    nombre: 'DDJJ Designación Responsable Técnico de Cultivo',
    archivo: 'designacion-responsable-cultivo-res1780.pdf',
    href: templateHref('designacion-responsable-cultivo-res1780.pdf'),
    rol: 'CULTIVO',
    nota: 'Acompañar con título/certificado técnico y Plan de Cultivo.',
  },
};

export const RES_1780_CHECKLIST = [
  {
    punto: '01',
    id: 'estatuto-ong',
    titulo: 'Copia del estatuto de la Asociación Civil',
    responsable: 'Administración ONG',
    badgeCls: 'admin-pill-blue',
    alcance: 'Inscripción y auditoría',
    descripcion:
      'Estatuto social vigente inscripto que acredite el carácter de Asociación Civil sin fines de lucro con objeto vinculado a la salud.',
    templates: [],
  },
  {
    punto: '02',
    id: 'nomina-pacientes',
    titulo: 'Nómina de pacientes vinculados (mínimo 10)',
    responsable: 'Admin ONG + Médico',
    badgeCls: 'admin-pill-green',
    alcance: 'Obligatorio (DDJJ + Anexo III)',
    descripcion:
      'Debe incluir nombre, DNI, domicilio y conformidad expresa de cada paciente mediante la DDJJ Res. 1780/2025 (según ONG inscripta o en trámite) más el Consentimiento Informado Bilateral (Anexo III).',
    templates: [
      RES_1780_TEMPLATES.ddjjOngInscripta,
      RES_1780_TEMPLATES.ddjjOngEnTramite,
      RES_1780_TEMPLATES.consentimientoBilateral,
    ],
  },
  {
    punto: '03',
    id: 'antecedentes-penales',
    titulo: 'Certificados vigentes de antecedentes penales',
    responsable: 'Comisión Directiva',
    badgeCls: 'admin-pill-blue',
    alcance: 'Órgano directivo y fiscalización',
    descripcion:
      'Certificados actualizados de todos los miembros del órgano de administración y fiscalización: Presidente, Secretario, Tesorero, Vocales (titular/suplente) y Revisores de Cuentas (titular/suplente).',
    templates: [],
  },
  {
    punto: '04',
    id: 'cromatografia-inase',
    titulo: 'Informe cromatográfico y DDJJ de genéticas INASE',
    responsable: 'Resp. Cultivo / Admin',
    badgeCls: 'admin-pill-warn',
    alcance: 'ONGs inscriptas con pacientes (plazo 6 meses)',
    descripcion:
      'No se exige para solicitar la inscripción inicial, pero sí para ONGs ya inscriptas con pacientes vinculados: análisis cromatográfico por lote + DDJJ con total de plantas, pacientes vinculados y genéticas registradas ante INASE correlacionadas con el análisis.',
    templates: [],
  },
  {
    punto: '05',
    id: 'director-medico',
    titulo: 'Designación de Director/a Médico/a e Informe Semestral',
    responsable: 'Dirección Médica',
    badgeCls: 'admin-pill-green',
    alcance: 'Seguimiento clínico semestral',
    descripcion:
      'DDJJ de designación y aceptación firmada por profesional inscripto en REFEPS con firma digital MINSAL. Asume el informe semestral de nómina, dosis, concentraciones THC/CBD, ratio, dilución, beneficios y evolución clínica.',
    templates: [RES_1780_TEMPLATES.designacionDirectorMedico],
  },
  {
    punto: '06',
    id: 'responsable-cultivo',
    titulo: 'Designación de Responsable Técnico y Plan de Cultivo',
    responsable: 'Resp. Técnico de Cultivo',
    badgeCls: 'admin-pill-gold',
    alcance: 'Procedimiento y registro',
    descripcion:
      'DDJJ de designación/aceptación + diploma o certificado técnico + Plan de Cultivo declarando procedimiento de producción, movimientos, guarda dentro del predio y registro de producción.',
    templates: [RES_1780_TEMPLATES.designacionResponsableCultivo],
  },
  {
    punto: '07',
    id: 'geolocalizacion-predio',
    titulo: 'Geolocalización del predio de cultivo',
    responsable: 'Administración ONG',
    badgeCls: 'admin-pill-blue',
    alcance: 'Dirección + Google Earth',
    descripcion:
      'Declaración de dirección exacta del predio de cultivo, coordenadas geográficas y captura de pantalla del lugar marcado en Google Earth (mismo procedimiento de georreferenciación que ARICCAME).',
    templates: [],
  },
  {
    punto: '08',
    id: 'notificacion-municipal',
    titulo: 'Notificación a la Comuna o Municipalidad',
    responsable: 'Administración ONG',
    badgeCls: 'admin-pill-blue',
    alcance: 'Jurisdicción local',
    descripcion:
      'Constancia de notificación formal presentada ante la comuna (CABA) o municipalidad donde se llevará adelante la actividad de cultivo.',
    templates: [],
  },
];

export const MEDICO_RES_1780_TEMPLATES = [
  RES_1780_TEMPLATES.designacionDirectorMedico,
  RES_1780_TEMPLATES.consentimientoBilateral,
  RES_1780_TEMPLATES.ddjjOngInscripta,
  RES_1780_TEMPLATES.ddjjOngEnTramite,
];
