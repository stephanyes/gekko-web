import cubanAffairHero from '../../assets/v7/v7_cuban_affair_studio.webp';
import kingJuiceHero from '../../assets/v7/v7_king_juice_studio.webp';
import frutilatoHero from '../../assets/v7/v7_frutilato_alpha.webp';
import aceiteGoteroHero from '../../assets/v7/v7_aceite_gotero_alpha.webp';

/**
 * Contrato desacoplado por categoría para el Catálogo 2.5D.
 * Listo para hidratar desde GET /api/public/lotes (gekko-back).
 */
export const CATALOG_V2_CATEGORIES = {
  flores: [
    {
      id: 'cuban-affair',
      indexLabel: '01',
      lote: 'LOTE #04',
      name: 'Cuban Affair',
      displayTitle: 'CUBAN AFFAIR',
      category: 'flores',
      unit: 'g',
      isBottle: false,
      format: 'Flor entera curada',
      orientation: 'Noche · Descanso corporal',
      description:
        'Perfil herbal, terroso y especiado de estructura densa con albinismo botánico en la corona superior. Elegida habitualmente para acompañar el descanso nocturno.',
      heroImage: cubanAffairHero,
      heroAlt: 'Flor Cuban Affair con albinismo botánico en estudio Dark Botanical',
      hasAlpha: false,
      glowPrimary: 'rgba(212, 163, 89, 0.21)',
      glowSecondary: 'rgba(26, 86, 62, 0.24)',
      metricsTitle: 'Perfil de cannabinoides',
      primaryMetrics: [
        { label: 'THC', valueLabel: '24.2%', pct: 84, tone: 'gold' },
        { label: 'CBD', valueLabel: '< 0.8%', pct: 12, tone: 'emerald' },
      ],
      specsMeta: null,
      terpenesTitle: 'Terpenos dominantes',
      terpenes: [
        { id: 't1', name: 'Mirceno', note: 'Terroso envolvente', level: 90 },
        { id: 't2', name: 'Humuleno', note: 'Amaderado seco', level: 78 },
        { id: 't3', name: 'Cariofileno', note: 'Especia suave', level: 72 },
      ],
      aromaProfile: ['Herbal profundo', 'Tierra húmeda', 'Especiado'],
      batchNote: 'Secado lento controlado · Frasco trazado lote por lote · Ley 27.350',
    },
    {
      id: 'king-juice',
      indexLabel: '02',
      lote: 'LOTE #07',
      name: 'King Juice',
      displayTitle: 'KING JUICE',
      category: 'flores',
      unit: 'g',
      isBottle: false,
      format: 'Flor entera curada',
      orientation: 'Mañana y día · Claridad activa',
      description:
        'Notas cítricas vivas y tropicales con fenotipo de tonos violáceos y pistilos ámbar. Pensada para acompañar la jornada con foco y claridad mental.',
      heroImage: kingJuiceHero,
      heroAlt: 'Flor King Juice con tonos violáceos y pistilos ámbar en estudio Dark Botanical',
      hasAlpha: false,
      glowPrimary: 'rgba(164, 114, 144, 0.20)',
      glowSecondary: 'rgba(26, 76, 56, 0.22)',
      metricsTitle: 'Perfil de cannabinoides',
      primaryMetrics: [
        { label: 'THC', valueLabel: '23.0%', pct: 79, tone: 'gold' },
        { label: 'CBD', valueLabel: '1.1%', pct: 18, tone: 'emerald' },
      ],
      specsMeta: null,
      terpenesTitle: 'Terpenos dominantes',
      terpenes: [
        { id: 't1', name: 'Terpinoleno', note: 'Cítrico brillante', level: 92 },
        { id: 't2', name: 'Pineno', note: 'Herbal fresco', level: 76 },
        { id: 't3', name: 'Limoneno', note: 'Cáscara dulce', level: 68 },
      ],
      aromaProfile: ['Cítrico vivo', 'Tropical', 'Pino fresco'],
      batchNote: 'Cultivo indoor bajo LED · Seguimiento macro de tricomas · Ley 27.350',
    },
    {
      id: 'frutilato',
      indexLabel: '03',
      lote: 'LOTE #05',
      name: 'Frutilato',
      displayTitle: 'FRUTILATO',
      category: 'flores',
      unit: 'g',
      isBottle: false,
      format: 'Flor entera curada',
      orientation: 'Día y tarde · Claridad suave',
      description:
        'Aroma a frutas maduras y cítrico suave con cálices escarchados. Muy elegida para acompañar la jornada con calma y claridad, sin pesadez.',
      heroImage: frutilatoHero,
      heroAlt: 'Flor Frutilato con fondo transparente cultivada en Gekko Club Social',
      hasAlpha: true,
      glowPrimary: 'rgba(144, 108, 152, 0.20)',
      glowSecondary: 'rgba(24, 84, 58, 0.24)',
      metricsTitle: 'Perfil de cannabinoides',
      primaryMetrics: [
        { label: 'THC', valueLabel: '21.4%', pct: 74, tone: 'gold' },
        { label: 'CBD', valueLabel: 'Equilibrado', pct: 24, tone: 'emerald' },
      ],
      specsMeta: null,
      terpenesTitle: 'Terpenos dominantes',
      terpenes: [
        { id: 't1', name: 'Limoneno', note: 'Frescura cítrica', level: 88 },
        { id: 't2', name: 'Cariofileno', note: 'Especiado cálido', level: 74 },
        { id: 't3', name: 'Mirceno', note: 'Frutal amable', level: 62 },
      ],
      aromaProfile: ['Frutal dulce', 'Cítrico suave', 'Fondo cremoso'],
      batchNote: 'Estructura media-compacta · Secado lento controlado · Ley 27.350',
    },
  ],
  aceites: [
    {
      id: 'aceite-cbd-full',
      indexLabel: '01',
      lote: 'LOTE #12',
      name: 'Aceite CBD Full-Spectrum',
      displayTitle: 'ACEITE CBD',
      category: 'aceites',
      unit: 'frasco',
      isBottle: true,
      format: 'Gotero ámbar 30 ml · Sublingual',
      orientation: 'Uso diario · Calma sin efecto psicoactivo',
      description:
        'Extracto rico en CBD de espectro completo en vehículo oleoso bio-orgánico. Pensado para dosificar gota a gota bajo pauta médica, sin combustión.',
      heroImage: aceiteGoteroHero,
      heroAlt: 'Frasco gotero ámbar 30 ml de Aceite CBD Full-Spectrum Gekko',
      hasAlpha: true,
      glowPrimary: 'rgba(212, 163, 89, 0.25)',
      glowSecondary: 'rgba(26, 76, 54, 0.22)',
      metricsTitle: 'Formulación sublingual',
      primaryMetrics: [
        { label: 'CBD Full-Spectrum', valueLabel: '30 mg/ml', pct: 86, tone: 'emerald' },
        { label: 'THC residual', valueLabel: '< 0.3%', pct: 8, tone: 'gold' },
      ],
      specsMeta: [
        { label: 'Volumen', value: '30 ml · Vidrio ámbar' },
        { label: 'Vehículo', value: 'MCT bio-orgánico' },
      ],
      terpenesTitle: 'Perfil botánico',
      terpenes: [
        { id: 't1', name: 'Linalool', note: 'Floral sereno', level: 82 },
        { id: 't2', name: 'Bisabolol', note: 'Suavidad herbal', level: 74 },
        { id: 't3', name: 'Mirceno', note: 'Base botánica', level: 64 },
      ],
      aromaProfile: ['Herbal limpio', 'Sin combustión', 'Pipeta calibrada'],
      batchNote: 'Tope legal: hasta 6 frascos de 30 ml por retiro · Analizado en laboratorio',
    },
    {
      id: 'aceite-balanceado',
      indexLabel: '02',
      lote: 'LOTE #14',
      name: 'Aceite Balanceado 1:1',
      displayTitle: 'BALANCEADO',
      category: 'aceites',
      unit: 'frasco',
      isBottle: true,
      format: 'Gotero ámbar 30 ml · Sublingual',
      orientation: 'Tarde y noche · Acompañamiento profundo',
      description:
        'Proporción equilibrada 1:1 de CBD y THC para acompañamiento terapéutico sostenido gota a gota bajo indicación médica individual.',
      heroImage: aceiteGoteroHero,
      heroAlt: 'Frasco gotero ámbar 30 ml de Aceite Balanceado 1:1 Gekko',
      hasAlpha: true,
      glowPrimary: 'rgba(212, 163, 89, 0.24)',
      glowSecondary: 'rgba(30, 82, 58, 0.22)',
      metricsTitle: 'Formulación sublingual',
      primaryMetrics: [
        { label: 'Ratio CBD', valueLabel: '15 mg/ml', pct: 55, tone: 'emerald' },
        { label: 'Ratio THC', valueLabel: '15 mg/ml', pct: 55, tone: 'gold' },
      ],
      specsMeta: [
        { label: 'Volumen', value: '30 ml · Vidrio ámbar' },
        { label: 'Extracción', value: 'Full-spectrum · MCT' },
      ],
      terpenesTitle: 'Perfil botánico',
      terpenes: [
        { id: 't1', name: 'Cariofileno', note: 'Cálido especiado', level: 84 },
        { id: 't2', name: 'Linalool', note: 'Descanso suave', level: 78 },
        { id: 't3', name: 'Limoneno', note: 'Nota fresca final', level: 58 },
      ],
      aromaProfile: ['Equilibrio 1:1', 'Botánico suave', 'Tarde y noche'],
      batchNote: 'Tope legal: hasta 6 frascos de 30 ml por retiro · Lote numerado',
    },
  ],
};

export const CATALOG_V2_STRAINS = CATALOG_V2_CATEGORIES.flores;
