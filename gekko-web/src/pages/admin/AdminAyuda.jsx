import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import AdminShell from '../../components/AdminShell';
import './AdminGovernance.css';

const TOPIC_TABS = [
  { id: 'TODOS', label: 'Todos los flujos' },
  { id: 'CONTABLE', label: 'Contable, Facturas & Actas' },
  { id: 'SOCIETARIO', label: 'Padrón, Bajas & Actas' },
  { id: 'OPERATIVO', label: 'Stock, Pedidos & Excedentes' },
  { id: 'LEGAL', label: 'Contratos, REPROCANN & Auditoría' },
];

const CIRCUITS = [
  {
    id: 'CONTABLE',
    badge: 'Contable & IGJ',
    badgeTone: 'gov-badge-warn',
    title: 'Ingresos, Egresos, Cuota Social & ARCA',
    desc: 'Cómo cargar gastos con factura PDF para que impacten en el Balance y pasen a Acta CD, cerrar Cuota Social y consolidar recibos ARCA.',
    modules: [
      { to: '/admin/finanzas', label: 'Finanzas & Caja' },
      { to: '/admin/cuota-social', label: 'Cuota social' },
      { to: '/admin/configuracion', label: 'Configuración' },
    ],
  },
  {
    id: 'SOCIETARIO',
    badge: 'Gobernanza IGJ',
    badgeTone: 'gov-badge-neutral',
    title: 'Asociados, Pendientes & Actas CD/Asamblea',
    desc: 'Cómo entran nuevos socios, qué pasa con bajas operativas o de privacidad, apelaciones y el cierre oficial en Actas y Libros Rubricados.',
    modules: [
      { to: '/admin', label: 'Asociados' },
      { to: '/admin/pendientes', label: 'Pendientes' },
      { to: '/admin/actas', label: 'Creación de actas' },
      { to: '/admin/libros', label: 'Libros Rubricados' },
    ],
  },
  {
    id: 'OPERATIVO',
    badge: 'Dispensario en vivo',
    badgeTone: 'gov-badge-ok',
    title: 'Stock de Lotes, Pedidos, Remito QR & Excedentes',
    desc: 'Cómo impactan los cambios de stock en el Portal del Socio, la entrega con Remito QR y el alta automática del excedente en Finanzas.',
    modules: [
      { to: '/admin/stock', label: 'Stock & Lotes' },
      { to: '/admin/logistica', label: 'Logística CABA' },
    ],
  },
  {
    id: 'LEGAL',
    badge: 'Ley 27.350 · 26.529',
    badgeTone: 'gov-badge-neutral',
    title: 'Contratos, Semáforo, REPROCANN & Auditoría',
    desc: 'Cómo se habilita el Semáforo Legal del socio, qué dispara Avisar / Renovar en REPROCANN y por qué Administración no ve historias clínicas.',
    modules: [
      { to: '/admin/contratos', label: 'Contratos' },
      { to: '/admin/reprocann', label: 'REPROCANN' },
      { to: '/admin/auditoria', label: 'Auditoría & Logs' },
    ],
  },
];

const PLAYBOOKS = [
  {
    id: 'finanzas-egresos',
    topic: 'CONTABLE',
    badge: 'Flujo clave · Contable',
    badgeTone: 'gov-badge-warn',
    title: 'Cargar Egresos e Ingresos para que cierren los números y pasen por Acta',
    summary:
      'Usá un único circuito para que la caja real del club, el comprobante PDF, Pendientes y el Acta de CD queden alineados sin duplicar asientos.',
    steps: [
      {
        title: '1. Cargá el gasto en «Libro de Movimientos & Caja»',
        detail:
          'En Finanzas & Caja → "+ Registrar Movimiento", subí la factura PDF/imagen (AFIP o Proforma): extrae CUIT, CAE, comprobante, fecha, convierte USD → ARS y detecta duplicados SHA-256.',
      },
      {
        title: '2. Tildá «Enviar también a Aprobaciones & Pendientes de Acta CD (IGJ)»',
        detail:
          'Asienta el egreso en el balance real (Ingresos / Egresos / Balance Neto), habilita "Ver Factura" y al mismo tiempo crea el movimiento societario y el pendiente para el Acta.',
      },
      {
        title: '3. Diferencia con «Aprobaciones & Actas CD (IGJ)»',
        detail:
          'Si cargás desde "+ Cargar movimiento" dentro de esta segunda pestaña, el gasto nace en la caja societaria IGJ (SIN APROBAR → APROBADO), pero hoy no duplica un asiento en el Libro de Movimientos principal.',
      },
      {
        title: '4. Cerrá el círculo en «Creación de actas»',
        detail:
          'Cuando se reúne la CD, entrá a Creación de actas → "+ Agregar punto del orden del día" → "Agregar todos los pendientes", aprobá y confirmá el Acta para respaldar el movimiento en el libro físico.',
      },
    ],
    actions: [
      { to: '/admin/finanzas', label: 'Ir a Finanzas & Caja →' },
      { to: '/admin/actas', label: 'Ir a Creación de actas →' },
    ],
  },
  {
    id: 'cuota-arca',
    topic: 'CONTABLE',
    badge: 'Cuotas & Facturación ARCA',
    badgeTone: 'gov-badge-ok',
    title: 'Cuota Social IGJ vs. Cuotas de Membresía y Recibos ARCA',
    summary:
      'Cómo se diferencian la cuota estatutaria IGJ, los abonos mensuales operativos y el consolidado para emitir recibos en ARCA.',
    steps: [
      {
        title: '1. Elegí quién aprueba la cuota social (CD o Asamblea)',
        detail:
          'Según tu estatuto, definí el órgano en Cuota social. Un aumento agendado genera un pendiente (CAMBIO_CUOTA) y recién actualiza los valores cuando se aprueba en Acta.',
      },
      {
        title: '2. Qué hace «Cerrar período» en Cuota social',
        detail:
          'Consolida el mes elegido pasando cargos de TO_EMIT a EMITTED en la caja societaria IGJ. Revisá los importes antes de cerrar; al marcar un cargo pagado suma en "Cuotas cobradas" de Aprobaciones & Actas CD.',
      },
      {
        title: '3. Cobros operativos y pestaña «Recibos ARCA»',
        detail:
          'Los pagos de planes mensuales por Transferencia/MP en el Libro de Movimientos se agrupan por Socio y Mes en Recibos ARCA. Si hubo más de 1 pago en el mes, te marca "Consolidar en 1 recibo" con el total y "Copiar concepto".',
      },
    ],
    actions: [
      { to: '/admin/cuota-social', label: 'Ir a Cuota social →' },
      { to: '/admin/finanzas', label: 'Ver Recibos ARCA →' },
    ],
  },
  {
    id: 'socios-actas-sync',
    topic: 'SOCIETARIO',
    badge: 'Sincronización Padrón ↔ Actas',
    badgeTone: 'gov-badge-neutral',
    title: 'Altas, Bajas, Suspensiones y Cambios de Datos entre Padrón y Actas',
    summary:
      'El padrón operativo (Asociados) y el padrón societario (Actas IGJ) se sincronizan automáticamente para evitar bajas trabadas o desfasajes.',
    steps: [
      {
        title: '1. Alta de socio (Solicitud web o carga manual)',
        detail:
          'Al aprobar una solicitud en Asociados, se crea el legajo operativo, su acceso web y un pendiente ALTA_ASOCIADO para ratificar en Acta de CD.',
      },
      {
        title: '2. Baja operativa desde Asociados vs. Pendientes',
        detail:
          'Dar de baja en Asociados pausa al socio, revoca sesiones y crea un pendiente BAJA_ASOCIADO. Si fue un error antes del Acta, reactivarlo en Asociados o cancelar el pendiente lo devuelve a ACTIVO.',
      },
      {
        title: '3. Excepción legal: Baja por Privacidad (Ley 25.326)',
        detail:
          'Si el socio pidió supresión desde su Portal, sus datos se disocian con bloqueo legal: ese pendiente BAJA_ASOCIADO no puede cancelarse y debe asentarse en Acta.',
      },
      {
        title: '4. Sanciones y Cambio de Datos en Acta',
        detail:
          'Una Suspensión pausa al socio y revoca sesiones; si apela dentro de 30 días (Art. 9°), el efecto suspensivo lo reactiva hasta la Asamblea. Al aprobar CAMBIO_DATOS en Acta se actualizan domicilio, email y bitácora.',
      },
    ],
    actions: [
      { to: '/admin', label: 'Ir a Asociados →' },
      { to: '/admin/pendientes', label: 'Ir a Pendientes →' },
    ],
  },
  {
    id: 'armado-actas-igj',
    topic: 'SOCIETARIO',
    badge: 'Ciclo de Actas IGJ',
    badgeTone: 'gov-badge-ok',
    title: 'Armado de Actas, Quórum, Libros Rubricados y Autoridades',
    summary:
      'Cómo convertir la bandeja de Pendientes en un Acta oficial lista para transcribir al libro rubricado por IGJ.',
    steps: [
      {
        title: '1. Verificá Autoridades vigentes y quórum',
        detail:
          'Las actas de CD requieren al menos 2 de los 3 directivos titulares (Presidente, Secretario y Tesorero) cargados como vigentes en Autoridades.',
      },
      {
        title: '2. Creá el borrador y usá «Agregar todos los pendientes»',
        detail:
          'En Creación de actas, iniciá un borrador (CD o Asamblea), hacé clic en "+ Agregar punto del orden del día" → "Agregar todos los pendientes" y completá las decisiones.',
      },
      {
        title: '3. Confirmá, descargá el PDF y controlá folios',
        detail:
          'Confirmar el Acta ejecuta en bloque las resoluciones (altas, bajas, cuotas, cambios), genera el PDF oficial y al marcarla como transcripta descuenta folios en Libros Rubricados (alerta al 80%).',
      },
    ],
    actions: [
      { to: '/admin/actas', label: 'Ir a Creación de actas →' },
      { to: '/admin/libros', label: 'Ir a Libros Rubricados →' },
    ],
  },
  {
    id: 'stock-pedidos-excedente',
    topic: 'OPERATIVO',
    badge: 'Dispensario en vivo',
    badgeTone: 'gov-badge-ok',
    title: 'Stock de Lotes, Pedidos de Socios, Remitos QR y Excedentes Automáticos',
    summary:
      'Cómo impactan los cambios de inventario en el Portal del Socio y cómo se emite el Remito QR y el excedente sin carga manual.',
    steps: [
      {
        title: '1. Lotes y visibilidad en vivo',
        detail:
          'En Stock & Lotes creás el lote y ajustás gramos o visibilidad ("Visible en portal"). El Dispensario del Socio refleja el stock y ocultamiento al instante.',
      },
      {
        title: '2. Estados de pedido y Remito PDF con QR',
        detail:
          'Al confirmar un retiro se descuenta stock del lote y cupo/tope 40 g REPROCANN. Desde Logística CABA avanzás el pedido (PREPARADO → EN_CAMINO → ENTREGADO), generando el Remito PDF con QR HMAC verificable.',
      },
      {
        title: '3. Asiento automático de Excedente',
        detail:
          'Si el pedido tenía gramos fuera de plan (excedenteArs > 0), al pasar a ENTREGADO el sistema crea automáticamente e idempotente el ingreso EXCEDENTE_DISPENSACION en Finanzas & Caja.',
      },
    ],
    actions: [
      { to: '/admin/stock', label: 'Ir a Stock & Lotes →' },
      { to: '/admin/logistica', label: 'Ir a Logística CABA →' },
    ],
  },
  {
    id: 'contratos-reprocann-semaforo',
    topic: 'LEGAL',
    badge: 'Ley 27.350 · Res. 1780',
    badgeTone: 'gov-badge-neutral',
    title: 'Contratos, Semáforo Legal, REPROCANN y Secreto Médico',
    summary:
      'Qué habilita a un socio a retirar, cómo funcionan los avisos REPROCANN y por qué Administración no accede a historias clínicas.',
    steps: [
      {
        title: '1. Semáforo Legal (Bloqueado → Pendiente → Activo)',
        detail:
          'En Documentación & Contratos emitís Contrato Asociativo + Delegación Res. 1780/2025 (firma digital en Portal o escaneo presencial en sede). Con ambos firmados el Semáforo pasa a ACTIVO.',
      },
      {
        title: '2. REPROCANN (flujo sanitario separado de Actas)',
        detail:
          'En REPROCANN controlás ventanas de vencimiento. "Avisar" ejecuta el barrido diario de alertas por email y registra el evento en Auditoría; "Renovar" actualiza vigencia (Aprobado/Vencido) sin esperar Acta CD.',
      },
      {
        title: '3. Exportaciones y Secreto Médico (Ley 26.529)',
        detail:
          'Tenés reporte CSV rápido (incluye tipo de socio) y reporte consolidado configurable. Los diagnósticos CIE-10 y evoluciones clínicas viven aislados en el Portal Médico (2FA obligatorio).',
      },
    ],
    actions: [
      { to: '/admin/contratos', label: 'Ir a Contratos →' },
      { to: '/admin/reprocann', label: 'Ir a REPROCANN →' },
      { to: '/admin/auditoria', label: 'Ir a Auditoría & Logs →' },
    ],
  },
];

const SECTION_MAP = [
  {
    topic: 'SOCIETARIO',
    group: 'Administrativo & IGJ',
    name: 'Resumen IGJ',
    to: '/admin/resumen',
    purpose: 'Tablero ejecutivo de alertas IGJ (quórum, >75 días entre actas, PEP y folios al 80%).',
    triggers: 'Solo lectura con accesos rápidos a cada módulo con alertas.',
  },
  {
    topic: 'SOCIETARIO',
    group: 'Administrativo & IGJ',
    name: 'Asociados',
    to: '/admin',
    purpose: 'Padrón operativo, solicitudes web de alta y padrón IGJ.',
    triggers: 'Aprueba altas, pausa/reactiva socios, aplica suspensiones y genera pendientes.',
  },
  {
    topic: 'SOCIETARIO',
    group: 'Administrativo & IGJ',
    name: 'Pendientes',
    to: '/admin/pendientes',
    purpose: 'Bandeja de resoluciones en espera de Acta de CD o Asamblea.',
    triggers: 'Permite revisar origen o cancelar bajas operativas (bloquea bajas Ley 25.326).',
  },
  {
    topic: 'SOCIETARIO',
    group: 'Administrativo & IGJ',
    name: 'Creación de actas',
    to: '/admin/actas',
    purpose: 'Redacción, quórum, votación y cierre oficial de Actas.',
    triggers: 'Suma todos los pendientes, confirma resoluciones en DB, genera PDF y descuenta folios.',
  },
  {
    topic: 'SOCIETARIO',
    group: 'Administrativo & IGJ',
    name: 'Libros Rubricados',
    to: '/admin/libros',
    purpose: 'Control de los 5 libros físicos sellados por IGJ.',
    triggers: 'Registra tomos, rúbricas y dispara alertas preventivas al 80% de folios.',
  },
  {
    topic: 'SOCIETARIO',
    group: 'Administrativo & IGJ',
    name: 'Autoridades',
    to: '/admin/autoridades',
    purpose: 'Mandatos de Comisión Directiva, Revisor de Cuentas y DDJJ PEP.',
    triggers: 'Define firmas conjuntas válidas y habilita el quórum en Actas.',
  },
  {
    topic: 'CONTABLE',
    group: 'Contable',
    name: 'Cuota social',
    to: '/admin/cuota-social',
    purpose: 'Cuotas societarias por categoría (Activo/Adherente) y cierres mensuales IGJ.',
    triggers: 'Agenda aumentos a Acta, cierra período (EMITTED) y registra cobros societarios.',
  },
  {
    topic: 'CONTABLE',
    group: 'Contable',
    name: 'Finanzas & Caja',
    to: '/admin/finanzas',
    purpose: 'Caja operativa real, lectura de facturas PDF, caja IGJ y consolidado ARCA.',
    triggers: 'Asienta ingresos/egresos, envía gastos a Pendientes CD y agrupa transferencias para ARCA.',
  },
  {
    topic: 'CONTABLE',
    group: 'Contable',
    name: 'Configuración',
    to: '/admin/configuracion',
    purpose: 'Planes de membresía, tarifas globales (Pack / Gramo excedente) y usuarios staff.',
    triggers: 'Recalcula importes de checkout, excedentes en pedidos y accesos internos.',
  },
  {
    topic: 'OPERATIVO',
    group: 'Operativo',
    name: 'Stock & Lotes',
    to: '/admin/stock',
    purpose: 'Inventario de flores/goteros, cromatografía y visibilidad en Portal.',
    triggers: 'Actualiza el catálogo del Dispensario en vivo y registra ajustes en auditoría.',
  },
  {
    topic: 'OPERATIVO',
    group: 'Operativo',
    name: 'Logística CABA',
    to: '/admin/logistica',
    purpose: 'Despacho y entrega de pedidos de socios.',
    triggers: 'Emite Remito PDF con QR HMAC, envía mail y registra excedentes al marcar Entregado.',
  },
  {
    topic: 'LEGAL',
    group: 'Legal & Regulatorio',
    name: 'Novedades',
    to: '/admin/novedades',
    purpose: 'Comunicados institucionales visibles en el Portal del Socio.',
    triggers: 'Publica o archiva avisos generales sin exponer datos personales.',
  },
  {
    topic: 'LEGAL',
    group: 'Legal & Regulatorio',
    name: 'Documentación & Contratos',
    to: '/admin/contratos',
    purpose: 'Emisión, firma digital/presencial y archivo de Contratos y Delegaciones Res. 1780.',
    triggers: 'Actualiza el Semáforo Legal del socio y resguarda PDFs con huella SHA-256.',
  },
  {
    topic: 'LEGAL',
    group: 'Legal & Regulatorio',
    name: 'REPROCANN',
    to: '/admin/reprocann',
    purpose: 'Control de vencimientos, modelos Res. 1780, CSVs y calendario DDJJ.',
    triggers: 'Dispara barrido de alertas (Avisar), valida vigencias (Renovar) y exporta reportes.',
  },
  {
    topic: 'LEGAL',
    group: 'Legal & Regulatorio',
    name: 'Auditoría & Logs',
    to: '/admin/auditoria',
    purpose: 'Historial inmutable de acciones administrativas y de seguridad.',
    triggers: 'Filtra eventos, inspecciona metadata y exporta Log CSV completo (sin HCE clínica).',
  },
];

const GROUP_ORDER = [
  { group: 'Administrativo & IGJ', badge: '6 secciones', topic: 'SOCIETARIO' },
  { group: 'Contable', badge: '3 secciones', topic: 'CONTABLE' },
  { group: 'Operativo', badge: '2 secciones', topic: 'OPERATIVO' },
  { group: 'Legal & Regulatorio', badge: '4 secciones', topic: 'LEGAL' },
];

export default function AdminAyuda() {
  const [topic, setTopic] = useState('TODOS');
  const [query, setQuery] = useState('');

  const normalized = query.trim().toLowerCase();
  const isSearching = normalized.length > 0;
  const isOverview = topic === 'TODOS' && !isSearching;

  const filteredPlaybooks = useMemo(() => {
    return PLAYBOOKS.filter((pb) => {
      if (topic !== 'TODOS' && pb.topic !== topic) return false;
      if (!normalized) return true;
      const haystack = [
        pb.title,
        pb.summary,
        ...pb.steps.map((s) => `${s.title} ${s.detail}`),
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(normalized);
    });
  }, [topic, normalized]);

  const filteredSections = useMemo(() => {
    return SECTION_MAP.filter((sec) => {
      if (topic !== 'TODOS' && sec.topic !== topic) return false;
      if (!normalized) return true;
      return `${sec.name} ${sec.group} ${sec.purpose} ${sec.triggers}`
        .toLowerCase()
        .includes(normalized);
    });
  }, [topic, normalized]);

  const sectionsGridClass =
    filteredSections.length % 3 === 0 ? 'ayuda-sections-3col' : 'ayuda-sections-2col';

  return (
    <AdminShell>
      <div className="gov-wrap">
        <section className="admin-banner">
          <div className="admin-banner-info">
            <Link to="/admin/resumen" className="admin-breadcrumb">
              ← Volver al Resumen IGJ
            </Link>
            <h1 className="admin-title">Centro de Ayuda &amp; Flujos Operativos</h1>
            <p className="admin-subtitle">
              Guía práctica de uso: qué activa cada sección, cómo conectar Finanzas con Actas CD y cómo mantener consistentes padrón, stock y REPROCANN.
            </p>
          </div>
          <div className="admin-banner-actions">
            <Link to="/admin/finanzas" className="admin-btn admin-btn-outline">
              Finanzas &amp; Caja →
            </Link>
            <Link to="/admin/actas" className="admin-btn admin-btn-primary">
              Creación de actas →
            </Link>
          </div>
        </section>

        <section className="gov-hero">
          <div>
            <p className="gov-hero-eyebrow">Regla de oro operativa</p>
            <h2>Un dato, un solo lugar de carga y respaldo en Acta cuando corresponde</h2>
            <p>
              Los cambios societarios (altas, bajas, cuotas sociales y gastos con aprobación de CD) generan un ítem en <strong>Pendientes</strong> y quedan firmes al aprobarse en <strong>Creación de actas</strong>. La operación diaria (REPROCANN, stock y pedidos con Remito QR) corre en paralelo sin esperar reunión de CD.
            </p>
          </div>
        </section>

        <section className="statute-toolbar" aria-label="Filtros y buscador de guía operativa">
          <div className="gov-tabs" role="tablist" aria-label="Filtrar por área operativa">
            {TOPIC_TABS.map((t) => (
              <button
                key={t.id}
                type="button"
                role="tab"
                aria-selected={topic === t.id}
                className={`gov-tab ${topic === t.id ? 'is-active' : ''}`}
                onClick={() => setTopic(t.id)}
              >
                {t.label}
              </button>
            ))}
          </div>
          <input
            type="search"
            className="statute-search-input"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Buscar flujo o pantalla (ej: factura, egreso, ARCA, baja, excedente...)"
            aria-label="Buscar en la guía operativa"
          />
        </section>

        {isOverview ? (
          <>
            <section aria-labelledby="ayuda-circuitos-title">
              <div className="admin-card-head" style={{ marginBottom: 12 }}>
                <div>
                  <p className="admin-eyebrow">Mapa por circuito</p>
                  <h2 id="ayuda-circuitos-title" className="admin-card-title">
                    Elegí un área para ver sus flujos paso a paso
                  </h2>
                </div>
              </div>
              <div className="ayuda-circuits-grid">
                {CIRCUITS.map((c) => (
                  <article key={c.id} className="ayuda-circuit-card">
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                      <div className="ayuda-circuit-head">
                        <span className={`gov-badge ${c.badgeTone}`}>{c.badge}</span>
                        <button
                          type="button"
                          className="gov-btn gov-btn-sm"
                          onClick={() => setTopic(c.id)}
                        >
                          Ver guía del circuito →
                        </button>
                      </div>
                      <h3 className="ayuda-circuit-title">{c.title}</h3>
                      <p className="ayuda-circuit-desc">{c.desc}</p>
                    </div>
                    <div className="ayuda-circuit-tags">
                      {c.modules.map((m) => (
                        <Link key={m.to} to={m.to} className="ayuda-tag-link">
                          {m.label} ↗
                        </Link>
                      ))}
                    </div>
                  </article>
                ))}
              </div>
            </section>

            <section className="gov-card" aria-labelledby="ayuda-acordeon-title">
              <div>
                <p className="admin-eyebrow">Paso a paso · Desplegables</p>
                <h2 id="ayuda-acordeon-title" className="admin-card-title" style={{ marginTop: 4 }}>
                  Flujos clave de punta a punta ({PLAYBOOKS.length})
                </h2>
              </div>
              <div className="statute-faq-list">
                {PLAYBOOKS.map((pb, index) => (
                  <details key={pb.id} className="statute-faq-item" open={index === 0}>
                    <summary className="statute-faq-summary">
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                        <span className={`gov-badge ${pb.badgeTone}`}>{pb.badge}</span>
                        <span>{pb.title}</span>
                      </span>
                    </summary>
                    <div className="ayuda-accordion-body">
                      <p className="gov-kpi-note" style={{ margin: '10px 0 0' }}>
                        {pb.summary}
                      </p>
                      <div className="ayuda-steps-grid">
                        {pb.steps.map((step) => (
                          <div key={step.title} className="statute-rule-item">
                            <div className="statute-rule-label">{step.title}</div>
                            <div className="statute-rule-detail">{step.detail}</div>
                          </div>
                        ))}
                      </div>
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                        {pb.actions.map((act) => (
                          <Link key={act.to} to={act.to} className="gov-btn gov-btn-sm">
                            {act.label}
                          </Link>
                        ))}
                      </div>
                    </div>
                  </details>
                ))}
              </div>
            </section>

            <section aria-labelledby="ayuda-directorio-title">
              <div className="admin-card-head" style={{ marginBottom: 12 }}>
                <div>
                  <p className="admin-eyebrow">Referencia rápida por módulo del menú</p>
                  <h2 id="ayuda-directorio-title" className="admin-card-title">
                    Directorio de secciones ({SECTION_MAP.length})
                  </h2>
                </div>
              </div>
              <div className="ayuda-circuits-grid">
                {GROUP_ORDER.map((grp) => {
                  const items = SECTION_MAP.filter((s) => s.group === grp.group);
                  return (
                    <article key={grp.group} className="gov-card">
                      <div className="ayuda-circuit-head">
                        <h3 className="ayuda-circuit-title">{grp.group}</h3>
                        <button
                          type="button"
                          className="gov-btn gov-btn-sm"
                          onClick={() => setTopic(grp.topic)}
                        >
                          {grp.badge} →
                        </button>
                      </div>
                      <div className="ayuda-group-list">
                        {items.map((sec) => (
                          <div key={sec.to} className="ayuda-group-row">
                            <div className="ayuda-group-row-info">
                              <span className="ayuda-group-row-title">{sec.name}</span>
                              <span className="ayuda-group-row-desc">
                                {sec.purpose} {sec.triggers}
                              </span>
                            </div>
                            <Link to={sec.to} className="gov-btn gov-btn-sm" style={{ flexShrink: 0 }}>
                              Abrir →
                            </Link>
                          </div>
                        ))}
                      </div>
                    </article>
                  );
                })}
              </div>
            </section>
          </>
        ) : (
          <>
            <section aria-labelledby="ayuda-playbooks-title">
              <div className="admin-card-head" style={{ marginBottom: 12 }}>
                <div>
                  <p className="admin-eyebrow">Paso a paso · De punta a punta</p>
                  <h2 id="ayuda-playbooks-title" className="admin-card-title">
                    Flujos recomendados ({filteredPlaybooks.length})
                  </h2>
                </div>
                {topic !== 'TODOS' && (
                  <button
                    type="button"
                    className="gov-btn gov-btn-sm"
                    onClick={() => setTopic('TODOS')}
                  >
                    ← Ver todos los circuitos
                  </button>
                )}
              </div>

              {filteredPlaybooks.length === 0 ? (
                <div className="gov-card">
                  <p className="gov-kpi-note">No hay flujos que coincidan con "{query}".</p>
                </div>
              ) : filteredPlaybooks.length === 1 ? (
                <article className="statute-section-card">
                  <div className="statute-section-head">
                    <span className={`gov-badge ${filteredPlaybooks[0].badgeTone}`} style={{ alignSelf: 'flex-start' }}>
                      {filteredPlaybooks[0].badge}
                    </span>
                    <h3 className="statute-section-title">{filteredPlaybooks[0].title}</h3>
                    <p className="gov-kpi-note" style={{ margin: 0 }}>
                      {filteredPlaybooks[0].summary}
                    </p>
                  </div>
                  <div className="ayuda-steps-grid">
                    {filteredPlaybooks[0].steps.map((step) => (
                      <div key={step.title} className="statute-rule-item">
                        <div className="statute-rule-label">{step.title}</div>
                        <div className="statute-rule-detail">{step.detail}</div>
                      </div>
                    ))}
                  </div>
                  <div className="statute-section-foot" style={{ flexWrap: 'wrap', gap: 8 }}>
                    {filteredPlaybooks[0].actions.map((act) => (
                      <Link key={act.to} to={act.to} className="gov-btn gov-btn-sm">
                        {act.label}
                      </Link>
                    ))}
                  </div>
                </article>
              ) : (
                <div className="statute-grid">
                  {filteredPlaybooks.map((pb) => (
                    <article key={pb.id} className="statute-section-card">
                      <div className="statute-section-head">
                        <span className={`gov-badge ${pb.badgeTone}`} style={{ alignSelf: 'flex-start' }}>
                          {pb.badge}
                        </span>
                        <h3 className="statute-section-title">{pb.title}</h3>
                        <p className="gov-kpi-note" style={{ margin: 0 }}>
                          {pb.summary}
                        </p>
                      </div>

                      <ul className="statute-rules-list">
                        {pb.steps.map((step) => (
                          <li key={step.title} className="statute-rule-item">
                            <div className="statute-rule-label">{step.title}</div>
                            <div className="statute-rule-detail">{step.detail}</div>
                          </li>
                        ))}
                      </ul>

                      <div className="statute-section-foot" style={{ flexWrap: 'wrap', gap: 8 }}>
                        {pb.actions.map((act) => (
                          <Link key={act.to} to={act.to} className="gov-btn gov-btn-sm">
                            {act.label}
                          </Link>
                        ))}
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </section>

            <section className="gov-card" aria-labelledby="ayuda-secciones-title">
              <div className="admin-card-head">
                <div>
                  <p className="admin-eyebrow">Pantallas conectadas en este circuito</p>
                  <h2 id="ayuda-secciones-title" className="admin-card-title">
                    Secciones relacionadas ({filteredSections.length})
                  </h2>
                </div>
              </div>

              {filteredSections.length === 0 ? (
                <p className="gov-kpi-note">No hay secciones que coincidan con "{query}".</p>
              ) : (
                <div className={sectionsGridClass}>
                  {filteredSections.map((sec) => (
                    <article key={sec.to} className="statute-intro-step" style={{ justifyContent: 'space-between' }}>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
                          <strong className="statute-intro-title">{sec.name}</strong>
                          <Link to={sec.to} className="gov-btn gov-btn-sm">
                            Abrir →
                          </Link>
                        </div>
                        <p className="statute-intro-text" style={{ margin: 0 }}>
                          <strong>Para qué sirve:</strong> {sec.purpose}
                        </p>
                        <p className="statute-intro-text" style={{ margin: 0 }}>
                          <strong>Qué activa:</strong> {sec.triggers}
                        </p>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </section>
          </>
        )}
      </div>
    </AdminShell>
  );
}
