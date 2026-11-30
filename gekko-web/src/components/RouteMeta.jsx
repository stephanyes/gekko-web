import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { SITE_NAME, getRouteMeta } from '../utils/siteConfig';

function upsertMeta(attrName, attrValue, content) {
  let tag = document.head.querySelector(`meta[${attrName}="${attrValue}"]`);
  if (!content) {
    if (tag) tag.remove();
    return;
  }
  if (!tag) {
    tag = document.createElement('meta');
    tag.setAttribute(attrName, attrValue);
    document.head.appendChild(tag);
  }
  tag.setAttribute('content', content);
}

function upsertCanonical(href) {
  let link = document.head.querySelector('link[rel="canonical"]');
  if (!href) {
    if (link) link.remove();
    return;
  }
  if (!link) {
    link = document.createElement('link');
    link.setAttribute('rel', 'canonical');
    document.head.appendChild(link);
  }
  link.setAttribute('href', href);
}

function upsertJsonLd(data) {
  const existing = document.head.querySelector('script[data-gekko-jsonld="true"]');
  if (!data) {
    if (existing) existing.remove();
    return;
  }
  const script = existing || document.createElement('script');
  script.type = 'application/ld+json';
  script.setAttribute('data-gekko-jsonld', 'true');
  script.textContent = JSON.stringify(data);
  if (!existing) {
    document.head.appendChild(script);
  }
}

export default function RouteMeta() {
  const { pathname } = useLocation();

  useEffect(() => {
    const meta = getRouteMeta(pathname);

    document.title = meta.title;
    upsertMeta('name', 'description', meta.description);
    upsertMeta('name', 'robots', meta.robots);
    upsertCanonical(meta.canonical);

    upsertMeta('property', 'og:site_name', meta.isPublic ? SITE_NAME : null);
    upsertMeta('property', 'og:locale', meta.isPublic ? 'es_AR' : null);
    upsertMeta('property', 'og:type', meta.isPublic ? meta.ogType : null);
    upsertMeta('property', 'og:title', meta.isPublic ? meta.title : null);
    upsertMeta('property', 'og:description', meta.isPublic ? meta.description : null);
    upsertMeta('property', 'og:url', meta.isPublic ? meta.canonical : null);
    upsertMeta('name', 'twitter:card', meta.isPublic ? 'summary_large_image' : null);
    upsertMeta('name', 'twitter:title', meta.isPublic ? meta.title : null);
    upsertMeta('name', 'twitter:description', meta.isPublic ? meta.description : null);

    upsertJsonLd(meta.jsonLd);
  }, [pathname]);

  return null;
}
