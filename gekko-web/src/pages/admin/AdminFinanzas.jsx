import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { adminApi } from '../../api/endpoints';
import {
  createGovernanceCashMovement,
  listGovernanceArcaReceipts,
  upsertGovernanceArcaReceipt,
} from '../../api/governance';
import AdminShell from '../../components/AdminShell';
import AdminDialog from '../../components/AdminDialog';
import AdminPagination from '../../components/AdminPagination';
import { CajaSocietariaPanel } from './AdminCaja';
import {
  FinancialEvolutionChart,
  ExpenseDonutChart,
} from '../../components/AdminCharts';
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

const MESES_ES = [
  'Enero',
  'Febrero',
  'Marzo',
  'Abril',
  'Mayo',
  'Junio',
  'Julio',
  'Agosto',
  'Septiembre',
  'Octubre',
  'Noviembre',
  'Diciembre',
];

function formatPeriodoCorto(ym) {
  if (!ym || typeof ym !== 'string' || !ym.includes('-')) return '—';
  const [y, m] = ym.split('-');
  const idx = Number(m) - 1;
  const mes = MESES_ES[idx] ? MESES_ES[idx].slice(0, 3) : m;
  return `${mes} ${y}`;
}

function formatPeriodoLabel(periodoId) {
  if (periodoId === 'ALL') return 'Todo el año';
  const [year, month] = String(periodoId || '').split('-');
  const monthIdx = Number(month) - 1;
  if (year && monthIdx >= 0 && monthIdx < 12) {
    return `${MESES_ES[monthIdx]} ${year}`;
  }
  return periodoId;
}

const MEDIO_PAGO_LABELS = {
  Transferencia: 'Transferencia Bancaria',
  'Transferencia Bancaria': 'Transferencia Bancaria',
  'Efectivo Sede': 'Efectivo en Sede',
  'Efectivo en Sede': 'Efectivo en Sede',
  'Mercado Pago': 'Mercado Pago',
};

function formatMedioPago(val) {
  if (!val) return '—';
  return MEDIO_PAGO_LABELS[String(val).trim()] || val;
}

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function formatShortRef(id) {
  const str = String(id || '').trim();
  if (!str) return '—';
  return UUID_RE.test(str) ? `#${str.slice(0, 8)}` : str;
}

function parseMovimientoInfo(mov) {
  const raw = String(mov?.concepto || '').trim();
  const comp = String(mov?.comprobante || '').trim();

  // Quitar prefijo duplicado del número de comprobante (ya está en la columna Medio / Comprobante)
  let cleaned = raw;
  if (comp && comp !== '—') {
    const escaped = comp.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    cleaned = cleaned.replace(new RegExp(`^${escaped}\\s*[—–-]\\s*`, 'i'), '').trim();
  }

  const segments = cleaned
    .split(/\s+[—–]\s+/)
    .map((s) => s.trim())
    .filter(Boolean);

  let proveedor = String(mov?.proveedorNombre || '').trim();
  let cuerpo = cleaned;

  if (segments.length >= 2) {
    if (!proveedor) {
      proveedor = segments[0];
    }
    if (segments[0].toLowerCase() === proveedor.toLowerCase()) {
      cuerpo = segments.slice(1).join(' — ');
    }
  }

  const items = cuerpo
    .split(/\s+\+\s+/)
    .map((s) => s.trim())
    .filter(Boolean);

  const firstItem = items[0] || cuerpo || raw;
  const baseTitle = proveedor && cuerpo && proveedor.toLowerCase() !== firstItem.toLowerCase()
    ? `${proveedor} — ${firstItem}`
    : firstItem;

  const maxLen = 58;
  const isTruncated = baseTitle.length > maxLen || items.length > 1 || cleaned !== raw;
  const compactTitle =
    baseTitle.length > maxLen ? `${baseTitle.slice(0, maxLen - 1).trimEnd()}…` : baseTitle;

  return {
    compactTitle,
    proveedor,
    cuerpo,
    items,
    extraItemsCount: Math.max(0, items.length - 1),
    isTruncated,
    fullConcepto: raw,
  };
}

const MOVIMIENTOS_PER_PAGE = 5;
const LEGACY_ARCA_RECEIPTS_KEY = 'gekko-arca-receipts-v1';

function readLegacyArcaReceiptsState() {
  try {
    const raw = localStorage.getItem(LEGACY_ARCA_RECEIPTS_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

export default function AdminFinanzas() {
  const {
    socios,
    pedidos,
    extraGramPrice,
    finanzasMovimientos,
    finanzasHistorico,
    finanzasAnualBase,
    registrarMovimientoFinanciero,
    extraerComprobanteFinanciero,
    abrirDocumentoS3,
    exportarResumenFinanzas,
  } = useAdmin();

  const periodosDisponibles = useMemo(() => {
    const unique = Array.from(
      new Set(finanzasMovimientos.map((m) => m.periodo).filter(Boolean)),
    ).sort((a, b) => b.localeCompare(a));
    if (unique.length === 0) {
      const current = new Date().toISOString().slice(0, 7);
      unique.push(current);
    }
    return [
      ...unique.map((id) => ({ id, label: formatPeriodoLabel(id) })),
      { id: 'ALL', label: 'Todo el año' },
    ];
  }, [finanzasMovimientos]);

  const [searchParams, setSearchParams] = useSearchParams();
  const [vistaActiva, setVistaActiva] = useState(() => {
    const tab = searchParams.get('tab');
    if (tab === 'caja-igj') return 'CAJA_IGJ';
    if (tab === 'arca') return 'ARCA';
    return 'LIBRO';
  }); // LIBRO | CAJA_IGJ | ARCA | CRECIMIENTO
  const [arcaReceipts, setArcaReceipts] = useState({});
  const [arcaCopiedKey, setArcaCopiedKey] = useState('');
  const [enviarActaCd, setEnviarActaCd] = useState(false);
  const [escalaGrafico, setEscalaGrafico] = useState('MENSUAL'); // MENSUAL | ANUAL
  const [periodoSeleccionado, setPeriodoSeleccionado] = useState('');
  const periodo =
    periodoSeleccionado &&
    periodosDisponibles.some((p) => p.id === periodoSeleccionado)
      ? periodoSeleccionado
      : periodosDisponibles[0]?.id || 'ALL';
  const setPeriodo = setPeriodoSeleccionado;
  const [filtroTipo, setFiltroTipo] = useState('TODOS');
  const [busqueda, setBusqueda] = useState('');
  const [paginaActual, setPaginaActual] = useState(1);
  const [modalOpen, setModalOpen] = useState(false);
  const [movDetalle, setMovDetalle] = useState(null);

  const [form, setForm] = useState({
    tipo: 'EGRESO',
    categoria: 'INSUMOS_CULTIVO',
    periodo: new Date().toISOString().slice(0, 7),
    monedaComprobante: 'ARS',
    montoUsd: '',
    tipoCambio: '',
    montoArs: '',
    medioPago: 'Transferencia Bancaria',
    comprobante: '',
    proveedorNombre: '',
    proveedorCuit: '',
    documentoId: '',
    concepto: '',
  });
  const [extractingFile, setExtractingFile] = useState(false);
  const [extractFeedback, setExtractFeedback] = useState(null);
  const [extractError, setExtractError] = useState('');

  const handleMonedaChange = (nextMoneda) => {
    setForm((prev) => {
      if (nextMoneda === 'USD') {
        const nextUsd = prev.montoUsd || prev.montoArs || '';
        const usdNum = Number(nextUsd);
        const tcNum = Number(prev.tipoCambio);
        const computedArs =
          Number.isFinite(usdNum) && usdNum > 0 && Number.isFinite(tcNum) && tcNum > 0
            ? String(Math.round(usdNum * tcNum))
            : '';
        return {
          ...prev,
          monedaComprobante: 'USD',
          montoUsd: nextUsd,
          montoArs: computedArs,
        };
      }
      // Cambio a ARS: si no había montoArs cargado, rescatar el importe original
      const fallbackArs =
        prev.montoArs ||
        (prev.montoUsd && Number(prev.montoUsd) > 0
          ? String(Math.round(Number(prev.montoUsd)))
          : '');
      return {
        ...prev,
        monedaComprobante: 'ARS',
        montoArs: fallbackArs,
      };
    });
  };

  const handleUsdFieldChange = (field, rawValue) => {
    setForm((prev) => {
      const next = { ...prev, [field]: rawValue };
      const usdNum = Number(next.montoUsd);
      const tcNum = Number(next.tipoCambio);
      if (
        next.monedaComprobante === 'USD' &&
        Number.isFinite(usdNum) &&
        usdNum > 0 &&
        Number.isFinite(tcNum) &&
        tcNum > 0
      ) {
        next.montoArs = String(Math.round(usdNum * tcNum));
      }
      return next;
    });
  };

  const modalPeriodOptions = useMemo(() => {
    const base = new Set();
    const now = new Date();
    for (let i = 0; i < 6; i += 1) {
      const d = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - i, 1));
      base.add(`${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, '0')}`);
    }
    if (form.periodo) base.add(form.periodo);
    periodosDisponibles.forEach((p) => {
      if (p.id !== 'ALL') base.add(p.id);
    });
    return Array.from(base)
      .sort((a, b) => b.localeCompare(a))
      .map((id) => ({ id, label: formatPeriodoLabel(id) }));
  }, [form.periodo, periodosDisponibles]);

  const handleInvoiceFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setExtractingFile(true);
    setExtractFeedback(null);
    setExtractError('');
    try {
      const extractor =
        extraerComprobanteFinanciero || adminApi.extraerComprobanteFinanciero;
      const res = await extractor(file);
      if (!res) {
        setExtractError('El servidor no devolvió datos para este archivo.');
        return;
      }
      const sug = res.sugerencia || {};
      const detectedMoneda = sug.moneda === 'USD' ? 'USD' : 'ARS';
      setForm((prev) => ({
        ...prev,
        tipo: 'EGRESO',
        categoria: sug.categoriaSugerida || prev.categoria,
        periodo: sug.periodo || prev.periodo,
        monedaComprobante: detectedMoneda,
        montoUsd:
          detectedMoneda === 'USD' && sug.montoOriginal != null
            ? String(sug.montoOriginal)
            : '',
        tipoCambio:
          detectedMoneda === 'USD' && sug.tipoCambio != null
            ? String(sug.tipoCambio)
            : '',
        montoArs:
          sug.montoArs != null
            ? String(sug.montoArs)
            : detectedMoneda === 'USD'
              ? ''
              : prev.montoArs,
        comprobante: sug.comprobanteRef || prev.comprobante,
        proveedorNombre: sug.proveedorNombre || prev.proveedorNombre,
        proveedorCuit: sug.proveedorCuit || prev.proveedorCuit,
        documentoId: res.document?.id || '',
        concepto: sug.conceptoSugerido || prev.concepto,
      }));
      setExtractFeedback({
        fileName: file.name,
        confianza: sug.confianza || 'MEDIA',
        metodo: sug.metodo,
        moneda: detectedMoneda,
        monedaConfirmada: Boolean(sug.monedaConfirmada),
        montoOriginal: sug.montoOriginal,
        tipoCambio: sug.tipoCambio,
        cae: sug.cae,
        warnings: sug.warnings || [],
        duplicado: res.duplicado || { detectado: false },
      });
    } catch (err) {
      setExtractError(
        err?.message ||
          'No se pudo analizar la factura. Verificá que gekko-back esté reiniciado y corriendo en el puerto 3001.',
      );
    } finally {
      setExtractingFile(false);
    }
  };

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

  // Serie mensual combinando histórico + todos los meses en vivo registrados en PostgreSQL
  const serieMensual = useMemo(() => {
    const byPeriodo = new Map();
    const shortMonth = (ym) => {
      const [y, m] = String(ym || '').split('-');
      const idx = Number(m) - 1;
      const mes = MESES_ES[idx] ? MESES_ES[idx].slice(0, 3) : m;
      return `${mes} ${String(y || '').slice(-2)}`;
    };

    (finanzasHistorico || []).forEach((h) => {
      if (!h.periodo) return;
      byPeriodo.set(h.periodo, {
        periodo: h.periodo,
        label: h.label || shortMonth(h.periodo),
        ingresos: Number(h.ingresos || 0),
        egresos: Number(h.egresos || 0),
        sociosActivos: Number(h.sociosActivos || 0),
        gramosDispensados: Number(h.gramosDispensados || 0),
      });
    });

    const livePeriodos = Array.from(
      new Set(finanzasMovimientos.map((m) => m.periodo).filter(Boolean))
    ).sort();
    const gramosActivos = socios.reduce((acc, s) => acc + (s.cupoUsadoGramos || 0), 0);
    const sociosActivosCount = socios.filter((s) => s.estado === 'ACTIVO').length;

    livePeriodos.forEach((p, idx) => {
      const items = finanzasMovimientos.filter((m) => m.periodo === p);
      const ingresos = items
        .filter((m) => m.tipo === 'INGRESO')
        .reduce((a, b) => a + b.montoArs, 0);
      const egresos = items
        .filter((m) => m.tipo === 'EGRESO')
        .reduce((a, b) => a + b.montoArs, 0);
      const isLatest = idx === livePeriodos.length - 1;
      const existing = byPeriodo.get(p);

      byPeriodo.set(p, {
        periodo: p,
        label: shortMonth(p),
        ingresos,
        egresos,
        sociosActivos: isLatest
          ? sociosActivosCount
          : existing?.sociosActivos || Math.max(1, sociosActivosCount - 1),
        gramosDispensados: isLatest
          ? gramosActivos
          : existing?.gramosDispensados || Math.max(0, Math.round(gramosActivos * 0.85)),
      });
    });

    return Array.from(byPeriodo.values())
      .sort((a, b) => a.periodo.localeCompare(b.periodo))
      .slice(-6);
  }, [finanzasHistorico, finanzasMovimientos, socios]);

  const serieAnual = useMemo(() => {
    const tot2026Ing = serieMensual.reduce((a, b) => a + b.ingresos, 0);
    const tot2026Egr = serieMensual.reduce((a, b) => a + b.egresos, 0);
    const tot2026Gr = serieMensual.reduce((a, b) => a + (b.gramosDispensados || 0), 0);
    const firstLbl = serieMensual[0]?.label?.split(' ')[0] || 'Jun';
    const lastLbl = serieMensual[serieMensual.length - 1]?.label?.split(' ')[0] || 'Dic';
    return [
      ...(finanzasAnualBase || []),
      {
        year: '2026',
        label: `2026 (${firstLbl}–${lastLbl})`,
        ingresos: tot2026Ing,
        egresos: tot2026Egr,
        gramosDispensados: tot2026Gr,
      },
    ];
  }, [finanzasAnualBase, serieMensual]);

  const crecimientoKpis = useMemo(() => {
    const actual = serieMensual[serieMensual.length - 1] || {
      periodo: '',
      label: 'Período actual',
      ingresos: 0,
      egresos: 0,
      sociosActivos: 1,
      gramosDispensados: 0,
    };
    const previo = serieMensual[serieMensual.length - 2] || {
      ingresos: 1,
      egresos: 1,
      gramosDispensados: 1,
    };
    const momPct =
      previo.ingresos > 0
        ? Math.round(((actual.ingresos - previo.ingresos) / previo.ingresos) * 100)
        : 0;
    const margenPct =
      actual.ingresos > 0
        ? Math.round(((actual.ingresos - actual.egresos) / actual.ingresos) * 100)
        : 0;
    const ticketSocio =
      actual.sociosActivos > 0 ? Math.round(actual.ingresos / actual.sociosActivos) : 0;
    const egrCats = ['INSUMOS_CULTIVO', 'LABORATORIO', 'LOGISTICA', 'HONORARIOS', 'OTRO'].map(
      (cat) => {
        const monto = finanzasMovimientos
          .filter((m) => m.tipo === 'EGRESO' && m.categoria === cat)
          .reduce((a, b) => a + b.montoArs, 0);
        return { cat, label: CATEGORIA_LABELS[cat], monto };
      }
    );
    const totEgrAll = Math.max(1, egrCats.reduce((a, b) => a + b.monto, 0));
    const actualPeriodLabel =
      periodosDisponibles.find((p) => p.id === actual.periodo)?.label || actual.label;

    return {
      momPct,
      margenPct,
      ticketSocio,
      actualPeriodLabel,
      gramosActual: actual.gramosDispensados,
      egrBreakdown: egrCats.map((item) => ({
        ...item,
        pct: Math.round((item.monto / totEgrAll) * 100),
      })),
    };
  }, [serieMensual, finanzasMovimientos, periodosDisponibles]);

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

  const consolidadoArca = useMemo(() => {
    const byKey = new Map();
    const socioById = new Map((socios || []).map((s) => [s.id, s]));

    const ingresos = (finanzasMovimientos || []).filter((m) => {
      if (m.tipo !== 'INGRESO') return false;
      if (periodo !== 'ALL' && m.periodo !== periodo) return false;
      return true;
    });

    ingresos.forEach((m) => {
      const medio = String(m.medioPago || '').toLowerCase();
      const isTransferOrMp =
        medio.includes('transfer') ||
        medio.includes('banco') ||
        medio.includes('mercado') ||
        medio.includes('mp') ||
        medio.includes('cbu');

      let socioMatch = m.socioId ? socioById.get(m.socioId) : null;
      if (!socioMatch && m.concepto) {
        const cLow = String(m.concepto).toLowerCase();
        socioMatch = (socios || []).find(
          (s) => s.nombre && cLow.includes(String(s.nombre).toLowerCase()),
        );
      }

      const displayName = socioMatch
        ? socioMatch.nombre
        : m.proveedorNombre || String(m.concepto || 'Aporte sin identificar').split('—')[0].trim();
      const rowKey = `${m.periodo || 'SIN_PERIODO'}::${socioMatch?.id || displayName.toLowerCase()}`;

      if (!byKey.has(rowKey)) {
        byKey.set(rowKey, {
          key: rowKey,
          periodo: m.periodo || '—',
          periodoLabel: formatPeriodoLabel(m.periodo),
          socioNombre: displayName,
          socioId: socioMatch?.id || null,
          socioDni: socioMatch?.dni || null,
          count: 0,
          transferCount: 0,
          totalArs: 0,
          medios: new Set(),
        });
      }
      const acc = byKey.get(rowKey);
      acc.count += 1;
      if (isTransferOrMp) acc.transferCount += 1;
      acc.totalArs += Number(m.montoArs || 0);
      if (m.medioPago) acc.medios.add(m.medioPago);
    });

    return Array.from(byKey.values())
      .map((r) => ({ ...r, mediosList: Array.from(r.medios).join(', ') }))
      .sort((a, b) => b.periodo.localeCompare(a.periodo) || b.totalArs - a.totalArs);
  }, [finanzasMovimientos, periodo, socios]);

  useEffect(() => {
    let active = true;
    listGovernanceArcaReceipts()
      .then(async (rows) => {
        if (!active) return;
        const map = {};
        (Array.isArray(rows) ? rows : []).forEach((r) => {
          map[r.rowKey] = Boolean(r.emitted);
        });
        if (Object.keys(map).length === 0) {
          const legacy = readLegacyArcaReceiptsState();
          const legacyKeys = Object.keys(legacy).filter((k) => Boolean(legacy[k]));
          if (legacyKeys.length > 0) {
            await Promise.all(
              legacyKeys.map((rowKey) => {
                const [periodPart = 'SIN_PERIODO', socioPart = ''] = rowKey.split('::');
                return upsertGovernanceArcaReceipt({
                  rowKey,
                  period: periodPart,
                  socioId: socioPart || null,
                  beneficiaryName: '',
                  amountArs: 0,
                  emitted: true,
                }).catch(() => null);
              }),
            );
            legacyKeys.forEach((k) => {
              map[k] = true;
            });
            try {
              localStorage.removeItem(LEGACY_ARCA_RECEIPTS_KEY);
            } catch {
              // Ignore storage cleanup error
            }
          }
        }
        if (active) setArcaReceipts(map);
      })
      .catch(() => {
        if (active) setArcaReceipts(readLegacyArcaReceiptsState());
      });
    return () => {
      active = false;
    };
  }, []);

  const toggleArcaReceipt = async (row) => {
    const nextEmitted = !arcaReceipts[row.key];
    setArcaReceipts((prev) => ({ ...prev, [row.key]: nextEmitted }));
    try {
      await upsertGovernanceArcaReceipt({
        rowKey: row.key,
        period: row.periodo || 'SIN_PERIODO',
        socioId: row.socioId || null,
        beneficiaryName: row.socioNombre || '',
        amountArs: Math.round(Number(row.totalArs || 0)),
        emitted: nextEmitted,
      });
    } catch {
      setArcaReceipts((prev) => ({ ...prev, [row.key]: !nextEmitted }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const created = await registrarMovimientoFinanciero(form);
    if (!created) return;
    if (enviarActaCd && Number(form.montoArs) > 0) {
      try {
        const today = new Date().toISOString().slice(0, 10);
        const targetPeriod =
          form.periodo && /^\d{4}-\d{2}$/.test(form.periodo)
            ? form.periodo
            : today.slice(0, 7);
        const movementDate = today.startsWith(targetPeriod)
          ? today
          : `${targetPeriod}-01`;
        await createGovernanceCashMovement({
          movementDate,
          type: form.tipo === 'INGRESO' ? 'INGRESO' : 'EGRESO',
          concept: form.concepto.trim(),
          origin: form.medioPago || 'Carga directa',
          amountArs: Math.round(Number(form.montoArs)),
          invoiceFileKey: form.comprobante?.trim() || null,
          sendToPendingMinute: true,
        });
      } catch {
        // El movimiento operativo ya quedó guardado; no bloqueamos el cierre del modal.
      }
    }
    setEnviarActaCd(false);
    setForm({
      tipo: 'EGRESO',
      categoria: 'INSUMOS_CULTIVO',
      periodo: periodo === 'ALL' ? new Date().toISOString().slice(0, 7) : periodo,
      monedaComprobante: 'ARS',
      montoUsd: '',
      tipoCambio: '',
      montoArs: '',
      medioPago: 'Transferencia Bancaria',
      comprobante: '',
      proveedorNombre: '',
      proveedorCuit: '',
      documentoId: '',
      concepto: '',
    });
    setExtractFeedback(null);
    setExtractError('');
    setPaginaActual(1);
    setModalOpen(false);
  };

  const datosGrafico = escalaGrafico === 'MENSUAL' ? serieMensual : serieAnual;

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
            style={{ width: 'auto', minInlineSize: 168, minBlockSize: 40 }}
            value={periodo}
            onChange={(e) => {
              setPeriodo(e.target.value);
              setPaginaActual(1);
            }}
          >
            {periodosDisponibles.map((p) => (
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
          onClick={() => {
            setVistaActiva('LIBRO');
            setSearchParams({});
          }}
        >
          Libro de Movimientos &amp; Caja
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={vistaActiva === 'CAJA_IGJ'}
          className="admin-tab-btn"
          onClick={() => {
            setVistaActiva('CAJA_IGJ');
            setSearchParams({ tab: 'caja-igj' });
          }}
        >
          Aprobaciones &amp; Actas CD (IGJ)
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={vistaActiva === 'ARCA'}
          className="admin-tab-btn"
          onClick={() => {
            setVistaActiva('ARCA');
            setSearchParams({ tab: 'arca' });
          }}
        >
          Recibos ARCA ({consolidadoArca.length})
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={vistaActiva === 'CRECIMIENTO'}
          className="admin-tab-btn"
          onClick={() => {
            setVistaActiva('CRECIMIENTO');
            setSearchParams({});
          }}
        >
          Evolución y Crecimiento (Mes / Año)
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

      {vistaActiva === 'CAJA_IGJ' ? (
        <CajaSocietariaPanel embedded />
      ) : vistaActiva === 'ARCA' ? (
        <section className="admin-card" aria-labelledby="arca-consolidado-title">
          <div className="admin-card-head">
            <div>
              <h2 id="arca-consolidado-title" className="admin-card-title">
                Consolidado Mensual por Socio — Recibo Único en ARCA
              </h2>
              <p className="admin-cell-sub">
                Instructivo contable: desde el perfil de ARCA de la Asociación (administrado por el
                Presidente), emití un recibo por concepto «Cuota social» del mes. Si un socio hizo
                varias transferencias en el mismo mes, emití <strong>un solo recibo</strong> por el
                total consolidado.
              </p>
            </div>
            <span className="admin-pill admin-pill-blue">
              {consolidadoArca.filter((r) => arcaReceipts[r.key]).length} / {consolidadoArca.length}{' '}
              emitidos
            </span>
          </div>

          {consolidadoArca.length === 0 ? (
            <p className="admin-cell-sub" style={{ margin: '12px 0 0' }}>
              No hay ingresos registrados para consolidar en el período seleccionado.
            </p>
          ) : (
            <div className="admin-table-wrapper" tabIndex={0} role="region">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Socio / Aportante</th>
                    <th>Mes</th>
                    <th>Transferencias</th>
                    <th>Total a facturar (ARS)</th>
                    <th>Concepto sugerido ARCA</th>
                    <th style={{ textAlign: 'end' }}>Recibo ARCA</th>
                  </tr>
                </thead>
                <tbody>
                  {consolidadoArca.map((row) => {
                    const conceptoArca = `Cuota social — ${row.periodoLabel}`;
                    const emitted = Boolean(arcaReceipts[row.key]);
                    return (
                      <tr key={row.key}>
                        <th scope="row">
                          <span className="admin-cell-main">{row.socioNombre}</span>
                          {row.mediosList && (
                            <span className="admin-cell-sub">{row.mediosList}</span>
                          )}
                        </th>
                        <td data-label="Mes">{row.periodoLabel}</td>
                        <td data-label="Transferencias">
                          <strong>{row.count}</strong>{' '}
                          {row.count >= 2 && (
                            <span className="admin-pill admin-pill-warn">Consolidar en 1 recibo</span>
                          )}
                        </td>
                        <td data-label="Total">
                          <strong>${row.totalArs.toLocaleString('es-AR')}</strong>
                        </td>
                        <td data-label="Concepto">
                          <span className="admin-cell-sub">{conceptoArca}</span>
                        </td>
                        <td data-label="Recibo ARCA" style={{ textAlign: 'end' }}>
                          <div style={{ display: 'inline-flex', gap: 6, flexWrap: 'nowrap' }}>
                            <button
                              type="button"
                              className="admin-btn admin-btn-outline admin-btn-sm"
                              onClick={() => {
                                navigator.clipboard?.writeText(conceptoArca);
                                setArcaCopiedKey(row.key);
                                setTimeout(() => setArcaCopiedKey(''), 1800);
                              }}
                            >
                              {arcaCopiedKey === row.key ? 'Copiado ✓' : 'Copiar concepto'}
                            </button>
                            <button
                              type="button"
                              className={`admin-btn admin-btn-sm ${emitted ? 'admin-btn-primary' : 'admin-btn-outline'}`}
                              onClick={() => toggleArcaReceipt(row)}
                            >
                              {emitted ? 'Emitido ✓' : 'Marcar emitido'}
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>
      ) : vistaActiva === 'CRECIMIENTO' ? (
        <div className="admin-grid-split-wide admin-fin-growth-grid">
          <section className="admin-card admin-fin-chart-card" aria-labelledby="growth-chart-title">
            <div className="admin-card-head">
              <div>
                <p className="admin-eyebrow">Análisis de evolución financiera</p>
                <h2 id="growth-chart-title" className="admin-card-title">
                  Ingresos vs. Egresos y Resultado Neto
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

            <FinancialEvolutionChart data={datosGrafico} escala={escalaGrafico} />
          </section>

          <aside className="admin-card admin-fin-health-card" aria-labelledby="biz-health-title">
            <div className="admin-card-head">
              <div>
                <p className="admin-eyebrow">Indicadores de gestión</p>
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
                <span className="admin-info-sub">Sobre ingresos de {crecimientoKpis.actualPeriodLabel}</span>
              </div>
              <div className="admin-info-box">
                <span className="admin-info-lbl">Aporte Prom. / Socio</span>
                <span className="admin-info-val">${crecimientoKpis.ticketSocio.toLocaleString('es-AR')}</span>
                <span className="admin-info-sub">Cuota + excedente promedio</span>
              </div>
            </div>

            <div>
              <h3 className="admin-info-lbl" style={{ marginBottom: 12 }}>
                Distribución Acumulada de Egresos
              </h3>
              <ExpenseDonutChart items={crecimientoKpis.egrBreakdown} />
            </div>
          </aside>
        </div>
      ) : vistaActiva === 'LIBRO' ? (
        <div className="admin-finanzas-ledger-stack">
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
                    placeholder="Buscar concepto o comp..."
                    value={busqueda}
                    onChange={(e) => {
                      setBusqueda(e.target.value);
                      setPaginaActual(1);
                    }}
                  />
                </form>
              </search>
            </div>

            <div
              tabIndex={0}
              role="region"
              aria-labelledby="caja-caption"
              className="admin-table-wrapper admin-finanzas-ledger-wrapper"
            >
              <table className="admin-table admin-table-fixed">
                <caption id="caja-caption">Registro de ingresos y egresos mensuales del club</caption>
                <colgroup>
                  <col style={{ width: '36%' }} />
                  <col style={{ width: '11%' }} />
                  <col style={{ width: '19%' }} />
                  <col style={{ width: '20%' }} />
                  <col style={{ width: '14%' }} />
                </colgroup>
                <thead>
                  <tr>
                    <th>Concepto &amp; Fecha</th>
                    <th>Período</th>
                    <th>Categoría</th>
                    <th>Medio / Comprobante</th>
                    <th style={{ textAlign: 'end' }}>Monto (ARS)</th>
                  </tr>
                </thead>
                <tbody>
                  {movimientosPaginados.length === 0 ? (
                    <tr>
                      <td colSpan={5}>No hay movimientos registrados con ese filtro en el período.</td>
                    </tr>
                  ) : (
                    movimientosPaginados.map((mov) => {
                      const info = parseMovimientoInfo(mov);
                      return (
                      <tr
                        key={mov.id}
                        className="admin-clickable-row"
                        onClick={() => setMovDetalle(mov)}
                      >
                        <th scope="row">
                          <button
                            type="button"
                            className="admin-row-select-btn admin-fin-title-btn"
                            title={info.fullConcepto}
                            onClick={(e) => {
                              e.stopPropagation();
                              setMovDetalle(mov);
                            }}
                          >
                            <span className="admin-fin-title-row">
                              <span className="admin-cell-main admin-fin-title-text">
                                {info.compactTitle}
                              </span>
                              {info.extraItemsCount > 0 && (
                                <span className="admin-fin-items-badge">
                                  +{info.extraItemsCount} {info.extraItemsCount === 1 ? 'ítem' : 'ítems'}
                                </span>
                              )}
                            </span>
                            <span className="admin-cell-sub admin-fin-concepto-meta">
                              <span>{mov.fecha}</span>
                              <code className="admin-audit-id-chip" title={`ID de movimiento: ${mov.id}`}>
                                {formatShortRef(mov.id)}
                              </code>
                              {(info.isTruncated || mov.documentoId || mov.proveedorNombre) && (
                                <span className="admin-fin-detail-hint">Ver detalle →</span>
                              )}
                            </span>
                          </button>
                        </th>
                        <td data-label="Período" style={{ whiteSpace: 'nowrap' }}>
                          <span className="admin-pill admin-pill-cream" title={`Período contable ${mov.periodo || '—'}`}>
                            {formatPeriodoCorto(mov.periodo)}
                          </span>
                        </td>
                        <td data-label="Categoría" style={{ whiteSpace: 'nowrap' }}>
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
                          <div className="admin-fin-comp-cell">
                            <span className="admin-cell-main">{formatMedioPago(mov.medioPago)}</span>
                            {mov.documentoId && abrirDocumentoS3 ? (
                              <button
                                type="button"
                                className="admin-fin-invoice-link"
                                title="Abrir factura adjunta (PDF)"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  abrirDocumentoS3(mov.documentoId);
                                }}
                              >
                                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                                  <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                                  <polyline points="14 2 14 8 20 8" />
                                </svg>
                                <span>{mov.comprobante && mov.comprobante !== '—' ? mov.comprobante : 'Ver factura'}</span>
                                <span aria-hidden="true">↗</span>
                              </button>
                            ) : (
                              <span className="admin-cell-sub">{mov.comprobante || 'Sin comprobante'}</span>
                            )}
                          </div>
                        </td>
                        <td data-label="Monto" style={{ textAlign: 'end', whiteSpace: 'nowrap' }}>
                          <span
                            className="admin-cell-main"
                            style={{
                              color: mov.tipo === 'INGRESO' ? '#16A34A' : '#DC2626',
                              fontVariantNumeric: 'tabular-nums',
                            }}
                          >
                            {mov.tipo === 'INGRESO' ? '+' : '-'}${mov.montoArs.toLocaleString('es-AR')}
                          </span>
                        </td>
                      </tr>
                      );
                    })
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
                {periodosDisponibles.find((p) => p.id === periodo)?.label}
              </span>
            </div>

            <div className="admin-subgrid-2">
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

      <AdminDialog
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Registrar Movimiento de Caja"
      >
        <form onSubmit={handleSubmit} className="admin-form-grid">
          <div className="admin-field admin-field-full admin-info-box" style={{ gap: '8px' }}>
            <label htmlFor="fin-factura-file" className="admin-label">
              Adjuntar factura / comprobante (PDF, JPG o PNG — lectura automática AFIP/Proforma)
            </label>
            <input
              id="fin-factura-file"
              name="facturaFile"
              type="file"
              accept=".pdf,application/pdf,image/jpeg,image/png,image/webp"
              className="admin-input"
              disabled={extractingFile}
              onChange={handleInvoiceFileChange}
            />
            {extractingFile && (
              <span className="admin-info-sub">
                Subiendo a S3 privado y extrayendo datos del comprobante...
              </span>
            )}
            {extractError && (
              <div
                role="alert"
                style={{
                  padding: '0.65rem 0.85rem',
                  borderRadius: '8px',
                  background: 'rgba(220, 38, 38, 0.14)',
                  border: '1px solid rgba(220, 38, 38, 0.4)',
                  color: '#ef4444',
                  fontSize: '0.84rem',
                  fontWeight: 600,
                }}
              >
                ⚠ {extractError}
              </div>
            )}
            {extractFeedback && (
              <div style={{ display: 'grid', gap: '4px', fontSize: '0.84rem' }}>
                <span style={{ fontWeight: 700, color: '#0D8A5E' }}>
                  ✔ {extractFeedback.fileName} adjunto en S3 · Confianza: {extractFeedback.confianza}
                  {extractFeedback.moneda
                    ? ` · Moneda: ${extractFeedback.moneda}${extractFeedback.monedaConfirmada ? '' : ' (estimada)'}`
                    : ''}
                  {extractFeedback.cae ? ` · CAE ${extractFeedback.cae}` : ''}
                </span>
                {extractFeedback.warnings.map((w, idx) => (
                  <span key={idx} style={{ color: '#B07824', fontWeight: 600 }}>
                    ⚠ {w}
                  </span>
                ))}
                {extractFeedback.duplicado?.detectado && (
                  <span style={{ color: '#DC2626', fontWeight: 700 }}>
                    ⚠ Posible duplicado: {extractFeedback.duplicado.motivo}
                  </span>
                )}
                <span className="admin-info-sub">
                  Revisá los campos pre-llenados antes de confirmar el asiento inmutable en Caja.
                </span>
              </div>
            )}
          </div>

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
            <label htmlFor="fin-moneda" className="admin-label">
              Moneda del Comprobante
            </label>
            <select
              id="fin-moneda"
              className="admin-select"
              value={form.monedaComprobante}
              onChange={(e) => handleMonedaChange(e.target.value)}
            >
              <option value="ARS">ARS — Pesos Argentinos</option>
              <option value="USD">USD — Dólares (convertir a ARS)</option>
            </select>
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
              {modalPeriodOptions.map((opt) => (
                <option key={opt.id} value={opt.id}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          {form.monedaComprobante === 'USD' && (
            <div
              className="admin-field admin-field-full admin-info-box"
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
                gap: '10px',
              }}
            >
              <div className="admin-field">
                <label htmlFor="fin-monto-usd" className="admin-label">
                  Importe Original (USD)
                </label>
                <input
                  id="fin-monto-usd"
                  type="number"
                  min="0.01"
                  step="0.01"
                  className="admin-input"
                  placeholder="Ej: 600"
                  value={form.montoUsd}
                  onChange={(e) => handleUsdFieldChange('montoUsd', e.target.value)}
                />
              </div>

              <div className="admin-field">
                <label htmlFor="fin-tc" className="admin-label">
                  Tipo de Cambio (ARS / USD)
                </label>
                <input
                  id="fin-tc"
                  type="number"
                  min="1"
                  step="0.01"
                  className="admin-input"
                  placeholder="Ej: 1500"
                  value={form.tipoCambio}
                  onChange={(e) => handleUsdFieldChange('tipoCambio', e.target.value)}
                />
              </div>

              <span className="admin-info-sub" style={{ gridColumn: '1 / -1' }}>
                {Number(form.montoUsd) > 0 && Number(form.tipoCambio) > 0
                  ? `Conversión automática: USD ${Number(form.montoUsd).toLocaleString('es-AR')} × $${Number(form.tipoCambio).toLocaleString('es-AR')} = $${Math.round(Number(form.montoUsd) * Number(form.tipoCambio)).toLocaleString('es-AR')} ARS.`
                  : 'Ingresá el tipo de cambio del comprobante o del día para calcular el Monto (ARS) automáticamente.'}
              </span>
            </div>
          )}

          <div className="admin-field">
            <label htmlFor="fin-monto" className="admin-label">
              Monto Final a Asentar (ARS) *
            </label>
            <input
              id="fin-monto"
              type="number"
              min="1"
              step="1"
              className="admin-input"
              required
              placeholder="Ej: 185000"
              value={form.montoArs}
              onChange={(e) => setForm((p) => ({ ...p, montoArs: e.target.value }))}
            />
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
              <option value="Transferencia Bancaria">Transferencia Bancaria</option>
              <option value="Efectivo en Sede">Efectivo en Sede</option>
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

          <div className="admin-field">
            <label htmlFor="fin-cuit" className="admin-label">
              CUIT Emisor (Opcional)
            </label>
            <input
              id="fin-cuit"
              type="text"
              className="admin-input"
              placeholder="30-00000000-0"
              value={form.proveedorCuit}
              onChange={(e) => setForm((p) => ({ ...p, proveedorCuit: e.target.value }))}
            />
          </div>

          <div className="admin-field admin-field-full">
            <label htmlFor="fin-prov" className="admin-label">
              Proveedor (Opcional)
            </label>
            <input
              id="fin-prov"
              type="text"
              className="admin-input"
              placeholder="Razón social del emisor"
              value={form.proveedorNombre}
              onChange={(e) => setForm((p) => ({ ...p, proveedorNombre: e.target.value }))}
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

          <div className="admin-field admin-field-full">
            <label
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.55rem',
                cursor: 'pointer',
                fontSize: '0.86rem',
              }}
            >
              <input
                type="checkbox"
                checked={enviarActaCd}
                onChange={(e) => setEnviarActaCd(e.target.checked)}
              />
              <span>
                Enviar también a <strong>Aprobaciones &amp; Pendientes de Acta CD (IGJ)</strong>{' '}
                para ratificar en la próxima reunión
              </span>
            </label>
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

      <AdminDialog
        open={Boolean(movDetalle)}
        onClose={() => setMovDetalle(null)}
        title="Detalle del Movimiento"
      >
        {movDetalle && (() => {
          const info = parseMovimientoInfo(movDetalle);
          const isIngreso = movDetalle.tipo === 'INGRESO';
          return (
            <div className="admin-fin-detail-modal">
              <div className="admin-fin-detail-hero">
                <div>
                  <span
                    className={`admin-pill ${
                      isIngreso
                        ? movDetalle.categoria === 'EXCEDENTE_DISPENSACION'
                          ? 'admin-pill-warn'
                          : 'admin-pill-green'
                        : 'admin-pill-danger'
                    }`}
                  >
                    {movDetalle.tipo} • {CATEGORIA_LABELS[movDetalle.categoria] || movDetalle.categoria}
                  </span>
                  <p className="admin-cell-sub" style={{ marginTop: 6 }}>
                    {movDetalle.fecha} • Período {formatPeriodoLabel(movDetalle.periodo)}
                  </p>
                </div>
                <strong
                  className="admin-fin-detail-amount"
                  style={{ color: isIngreso ? '#16A34A' : '#DC2626' }}
                >
                  {isIngreso ? '+' : '-'}${movDetalle.montoArs.toLocaleString('es-AR')} ARS
                </strong>
              </div>

              <div className="admin-subgrid-2">
                <div className="admin-info-box">
                  <span className="admin-info-lbl">Medio de Pago</span>
                  <span className="admin-info-val" style={{ fontSize: '0.96rem' }}>
                    {formatMedioPago(movDetalle.medioPago)}
                  </span>
                  <span className="admin-info-sub">
                    Comprobante: {movDetalle.comprobante || 'Sin comprobante'}
                  </span>
                </div>

                <div className="admin-info-box">
                  <span className="admin-info-lbl">
                    {info.proveedor ? 'Proveedor / Emisor' : 'Referencia'}
                  </span>
                  <span className="admin-info-val" style={{ fontSize: '0.96rem' }}>
                    {info.proveedor || (movDetalle.socioId ? `Socio #${movDetalle.socioId}` : 'Operación interna')}
                  </span>
                  <span className="admin-info-sub">
                    {movDetalle.proveedorCuit
                      ? `CUIT ${movDetalle.proveedorCuit}`
                      : movDetalle.pedidoRemito
                        ? `Remito ${movDetalle.pedidoRemito}`
                        : `ID ${formatShortRef(movDetalle.id)}`}
                  </span>
                </div>
              </div>

              <div className="admin-info-box">
                <span className="admin-info-lbl">
                  {info.items.length > 1 ? `Ítems facturados (${info.items.length})` : 'Concepto / Descripción completa'}
                </span>
                {info.items.length > 1 ? (
                  <ul className="admin-fin-detail-items">
                    {info.items.map((item, idx) => (
                      <li key={`${idx}-${item}`}>{item}</li>
                    ))}
                  </ul>
                ) : (
                  <p className="admin-fin-detail-desc">{info.fullConcepto}</p>
                )}
              </div>

              <div className="admin-fin-detail-id-line">
                <span>ID de registro inmutable:</span>
                <code className="admin-audit-id-chip">{movDetalle.id}</code>
              </div>

              <div className="admin-dialog-actions">
                <button
                  type="button"
                  className="admin-btn admin-btn-outline"
                  onClick={() => setMovDetalle(null)}
                >
                  Cerrar
                </button>
                {movDetalle.documentoId && abrirDocumentoS3 && (
                  <button
                    type="button"
                    className="admin-btn admin-btn-primary"
                    onClick={() => abrirDocumentoS3(movDetalle.documentoId)}
                  >
                    Abrir Factura PDF ↗
                  </button>
                )}
              </div>
            </div>
          );
        })()}
      </AdminDialog>
    </AdminShell>
  );
}
