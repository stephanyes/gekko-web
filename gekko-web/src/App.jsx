// src/App.jsx
import { Routes, Route, Navigate } from 'react-router-dom';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import ScrollToTop from './components/ScrollToTop';
import RouteGuard from './components/RouteGuard';
import { AdminProvider } from './data/adminStore';

import Home from './pages/Home';
import Asociarse from './pages/Asociarse';
import Geneticas from './pages/Geneticas';
import Cultivos from './pages/Cultivos';
import AccesoNoAutorizado from './pages/AccesoNoAutorizado';
import NotFound from './pages/NotFound';

import AdminLogin from './pages/admin/AdminLogin';
import AdminSocios from './pages/admin/AdminSocios';
import AdminSocioDetalle from './pages/admin/AdminSocioDetalle';
import AdminSocioBitacora from './pages/admin/AdminSocioBitacora';
import AdminStock from './pages/admin/AdminStock';
import AdminNuevoLote from './pages/admin/AdminNuevoLote';
import AdminLogistica from './pages/admin/AdminLogistica';
import AdminMobileOperativo from './pages/admin/AdminMobileOperativo';

import PortalLogin from './pages/portal/PortalLogin';
import PortalResumen from './pages/portal/PortalResumen';
import PortalDispensario from './pages/portal/PortalDispensario';
import PortalInformeLab from './pages/portal/PortalInformeLab';
import PortalCheckout from './pages/portal/PortalCheckout';
import PortalHistorial from './pages/portal/PortalHistorial';
import PortalMembresia from './pages/portal/PortalMembresia';

export default function App() {
  return (
    <AdminProvider>
      <ScrollToTop />
      <Navbar />

      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/asociarse" element={<Asociarse />} />
        <Route path="/geneticas" element={<Geneticas />} />
        <Route path="/cultivos" element={<Cultivos />} />

        {/* Fase 4B: Portal de Socios / Pacientes (protegido por rol SOCIO) */}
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

        {/* Fase 4: Portal Admin Backoffice (protegido por rol ADMIN) */}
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

        <Route path="/acceso-restringido" element={<AccesoNoAutorizado />} />
        <Route path="/403" element={<Navigate to="/acceso-restringido" replace />} />
        <Route path="/404" element={<NotFound />} />
        <Route path="*" element={<NotFound />} />
      </Routes>

      <Footer />
    </AdminProvider>
  );
}