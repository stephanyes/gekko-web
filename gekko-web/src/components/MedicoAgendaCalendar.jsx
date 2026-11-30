import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import AdminPagination from './AdminPagination';

const HORAS_DIA = ['09:00', '10:00', '11:00', '12:00', '14:00', '15:00', '16:00', '17:00', '18:00'];
const DIAS_SEMANA_CORTO = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'];
const TURNOS_LISTA_PAGE = 5;

function toIsoDate(d) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function parseIsoDate(iso) {
  const [y, m, d] = (iso || '2026-11-25').split('-').map(Number);
  return new Date(y, (m || 11) - 1, d || 25);
}

function addDays(date, amount) {
  const next = new Date(date);
  next.setDate(next.getDate() + amount);
  return next;
}

function startOfWeekMonday(date) {
  const d = new Date(date);
  const day = d.getDay();
  const diff = day === 0 ? -6 : 1 - day;
  d.setDate(d.getDate() + diff);
  return d;
}

function getStatusClass(estado) {
  if (estado === 'COMPLETADO') return 'is-done';
  if (estado === 'CONFIRMADO') return 'is-confirmed';
  return 'is-pending';
}

export default function MedicoAgendaCalendar({
  turnos,
  onActualizarEstado,
  onAbrirNuevoTurno,
}) {
  const [vista, setVista] = useState('LISTA');
  const [fechaFocoIso, setFechaFocoIso] = useState('2026-11-25');
  const [paginaLista, setPaginaLista] = useState(1);

  const fechaFoco = useMemo(() => parseIsoDate(fechaFocoIso), [fechaFocoIso]);

  const turnosPorFecha = useMemo(() => {
    const map = {};
    turnos.forEach((t) => {
      const key = t.fechaIso || '2026-11-25';
      if (!map[key]) map[key] = [];
      map[key].push(t);
    });
    Object.values(map).forEach((arr) =>
      arr.sort((a, b) => (a.horaInicio || '').localeCompare(b.horaInicio || ''))
    );
    return map;
  }, [turnos]);

  const weekDays = useMemo(() => {
    const start = startOfWeekMonday(fechaFoco);
    return Array.from({ length: 7 }, (_, i) => {
      const d = addDays(start, i);
      return {
        date: d,
        iso: toIsoDate(d),
        labelDia: DIAS_SEMANA_CORTO[i],
        num: d.getDate(),
      };
    });
  }, [fechaFoco]);

  const monthCells = useMemo(() => {
    const year = fechaFoco.getFullYear();
    const month = fechaFoco.getMonth();
    const first = new Date(year, month, 1);
    const last = new Date(year, month + 1, 0);
    const offsetDesdeLunes = first.getDay() === 0 ? 6 : first.getDay() - 1;
    const totalWeeks = Math.ceil((offsetDesdeLunes + last.getDate()) / 7);
    const totalCells = totalWeeks * 7;
    const gridStart = startOfWeekMonday(first);
    return Array.from({ length: totalCells }, (_, i) => {
      const d = addDays(gridStart, i);
      return {
        date: d,
        iso: toIsoDate(d),
        num: d.getDate(),
        inMonth: d.getMonth() === month,
      };
    });
  }, [fechaFoco]);

  const headerTitulo = useMemo(() => {
    const capFirst = (str) => (str ? str.charAt(0).toUpperCase() + str.slice(1) : '');
    if (vista === 'DIA') {
      return capFirst(
        new Intl.DateTimeFormat('es-AR', {
          weekday: 'long',
          day: 'numeric',
          month: 'long',
          year: 'numeric',
        }).format(fechaFoco)
      );
    }
    if (vista === 'SEMANA') {
      const start = weekDays[0].date;
      const end = weekDays[6].date;
      const fmt = new Intl.DateTimeFormat('es-AR', { day: 'numeric', month: 'short' });
      return `Semana ${fmt.format(start)} – ${fmt.format(end)} ${end.getFullYear()}`;
    }
    if (vista === 'LISTA') {
      return 'Todos los turnos programados';
    }
    const rawMes = new Intl.DateTimeFormat('es-AR', { month: 'long', year: 'numeric' }).format(fechaFoco);
    return capFirst(rawMes.replace(/\s+de\s+/i, ' '));
  }, [vista, fechaFoco, weekDays]);

  const moverPeriodo = (dir) => {
    if (vista === 'DIA') {
      setFechaFocoIso(toIsoDate(addDays(fechaFoco, dir)));
    } else if (vista === 'SEMANA') {
      setFechaFocoIso(toIsoDate(addDays(fechaFoco, dir * 7)));
    } else {
      const next = new Date(fechaFoco.getFullYear(), fechaFoco.getMonth() + dir, 1);
      setFechaFocoIso(toIsoDate(next));
    }
  };

  const turnosDia = turnosPorFecha[fechaFocoIso] || [];
  const totalPagLista = Math.max(1, Math.ceil(turnos.length / TURNOS_LISTA_PAGE));
  const pagListaSegura = Math.min(paginaLista, totalPagLista);
  const turnosLista = turnos.slice(
    (pagListaSegura - 1) * TURNOS_LISTA_PAGE,
    pagListaSegura * TURNOS_LISTA_PAGE
  );

  return (
    <div className="medico-cal-shell">
      {/* Barra superior del calendario */}
      <div className="medico-cal-toolbar">
        <div className="medico-cal-nav">
          {vista !== 'LISTA' && (
            <>
              <button
                type="button"
                className="admin-btn admin-btn-outline admin-btn-sm"
                aria-label="Período anterior"
                onClick={() => moverPeriodo(-1)}
              >
                ‹
              </button>
              <button
                type="button"
                className="admin-btn admin-btn-outline admin-btn-sm"
                onClick={() => setFechaFocoIso('2026-11-25')}
              >
                Hoy
              </button>
              <button
                type="button"
                className="admin-btn admin-btn-outline admin-btn-sm"
                aria-label="Período siguiente"
                onClick={() => moverPeriodo(1)}
              >
                ›
              </button>
            </>
          )}
          <strong className="medico-cal-title">{headerTitulo}</strong>
        </div>

        <div className="admin-tabs" role="tablist" aria-label="Modo de visualización de agenda">
          {[
            { id: 'LISTA', label: 'Lista' },
            { id: 'DIA', label: 'Día' },
            { id: 'SEMANA', label: 'Semana' },
            { id: 'MES', label: 'Mes' },
          ].map((m) => (
            <button
              key={m.id}
              type="button"
              role="tab"
              aria-selected={vista === m.id}
              className="admin-tab-btn"
              onClick={() => setVista(m.id)}
            >
              {m.label}
            </button>
          ))}
        </div>
      </div>

      {/* VISTA DÍA */}
      {vista === 'DIA' && (
        <div className="medico-cal-day">
          {HORAS_DIA.map((hora) => {
            const hh = hora.slice(0, 2);
            const enHora = turnosDia.filter((t) => (t.horaInicio || '').startsWith(hh));
            return (
              <div key={hora} className="medico-cal-hour-row">
                <div className="medico-cal-hour-lbl">{hora} hs</div>
                <div className="medico-cal-hour-slot">
                  {enHora.length === 0 ? (
                    <button
                      type="button"
                      className="medico-cal-empty-slot"
                      onClick={() => onAbrirNuevoTurno({ fechaIso: fechaFocoIso, horaInicio: hora })}
                    >
                      + Agendar turno a las {hora} hs
                    </button>
                  ) : (
                    enHora.map((t) => (
                      <div key={t.id} className={`medico-cal-event ${getStatusClass(t.estado)}`}>
                        <div>
                          <span className="admin-cell-main">
                            {t.horaInicio} hs • {t.socioNombre} (#{t.socioId})
                          </span>
                          <span className="admin-cell-sub">
                            {t.modalidad} • {t.motivo}
                          </span>
                        </div>
                        <div className="medico-row-actions">
                          {t.estado === 'PENDIENTE' && (
                            <button
                              type="button"
                              className="admin-btn admin-btn-outline admin-btn-sm"
                              onClick={() => onActualizarEstado(t.id, 'CONFIRMADO')}
                            >
                              Confirmar
                            </button>
                          )}
                          {t.estado === 'CONFIRMADO' && (
                            <button
                              type="button"
                              className="admin-btn admin-btn-outline admin-btn-sm"
                              onClick={() => onActualizarEstado(t.id, 'COMPLETADO')}
                            >
                              Completar ✔
                            </button>
                          )}
                          <Link to={`/medico/pacientes/${t.socioId}`} className="admin-btn admin-btn-primary admin-btn-sm">
                            Historia →
                          </Link>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* VISTA SEMANA */}
      {vista === 'SEMANA' && (
        <div className="medico-cal-week">
          {weekDays.map((d) => {
            const dayTurnos = turnosPorFecha[d.iso] || [];
            const isToday = d.iso === '2026-11-25';
            return (
              <div key={d.iso} className={`medico-cal-week-col ${isToday ? 'is-today' : ''}`}>
                <button
                  type="button"
                  className="medico-cal-week-head"
                  onClick={() => {
                    setFechaFocoIso(d.iso);
                    setVista('DIA');
                  }}
                >
                  <span>{d.labelDia}</span>
                  <strong>{d.num}</strong>
                </button>
                <div className="medico-cal-week-body">
                  {dayTurnos.length === 0 ? (
                    <button
                      type="button"
                      className="medico-cal-add-mini"
                      onClick={() => onAbrirNuevoTurno({ fechaIso: d.iso, horaInicio: '15:00' })}
                    >
                      + Libre
                    </button>
                  ) : (
                    dayTurnos.map((t) => (
                      <Link
                        key={t.id}
                        to={`/medico/pacientes/${t.socioId}`}
                        className={`medico-cal-chip ${getStatusClass(t.estado)}`}
                      >
                        <strong>{t.horaInicio} • {t.socioNombre}</strong>
                        <span>{t.modalidad} • {t.estado}</span>
                      </Link>
                    ))
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* VISTA MES */}
      {vista === 'MES' && (
        <div className="medico-cal-month-wrap">
          <div className="medico-cal-month-headers">
            {DIAS_SEMANA_CORTO.map((dia) => (
              <span key={dia}>{dia}</span>
            ))}
          </div>
          <div className="medico-cal-month-grid">
            {monthCells.map((cell) => {
              const items = turnosPorFecha[cell.iso] || [];
              const isToday = cell.iso === '2026-11-25';
              return (
                <div
                  key={cell.iso}
                  className={`medico-cal-month-cell ${!cell.inMonth ? 'is-outside' : ''} ${isToday ? 'is-today' : ''}`}
                >
                  <div className="medico-cal-month-top">
                    <button
                      type="button"
                      className="medico-cal-day-num"
                      onClick={() => {
                        setFechaFocoIso(cell.iso);
                        setVista('DIA');
                      }}
                    >
                      {cell.num}
                    </button>
                    <button
                      type="button"
                      className="medico-cal-plus-tiny"
                      aria-label={`Agendar turno el ${cell.iso}`}
                      onClick={() => onAbrirNuevoTurno({ fechaIso: cell.iso, horaInicio: '15:00' })}
                    >
                      +
                    </button>
                  </div>
                  <div className="medico-cal-month-events">
                    {items.slice(0, 3).map((t) => (
                      <Link
                        key={t.id}
                        to={`/medico/pacientes/${t.socioId}`}
                        className={`medico-cal-month-pill ${getStatusClass(t.estado)}`}
                      >
                        {t.horaInicio} {t.socioNombre.split(' ')[0]}
                      </Link>
                    ))}
                    {items.length > 3 && (
                      <button
                        type="button"
                        className="medico-cal-more"
                        onClick={() => {
                          setFechaFocoIso(cell.iso);
                          setVista('DIA');
                        }}
                      >
                        +{items.length - 3} más
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* VISTA LISTA */}
      {vista === 'LISTA' && (
        <>
          <div tabIndex={0} role="region" aria-labelledby="agenda-caption" className="admin-table-wrapper">
            <table className="admin-table">
              <caption id="agenda-caption">Agenda médica de consultas presenciales y virtuales</caption>
              <thead>
                <tr>
                  <th>Fecha / Modalidad</th>
                  <th>Paciente</th>
                  <th>Motivo &amp; Profesional</th>
                  <th>Estado</th>
                  <th style={{ textAlign: 'end' }}>Acción</th>
                </tr>
              </thead>
              <tbody>
                {turnosLista.length === 0 ? (
                  <tr>
                    <td colSpan={5}>No hay turnos programados en tu agenda.</td>
                  </tr>
                ) : (
                  turnosLista.map((t) => (
                    <tr key={t.id}>
                      <th scope="row">
                        <span className="admin-cell-main">{t.fechaHora}</span>
                        <span className="admin-cell-sub">{t.modalidad}</span>
                      </th>
                      <td data-label="Paciente">
                        <span className="admin-cell-main">{t.socioNombre}</span>
                        <span className="admin-cell-sub">#{t.socioId}</span>
                      </td>
                      <td data-label="Motivo">
                        <span className="admin-cell-main">{t.motivo}</span>
                        <span className="admin-cell-sub">{t.medicoNombre}</span>
                      </td>
                      <td data-label="Estado">
                        <span
                          className={`admin-pill ${
                            t.estado === 'COMPLETADO'
                              ? 'admin-pill-green'
                              : t.estado === 'CONFIRMADO'
                              ? 'admin-pill-blue'
                              : 'admin-pill-warn'
                          }`}
                        >
                          {t.estado}
                        </span>
                      </td>
                      <td data-label="Acción">
                        <div className="medico-row-actions">
                          {t.estado === 'PENDIENTE' && (
                            <button
                              type="button"
                              className="admin-btn admin-btn-outline admin-btn-sm"
                              onClick={() => onActualizarEstado(t.id, 'CONFIRMADO')}
                            >
                              Confirmar
                            </button>
                          )}
                          {t.estado === 'CONFIRMADO' && (
                            <button
                              type="button"
                              className="admin-btn admin-btn-outline admin-btn-sm"
                              onClick={() => onActualizarEstado(t.id, 'COMPLETADO')}
                            >
                              Completar ✔
                            </button>
                          )}
                          <Link to={`/medico/pacientes/${t.socioId}`} className="admin-btn admin-btn-primary admin-btn-sm">
                            Historia →
                          </Link>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
          <AdminPagination
            totalItems={turnos.length}
            pageSize={TURNOS_LISTA_PAGE}
            currentPage={pagListaSegura}
            onPageChange={setPaginaLista}
            itemLabel="turnos"
          />
        </>
      )}
    </div>
  );
}
