import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { publicApi } from '../api/endpoints';
import { ShieldLegalIcon } from '../components/GekkoIcons';
import './Asociarse.css';
import './portal/Portal.css';

export default function VerificarQr() {
  const [searchParams, setSearchParams] = useSearchParams();
  const activeToken = (searchParams.get('t') || searchParams.get('token') || '').trim();
  const [inputToken, setInputToken] = useState(activeToken);
  const [verificationState, setVerificationState] = useState({
    token: '',
    result: null,
    errorMsg: '',
  });

  useEffect(() => {
    if (!activeToken) return;
    let active = true;
    publicApi
      .verificarQr(activeToken)
      .then((data) => {
        if (active) {
          setVerificationState({ token: activeToken, result: data, errorMsg: '' });
        }
      })
      .catch((err) => {
        if (active) {
          setVerificationState({
            token: activeToken,
            result: null,
            errorMsg:
              err?.message ||
              'El código QR no es válido o su firma criptográfica fue adulterada.',
          });
        }
      });
    return () => {
      active = false;
    };
  }, [activeToken]);

  const loading = Boolean(activeToken) && verificationState.token !== activeToken;
  const result = verificationState.token === activeToken ? verificationState.result : null;
  const errorMsg = verificationState.token === activeToken ? verificationState.errorMsg : '';

  const handleManualVerify = (e) => {
    e.preventDefault();
    const cleaned = inputToken.trim();
    if (!cleaned) return;
    setSearchParams({ t: cleaned });
  };

  return (
    <main className="portal-auth-main">
      <div className="admissions-container">
        <div className="portal-auth-grid">
          <section className="admissions-copy portal-auth-copy">
            <div className="admissions-eyebrow">
              <ShieldLegalIcon size={16} body="#D4A359" detail="#1A382B" />
              <span className="eyebrow-text">VERIFICACIÓN QR • LEY 27.350</span>
            </div>

            <h1 className="admissions-headline">
              Validación criptográfica <span className="headline-accent">en tiempo real.</span>
            </h1>

            <p className="admissions-paragraph">
              Verificá la autenticidad de remitos de traslado, credenciales de asociados y lotes cromatográficos emitidos por Gekko Club Social (Asociación Civil sin fines de lucro).
            </p>

            <div className="admissions-steps">
              <div className="step-card">
                <div className="step-content">
                  <h3>Privacidad Ley 25.326 garantizada</h3>
                  <p>
                    Esta consulta pública valida firma HMAC-SHA256 y estado vigente sin exponer nombres, DNI, domicilios ni información médica.
                  </p>
                </div>
              </div>
            </div>
          </section>

          <section className="admissions-form-section" aria-label="Resultado de verificación QR">
            <div className="form-card portal-auth-card">
              <div className="form-header">
                <h2 className="form-header-title">Estado del Código QR</h2>
                <span className="form-header-pill">
                  {loading ? 'VERIFICANDO...' : result?.valido ? 'VÁLIDO' : 'CONSULTA'}
                </span>
              </div>

              {loading && (
                <p style={{ color: 'var(--ink-muted)', margin: '0.5rem 0 1rem' }}>
                  Validando firma criptográfica contra el registro institucional...
                </p>
              )}

              {!loading && errorMsg && (
                <div
                  role="alert"
                  style={{
                    padding: '1rem',
                    borderRadius: '12px',
                    background: 'rgba(185, 28, 28, 0.12)',
                    border: '1px solid rgba(185, 28, 28, 0.35)',
                    color: 'var(--status-danger, #b91c1c)',
                    marginBottom: '1rem',
                  }}
                >
                  <strong>QR no verificado:</strong> {errorMsg}
                </div>
              )}

              {!loading && result?.valido && (
                <div
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '0.75rem',
                    padding: '1rem',
                    borderRadius: '12px',
                    background: 'rgba(13, 138, 94, 0.1)',
                    border: '1px solid rgba(13, 138, 94, 0.35)',
                    marginBottom: '1rem',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                    <strong style={{ color: 'var(--ink-main)' }}>
                      ✔ Firma HMAC-SHA256 auténtica ({result.tipo})
                    </strong>
                    <span className="form-header-pill">{result.marcoLegal}</span>
                  </div>
                  <div style={{ fontSize: '0.88rem', color: 'var(--ink-muted)' }}>
                    Entidad emisora: <strong>{result.organizacion}</strong>
                  </div>

                  {result.tipo === 'REMITO' && (
                    <div style={{ display: 'grid', gap: '0.4rem', fontSize: '0.9rem' }}>
                      <div><strong>Remito:</strong> {result.remito} · <strong>Precinto:</strong> {result.precinto}</div>
                      <div><strong>Estado:</strong> {result.estado} · <strong>Modalidad:</strong> {result.modalidad}</div>
                      <div>
                        <strong>Traslado:</strong> {result.totalGramos} g flores / {result.totalDerivados} derivados{' '}
                        ({result.dentroTopeLegal40g ? 'Dentro de tope 40 g Ley 27.350' : 'Supera tope'})
                      </div>
                      <div>
                        <strong>REPROCANN asociado:</strong>{' '}
                        {result.reprocannVigente ? 'Vigente y aprobado' : 'No vigente'}
                      </div>
                      {Array.isArray(result.items) && result.items.length > 0 && (
                        <ul style={{ margin: '0.25rem 0 0 1.1rem', padding: 0 }}>
                          {result.items.map((item, idx) => (
                            <li key={`${item.loteCodigo}-${idx}`}>
                              {item.cantidad} {item.unidad} — {item.genetica} ({item.loteCodigo})
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  )}

                  {result.tipo === 'CREDENCIAL' && (
                    <div style={{ display: 'grid', gap: '0.4rem', fontSize: '0.9rem' }}>
                      <div><strong>Legajo asociado:</strong> #{result.socioId}</div>
                      <div>
                        <strong>Membresía:</strong> {result.estadoMembresia} · <strong>Semáforo:</strong> {result.semaforoEstado}
                      </div>
                      <div>
                        <strong>REPROCANN:</strong>{' '}
                        {result.reprocann
                          ? `${result.reprocann.estado} (${result.reprocann.vigente ? 'Vigente' : 'Vencido'} hasta ${result.reprocann.venceEl})`
                          : 'Sin certificado cargado'}
                      </div>
                    </div>
                  )}

                  {result.tipo === 'LOTE' && (
                    <div style={{ display: 'grid', gap: '0.4rem', fontSize: '0.9rem' }}>
                      <div><strong>Lote:</strong> {result.codigo} · <strong>Ensayo:</strong> {result.ensayo}</div>
                      <div><strong>Genética:</strong> {result.genetica} ({result.tipoGenetica})</div>
                      <div><strong>Ratio:</strong> {result.ratioPerfil} · <strong>Curado:</strong> {result.fechaCurado}</div>
                      <div>
                        <strong>Perfil:</strong> THC {result.cannabinoides?.thc} · CBD {result.cannabinoides?.cbd} · CBG {result.cannabinoides?.cbg} · Terpenos {result.cannabinoides?.terpenos}
                      </div>
                      <div><strong>COA Laboratorio:</strong> {result.coaDisponible ? 'Disponible' : 'Pendiente'}</div>
                    </div>
                  )}
                </div>
              )}

              <form className="admissions-form" onSubmit={handleManualVerify}>
                <div className="form-group">
                  <label htmlFor="qr-token-input" className="form-label">
                    TOKEN O URL DE QR A VERIFICAR
                  </label>
                  <input
                    id="qr-token-input"
                    name="token"
                    type="text"
                    className="form-input"
                    spellCheck={false}
                    placeholder="Pegá el token v1... o la URL escaneada"
                    value={inputToken}
                    onChange={(e) => setInputToken(e.target.value)}
                  />
                </div>
                <div className="form-footer">
                  <Link to="/" className="portal-inline-link">
                    ← Volver al inicio
                  </Link>
                  <button type="submit" className="pill-btn pill-primary form-submit-btn">
                    VERIFICAR QR
                  </button>
                </div>
              </form>
            </div>
          </section>
        </div>
      </div>
    </main>
  );
}
