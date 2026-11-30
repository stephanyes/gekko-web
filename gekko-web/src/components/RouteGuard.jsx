import { lazy } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAdmin } from '../data/adminContext';

const AccesoNoAutorizado = lazy(() => import('../pages/AccesoNoAutorizado'));

export default function RouteGuard({ allowedRole, loginPath, children }) {
  const { authSession } = useAdmin();
  const location = useLocation();

  if (!authSession) {
    return <Navigate to={loginPath} state={{ from: location }} replace />;
  }

  const allowed = Array.isArray(allowedRole)
    ? allowedRole.includes(authSession.role)
    : authSession.role === allowedRole;

  if (allowedRole && !allowed) {
    return <AccesoNoAutorizado requiredRole={allowedRole} currentRole={authSession.role} />;
  }

  return children;
}
