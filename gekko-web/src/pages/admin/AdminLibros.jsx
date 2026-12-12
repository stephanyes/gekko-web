import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import AdminShell from '../../components/AdminShell';
import MinutePaperPreview from '../../components/MinutePaperPreview';
import {
  getMinuteAttendancePdfUrl,
  getMinutePdfUrl,
  listGovernanceBooks,
  listGovernanceMinutes,
  updateGovernanceBook,
  uploadGovernanceMinuteScan,
} from '../../api/governance';
import './AdminGovernance.css';

const BOOK_STATUS_LABELS = {
  PENDING_RUBRICATION: 'Pendiente de rúbrica',
  RUBRICATED: 'Rubricado IGJ',
  CLOSED: 'Cerrado',
};

const MINUTE_STATUS_LABELS = {
  PENDING_TRANSCRIPTION: 'Falta el escaneo y folios',
  TRANSCRIBED: 'Transcrita · Falta escaneo',
  SIGNED_SCANNED: 'Acta ya pasada al libro',
};

export default function AdminLibros() {
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [editForm, setEditForm] = useState({
    status: 'RUBRICATED',
    bookNumber: 1,
    rubricationNumber: '',
    rubricationDate: '',
    totalFolios: 100,
    lastUsedFolio: 0,
  });

  // Vista de libro abierto (actas asentadas)
  const [openBook, setOpenBook] = useState(null);
  const [bookMinutes, setBookMinutes] = useState([]);
  const [selectedMinute, setSelectedMinute] = useState(null);
  const [scanModalMinute, setScanModalMinute] = useState(null);
  const [scanForm, setScanForm] = useState({
    folioFrom: '',
    folioTo: '',
    scannedFileKey: '',
  });

  const loadBooks = useCallback(async () => {
    try {
      const data = await listGovernanceBooks();
      setBooks(data);
      setError('');
    } catch (err) {
      setError(err?.message || 'No se pudieron cargar los libros rubricados.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    listGovernanceBooks()
      .then((data) => {
        if (!active) return;
        setBooks(data);
        setError('');
      })
      .catch((err) => {
        if (!active) return;
        setError(err?.message || 'No se pudieron cargar los libros rubricados.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleOpenBook = async (book) => {
    setOpenBook(book);
    setSelectedMinute(null);
    setError('');
    try {
      const mins = await listGovernanceMinutes({ bookId: book.id });
      setBookMinutes(mins.filter((m) => m.number != null));
    } catch (err) {
      setError(err?.message || 'No se pudieron cargar las actas del libro.');
    }
  };

  const startEdit = (book) => {
    setEditingId(book.id);
    setEditForm({
      status: book.status,
      bookNumber: book.bookNumber,
      rubricationNumber: book.rubricationNumber || '',
      rubricationDate: book.rubricationDate || '',
      totalFolios: book.totalFolios,
      lastUsedFolio: book.lastUsedFolio,
    });
  };

  const handleSaveBook = async (e, id) => {
    e.preventDefault();
    setError('');
    try {
      await updateGovernanceBook(id, {
        status: editForm.status,
        bookNumber: Number(editForm.bookNumber),
        rubricationNumber: editForm.rubricationNumber.trim() || null,
        rubricationDate: editForm.rubricationDate || null,
        totalFolios: Number(editForm.totalFolios),
        lastUsedFolio: Number(editForm.lastUsedFolio),
      });
      setEditingId(null);
      loadBooks();
    } catch (err) {
      setError(err?.message || 'No se pudo actualizar el libro.');
    }
  };

  const openScanModal = (minute) => {
    const nextSuggestedFolio = (openBook?.lastUsedFolio || 0) + 1;
    setScanModalMinute(minute);
    setScanForm({
      folioFrom: String(minute.folioFrom ?? nextSuggestedFolio),
      folioTo: String(minute.folioTo ?? nextSuggestedFolio),
      scannedFileKey: minute.scannedFileKey || '',
    });
  };

  const handleUploadScan = async (e) => {
    e.preventDefault();
    if (!scanModalMinute) return;
    setError('');
    try {
      await uploadGovernanceMinuteScan(scanModalMinute.id, {
        folioFrom: Number(scanForm.folioFrom),
        folioTo: Number(scanForm.folioTo),
        scannedFileKey: scanForm.scannedFileKey.trim(),
      });
      setScanModalMinute(null);
      await loadBooks();
      if (openBook) {
        const mins = await listGovernanceMinutes({ bookId: openBook.id });
        const confirmed = mins.filter((m) => m.number != null);
        setBookMinutes(confirmed);
        if (selectedMinute?.id === scanModalMinute.id) {
          setSelectedMinute(confirmed.find((m) => m.id === scanModalMinute.id) || null);
        }
      }
    } catch (err) {
      setError(err?.message || 'No se pudo registrar el escaneo y los folios.');
    }
  };

  return (
    <AdminShell>
      <div className="gov-wrap">
        {openBook ? (
          <>
            <header className="gov-header">
              <div>
                <h1>
                  {openBook.title} · Tomo {openBook.bookNumber}
                </h1>
                <p className="gov-subtitle">
                  {bookMinutes.length} actas asentadas ·{' '}
                  {bookMinutes.filter((m) => m.status !== 'SIGNED_SCANNED').length} sin escaneo
                </p>
              </div>
              <div className="gov-actions">
                <Link to="/admin/actas" className="gov-btn">
                  + Nueva acta
                </Link>
                <button
                  type="button"
                  className="gov-btn gov-btn-primary"
                  onClick={() => {
                    setOpenBook(null);
                    setSelectedMinute(null);
                  }}
                >
                  Volver a Libros
                </button>
              </div>
            </header>

            {error && <div className="gov-alert-banner is-error">{error}</div>}

            {selectedMinute ? (
              <section className="gov-card">
                <div className="gov-header">
                  <div>
                    <h2 style={{ margin: 0 }}>
                      Acta {selectedMinute.organ} {String(selectedMinute.number).padStart(4, '0')}
                    </h2>
                    <p className="gov-subtitle">
                      {selectedMinute.meetingDate} ·{' '}
                      {selectedMinute.folioFrom && selectedMinute.folioTo
                        ? `Folios ${selectedMinute.folioFrom} a ${selectedMinute.folioTo}`
                        : 'Falta el folio'}{' '}
                      · {MINUTE_STATUS_LABELS[selectedMinute.status] || selectedMinute.status}
                    </p>
                  </div>
                  <div className="gov-actions">
                    <button
                      type="button"
                      className="gov-btn"
                      onClick={() => setSelectedMinute(null)}
                    >
                      Volver al listado
                    </button>
                    <a
                      href={getMinutePdfUrl(selectedMinute.id)}
                      target="_blank"
                      rel="noreferrer"
                      className="gov-btn"
                    >
                      PDF
                    </a>
                    <a
                      href={getMinuteAttendancePdfUrl(selectedMinute.id)}
                      target="_blank"
                      rel="noreferrer"
                      className="gov-btn"
                    >
                      Planilla de asistencia
                    </a>
                    <button
                      type="button"
                      className="gov-btn gov-btn-primary"
                      onClick={() => openScanModal(selectedMinute)}
                    >
                      {selectedMinute.scannedFileKey
                        ? 'Actualizar escaneo / folios'
                        : 'Subir escaneo firmado'}
                    </button>
                  </div>
                </div>

                {selectedMinute.scannedFileKey && (
                  <div className="gov-alert-banner">
                    Respaldo firmado registrado:{' '}
                    <a href={selectedMinute.scannedFileKey} target="_blank" rel="noreferrer">
                      {selectedMinute.scannedFileKey}
                    </a>
                  </div>
                )}

                <h3 className="gov-card-title">Documento asentado</h3>
                <MinutePaperPreview
                  renderedText={selectedMinute.renderedText}
                  attendees={selectedMinute.attendees}
                />
              </section>
            ) : (
              <section className="gov-card">
                {bookMinutes.length === 0 ? (
                  <p className="gov-kpi-note">
                    El libro aún no tiene actas confirmadas. Creá una desde{' '}
                    <Link to="/admin/actas">Creación de actas</Link>.
                  </p>
                ) : (
                  <div className="gov-table-wrap">
                    <table className="gov-table">
                      <thead>
                        <tr>
                          <th>Acta</th>
                          <th>Fecha</th>
                          <th>Orden del día</th>
                          <th>Folios</th>
                          <th>Estado respaldo</th>
                          <th>Acciones</th>
                        </tr>
                      </thead>
                      <tbody>
                        {bookMinutes.map((m) => (
                          <tr key={m.id}>
                            <td className="gov-nowrap">
                              <strong>
                                {m.organ} {String(m.number).padStart(4, '0')}
                              </strong>
                            </td>
                            <td className="gov-nowrap">{m.meetingDate}</td>
                            <td>
                              {m.agendaItems
                                .slice(0, 2)
                                .map((a, i) => `${i + 1}. ${a.title}`)
                                .join(' · ')}
                              {m.agendaItems.length > 2
                                ? ` (+${m.agendaItems.length - 2} más)`
                                : ''}
                            </td>
                            <td className="gov-nowrap">
                              {m.folioFrom && m.folioTo ? `${m.folioFrom}/${m.folioTo}` : '—'}
                            </td>
                            <td className="gov-nowrap">
                              <span
                                className={`gov-badge ${
                                  m.status === 'SIGNED_SCANNED'
                                    ? 'gov-badge-ok'
                                    : 'gov-badge-warn'
                                }`}
                              >
                                {MINUTE_STATUS_LABELS[m.status] || m.status}
                              </span>
                            </td>
                            <td className="gov-nowrap">
                              <div className="gov-table-actions">
                                <button
                                  type="button"
                                  className="gov-btn gov-btn-sm"
                                  onClick={() => setSelectedMinute(m)}
                                >
                                  Ver acta
                                </button>
                                <a
                                  href={getMinutePdfUrl(m.id)}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="gov-btn gov-btn-sm"
                                >
                                  PDF
                                </a>
                                {m.status !== 'SIGNED_SCANNED' && (
                                  <button
                                    type="button"
                                    className="gov-btn gov-btn-sm gov-btn-primary"
                                    onClick={() => openScanModal(m)}
                                  >
                                    Subir escaneo
                                  </button>
                                )}
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </section>
            )}
          </>
        ) : (
          <>
            <header className="gov-header">
              <div>
                <h1>Libros Societarios Rubricados (IGJ · CABA)</h1>
                <p className="gov-subtitle">
                  Control de los 5 libros obligatorios (Arts. 293/294 RG IGJ 15/24) con alerta
                  automática al alcanzar el 80% de folios utilizados.
                </p>
              </div>
              <div className="gov-actions">
                <Link to="/admin/actas" className="gov-btn gov-btn-primary">
                  + Crear nueva acta
                </Link>
              </div>
            </header>

            {error && <div className="gov-alert-banner is-error">{error}</div>}

            {loading ? (
              <div className="gov-card">Cargando libros...</div>
            ) : (
              <section className="gov-checklist">
                {books.map((book) => {
                  const pct = Math.round((book.folioStatus?.usageRatio || 0) * 100);
                  const isAlert = Boolean(book.folioStatus?.alertTriggered);
                  const isActasBook =
                    book.type === 'ACTAS_CD' || book.type === 'ACTAS_ASAMBLEA';

                  return (
                    <article key={book.id} className="gov-card">
                      <div className="gov-header">
                        <div>
                          <h3 style={{ margin: 0, fontSize: '1.05rem' }}>
                            {book.title} · Tomo {book.bookNumber}
                          </h3>
                          <p className="gov-subtitle">
                            {book.rubricationNumber
                              ? `Rúbrica ${book.rubricationNumber} · IGJ · ${book.rubricationDate || 'sin fecha'}`
                              : 'Sin rúbrica cargada aún'}{' '}
                            · {book.minutesCount} actas · próxima N° {book.nextMinuteNumber}
                          </p>
                        </div>
                        <div className="gov-actions">
                          <span
                            className={`gov-badge ${
                              book.status === 'RUBRICATED'
                                ? 'gov-badge-ok'
                                : book.status === 'PENDING_RUBRICATION'
                                  ? 'gov-badge-warn'
                                  : 'gov-badge-neutral'
                            }`}
                          >
                            {BOOK_STATUS_LABELS[book.status] || book.status}
                          </span>
                          {isActasBook && (
                            <button
                              type="button"
                              className="gov-btn gov-btn-primary"
                              onClick={() => handleOpenBook(book)}
                            >
                              Abrir el libro
                            </button>
                          )}
                          <button
                            type="button"
                            className="gov-btn"
                            onClick={() =>
                              editingId === book.id ? setEditingId(null) : startEdit(book)
                            }
                          >
                            {editingId === book.id ? 'Cancelar' : 'Editar rúbrica / folios'}
                          </button>
                        </div>
                      </div>

                      <div>
                        <div
                          style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            fontSize: '0.84rem',
                            marginBottom: '0.35rem',
                          }}
                        >
                          <span>
                            Folios utilizados: <strong>{book.lastUsedFolio}</strong> /{' '}
                            {book.totalFolios} ({pct}%)
                          </span>
                          {isAlert && (
                            <span className="gov-badge gov-badge-danger">
                              Alerta &ge;80%: tramitar nueva rúbrica
                            </span>
                          )}
                        </div>
                        <div className="gov-progress-track">
                          <div
                            className={`gov-progress-fill ${
                              pct >= 90 ? 'is-danger' : isAlert ? 'is-warn' : ''
                            }`}
                            style={{ width: `${Math.min(100, pct)}%` }}
                          />
                        </div>
                      </div>

                      {editingId === book.id && (
                        <form onSubmit={(e) => handleSaveBook(e, book.id)}>
                          <div className="gov-form-grid">
                            <div className="gov-field">
                              <label>Estado</label>
                              <select
                                value={editForm.status}
                                onChange={(e) =>
                                  setEditForm({ ...editForm, status: e.target.value })
                                }
                              >
                                <option value="PENDING_RUBRICATION">Pendiente de rúbrica</option>
                                <option value="RUBRICATED">Rubricado IGJ</option>
                                <option value="CLOSED">Cerrado</option>
                              </select>
                            </div>
                            <div className="gov-field">
                              <label>Tomo (N°)</label>
                              <input
                                type="number"
                                min={1}
                                value={editForm.bookNumber}
                                onChange={(e) =>
                                  setEditForm({ ...editForm, bookNumber: e.target.value })
                                }
                              />
                            </div>
                            <div className="gov-field">
                              <label>N° de Rúbrica IGJ</label>
                              <input
                                value={editForm.rubricationNumber}
                                placeholder="Ej. RUB-2026-004182"
                                onChange={(e) =>
                                  setEditForm({ ...editForm, rubricationNumber: e.target.value })
                                }
                              />
                            </div>
                            <div className="gov-field">
                              <label>Fecha de Rúbrica</label>
                              <input
                                type="date"
                                value={editForm.rubricationDate}
                                onChange={(e) =>
                                  setEditForm({ ...editForm, rubricationDate: e.target.value })
                                }
                              />
                            </div>
                            <div className="gov-field">
                              <label>Total de Folios</label>
                              <input
                                type="number"
                                min={1}
                                value={editForm.totalFolios}
                                onChange={(e) =>
                                  setEditForm({ ...editForm, totalFolios: e.target.value })
                                }
                              />
                            </div>
                            <div className="gov-field">
                              <label>Último Folio Utilizado</label>
                              <input
                                type="number"
                                min={0}
                                value={editForm.lastUsedFolio}
                                onChange={(e) =>
                                  setEditForm({ ...editForm, lastUsedFolio: e.target.value })
                                }
                              />
                            </div>
                          </div>
                          <div className="gov-actions" style={{ marginTop: '0.75rem' }}>
                            <button type="submit" className="gov-btn gov-btn-primary">
                              Guardar cambios
                            </button>
                          </div>
                        </form>
                      )}
                    </article>
                  );
                })}
              </section>
            )}
          </>
        )}

        {/* Modal Carga de Folios + Escaneo Firmado */}
        {scanModalMinute && (
          <div className="gov-modal-backdrop" role="dialog" aria-modal="true">
            <form className="gov-modal-card" onSubmit={handleUploadScan}>
              <h2 style={{ margin: 0 }}>
                Subir escaneo firmado — Acta {scanModalMinute.organ}{' '}
                {String(scanModalMinute.number).padStart(4, '0')}
              </h2>
              <div className="gov-form-grid">
                <div className="gov-field">
                  <label>Folio desde *</label>
                  <input
                    type="number"
                    min={1}
                    required
                    value={scanForm.folioFrom}
                    onChange={(e) => setScanForm({ ...scanForm, folioFrom: e.target.value })}
                  />
                </div>
                <div className="gov-field">
                  <label>Folio hasta *</label>
                  <input
                    type="number"
                    min={1}
                    required
                    value={scanForm.folioTo}
                    onChange={(e) => setScanForm({ ...scanForm, folioTo: e.target.value })}
                  />
                </div>
              </div>
              <div className="gov-field">
                <label>URL o referencia del escaneo firmado (PDF/JPG) *</label>
                <input
                  required
                  placeholder="https://drive.google.com/... o clave de storage"
                  value={scanForm.scannedFileKey}
                  onChange={(e) => setScanForm({ ...scanForm, scannedFileKey: e.target.value })}
                />
              </div>
              <div className="gov-actions" style={{ justifyContent: 'flex-end' }}>
                <button
                  type="button"
                  className="gov-btn"
                  onClick={() => setScanModalMinute(null)}
                >
                  Cancelar
                </button>
                <button type="submit" className="gov-btn gov-btn-primary">
                  Registrar folios y cerrar acta
                </button>
              </div>
            </form>
          </div>
        )}
      </div>
    </AdminShell>
  );
}
