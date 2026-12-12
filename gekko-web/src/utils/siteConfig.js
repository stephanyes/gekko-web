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
export const WHATSAPP_URL =
  'https://wa.me/5491199999999?text=Hola%20Gekko%2C%20quiero%20recibir%20informaci%C3%B3n%20para%20asociarme';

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
