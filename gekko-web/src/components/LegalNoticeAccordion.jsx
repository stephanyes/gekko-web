import { useId, useRef } from 'react';
import {
  LEGAL_NOTICE_PARAGRAPHS,
  LEGAL_NOTICE_SUMMARY,
  LEGAL_NOTICE_TITLE,
} from '../data/legalNotice';
import './LegalNoticeAccordion.css';

export function LegalNoticeModalTrigger({
  variant = 'dark',
  label = 'Aviso Legal (Ley 27.350)',
  className = '',
}) {
  const dialogRef = useRef(null);
  const titleId = useId();

  const openModal = () => {
    if (dialogRef.current && !dialogRef.current.open && typeof dialogRef.current.showModal === 'function') {
      dialogRef.current.showModal();
    }
  };

  const closeModal = () => {
    dialogRef.current?.close();
  };

  return (
    <>
      <button
        type="button"
        className={`gekko-legal-trigger is-${variant} ${className}`.trim()}
        onClick={openModal}
      >
        {label}
      </button>

      <dialog
        ref={dialogRef}
        className={`gekko-legal-modal is-${variant}`}
        aria-labelledby={titleId}
        closedby="any"
        onClick={(e) => {
          if (e.target === dialogRef.current) closeModal();
        }}
      >
        <div className="gekko-legal-modal-inner">
          <div className="gekko-legal-modal-head">
            <div>
              <span className="gekko-legal-modal-eyebrow">MARCO REGULATORIO · CABA</span>
              <h2 id={titleId} className="gekko-legal-modal-title">
                {LEGAL_NOTICE_TITLE}
              </h2>
            </div>
            <button
              type="button"
              className="gekko-legal-modal-close"
              onClick={closeModal}
              aria-label="Cerrar aviso legal"
            >
              ×
            </button>
          </div>
          <p className="gekko-legal-modal-sub">{LEGAL_NOTICE_SUMMARY}</p>
          <div className="gekko-legal-modal-body">
            {LEGAL_NOTICE_PARAGRAPHS.map((paragraph, idx) => (
              <p key={idx}>{paragraph}</p>
            ))}
          </div>
        </div>
      </dialog>
    </>
  );
}

export default function LegalNoticeAccordion({
  variant = 'dark',
  defaultOpen = false,
  className = '',
}) {
  return (
    <div className={`gekko-legal-wrap is-${variant} ${className}`.trim()}>
      <details className="gekko-legal-details" open={defaultOpen || undefined}>
        <summary className="gekko-legal-summary">
          <span className="gekko-legal-marker" aria-hidden="true" />
          <span className="gekko-legal-summary-text">
            <span className="gekko-legal-title">{LEGAL_NOTICE_TITLE}</span>
            <span className="gekko-legal-subtitle">{LEGAL_NOTICE_SUMMARY}</span>
          </span>
        </summary>
        <div className="gekko-legal-panel">
          {LEGAL_NOTICE_PARAGRAPHS.map((paragraph, idx) => (
            <p key={idx}>{paragraph}</p>
          ))}
        </div>
      </details>
    </div>
  );
}
