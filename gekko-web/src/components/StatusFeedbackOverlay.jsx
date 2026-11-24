import { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { useAdmin } from '../data/adminContext';

const BADGE_LABEL = {
  success: '✔ Acción registrada',
  warning: 'Cambio de estado',
  error: '! Atención',
};

export default function StatusFeedbackOverlay() {
  const { toastMsg, toastDetail, toastType, activeDialogEl, clearToast } = useAdmin();

  useEffect(() => {
    if (!toastMsg) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        clearToast();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [toastMsg, clearToast]);

  if (!toastMsg) return null;

  const isError = toastType === 'error';
  const variantClass = isError ? 'is-error' : toastType === 'warning' ? 'is-warning' : '';

  const content = (
    <div
      className="admin-toast-layer"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          clearToast();
        }
      }}
    >
      <div
        role={isError ? 'alert' : 'status'}
        aria-live={isError ? 'assertive' : 'polite'}
        className={`admin-toast ${variantClass}`}
      >
        <div className="admin-toast-head">
          <span className="admin-toast-badge">{BADGE_LABEL[toastType] || BADGE_LABEL.success}</span>
          <button
            type="button"
            className="admin-toast-close"
            aria-label="Cerrar notificación"
            onClick={clearToast}
          >
            ✕
          </button>
        </div>

        <p className="admin-toast-msg">{toastMsg}</p>
        {toastDetail && <p className="admin-toast-detail">{toastDetail}</p>}

        <button
          type="button"
          className="admin-toast-ack"
          onClick={clearToast}
        >
          Entendido
        </button>
      </div>
    </div>
  );

  if (activeDialogEl && activeDialogEl.open) {
    return createPortal(content, activeDialogEl);
  }

  return content;
}
