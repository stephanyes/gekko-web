import sala2Video from '../../assets/sala_2_video.mp4';
import sala2General from '../../assets/sala_2_sala.webp';
import salaVegetacion from '../../assets/sala_vegetacion_panoramica.webp';
import salaFloracionGeneral from '../../assets/sala_floracion_general.webp';
import salaRiegoPulsos from '../../assets/sala_riego_pulsos.webp';
import sala2BarrasLed from '../../assets/sala2_barras_led.webp';
import sala2MacroTricomas from '../../assets/sala2_macro_tricomas.webp';

export const CULTIVO_25D_STAGES = [
  {
    id: 'vegetacion',
    num: '01',
    shortLabel: 'Vegetación',
    eyebrow: 'ETAPA 01 / 04 · CULTIVO INDOOR PROPIO',
    equipBadge: 'Clima & Fotoperíodo 18/6',
    title: 'Propagación y vegetación uniforme',
    description:
      'Selección de madres estabilizadas y crecimiento vegetativo bajo clima controlado para asegurar estructura pareja antes de inducir floración.',
    glowPrimary: 'rgba(136, 214, 190, 0.20)',
    glowSecondary: 'rgba(24, 78, 60, 0.24)',
    media: {
      type: 'image',
      src: salaVegetacion,
      alt: 'Sala de vegetación con estructura pareja y control climático en Gekko Club Social',
      caption: 'Crecimiento parejo y selección de madres bajo clima controlado.',
    },
    gallery: [
      {
        src: salaVegetacion,
        alt: 'Sala de vegetación panorámica',
        tag: 'Etapa 01 · Vegetación',
        title: 'Vegetación uniforme',
        caption: 'Fotoperíodo 18/6 con control ambiental continuo.',
        chips: ['Fotoperíodo 18/6', 'Clima controlado', 'Selección de madres'],
      },
      {
        src: sala2General,
        alt: 'Vista general de sala indoor Gekko',
        tag: 'Etapa 01 · Infraestructura',
        title: 'Sala indoor limpia',
        caption: 'Higiene, ventilación y filtrado en ambiente cerrado.',
        chips: ['Sala cerrada', 'Ventilación activa', 'Bioseguridad'],
      },
    ],
    telemetry: [
      { label: 'Fotoperíodo', value: '18/6 h · Espectro frío' },
      { label: 'Sala indoor', value: 'VPD y humedad estables' },
    ],
    metrics: [
      { name: 'Estabilidad climática', note: 'Temp. y HR controladas', level: 94 },
      { name: 'Homogeneidad de canopia', note: 'Selección genética', level: 90 },
      { name: 'Control sanitario', note: 'Prevención orgánica', level: 96 },
    ],
    checklist: [
      'Identificación individual desde esqueje y madre de origen.',
      'Registro diario de temperatura, humedad y fotoperíodo en bitácora.',
      'Ingreso exclusivo a floración de ejemplares con vigor verificado.',
    ],
  },
  {
    id: 'floracion',
    num: '02',
    shortLabel: 'Floración LED',
    eyebrow: 'ETAPA 02 / 04 · CULTIVO INDOOR PROPIO',
    equipBadge: 'Omnigrow / Growtech LED',
    title: 'Floración bajo LED de espectro completo',
    description:
      'Canopia pareja bajo luminarias LED profesionales que optimizan densidad floral, expresión terpénica y estabilidad térmica durante todo el ciclo.',
    glowPrimary: 'rgba(212, 163, 89, 0.24)',
    glowSecondary: 'rgba(26, 78, 56, 0.24)',
    media: {
      type: 'video',
      src: sala2Video,
      poster: sala2General,
      alt: 'Video real de sala indoor en floración bajo iluminación LED en Gekko Club Social',
      caption: 'Registro real en video de sala indoor bajo iluminación LED Omnigrow y Growtech.',
    },
    gallery: [
      {
        src: salaFloracionGeneral,
        alt: 'Floración pareja bajo LED',
        tag: 'Etapa 02 · Floración LED',
        title: 'Floración bajo LED',
        caption: 'Canopia homogénea con espectro completo controlado.',
        chips: ['LED Omnigrow & Growtech', 'Espectro completo', 'Canopia pareja'],
      },
      {
        src: sala2BarrasLed,
        alt: 'Barras LED Omnigrow y Growtech',
        tag: 'Etapa 02 · Luminarias',
        title: 'Barras LED profesionales',
        caption: 'Distribución uniforme de PPFD en toda la superficie.',
        chips: ['850 µmol/m²/s', 'Baja carga térmica', 'Espectro estable'],
      },
    ],
    telemetry: [
      { label: 'LED Omnigrow', value: '850 µmol/m²/s · 12/12 h' },
      { label: 'Lote trazado', value: 'Sala Indoor · CABA' },
    ],
    metrics: [
      { name: 'Uniformidad lumínica', note: 'PPFD medido en canopia', level: 95 },
      { name: 'Expresión terpénica', note: 'Control térmico LED', level: 92 },
      { name: 'Circulación de aire', note: 'Renovación continua', level: 89 },
    ],
    checklist: [
      'Asignación de código de lote único al pasar a fotoperíodo 12/12.',
      'Medición semanal de intensidad lumínica y sanidad floral.',
      'Registro fotográfico de avance en la ficha interna de cultivo.',
    ],
  },
  {
    id: 'nutricion',
    num: '03',
    shortLabel: 'Nutrición & Pulsos',
    eyebrow: 'ETAPA 03 / 04 · CULTIVO INDOOR PROPIO',
    equipBadge: 'Riego por Pulsos · EC/pH',
    title: 'Nutrición automatizada por pulsos',
    description:
      'Formulación propia de sales minerales administrada por pulsos precisos, manteniendo conductividad eléctrica (EC) y pH dentro de rango clínico.',
    glowPrimary: 'rgba(52, 180, 138, 0.21)',
    glowSecondary: 'rgba(22, 72, 54, 0.24)',
    media: {
      type: 'image',
      src: salaRiegoPulsos,
      alt: 'Sistema de riego automatizado por pulsos con líneas individuales en Gekko',
      caption: 'Líneas de goteo automatizado con control de EC y pH en cada pulso.',
    },
    gallery: [
      {
        src: salaRiegoPulsos,
        alt: 'Riego automatizado por pulsos',
        tag: 'Etapa 03 · Nutrición',
        title: 'Riego por pulsos',
        caption: 'Dosificación exacta de sales minerales en sustrato.',
        chips: ['Sales propias', 'EC y pH medidos', 'Automatización'],
      },
      {
        src: sala2General,
        alt: 'Infraestructura general de riego y sala',
        tag: 'Etapa 03 · Control',
        title: 'Monitoreo continuo',
        caption: 'Trazabilidad de riegos y drenaje por banco de cultivo.',
        chips: ['Drenaje medido', 'Sin residuos', 'Lavado controlado'],
      },
    ],
    telemetry: [
      { label: 'Riego por pulsos', value: 'EC y pH controlados' },
      { label: 'Nutrición', value: 'Sales minerales propias' },
    ],
    metrics: [
      { name: 'Precisión de pulsos', note: 'Dosificación automatizada', level: 96 },
      { name: 'Estabilidad EC / pH', note: 'Lectura diaria en tanque', level: 93 },
      { name: 'Limpieza radicular', note: 'Lavado previo a cosecha', level: 91 },
    ],
    checklist: [
      'Bitácora de fórmula mineral, EC y pH en cada tanda de riego.',
      'Protocolo estricto de lavado final para flor limpia sin residuos.',
      'Control de drenaje para evitar acumulaciones en sustrato.',
    ],
  },
  {
    id: 'tricomas',
    num: '04',
    shortLabel: 'Tricomas & Trazabilidad',
    eyebrow: 'ETAPA 04 / 04 · CULTIVO INDOOR PROPIO',
    equipBadge: 'Macro & Ley 27.350',
    title: 'Punto macro de tricomas y lote trazado',
    description:
      'Definimos la cosecha con inspección macro de tricomas, secado lento en ambiente estable y análisis de lote antes de habilitar disponibilidad a socios.',
    glowPrimary: 'rgba(212, 163, 89, 0.28)',
    glowSecondary: 'rgba(34, 74, 52, 0.22)',
    media: {
      type: 'image',
      src: sala2MacroTricomas,
      alt: 'Fotografía macro de tricomas maduros en floración de Gekko Club Social',
      caption: 'Inspección macro de tricomas para definir el punto exacto de cosecha.',
    },
    gallery: [
      {
        src: sala2MacroTricomas,
        alt: 'Macro de tricomas en punto de cosecha',
        tag: 'Etapa 04 · Cosecha',
        title: 'Punto macro de tricomas',
        caption: '80% tricomas lechosos y 20% ámbar antes de corte.',
        chips: ['Inspección macro', 'Secado lento', 'Curado trazado'],
      },
      {
        src: salaFloracionGeneral,
        alt: 'Lote listo para cosecha y curado',
        tag: 'Etapa 04 · Trazabilidad',
        title: 'Lote identificado',
        caption: 'Frasco numerado para asociados con REPROCANN vigente.',
        chips: ['Lote numerado', 'Control cromatográfico', 'Ley 27.350'],
      },
    ],
    telemetry: [
      { label: 'Tricomas', value: '80% lechosos · 20% ámbar' },
      { label: 'Lote trazado', value: 'Curado lento · Frasco QR' },
    ],
    metrics: [
      { name: 'Madurez de tricomas', note: 'Inspección macro óptica', level: 95 },
      { name: 'Curado controlado', note: 'Humedad y temp. estables', level: 92 },
      { name: 'Trazabilidad legal', note: 'Bitácora Ley 27.350', level: 100 },
    ],
    checklist: [
      'Cosecha documentada con fecha, peso húmedo/seco y número de lote.',
      'Control cromatográfico de cannabinoides antes de la entrega.',
      'Disponibilidad exclusiva para socios vinculados bajo REPROCANN.',
    ],
  },
];
