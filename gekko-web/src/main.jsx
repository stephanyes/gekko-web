import React from 'react';
import { createRoot, hydrateRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App';
import './styles/global.css';

function normalizeRoutePath(pathname, baseUrl) {
  const base = (baseUrl || '/').replace(/\/+$/, '');
  let rel = pathname;
  if (base && base !== '/' && rel.startsWith(base)) {
    rel = rel.slice(base.length);
  }
  const clean = rel.replace(/\/+$/, '');
  return clean === '' ? '/' : clean.startsWith('/') ? clean : `/${clean}`;
}

const rootEl = document.getElementById('root');
const app = (
  <React.StrictMode>
    <BrowserRouter basename={import.meta.env.BASE_URL}>
      <App />
    </BrowserRouter>
  </React.StrictMode>
);

const currentRoute = normalizeRoutePath(window.location.pathname, import.meta.env.BASE_URL);
const prerenderedRoute = rootEl.getAttribute('data-prerendered-route');

if (prerenderedRoute && prerenderedRoute === currentRoute && rootEl.hasChildNodes()) {
  hydrateRoot(rootEl, app);
} else {
  rootEl.innerHTML = '';
  createRoot(rootEl).render(app);
}
