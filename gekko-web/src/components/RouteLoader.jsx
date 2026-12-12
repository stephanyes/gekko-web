import { useLocation } from 'react-router-dom';

function isAdminSurfacePath(pathname) {
  return pathname.startsWith('/admin') || pathname.startsWith('/medico');
}

function isAuthScreenPath(pathname) {
  return (
    pathname === '/admin/login' ||
    pathname === '/medico/login' ||
    pathname === '/portal/login'
  );
}

export default function RouteLoader({
  label = 'Cargando sección...',
  fullViewport = false,
}) {
  const { pathname } = useLocation();
  const isAdmin = isAdminSurfacePath(pathname);
  const isAuth = isAuthScreenPath(pathname);
  const isMedico = pathname.startsWith('/medico');

  if (isAdmin && !isAuth) {
    return (
      <div
        className={`gekko-admin-loader ${fullViewport ? 'is-full-viewport' : ''}`}
        data-surface="admin"
        role="status"
        aria-live="polite"
        aria-busy="true"
      >
        {fullViewport && (
          <>
            <header className="gekko-admin-loader-mobile-header" aria-hidden="true">
              <div className="gekko-loader-brand">
                <span className="gekko-loader-dot" />
                <span className="gekko-skel gekko-skel-brand" />
              </div>
              <span className="gekko-skel gekko-skel-pill" />
            </header>
            <aside className="gekko-admin-loader-sidebar" aria-hidden="true">
              <div className="gekko-loader-brand">
                <span className="gekko-loader-dot" />
                <span className="gekko-skel gekko-skel-brand" />
              </div>
              <div className="gekko-skel gekko-skel-badge" />
              <div className="gekko-loader-nav">
                <span className="gekko-skel gekko-skel-nav is-active" />
                <span className="gekko-skel gekko-skel-nav" />
                <span className="gekko-skel gekko-skel-nav" />
                <span className="gekko-skel gekko-skel-nav" />
                <span className="gekko-skel gekko-skel-nav" />
              </div>
            </aside>
          </>
        )}

        <main className="gekko-admin-loader-main">
          <div className="gekko-admin-loader-inner">
            <section className="gekko-loader-banner">
              <div className="gekko-loader-banner-copy">
                <span className="gekko-skel gekko-skel-eyebrow" />
                <span className="gekko-skel gekko-skel-title" />
                <span className="gekko-skel gekko-skel-sub" />
              </div>
              <div className="gekko-loader-status-pill">
                <span className="gekko-loader-spinner" aria-hidden="true" />
                <span>{label}</span>
              </div>
            </section>

            <section className="gekko-loader-kpis" aria-hidden="true">
              {[0, 1, 2, 3].map((idx) => (
                <div key={idx} className="gekko-loader-kpi-card">
                  <div className="gekko-loader-kpi-top">
                    <span className="gekko-skel gekko-skel-kpi-lbl" />
                    <span className="gekko-skel gekko-skel-pill" />
                  </div>
                  <span className="gekko-skel gekko-skel-kpi-val" />
                  <span className="gekko-skel gekko-skel-kpi-sub" />
                </div>
              ))}
            </section>

            <section className="gekko-loader-table-card" aria-hidden="true">
              <div className="gekko-loader-table-head">
                <span className="gekko-skel gekko-skel-card-title" />
                <div className="gekko-loader-tabs">
                  <span className="gekko-skel gekko-skel-tab" />
                  <span className="gekko-skel gekko-skel-tab" />
                  <span className="gekko-skel gekko-skel-tab" />
                </div>
              </div>
              <div className="gekko-loader-rows">
                {[0, 1, 2, 3].map((row) => (
                  <div key={row} className="gekko-loader-row">
                    <div className="gekko-loader-row-col">
                      <span className="gekko-skel gekko-skel-row-main" />
                      <span className="gekko-skel gekko-skel-row-sub" />
                    </div>
                    <span className="gekko-skel gekko-skel-pill" />
                    <span className="gekko-skel gekko-skel-btn" />
                  </div>
                ))}
              </div>
            </section>

            <span className="sr-only">
              {isMedico ? 'Cargando Portal Médico Gekko' : 'Cargando Panel de Gestión Gekko'}
            </span>
          </div>
        </main>
      </div>
    );
  }

  return (
    <main
      className={`gekko-public-loader ${isAdmin ? 'is-admin-surface' : ''}`}
      data-surface={isAdmin ? 'admin' : undefined}
      role="status"
      aria-live="polite"
      aria-busy="true"
    >
      <div className="gekko-public-loader-card">
        <span className="gekko-loader-spinner" aria-hidden="true" />
        <span className="gekko-public-loader-text">{label}</span>
      </div>
    </main>
  );
}
