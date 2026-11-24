import StatusFeedbackOverlay from './StatusFeedbackOverlay';
import '../pages/admin/Admin.css';
import '../pages/portal/Portal.css';

export default function PortalShell({ children }) {
  return (
    <main className="admin-page">
      {children}
      <StatusFeedbackOverlay />
    </main>
  );
}
