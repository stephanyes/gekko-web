// src/App.jsx
import { Suspense, lazy, useState } from 'react';
import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import ScrollToTop from './components/ScrollToTop';
import RouteMeta from './components/RouteMeta';

import Home from './pages/Home';

const AdminProvider = lazy(() => import('./data/adminStore'));
const RouteGuard = lazy(() => import('./components/RouteGuard'));
const AccesoNoAutorizado = lazy(() => import('./pages/AccesoNoAutorizado'));

const Asociarse = lazy(() => import('./pages/Asociarse'));
const Geneticas = lazy(() => import('./pages/Geneticas'));
const Cultivos = lazy(() => import('./pages/Cultivos'));
const NotFound = lazy(() => import('./pages/NotFound'));

const AdminLogin = lazy(() => import('./pages/admin/AdminLogin'));
const AdminSocios = lazy(() => import('./pages/admin/AdminSocios'));
const AdminReprocann = lazy(() => import('./pages/admin/AdminReprocann'));
const AdminContratos = lazy(() => import('./pages/admin/AdminContratos'));
const AdminAuditoria = lazy(() => import('./pages/admin/AdminAuditoria'));
const AdminFinanzas = lazy(() => import('./pages/admin/AdminFinanzas'));
const AdminSocioDetalle = lazy(() => import('./pages/admin/AdminSocioDetalle'));
const AdminSocioBitacora = lazy(() => import('./pages/admin/AdminSocioBitacora'));
const AdminStock = lazy(() => import('./pages/admin/AdminStock'));
const AdminNuevoLote = lazy(() => import('./pages/admin/AdminNuevoLote'));
const AdminLogistica = lazy(() => import('./pages/admin/AdminLogistica'));
const AdminMobileOperativo = lazy(() => import('./pages/admin/AdminMobileOperativo'));

const MedicoLogin = lazy(() => import('./pages/medico/MedicoLogin'));
const MedicoDashboard = lazy(() => import('./pages/medico/MedicoDashboard'));
const MedicoPacienteHce = lazy(() => import('./pages/medico/MedicoPacienteHce'));
const MedicoRegulatorio = lazy(() => import('./pages/medico/MedicoRegulatorio'));

const PortalLogin = lazy(() => import('./pages/portal/PortalLogin'));
const PortalResumen = lazy(() => import('./pages/portal/PortalResumen'));
const PortalDispensario = lazy(() => import('./pages/portal/PortalDispensario'));
const PortalInformeLab = lazy(() => import('./pages/portal/PortalInformeLab'));
const PortalCheckout = lazy(() => import('./pages/portal/PortalCheckout'));
const PortalHistorial = lazy(() => import('./pages/portal/PortalHistorial'));
const PortalMembresia = lazy(() => import('./pages/portal/PortalMembresia'));
const PortalDocumentos = lazy(() => import('./pages/portal/PortalDocumentos'));
const PortalHistoriaClinica = lazy(() => import('./pages/portal/PortalHistoriaClinica'));

function RouteLoader() {
  return (
    <main style={{ flex: 1, display: 'grid', placeItems: 'center', padding: '4rem 1rem' }}>
      <span
        style={{
          fontFamily: 'var(--font-geom)',
          fontSize: '0.85rem',
          fontWeight: 700,
          letterSpacing: '0.1em',
          textTransform: 'uppercase',
          color: 'var(--ink-muted)',
        }}
      >
        Cargando sección...
      </span>
    </main>
  );
}

function isPrivatePathname(pathname) {
  return (
    pathname.startsWith('/admin') ||
    pathname.startsWith('/medico') ||
    pathname.startsWith('/portal') ||
    pathname === '/acceso-restringido' ||
    pathname === '/403'
  );
}

function AppShell() {
  return (
    <>
      <RouteMeta />
      <ScrollToTop />
      <Navbar />

      <Suspense fallback={<RouteLoader />}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/asociarse" element={<Asociarse />} />
          <Route path="/geneticas" element={<Geneticas />} />
          <Route path="/cultivos" element={<Cultivos />} />

          {/* Portal de Socios / Pacientes (protegido por rol SOCIO) */}
          <Route path="/portal" element={<Navigate to="/portal/resumen" replace />} />
          <Route path="/portal/login" element={<PortalLogin />} />
          <Route
            path="/portal/resumen"
            element={
              <RouteGuard allowedRole="SOCIO" loginPath="/portal/login">
                <PortalResumen />
              </RouteGuard>
            }
          />
          <Route
            path="/portal/dispensario"
            element={
              <RouteGuard allowedRole="SOCIO" loginPath="/portal/login">
                <PortalDispensario />
              </RouteGuard>
            }
          />
          <Route
            path="/portal/dispensario/lote/:codigo"
            element={
              <RouteGuard allowedRole="SOCIO" loginPath="/portal/login">
                <PortalInformeLab />
              </RouteGuard>
            }
          />
          <Route
            path="/portal/dispensario/checkout"
            element={
              <RouteGuard allowedRole="SOCIO" loginPath="/portal/login">
                <PortalCheckout />
              </RouteGuard>
            }
          />
          <Route
            path="/portal/historial"
            element={
              <RouteGuard allowedRole="SOCIO" loginPath="/portal/login">
                <PortalHistorial />
              </RouteGuard>
            }
          />
          <Route
            path="/portal/membresia"
            element={
              <RouteGuard allowedRole="SOCIO" loginPath="/portal/login">
                <PortalMembresia />
              </RouteGuard>
            }
          />
          <Route
            path="/portal/documentos"
            element={
              <RouteGuard allowedRole="SOCIO" loginPath="/portal/login">
                <PortalDocumentos />
              </RouteGuard>
            }
          />
          <Route
            path="/portal/historia-clinica"
            element={
              <RouteGuard allowedRole="SOCIO" loginPath="/portal/login">
                <PortalHistoriaClinica />
              </RouteGuard>
            }
          />

          {/* Portal Admin Backoffice (protegido por rol ADMIN) */}
          <Route path="/admin/login" element={<AdminLogin />} />
          <Route
            path="/admin"
            element={
              <RouteGuard allowedRole="ADMIN" loginPath="/admin/login">
                <AdminSocios />
              </RouteGuard>
            }
          />
          <Route
            path="/admin/reprocann"
            element={
              <RouteGuard allowedRole="ADMIN" loginPath="/admin/login">
                <AdminReprocann />
              </RouteGuard>
            }
          />
          <Route
            path="/admin/contratos"
            element={
              <RouteGuard allowedRole="ADMIN" loginPath="/admin/login">
                <AdminContratos />
              </RouteGuard>
            }
          />
          <Route
            path="/admin/auditoria"
            element={
              <RouteGuard allowedRole="ADMIN" loginPath="/admin/login">
                <AdminAuditoria />
              </RouteGuard>
            }
          />
          <Route
            path="/admin/finanzas"
            element={
              <RouteGuard allowedRole="ADMIN" loginPath="/admin/login">
                <AdminFinanzas />
              </RouteGuard>
            }
          />
          <Route
            path="/admin/socios/:id"
            element={
              <RouteGuard allowedRole="ADMIN" loginPath="/admin/login">
                <AdminSocioDetalle />
              </RouteGuard>
            }
          />
          <Route
            path="/admin/socios/:id/bitacora"
            element={
              <RouteGuard allowedRole="ADMIN" loginPath="/admin/login">
                <AdminSocioBitacora />
              </RouteGuard>
            }
          />
          <Route
            path="/admin/stock"
            element={
              <RouteGuard allowedRole="ADMIN" loginPath="/admin/login">
                <AdminStock />
              </RouteGuard>
            }
          />
          <Route
            path="/admin/stock/nuevo-lote"
            element={
              <RouteGuard allowedRole="ADMIN" loginPath="/admin/login">
                <AdminNuevoLote />
              </RouteGuard>
            }
          />
          <Route
            path="/admin/logistica"
            element={
              <RouteGuard allowedRole="ADMIN" loginPath="/admin/login">
                <AdminLogistica />
              </RouteGuard>
            }
          />
          <Route
            path="/admin/operativo"
            element={
              <RouteGuard allowedRole="ADMIN" loginPath="/admin/login">
                <AdminMobileOperativo />
              </RouteGuard>
            }
          />

          {/* Portal Médico (protegido por DIRECTOR_MEDICO | MEDICO) */}
          <Route path="/medico/login" element={<MedicoLogin />} />
          <Route
            path="/medico"
            element={
              <RouteGuard allowedRole={['DIRECTOR_MEDICO', 'MEDICO']} loginPath="/medico/login">
                <MedicoDashboard />
              </RouteGuard>
            }
          />
          <Route
            path="/medico/pacientes/:id"
            element={
              <RouteGuard allowedRole={['DIRECTOR_MEDICO', 'MEDICO']} loginPath="/medico/login">
                <MedicoPacienteHce />
              </RouteGuard>
            }
          />
          <Route
            path="/medico/regulatorio"
            element={
              <RouteGuard allowedRole="DIRECTOR_MEDICO" loginPath="/medico/login">
                <MedicoRegulatorio />
              </RouteGuard>
            }
          />

          <Route path="/acceso-restringido" element={<AccesoNoAutorizado />} />
          <Route path="/403" element={<Navigate to="/acceso-restringido" replace />} />
          <Route path="/404" element={<NotFound />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </Suspense>

      <Footer />
    </>
  );
}

export default function App() {
  const { pathname } = useLocation();
  const needsStore = isPrivatePathname(pathname);
  const [storeActivated, setStoreActivated] = useState(needsStore);

  if (needsStore && !storeActivated) {
    setStoreActivated(true);
  }

  if (storeActivated || needsStore) {
    return (
      <Suspense fallback={<RouteLoader />}>
        <AdminProvider>
          <AppShell />
        </AdminProvider>
      </Suspense>
    );
  }

  return <AppShell />;
}
