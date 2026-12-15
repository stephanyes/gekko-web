export const REPROCANN_25D_ROUTES = [
  {
    id: 'aprobado',
    code: 'RUTA A',
    shortLabel: 'Ya tengo REPROCANN',
    nodeTitle: 'Ya tengo REPROCANN',
    nodeSub: 'Credencial vigente',
    title: 'Vinculación directa a la Asociación',
    summary:
      'Si ya contás con credencial aprobada en Mi Argentina, coordinamos tu alta en el padrón y el acceso trazado en 24–48 hs hábiles.',
    eta: '24–48 hs hábiles',
    glowY: '28%',
    glowPrimary: 'rgba(212, 163, 89, 0.24)',
    glowSecondary: 'rgba(26, 86, 62, 0.24)',
    nodeY: 112,
    pathIn: 'M 214 112 C 296 112, 314 250, 392 250',
    steps: [
      {
        num: '01',
        title: 'Cargás tu solicitud inicial',
        desc: 'Dejás tus datos básicos de contacto indicando credencial vigente.',
      },
      {
        num: '02',
        title: 'Validamos padrón y código',
        desc: 'Verificamos vigencia en REPROCANN y repasamos el reglamento sin fines de lucro.',
      },
      {
        num: '03',
        title: 'Acceso acompañado lote por lote',
        desc: 'Quedás vinculado a Gekko y coordinás retiros o envíos en CABA.',
      },
    ],
    requirements: [
      'Credencial vigente en Mi Argentina',
      'Código de vinculación activo',
      'DNI para validar padrón',
    ],
  },
  {
    id: 'en_curso',
    code: 'RUTA B',
    shortLabel: 'Está en trámite',
    nodeTitle: 'Está en trámite',
    nodeSub: 'Evaluación o renovación',
    title: 'Pre-admisión y reserva de cupo',
    summary:
      'Revisamos el estado de tu gestión en Mi Argentina y dejamos lista tu ficha institucional para vincular apenas salga la aprobación.',
    eta: 'Reserva inmediata',
    glowY: '50%',
    glowPrimary: 'rgba(16, 185, 129, 0.20)',
    glowSecondary: 'rgba(212, 163, 89, 0.16)',
    nodeY: 250,
    pathIn: 'M 214 250 C 280 250, 324 250, 392 250',
    steps: [
      {
        num: '01',
        title: 'Revisamos tu estado actual',
        desc: 'Chequeamos que la carga en Mi Argentina esté completa sin observaciones.',
      },
      {
        num: '02',
        title: 'Pre-admisión en el padrón',
        desc: 'Dejamos preparada tu ficha y reservamos tu lugar en la Asociación.',
      },
      {
        num: '03',
        title: 'Activación al aprobar',
        desc: 'Apenas figura aprobada la credencial, formalizamos la vinculación en 24–48 hs.',
      },
    ],
    requirements: [
      'Número o estado de trámite en Mi Argentina',
      'Indicación médica cargada',
      'Contacto directo por WhatsApp',
    ],
  },
  {
    id: 'sin_tramite',
    code: 'RUTA C',
    shortLabel: 'Todavía no inicié',
    nodeTitle: 'Todavía no inicié',
    nodeSub: 'Orientación desde cero',
    title: 'Acompañamiento desde cero',
    summary:
      'Te explicamos el marco de la Ley 27.350, te orientamos hacia profesionales habilitados y te acompañamos en la carga en Mi Argentina.',
    eta: 'Paso a paso asistido',
    glowY: '72%',
    glowPrimary: 'rgba(212, 163, 89, 0.22)',
    glowSecondary: 'rgba(22, 74, 54, 0.26)',
    nodeY: 388,
    pathIn: 'M 214 388 C 296 388, 314 250, 392 250',
    steps: [
      {
        num: '01',
        title: 'Orientación inicial clara',
        desc: 'Despejamos dudas sobre requisitos, tiempos reales y el rol de la ONG.',
      },
      {
        num: '02',
        title: 'Evaluación con médico habilitado',
        desc: 'Realizás tu consulta clínica con un profesional inscripto en REPROCANN.',
      },
      {
        num: '03',
        title: 'Carga en Mi Argentina y alta',
        desc: 'Te guiamos pantalla por pantalla y activamos tu ingreso apenas aprueba.',
      },
    ],
    requirements: [
      'Residir en Argentina (+18 años)',
      'Cuenta nivel 3 en Mi Argentina',
      'Evaluación médica bajo Ley 27.350',
    ],
  },
];

export const REPROCANN_SHARED_OUT_PATH = 'M 432 250 C 488 250, 514 250, 566 250';
