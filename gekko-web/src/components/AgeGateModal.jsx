import { useEffect, useId, useRef, useState, useSyncExternalStore } from 'react';
import { AGE_GATE_CONTENT } from '../data/legalNotice';
import { GekkoDropletIcon } from './GekkoIcons';
import florSpotlightDark from '../assets/flor_spotlight_dark.webp';
import './AgeGateModal.css';

const ONE_DAY_MS = 24 * 60 * 60 * 1000;
const AGE_EVENT = 'gekko-age-gate-change';

function readVerifiedState() {
  if (typeof window === 'undefined') return true;
  try {
    const raw = window.localStorage.getItem(AGE_GATE_CONTENT.storageKey);
    if (!raw) return false;
    const parsed = JSON.parse(raw);
    if (!parsed?.verified || !parsed?.expiresAt) return false;
    return Number(parsed.expiresAt) > Date.now();
  } catch {
    return false;
  }
}

function writeVerifiedState() {
  if (typeof window === 'undefined') return;
  try {
    const expiresAt = Date.now() + AGE_GATE_CONTENT.ttlDays * ONE_DAY_MS;
    window.localStorage.setItem(
      AGE_GATE_CONTENT.storageKey,
      JSON.stringify({ verified: true, expiresAt })
    );
    window.dispatchEvent(new Event(AGE_EVENT));
  } catch {
    // Silenciar errores de storage en navegación privada restrictiva
  }
}

function subscribeAgeGate(callback) {
  if (typeof window === 'undefined') return () => {};
  window.addEventListener(AGE_EVENT, callback);
  window.addEventListener('storage', callback);
  return () => {
    window.removeEventListener(AGE_EVENT, callback);
    window.removeEventListener('storage', callback);
  };
}

export default function AgeGateModal() {
  const dialogRef = useRef(null);
  const titleId = useId();
  const [denied, setDenied] = useState(false);
  const [sessionConfirmed, setSessionConfirmed] = useState(false);

  const storedVerified = useSyncExternalStore(
    subscribeAgeGate,
    readVerifiedState,
    () => true
  );
  const verified = storedVerified || sessionConfirmed;

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (!verified) {
      if (!dialog.open && typeof dialog.showModal === 'function') {
        dialog.showModal();
      }
    } else if (dialog.open) {
      dialog.close();
    }
  }, [verified]);

  const handleConfirm = () => {
    writeVerifiedState();
    setDenied(false);
    setSessionConfirmed(true);
    if (dialogRef.current?.open) {
      dialogRef.current.close();
    }
  };

  const handleDeny = () => {
    setDenied(true);
  };

  const handleExit = () => {
    if (typeof window !== 'undefined') {
      window.location.assign(AGE_GATE_CONTENT.exitUrl);
    }
  };

  if (verified) return null;

  return (
    <dialog
      ref={dialogRef}
      className="gekko-age-dialog"
      aria-labelledby={titleId}
      closedby="none"
      onCancel={(e) => e.preventDefault()}
    >
      <div className="gekko-age-grid">
        <div className="gekko-age-media">
          <img
            src={florSpotlightDark}
            alt="Cultivo medicinal trazado de Gekko Club Social"
            loading="eager"
            decoding="async"
          />
          <div className="gekko-age-media-overlay" aria-hidden="true" />
          <span className="gekko-age-media-tag">LEY 27.350 · REPROCANN · CABA</span>
        </div>

        <div className="gekko-age-body">
          <div className="gekko-age-brand">
            <GekkoDropletIcon size={20} />
            <span>GEKKO CLUB SOCIAL</span>
          </div>

          {!denied ? (
            <>
              <p className="gekko-age-eyebrow">{AGE_GATE_CONTENT.subtitle}</p>
              <h2 id={titleId} className="gekko-age-title">
                {AGE_GATE_CONTENT.title}
              </h2>
              <p className="gekko-age-copy">{AGE_GATE_CONTENT.description}</p>

              <div className="gekko-age-actions">
                <button
                  type="button"
                  className="gekko-age-btn gekko-age-btn-primary"
                  autoFocus
                  onClick={handleConfirm}
                >
                  <span aria-hidden="true">✓</span>
                  <span>{AGE_GATE_CONTENT.confirmLabel}</span>
                </button>
                <button
                  type="button"
                  className="gekko-age-btn gekko-age-btn-secondary"
                  onClick={handleDeny}
                >
                  <span aria-hidden="true">✕</span>
                  <span>{AGE_GATE_CONTENT.denyLabel}</span>
                </button>
              </div>
            </>
          ) : (
            <>
              <p className="gekko-age-eyebrow">ART. 25 CCYC · LEY 27.350</p>
              <h2 id={titleId} className="gekko-age-title">
                {AGE_GATE_CONTENT.deniedTitle}
              </h2>
              <p className="gekko-age-copy">{AGE_GATE_CONTENT.deniedBody}</p>

              <div className="gekko-age-actions">
                <button
                  type="button"
                  className="gekko-age-btn gekko-age-btn-primary"
                  onClick={handleExit}
                >
                  <span>{AGE_GATE_CONTENT.exitLabel}</span>
                  <span aria-hidden="true">↗</span>
                </button>
                <button
                  type="button"
                  className="gekko-age-btn gekko-age-btn-secondary"
                  onClick={() => setDenied(false)}
                >
                  <span>{AGE_GATE_CONTENT.retryLabel}</span>
                </button>
              </div>
            </>
          )}

          <p className="gekko-age-footnote">{AGE_GATE_CONTENT.footnote}</p>
        </div>
      </div>
    </dialog>
  );
}
