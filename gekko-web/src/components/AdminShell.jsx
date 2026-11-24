import StatusFeedbackOverlay from './StatusFeedbackOverlay';
import '../pages/admin/Admin.css';

export default function AdminShell({ children }) {
  return (
    <main className="admin-page">
      {children}
      <StatusFeedbackOverlay />
    </main>
  );
}
