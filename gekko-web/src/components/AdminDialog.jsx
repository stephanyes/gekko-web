import { useEffect, useId, useRef } from 'react';
import { useAdmin } from '../data/adminContext';

export default function AdminDialog({ open, onClose, title, children }) {
  const { setActiveDialogEl } = useAdmin();
  const dialogRef = useRef(null);
  const titleId = useId();

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return undefined;

    if (open) {
      if (!dialog.open) {
        dialog.showModal();
      }
      setActiveDialogEl(dialog);
    } else {
      if (dialog.open) {
        dialog.close();
      }
      setActiveDialogEl((prev) => (prev === dialog ? null : prev));
    }

    return () => {
      setActiveDialogEl((prev) => (prev === dialog ? null : prev));
    };
  }, [open, setActiveDialogEl]);

  // Fallback de light-dismiss para navegadores sin `closedBy` en HTMLDialogElement
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog || 'closedBy' in HTMLDialogElement.prototype) return;

    let pressedOutside = false;
    const isOutside = (e) => {
      const r = dialog.getBoundingClientRect();
      return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
    };

    const handlePointerDown = (e) => {
      pressedOutside = isOutside(e);
    };
    const handlePointerUp = (e) => {
      if (pressedOutside && isOutside(e)) {
        dialog.close();
      }
      pressedOutside = false;
    };

    dialog.addEventListener('pointerdown', handlePointerDown);
    dialog.addEventListener('pointerup', handlePointerUp);
    return () => {
      dialog.removeEventListener('pointerdown', handlePointerDown);
      dialog.removeEventListener('pointerup', handlePointerUp);
    };
  }, []);

  const handleClose = () => {
    const dialog = dialogRef.current;
    if (dialog) dialog.returnValue = '';
    onClose?.();
  };

  return (
    <dialog
      ref={dialogRef}
      className="admin-dialog"
      aria-labelledby={titleId}
      closedby="any"
      onClose={handleClose}
    >
      <div className="admin-dialog-header">
        <h2 id={titleId} className="admin-dialog-title">
          {title}
        </h2>
        <button
          type="button"
          className="admin-dialog-close"
          onClick={handleClose}
          aria-label="Cerrar ventana"
          autoFocus
        >
          ✕
        </button>
      </div>
      <div className="admin-dialog-body">{children}</div>
    </dialog>
  );
}
