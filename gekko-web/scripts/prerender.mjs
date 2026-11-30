import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const distDir = path.join(rootDir, 'dist');
const ssrDir = path.join(rootDir, '.ssr-dist');

function normalizeBase(raw) {
  if (!raw || raw === '/') return '/';
  const trimmed = raw.replace(/^\/+|\/+$/g, '');
  return `/${trimmed}/`;
}

function normalizeSiteUrl(raw) {
  return String(raw || 'https://stephanyes.github.io/gekko-web').replace(/\/+$/, '');
}

const basePath = normalizeBase(process.env.VITE_BASE_PATH || '/gekko-web/');
const siteUrl = normalizeSiteUrl(process.env.VITE_SITE_URL || 'https://stephanyes.github.io/gekko-web');
const segmentCount = basePath === '/' ? 0 : basePath.replace(/^\/+|\/+$/g, '').split('/').length;

const PUBLIC_ROUTES = [
  { path: '/', entry: null, outFile: 'index.html' },
  { path: '/geneticas', entry: 'src/pages/Geneticas.jsx', outFile: 'geneticas/index.html' },
  { path: '/cultivos', entry: 'src/pages/Cultivos.jsx', outFile: 'cultivos/index.html' },
  { path: '/asociarse', entry: 'src/pages/Asociarse.jsx', outFile: 'asociarse/index.html' },
];

function buildRobotsTxt() {
  return [
    'User-agent: *',
    'Allow: /',
    'Disallow: /admin/',
    'Disallow: /portal/',
    'Disallow: /acceso-restringido',
    'Disallow: /403',
    'Disallow: /404',
    '',
    `Sitemap: ${siteUrl}/sitemap.xml`,
    '',
  ].join('\n');
}

function buildSitemapXml() {
  const today = new Date().toISOString().slice(0, 10);
  const urls = PUBLIC_ROUTES.map(({ path: p }) => {
    const loc = p === '/' ? `${siteUrl}/` : `${siteUrl}${p}`;
    const priority = p === '/' ? '1.0' : '0.8';
    return [
      '  <url>',
      `    <loc>${loc}</loc>`,
      `    <lastmod>${today}</lastmod>`,
      `    <priority>${priority}</priority>`,
      '  </url>',
    ].join('\n');
  }).join('\n');

  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    urls,
    '</urlset>',
    '',
  ].join('\n');
}

function buildLlmsTxt() {
  return [
    '# Gekko Club Social — Asociación Civil',
    '',
    '> Asociación Civil sin fines de lucro en CABA, Argentina, dedicada al cultivo colaborativo y acceso seguro y trazable al cannabis medicinal bajo la Ley Nacional N.° 27.350, el Decreto 883/2020 y el programa REPROCANN. No comercializamos al público general; el acceso es exclusivo para socios registrados y aprobados.',
    '',
    '## Páginas públicas principales',
    `- [Inicio](${siteUrl}/): Propósito institucional, vitrina botánica, pilares de cultivo sustentable, preguntas frecuentes sobre REPROCANN y canales de contacto.`,
    `- [Genéticas](${siteUrl}/geneticas): Perfiles de cannabinoides, terpenos y trazabilidad cromatográfica por lote de las variedades cultivadas para socios.`,
    `- [Cultivos](${siteUrl}/cultivos): Estándares técnicos de salas de vegetación y floración controlada, iluminación LED, nutrición bio-orgánica y curado.`,
    `- [Asociarse](${siteUrl}/asociarse): Requisitos de admisión, documentación REPROCANN, acompañamiento médico y solicitud de ingreso.`,
    '',
    '## Áreas privadas (no indexables)',
    '- Portal de Socios (`/portal/`) y Backoffice Administrativo (`/admin/`) son de acceso restringido exclusivo para miembros vinculados y equipo técnico.',
    '',
  ].join('\n');
}

function build404Html() {
  return `<!DOCTYPE html>
<html lang="es-AR">
  <head>
    <meta charset="utf-8" />
    <meta name="robots" content="noindex, nofollow" />
    <title>Página no encontrada (404) • Gekko Club Social</title>
    <script type="text/javascript">
      var segmentCount = ${segmentCount};
      var l = window.location;
      l.replace(
        l.protocol + '//' + l.hostname + (l.port ? ':' + l.port : '') +
        l.pathname.split('/').slice(0, 1 + segmentCount).join('/') + '/?/' +
        l.pathname.split('/').slice(1 + segmentCount).join('/').replace(/&/g, '~and~') +
        (l.search ? '&' + l.search.slice(1).replace(/&/g, '~and~') : '') +
        l.hash
      );
    </script>
  </head>
  <body>
  </body>
</html>
`;
}

async function main() {
  const templateHtml = await fs.readFile(path.join(distDir, 'index.html'), 'utf-8');
  const manifestPath = path.join(distDir, '.vite', 'manifest.json');
  const manifest = JSON.parse(await fs.readFile(manifestPath, 'utf-8'));

  const ssrEntryUrl = pathToFileURL(path.join(ssrDir, 'entry-server.js')).href;
  const { renderPublicRoute } = await import(ssrEntryUrl);

  const headBlockRegex = /<!--GEKKO_HEAD-->[\s\S]*?<!--\/GEKKO_HEAD-->/;
  const appSlotRegex = /<div id="root"><!--GEKKO_APP--><\/div>/;

  if (!headBlockRegex.test(templateHtml)) {
    throw new Error('Missing <!--GEKKO_HEAD-->...<!--/GEKKO_HEAD--> placeholder in dist/index.html');
  }
  if (!appSlotRegex.test(templateHtml)) {
    throw new Error('Missing <div id="root"><!--GEKKO_APP--></div> placeholder in dist/index.html');
  }

  for (const route of PUBLIC_ROUTES) {
    const extraStylesheets = [];
    if (route.entry && manifest[route.entry]?.css) {
      for (const cssRel of manifest[route.entry].css) {
        const href = `${basePath}${cssRel.replace(/^\/+/, '')}`;
        if (!templateHtml.includes(href)) {
          extraStylesheets.push(href);
        }
      }
    }

    const { appHtml, headHtml } = renderPublicRoute(route.path, {
      basePath,
      siteUrl,
      extraStylesheets,
    });

    const finalHtml = templateHtml
      .replace(headBlockRegex, headHtml)
      .replace(
        appSlotRegex,
        `<div id="root" data-prerendered-route="${route.path}">${appHtml}</div>`
      );

    const outPath = path.join(distDir, route.outFile);
    await fs.mkdir(path.dirname(outPath), { recursive: true });
    await fs.writeFile(outPath, finalHtml, 'utf-8');
    console.log(`[prerender] ${route.path} -> dist/${route.outFile} (${finalHtml.length} bytes)`);
  }

  await fs.writeFile(path.join(distDir, 'robots.txt'), buildRobotsTxt(), 'utf-8');
  await fs.writeFile(path.join(distDir, 'sitemap.xml'), buildSitemapXml(), 'utf-8');
  await fs.writeFile(path.join(distDir, 'llms.txt'), buildLlmsTxt(), 'utf-8');
  await fs.writeFile(path.join(distDir, '404.html'), build404Html(), 'utf-8');

  // Clean up temporary SSR build and Vite manifest from dist
  await fs.rm(ssrDir, { recursive: true, force: true });
  await fs.rm(path.join(distDir, '.vite'), { recursive: true, force: true });

  console.log(`[prerender] Wrote robots.txt, sitemap.xml, llms.txt, and 404.html for ${siteUrl} (base: ${basePath})`);
}

main().catch((err) => {
  console.error('[prerender] Failed:', err);
  process.exit(1);
});
