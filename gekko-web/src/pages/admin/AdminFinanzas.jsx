import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import AdminShell from '../../components/AdminShell';
import AdminDialog from '../../components/AdminDialog';
import AdminPagination from '../../components/AdminPagination';
import { useAdmin } from '../../data/adminContext';

const CATEGORIA_LABELS = {
  CUOTA_SOCIAL: 'Cuota Social',
  EXCEDENTE_DISPENSACION: 'Excedente Dispensación',
  INSUMOS_CULTIVO: 'Insumos Cultivo',
  LABORATORIO: 'Laboratorio / Análisis',
  LOGISTICA: 'Logística & Cadetería',
  HONORARIOS: 'Honorarios / Sede',
  OTRO: 'Otro',
};

const PERIODOS = [
  { id: '2026-11', label: 'Noviembre 2026' },
  { id: '2026-10', label: 'Octubre 2026' },
  { id: 'ALL', label: 'Todo 2026' },
];

const MOVIMIENTOS_PER_PAGE = 5;

export default function AdminFinanzas() {
  const {
    socios,
    pedidos,
    membershipPlans,
    extraGramPrice,
    wellnessPack,
    finanzasMovimientos,
    finanzasHistorico,
    finanzasAnualBase,
    registrarMovimientoFinanciero,
    exportarResumenFinanzas,
    actualizarPlanMembresia,
    actualizarConfigPrecios,
  } = useAdmin();

  const [vistaActiva, setVistaActiva] = useState('LIBRO'); // LIBRO | CRECIMIENTO | PLANES
  const [escalaGrafico, setEscalaGrafico] = useState('MENSUAL'); // MENSUAL | ANUAL
  const [periodo, setPeriodo] = useState('2026-11');
  const [filtroTipo, setFiltroTipo] = useState('TODOS');
  const [busqueda, setBusqueda] = useState('');
  const [paginaActual, setPaginaActual] = useState(1);
  const [modalOpen, setModalOpen] = useState(false);
  const [planEditModal, setPlanEditModal] = useState(null);
  const [tarifarioForm, setTarifarioForm] = useState({
    extraGramPrice,
    wellnessPackPrecio: wellnessPack.precio,
  });

  const [form, setForm] = useState({
    tipo: 'INGRESO',
    categoria: 'CUOTA_SOCIAL',
    periodo: '2026-11',
    montoArs: '',
    medioPago: 'Transferencia',
    comprobante: '',
    concepto: '',
  });

  const movimientosPeriodo = useMemo(() => {
    if (periodo === 'ALL') return finanzasMovimientos;
    return finanzasMovimientos.filter((m) => m.periodo === periodo);
  }, [finanzasMovimientos, periodo]);

  const resumen = useMemo(() => {
    const ingresos = movimientosPeriodo
      .filter((m) => m.tipo === 'INGRESO')
      .reduce((acc, m) => acc + m.montoArs, 0);
    const egresos = movimientosPeriodo
      .filter((m) => m.tipo === 'EGRESO')
      .reduce((acc, m) => acc + m.montoArs, 0);
    const cuotasIngresos = movimientosPeriodo
      .filter((m) => m.tipo === 'INGRESO' && m.categoria === 'CUOTA_SOCIAL')
      .reduce((acc, m) => acc + m.montoArs, 0);
    const excedentesIngresos = movimientosPeriodo
      .filter((m) => m.tipo === 'INGRESO' && m.categoria === 'EXCEDENTE_DISPENSACION')
      .reduce((acc, m) => acc + m.montoArs, 0);
    const egresosCultivoLab = movimientosPeriodo
      .filter(
        (m) =>
          m.tipo === 'EGRESO' &&
          (m.categoria === 'INSUMOS_CULTIVO' || m.categoria === 'LABORATORIO')
      )
      .reduce((acc, m) => acc + m.montoArs, 0);
    const gramosDispensados = socios.reduce((acc, s) => acc + (s.cupoUsadoGramos || 0), 0);
    const goterosDispensados = socios.reduce((acc, s) => acc + (s.goterosRetirados || 0), 0);
    const cuotasPendientesArs = socios
      .filter((s) => s.cuotaEstado !== 'ABONADO')
      .reduce((acc, s) => acc + (s.cuotaMonto || 0), 0);

    return {
      ingresos,
      egresos,
      neto: ingresos - egresos,
      cuotasIngresos,
      excedentesIngresos,
      egresosCultivoLab,
      gramosDispensados,
      goterosDispensados,
      cuotasPendientesArs,
      pedidosCount: pedidos.length,
    };
  }, [movimientosPeriodo, socios, pedidos]);

  // Serie mensual combinando histórico + meses en vivo (Oct 26 y Nov 26)
  const serieMensual = useMemo(() => {
    const sumPeriodo = (p) => {
      const items = finanzasMovimientos.filter((m) => m.periodo === p);
      return {
        ingresos: items.filter((m) => m.tipo === 'INGRESO').reduce((a, b) => a + b.montoArs, 0),
        egresos: items.filter((m) => m.tipo === 'EGRESO').reduce((a, b) => a + b.montoArs, 0),
      };
    };
    const oct = sumPeriodo('2026-10');
    const nov = sumPeriodo('2026-11');
    const gramosNov = socios.reduce((acc, s) => acc + (s.cupoUsadoGramos || 0), 0);

    return [
      ...(finanzasHistorico || []),
      {
        periodo: '2026-10',
        label: 'Oct 26',
        ingresos: oct.ingresos,
        egresos: oct.egresos,
        sociosActivos: Math.max(4, socios.length - 1),
        gramosDispensados: 72,
      },
      {
        periodo: '2026-11',
        label: 'Nov 26 (Act.)',
        ingresos: nov.ingresos,
        egresos: nov.egresos,
        sociosActivos: socios.filter((s) => s.estado === 'ACTIVO').length,
        gramosDispensados: gramosNov,
      },
    ];
  }, [finanzasHistorico, finanzasMovimientos, socios]);

  const serieAnual = useMemo(() => {
    const tot2026Ing = serieMensual.reduce((a, b) => a + b.ingresos, 0);
    const tot2026Egr = serieMensual.reduce((a, b) => a + b.egresos, 0);
    const tot2026Gr = serieMensual.reduce((a, b) => a + (b.gramosDispensados || 0), 0);
    return [
      ...(finanzasAnualBase || []),
      {
        year: '2026',
        label: 'Año 2026 (Jun–Nov)',
        ingresos: tot2026Ing,
        egresos: tot2026Egr,
        gramosDispensados: tot2026Gr,
      },
    ];
  }, [finanzasAnualBase, serieMensual]);

  const crecimientoKpis = useMemo(() => {
    const actual = serieMensual[serieMensual.length - 1] || { ingresos: 0, egresos: 0, sociosActivos: 1, gramosDispensados: 0 };
    const previo = serieMensual[serieMensual.length - 2] || { ingresos: 1, egresos: 1, gramosDispensados: 1 };
    const momPct = previo.ingresos > 0 ? Math.round(((actual.ingresos - previo.ingresos) / previo.ingresos) * 100) : 0;
    const margenPct = actual.ingresos > 0 ? Math.round(((actual.ingresos - actual.egresos) / actual.ingresos) * 100) : 0;
    const ticketSocio = actual.sociosActivos > 0 ? Math.round(actual.ingresos / actual.sociosActivos) : 0;
    const egrCats = ['INSUMOS_CULTIVO', 'LABORATORIO', 'LOGISTICA', 'HONORARIOS', 'OTRO'].map((cat) => {
      const monto = finanzasMovimientos
        .filter((m) => m.tipo === 'EGRESO' && m.categoria === cat)
        .reduce((a, b) => a + b.montoArs, 0);
      return { cat, label: CATEGORIA_LABELS[cat], monto };
    });
    const totEgrAll = Math.max(1, egrCats.reduce((a, b) => a + b.monto, 0));

    return {
      momPct,
      margenPct,
      ticketSocio,
      gramosActual: actual.gramosDispensados,
      egrBreakdown: egrCats.map((item) => ({
        ...item,
        pct: Math.round((item.monto / totEgrAll) * 100),
      })),
    };
  }, [serieMensual, finanzasMovimientos]);

  const movimientosFiltrados = useMemo(() => {
    const q = busqueda.trim().toLowerCase();
    return movimientosPeriodo.filter((m) => {
      if (filtroTipo === 'INGRESOS' && m.tipo !== 'INGRESO') return false;
      if (filtroTipo === 'EGRESOS' && m.tipo !== 'EGRESO') return false;
      if (filtroTipo === 'EXCEDENTES' && m.categoria !== 'EXCEDENTE_DISPENSACION') return false;
      if (!q) return true;
      return (
        m.concepto.toLowerCase().includes(q) ||
        m.comprobante.toLowerCase().includes(q) ||
        (CATEGORIA_LABELS[m.categoria] || m.categoria).toLowerCase().includes(q)
      );
    });
  }, [movimientosPeriodo, filtroTipo, busqueda]);

  const totalPaginas = Math.max(1, Math.ceil(movimientosFiltrados.length / MOVIMIENTOS_PER_PAGE));
  const paginaSegura = Math.min(paginaActual, totalPaginas);
  const movimientosPaginados = movimientosFiltrados.slice(
    (paginaSegura - 1) * MOVIMIENTOS_PER_PAGE,
    paginaSegura * MOVIMIENTOS_PER_PAGE
  );

  const handleSubmit = (e) => {
    e.preventDefault();
    const created = registrarMovimientoFinanciero(form);
    if (!created) return;
    setForm({
      tipo: 'INGRESO',
      categoria: 'CUOTA_SOCIAL',
      periodo: periodo === 'ALL' ? '2026-11' : periodo,
      montoArs: '',
      medioPago: 'Transferencia',
      comprobante: '',
      concepto: '',
    });
    setPaginaActual(1);
    setModalOpen(false);
  };

  const datosGrafico = escalaGrafico === 'MENSUAL' ? serieMensual : serieAnual;
  const maxValorGrafico = Math.max(
    1,
    ...datosGrafico.flatMap((d) => [d.ingresos, d.egresos, Math.max(0, d.ingresos - d.egresos)])
  );

  return (
    <AdminShell>
      <section className="admin-banner">
        <div className="admin-banner-info">
          <Link to="/admin" className="admin-breadcrumb">
            ← Volver al Padrón
          </Link>
          <h1 className="admin-title">Finanzas, Caja y Evolución del Club</h1>
          <p className="admin-subtitle">
            Control de ingresos, egresos, facturación por cuotas/excedentes, volumen dispensado y crecimiento mensual/anual.
          </p>
        </div>
        <div className="admin-banner-actions">
          <select
            aria-label="Seleccionar período contable"
            className="admin-select"
            style={{ width: 'auto', minBlockSize: 38 }}
            value={periodo}
            onChange={(e) => {
              setPeriodo(e.target.value);
              setPaginaActual(1);
            }}
          >
            {PERIODOS.map((p) => (
              <option key={p.id} value={p.id}>
                {p.label}
              </option>
            ))}
          </select>
          <button
            type="button"
            className="admin-btn admin-btn-amber"
            onClick={() => exportarResumenFinanzas(periodo)}
          >
            Exportar Resumen CSV
          </button>
          <button
            type="button"
            className="admin-btn admin-btn-primary"
            onClick={() => {
              setForm((p) => ({ ...p, periodo: periodo === 'ALL' ? '2026-11' : periodo }));
              setModalOpen(true);
            }}
          >
            + Registrar Ingreso / Egreso
          </button>
        </div>
      </section>

      <div className="admin-tabs" role="tablist" aria-label="Vistas de Finanzas del Club">
        <button
          type="button"
          role="tab"
          aria-selected={vistaActiva === 'LIBRO'}
          className="admin-tab-btn"
          onClick={() => setVistaActiva('LIBRO')}
        >
          Libro de Movimientos &amp; Caja
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={vistaActiva === 'CRECIMIENTO'}
          className="admin-tab-btn"
          onClick={() => setVistaActiva('CRECIMIENTO')}
        >
          Evolución y Crecimiento (Mes / Año)
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={vistaActiva === 'PLANES'}
          className="admin-tab-btn"
          onClick={() => {
            setTarifarioForm({ extraGramPrice, wellnessPackPrecio: wellnessPack.precio });
            setVistaActiva('PLANES');
          }}
        >
          Planes y Precios ({membershipPlans.length})
        </button>
      </div>

      <section className="admin-kpi-grid" aria-label="Resumen financiero del período">
        <article className="admin-kpi-card">
          <div className="admin-kpi-top">
            <span className="admin-kpi-label">Ingresos Registrados</span>
            <span className="admin-pill admin-pill-green">Entradas</span>
          </div>
          <div className="admin-kpi-value" style={{ color: '#16A34A' }}>
            ${resumen.ingresos.toLocaleString('es-AR')}
          </div>
          <p className="admin-kpi-sub">Cuotas sociales + excedentes dispensados</p>
        </article>

        <article className="admin-kpi-card">
          <div className="admin-kpi-top">
            <span className="admin-kpi-label">Egresos Registrados</span>
            <span className="admin-pill admin-pill-danger">Salidas</span>
          </div>
          <div className="admin-kpi-value" style={{ color: '#DC2626' }}>
            ${resumen.egresos.toLocaleString('es-AR')}
          </div>
          <p className="admin-kpi-sub">Cultivo, laboratorio, logística y sede</p>
        </article>

        <article className="admin-kpi-card">
          <div className="admin-kpi-top">
            <span className="admin-kpi-label">Balance Neto</span>
            <span className={`admin-pill ${resumen.neto >= 0 ? 'admin-pill-blue' : 'admin-pill-danger'}`}>
              {resumen.neto >= 0 ? 'Superávit' : 'Déficit'}
            </span>
          </div>
          <div className="admin-kpi-value" style={{ color: resumen.neto >= 0 ? '#2563EB' : '#DC2626' }}>
            {resumen.neto >= 0 ? '+' : '-'}${Math.abs(resumen.neto).toLocaleString('es-AR')}
          </div>
          <p className="admin-kpi-sub">Pendiente de cobro en cuotas: ${resumen.cuotasPendientesArs.toLocaleString('es-AR')}</p>
        </article>

        <article className="admin-kpi-card is-featured">
          <div className="admin-kpi-top">
            <span className="admin-kpi-label">Dispensado &amp; Facturado</span>
            <span className="admin-pill admin-pill-warn">Stock / Club</span>
          </div>
          <div className="admin-kpi-value">
            {resumen.gramosDispensados} g • {resumen.goterosDispensados} got.
          </div>
          <p className="admin-kpi-sub">
            {resumen.pedidosCount} pedidos • Excedentes: ${resumen.excedentesIngresos.toLocaleString('es-AR')}
          </p>
        </article>
      </section>

      {vistaActiva === 'CRECIMIENTO' ? (
        <div className="admin-grid-split-wide">
          <section className="admin-card admin-fin-chart-card" aria-labelledby="growth-chart-title">
            <div className="admin-card-head">
              <div>
                <p className="admin-eyebrow">Análisis de evolución financiera</p>
                <h2 id="growth-chart-title" className="admin-card-title">
                  Ingresos vs. Egresos vs. Resultado Neto
                </h2>
              </div>
              <div className="admin-tabs" role="group" aria-label="Escala temporal del gráfico">
                <button
                  type="button"
                  className="admin-tab-btn"
                  aria-pressed={escalaGrafico === 'MENSUAL'}
                  onClick={() => setEscalaGrafico('MENSUAL')}
                >
                  Últimos 6 meses
                </button>
                <button
                  type="button"
                  className="admin-tab-btn"
                  aria-pressed={escalaGrafico === 'ANUAL'}
                  onClick={() => setEscalaGrafico('ANUAL')}
                >
                  Comparativo Anual
                </button>
              </div>
            </div>

            <div className="admin-fin-legend">
              <span className="admin-fin-legend-dot" style={{ color: '#16A34A' }}>
                Ingresos
              </span>
              <span className="admin-fin-legend-dot" style={{ color: '#EF4444' }}>
                Egresos
              </span>
              <span className="admin-fin-legend-dot" style={{ color: '#2563EB' }}>
                Balance Neto
              </span>
            </div>

            <div className="admin-fin-chart-grid" role="img" aria-label="Gráfico comparativo de ingresos, egresos y balance neto">
              {datosGrafico.map((item) => {
                const neto = item.ingresos - item.egresos;
                const hIng = Math.max(8, Math.round((item.ingresos / maxValorGrafico) * 150));
                const hEgr = Math.max(8, Math.round((item.egresos / maxValorGrafico) * 150));
                const hNet = Math.max(8, Math.round((Math.max(0, neto) / maxValorGrafico) * 150));
                return (
                  <div key={item.periodo || item.year} className="admin-fin-bar-col">
                    <div className="admin-fin-bars">
                      <div
                        className="admin-fin-bar is-ingreso"
                        style={{ height: `${hIng}px` }}
                        title={`Ingresos: $${item.ingresos.toLocaleString('es-AR')}`}
                      />
                      <div
                        className="admin-fin-bar is-egreso"
                        style={{ height: `${hEgr}px` }}
                        title={`Egresos: $${item.egresos.toLocaleString('es-AR')}`}
                      />
                      <div
                        className="admin-fin-bar is-neto"
                        style={{ height: `${hNet}px` }}
                        title={`Neto: $${neto.toLocaleString('es-AR')}`}
                      />
                    </div>
                    <span className="admin-fin-bar-label">{item.label}</span>
                    <span className="admin-fin-bar-meta">
                      Ing: ${(item.ingresos / 1000).toFixed(0)}k • Egr: ${(item.egresos / 1000).toFixed(0)}k
                    </span>
                    <span className="admin-fin-bar-meta" style={{ color: neto >= 0 ? '#2563EB' : '#DC2626', fontWeight: 700 }}>
                      {neto >= 0 ? '+' : '-'}${(Math.abs(neto) / 1000).toFixed(0)}k ({item.gramosDispensados} g)
                    </span>
                  </div>
                );
              })}
            </div>
          </section>

          <aside className="admin-card" aria-labelledby="biz-health-title">
            <div className="admin-card-head">
              <div>
                <p className="admin-eyebrow">Indicadores de negocio</p>
                <h2 id="biz-health-title" className="admin-card-title">
                  Salud Financiera del Club
                </h2>
              </div>
              <span className={`admin-pill ${crecimientoKpis.momPct >= 0 ? 'admin-pill-green' : 'admin-pill-danger'}`}>
                {crecimientoKpis.momPct >= 0 ? `+${crecimientoKpis.momPct}%` : `${crecimientoKpis.momPct}%`} MoM
              </span>
            </div>

            <div className="admin-subgrid-2">
              <div className="admin-info-box">
                <span className="admin-info-lbl">Margen Operativo Neto</span>
                <span className="admin-info-val">{crecimientoKpis.margenPct}%</span>
                <span className="admin-info-sub">Sobre ingresos de Noviembre</span>
              </div>
              <div className="admin-info-box">
                <span className="admin-info-lbl">Ingreso Prom. / Socio</span>
                <span className="admin-info-val">${crecimientoKpis.ticketSocio.toLocaleString('es-AR')}</span>
                <span className="admin-info-sub">Cuota + excedente promedio</span>
              </div>
            </div>

            <div>
              <h3 className="admin-info-lbl" style={{ marginBottom: 10 }}>
                Distribución Histórica de Egresos
              </h3>
              <div className="admin-fin-breakdown-list">
                {crecimientoKpis.egrBreakdown.map((eb, idx) => (
                  <div key={eb.cat} className="admin-fin-breakdown-item">
                    <div className="admin-fin-breakdown-head">
                      <span>{eb.label}</span>
                      <span>
                        ${eb.monto.toLocaleString('es-AR')} ({eb.pct}%)
                      </span>
                    </div>
                    <div className="admin-fin-breakdown-track">
                      <div
                        className={`admin-fin-breakdown-fill ${
                          idx === 0 ? 'is-green' : idx === 1 ? 'is-amber' : idx === 2 ? '' : 'is-danger'
                        }`}
                        style={{ width: `${eb.pct}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </aside>
        </div>
      ) : vistaActiva === 'LIBRO' ? (
        <div className="admin-grid-split-wide">
          <section className="admin-card" aria-labelledby="caja-table-title">
            <div className="admin-card-head">
              <div>
                <h2 id="caja-table-title" className="admin-card-title">
                  Libro de Movimientos ({movimientosFiltrados.length})
                </h2>
              </div>

              <div className="admin-tabs" role="group" aria-label="Filtrar movimientos de caja">
                {[
                  { id: 'TODOS', label: 'Todos' },
                  { id: 'INGRESOS', label: 'Ingresos' },
                  { id: 'EGRESOS', label: 'Egresos' },
                  { id: 'EXCEDENTES', label: 'Excedentes' },
                ].map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    className="admin-tab-btn"
                    aria-pressed={filtroTipo === t.id}
                    onClick={() => {
                      setFiltroTipo(t.id);
                      setPaginaActual(1);
                    }}
                  >
                    {t.label}
                  </button>
                ))}
              </div>

              <search>
                <form className="admin-search-form" onSubmit={(e) => e.preventDefault()}>
                  <label htmlFor="buscar-fin" className="admin-sr-only">
                    Buscar por concepto o comprobante
                  </label>
                  <input
                    id="buscar-fin"
                    type="search"
                    className="admin-input"
                    placeholder="Buscar concepto, comprobante..."
                    value={busqueda}
                    onChange={(e) => {
                      setBusqueda(e.target.value);
                      setPaginaActual(1);
                    }}
                  />
                </form>
              </search>
            </div>

            <div tabIndex={0} role="region" aria-labelledby="caja-caption" className="admin-table-wrapper">
              <table className="admin-table">
                <caption id="caja-caption">Registro de ingresos y egresos mensuales del club</caption>
                <thead>
                  <tr>
                    <th>Concepto &amp; Fecha</th>
                    <th>Categoría</th>
                    <th>Medio / Comp.</th>
                    <th>Monto (ARS)</th>
                  </tr>
                </thead>
                <tbody>
                  {movimientosPaginados.length === 0 ? (
                    <tr>
                      <td colSpan={4}>No hay movimientos registrados con ese filtro en el período.</td>
                    </tr>
                  ) : (
                    movimientosPaginados.map((mov) => (
                      <tr key={mov.id}>
                        <th scope="row">
                          <span className="admin-cell-main">{mov.concepto}</span>
                          <span className="admin-cell-sub">
                            {mov.id} • {mov.fecha} ({mov.periodo})
                          </span>
                        </th>
                        <td data-label="Categoría">
                          <span
                            className={`admin-pill ${
                              mov.tipo === 'INGRESO'
                                ? mov.categoria === 'EXCEDENTE_DISPENSACION'
                                  ? 'admin-pill-warn'
                                  : 'admin-pill-green'
                                : 'admin-pill-danger'
                            }`}
                          >
                            {mov.tipo} • {CATEGORIA_LABELS[mov.categoria] || mov.categoria}
                          </span>
                        </td>
                        <td data-label="Comprobante">
                          <span className="admin-cell-main">{mov.medioPago}</span>
                          <span className="admin-cell-sub">{mov.comprobante}</span>
                        </td>
                        <td data-label="Monto">
                          <span
                            className="admin-cell-main"
                            style={{ color: mov.tipo === 'INGRESO' ? '#16A34A' : '#DC2626' }}
                          >
                            {mov.tipo === 'INGRESO' ? '+' : '-'}${mov.montoArs.toLocaleString('es-AR')}
                          </span>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            <AdminPagination
              totalItems={movimientosFiltrados.length}
              pageSize={MOVIMIENTOS_PER_PAGE}
              currentPage={paginaSegura}
              onPageChange={setPaginaActual}
              itemLabel="movimientos"
            />
          </section>

          <aside className="admin-card" aria-labelledby="desglose-title">
            <div className="admin-card-head">
              <div>
                <p className="admin-eyebrow">Cierre consolidado</p>
                <h2 id="desglose-title" className="admin-card-title">
                  Facturado vs. Dispensado
                </h2>
              </div>
              <span className="admin-pill admin-pill-cream">
                {PERIODOS.find((p) => p.id === periodo)?.label}
              </span>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div className="admin-info-box">
                <span className="admin-info-lbl">Aportes por Membresías (Cuotas)</span>
                <span className="admin-info-val">${resumen.cuotasIngresos.toLocaleString('es-AR')} ARS</span>
                <span className="admin-info-sub">
                  Pendiente por cobrar este mes: ${resumen.cuotasPendientesArs.toLocaleString('es-AR')} ARS
                </span>
              </div>

              <div className="admin-info-box">
                <span className="admin-info-lbl">Excedentes Dispensados Fuera de Plan</span>
                <span className="admin-info-val">${resumen.excedentesIngresos.toLocaleString('es-AR')} ARS</span>
                <span className="admin-info-sub">
                  Tarifa única vigente fuera de plan: ${extraGramPrice.toLocaleString('es-AR')}/g
                </span>
              </div>

              <div className="admin-info-box">
                <span className="admin-info-lbl">Volumen Total Dispensado (Socios activos)</span>
                <span className="admin-info-val">
                  {resumen.gramosDispensados} g de flores • {resumen.goterosDispensados} goteros
                </span>
                <span className="admin-info-sub">{resumen.pedidosCount} remitos activos/entregados</span>
              </div>

              <div className="admin-info-box">
                <span className="admin-info-lbl">Egresos de Cultivo &amp; Laboratorio</span>
                <span className="admin-info-val">${resumen.egresosCultivoLab.toLocaleString('es-AR')} ARS</span>
                <span className="admin-info-sub">Análisis cromatográficos + insumos de salas</span>
              </div>
            </div>
          </aside>
        </div>
      ) : null}

      {vistaActiva === 'PLANES' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <section className="admin-card" aria-labelledby="tarifario-base-title">
            <div className="admin-card-head">
              <div>
                <h2 id="tarifario-base-title" className="admin-card-title">
                  Tarifario General de Excedentes y Derivados
                </h2>
                <p className="admin-cell-sub">
                  Cualquier cambio se refleja inmediatamente en el Dispensario, Checkout y Membresía del Portal de Socios.
                </p>
              </div>
            </div>

            <form
              className="admin-form-grid"
              onSubmit={(e) => {
                e.preventDefault();
                actualizarConfigPrecios({
                  extraGramPrice: tarifarioForm.extraGramPrice,
                  wellnessPackPrecio: tarifarioForm.wellnessPackPrecio,
                });
              }}
            >
              <div className="admin-field">
                <label htmlFor="cfg-extra-g" className="admin-label">
                  Precio por gramo fuera de plan / Excedente ($ ARS / g)
                </label>
                <input
                  id="cfg-extra-g"
                  type="number"
                  min="0"
                  step="500"
                  className="admin-input"
                  value={tarifarioForm.extraGramPrice}
                  onChange={(e) =>
                    setTarifarioForm((p) => ({ ...p, extraGramPrice: Number(e.target.value) }))
                  }
                />
                <span className="admin-cell-sub">
                  Punto único de configuración para todo gramo solicitado por encima del cupo mensual del plan.
                </span>
              </div>

              <div className="admin-field">
                <label htmlFor="cfg-pack" className="admin-label">
                  {wellnessPack.nombre} ($ ARS / mes)
                </label>
                <input
                  id="cfg-pack"
                  type="number"
                  min="0"
                  step="1000"
                  className="admin-input"
                  value={tarifarioForm.wellnessPackPrecio}
                  onChange={(e) =>
                    setTarifarioForm((p) => ({ ...p, wellnessPackPrecio: Number(e.target.value) }))
                  }
                />
              </div>

              <div className="admin-dialog-actions">
                <button type="submit" className="admin-btn admin-btn-primary">
                  Guardar Tarifario General
                </button>
              </div>
            </form>
          </section>

          <section className="admin-card" aria-labelledby="planes-config-title">
            <div className="admin-card-head">
              <div>
                <h2 id="planes-config-title" className="admin-card-title">
                  Membresías Configuradas ({membershipPlans.length})
                </h2>
                <p className="admin-cell-sub">
                  Editá cuota mensual, cupo en gramos, envíos y derivados. El valor $/g dentro del plan se calcula automáticamente; los excedentes usan el Tarifario General (${extraGramPrice.toLocaleString('es-AR')}/g).
                </p>
              </div>
            </div>

            <div tabIndex={0} role="region" aria-labelledby="planes-table-caption" className="admin-table-wrapper">
              <table className="admin-table">
                <caption id="planes-table-caption">Planes de membresía activos y tarifas</caption>
                <thead>
                  <tr>
                    <th>Plan</th>
                    <th>Cupo Mensual</th>
                    <th>Cuota Mensual ($/g incluido)</th>
                    <th>Incluye</th>
                    <th style={{ textAlign: 'end' }}>Acción</th>
                  </tr>
                </thead>
                <tbody>
                  {membershipPlans.map((plan) => (
                    <tr key={plan.id}>
                      <th scope="row">
                        <span className="admin-cell-main">{plan.nombre}</span>
                        <span className="admin-cell-sub">{plan.descripcion}</span>
                      </th>
                      <td data-label="Cupo">{plan.gramos} g</td>
                      <td data-label="Cuota">
                        <span className="admin-cell-main">${plan.precio.toLocaleString('es-AR')}</span>
                        <span className="admin-cell-sub">${plan.precioGramo.toLocaleString('es-AR')}/g incluido</span>
                      </td>
                      <td data-label="Incluye">
                        <span className="admin-cell-sub">
                          {plan.enviosIncluidos} envío(s) CABA
                          {plan.goterosIncluidos > 0 ? ` • ${plan.goterosIncluidos} derivado(s)` : ''}
                        </span>
                      </td>
                      <td data-label="Acción" style={{ textAlign: 'end' }}>
                        <button
                          type="button"
                          className="admin-btn admin-btn-outline admin-btn-sm"
                          onClick={() => setPlanEditModal({ ...plan })}
                        >
                          Editar Plan
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      )}

      <AdminDialog
        open={Boolean(planEditModal)}
        onClose={() => setPlanEditModal(null)}
        title={planEditModal ? `Editar ${planEditModal.nombre}` : 'Editar Plan'}
      >
        {planEditModal && (
          <form
            className="admin-form-grid"
            onSubmit={(e) => {
              e.preventDefault();
              actualizarPlanMembresia(planEditModal.id, planEditModal);
              setPlanEditModal(null);
            }}
          >
            <div className="admin-field admin-field-full">
              <label htmlFor="pl-nombre" className="admin-label">Nombre del Plan *</label>
              <input
                id="pl-nombre"
                type="text"
                className="admin-input"
                required
                value={planEditModal.nombre}
                onChange={(e) => setPlanEditModal((p) => ({ ...p, nombre: e.target.value }))}
              />
            </div>

            <div className="admin-field">
              <label htmlFor="pl-gramos" className="admin-label">Gramos Mensuales Incluidos *</label>
              <input
                id="pl-gramos"
                type="number"
                min="1"
                max="40"
                className="admin-input"
                required
                value={planEditModal.gramos}
                onChange={(e) => setPlanEditModal((p) => ({ ...p, gramos: Number(e.target.value) }))}
              />
            </div>

            <div className="admin-field">
              <label htmlFor="pl-precio" className="admin-label">Cuota Mensual ($ ARS) *</label>
              <input
                id="pl-precio"
                type="number"
                min="0"
                step="1000"
                className="admin-input"
                required
                value={planEditModal.precio}
                onChange={(e) => setPlanEditModal((p) => ({ ...p, precio: Number(e.target.value) }))}
              />
            </div>

            <div className="admin-field admin-field-full admin-info-box">
              <span className="admin-info-lbl">
                Valor informativo dentro del plan: $
                {Math.round(
                  Number(planEditModal.precio || 0) / Math.max(1, Number(planEditModal.gramos || 1))
                ).toLocaleString('es-AR')}
                /g
              </span>
              <span className="admin-info-sub">
                Cualquier gramo excedente por fuera del cupo del plan se liquida al valor único del Tarifario General (${extraGramPrice.toLocaleString('es-AR')}/g).
              </span>
            </div>

            <div className="admin-field">
              <label htmlFor="pl-envios" className="admin-label">Envíos CABA Incluidos</label>
              <input
                id="pl-envios"
                type="number"
                min="0"
                className="admin-input"
                value={planEditModal.enviosIncluidos}
                onChange={(e) =>
                  setPlanEditModal((p) => ({ ...p, enviosIncluidos: Number(e.target.value) }))
                }
              />
            </div>

            <div className="admin-field">
              <label htmlFor="pl-goteros" className="admin-label">Derivados / Goteros Incluidos</label>
              <input
                id="pl-goteros"
                type="number"
                min="0"
                className="admin-input"
                value={planEditModal.goterosIncluidos}
                onChange={(e) =>
                  setPlanEditModal((p) => ({ ...p, goterosIncluidos: Number(e.target.value) }))
                }
              />
            </div>

            <div className="admin-field admin-field-full">
              <label htmlFor="pl-desc" className="admin-label">Descripción</label>
              <input
                id="pl-desc"
                type="text"
                className="admin-input"
                value={planEditModal.descripcion}
                onChange={(e) => setPlanEditModal((p) => ({ ...p, descripcion: e.target.value }))}
              />
            </div>

            <div className="admin-dialog-actions">
              <button
                type="button"
                className="admin-btn admin-btn-outline"
                onClick={() => setPlanEditModal(null)}
              >
                Cancelar
              </button>
              <button type="submit" className="admin-btn admin-btn-primary">
                Guardar Cambios del Plan
              </button>
            </div>
          </form>
        )}
      </AdminDialog>

      <AdminDialog
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Registrar Movimiento de Caja"
      >
        <form onSubmit={handleSubmit} className="admin-form-grid">
          <div className="admin-field">
            <label htmlFor="fin-tipo" className="admin-label">
              Tipo *
            </label>
            <select
              id="fin-tipo"
              className="admin-select"
              value={form.tipo}
              onChange={(e) => {
                const nextTipo = e.target.value;
                setForm((p) => ({
                  ...p,
                  tipo: nextTipo,
                  categoria: nextTipo === 'INGRESO' ? 'CUOTA_SOCIAL' : 'INSUMOS_CULTIVO',
                }));
              }}
            >
              <option value="INGRESO">Ingreso (+)</option>
              <option value="EGRESO">Egreso (-)</option>
            </select>
          </div>

          <div className="admin-field">
            <label htmlFor="fin-cat" className="admin-label">
              Categoría *
            </label>
            <select
              id="fin-cat"
              className="admin-select"
              value={form.categoria}
              onChange={(e) => setForm((p) => ({ ...p, categoria: e.target.value }))}
            >
              {Object.entries(CATEGORIA_LABELS).map(([k, lbl]) => (
                <option key={k} value={k}>
                  {lbl}
                </option>
              ))}
            </select>
          </div>

          <div className="admin-field">
            <label htmlFor="fin-monto" className="admin-label">
              Monto (ARS) *
            </label>
            <input
              id="fin-monto"
              type="number"
              min="1"
              step="100"
              className="admin-input"
              required
              placeholder="Ej: 185000"
              value={form.montoArs}
              onChange={(e) => setForm((p) => ({ ...p, montoArs: e.target.value }))}
            />
          </div>

          <div className="admin-field">
            <label htmlFor="fin-periodo" className="admin-label">
              Período Mensual *
            </label>
            <select
              id="fin-periodo"
              className="admin-select"
              value={form.periodo}
              onChange={(e) => setForm((p) => ({ ...p, periodo: e.target.value }))}
            >
              <option value="2026-11">Noviembre 2026</option>
              <option value="2026-10">Octubre 2026</option>
            </select>
          </div>

          <div className="admin-field">
            <label htmlFor="fin-medio" className="admin-label">
              Medio de Pago
            </label>
            <select
              id="fin-medio"
              className="admin-select"
              value={form.medioPago}
              onChange={(e) => setForm((p) => ({ ...p, medioPago: e.target.value }))}
            >
              <option value="Transferencia">Transferencia</option>
              <option value="Efectivo Sede">Efectivo Sede</option>
              <option value="Mercado Pago">Mercado Pago</option>
            </select>
          </div>

          <div className="admin-field">
            <label htmlFor="fin-comp" className="admin-label">
              N° Comprobante / Factura
            </label>
            <input
              id="fin-comp"
              type="text"
              className="admin-input"
              placeholder="#REC-9012 o FC-A 0041"
              value={form.comprobante}
              onChange={(e) => setForm((p) => ({ ...p, comprobante: e.target.value }))}
            />
          </div>

          <div className="admin-field admin-field-full">
            <label htmlFor="fin-conc" className="admin-label">
              Concepto / Descripción *
            </label>
            <input
              id="fin-conc"
              type="text"
              className="admin-input"
              required
              placeholder="Ej: Compra de frascos, pago análisis cromatográfico o aporte cuota..."
              value={form.concepto}
              onChange={(e) => setForm((p) => ({ ...p, concepto: e.target.value }))}
            />
          </div>

          <div className="admin-dialog-actions">
            <button type="button" className="admin-btn admin-btn-outline" onClick={() => setModalOpen(false)}>
              Cancelar
            </button>
            <button type="submit" className="admin-btn admin-btn-primary">
              Guardar Movimiento
            </button>
          </div>
        </form>
      </AdminDialog>
    </AdminShell>
  );
}
