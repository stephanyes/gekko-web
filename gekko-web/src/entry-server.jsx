import React from 'react';
import { renderToString } from 'react-dom/server';
import { StaticRouter } from 'react-router-dom';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import { SolicitudeProvider } from './context/SolicitudeContext';
import Home from './pages/Home';
import Geneticas from './pages/Geneticas';
import Cultivos from './pages/Cultivos';
import Asociarse from './pages/Asociarse';
import { SITE_NAME, getRouteMeta } from './utils/siteConfig';

const PUBLIC_COMPONENTS = {
  '/': Home,
  '/geneticas': Geneticas,
  '/cultivos': Cultivos,
  '/asociarse': Asociarse,
};

function escapeAttr(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

export function buildHeadTags(routePath, siteUrl, extraStylesheets = []) {
  const meta = getRouteMeta(routePath, siteUrl);
  const tags = [
    `<title>${escapeHtml(meta.title)}</title>`,
    `<meta name="description" content="${escapeAttr(meta.description)}" />`,
    `<meta name="robots" content="${escapeAttr(meta.robots)}" />`,
  ];

  if (meta.canonical) {
    tags.push(`<link rel="canonical" href="${escapeAttr(meta.canonical)}" />`);
  }

  if (meta.isPublic) {
    tags.push(
      `<meta property="og:site_name" content="${escapeAttr(SITE_NAME)}" />`,
      `<meta property="og:locale" content="es_AR" />`,
      `<meta property="og:type" content="${escapeAttr(meta.ogType)}" />`,
      `<meta property="og:title" content="${escapeAttr(meta.title)}" />`,
      `<meta property="og:description" content="${escapeAttr(meta.description)}" />`,
      `<meta property="og:url" content="${escapeAttr(meta.canonical)}" />`,
      `<meta name="twitter:card" content="summary_large_image" />`,
      `<meta name="twitter:title" content="${escapeAttr(meta.title)}" />`,
      `<meta name="twitter:description" content="${escapeAttr(meta.description)}" />`
    );
  }

  for (const href of extraStylesheets) {
    tags.push(`<link rel="stylesheet" crossorigin href="${escapeAttr(href)}" />`);
  }

  if (meta.jsonLd) {
    const safeJson = JSON.stringify(meta.jsonLd).replace(/</g, '\\u003c');
    tags.push(`<script type="application/ld+json" data-gekko-jsonld="true">${safeJson}</script>`);
  }

  return tags.join('\n    ');
}

export function renderPublicRoute(routePath, { basePath = '/', siteUrl, extraStylesheets = [] }) {
  const PageComponent = PUBLIC_COMPONENTS[routePath];
  if (!PageComponent) {
    throw new Error(`Unknown public prerender route: ${routePath}`);
  }

  const normalizedBase = basePath === '/' ? '' : basePath.replace(/\/+$/, '');
  const fullLocation = routePath === '/' ? `${normalizedBase}/` : `${normalizedBase}${routePath}`;

  const appHtml = renderToString(
    <React.StrictMode>
      <StaticRouter basename={basePath} location={fullLocation}>
        <SolicitudeProvider>
          <Navbar />
          <React.Suspense fallback={null}>
            <PageComponent />
          </React.Suspense>
          <Footer />
        </SolicitudeProvider>
      </StaticRouter>
    </React.StrictMode>
  );

  const headHtml = buildHeadTags(routePath, siteUrl, extraStylesheets);

  return { appHtml, headHtml };
}
