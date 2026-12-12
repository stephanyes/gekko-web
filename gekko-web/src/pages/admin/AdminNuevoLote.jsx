import { useState, useRef, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import AdminShell from '../../components/AdminShell';
import { useAdmin } from '../../data/adminContext';

const MOBILE_STEPS = [
  { id: 'COSECHA', tabId: 'tab-lote-cosecha', label: '1. Cosecha' },
  { id: 'LAB', tabId: 'tab-lote-lab', label: '2. Lab.' },
  { id: 'ETIQUETA', tabId: 'tab-lote-etiqueta', label: '3. Etiqueta' },
];

const SALAS_ORIGEN = ['Sala 1 - Canning', 'Sala 2 - Catán'];

function generarCodigoEnsayo() {
  return `#AR-2026-${Math.floor(9000 + Math.random() * 900)}`;
}

function generarPrefijoLote(genetica) {
  const limpio = (genetica || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim();
  const palabras = limpio.match(/[a-zA-Z]+/g);
  if (!palabras || palabras.length === 0) return 'XX';
  if (palabras.length === 1) return palabras[0].slice(0, 2).toUpperCase();
  return palabras
    .slice(0, 3)
    .map((p) => p[0])
    .join('')
    .toUpperCase();
}

function obtenerFechaHoyIso() {
  const hoy = new Date();
  const y = hoy.getFullYear();
  const m = String(hoy.getMonth() + 1).padStart(2, '0');
  const d = String(hoy.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function calcularTextoCurado(fechaIso) {
  const iso = fechaIso || obtenerFechaHoyIso();
  const [y, m, d] = iso.split('-').map(Number);
  if (!y || !m || !d) return 'Curado 1 día';
  const inicio = new Date(y, m - 1, d);
  const hoy = new Date();
  const hoyLocal = new Date(hoy.getFullYear(), hoy.getMonth(), hoy.getDate());
  const diffDias = Math.max(0, Math.floor((hoyLocal - inicio) / 86400000));
  const diasCurado = diffDias + 1;
  const fechaAr = `${String(d).padStart(2, '0')}/${String(m).padStart(2, '0')}/${y}`;
  return `${fechaAr} (Curado ${diasCurado} ${diasCurado === 1 ? 'día' : 'días'})`;
}

export default function AdminNuevoLote() {
  const navigate = useNavigate();
  const { agregarLote, notify } = useAdmin();
  const [isCompactLayout, setIsCompactLayout] = useState(
    () => typeof window !== 'undefined' && window.matchMedia('(max-width: 768px)').matches
  );
  const [mobileStep, setMobileStep] = useState('COSECHA');
  const [formError, setFormError] = useState('');
  const tabRefs = useRef({});

  const [form, setForm] = useState({
    codigoNumero: '',
    genetica: '',
    tipo: 'Sativa Dominante',
    sala: SALAS_ORIGEN[0],
    fechaCurado: '',
    pesoInicialGr: '',
    responsable: '',
    thc: '',
    cbd: '',
    cbg: '',
    terpenos: '',
    terpenosTexto: '',
    informePdf: '',
    visiblePortal: true,
    fracciones: '5 g • 10 g • 15 g',
  });

  useEffect(() => {
    const mql = window.matchMedia('(max-width: 768px)');
    const onChange = (e) => setIsCompactLayout(e.matches);
    mql.addEventListener('change', onChange);
    return () => mql.removeEventListener('change', onChange);
  }, []);

  const prefijoLote = generarPrefijoLote(form.genetica);
  const codigoCompleto = form.codigoNumero ? `#${prefijoLote}-${form.codigoNumero}` : '';
  const codigoPreview = `#${prefijoLote}-${form.codigoNumero || '####'}`;
  const geneticaPreview = form.genetica.trim() || 'Nombre de genética';
  const textoCuradoPreview = form.fechaCurado ? calcularTextoCurado(form.fechaCurado) : 'Inicio hoy (Curado 1 día)';

  const selectMobileStep = (stepId, { scrollTop = false } = {}) => {
    setMobileStep(stepId);
    tabRefs.current[stepId]?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    if (scrollTop) {
      const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      window.scrollTo({ top: 0, behavior: reducedMotion ? 'auto' : 'smooth' });
    }
  };

  const handleTabKeyDown = (e, currentIdx) => {
    let nextIdx = null;
    if (e.key === 'ArrowRight') nextIdx = (currentIdx + 1) % MOBILE_STEPS.length;
    else if (e.key === 'ArrowLeft') nextIdx = (currentIdx - 1 + MOBILE_STEPS.length) % MOBILE_STEPS.length;
    else if (e.key === 'Home') nextIdx = 0;
    else if (e.key === 'End') nextIdx = MOBILE_STEPS.length - 1;
    if (nextIdx === null) return;

    e.preventDefault();
    const target = MOBILE_STEPS[nextIdx];
    selectMobileStep(target.id);
    tabRefs.current[target.id]?.focus();
  };

  const handleAdjuntarPdf = () => {
    const sufijo = `${prefijoLote}${form.codigoNumero || '0000'}`;
    const nombreArchivo = `Informe_Cromatografico_CONICET_${sufijo}.pdf`;
    setForm((p) => ({ ...p, informePdf: nombreArchivo }));
    notify(`Informe ${nombreArchivo} verificado`);
  };

  const mostrarError = (mensaje) => {
    setFormError(mensaje);
    if (isCompactLayout) selectMobileStep('COSECHA', { scrollTop: true });
    notify(`⚠ Error: ${mensaje}`, 'error');
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setFormError('');

    const pesoNum = Number(form.pesoInicialGr);
    if (!form.genetica.trim()) {
      mostrarError('Completá la Genética / Variedad antes de publicar (ej: Cuban Affair)');
      return;
    }
    if (!form.codigoNumero.trim()) {
      mostrarError(`Ingresá el número de lote para generar el código ${prefijoLote}-####`);
      return;
    }
    if (!pesoNum || pesoNum < 50 || pesoNum > 10000) {
      mostrarError('Ingresá un Peso Neto válido entre 50 g y 10.000 g');
      return;
    }

    agregarLote({
      codigo: codigoCompleto,
      genetica: form.genetica.trim(),
      tipo: form.tipo,
      sala: form.sala,
      cosecha: calcularTextoCurado(form.fechaCurado),
      ubicacion: form.sala,
      responsable: form.responsable.trim() || 'Equipo Técnico Gekko',
      pesoInicialGr: pesoNum,
      stockActualGr: pesoNum,
      unidad: 'g',
      thc: form.thc.trim() || '—',
      cbd: form.cbd.trim() || '—',
      cbg: form.cbg.trim() || '—',
      terpenos: form.terpenos.trim() || '—',
      terpenosTop: form.terpenosTexto.split(',').map((s) => s.trim()).filter(Boolean),
      informePdf: form.informePdf || 'Pendiente de adjunto PDF',
      ensayo: generarCodigoEnsayo(),
      visiblePortal: form.visiblePortal,
      alertaCritica: pesoNum < 100,
    });
    navigate('/admin/stock');
  };

  const updateField = (field, value) => {
    if (formError) setFormError('');
    setForm((p) => ({ ...p, [field]: value }));
  };

  const codigoField = (
    <div className="admin-field">
      <label htmlFor="lote-cod" className="admin-label">
        Código de Lote *
      </label>
      <div className="admin-code-input-group">
        <span className="admin-code-prefix" aria-hidden="true">
          {prefijoLote}-
        </span>
        <input
          id="lote-cod"
          type="text"
          inputMode="numeric"
          pattern="[0-9]*"
          maxLength={4}
          className="admin-code-input"
          required
          placeholder="2607"
          aria-label={`Número de lote con prefijo automático ${prefijoLote}-`}
          value={form.codigoNumero}
          onChange={(e) => updateField('codigoNumero', e.target.value.replace(/\D/g, '').slice(0, 4))}
        />
      </div>
    </div>
  );

  const salaField = (
    <div className="admin-field">
      <span id="lote-sala-label" className="admin-label">
        Sala de Origen
      </span>
      <div className="admin-choice-grid" role="radiogroup" aria-labelledby="lote-sala-label">
        {SALAS_ORIGEN.map((sala) => {
          const isChecked = form.sala === sala;
          return (
            <button
              key={sala}
              type="button"
              role="radio"
              aria-checked={isChecked}
              className="admin-choice-btn"
              onClick={() => updateField('sala', sala)}
            >
              {isChecked ? `✔ ${sala}` : sala}
            </button>
          );
        })}
      </div>
    </div>
  );

  return (
    <AdminShell>
      <section className="admin-banner">
        <div className="admin-banner-info">
          <Link to="/admin/stock" className="admin-breadcrumb">
            ← VOLVER A STOCK DEL CLUB • TRAZABILIDAD DE COSECHA
          </Link>
          <div className="admin-title-row">
            <h1 className="admin-title">Nuevo lote</h1>
            <span className="admin-tag admin-tag-dark-gold">CÓDIGO: {codigoPreview}</span>
          </div>
          <p className="admin-subtitle">
            Registro bajo normativa INASE / REPROCANN • Habilitación automática en dispensario.
          </p>
        </div>
        <div className="admin-banner-actions">
          <button
            type="button"
            className="admin-btn admin-btn-ghost-dark"
            onClick={() => notify('Borrador de lote guardado localmente')}
          >
            Guardar Borrador
          </button>
          <button type="submit" form="nuevo-lote-form" className="admin-btn admin-btn-gold">
            Publicar en Stock ✔
          </button>
        </div>
      </section>

      {/* Stepper de 3 pasos solo en Mobile (<= 768px) */}
      {isCompactLayout && (
        <div className="admin-logistica-tablist" role="tablist" aria-label="Pasos para cargar un nuevo lote">
          {MOBILE_STEPS.map((step, idx) => {
            const isSelected = mobileStep === step.id;
            return (
              <button
                key={step.id}
                ref={(el) => {
                  tabRefs.current[step.id] = el;
                }}
                type="button"
                role="tab"
                id={step.tabId}
                tabIndex={isSelected ? 0 : -1}
                aria-selected={isSelected}
                className="admin-logistica-tab"
                onClick={() => selectMobileStep(step.id)}
                onKeyDown={(e) => handleTabKeyDown(e, idx)}
              >
                {step.label}
              </button>
            );
          })}
        </div>
      )}

      <form
        id="nuevo-lote-form"
        noValidate
        onSubmit={handleSubmit}
        className="admin-grid-split admin-grid-2x2-aligned"
      >
        {/* Fila 1 Columna 1: Datos de cosecha (Paso 1 en Mobile) */}
        <section
          className="admin-card"
          aria-labelledby={isCompactLayout ? 'tab-lote-cosecha' : 'datos-cultivo-title'}
          role={isCompactLayout ? 'tabpanel' : undefined}
          hidden={isCompactLayout && mobileStep !== 'COSECHA'}
        >
            <div className="admin-card-head">
              <div>
                <p className="admin-eyebrow">1. Identificación botánica y rendimiento</p>
                <h2 id="datos-cultivo-title" className="admin-card-title">
                  Datos de cosecha
                </h2>
              </div>
            </div>

            {formError && (
              <div role="alert" className="admin-form-error">
                ⚠ {formError}
              </div>
            )}

            {isCompactLayout ? (
              <div className="admin-form-grid">
                <div className="admin-field">
                  <label htmlFor="lote-gen" className="admin-label">
                    Genética / Variedad *
                  </label>
                  <input
                    id="lote-gen"
                    type="text"
                    className="admin-input"
                    required
                    placeholder="Ej: Cuban Affair"
                    value={form.genetica}
                    onChange={(e) => updateField('genetica', e.target.value)}
                  />
                </div>

                <div className="admin-form-pair-mobile">
                  {codigoField}
                  <div className="admin-field">
                    <label htmlFor="lote-peso" className="admin-label">
                      Peso Neto (g) *
                    </label>
                    <input
                      id="lote-peso"
                      type="number"
                      min={1}
                      max={10000}
                      step={1}
                      className="admin-input"
                      required
                      placeholder="Ej: 1450"
                      value={form.pesoInicialGr}
                      onChange={(e) => updateField('pesoInicialGr', e.target.value)}
                    />
                  </div>
                </div>

                {salaField}

                <div className="admin-field">
                  <label htmlFor="lote-curado" className="admin-label">
                    Inicio de Curado (opcional, hoy = Día 1)
                  </label>
                  <input
                    id="lote-curado"
                    type="date"
                    max={obtenerFechaHoyIso()}
                    className="admin-input"
                    value={form.fechaCurado}
                    onChange={(e) => updateField('fechaCurado', e.target.value)}
                  />
                </div>

                <div className="admin-field">
                  <label htmlFor="lote-resp" className="admin-label">
                    Responsable Técnico
                  </label>
                  <input
                    id="lote-resp"
                    type="text"
                    className="admin-input"
                    placeholder="Ej: Ing. Agr. Lucas M. Varela"
                    value={form.responsable}
                    onChange={(e) => updateField('responsable', e.target.value)}
                  />
                </div>
              </div>
            ) : (
              <div className="admin-form-grid admin-form-grid-spread">
                <div className="admin-field">
                  <label htmlFor="lote-gen" className="admin-label">
                    Genética / Variedad *
                  </label>
                  <input
                    id="lote-gen"
                    type="text"
                    className="admin-input"
                    required
                    placeholder="Ej: Cuban Affair"
                    value={form.genetica}
                    onChange={(e) => updateField('genetica', e.target.value)}
                  />
                </div>

                {codigoField}

                {salaField}

                <div className="admin-field">
                  <label htmlFor="lote-peso" className="admin-label">
                    Peso Neto Ingresado (Gramos) *
                  </label>
                  <input
                    id="lote-peso"
                    type="number"
                    min={1}
                    max={10000}
                    step={1}
                    className="admin-input"
                    required
                    placeholder="Ej: 1450"
                    value={form.pesoInicialGr}
                    onChange={(e) => updateField('pesoInicialGr', e.target.value)}
                  />
                </div>

                <div className="admin-field">
                  <label htmlFor="lote-curado" className="admin-label">
                    Inicio de Curado (sin fecha = Día 1 hoy)
                  </label>
                  <input
                    id="lote-curado"
                    type="date"
                    max={obtenerFechaHoyIso()}
                    className="admin-input"
                    value={form.fechaCurado}
                    onChange={(e) => updateField('fechaCurado', e.target.value)}
                  />
                </div>

                <div className="admin-field">
                  <label htmlFor="lote-resp" className="admin-label">
                    Responsable Técnico
                  </label>
                  <input
                    id="lote-resp"
                    type="text"
                    className="admin-input"
                    placeholder="Ej: Ing. Agr. Lucas M. Varela"
                    value={form.responsable}
                    onChange={(e) => updateField('responsable', e.target.value)}
                  />
                </div>
              </div>
            )}

            {isCompactLayout && (
              <div className="admin-step-footer">
                <button
                  type="button"
                  className="admin-btn admin-btn-dark admin-btn-sm"
                  onClick={() => selectMobileStep('LAB', { scrollTop: true })}
                >
                  Lab. →
                </button>
              </div>
            )}
          </section>

          {/* Fila 1 Columna 2: Vista Previa Etiqueta Térmica Mylar con QR LAB. (Paso 3 en Mobile) */}
          <section
            className="admin-card is-dark"
            aria-labelledby={isCompactLayout ? 'tab-lote-etiqueta' : 'preview-label-title'}
            role={isCompactLayout ? 'tabpanel' : undefined}
            hidden={isCompactLayout && mobileStep !== 'ETIQUETA'}
          >
            <div>
              <h2 id="preview-label-title" className="admin-card-title">
                Etiqueta del lote
              </h2>
            </div>

            <div className="admin-paper-preview">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px' }}>
                <span className="admin-info-lbl">GEKKO CLUB SOCIAL • LEY 27.350</span>
                <span className="admin-pill admin-pill-gold">LOTE {codigoPreview}</span>
              </div>
              <h3 style={{ fontFamily: 'var(--font-geom)', fontSize: '1.35rem', fontWeight: 700 }}>
                {geneticaPreview} ({form.sala})
              </h3>
              <p style={{ fontSize: '0.8rem', opacity: 0.85 }}>
                {form.tipo} • {textoCuradoPreview}
              </p>

              <div style={{ backgroundColor: '#E6E1D6', borderRadius: 8, padding: '10px 14px', fontSize: '0.8rem', fontWeight: 700 }}>
                THC: {form.thc.trim() || '—'} &nbsp;|&nbsp; CBD: {form.cbd.trim() || '—'} &nbsp;|&nbsp; Terpenos:{' '}
                {form.terpenos.trim() || '—'}
              </div>

              <div className="admin-qr-row">
                <div className="admin-qr-box" aria-hidden="true">
                  <span className="admin-qr-badge">QR LAB.</span>
                </div>
                <div style={{ fontSize: '0.78rem', lineHeight: 1.45 }}>
                  <strong>Amparo Legal REPROCANN • Transporte Autorizado CABA</strong>
                  <p style={{ marginTop: 4 }}>
                    Material fitoterapéutico exclusivo para socio vinculado. Escaneá el QR para abrir el Informe Cromatográfico de Laboratorio.
                  </p>
                </div>
              </div>
            </div>

            <button
              type="button"
              className="admin-btn admin-btn-gold"
              onClick={() =>
                notify(
                  `Generando plancha de etiquetas QR para ${Math.max(1, Math.ceil((Number(form.pesoInicialGr) || 0) / 50))} frascos`
                )
              }
            >
              Imprimir Plancha de Etiquetas QR
            </button>
          </section>

          {/* Fila 2 Columna 1: Análisis de laboratorio (Paso 2 en Mobile) */}
          <section
            className="admin-card"
            aria-labelledby={isCompactLayout ? 'tab-lote-lab' : 'lab-title'}
            role={isCompactLayout ? 'tabpanel' : undefined}
            hidden={isCompactLayout && mobileStep !== 'LAB'}
          >
            <div className="admin-card-head">
              <div>
                <p className="admin-eyebrow">2. Cromatografía (HPLC / GC-FID)</p>
                <h2 id="lab-title" className="admin-card-title">
                  Análisis de laboratorio
                </h2>
              </div>
            </div>

            <div className="admin-subgrid-4 admin-subgrid-4-compact">
              <div className="admin-field">
                <label htmlFor="lab-thc" className="admin-label">THC Total</label>
                <input
                  id="lab-thc"
                  type="text"
                  className="admin-input"
                  placeholder="Ej: 22.8%"
                  value={form.thc}
                  onChange={(e) => updateField('thc', e.target.value)}
                />
              </div>
              <div className="admin-field">
                <label htmlFor="lab-cbd" className="admin-label">CBD Total</label>
                <input
                  id="lab-cbd"
                  type="text"
                  className="admin-input"
                  placeholder="Ej: 0.6%"
                  value={form.cbd}
                  onChange={(e) => updateField('cbd', e.target.value)}
                />
              </div>
              <div className="admin-field">
                <label htmlFor="lab-cbg" className="admin-label">CBG Menores</label>
                <input
                  id="lab-cbg"
                  type="text"
                  className="admin-input"
                  placeholder="Ej: 1.4%"
                  value={form.cbg}
                  onChange={(e) => updateField('cbg', e.target.value)}
                />
              </div>
              <div className="admin-field">
                <label htmlFor="lab-terp" className="admin-label">Terpenos Tot.</label>
                <input
                  id="lab-terp"
                  type="text"
                  className="admin-input"
                  placeholder="Ej: 3.15%"
                  value={form.terpenos}
                  onChange={(e) => updateField('terpenos', e.target.value)}
                />
              </div>
            </div>

            <div className="admin-field">
              <label htmlFor="lab-profile" className="admin-label">
                Perfil Terpénico Dominante (separado por comas)
              </label>
              <input
                id="lab-profile"
                type="text"
                className="admin-input"
                placeholder="Ej: Terpinoleno 1.24%, Limoneno 0.98%, Mirceno 0.62%"
                value={form.terpenosTexto}
                onChange={(e) => updateField('terpenosTexto', e.target.value)}
              />
            </div>

            <div className="admin-dark-bar">
              <div>
                <span className="admin-cell-main" style={{ color: '#F8F9F6' }}>
                  {form.informePdf || 'Informe cromatográfico PDF (sin adjuntar)'}
                </span>
                <span className="admin-cell-sub" style={{ color: form.informePdf ? '#10B981' : '#A7B8AE' }}>
                  {form.informePdf
                    ? 'Control microbiológico, hongos y metales pesados: APTO USO MEDICINAL'
                    : 'Adjuntá el ensayo HPLC / GC-FID emitido por laboratorio'}
                </span>
              </div>
              <button
                type="button"
                className="admin-btn admin-btn-gold admin-btn-sm"
                onClick={handleAdjuntarPdf}
              >
                {form.informePdf ? 'PDF Validado ✔' : 'Adjuntar PDF'}
              </button>
            </div>

            {isCompactLayout && (
              <div className="admin-step-footer">
                <button
                  type="button"
                  className="admin-btn admin-btn-outline admin-btn-sm"
                  onClick={() => selectMobileStep('COSECHA', { scrollTop: true })}
                >
                  ← Cosecha
                </button>
                <button
                  type="button"
                  className="admin-btn admin-btn-dark admin-btn-sm"
                  onClick={() => selectMobileStep('ETIQUETA', { scrollTop: true })}
                >
                  Etiqueta →
                </button>
              </div>
            )}
          </section>

          {/* Fila 2 Columna 2: Reglas de dispensario (Paso 3 en Mobile) */}
          <section
            className="admin-card"
            aria-labelledby="disp-rules-title"
            hidden={isCompactLayout && mobileStep !== 'ETIQUETA'}
          >
            <div>
              <p className="admin-eyebrow">3. Configuración en dispensario</p>
              <h2 id="disp-rules-title" className="admin-card-title">
                Reglas de dispensario
              </h2>
            </div>

            <div className="admin-logistica-docs">
              <div className="admin-row-card">
                <div>
                  <span className="admin-cell-main">Fraccionamiento habilitado en Portal</span>
                  <span className="admin-cell-sub">Formatos Pouch Mylar: {form.fracciones}</span>
                </div>
                <button
                  type="button"
                  className="admin-btn admin-btn-sm admin-btn-dark"
                  onClick={() => updateField('visiblePortal', !form.visiblePortal)}
                >
                  {form.visiblePortal ? '✔ Habilitado' : 'Oculto'}
                </button>
              </div>

              <div className="admin-row-card">
                <div>
                  <span className="admin-cell-main">Alerta automática de stock crítico</span>
                  <span className="admin-cell-sub">Notificar al equipo cuando queden menos de 100 g</span>
                </div>
                <span className="admin-pill admin-pill-green">✔ Activa (&lt;100g)</span>
              </div>
            </div>

            {isCompactLayout && (
              <div className="admin-step-footer">
                <button
                  type="button"
                  className="admin-btn admin-btn-outline admin-btn-sm"
                  onClick={() => selectMobileStep('LAB', { scrollTop: true })}
                >
                  ← Lab.
                </button>
                <button type="submit" form="nuevo-lote-form" className="admin-btn admin-btn-gold admin-btn-sm">
                  Publicar ✔
                </button>
              </div>
            )}
          </section>
      </form>
    </AdminShell>
  );
}
