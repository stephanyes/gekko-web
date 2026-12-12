import { useState } from 'react';
import './ReprocannCredentialCard.css';

function DummyQrSvg() {
  return (
    <svg
      className="repro-cred-qr-svg"
      viewBox="0 0 84 84"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <rect width="84" height="84" rx="4" fill="#FFFFFF" />
      {/* Finder patterns */}
      <rect x="6" y="6" width="20" height="20" rx="2" stroke="#111827" strokeWidth="3.5" />
      <rect x="12" y="12" width="8" height="8" rx="1" fill="#111827" />
      <rect x="58" y="6" width="20" height="20" rx="2" stroke="#111827" strokeWidth="3.5" />
      <rect x="64" y="12" width="8" height="8" rx="1" fill="#111827" />
      <rect x="6" y="58" width="20" height="20" rx="2" stroke="#111827" strokeWidth="3.5" />
      <rect x="12" y="64" width="8" height="8" rx="1" fill="#111827" />
      {/* Synthetic data modules */}
      <rect x="32" y="8" width="5" height="5" fill="#111827" />
      <rect x="42" y="8" width="5" height="5" fill="#111827" />
      <rect x="48" y="14" width="5" height="5" fill="#111827" />
      <rect x="32" y="20" width="9" height="5" fill="#111827" />
      <rect x="8" y="34" width="5" height="5" fill="#111827" />
      <rect x="18" y="34" width="9" height="5" fill="#111827" />
      <rect x="32" y="32" width="6" height="6" fill="#111827" />
      <rect x="44" y="32" width="8" height="5" fill="#111827" />
      <rect x="58" y="34" width="6" height="6" fill="#111827" />
      <rect x="70" y="34" width="6" height="5" fill="#111827" />
      <rect x="10" y="44" width="8" height="5" fill="#111827" />
      <rect x="26" y="44" width="5" height="8" fill="#111827" />
      <rect x="38" y="44" width="9" height="5" fill="#111827" />
      <rect x="52" y="46" width="6" height="6" fill="#111827" />
      <rect x="64" y="44" width="12" height="5" fill="#111827" />
      <rect x="34" y="56" width="6" height="6" fill="#111827" />
      <rect x="46" y="56" width="10" height="5" fill="#111827" />
      <rect x="62" y="56" width="5" height="9" fill="#111827" />
      <rect x="72" y="56" width="6" height="6" fill="#111827" />
      <rect x="34" y="68" width="10" height="6" fill="#111827" />
      <rect x="50" y="68" width="6" height="8" fill="#111827" />
      <rect x="62" y="70" width="14" height="6" fill="#111827" />
    </svg>
  );
}

function CrestEmblemSvg({ muted = false }) {
  return (
    <svg
      width="22"
      height="26"
      viewBox="0 0 24 28"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <ellipse
        cx="12"
        cy="14.5"
        rx="8.5"
        ry="10.5"
        fill={muted ? '#CBD5E1' : '#FFFFFF'}
        fillOpacity={muted ? '0.55' : '0.25'}
        stroke={muted ? '#94A3B8' : '#FFFFFF'}
        strokeWidth="1.4"
      />
      <circle cx="12" cy="4.2" r="2.2" fill={muted ? '#94A3B8' : '#FDE047'} />
      <path
        d="M7.5 14.5h9M12 9.5v10"
        stroke={muted ? '#64748B' : '#FFFFFF'}
        strokeWidth="1.3"
        strokeLinecap="round"
      />
    </svg>
  );
}

function getStatusBanner(estado) {
  const norm = String(estado || 'APROBADO').toUpperCase();
  if (norm === 'APROBADO' || norm === 'ACTIVO' || norm === 'VIGENTE') {
    return {
      tone: 'is-valid',
      text: 'Paciente autorizado para cultivo controlado y transporte',
    };
  }
  if (norm === 'EN_PROCESO' || norm === 'PENDIENTE' || norm === 'PENDIENTE_VALIDACION') {
    return {
      tone: 'is-pending',
      text: 'Trámite en evaluación o pendiente de vinculación vigente',
    };
  }
  return {
    tone: 'is-expired',
    text: 'Credencial vencida o sin cargar — requiere actualización',
  };
}

export default function ReprocannCredentialCard({
  nombre = 'Socio Ejemplo',
  dni = '00.000.000',
  ubicacion = 'CABA / COMUNA 14 / PALERMO',
  domicilio = 'Asociación Civil Gekko · Sede registrada',
  codigoPostal = '1425',
  idTramite = '108420',
  fechaEmision = '01/12/2026',
  fechaVencimiento = '01/12/2029',
  modalidad = 'Paciente vinculado a ONG',
  estado = 'APROBADO',
  isIllustration = false,
  compact = false,
}) {
  const [side, setSide] = useState('frente');
  const statusInfo = getStatusBanner(estado);

  return (
    <div className={`repro-cred-wrap ${compact ? 'is-compact' : ''}`}>
      <div className="repro-cred-switcher" role="tablist" aria-label="Vista de credencial REPROCANN">
        <button
          type="button"
          role="tab"
          aria-selected={side === 'frente'}
          className={`repro-cred-tab ${side === 'frente' ? 'is-active' : ''}`}
          onClick={() => setSide('frente')}
        >
          Frente
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={side === 'dorso'}
          className={`repro-cred-tab ${side === 'dorso' ? 'is-active' : ''}`}
          onClick={() => setSide('dorso')}
        >
          Dorso (QR)
        </button>
      </div>

      {side === 'frente' ? (
        <article key="frente" className="repro-cred-card" aria-label="Frente de credencial REPROCANN">
          <header className="repro-cred-header">
            <div className="repro-cred-brand">
              <strong>REPROCANN</strong>
              <span>Registro del Programa Cannabis</span>
            </div>
            <div className="repro-cred-minsal">
              <CrestEmblemSvg />
              <div>
                <span>Ministerio de Salud</span>
                <strong>Argentina</strong>
              </div>
            </div>
          </header>

          <div className="repro-cred-body">
            <div className="repro-cred-row-top">
              <div className="repro-cred-field">
                <span className="repro-cred-label">Datos del Paciente</span>
                <strong className="repro-cred-name">{nombre}</strong>
              </div>
              <div className="repro-cred-field is-doc">
                <span className="repro-cred-label">Documento</span>
                <strong className="repro-cred-dni">DNI {dni}</strong>
              </div>
            </div>

            <div className="repro-cred-field">
              <span className="repro-cred-label">Lugar de cultivo</span>
              <span className="repro-cred-sublabel">Provincia / Departamento / Localidad</span>
              <strong className="repro-cred-val">{ubicacion}</strong>
            </div>

            <div className="repro-cred-row-address">
              <div className="repro-cred-field">
                <span className="repro-cred-sublabel">Calle / Nro</span>
                <strong className="repro-cred-val">{domicilio}</strong>
              </div>
              <div className="repro-cred-field">
                <span className="repro-cred-sublabel">Código Postal</span>
                <strong className="repro-cred-val">{codigoPostal}</strong>
              </div>
            </div>
          </div>

          <footer className={`repro-cred-status ${statusInfo.tone}`}>
            <span className="repro-cred-check" aria-hidden="true">
              {statusInfo.tone === 'is-valid' ? '✓' : statusInfo.tone === 'is-pending' ? '!' : '×'}
            </span>
            <span>{statusInfo.text}</span>
          </footer>
        </article>
      ) : (
        <article key="dorso" className="repro-cred-card is-back" aria-label="Dorso de credencial REPROCANN">
          <div className="repro-cred-top-accent" aria-hidden="true" />

          <div className="repro-cred-back-body">
            <div className="repro-cred-back-info">
              <div className="repro-cred-dates">
                <div>
                  <span className="repro-cred-sublabel">Id trámite</span>
                  <strong>{idTramite}</strong>
                </div>
                <div>
                  <span className="repro-cred-sublabel">Emisión</span>
                  <strong>{fechaEmision}</strong>
                </div>
                <div>
                  <span className="repro-cred-sublabel">Vencimiento</span>
                  <strong>{fechaVencimiento}</strong>
                </div>
              </div>

              <strong className="repro-cred-modality">{modalidad}</strong>
              <p className="repro-cred-legal-note">
                Vinculación formal ante Asociación Civil inscripta en el Ministerio de Salud de la Nación.
              </p>
              <span className="repro-cred-law">Ley de cannabis medicinal 27.350</span>
            </div>

            <div className="repro-cred-qr-box" title="Código QR ilustrativo de verificación">
              <DummyQrSvg />
            </div>
          </div>

          <footer className="repro-cred-back-footer">
            <div className="repro-cred-back-brand">
              <strong>REPROCANN</strong>
              <span>Registro del Programa Cannabis</span>
            </div>
            <div className="repro-cred-back-minsal">
              <CrestEmblemSvg muted />
              <div>
                <span>Ministerio de Salud</span>
                <strong>Argentina</strong>
              </div>
            </div>
          </footer>
        </article>
      )}

      {isIllustration && (
        <p className="repro-cred-disclaimer">
          Ejemplo ilustrativo de credencial oficial REPROCANN (datos ficticios).
        </p>
      )}
    </div>
  );
}
