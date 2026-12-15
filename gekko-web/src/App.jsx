// src/App.jsx
import { Suspense, lazy, useEffect, useState } from 'react';
import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import ScrollToTop from './components/ScrollToTop';
import RouteMeta from './components/RouteMeta';
import RouteLoader from './components/RouteLoader';
import RouteGuard from './components/RouteGuard';
import AgeGateModal from './components/AgeGateModal';
import SolicitudeDrawer from './components/SolicitudeDrawer';
import { SolicitudeProvider } from './context/SolicitudeContext';

import Home from './pages/Home';

const AdminProvider = lazy(() => import('./data/adminStore'));
const AccesoNoAutorizado = lazy(() => import('./pages/AccesoNoAutorizado'));

const Asociarse = lazy(() => import('./pages/Asociarse'));
const Geneticas = lazy(() => import('./pages/Geneticas'));
const Cultivos = lazy(() => import('./pages/Cultivos'));
const LandingV2 = lazy(() => import('./pages/LandingV2'));
const LandingV3 = lazy(() => import('./pages/LandingV3'));
const LandingV4 = lazy(() => import('./pages/LandingV4'));
const LandingV5 = lazy(() => import('./pages/LandingV5'));
const LandingV6 = lazy(() => import('./pages/LandingV6'));
const LandingV7 = lazy(() => import('./pages/LandingV7'));
const AsociarseV2 = lazy(() => import('./pages/AsociarseV2'));
const AsociarseV3 = lazy(() => import('./pages/AsociarseV3'));
const AsociarseV4 = lazy(() => import('./pages/AsociarseV4'));
const AsociarseV5 = lazy(() => import('./pages/AsociarseV5'));
const AsociarseV6 = lazy(() => import('./pages/AsociarseV6'));
const AsociarseV7 = lazy(() => import('./pages/AsociarseV7'));
const AsociarseV7V2 = lazy(() => import('./pages/AsociarseV7V2'));
const AsociarseV7V3 = lazy(() => import('./pages/AsociarseV7V3'));
const AsociarseV7V4 = lazy(() => import('./pages/AsociarseV7V4'));
const AsociarseV7V5 = lazy(() => import('./pages/AsociarseV7V5'));
const AsociarseV7V6 = lazy(() => import('./pages/AsociarseV7V6'));
const AsociarseV7Terpenos = lazy(() => import('./pages/AsociarseV7Terpenos'));
const AsociarseV7V8 = lazy(() => import('./pages/AsociarseV7V8'));
const VerificarQr = lazy(() => import('./pages/VerificarQr'));
const SpotStory = lazy(() => import('./pages/SpotStory'));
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
const AdminGobernanzaResumen = lazy(() => import('./pages/admin/AdminGobernanzaResumen'));
const AdminPendientes = lazy(() => import('./pages/admin/AdminPendientes'));
const AdminActas = lazy(() => import('./pages/admin/AdminActas'));
const AdminLibros = lazy(() => import('./pages/admin/AdminLibros'));
const AdminAutoridades = lazy(() => import('./pages/admin/AdminAutoridades'));
const AdminCuotaSocial = lazy(() => import('./pages/admin/AdminCuotaSocial'));
const AdminConfiguracion = lazy(() => import('./pages/admin/AdminConfiguracion'));
const AdminNovedades = lazy(() => import('./pages/admin/AdminNovedades'));
const AdminAyuda = lazy(() => import('./pages/admin/AdminAyuda'));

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

function isPrivatePathname(pathname) {
  return (
    pathname.startsWith('/admin') ||
    pathname.startsWith('/medico') ||
    pathname.startsWith('/portal') ||
    pathname === '/acceso-restringido' ||
    pathname === '/403'
  );
}

function isAgeGateExempt(pathname) {
  return (
    isPrivatePathname(pathname) ||
    pathname === '/verificar' ||
    pathname === '/spot-story' ||
    pathname === '/404'
  );
}

function AppShell() {
  const { pathname } = useLocation();
  const showAgeGate = !isAgeGateExempt(pathname);
  const isV2Showcase =
    pathname === '/spot-story' ||
    pathname === '/v2' ||
    pathname.startsWith('/v2/') ||
    pathname === '/v3' ||
    pathname.startsWith('/v3/') ||
    pathname === '/v4' ||
    pathname.startsWith('/v4/') ||
    pathname === '/v5' ||
    pathname.startsWith('/v5/') ||
    pathname === '/v6' ||
    pathname.startsWith('/v6/') ||
    pathname === '/v7' ||
    pathname.startsWith('/v7/');

  return (
    <>
      <RouteMeta />
      <ScrollToTop />
      {showAgeGate && <AgeGateModal />}
      {showAgeGate && <SolicitudeDrawer />}
      {!isV2Showcase && <Navbar />}

      <Suspense fallback={<RouteLoader />}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/v2" element={<LandingV2 />} />
          <Route path="/v3" element={<LandingV3 />} />
          <Route path="/v4" element={<LandingV4 />} />
          <Route path="/v5" element={<LandingV5 />} />
          <Route path="/v6" element={<LandingV6 />} />
          <Route path="/v7" element={<LandingV7 />} />
          <Route path="/v2/asociarse" element={<AsociarseV2 />} />
          <Route path="/v3/asociarse" element={<AsociarseV3 />} />
          <Route path="/v4/asociarse" element={<AsociarseV4 />} />
          <Route path="/v5/asociarse" element={<AsociarseV5 />} />
          <Route path="/v6/asociarse" element={<AsociarseV6 />} />
          <Route path="/v7/asociarse" element={<AsociarseV7V5 />} />
          <Route path="/v7/asociarse-v1" element={<AsociarseV7 />} />
          <Route path="/v7/asociarse-v2" element={<AsociarseV7V2 />} />
          <Route path="/v7/asociarse-v3" element={<AsociarseV7V3 />} />
          <Route path="/v7/asociarse-v4" element={<AsociarseV7V4 />} />
          <Route path="/v7/asociarse-v5" element={<AsociarseV7V5 />} />
          <Route path="/v7/asociarse-v6" element={<AsociarseV7V6 />} />
          <Route path="/v7/asociarse-v7" element={<AsociarseV7Terpenos />} />
          <Route path="/v7/asociarse-v8" element={<AsociarseV7V8 />} />
          <Route path="/asociarse" element={<Asociarse />} />
          <Route path="/geneticas" element={<Geneticas />} />
          <Route path="/cultivos" element={<Cultivos />} />
          <Route path="/verificar" element={<VerificarQr />} />
          <Route path="/spot-story" element={<SpotStory />} />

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
          <Route
            path="/admin/resumen"
            element={
              <RouteGuard allowedRole="ADMIN" loginPath="/admin/login">
                <AdminGobernanzaResumen />
              </RouteGuard>
            }
          />
          <Route
            path="/admin/padron-igj"
            element={<Navigate to="/admin?tab=igj" replace />}
          />
          <Route
            path="/admin/pendientes"
            element={
              <RouteGuard allowedRole="ADMIN" loginPath="/admin/login">
                <AdminPendientes />
              </RouteGuard>
            }
          />
          <Route
            path="/admin/actas"
            element={
              <RouteGuard allowedRole="ADMIN" loginPath="/admin/login">
                <AdminActas />
              </RouteGuard>
            }
          />
          <Route
            path="/admin/libros"
            element={
              <RouteGuard allowedRole="ADMIN" loginPath="/admin/login">
                <AdminLibros />
              </RouteGuard>
            }
          />
          <Route
            path="/admin/autoridades"
            element={
              <RouteGuard allowedRole="ADMIN" loginPath="/admin/login">
                <AdminAutoridades />
              </RouteGuard>
            }
          />
          <Route
            path="/admin/cuota-social"
            element={
              <RouteGuard allowedRole="ADMIN" loginPath="/admin/login">
                <AdminCuotaSocial />
              </RouteGuard>
            }
          />
          <Route
            path="/admin/caja"
            element={<Navigate to="/admin/finanzas?tab=caja-igj" replace />}
          />
          <Route
            path="/admin/configuracion"
            element={
              <RouteGuard allowedRole="ADMIN" loginPath="/admin/login">
                <AdminConfiguracion />
              </RouteGuard>
            }
          />
          <Route
            path="/admin/documentacion"
            element={<Navigate to="/admin/contratos?tab=institucional" replace />}
          />
          <Route
            path="/admin/novedades"
            element={
              <RouteGuard allowedRole="ADMIN" loginPath="/admin/login">
                <AdminNovedades />
              </RouteGuard>
            }
          />
          <Route
            path="/admin/obligaciones-reprocann"
            element={<Navigate to="/admin/reprocann?tab=obligaciones" replace />}
          />
          <Route
            path="/admin/ayuda"
            element={
              <RouteGuard allowedRole="ADMIN" loginPath="/admin/login">
                <AdminAyuda />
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

      {!isV2Showcase && <Footer />}
    </>
  );
}

export default function App() {
  const { pathname } = useLocation();
  const needsStore = isPrivatePathname(pathname);
  const isAdminSurface = pathname.startsWith('/admin') || pathname.startsWith('/medico');
  const [storeActivated, setStoreActivated] = useState(needsStore);

  useEffect(() => {
    const root = document.documentElement;
    if (isAdminSurface) {
      root.setAttribute('data-surface', 'admin');
    } else {
      root.removeAttribute('data-surface');
    }
  }, [isAdminSurface]);

  if (needsStore && !storeActivated) {
    setStoreActivated(true);
  }

  if (storeActivated || needsStore) {
    return (
      <SolicitudeProvider>
        <Suspense fallback={<RouteLoader fullViewport label="Sincronizando panel..." />}>
          <AdminProvider>
            <AppShell />
          </AdminProvider>
        </Suspense>
      </SolicitudeProvider>
    );
  }

  return (
    <SolicitudeProvider>
      <AppShell />
    </SolicitudeProvider>
  );
}
