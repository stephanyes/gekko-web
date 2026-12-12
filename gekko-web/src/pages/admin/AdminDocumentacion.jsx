import { useCallback, useEffect, useState } from 'react';
import AdminShell from '../../components/AdminShell';
import AdminDialog from '../../components/AdminDialog';
import { uploadBinaryDocument } from '../../api/client';
import { useAdmin } from '../../data/adminContext';
import {
  createGovernanceDocument,
  deleteGovernanceDocument,
  listGovernanceDocuments,
} from '../../api/governance';
import './AdminGovernance.css';

const DOC_TYPE_LABELS = {
  ESTATUTO: 'Estatuto social',
  DESIGNACIONES: 'Designaciones de autoridades (CD / Fiscalización)',
  CONSTANCIA_ARCA: 'Constancia de ARCA',
  CERTIFICADO_REPROCANN: 'Certificado REPROCANN ONG',
  REGLAMENTO_INTERNO: 'Reglamento Interno (Art. 7° y 15° inc. i)',
  INFORME_FISCALIZACION: 'Informe anual de Fiscalización (Art. 16° inc. d)',
  DDJJ_PEP: 'DDJJ PEP autoridades (Res. UIF 35/2023)',
  DESIGNACION_DIRECTOR_MEDICO: 'DDJJ Designación Director/a Médico/a firmada (Res. 1780)',
  DESIGNACION_RESP_CULTIVO: 'DDJJ Designación Resp. Técnico de Cultivo firmada (Res. 1780)',
  NOTIFICACION_GCBA_CULTIVO: 'Carta Documento / Notificación predio al GCBA (Art. 13)',
  ANTECEDENTES_PENALES: 'Certificados de Antecedentes Penales (autoridades)',
  GEOLOCALIZACION_PREDIO: 'Geolocalización predio de cultivo (Google Earth)',
  OTRO: 'Otro',
};

export function DocumentacionOngPanel({ embedded = false, initialType = '' }) {
  const { abrirDocumentoS3 } = useAdmin();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const [showForm, setShowForm] = useState(Boolean(initialType));
  const [selectedFile, setSelectedFile] = useState(null);
  const [deleteModalDoc, setDeleteModalDoc] = useState(null);
  const [deleteSubmitting, setDeleteSubmitting] = useState(false);
  const [form, setForm] = useState({
    type: initialType || 'ESTATUTO',
    title: '',
    fileUrl: '',
    validFrom: '',
    expiresAt: '',
  });

  const refresh = useCallback(async () => {
    try {
      const res = await listGovernanceDocuments();
      setData(res);
      setError('');
    } catch (err) {
      setError(err?.message || 'No se pudo cargar la documentación institucional.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    listGovernanceDocuments()
      .then((res) => {
        if (!active) return;
        setData(res);
        setError('');
      })
      .catch((err) => {
        if (!active) return;
        setError(err?.message || 'No se pudo cargar la documentación institucional.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    setError('');
    if (!selectedFile && !form.fileUrl.trim()) {
      setError('Adjuntá un archivo PDF/imagen o pegá una URL del documento.');
      return;
    }

    setUploading(true);
    try {
      let resolvedUrl = form.fileUrl.trim();
      let fileSizeKb;

      if (selectedFile) {
        const res = await uploadBinaryDocument(selectedFile, {
          tipo: 'CONTRATO_FIRMADO',
        });
        const uploadedId = res?.document?.id;
        if (!uploadedId) {
          throw new Error('No se recibió el ID del archivo subido.');
        }
        resolvedUrl = `doc:${uploadedId}`;
        fileSizeKb = Math.max(1, Math.round(selectedFile.size / 1024));
      }

      await createGovernanceDocument({
        type: form.type,
        title: form.title.trim(),
        fileUrl: resolvedUrl,
        ...(fileSizeKb ? { fileSizeKb } : {}),
        validFrom: form.validFrom || null,
        expiresAt: form.expiresAt || null,
      });
      setForm({ type: 'ESTATUTO', title: '', fileUrl: '', validFrom: '', expiresAt: '' });
      setSelectedFile(null);
      setShowForm(false);
      refresh();
    } catch (err) {
      setError(err?.message || 'No se pudo registrar el documento.');
    } finally {
      setUploading(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteModalDoc) return;
    setDeleteSubmitting(true);
    setError('');
    try {
      await deleteGovernanceDocument(deleteModalDoc.id);
      setDeleteModalDoc(null);
      refresh();
    } catch (err) {
      setError(err?.message || 'No se pudo eliminar el documento.');
    } finally {
      setDeleteSubmitting(false);
    }
  };

  const content = (
    <div className={embedded ? '' : 'gov-wrap'} style={embedded ? { display: 'flex', flexDirection: 'column', gap: '1.15rem' } : undefined}>
      <header className="gov-header">
        <div>
          {embedded ? (
            <h2 className="admin-card-title" style={{ margin: 0 }}>
              Documentación Institucional ONG
            </h2>
          ) : (
            <h1>Documentación Institucional</h1>
          )}
          <p className="gov-subtitle">
            {data?.missingRequired?.length
              ? `${data.missingRequired.length} sin documento vigente`
              : 'Todos los documentos obligatorios vigentes'}{' '}
            · Estatuto, Designaciones, ARCA, REPROCANN, Reglamento Interno, Informe de Fiscalización y DDJJ PEP.
          </p>
        </div>
          <div className="gov-actions">
            <button
              type="button"
              className="gov-btn gov-btn-primary"
              onClick={() => setShowForm((v) => !v)}
            >
              {showForm ? 'Cerrar' : '+ Subir documento'}
            </button>
          </div>
        </header>

        {error && <div className="gov-alert-banner is-error">{error}</div>}

        {data?.missingRequired?.length > 0 && (
          <div className="gov-alert-banner">
            <strong>Sin documento vigente:</strong>{' '}
            {data.missingRequired.map((m) => m.label).join(' · ')}.
          </div>
        )}

        {showForm && (
          <form className="gov-card" onSubmit={handleCreate}>
            <h3 className="gov-card-title">Registrar documento institucional</h3>
            <div className="gov-form-grid">
              <div className="gov-field">
                <label>Tipo *</label>
                <select
                  value={form.type}
                  onChange={(e) => setForm({ ...form, type: e.target.value })}
                >
                  {Object.entries(DOC_TYPE_LABELS).map(([k, label]) => (
                    <option key={k} value={k}>
                      {label}
                    </option>
                  ))}
                </select>
              </div>
              <div className="gov-field">
                <label>Título del documento *</label>
                <input
                  required
                  placeholder="Ej. Estatuto social, texto ordenado (Escritura N° 316)"
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                />
              </div>
              <div className="gov-field">
                <label>Subir archivo PDF o imagen (máx. 10 MB)</label>
                <input
                  type="file"
                  accept=".pdf,application/pdf,image/jpeg,image/png,image/webp"
                  onChange={(e) => {
                    const file = e.target.files?.[0] || null;
                    setSelectedFile(file);
                    if (file && !form.title.trim()) {
                      setForm((prev) => ({
                        ...prev,
                        title: file.name.replace(/\.[^.]+$/, ''),
                      }));
                    }
                  }}
                />
                {selectedFile && (
                  <span className="gov-kpi-note">
                    Archivo listo: {selectedFile.name} ({Math.max(1, Math.round(selectedFile.size / 1024))} KB)
                  </span>
                )}
              </div>
              <div className="gov-field">
                <label>O pegar URL externa (Google Drive / Storage)</label>
                <input
                  placeholder="https://drive.google.com/... (opcional si subiste archivo)"
                  value={form.fileUrl}
                  disabled={Boolean(selectedFile)}
                  onChange={(e) => setForm({ ...form, fileUrl: e.target.value })}
                />
              </div>
              <div className="gov-field">
                <label>Vigente desde</label>
                <input
                  type="date"
                  value={form.validFrom}
                  onChange={(e) => setForm({ ...form, validFrom: e.target.value })}
                />
              </div>
              <div className="gov-field">
                <label>Vence el</label>
                <input
                  type="date"
                  value={form.expiresAt}
                  onChange={(e) => setForm({ ...form, expiresAt: e.target.value })}
                />
              </div>
            </div>
            <div className="gov-actions">
              <button type="submit" className="gov-btn gov-btn-primary" disabled={uploading}>
                {uploading ? 'Subiendo archivo...' : 'Guardar documento'}
              </button>
            </div>
          </form>
        )}

        <section className="gov-card">
          {loading ? (
            <p className="gov-kpi-note">Cargando repositorio...</p>
          ) : !data?.documents?.length ? (
            <p className="gov-kpi-note">
              Aún no cargaste documentos institucionales. Subí el Estatuto, Designaciones y
              Constancia de ARCA para tener todo centralizado.
            </p>
          ) : (
            <div className="gov-table-wrap">
              <table className="gov-table">
                <thead>
                  <tr>
                    <th>Tipo</th>
                    <th>Documento</th>
                    <th>Vigencia</th>
                    <th>Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {data.documents.map((doc) => (
                    <tr key={doc.id}>
                      <td>
                        <strong>{DOC_TYPE_LABELS[doc.type] || doc.type}</strong>
                      </td>
                      <td>
                        <div>
                          <strong>{doc.title}</strong>{' '}
                          {doc.expired && <span className="gov-badge gov-badge-danger">VENCIDO</span>}
                        </div>
                        <div className="gov-kpi-note">
                          Subido el {new Date(doc.createdAt).toLocaleDateString('es-AR')}
                          {doc.uploadedByEmail ? ` · por ${doc.uploadedByEmail}` : ''}
                        </div>
                      </td>
                      <td>
                        {doc.validFrom ? `desde ${doc.validFrom}` : '—'}
                        {doc.expiresAt ? ` · vence ${doc.expiresAt}` : ''}
                      </td>
                      <td>
                        <div className="gov-actions">
                          {doc.fileUrl?.startsWith('doc:') ? (
                            <button
                              type="button"
                              className="gov-btn"
                              onClick={() => abrirDocumentoS3(doc.fileUrl.slice(4))}
                            >
                              Ver / Descargar
                            </button>
                          ) : (
                            <a
                              href={doc.fileUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="gov-btn"
                            >
                              Ver / Descargar
                            </a>
                          )}
                          <button
                            type="button"
                            className="gov-btn gov-btn-danger"
                            onClick={() => setDeleteModalDoc(doc)}
                          >
                            Eliminar
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <AdminDialog
          open={Boolean(deleteModalDoc)}
          onClose={() => !deleteSubmitting && setDeleteModalDoc(null)}
          title="Eliminar Documento del Repositorio"
        >
          {deleteModalDoc && (
            <div className="admin-form-grid">
              <div className="admin-danger-callout admin-field-full">
                <strong>¿Eliminar este documento institucional del repositorio?</strong>
                <p style={{ margin: '6px 0 0' }}>{deleteModalDoc.title}</p>
              </div>
              <div className="admin-dialog-actions">
                <button
                  type="button"
                  className="admin-btn admin-btn-outline"
                  disabled={deleteSubmitting}
                  onClick={() => setDeleteModalDoc(null)}
                >
                  Cancelar
                </button>
                <button
                  type="button"
                  className="admin-btn admin-btn-primary"
                  disabled={deleteSubmitting}
                  onClick={handleConfirmDelete}
                >
                  {deleteSubmitting ? 'Eliminando...' : 'Sí, eliminar documento'}
                </button>
              </div>
            </div>
          )}
        </AdminDialog>
      </div>
  );

  if (embedded) return content;
  return <AdminShell>{content}</AdminShell>;
}

export default function AdminDocumentacion() {
  return <DocumentacionOngPanel embedded={false} />;
}
