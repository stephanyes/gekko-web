import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import AdminShell from '../../components/AdminShell';
import AdminDialog from '../../components/AdminDialog';
import AdminPagination from '../../components/AdminPagination';
import { useAdmin } from '../../data/adminContext';

const DOCS_PER_PAGE = 5;

const ESTADO_META = {
  GENERADO: { label: 'GENERADO', cls: 'admin-pill-cream' },
  ENVIADO: { label: 'ENVIADO', cls: 'admin-pill-warn' },
  FIRMADO: { label: 'FIRMADO', cls: 'admin-pill-blue' },
  ARCHIVADO: { label: 'ARCHIVADO ✔', cls: 'admin-pill-green' },
};

export default function AdminContratos() {
  const {
    socios,
    contratosDelegaciones,
    generarDocumentoLegal,
    marcarDocumentoEnviado,
    subirFirmaDocumento,
    archivarDocumento,
    notify,
  } = useAdmin();

  const [filtro, setFiltro] = useState('TODOS');
  const [paginaDocs, setPaginaDocs] = useState(1);
  const [modalGenerarOpen, setModalGenerarOpen] = useState(false);
  const [modalClubOpen, setModalClubOpen] = useState(false);

  const [genForm, setGenForm] = useState({
    socioId: socios[0]?.id || 'GK-0142',
    tipo: 'CONTRATO_ASOCIATIVO',
  });

  const [clubForm, setClubForm] = useState({
    docId: '',
    socioId: socios[0]?.id || 'GK-0142',
    tipo: 'CONTRATO_ASOCIATIVO',
    archivoNombre: '',
  });

  const docsFiltrados = useMemo(() => {
    return contratosDelegaciones.filter((d) => {
      if (filtro === 'CONTRATOS') return d.tipo === 'CONTRATO_ASOCIATIVO';
      if (filtro === 'DELEGACIONES') return d.tipo === 'DELEGACION_CULTIVO';
      if (filtro === 'PENDIENTES') return d.estado === 'GENERADO' || d.estado === 'ENVIADO';
      if (filtro === 'CLUB') return d.origenFirma === 'PRESENCIAL_CLUB';
      return true;
    });
  }, [contratosDelegaciones, filtro]);

  const pagDocsSegura = Math.min(paginaDocs, Math.max(1, Math.ceil(docsFiltrados.length / DOCS_PER_PAGE)));
  const docsPaginados = docsFiltrados.slice((pagDocsSegura - 1) * DOCS_PER_PAGE, pagDocsSegura * DOCS_PER_PAGE);

  const abrirSubidaClub = (doc = null) => {
    if (doc) {
      setClubForm({
        docId: doc.id,
        socioId: doc.socioId,
        tipo: doc.tipo,
        archivoNombre: '',
      });
    } else {
      setClubForm({
        docId: '',
        socioId: socios[0]?.id || 'GK-0142',
        tipo: 'CONTRATO_ASOCIATIVO',
        archivoNombre: '',
      });
    }
    setModalClubOpen(true);
  };

  const handleGenerarSubmit = (e) => {
    e.preventDefault();
    generarDocumentoLegal(genForm);
    setModalGenerarOpen(false);
  };

  const handleClubSubmit = (e) => {
    e.preventDefault();
    subirFirmaDocumento({
      docId: clubForm.docId || null,
      socioId: clubForm.socioId,
      tipo: clubForm.tipo,
      archivoNombre: clubForm.archivoNombre,
      origenFirma: 'PRESENCIAL_CLUB',
    });
    setModalClubOpen(false);
  };

  return (
    <AdminShell>
      <section className="admin-banner">
        <div className="admin-banner-info">
          <Link to="/admin" className="admin-breadcrumb">
            ← Volver al Padrón
          </Link>
          <h1 className="admin-title">Contratos Asociativos y Delegaciones de Cultivo</h1>
          <p className="admin-subtitle">
            Numeración correlativa, envío digital al paciente, carga presencial en el club y log de auditoría inmutable.
          </p>
        </div>
        <div className="admin-banner-actions">
          <Link to="/admin/auditoria" className="admin-btn admin-btn-outline">
            Ver Auditoría →
          </Link>
          <button type="button" className="admin-btn admin-btn-amber" onClick={() => abrirSubidaClub(null)}>
            + Subir firmado en el Club
          </button>
          <button type="button" className="admin-btn admin-btn-primary" onClick={() => setModalGenerarOpen(true)}>
            + Generar Contrato / Delegación
          </button>
        </div>
      </section>

      <section className="admin-card" aria-labelledby="contratos-list-title">
          <div className="admin-card-head">
            <div>
              <h2 id="contratos-list-title" className="admin-card-title">
                Documentos emitidos y cargas presenciales ({docsFiltrados.length})
              </h2>
            </div>
            <div className="admin-tabs" role="group" aria-label="Filtrar contratos y delegaciones">
              {[
                { id: 'TODOS', label: 'Todos' },
                { id: 'CONTRATOS', label: 'Contratos' },
                { id: 'DELEGACIONES', label: 'Delegaciones' },
                { id: 'PENDIENTES', label: 'Sin firmar' },
                { id: 'CLUB', label: 'Firmados en Club' },
              ].map((t) => (
                <button
                  key={t.id}
                  type="button"
                  className="admin-tab-btn"
                  aria-pressed={filtro === t.id}
                  onClick={() => {
                    setFiltro(t.id);
                    setPaginaDocs(1);
                  }}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {docsPaginados.map((doc) => {
              const meta = ESTADO_META[doc.estado] || ESTADO_META.GENERADO;
              const tipoNombre =
                doc.tipo === 'CONTRATO_ASOCIATIVO' ? 'Contrato Asociativo' : 'Delegación de Cultivo';
              return (
                <article key={doc.id} className="admin-row-card">
                  <div>
                    <span className="admin-cell-main">
                      {doc.numeroCorrelativo} • {tipoNombre}
                    </span>
                    <span className="admin-cell-sub">
                      Paciente: {doc.socioNombre} (#{doc.socioId}) • {doc.presidenteOng} • {doc.estudioJuridico}
                    </span>
                    <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 8 }}>
                      <span className={`admin-pill ${meta.cls}`}>{meta.label}</span>
                      {doc.origenFirma === 'PRESENCIAL_CLUB' && (
                        <span className="admin-pill admin-pill-warn">Firmado presencial en Club</span>
                      )}
                      {doc.origenFirma === 'REMOTO_PORTAL' && (
                        <span className="admin-pill admin-pill-cream">Subido desde Portal</span>
                      )}
                      {doc.archivoFirmado && (
                        <span className="admin-cell-sub" style={{ alignSelf: 'center', marginTop: 0 }}>
                          Archivo: {doc.archivoFirmado}
                        </span>
                      )}
                    </div>
                  </div>

                  <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                    {doc.estado === 'GENERADO' && (
                      <button
                        type="button"
                        className="admin-btn admin-btn-outline admin-btn-sm"
                        onClick={() => marcarDocumentoEnviado(doc.id)}
                      >
                        Enviar al Portal
                      </button>
                    )}
                    {(doc.estado === 'GENERADO' || doc.estado === 'ENVIADO') && (
                      <button
                        type="button"
                        className="admin-btn admin-btn-amber admin-btn-sm"
                        onClick={() => abrirSubidaClub(doc)}
                      >
                        Subir foto/PDF Club
                      </button>
                    )}
                    {doc.estado === 'FIRMADO' && (
                      <button
                        type="button"
                        className="admin-btn admin-btn-primary admin-btn-sm"
                        onClick={() => archivarDocumento(doc.id)}
                      >
                        Archivar documento
                      </button>
                    )}
                    <button
                      type="button"
                      className="admin-btn admin-btn-outline admin-btn-sm"
                      onClick={() => notify(`Abriendo ${doc.archivoFirmado || doc.archivoGenerado}...`)}
                    >
                      Ver PDF
                    </button>
                  </div>
                </article>
              );
            })}
          </div>

          <AdminPagination
            totalItems={docsFiltrados.length}
            pageSize={DOCS_PER_PAGE}
            currentPage={pagDocsSegura}
            onPageChange={setPaginaDocs}
            itemLabel="documentos"
          />

          <div className="admin-club-dropzone">
            <div className="admin-club-dropzone-copy">
              <span className="admin-eyebrow" style={{ marginBottom: 0 }}>
                Escaneo / Firma presencial en sede
              </span>
              <strong style={{ fontSize: '0.96rem', color: 'var(--ink)' }}>
                ¿El socio firmó en papel en el club?
              </strong>
              <span className="admin-cell-sub">
                Subí la foto o PDF escaneado directamente acá para generar correlativo o cerrar un documento enviado, actualizando su semáforo al instante.
              </span>
            </div>
            <button type="button" className="admin-btn admin-btn-dark" onClick={() => abrirSubidaClub(null)}>
              Subir Foto / PDF Firmado
            </button>
          </div>
        </section>

      <footer className="admin-footer-legal-strip">
        <span>Contratos asociativos y delegaciones con numeración correlativa sin papel</span>
        <span>
          Asesoría Jurídica:{' '}
          <a href="https://palominoyasociados.com.ar/" target="_blank" rel="noopener noreferrer">
            Palomino y Asociados ↗
          </a>
        </span>
      </footer>

      <AdminDialog
        open={modalGenerarOpen}
        onClose={() => setModalGenerarOpen(false)}
        title="Generar Documento Correlativo"
      >
        <form onSubmit={handleGenerarSubmit} className="admin-form-grid">
          <div className="admin-field admin-field-full">
            <label htmlFor="gen-socio" className="admin-label">
              Paciente / Socio *
            </label>
            <select
              id="gen-socio"
              className="admin-select"
              value={genForm.socioId}
              onChange={(e) => setGenForm((p) => ({ ...p, socioId: e.target.value }))}
            >
              {socios.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.nombre} (#{s.id} • DNI {s.dni})
                </option>
              ))}
            </select>
          </div>
          <div className="admin-field admin-field-full">
            <label htmlFor="gen-tipo" className="admin-label">
              Tipo de documento legal *
            </label>
            <select
              id="gen-tipo"
              className="admin-select"
              value={genForm.tipo}
              onChange={(e) => setGenForm((p) => ({ ...p, tipo: e.target.value }))}
            >
              <option value="CONTRATO_ASOCIATIVO">Contrato Asociativo (Paciente ↔ ONG)</option>
              <option value="DELEGACION_CULTIVO">Delegación de Cultivo (REPROCANN)</option>
            </select>
          </div>
          <div className="admin-info-box admin-field-full">
            <span className="admin-info-lbl">Prellenado automático</span>
            <span className="admin-info-sub">
              Se genera con datos del socio, datos del presidente de Gekko (Mateo Villalba) y cláusulas revisadas por Palomino y Asociados.
            </span>
          </div>
          <div className="admin-dialog-actions">
            <button
              type="button"
              className="admin-btn admin-btn-outline"
              onClick={() => setModalGenerarOpen(false)}
            >
              Cancelar
            </button>
            <button type="submit" className="admin-btn admin-btn-primary">
              Generar PDF Correlativo
            </button>
          </div>
        </form>
      </AdminDialog>

      <AdminDialog
        open={modalClubOpen}
        onClose={() => setModalClubOpen(false)}
        title="Subir Documento Firmado en el Club"
      >
        <form onSubmit={handleClubSubmit} className="admin-form-grid">
          {!clubForm.docId && (
            <>
              <div className="admin-field">
                <label htmlFor="club-socio" className="admin-label">
                  Paciente / Socio *
                </label>
                <select
                  id="club-socio"
                  className="admin-select"
                  value={clubForm.socioId}
                  onChange={(e) => setClubForm((p) => ({ ...p, socioId: e.target.value }))}
                >
                  {socios.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.nombre} (#{s.id})
                    </option>
                  ))}
                </select>
              </div>
              <div className="admin-field">
                <label htmlFor="club-tipo" className="admin-label">
                  Tipo de documento *
                </label>
                <select
                  id="club-tipo"
                  className="admin-select"
                  value={clubForm.tipo}
                  onChange={(e) => setClubForm((p) => ({ ...p, tipo: e.target.value }))}
                >
                  <option value="CONTRATO_ASOCIATIVO">Contrato Asociativo</option>
                  <option value="DELEGACION_CULTIVO">Delegación de Cultivo</option>
                </select>
              </div>
            </>
          )}
          <div className="admin-field admin-field-full">
            <label htmlFor="club-file" className="admin-label">
              Foto o PDF firmado presencialmente *
            </label>
            <input
              id="club-file"
              type="file"
              accept=".pdf,image/*"
              className="admin-input"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) {
                  setClubForm((p) => ({ ...p, archivoNombre: file.name }));
                }
              }}
            />
            {clubForm.archivoNombre && (
              <span className="admin-cell-sub">Archivo listo: {clubForm.archivoNombre}</span>
            )}
          </div>
          <div className="admin-dialog-actions">
            <button type="button" className="admin-btn admin-btn-outline" onClick={() => setModalClubOpen(false)}>
              Cancelar
            </button>
            <button type="submit" className="admin-btn admin-btn-dark">
              Registrar Firma Presencial
            </button>
          </div>
        </form>
      </AdminDialog>
    </AdminShell>
  );
}
