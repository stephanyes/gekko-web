import { useEffect } from 'react';
import StatusFeedbackOverlay from './StatusFeedbackOverlay';
import '../pages/admin/Admin.css';

export default function AdminShell({ children }) {
  useEffect(() => {
    const root = document.documentElement;
    root.setAttribute('data-surface', 'admin');
    return () => {
      const path = typeof window !== 'undefined' ? window.location.pathname : '';
      if (!/(^|\/)(admin|medico)(\/|$)/.test(path)) {
        root.removeAttribute('data-surface');
      }
    };
  }, []);

  return (
    <main className="admin-page" data-surface="admin">
      {children}
      <StatusFeedbackOverlay />
    </main>
  );
}
