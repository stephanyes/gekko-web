import { Navigate, useLocation } from 'react-router-dom';
import { useAdmin } from '../data/adminContext';
import AccesoNoAutorizado from '../pages/AccesoNoAutorizado';

export default function RouteGuard({ allowedRole, loginPath, children }) {
  const { authSession } = useAdmin();
  const location = useLocation();

  if (!authSession) {
    return <Navigate to={loginPath} state={{ from: location }} replace />;
  }

  if (allowedRole && authSession.role !== allowedRole) {
    return <AccesoNoAutorizado requiredRole={allowedRole} currentRole={authSession.role} />;
  }

  return children;
}
