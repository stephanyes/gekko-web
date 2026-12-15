import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import AdminShell from '../../components/AdminShell';
import AdminDialog from '../../components/AdminDialog';
import AdminPagination from '../../components/AdminPagination';
import { useAdmin } from '../../data/adminContext';
import { RES_1780_CHECKLIST } from '../../data/res1780Templates';
import {
  listGovernanceAuthorities,
  listGovernanceDocuments,
  listGovernanceRes1780Checklist,
  toggleGovernanceRes1780ChecklistItem,
} from '../../api/governance';
import { LEGAL_DOC_MODELS, printLegalDocModel } from '../../data/legalDocModels';
import { DocumentacionOngPanel } from './AdminDocumentacion';
import StatuteGuidePanel from '../../components/StatuteGuidePanel';

const DOCS_PER_PAGE = 5;
const LEGACY_RES1780_STORAGE_KEY = 'gekko-res1780-checklist-v1';

function readLegacyChecklistState() {
  try {
    const raw = localStorage.getItem(LEGACY_RES1780_STORAGE_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

const RES1780_DOC_CONFIG = {
  'estatuto-ong': {
    docType: 'ESTATUTO',
    uploadLabel: '+ Cargar estatuto',
    manageLabel: 'Sumar / Ver estatuto',
  },
  'antecedentes-penales': {
    docType: 'ANTECEDENTES_PENALES',
    uploadLabel: '+ Cargar certificados / Drive',
    manageLabel: '+ Sumar certificado / Ver',
  },
  'director-medico': {
    docType: 'DESIGNACION_DIRECTOR_MEDICO',
    uploadLabel: '+ Subir DDJJ firmada',
    manageLabel: 'Actualizar DDJJ / Ver',
  },
  'responsable-cultivo': {
    docType: 'DESIGNACION_RESP_CULTIVO',
    uploadLabel: '+ Subir DDJJ firmada',
    manageLabel: 'Actualizar DDJJ / Ver',
  },
  'geolocalizacion-predio': {
    docType: 'GEOLOCALIZACION_PREDIO',
    uploadLabel: '+ Cargar captura / Drive',
    manageLabel: 'Actualizar captura / Ver',
  },
  'notificacion-municipal': {
    docType: 'NOTIFICACION_GCBA_CULTIVO',
    uploadLabel: '+ Cargar constancia',
    manageLabel: 'Actualizar constancia / Ver',
  },
};

const ESTADO_META = {
  GENERADO: { label: 'GENERADO', cls: 'admin-pill-cream' },
  ENVIADO: { label: 'ENVIADO', cls: 'admin-pill-warn' },
  FIRMADO: { label: 'FIRMADO', cls: 'admin-pill-blue' },
  ARCHIVADO: { label: 'ARCHIVADO ✔', cls: 'admin-pill-green' },
};

export default function AdminContratos() {
  const {
    socios,
    lotes,
    contratosDelegaciones,
    generarDocumentoLegal,
    marcarDocumentoEnviado,
    subirFirmaDocumento,
    archivarDocumento,
    abrirContratoPdf,
    abrirDocumentoS3,
    notify,
  } = useAdmin();

  const [searchParams, setSearchParams] = useSearchParams();
  const tabParam = searchParams.get('tab');
  const seccionInicial =
    tabParam === 'res1780'
      ? 'RES_1780'
      : tabParam === 'institucional'
        ? 'INSTITUCIONAL'
        : tabParam === 'estatuto'
          ? 'ESTATUTO'
          : 'DOCUMENTOS';
  const [seccionActiva, setSeccionActiva] = useState(seccionInicial); // DOCUMENTOS | INSTITUCIONAL | ESTATUTO | RES_1780
  const [checklistEstado, setChecklistEstado] = useState({});
  const [govDocuments, setGovDocuments] = useState([]);
  const [govAuthoritiesCount, setGovAuthoritiesCount] = useState(0);

  const refreshGovCompliance = useCallback(() => {
    Promise.allSettled([listGovernanceDocuments(), listGovernanceAuthorities(false)]).then(
      ([docsRes, authRes]) => {
        if (docsRes.status === 'fulfilled' && Array.isArray(docsRes.value?.documents)) {
          setGovDocuments(docsRes.value.documents);
        }
        if (authRes.status === 'fulfilled' && Array.isArray(authRes.value)) {
          setGovAuthoritiesCount(authRes.value.length);
        }
      },
    );
  }, []);

  useEffect(() => {
    refreshGovCompliance();
  }, [refreshGovCompliance]);

  useEffect(() => {
    if (seccionActiva === 'RES_1780') {
      refreshGovCompliance();
    }
  }, [seccionActiva, refreshGovCompliance]);

  useEffect(() => {
    let active = true;
    listGovernanceRes1780Checklist()
      .then(async (rows) => {
        if (!active) return;
        const map = {};
        (Array.isArray(rows) ? rows : []).forEach((item) => {
          map[item.itemKey] = Boolean(item.completed);
        });
        if (Object.keys(map).length === 0) {
          const legacy = readLegacyChecklistState();
          const legacyKeys = Object.keys(legacy).filter((k) => Boolean(legacy[k]));
          if (legacyKeys.length > 0) {
            await Promise.all(
              legacyKeys.map((k) =>
                toggleGovernanceRes1780ChecklistItem(k, { completed: true }).catch(() => null),
              ),
            );
            legacyKeys.forEach((k) => {
              map[k] = true;
            });
            try {
              localStorage.removeItem(LEGACY_RES1780_STORAGE_KEY);
            } catch {
              // Ignore
            }
          }
        }
        if (active) setChecklistEstado(map);
      })
      .catch(() => {
        // Fallback silencioso a datos locales si el backend aún no responde
        if (active) setChecklistEstado(readLegacyChecklistState());
      });
    return () => {
      active = false;
    };
  }, []);

  const cambiarSeccion = (nextSec) => {
    setSeccionActiva(nextSec);
    if (nextSec === 'RES_1780') {
      setSearchParams({ tab: 'res1780' }, { replace: true });
    } else if (nextSec === 'INSTITUCIONAL') {
      setSearchParams({ tab: 'institucional' }, { replace: true });
    } else if (nextSec === 'ESTATUTO') {
      setSearchParams({ tab: 'estatuto' }, { replace: true });
    } else {
      setSearchParams({}, { replace: true });
    }
  };
  const [filtro, setFiltro] = useState('TODOS');
  const [paginaDocs, setPaginaDocs] = useState(1);
  const [modalGenerarOpen, setModalGenerarOpen] = useState(false);
  const [modalClubOpen, setModalClubOpen] = useState(false);
  const [activeDocModel, setActiveDocModel] = useState(null);
  const [preselectedOngDocType, setPreselectedOngDocType] = useState('');

  const toggleRequisito = async (id, isAutoBacked) => {
    if (isAutoBacked) {
      notify(
        'Este punto se respalda automáticamente con los documentos vigentes de Documentación Institucional ONG.',
        'success',
      );
      return;
    }
    const nextVal = !checklistEstado[id];
    setChecklistEstado((prev) => ({ ...prev, [id]: nextVal }));
    try {
      await toggleGovernanceRes1780ChecklistItem(id, { completed: nextVal });
    } catch (err) {
      setChecklistEstado((prev) => ({ ...prev, [id]: !nextVal }));
      notify(err?.message || 'No se pudo guardar el progreso en PostgreSQL.');
    }
  };

  const res1780StatusById = useMemo(() => {
    const map = {};
    for (const req of RES_1780_CHECKLIST) {
      const cfg = RES1780_DOC_CONFIG[req.id];
      if (!cfg) {
        map[req.id] = {
          cfg: null,
          validDocs: [],
          expiredDocs: [],
          autoDone: false,
          statusPill: null,
        };
        continue;
      }

      const docsOfType = govDocuments.filter((d) => d.type === cfg.docType);
      const validDocs = docsOfType.filter((d) => !d.expired);
      const expiredDocs = docsOfType.filter((d) => d.expired);

      if (req.id === 'antecedentes-penales') {
        const hasDriveFolder = validDocs.some(
          (d) =>
            /drive\.google\.com\/drive\/folders/i.test(d.fileUrl || '') ||
            /carpeta|todos|autoridades/i.test(d.title || ''),
        );
        const expected = hasDriveFolder ? 1 : Math.max(1, govAuthoritiesCount || 0);
        const autoDone = validDocs.length >= expected;
        let statusPill = null;
        if (autoDone) {
          statusPill = {
            cls: 'admin-pill-green',
            label: hasDriveFolder
              ? '✔ Carpeta / Respaldo vigente'
              : govAuthoritiesCount > 0
                ? `✔ ${validDocs.length}/${govAuthoritiesCount} vigentes`
                : `✔ ${validDocs.length} cargados`,
          };
        } else if (validDocs.length > 0) {
          statusPill = {
            cls: 'admin-pill-warn',
            label: `${validDocs.length}/${expected} cargados`,
          };
        } else if (expiredDocs.length > 0) {
          statusPill = {
            cls: 'admin-pill-danger',
            label: 'Certificados vencidos',
          };
        }
        map[req.id] = { cfg, validDocs, expiredDocs, autoDone, statusPill };
      } else {
        const autoDone = validDocs.length > 0;
        let statusPill = null;
        if (autoDone) {
          statusPill = {
            cls: 'admin-pill-green',
            label:
              validDocs.length > 1
                ? `✔ ${validDocs.length} archivos vigentes`
                : '✔ Respaldado en Repositorio',
          };
        } else if (expiredDocs.length > 0) {
          statusPill = {
            cls: 'admin-pill-danger',
            label: 'Vencido en Repositorio',
          };
        }
        map[req.id] = { cfg, validDocs, expiredDocs, autoDone, statusPill };
      }
    }
    return map;
  }, [govDocuments, govAuthoritiesCount]);

  const requisitosCompletos = RES_1780_CHECKLIST.filter(
    (r) => Boolean(checklistEstado[r.id]) || Boolean(res1780StatusById[r.id]?.autoDone),
  ).length;

  const [genForm, setGenForm] = useState({
    socioId: socios[0]?.id || 'GK-0142',
    tipo: 'CONTRATO_ASOCIATIVO',
    varianteRes1780: 'ONG_INSCRIPTA',
  });

  const [clubForm, setClubForm] = useState({
    docId: '',
    socioId: socios[0]?.id || 'GK-0142',
    tipo: 'CONTRATO_ASOCIATIVO',
    archivoNombre: '',
    archivoFile: null,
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
        archivoFile: null,
      });
    } else {
      setClubForm({
        docId: '',
        socioId: socios[0]?.id || 'GK-0142',
        tipo: 'CONTRATO_ASOCIATIVO',
        archivoNombre: '',
        archivoFile: null,
      });
    }
    setModalClubOpen(true);
  };

  const handleGenerarSubmit = (e) => {
    e.preventDefault();
    generarDocumentoLegal(genForm);
    setModalGenerarOpen(false);
  };

  const handleClubSubmit = async (e) => {
    e.preventDefault();
    if (!clubForm.archivoFile) {
      notify('Seleccioná primero la foto o PDF firmado en el club.', 'warning');
      return;
    }
    await subirFirmaDocumento({
      docId: clubForm.docId || null,
      socioId: clubForm.socioId,
      tipo: clubForm.tipo,
      archivoNombre: clubForm.archivoNombre,
      archivoFile: clubForm.archivoFile,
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

      <div className="admin-tabs" role="tablist" aria-label="Secciones de contratos y normativa">
        <button
          type="button"
          role="tab"
          aria-selected={seccionActiva === 'DOCUMENTOS'}
          aria-pressed={seccionActiva === 'DOCUMENTOS'}
          className="admin-tab-btn"
          onClick={() => cambiarSeccion('DOCUMENTOS')}
        >
          Contratos de Socios ({contratosDelegaciones.length})
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={seccionActiva === 'INSTITUCIONAL'}
          aria-pressed={seccionActiva === 'INSTITUCIONAL'}
          className="admin-tab-btn"
          onClick={() => cambiarSeccion('INSTITUCIONAL')}
        >
          Documentación Institucional ONG
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={seccionActiva === 'ESTATUTO'}
          aria-pressed={seccionActiva === 'ESTATUTO'}
          className="admin-tab-btn"
          onClick={() => cambiarSeccion('ESTATUTO')}
        >
          Guía del Estatuto
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={seccionActiva === 'RES_1780'}
          aria-pressed={seccionActiva === 'RES_1780'}
          className="admin-tab-btn"
          onClick={() => cambiarSeccion('RES_1780')}
        >
          Dossier &amp; Modelos Res. 1780/2025 ({requisitosCompletos}/{RES_1780_CHECKLIST.length})
        </button>
      </div>

      {seccionActiva === 'INSTITUCIONAL' ? (
        <DocumentacionOngPanel
          key={preselectedOngDocType || 'default'}
          embedded
          initialType={preselectedOngDocType}
          onDocumentsChanged={refreshGovCompliance}
        />
      ) : seccionActiva === 'ESTATUTO' ? (
        <StatuteGuidePanel />
      ) : seccionActiva === 'RES_1780' ? (
        <section className="admin-card" aria-labelledby="res1780-title">
          <div className="admin-card-head admin-contratos-card-head">
            <div>
              <p className="admin-eyebrow">Ministerio de Salud • Resolución Ministerial 1780/2025</p>
              <h2 id="res1780-title" className="admin-card-title">
                Dossier Regulatorio ONG &amp; Modelos Oficiales REPROCANN
              </h2>
              <p className="admin-cell-sub">
                Checklist operativo de los 8 requisitos para inscripción/auditoría ante REPROCANN y descarga directa de los 5 modelos oficiales en blanco.
              </p>
            </div>
            <span className={`admin-pill ${requisitosCompletos === RES_1780_CHECKLIST.length ? 'admin-pill-green' : 'admin-pill-gold'}`}>
              {requisitosCompletos} / {RES_1780_CHECKLIST.length} listos
            </span>
          </div>

          <div className="admin-res1780-list">
            {RES_1780_CHECKLIST.map((req) => {
              const info = res1780StatusById[req.id];
              const autoDone = Boolean(info?.autoDone);
              const checked = Boolean(checklistEstado[req.id]) || autoDone;
              const cfg = info?.cfg;
              const validDocs = info?.validDocs || [];
              const liveHint =
                req.id === 'nomina-pacientes'
                  ? `Padrón actual: ${socios.length} socios registrados`
                  : req.id === 'cromatografia-inase'
                    ? `Stock actual: ${(lotes || []).length} lotes cargados`
                    : null;

              return (
                <article
                  key={req.id}
                  className={`admin-res1780-item ${checked ? 'is-done' : ''}`}
                >
                  <div className="admin-res1780-top">
                    <label className="admin-res1780-check">
                      <input
                        type="checkbox"
                        checked={checked}
                        title={
                          autoDone
                            ? 'Respaldado automáticamente desde Documentación Institucional ONG'
                            : 'Marcar manualmente este requisito'
                        }
                        onChange={() => toggleRequisito(req.id, autoDone)}
                      />
                      <span className="admin-res1780-num">{req.punto}</span>
                      <span className="admin-cell-main">{req.titulo}</span>
                    </label>
                    <div className="admin-res1780-badges">
                      {info?.statusPill && (
                        <span className={`admin-pill ${info.statusPill.cls}`}>
                          {info.statusPill.label}
                        </span>
                      )}
                      {liveHint && (
                        <span className="admin-pill admin-pill-blue">{liveHint}</span>
                      )}
                      <span className={`admin-pill ${req.badgeCls}`}>{req.responsable}</span>
                      <span className="admin-pill admin-pill-cream">{req.alcance}</span>
                      {cfg && (
                        <button
                          type="button"
                          className="admin-btn admin-btn-outline admin-btn-sm"
                          onClick={() => {
                            setPreselectedOngDocType(cfg.docType);
                            cambiarSeccion('INSTITUCIONAL');
                          }}
                        >
                          {validDocs.length > 0 ? cfg.manageLabel : cfg.uploadLabel}
                        </button>
                      )}
                    </div>
                  </div>

                  <p className="admin-res1780-desc">{req.descripcion}</p>

                  {validDocs.length > 0 && (
                    <div className="admin-res1780-templates">
                      {validDocs.map((doc) => (
                        <div key={doc.id} className="admin-res1780-tpl-card">
                          <div className="admin-res1780-tpl-info">
                            <span className="admin-cell-main" style={{ fontSize: '0.84rem' }}>
                              {doc.title}
                            </span>
                            <span className="admin-cell-sub">
                              Cargado en Repositorio ONG
                              {doc.expiresAt ? ` · Vence ${doc.expiresAt}` : ' · Vigente'}
                            </span>
                          </div>
                          <div className="admin-res1780-tpl-actions">
                            {doc.fileUrl?.startsWith('doc:') ? (
                              <button
                                type="button"
                                className="admin-btn admin-btn-outline admin-btn-sm"
                                onClick={() => abrirDocumentoS3(doc.fileUrl.slice(4))}
                              >
                                Ver / Descargar
                              </button>
                            ) : (
                              <a
                                href={doc.fileUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="admin-btn admin-btn-outline admin-btn-sm"
                              >
                                Abrir enlace ↗
                              </a>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  {(() => {
                    const textModels = Object.values(LEGAL_DOC_MODELS).filter(
                      (m) => m.puntoRef === req.punto,
                    );
                    if (req.templates.length === 0 && textModels.length === 0) return null;
                    return (
                      <div className="admin-res1780-templates">
                        {req.templates.map((tpl) => (
                          <div key={tpl.id} className="admin-res1780-tpl-card">
                            <div className="admin-res1780-tpl-info">
                              <span className="admin-cell-main" style={{ fontSize: '0.84rem' }}>
                                {tpl.nombre}
                              </span>
                              <span className="admin-cell-sub">{tpl.nota}</span>
                            </div>
                            <div className="admin-res1780-tpl-actions">
                              <a
                                href={tpl.href}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="admin-btn admin-btn-outline admin-btn-sm"
                              >
                                Ver PDF ↗
                              </a>
                              <a
                                href={tpl.href}
                                download={tpl.archivo}
                                className="admin-btn admin-btn-primary admin-btn-sm"
                              >
                                Descargar
                              </a>
                            </div>
                          </div>
                        ))}
                        {textModels.map((model) => (
                          <div key={model.id} className="admin-res1780-tpl-card">
                            <div className="admin-res1780-tpl-info">
                              <span className="admin-cell-main" style={{ fontSize: '0.84rem' }}>
                                {model.nombre}
                              </span>
                              <span className="admin-cell-sub">{model.nota}</span>
                            </div>
                            <div className="admin-res1780-tpl-actions">
                              <button
                                type="button"
                                className="admin-btn admin-btn-outline admin-btn-sm"
                                onClick={() => setActiveDocModel(model)}
                              >
                                Ver / Copiar
                              </button>
                              <button
                                type="button"
                                className="admin-btn admin-btn-primary admin-btn-sm"
                                onClick={() => printLegalDocModel(model)}
                              >
                                Imprimir / PDF
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    );
                  })()}
                </article>
              );
            })}
          </div>
        </section>
      ) : (
      <section className="admin-card" aria-labelledby="contratos-list-title">
          <div className="admin-card-head admin-contratos-card-head">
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

          <div className="admin-list-stable">
            {docsPaginados.length === 0 ? (
              <div className="admin-empty-state">
                <span className="admin-empty-state-title">Sin documentos en este filtro</span>
                <span className="admin-empty-state-desc">
                  Probá con otra categoría o generá un nuevo contrato o delegación correlativa.
                </span>
              </div>
            ) : (
              docsPaginados.map((doc) => {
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
                        onClick={() => abrirContratoPdf(doc.id, { inline: true })}
                      >
                        Ver PDF
                      </button>
                    </div>
                  </article>
                );
              })
            )}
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
      )}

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
              <option value="DELEGACION_CULTIVO">
                Delegación de Cultivo — DDJJ Paciente Oficial Res. 1780/2025
              </option>
            </select>
          </div>
          {genForm.tipo === 'DELEGACION_CULTIVO' && (
            <div className="admin-field admin-field-full">
              <label htmlFor="gen-variante" className="admin-label">
                Modelo Oficial Res. 1780/2025 *
              </label>
              <select
                id="gen-variante"
                className="admin-select"
                value={genForm.varianteRes1780}
                onChange={(e) =>
                  setGenForm((p) => ({ ...p, varianteRes1780: e.target.value }))
                }
              >
                <option value="ONG_INSCRIPTA">
                  DDJJ Paciente — ONG Inscripta ante REPROCANN (1 pág.)
                </option>
                <option value="ONG_EN_TRAMITE">
                  DDJJ Paciente — ONG en Trámite de Inscripción (2 págs., art. 42 CN)
                </option>
              </select>
            </div>
          )}
          <div className="admin-info-box admin-field-full">
            <span className="admin-info-lbl">Prellenado automático institucional</span>
            <span className="admin-info-sub">
              {genForm.tipo === 'DELEGACION_CULTIVO'
                ? 'Genera la Declaración Jurada oficial Res. 1780/2025 prellenada con nombre, DNI, domicilio, fecha, ONG y matrícula del profesional asignado. La línea de condición de salud queda libre para resguardar el Secreto Médico (Ley 26.529).'
                : 'Se genera el Contrato de Adhesión Asociativa con datos del socio (nombre, DNI, domicilio), Presidencia de Gekko y cláusulas revisadas por Palomino y Asociados.'}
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
                  setClubForm((p) => ({
                    ...p,
                    archivoNombre: file.name,
                    archivoFile: file,
                  }));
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

      <AdminDialog
        open={Boolean(activeDocModel)}
        onClose={() => setActiveDocModel(null)}
        title={activeDocModel ? activeDocModel.nombre : 'Modelo legal'}
      >
        {activeDocModel && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <p className="admin-cell-sub" style={{ margin: 0 }}>
              {activeDocModel.nota}
            </p>
            <pre
              style={{
                whiteSpace: 'pre-wrap',
                fontFamily: 'Georgia, "Times New Roman", serif',
                fontSize: '0.84rem',
                lineHeight: 1.55,
                padding: '1rem',
                borderRadius: 10,
                border: '1px solid var(--border-subtle)',
                background: 'var(--bg-input)',
                color: 'var(--ink)',
                maxHeight: '55vh',
                overflowY: 'auto',
                margin: 0,
              }}
            >
              {activeDocModel.content}
            </pre>
            <div className="admin-dialog-actions">
              <button
                type="button"
                className="admin-btn admin-btn-outline"
                onClick={() => {
                  navigator.clipboard?.writeText(activeDocModel.content);
                  notify('Texto copiado al portapapeles.', 'success');
                }}
              >
                Copiar texto
              </button>
              <button
                type="button"
                className="admin-btn admin-btn-primary"
                onClick={() => printLegalDocModel(activeDocModel)}
              >
                Imprimir / Guardar PDF
              </button>
            </div>
          </div>
        )}
      </AdminDialog>
    </AdminShell>
  );
}
