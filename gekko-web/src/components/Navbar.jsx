import { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import ThemeToggle from './ThemeToggle';
import { AdminGlossaryDialog } from './AdminGlossary';
import SidebarIcon from './SidebarIcon';
import { useAdminOptional } from '../data/adminContext';

function BrandWordmarkSvg() {
  return (
    <svg
      className="brand-logo-desktop"
      viewBox="55 30 740 245"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <path
        className="logo-droplet"
        d="M103.6,72.3c9.1-10.5,19.2-20.4,30.3-29.8,26.7,22.6,48.7,49.1,66.1,79.5,10.1,17.6,19.1,37.7,19.7,57.9.6,19.6-7.6,39.8-20.7,54.4-16.1,18-39.4,29.7-63.9,29.8-14.3,0-22-6.6-17.1-21.5,3.5-10.7,9.3-23.6,16.9-31.5,8.2-8.5,23.1-16.8,35.4-14.6,2.5,1.6,4.1,2.5,4.8,2.8,7.8,2.9,16.6-1.7,16.2-10.7-.4-10.4-13.3-15.4-20.6-7.5-.8.8-1.6,1.7-2.4,2.7-.6.7-1.3,1.2-2.2,1.6-3.2,1.3-6.8,1.8-10.8,1.5-4.7-.4-8.2-3.9-6.3-8.7.9-2.3,2.3-4.7,4.1-7.2,2.7-3.7,6.1-7.8,10.1-12.4,1.2-1.3,2.4-2.3,3.8-3,3.2-.7,5.7-.9,7.9-2.2,12.9-8.2.5-27.4-12-19.6-3.9,2.5-5.8,6.1-5.5,10.9.3,4.5-1.5,6.7-4.5,10.6-2.4,3.1-11.1,14.4-15.8,14.4-7.6,0-6-16-5.6-21,.3-3.2,1.3-6,3.2-8.2,1.5-1.8,2.5-3.3,2.9-4.3,3.2-8.1-3.6-16.7-12.3-15.6-7.5.9-12.3,9.3-8.5,16.1.3.6,1.4,2.1,4,5.3.6,1.6.6,3.3.6,5.9,0,5.5-.7,20.2-5.4,23.5-5.5,3.8-15.5-4.6-15.6-10.4,0-1.2-.1-2.7-.3-4.3-1.8-5.6-5.4-8.7-10.7-9.3-13.9-1.6-17.5,19.8-3.4,22.4,4.4.8,7.1,1.5,10,4.5,1.9,1.9,3.7,4.2,5.3,6.8,9.5,15.3,1.5,31.5-12.8,40-11.4,6.7-23.7,4.7-31.2-5.9-7.5-10.5-10.7-25.5-10-37.5.5-8.1,2.4-16.5,5.7-25.3,11.2-29.4,29.6-55.9,50.6-80.1Z"
      />
      <g className="logo-wordmark">
        <path d="M616.3,219.2h-26.1c-.2,0-.3-.1-.3-.3h0v-127.3c0-.2.1-.3.3-.3h26c.2,0,.3.1.3.3h0v76.1c0,.2.1.3.3.3.1,0,.2,0,.3-.1l26.9-36.5c0,0,.2-.1.3-.1h30.8c.2,0,.3.1.3.3,0,0,0,.2,0,.2l-31.3,40c0,.1,0,.3,0,.4l33.1,46.6c.1.1,0,.3,0,.4,0,0-.1,0-.2,0h-32.1c-.1,0-.2,0-.3-.1l-27.4-40.9c0-.1-.3-.2-.4,0,0,0-.2.2-.1.3v40.6c0,.2-.1.3-.3.3Z" />
        <path d="M520.4,219.2h-26.8c-.2,0-.3-.1-.3-.3v-127.2c0-.2.1-.3.3-.3h26.8c.2,0,.3.1.3.3v75.4c0,.2.1.3.3.3,0,0,.2,0,.2-.1l28.1-35.9c0,0,.1-.1.2-.1h30.1c.2,0,.3.1.3.3,0,0,0,.1,0,.2l-31.5,40.2c0,.1,0,.3,0,.4l33,46.5c0,.1,0,.3,0,.4,0,0-.1,0-.2,0h-32c-.1,0-.2,0-.3-.1l-27.7-41.3c0-.1-.3-.2-.4,0,0,0-.1.2-.1.3v40.9c0,.2-.1.3-.3.3Z" />
        <path d="M317.2,172.2v-24.2c20.9-.1,41.9,0,63.2,0,2.1,16.7-.6,33.7-9.3,47.3-15,23.4-43,30.6-69.5,23.4-25.3-6.8-42-27.2-46.1-53.2-2.9-18.4,3.3-38.9,15.9-52.4,26.2-27.9,75.4-27.8,100.7,1.7-6.2,7.1-12.7,13.3-19.5,18.7-4.8-5-8.8-9.1-14.7-11.9-14.6-6.8-31.6-4.8-43.4,6.2-6.3,5.9-10,13.9-10.9,23.9-1.5,16.4,5,31.6,19.5,39.6,6.4,3.5,14.1,4.8,23.1,3.8,13-1.5,23.4-9.9,25.6-22.9h-34.6Z" />
        <path d="M479.5,183.9c3.4-16.6-.7-33.4-12.9-44.5-12.7-11.6-31.1-13-46.8-7.4-22.2,7.9-33.3,31-28.6,53.7,5.1,24.5,27.5,37,51.3,35.5,13-.9,24.1-5.8,33.4-14.8l-15.5-15.5c-7,5-13.2,8.9-22.4,8.5-10.4-.5-17.5-5.6-21.1-15.4,20.7,0,41.5,0,62.6,0ZM418.2,165h0c0-8,8-14.5,18-14.5h.2c10,0,18.1,6.3,18.1,14.3h0c0,.1,0,.2-.1.2,0,0,0,0,0,0l-36,.2c0,0-.1,0-.1-.1Z" />
        <path d="M723.8,128.4h0c-26.5.6-47.5,22-46.8,47.7s22.6,46,49.1,45.3h0c26.5-.6,47.5-22,46.8-47.7s-22.6-46-49.1-45.3ZM725.9,196.3c-11.4.5-21-8.7-21.6-20.5-.5-11.9,8.3-21.9,19.6-22.4,11.4-.5,21,8.7,21.6,20.5.5,11.9-8.3,21.9-19.6,22.4Z" />
      </g>
    </svg>
  );
}

export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [glossaryOpen, setGlossaryOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(() => {
    try {
      return typeof window !== 'undefined' &&
        localStorage.getItem('gekko-admin-sidebar-collapsed') === 'true';
    } catch {
      return false;
    }
  });
  const location = useLocation();
  const navigate = useNavigate();
  const admin = useAdminOptional();
  const socioActual = admin?.socioActual ?? null;
  const carrito = admin?.carrito ?? [];
  const authSession = admin?.authSession ?? null;
  const authLoading = Boolean(admin?.authLoading);
  const logout = admin?.logout ?? (() => {});

  const isPendingDashboardAuth =
    authLoading &&
    ((location.pathname.startsWith('/admin') && location.pathname !== '/admin/login') ||
      (location.pathname.startsWith('/medico') && location.pathname !== '/medico/login'));

  const toggleMobileMenu = () => setMobileOpen((prev) => !prev);
  const closeMobileMenu = () => {
    if (typeof document !== 'undefined' && document.activeElement instanceof HTMLElement) {
      const drawer = document.getElementById('mobileMenuDrawer');
      if (drawer && drawer.contains(document.activeElement)) {
        document.activeElement.blur();
      }
    }
    setMobileOpen(false);
  };

  useEffect(() => {
    if (!mobileOpen) return;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') setMobileOpen(false);
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [mobileOpen]);

  const isActive = (path) => location.pathname === path;
  const isAdminRoute =
    location.pathname.startsWith('/admin') &&
    location.pathname !== '/admin/login' &&
    authSession?.role === 'ADMIN';
  const isMedicoRoute =
    location.pathname.startsWith('/medico') &&
    location.pathname !== '/medico/login' &&
    (authSession?.role === 'DIRECTOR_MEDICO' || authSession?.role === 'MEDICO');
  const isDirectoraMedica = authSession?.role === 'DIRECTOR_MEDICO';
  const isPortalRoute =
    location.pathname.startsWith('/portal') &&
    location.pathname !== '/portal/login' &&
    (authSession?.role === 'SOCIO' || authLoading);

  const isResumenAdmin = location.pathname.startsWith('/admin/resumen');
  const isSociosAdmin =
    location.pathname === '/admin' ||
    location.pathname.startsWith('/admin/socios') ||
    location.pathname.startsWith('/admin/padron-igj');
  const isPendientesAdmin = location.pathname.startsWith('/admin/pendientes');
  const isActasAdmin = location.pathname.startsWith('/admin/actas');
  const isLibrosAdmin = location.pathname.startsWith('/admin/libros');
  const isAutoridadesAdmin = location.pathname.startsWith('/admin/autoridades');
  const isReprocannAdmin =
    location.pathname.startsWith('/admin/reprocann') ||
    location.pathname.startsWith('/admin/obligaciones-reprocann');
  const isContratosAdmin =
    location.pathname.startsWith('/admin/contratos') ||
    location.pathname.startsWith('/admin/documentacion');
  const isAuditoriaAdmin = location.pathname.startsWith('/admin/auditoria');
  const isFinanzasAdmin =
    location.pathname.startsWith('/admin/finanzas') ||
    location.pathname.startsWith('/admin/caja');
  const isCuotaSocialAdmin = location.pathname.startsWith('/admin/cuota-social');
  const isConfiguracionAdmin = location.pathname.startsWith('/admin/configuracion');
  const isNovedadesAdmin = location.pathname.startsWith('/admin/novedades');
  const isStockAdmin = location.pathname.startsWith('/admin/stock');
  const isLogisticaAdmin = location.pathname.startsWith('/admin/logistica');
  const isAyudaAdmin = location.pathname.startsWith('/admin/ayuda');

  const isSidebarDashboard = isAdminRoute || isMedicoRoute;

  useEffect(() => {
    if (typeof document === 'undefined') return undefined;
    document.documentElement.classList.toggle(
      'admin-sidebar-collapsed',
      Boolean(isSidebarDashboard && sidebarCollapsed),
    );
    return () => {
      document.documentElement.classList.remove('admin-sidebar-collapsed');
    };
  }, [isSidebarDashboard, sidebarCollapsed]);

  const toggleSidebarCollapsed = () => {
    setSidebarCollapsed((prev) => {
      const next = !prev;
      try {
        localStorage.setItem('gekko-admin-sidebar-collapsed', String(next));
      } catch {
        // Storage unavailable
      }
      return next;
    });
  };

  if (isPendingDashboardAuth) {
    return null;
  }

  const handleLogout = (destino) => {
    closeMobileMenu();
    logout();
    navigate(destino);
  };

  const adminNavSections = [
    {
      section: null,
      items: [
        { to: '/admin/resumen', label: 'Resumen IGJ', icon: 'layout-grid', active: isResumenAdmin },
      ],
    },
    {
      section: 'Administrativo',
      items: [
        { to: '/admin', label: 'Asociados', icon: 'users', active: isSociosAdmin },
        { to: '/admin/pendientes', label: 'Pendientes', icon: 'inbox', active: isPendientesAdmin },
        { to: '/admin/actas', label: 'Creación de actas', icon: 'file-pen', active: isActasAdmin },
        { to: '/admin/libros', label: 'Libros Rubricados', icon: 'book', active: isLibrosAdmin },
        { to: '/admin/autoridades', label: 'Autoridades', icon: 'landmark', active: isAutoridadesAdmin },
      ],
    },
    {
      section: 'Contable',
      items: [
        { to: '/admin/cuota-social', label: 'Cuota social', icon: 'receipt', active: isCuotaSocialAdmin },
        { to: '/admin/finanzas', label: 'Finanzas & Caja', icon: 'wallet', active: isFinanzasAdmin },
      ],
    },
    {
      section: 'Operativo',
      items: [
        { to: '/admin/stock', label: 'Stock & Lotes', icon: 'package-box', active: isStockAdmin },
        { to: '/admin/logistica', label: 'Logística CABA', icon: 'truck', active: isLogisticaAdmin },
      ],
    },
    {
      section: 'Legal & Regulatorio',
      items: [
        { to: '/admin/novedades', label: 'Novedades', icon: 'bell', active: isNovedadesAdmin },
        { to: '/admin/contratos', label: 'Documentación & Contratos', icon: 'file-text', active: isContratosAdmin },
        { to: '/admin/reprocann', label: 'REPROCANN', icon: 'leaf', active: isReprocannAdmin },
        { to: '/admin/auditoria', label: 'Auditoría & Logs', icon: 'shield-check', active: isAuditoriaAdmin },
        { to: '/admin/configuracion', label: 'Configuración', icon: 'gear', active: isConfiguracionAdmin },
        { to: '/admin/ayuda', label: 'Ayuda & Flujos', icon: 'help-circle', active: isAyudaAdmin },
      ],
    },
  ];

  const adminNavItems = adminNavSections.flatMap((group) => group.items);

  const medicoNavItems = [
    {
      to: '/medico',
      label: 'Agenda & Pacientes',
      icon: 'calendar',
      active: location.pathname === '/medico' || location.pathname.startsWith('/medico/pacientes'),
    },
    ...(isDirectoraMedica
      ? [
          {
            to: '/medico/regulatorio',
            label: 'Regulatorio MinSalud',
            icon: 'clipboard-check',
            active: location.pathname.startsWith('/medico/regulatorio'),
          },
        ]
      : []),
  ];

  return (
    <>
      {/* Sidebar Lateral Desktop para Backoffice Admin y Portal Médico (Penpot Página 2) */}
      {isSidebarDashboard && (
        <aside
          className={`admin-sidebar ${sidebarCollapsed ? 'is-collapsed' : ''}`}
          aria-label={isAdminRoute ? 'Navegación Backoffice Admin' : 'Navegación Portal Médico'}
        >
          <div className="admin-sidebar-top">
            <div className="admin-sidebar-header-row">
              {!sidebarCollapsed && (
                <Link
                  to={isAdminRoute ? '/admin' : '/medico'}
                  className="brand-logo admin-sidebar-brand"
                  aria-label="Gekko Club Social"
                >
                  <BrandWordmarkSvg />
                </Link>
              )}
              <button
                type="button"
                className="admin-sidebar-collapse-btn"
                onClick={toggleSidebarCollapsed}
                aria-expanded={!sidebarCollapsed}
                aria-label={sidebarCollapsed ? 'Abrir menú lateral' : 'Cerrar menú lateral'}
                title={sidebarCollapsed ? 'Abrir barra lateral' : 'Contraer barra lateral'}
              >
                <SidebarIcon name="panel-left" size={16} />
              </button>
            </div>
            {!sidebarCollapsed && (
              <span className="admin-sidebar-role-badge">
                {isAdminRoute
                  ? 'ADMIN • GEKKO'
                  : isDirectoraMedica
                    ? 'DIR. MÉDICA • GEKKO'
                    : 'MÉDICOS • GEKKO'}
              </span>
            )}
          </div>

          <nav className="admin-sidebar-nav">
            {isAdminRoute
              ? adminNavSections.map((group) => (
                  <div key={group.section ?? 'top'}>
                    {group.section && !sidebarCollapsed && (
                      <div className="admin-sidebar-section-label">{group.section}</div>
                    )}
                    {group.items.map((item) => (
                      <Link
                        key={item.to}
                        to={item.to}
                        className={`admin-sidebar-link ${item.active ? 'is-active' : ''}`}
                        aria-current={item.active ? 'page' : undefined}
                        title={sidebarCollapsed ? item.label : undefined}
                        aria-label={sidebarCollapsed ? item.label : undefined}
                      >
                        <SidebarIcon name={item.icon} size={16} />
                        {!sidebarCollapsed && <span>{item.label}</span>}
                      </Link>
                    ))}
                  </div>
                ))
              : medicoNavItems.map((item) => (
                  <Link
                    key={item.to}
                    to={item.to}
                    className={`admin-sidebar-link ${item.active ? 'is-active' : ''}`}
                    aria-current={item.active ? 'page' : undefined}
                    title={sidebarCollapsed ? item.label : undefined}
                    aria-label={sidebarCollapsed ? item.label : undefined}
                  >
                    <SidebarIcon name={item.icon} size={16} />
                    {!sidebarCollapsed && <span>{item.label}</span>}
                  </Link>
                ))}

            <div className="admin-sidebar-divider" aria-hidden="true" />

            <Link
              to="/"
              className="admin-sidebar-link is-subtle"
              title={sidebarCollapsed ? 'Web Pública' : undefined}
              aria-label={sidebarCollapsed ? 'Web Pública' : undefined}
            >
              <SidebarIcon name="globe" size={16} />
              {!sidebarCollapsed && <span>Web Pública ↗</span>}
            </Link>
          </nav>

          <div className="admin-sidebar-foot">
            {!sidebarCollapsed && (
              <div className="admin-sidebar-note">
                {isAdminRoute
                  ? 'Backoffice ONG: gestión administrativa sin acceso a HCE ni diagnósticos.'
                  : isDirectoraMedica
                    ? 'Dirección Médica: auditoría global HCE, colaboradores e informes MinSalud.'
                    : 'Acceso diferenciado: solo ves tus pacientes asignados y tu agenda.'}
              </div>
            )}

            <div className="admin-sidebar-tools">
              <ThemeToggle />
              <button
                type="button"
                className="admin-sidebar-tool-btn"
                onClick={() => setGlossaryOpen(true)}
                title="Glosario"
                aria-label="Abrir glosario"
              >
                {sidebarCollapsed ? '?' : 'Glosario ?'}
              </button>
              <button
                type="button"
                className="admin-sidebar-tool-btn is-logout"
                onClick={() => handleLogout(isAdminRoute ? '/admin/login' : '/medico/login')}
                title="Salir"
                aria-label="Cerrar sesión"
              >
                {sidebarCollapsed ? '⏻' : 'Salir'}
              </button>
            </div>
          </div>
        </aside>
      )}

      {/* Top Scroll Progress Bar (Web Pública — CSS scroll-driven) */}
      {!isSidebarDashboard && !isPortalRoute && (
        <div className="scroll-progress-bar" aria-hidden="true" />
      )}

      {/* Top Header: siempre en Web Pública y Portal Socios; solo Mobile/Tablet en Admin y Médico */}
      <header
        className={`site-header ${isSidebarDashboard ? 'admin-mobile-only-header' : ''}`}
        id="siteHeader"
      >
        <Link
          to={isAdminRoute ? '/admin' : isMedicoRoute ? '/medico' : '/'}
          className="brand-logo"
          onClick={closeMobileMenu}
          aria-label="Gekko Club Social Inicio"
        >
          <BrandWordmarkSvg />
        </Link>

        {!isSidebarDashboard && (
          <nav
            className={`main-nav ${!isPortalRoute ? 'main-nav-pill' : ''}`}
            aria-label={isPortalRoute ? 'Navegación Portal Socios' : 'Navegación principal'}
          >
            {isPortalRoute ? (
              <>
                <Link
                  to="/portal/resumen"
                  className={`nav-item ${isActive('/portal/resumen') ? 'active' : ''}`}
                  aria-current={isActive('/portal/resumen') ? 'page' : undefined}
                >
                  Mi Cuenta
                </Link>
                <Link
                  to="/portal/dispensario"
                  className={`nav-item nav-item-cart ${location.pathname.startsWith('/portal/dispensario') ? 'active' : ''}`}
                  aria-current={location.pathname.startsWith('/portal/dispensario') ? 'page' : undefined}
                >
                  Dispensario
                  {carrito.length > 0 && (
                    <span className="nav-cart-badge" aria-label={`${carrito.length} ítems en carrito`}>
                      {carrito.length}
                    </span>
                  )}
                </Link>
                <Link
                  to="/portal/documentos"
                  className={`nav-item ${isActive('/portal/documentos') ? 'active' : ''}`}
                  aria-current={isActive('/portal/documentos') ? 'page' : undefined}
                >
                  Documentos
                </Link>
                <Link
                  to="/portal/historia-clinica"
                  className={`nav-item ${isActive('/portal/historia-clinica') ? 'active' : ''}`}
                  aria-current={isActive('/portal/historia-clinica') ? 'page' : undefined}
                >
                  Informes
                </Link>
                <Link
                  to="/portal/historial"
                  className={`nav-item ${isActive('/portal/historial') ? 'active' : ''}`}
                  aria-current={isActive('/portal/historial') ? 'page' : undefined}
                >
                  Pedidos
                </Link>
                <Link
                  to="/portal/membresia"
                  className={`nav-item ${isActive('/portal/membresia') ? 'active' : ''}`}
                  aria-current={isActive('/portal/membresia') ? 'page' : undefined}
                >
                  Membresía
                </Link>
              </>
            ) : (
              <>
                <Link
                  to="/"
                  className={`nav-item ${isActive('/') && !location.hash ? 'active' : ''}`}
                  aria-current={isActive('/') && !location.hash ? 'page' : undefined}
                >
                  Inicio
                </Link>
                <Link
                  to="/#club"
                  className={`nav-item ${isActive('/') && location.hash === '#club' ? 'active' : ''}`}
                >
                  El Club
                </Link>
                <Link
                  to="/#proceso"
                  className={`nav-item ${isActive('/') && location.hash === '#proceso' ? 'active' : ''}`}
                >
                  Proceso
                </Link>
                <Link
                  to="/#reprocann"
                  className={`nav-item ${isActive('/') && location.hash === '#reprocann' ? 'active' : ''}`}
                >
                  REPROCANN
                </Link>
                <Link
                  to="/geneticas"
                  className={`nav-item ${isActive('/geneticas') ? 'active' : ''}`}
                  aria-current={isActive('/geneticas') ? 'page' : undefined}
                >
                  Genéticas
                </Link>
                <Link
                  to="/cultivos"
                  className={`nav-item ${isActive('/cultivos') ? 'active' : ''}`}
                  aria-current={isActive('/cultivos') ? 'page' : undefined}
                >
                  Cultivo
                </Link>
                <Link
                  to="/#faq"
                  className={`nav-item ${isActive('/') && location.hash === '#faq' ? 'active' : ''}`}
                >
                  FAQ
                </Link>
              </>
            )}
          </nav>
        )}

        <div className="header-actions">
          <ThemeToggle />

          {isSidebarDashboard ? (
            <button
              type="button"
              className="pill-btn pill-secondary"
              onClick={() => setGlossaryOpen(true)}
            >
              Glosario ?
            </button>
          ) : isPortalRoute ? (
            <>
              <button
                type="button"
                className="pill-btn pill-secondary"
                onClick={() => handleLogout('/portal/login')}
              >
                Salir
              </button>
              <Link to="/portal/membresia" className="pill-btn pill-primary portal-socio-pill">
                SOCIO #{socioActual?.id || '···'}
              </Link>
            </>
          ) : (
            <>
              <Link
                to="/portal/login"
                rel="nofollow"
                className={`pill-btn pill-secondary ${location.pathname.startsWith('/portal') ? 'active' : ''}`}
              >
                Portal Socios
              </Link>
              <Link
                to="/asociarse"
                className={`pill-btn pill-primary ${isActive('/asociarse') ? 'active' : ''}`}
                aria-current={isActive('/asociarse') ? 'page' : undefined}
              >
                Asociarse
              </Link>
            </>
          )}

          <button
            type="button"
            className="burger-btn"
            onClick={toggleMobileMenu}
            aria-label={mobileOpen ? 'Cerrar menú' : 'Abrir menú'}
            aria-expanded={mobileOpen}
            aria-controls="mobileMenuDrawer"
          >
            <span className="burger-line" aria-hidden="true"></span>
            <span className="burger-line" aria-hidden="true"></span>
            <span className="burger-line" aria-hidden="true"></span>
          </button>
        </div>
      </header>

      {/* Drawer Mobile */}
      <nav
        id="mobileMenuDrawer"
        aria-label="Menú móvil"
        className={`mobile-menu-drawer ${mobileOpen ? 'open' : ''}`}
        inert={!mobileOpen}
      >
        {isAdminRoute ? (
          <>
            {adminNavItems.map((item) => (
              <Link key={item.to} to={item.to} className="mobile-nav-link" onClick={closeMobileMenu}>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 10 }}>
                  <SidebarIcon name={item.icon} size={20} />
                  <span>{item.label}</span>
                </span>
              </Link>
            ))}
            <div className="mobile-actions">
              <button
                type="button"
                className="pill-btn pill-secondary"
                onClick={() => handleLogout('/admin/login')}
              >
                Cerrar Sesión Admin
              </button>
              <Link to="/" className="pill-btn pill-primary" onClick={closeMobileMenu}>
                Volver a Web Pública
              </Link>
            </div>
          </>
        ) : isMedicoRoute ? (
          <>
            {medicoNavItems.map((item) => (
              <Link key={item.to} to={item.to} className="mobile-nav-link" onClick={closeMobileMenu}>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 10 }}>
                  <SidebarIcon name={item.icon} size={20} />
                  <span>{item.label}</span>
                </span>
              </Link>
            ))}
            <div className="mobile-actions">
              <button
                type="button"
                className="pill-btn pill-secondary"
                onClick={() => handleLogout('/medico/login')}
              >
                Cerrar Sesión Médica
              </button>
              <Link to="/" className="pill-btn pill-primary" onClick={closeMobileMenu}>
                Volver a Web Pública
              </Link>
            </div>
          </>
        ) : isPortalRoute ? (
          <>
            <Link to="/portal/resumen" className="mobile-nav-link" onClick={closeMobileMenu}>
              Mi Cuenta &amp; Semáforo
            </Link>
            <Link to="/portal/dispensario" className="mobile-nav-link" onClick={closeMobileMenu}>
              Dispensario / Pedido
            </Link>
            <Link to="/portal/documentos" className="mobile-nav-link" onClick={closeMobileMenu}>
              Contratos y Delegaciones
            </Link>
            <Link to="/portal/historia-clinica" className="mobile-nav-link" onClick={closeMobileMenu}>
              Mis Informes Médicos
            </Link>
            <Link to="/portal/historial" className="mobile-nav-link" onClick={closeMobileMenu}>
              Historial de Pedidos
            </Link>
            <Link to="/portal/membresia" className="mobile-nav-link" onClick={closeMobileMenu}>
              Mi Membresía &amp; Carnet
            </Link>
            <div className="mobile-actions">
              <button
                type="button"
                className="pill-btn pill-secondary"
                onClick={() => handleLogout('/portal/login')}
              >
                Cerrar Sesión
              </button>
              <Link to="/" className="pill-btn pill-primary" onClick={closeMobileMenu}>
                Volver a Web Pública
              </Link>
            </div>
          </>
        ) : (
          <>
            <Link to="/#club" className="mobile-nav-link" onClick={closeMobileMenu}>
              El Club
            </Link>
            <Link to="/#proceso" className="mobile-nav-link" onClick={closeMobileMenu}>
              Proceso de ingreso
            </Link>
            <Link to="/#reprocann" className="mobile-nav-link" onClick={closeMobileMenu}>
              REPROCANN
            </Link>
            <Link to="/geneticas" className="mobile-nav-link" onClick={closeMobileMenu}>
              Genéticas y Lotes
            </Link>
            <Link to="/cultivos" className="mobile-nav-link" onClick={closeMobileMenu}>
              Salas y Cultivo
            </Link>
            <Link to="/#faq" className="mobile-nav-link" onClick={closeMobileMenu}>
              Preguntas Frecuentes
            </Link>

            <div className="mobile-actions">
              <Link to="/portal/login" rel="nofollow" className="pill-btn pill-secondary" onClick={closeMobileMenu}>
                Portal Socios
              </Link>
              <Link to="/asociarse" className="pill-btn pill-primary" onClick={closeMobileMenu}>
                Asociarse
              </Link>
            </div>
          </>
        )}
      </nav>

      {isSidebarDashboard && (
        <AdminGlossaryDialog open={glossaryOpen} onClose={() => setGlossaryOpen(false)} />
      )}
    </>
  );
}
