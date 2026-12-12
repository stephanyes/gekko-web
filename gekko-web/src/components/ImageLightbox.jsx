import { useEffect, useRef } from 'react';
import './ImageLightbox.css';

export default function ImageLightbox({ items = [], activeIndex = null, onChangeIndex, onClose }) {
  const dialogRef = useRef(null);
  const isOpen = activeIndex !== null && items.length > 0 && Boolean(items[activeIndex]);
  const current = isOpen ? items[activeIndex] : null;
  const hasMultiple = items.length > 1;

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (isOpen) {
      if (!dialog.open) {
        dialog.showModal();
      }
    } else if (dialog.open) {
      dialog.close();
    }
  }, [isOpen]);

  // Keyboard arrow navigation while open
  useEffect(() => {
    if (!isOpen || !hasMultiple || !onChangeIndex) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        onChangeIndex((activeIndex - 1 + items.length) % items.length);
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        onChangeIndex((activeIndex + 1) % items.length);
      }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [isOpen, hasMultiple, activeIndex, items.length, onChangeIndex]);

  // Light-dismiss fallback for browsers without <dialog closedby="any">
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog || typeof HTMLDialogElement === 'undefined') return undefined;
    if ('closedBy' in HTMLDialogElement.prototype) return undefined;

    const isOutside = (e) => {
      const rect = dialog.getBoundingClientRect();
      return (
        e.clientX < rect.left ||
        e.clientX > rect.right ||
        e.clientY < rect.top ||
        e.clientY > rect.bottom
      );
    };

    let pressedOutside = false;
    const onPointerDown = (e) => {
      pressedOutside = isOutside(e);
    };
    const onPointerUp = (e) => {
      if (pressedOutside && isOutside(e)) {
        dialog.close();
      }
      pressedOutside = false;
    };

    dialog.addEventListener('pointerdown', onPointerDown);
    dialog.addEventListener('pointerup', onPointerUp);
    return () => {
      dialog.removeEventListener('pointerdown', onPointerDown);
      dialog.removeEventListener('pointerup', onPointerUp);
    };
  }, []);

  const handleClose = () => {
    const dialog = dialogRef.current;
    if (dialog) dialog.returnValue = '';
    onClose?.();
  };

  const goPrev = () => {
    if (!hasMultiple || !onChangeIndex) return;
    onChangeIndex((activeIndex - 1 + items.length) % items.length);
  };

  const goNext = () => {
    if (!hasMultiple || !onChangeIndex) return;
    onChangeIndex((activeIndex + 1) % items.length);
  };

  return (
    <dialog
      ref={dialogRef}
      className="gekko-lightbox-dialog"
      aria-label={current ? `Vista ampliada: ${current.alt}` : 'Vista ampliada de imagen'}
      closedby="any"
      onClose={handleClose}
    >
      {current && (
        <div className="gekko-lightbox-frame">
          <div className="gekko-lightbox-topbar">
            <div className="gekko-lightbox-meta">
              {current.tag && <span className="gekko-lightbox-tag">{current.tag}</span>}
              {hasMultiple && (
                <span className="gekko-lightbox-counter" aria-live="polite">
                  {String(activeIndex + 1).padStart(2, '0')} / {String(items.length).padStart(2, '0')}
                </span>
              )}
            </div>

            <form method="dialog">
              <button
                type="submit"
                className="gekko-lightbox-close"
                aria-label="Cerrar imagen ampliada"
                autoFocus
              >
                ×
              </button>
            </form>
          </div>

          <div className="gekko-lightbox-stage">
            {hasMultiple && (
              <button
                type="button"
                className="gekko-lightbox-nav prev"
                onClick={goPrev}
                aria-label="Imagen anterior"
              >
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <polyline points="15 18 9 12 15 6" />
                </svg>
              </button>
            )}

            <figure className="gekko-lightbox-figure">
              <img
                src={current.src}
                alt={current.alt}
                width={current.width}
                height={current.height}
                className="gekko-lightbox-img"
                decoding="async"
              />
              {current.caption && (
                <figcaption className="gekko-lightbox-caption">{current.caption}</figcaption>
              )}
            </figure>

            {hasMultiple && (
              <button
                type="button"
                className="gekko-lightbox-nav next"
                onClick={goNext}
                aria-label="Siguiente imagen"
              >
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <polyline points="9 18 15 12 9 6" />
                </svg>
              </button>
            )}
          </div>
        </div>
      )}
    </dialog>
  );
}

