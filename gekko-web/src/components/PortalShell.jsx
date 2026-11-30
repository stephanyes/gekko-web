import { useEffect } from 'react';
import StatusFeedbackOverlay from './StatusFeedbackOverlay';
import { useAdmin } from '../data/adminContext';
import { IS_DEMO_MODE } from '../utils/siteConfig';
import '../pages/admin/Admin.css';
import '../pages/portal/Portal.css';

export default function PortalShell({ children }) {
  const { simularCuentaNueva, setSimularCuentaNueva } = useAdmin();

  useEffect(() => {
    const root = document.documentElement;
    root.setAttribute('data-surface', 'portal');
    return () => {
      if (root.getAttribute('data-surface') === 'portal') {
        root.removeAttribute('data-surface');
      }
    };
  }, []);

  return (
    <main className="admin-page portal-v2-shell" data-surface="portal">
      {IS_DEMO_MODE && simularCuentaNueva && (
        <div className="portal-sim-bar" role="status">
          <span>
            <strong>Modo simulación activo:</strong> estás viendo todo el portal como una cuenta nueva (sin plan, sin REPROCANN, sin contratos, informes ni pedidos).
          </span>
          <button
            type="button"
            className="admin-btn admin-btn-outline admin-btn-sm"
            onClick={() => setSimularCuentaNueva(false)}
          >
            Volver a cuenta activa
          </button>
        </div>
      )}
      {children}
      <StatusFeedbackOverlay />
    </main>
  );
}
