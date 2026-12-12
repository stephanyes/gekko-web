import { useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import PortalShell from '../../components/PortalShell';
import { useAdmin } from '../../data/adminContext';

const DOC_TYPE_LABELS = {
  CONTRATO_ASOCIATIVO: 'Contrato Asociativo',
  DELEGACION_CULTIVO: 'Delegación de Cultivo',
};

const DOC_STATUS_META = {
  GENERADO: { label: 'LISTO PARA FIRMAR', cls: 'admin-pill-warn', pending: true },
  ENVIADO: { label: 'ENVIADO • FALTA FIRMA', cls: 'admin-pill-warn', pending: true },
  FIRMADO: { label: 'FIRMADO ✓', cls: 'admin-pill-green', pending: false },
  ARCHIVADO: { label: 'ARCHIVADO ✓', cls: 'admin-pill-green', pending: false },
};

export default function PortalDocumentos() {
  const {
    socioActual,
    contratosDelegaciones,
    getSemaforoSocio,
    subirFirmaDocumento,
    abrirContratoPdf,
    simularCuentaNueva,
    notify,
  } = useAdmin();
  const [archivosPorDoc, setArchivosPorDoc] = useState({});
  const inputRefs = useRef({});

  const misDocumentos = useMemo(
    () => (simularCuentaNueva ? [] : contratosDelegaciones.filter((d) => d.socioId === socioActual.id)),
    [contratosDelegaciones, socioActual.id, simularCuentaNueva]
  );

  const semaforo = simularCuentaNueva ? 'PENDIENTE' : getSemaforoSocio(socioActual.id);
  const pendientes = misDocumentos.filter((d) => d.estado === 'GENERADO' || d.estado === 'ENVIADO');

  const handleArchivoChange = (docId, file) => {
    setArchivosPorDoc((prev) => ({
      ...prev,
      [docId]: file ? { name: file.name, file } : null,
    }));
  };

  const handleEnviarFirma = async (doc) => {
    const selected = archivosPorDoc[doc.id];
    if (!selected?.file) {
      notify('Seleccioná primero la foto o PDF firmado antes de enviar.', 'warning');
      return;
    }
    await subirFirmaDocumento({
      docId: doc.id,
      socioId: socioActual.id,
      tipo: doc.tipo,
      archivoNombre: selected.name,
      archivoFile: selected.file,
      origenFirma: 'REMOTO_PORTAL',
    });
    setArchivosPorDoc((prev) => ({ ...prev, [doc.id]: null }));
    if (inputRefs.current[doc.id]) {
      inputRefs.current[doc.id].value = '';
    }
  };

  return (
    <PortalShell>
      <section className="admin-banner">
        <div className="admin-banner-info">
          <Link to="/portal/resumen" className="admin-breadcrumb">
            ← Volver a Mi Cuenta
          </Link>
          <span className="portal-eyebrow">DOCUMENTACIÓN ASOCIATIVA SIN PAPEL</span>
          <div className="admin-title-row">
            <h1 className="admin-title">Contratos y Delegaciones</h1>
            <span
              className={`admin-pill ${
                semaforo === 'ACTIVO'
                  ? 'admin-pill-green'
                  : semaforo === 'PENDIENTE'
                    ? 'admin-pill-warn'
                    : 'admin-pill-danger'
              }`}
            >
              Semáforo: {semaforo}
            </span>
          </div>
          <p className="admin-subtitle">
            Descargá el documento prellenado, firmalo y subí foto o PDF para completar tu legajo asociativo.
          </p>
        </div>
      </section>

      {misDocumentos.length === 0 ? (
        <section className="admin-card">
          <div className="admin-empty-state">
            <span className="admin-empty-state-title">Sin documentos generados todavía</span>
            <span className="admin-empty-state-desc">
              Cuando Administración genere tu Contrato Asociativo y Delegación de Cultivo aparecerán acá para descargar y firmar.
            </span>
          </div>
        </section>
      ) : (
        <div className="admin-grid-2">
          {misDocumentos.map((doc) => {
            const meta = DOC_STATUS_META[doc.estado] || DOC_STATUS_META.ENVIADO;
            const tipoLabel = DOC_TYPE_LABELS[doc.tipo] || doc.tipo;
            const archivoSeleccionado = archivosPorDoc[doc.id]?.name || '';

            return (
              <article
                key={doc.id}
                className={`portal-doc-card ${meta.pending ? 'is-pending' : ''}`}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                  <span className={`admin-pill ${meta.cls}`}>{meta.label}</span>
                  <span className="admin-cell-sub">Actualizado: {doc.updatedAt}</span>
                </div>

                <div>
                  <h2 className="admin-card-title" style={{ fontSize: '1.08rem' }}>
                    {tipoLabel} {doc.numeroCorrelativo}
                  </h2>
                  <p className="admin-cell-sub" style={{ marginTop: 4 }}>
                    {meta.pending
                      ? `Incluye datos de ${doc.presidenteOng} y respaldo jurídico ${doc.estudioJuridico}.`
                      : `Firmado y vinculado en tu legajo • ${doc.archivoFirmado || doc.archivoGenerado}`}
                  </p>
                </div>

                {meta.pending ? (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                    <button
                      type="button"
                      className="admin-btn admin-btn-outline"
                      onClick={() =>
                        abrirContratoPdf(doc.id, { inline: false, version: 'generado' })
                      }
                    >
                      1. Descargar PDF para firmar
                    </button>

                    <div className="admin-field">
                      <label htmlFor={`firma-file-${doc.id}`} className="admin-label">
                        2. Subir foto o PDF firmado
                      </label>
                      <input
                        ref={(el) => {
                          inputRefs.current[doc.id] = el;
                        }}
                        id={`firma-file-${doc.id}`}
                        type="file"
                        accept=".pdf,image/*"
                        className="admin-input"
                        onChange={(e) => handleArchivoChange(doc.id, e.target.files?.[0])}
                      />
                    </div>

                    <button
                      type="button"
                      className="admin-btn portal-btn-forest"
                      onClick={() => handleEnviarFirma(doc)}
                    >
                      {archivoSeleccionado ? `Guardar y enviar (${archivoSeleccionado}) →` : 'Guardar y enviar firma →'}
                    </button>
                  </div>
                ) : (
                  <div className="portal-doc-actions">
                    <button
                      type="button"
                      className="admin-btn admin-btn-outline"
                      onClick={() =>
                        abrirContratoPdf(doc.id, { inline: true, version: 'firmado' })
                      }
                    >
                      Ver documento firmado (PDF)
                    </button>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}

      {pendientes.length === 0 && misDocumentos.length > 0 && (
        <section className="admin-card" style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
          <div>
            <span className="admin-cell-main">Tu documentación asociativa está completa</span>
            <span className="admin-cell-sub">
              Todos tus documentos figuran firmados o archivados bajo respaldo de Palomino y Asociados.
            </span>
          </div>
          <Link to="/portal/dispensario" className="admin-btn portal-btn-forest admin-btn-sm">
            Ir al Dispensario →
          </Link>
        </section>
      )}
    </PortalShell>
  );
}
