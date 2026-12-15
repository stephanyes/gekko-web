// src/data/legalNotice.js
// Marco normativo centralizado para Gekko Club Social (CABA · Ley 27.350 / REPROCANN)

export const LEGAL_NOTICE_TITLE = 'Aviso Legal y Marco Regulatorio (CABA)';

export const LEGAL_NOTICE_SUMMARY =
  'Aportes solidarios sin fines de lucro · Ley 27.350, Dec. 883/2020 y REPROCANN (Res. 800/2021 y 1780/2025)';

export const LEGAL_NOTICE_PARAGRAPHS = [
  'Los valores expresados en este sitio corresponden exclusivamente al aporte institucional y al costo solidario de producción, análisis cromatográfico y sostenimiento operativo de la Asociación Civil, y no constituyen en ningún caso un precio de venta comercial.',
  'El acceso, la vinculación y la dispensación trazada de material vegetal o derivados se encuentran estrictamente supeditados al cumplimiento de la normativa vigente en materia de cannabis medicinal en la República Argentina, incluyendo la Ley Nacional N.º 27.350, su Decreto Reglamentario 883/2020 y el Programa REPROCANN (Res. MS 800/2021, Res. MS 1780/2025 y modificatorias).',
  'Toda entrega y utilización se realiza únicamente a través de los canales institucionales autorizados por la Asociación Civil en CABA y exclusivamente para asociados y pacientes debidamente inscriptos y con autorización REPROCANN vigente (respetando el límite legal de hasta 40 g por retiro).',
];

export const LEGAL_DECLARATION_CHECKBOX =
  'Declaro ser mayor de 18 años, conocer que los valores corresponden al aporte solidario de producción (Ley 27.350 / REPROCANN) y que la dispensación queda sujeta a verificación de credencial vigente.';

export const AGE_GATE_CONTENT = {
  storageKey: 'gekko-age-verified-v1',
  ttlDays: 30,
  title: 'Bienvenido/a',
  subtitle: 'Acceso institucional para mayores de 18 años',
  description:
    'Este sitio contiene información institucional sobre cannabis medicinal y acompañamiento terapéutico bajo Ley Nacional 27.350 y REPROCANN en CABA. El acceso está destinado a personas mayores de 18 años.',
  confirmLabel: 'Sí, soy mayor de 18 años',
  denyLabel: 'No, todavía no',
  footnote:
    'Gekko Club Social es una Asociación Civil sin fines de lucro. No promovemos el consumo recreativo ni realizamos venta al público.',
  deniedTitle: 'Acceso restringido a mayores de 18 años',
  deniedBody:
    'De acuerdo con la normativa argentina vigente (Art. 25 CCyC y Ley Nacional 27.350), la navegación en este portal informativo está habilitada únicamente para personas mayores de 18 años. En caso de pacientes menores de edad, la vinculación debe gestionarse a través de su representante o tutor/a legal inscripto en REPROCANN.',
  retryLabel: 'Volver a confirmar',
  exitLabel: 'Salir del sitio',
  exitUrl: 'https://www.argentina.gob.ar/salud/cannabis-medicinal',
};
