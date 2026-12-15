import { GEKKO_FAQS } from '../data/faqs';

const DEFAULT_SITE_URL = 'https://stephanyes.github.io/gekko-web';

export function normalizeSiteUrl(rawUrl = DEFAULT_SITE_URL) {
  return String(rawUrl || DEFAULT_SITE_URL).replace(/\/+$/, '');
}

export const SITE_URL = normalizeSiteUrl(
  typeof import.meta !== 'undefined' && import.meta.env?.VITE_SITE_URL
    ? import.meta.env.VITE_SITE_URL
    : DEFAULT_SITE_URL
);

export const IS_DEMO_MODE =
  typeof import.meta !== 'undefined' && import.meta.env?.VITE_DEMO_MODE === 'false'
    ? false
    : true;

export const IS_API_ENABLED = !IS_DEMO_MODE;

export const API_BASE_URL = String(
  (typeof import.meta !== 'undefined' && import.meta.env?.VITE_API_BASE_URL) || '/api'
).replace(/\/+$/, '');

export const SITE_NAME = 'Gekko Club Social';
export const INSTAGRAM_HANDLE = '@gekkosocialclub';
export const INSTAGRAM_URL = 'https://instagram.com/gekkosocialclub';

function getViteEnv(key, fallback) {
  if (typeof import.meta !== 'undefined' && import.meta.env && import.meta.env[key]) {
    return String(import.meta.env[key]).trim();
  }
  return fallback;
}

export const WHATSAPP_NUMBER = getViteEnv('VITE_WHATSAPP_NUMBER', '5491199999999').replace(/\D/g, '');
export const WHATSAPP_DEFAULT_TEXT =
  'Hola Gekko, quiero recibir información para asociarme';
export const WHATSAPP_URL = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
  WHATSAPP_DEFAULT_TEXT
)}`;

export const INSTITUTIONAL_BANK_DATA = {
  bankName: getViteEnv('VITE_BANK_NAME', 'Entidad bancaria institucional (a confirmar)'),
  alias: getViteEnv('VITE_BANK_ALIAS', 'GEKKO.CLUB.ASOC'),
  cbu: getViteEnv('VITE_BANK_CBU', '0000000000000000000000'),
  holder: getViteEnv('VITE_BANK_HOLDER', 'Gekko Club Social Asociación Civil'),
  cuit: getViteEnv('VITE_BANK_CUIT', '30-00000000-0'),
};

export const LOGISTICS_CONTRIBUTION_ARS = Number(
  getViteEnv('VITE_LOGISTICS_CONTRIBUTION', '4500')
) || 4500;

const REPROCANN_LABELS = {
  vigente: 'Vigente',
  en_tramite: 'En trámite',
  asesoramiento: 'Necesito asesoramiento',
};

const MODALITY_LABELS = {
  retiro: 'Retiro en Sede Institucional (CABA)',
  envio: 'Envío coordinado en CABA',
};

export function buildWhatsAppSolicitudeUrl({
  items = [],
  modality = 'retiro',
  reprocannStatus = 'vigente',
  notes = '',
} = {}) {
  if (!Array.isArray(items) || items.length === 0) {
    return WHATSAPP_URL;
  }

  const lines = items.map((item) => {
    const qtyLabel =
      item.unit === 'frasco'
        ? `${item.quantity} ${item.quantity === 1 ? 'frasco' : 'frascos'}`
        : `${item.quantity} g`;
    const lotePart = item.lote ? ` (${item.lote})` : '';
    return `• ${item.name}${lotePart} — ${qtyLabel}`;
  });

  const modalityLabel = MODALITY_LABELS[modality] || MODALITY_LABELS.retiro;
  const reproLabel = REPROCANN_LABELS[reprocannStatus] || REPROCANN_LABELS.vigente;

  const blocks = [
    'Hola Gekko, quiero consultar disponibilidad y coordinar la siguiente solicitud (marco REPROCANN / Ley 27.350):',
    '',
    ...lines,
    '',
    `Modalidad preferida: ${modalityLabel}`,
    `Estado REPROCANN: ${reproLabel}`,
  ];

  if (notes && String(notes).trim()) {
    blocks.push(`Observaciones: ${String(notes).trim()}`);
  }

  blocks.push('', '¿Me confirman disponibilidad y los pasos para coordinar?');

  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(blocks.join('\n'))}`;
}

export function buildCanonicalUrl(pathname, siteUrl = SITE_URL) {
  const base = normalizeSiteUrl(siteUrl);
  const cleanPath = !pathname || pathname === '/' ? '/' : `/${pathname.replace(/^\/+|\/+$/g, '')}`;
  return cleanPath === '/' ? `${base}/` : `${base}${cleanPath}`;
}

export function buildHomeJsonLd(siteUrl = SITE_URL) {
  const canonicalHome = buildCanonicalUrl('/', siteUrl);
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'NGO',
        '@id': `${canonicalHome}#organization`,
        name: 'Gekko Club Social — Asociación Civil',
        alternateName: 'Gekko Cultivo Medicinal Asociación Civil',
        url: canonicalHome,
        description:
          'Asociación Civil sin fines de lucro en CABA, Argentina, dedicada al cultivo colaborativo de cannabis medicinal con trazabilidad analítica por lote bajo la Ley Nacional 27.350 y el programa REPROCANN.',
        areaServed: {
          '@type': 'City',
          name: 'Ciudad Autónoma de Buenos Aires',
          containedInPlace: {
            '@type': 'Country',
            name: 'Argentina',
          },
        },
        sameAs: [INSTAGRAM_URL],
        knowsAbout: [
          'Ley Nacional 27.350',
          'REPROCANN',
          'Fitoterapia estandarizada',
          'Cromatografía de cannabinoides y terpenos',
        ],
      },
      {
        '@type': 'FAQPage',
        '@id': `${canonicalHome}#faq`,
        mainEntity: GEKKO_FAQS.map((item) => ({
          '@type': 'Question',
          name: item.question,
          acceptedAnswer: {
            '@type': 'Answer',
            text: item.content,
          },
        })),
      },
    ],
  };
}

export const PUBLIC_ROUTE_META = {
  '/': {
    title: 'Gekko Club Social • Asociación Civil REPROCANN en CABA',
    description:
      'Asociación Civil de cultivo colaborativo y fitoterapia estandarizada en CABA bajo Ley Nacional 27.350 y REPROCANN. Trazabilidad analítica por lote y acompañamiento médico exclusivo para socios.',
    robots: 'index, follow',
    ogType: 'website',
    getJsonLd: buildHomeJsonLd,
  },
  '/geneticas': {
    title: 'Genéticas Selectas y Cromatografía por Lote • Gekko Club Social',
    description:
      'Conocé nuestras variedades botánicas y extractos sublinguales con perfiles certificados de cannabinoides y terpenos para socios vinculados bajo REPROCANN en CABA.',
    robots: 'index, follow',
    ogType: 'website',
  },
  '/cultivos': {
    title: 'Salas de Cultivo Controlado y Estándares Técnicos • Gekko Club Social',
    description:
      'Salas de vegetación y floración con ambiente controlado, iluminación LED de espectro completo, nutrición bio-orgánica y curado monitoreado bajo Ley 27.350.',
    robots: 'index, follow',
    ogType: 'website',
  },
  '/asociarse': {
    title: 'Admisión de Socios y Vinculación REPROCANN • Gekko Club Social',
    description:
      'Requisitos de ingreso, orientación médica, entrevista de admisión y solicitud de vinculación a nuestra Asociación Civil de cannabis medicinal en CABA.',
    robots: 'index, follow',
    ogType: 'website',
  },
  '/v4': {
    title: 'Gekko Club Social • Archivo Botánico Vivo & REPROCANN',
    description:
      'Asociación Civil sin fines de lucro bajo Ley 27.350 y REPROCANN. Catálogo trazado, salas reales con LED Omnigrow y Growtech y acompañamiento médico.',
    robots: 'index, follow',
    ogType: 'website',
  },
  '/v4/asociarse': {
    title: 'Pase de Admisión · Gekko Club Social',
    description:
      'Solicitá tu entrevista de admisión y vinculación REPROCANN en Gekko Club Social.',
    robots: 'index, follow',
    ogType: 'website',
  },
  '/v5': {
    title: 'Gekko Club Social · Asociación Civil REPROCANN en Buenos Aires',
    description:
      'Asociación Civil sin fines de lucro bajo Ley 27.350 y REPROCANN en Buenos Aires. Catálogo sensorial trazado, salas reales con LED Omnigrow y Growtech y acompañamiento médico.',
    robots: 'index, follow',
    ogType: 'website',
  },
  '/v5/asociarse': {
    title: 'Solicitar Admisión · Gekko Club Social',
    description:
      'Iniciá tu solicitud de admisión y vinculación REPROCANN con Gekko Club Social en Buenos Aires.',
    robots: 'index, follow',
    ogType: 'website',
  },
  '/v6': {
    title: 'Gekko Club Social · Vitrina Botánica & REPROCANN en Buenos Aires',
    description:
      'Asociación Civil sin fines de lucro bajo Ley 27.350 y REPROCANN en Buenos Aires. Explorador interactivo de flores y aceites trazados, cultivo con LED Omnigrow y Growtech y acompañamiento médico.',
    robots: 'index, follow',
    ogType: 'website',
  },
  '/v6/asociarse': {
    title: 'Admisión Paso a Paso · Gekko Club Social',
    description:
      'Completá tu solicitud de admisión paso a paso y coordiná tu vinculación REPROCANN con Gekko Club Social.',
    robots: 'index, follow',
    ogType: 'website',
  },
  '/v7': {
    title: 'Gekko Club Social · Asociación Civil REPROCANN en CABA',
    description:
      'Asociación Civil sin fines de lucro bajo Ley 27.350 y REPROCANN. Catálogo trazado de flores y aceites, cultivo propio por etapas y acompañamiento médico.',
    robots: 'index, follow',
    ogType: 'website',
  },
  '/v7/asociarse': {
    title: 'Admisión Paso a Paso · Gekko Club Social',
    description:
      'Completá tu solicitud de admisión paso a paso y coordiná tu vinculación REPROCANN con Gekko Club Social.',
    robots: 'index, follow',
    ogType: 'website',
  },
};

export function getRouteMeta(pathname, siteUrl = SITE_URL) {
  const cleanPath = !pathname || pathname === '/' ? '/' : `/${pathname.replace(/^\/+|\/+$/g, '')}`;
  const publicMeta = PUBLIC_ROUTE_META[cleanPath];

  if (publicMeta) {
    return {
      title: publicMeta.title,
      description: publicMeta.description,
      robots: publicMeta.robots,
      canonical: buildCanonicalUrl(cleanPath, siteUrl),
      ogType: publicMeta.ogType || 'website',
      jsonLd: publicMeta.getJsonLd ? publicMeta.getJsonLd(siteUrl) : null,
      isPublic: true,
    };
  }

  if (cleanPath.startsWith('/admin')) {
    return {
      title: 'Backoffice Interno • Gekko Club Social',
      description: 'Panel administrativo interno de acceso restringido.',
      robots: 'noindex, nofollow',
      canonical: null,
      ogType: 'website',
      jsonLd: null,
      isPublic: false,
    };
  }

  if (cleanPath.startsWith('/medico')) {
    return {
      title: 'Portal Médico • Gekko Club Social',
      description: 'Historia Clínica Electrónica y seguimiento REPROCANN de acceso profesional restringido.',
      robots: 'noindex, nofollow',
      canonical: null,
      ogType: 'website',
      jsonLd: null,
      isPublic: false,
    };
  }

  if (cleanPath.startsWith('/portal')) {
    return {
      title: 'Portal de Socios • Gekko Club Social',
      description: 'Área privada de acceso exclusivo para socios activos registrados en REPROCANN.',
      robots: 'noindex, nofollow',
      canonical: null,
      ogType: 'website',
      jsonLd: null,
      isPublic: false,
    };
  }

  if (cleanPath === '/verificar') {
    return {
      title: 'Verificación QR Ley 27.350 • Gekko Club Social',
      description: 'Validación criptográfica pública de remitos, credenciales y lotes sin exposición de datos sensibles.',
      robots: 'noindex, nofollow',
      canonical: null,
      ogType: 'website',
      jsonLd: null,
      isPublic: false,
    };
  }

  if (cleanPath === '/acceso-restringido' || cleanPath === '/403') {
    return {
      title: 'Acceso Restringido • Gekko Club Social',
      description: 'Sección de acceso restringido.',
      robots: 'noindex, nofollow',
      canonical: null,
      ogType: 'website',
      jsonLd: null,
      isPublic: false,
    };
  }

  return {
    title: 'Página no encontrada (404) • Gekko Club Social',
    description: 'La página solicitada no existe o fue movida.',
    robots: 'noindex, nofollow',
    canonical: null,
    ogType: 'website',
    jsonLd: null,
    isPublic: false,
  };
}
