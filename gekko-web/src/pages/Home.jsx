import { memo, useState, useEffect, useRef, useCallback } from 'react';
import { Link, useLocation } from 'react-router-dom';
import cogolloLight from '../assets/cogollo_light.webp';
import cogolloDark from '../assets/cogollo_dark.webp';
import fotoVertical from '../assets/2.webp';
import salaFloracionGeneral from '../assets/sala_floracion_general.webp';
import aceite from '../assets/aceite.webp';
import { GEKKO_FAQS } from '../data/faqs';
import { useActiveTheme } from '../utils/useActiveTheme';
import {
  ShieldLegalIcon,
  FlaskLabIcon,
  HeartMedIcon,
  ChatIntakeIcon,
  DocMedIcon,
  BadgeCheckIcon,
  WhatsAppGummyIcon,
  TrichomeIcon,
  ClimateLeafIcon,
  GekkoMonogramIcon,
} from '../components/GekkoIcons';
import './Home.css';

const FaqAndContactSection = memo(function FaqAndContactSection() {
  return (
    <section className="faq-section" id="faq" aria-labelledby="faq-heading">
      <header className="section-header">
        <span className="section-kicker">PREGUNTAS FRECUENTES</span>
        <h2 className="section-title" id="faq-heading">Dudas habituales sobre el club</h2>
      </header>

      <div className="faq-grid">
        <div className="faq-accordion">
          {GEKKO_FAQS.map((faq, index) => (
            <details
              key={faq.num}
              name="faq-gekko"
              className="accordion-card"
              open={index === 0}
            >
              <summary className="accordion-header">
                <span className="accordion-num" aria-hidden="true">{faq.num}</span>
                <span className="accordion-title">{faq.title}</span>
                <span className="accordion-icon-wrap" aria-hidden="true">
                  <svg className="accordion-icon" viewBox="0 0 24 24">
                    <line x1="5" y1="12" x2="19" y2="12" />
                    <line className="icon-vbar" x1="12" y1="5" x2="12" y2="19" />
                  </svg>
                </span>
              </summary>
              <div className="accordion-body">{faq.content}</div>
            </details>
          ))}
        </div>

        <aside className="protocol-sticky-wrapper">
          <div className="protocol-card">
            <div className="protocol-shield-emblem">
              <ShieldLegalIcon size={28} body="#D4A359" detail="#0E2219" />
            </div>
            <span className="protocol-label">● PROTOCOLO DE ACCESO</span>
            <p className="protocol-main-text">ACCESO EXCLUSIVO PARA SOCIOS CON REPROCANN ACTIVO</p>
            <div className="protocol-divider" aria-hidden="true" />
            <p className="protocol-footer-text">
              Información y acompañamiento orientados estrictamente a personas vinculadas bajo el marco de la Ley Nacional 27.350.
            </p>
            <span className="protocol-minsal-badge">✔ VINCULACIÓN OFICIAL MINSAL</span>
          </div>
        </aside>
      </div>

      {/* Banda CTA Final de alto contraste */}
      <div className="cta-final-band" id="contacto">
        <div className="cta-final-inner">
          <span className="cta-final-eyebrow">¿TENÉS DUDAS O QUERÉS INICIAR TU ADMISIÓN?</span>
          <h2 className="cta-final-title">Te acompañamos en cada paso</h2>
          <p className="cta-final-copy">
            Escribinos por WhatsApp y te orientamos sobre requisitos, vinculación médica y disponibilidad de cupos en CABA.
          </p>
          <div className="cta-final-actions">
            <a
              href="https://wa.me/5491199999999?text=Hola%20Gekko%2C%20quiero%20recibir%20informaci%C3%B3n%20para%20asociarme"
              className="cta-btn-solid"
              target="_blank"
              rel="noopener noreferrer"
            >
              <WhatsAppGummyIcon size={18} body="#10B981" detail="#07120D" />
              <span>CONSULTAR POR WHATSAPP ↗</span>
            </a>
            <Link to="/asociarse" className="cta-btn-outline">
              SOLICITAR ADMISIÓN
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
});

export default function Home() {
  const [activeSlide, setActiveSlide] = useState(1);
  const dockTrackRef = useRef(null);
  const { hash, key } = useLocation();
  const activeTheme = useActiveTheme();
  const isDark = activeTheme === 'dark';

  const heroBatches = [
    {
      loteTag: 'LOTE #04 • FLOR TERAPÉUTICA',
      title: 'Cuban Affair',
      thc: '24.2%',
      cbd: '< 0.8%',
      terp: 'Mirceno+',
      imgLight: cogolloLight,
      imgDark: cogolloDark,
      width: 1400,
      height: 782,
      alt: 'Flor Cuban Affair cultivada en salas Gekko',
      featured: false,
    },
    {
      loteTag: 'LOTE #09 • RESERVA CABA',
      title: 'Kush Medicinal',
      thc: '19.5%',
      cbd: '2.4%',
      terp: 'Linalool+',
      imgLight: fotoVertical,
      imgDark: fotoVertical,
      width: 820,
      height: 1458,
      alt: 'Sala de cultivo equipada Kush Medicinal',
      featured: true,
    },
    {
      loteTag: 'LOTE #12 • EXTRACTO 30 ML',
      title: 'Aceite CBD Premium',
      thc: '< 0.3%',
      cbd: 'Full Spectrum',
      terp: 'Linalool+',
      imgLight: aceite,
      imgDark: aceite,
      width: 966,
      height: 1200,
      alt: 'Gotero Aceite CBD Premium 30ml Gekko',
      featured: false,
    },
  ];

  const scrollDockTo = useCallback(
    (rawIdx) => {
      const nextIdx = ((rawIdx % heroBatches.length) + heroBatches.length) % heroBatches.length;
      setActiveSlide(nextIdx);
      const track = dockTrackRef.current;
      if (track && track.children[nextIdx]) {
        track.children[nextIdx].scrollIntoView({
          behavior: 'smooth',
          inline: 'center',
          block: 'nearest',
        });
      }
    },
    [heroBatches.length]
  );

  // Sync active mobile batch dot on manual swipe
  useEffect(() => {
    const track = dockTrackRef.current;
    if (!track) return undefined;

    let rafId = null;
    const onScroll = () => {
      if (rafId) return;
      rafId = requestAnimationFrame(() => {
        rafId = null;
        if (window.innerWidth > 900) return;
        const center = track.scrollLeft + track.clientWidth / 2;
        let closest = 0;
        let minDist = Infinity;
        Array.from(track.children).forEach((child, idx) => {
          const childCenter = child.offsetLeft + child.offsetWidth / 2;
          const dist = Math.abs(center - childCenter);
          if (dist < minDist) {
            minDist = dist;
            closest = idx;
          }
        });
        setActiveSlide(closest);
      });
    };

    track.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      track.removeEventListener('scroll', onScroll);
    };
  }, []);

  // Fallback for mutually exclusive <details name="faq-gekko"> if unsupported
  useEffect(() => {
    if (Object.hasOwn(HTMLDetailsElement.prototype, 'name')) return undefined;
    const onToggle = (event) => {
      const details = event.target;
      if (!(details instanceof HTMLDetailsElement) || !details.open || !details.hasAttribute('name')) return;
      const name = CSS.escape(details.getAttribute('name'));
      for (const other of document.querySelectorAll(`details[name="${name}"]`)) {
        if (other !== details) other.open = false;
      }
    };
    document.addEventListener('toggle', onToggle, { capture: true });
    return () => document.removeEventListener('toggle', onToggle, { capture: true });
  }, []);

  // Smooth scroll by hash
  useEffect(() => {
    if (hash) {
      const timer = setTimeout(() => {
        const element = document.getElementById(hash.replace('#', ''));
        if (element) {
          element.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      }, 100);
      return () => clearTimeout(timer);
    }
    window.scrollTo({ top: 0, left: 0, behavior: 'smooth' });
    return undefined;
  }, [hash, key]);

  return (
    <main className="home-v2">
      {/* =====================================================================
          01. HERO EDITORIAL + DOCK PANORÁMICO DE LOTES
         ===================================================================== */}
      <section className="hero-v2" id="heroStage">
        <div className="hero-v2-inner">
          <div className="hero-v2-copy">
            <div className="eyebrow-pill">
              <span className="amber-dot" aria-hidden="true" />
              <span className="eyebrow-text">ASOCIACIÓN CIVIL • LEY 27.350 • REPROCANN</span>
            </div>

            <h1 className="hero-v2-title">
              <span>Bienestar integral.</span>
              <span className="hero-title-accent">Cultivo responsable.</span>
            </h1>

            <p className="hero-v2-summary">
              Cultivo colaborativo en salas equipadas y fitoterapia con lotes testeados, acompañamiento médico y seguimiento en CABA bajo la Ley Nacional 27.350.
            </p>

            <div className="hero-v2-actions">
              <Link to="/asociarse" className="pill-btn pill-primary hero-cta">
                Solicitar Admisión
              </Link>
              <a href="#reprocann" className="pill-btn pill-secondary hero-cta-secondary">
                ¿Qué es REPROCANN? ↓
              </a>
            </div>

            <div className="hero-trust-strip">
              <span>✓ Ley 27.350</span>
              <span>✓ Salas con parámetros medidos</span>
              <span>✓ Lotes testeados</span>
            </div>
          </div>

          {/* Panoramic 3-Card Live Batch Dock */}
          <div className="hero-dock-wrap" aria-label="Lotes recientes del club">
            <div className="hero-dock-grid" ref={dockTrackRef}>
              {heroBatches.map((batch, idx) => {
                const hasThemeVariant = batch.imgLight !== batch.imgDark;
                const imgSrc = isDark ? batch.imgDark : batch.imgLight;
                const blendClass = hasThemeVariant && !isDark ? ' is-light-cutout' : '';
                return (
                  <article
                    key={batch.title}
                    className={`batch-dock-card ${batch.featured ? 'is-featured' : ''}`}
                  >
                    <div className="batch-dock-media">
                      <span className="batch-dock-pill">● {batch.loteTag}</span>
                      <img
                        src={imgSrc}
                        alt={batch.alt}
                        width={batch.width}
                        height={batch.height}
                        className={`batch-dock-img${blendClass}`}
                        fetchPriority={idx === 1 ? 'high' : 'low'}
                        loading={idx === 1 ? undefined : 'lazy'}
                        decoding={idx === 1 ? 'sync' : 'async'}
                      />
                    </div>
                    <div className="batch-dock-body">
                      <h2 className="batch-dock-title">{batch.title}</h2>
                      <div className="batch-dock-metrics">
                        <div className="bd-metric">
                          <span className="bd-val is-amber">{batch.thc}</span>
                          <span className="bd-lbl">THC</span>
                        </div>
                        <div className="bd-metric">
                          <span className="bd-val">{batch.cbd}</span>
                          <span className="bd-lbl">CBD</span>
                        </div>
                        <div className="bd-metric">
                          <span className="bd-val is-emerald">{batch.terp}</span>
                          <span className="bd-lbl">TERPENOS</span>
                        </div>
                      </div>
                      <Link to="/geneticas" className="batch-dock-link">
                        VER FICHA Y ANÁLISIS DE LOTE ↗
                      </Link>
                    </div>
                  </article>
                );
              })}
            </div>

            {/* Mobile Carousel Controls */}
            <div className="hero-dock-mobile-ctrl">
              <button type="button" onClick={() => scrollDockTo(activeSlide - 1)} aria-label="Lote anterior">
                ‹
              </button>
              <div className="hero-dock-dots" role="group" aria-label="Seleccionar lote">
                {heroBatches.map((b, i) => (
                  <button
                    key={b.title}
                    type="button"
                    className={`dock-dot ${i === activeSlide ? 'is-active' : ''}`}
                    aria-label={`Ver ${b.title}`}
                    aria-current={i === activeSlide ? 'true' : undefined}
                    onClick={() => scrollDockTo(i)}
                  />
                ))}
              </div>
              <button type="button" onClick={() => scrollDockTo(activeSlide + 1)} aria-label="Siguiente lote">
                ›
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          02. POSICIONAMIENTO — BENTO ASIMÉTRICO (SALAS EQUIPADAS)
         ===================================================================== */}
      <section className="bento-section" id="club" aria-labelledby="club-heading">
        <div className="bento-inner">
          <div className="bento-photo-card">
            <img
              src={salaFloracionGeneral}
              alt="Sala de cultivo equipada de Gekko Club Social"
              width={1400}
              height={1050}
              loading="lazy"
              decoding="async"
              className="bento-photo-img"
            />
            <span className="bento-photo-badge">● CABA • A PUERTAS CERRADAS</span>
            <div className="bento-photo-caption">
              Salas equipadas con control de clima, luz, riego y seguimiento diario de cada ciclo.
            </div>
          </div>

          <div className="bento-right-col">
            <div className="bento-manifesto-card">
              <span className="section-kicker">EL CLUB</span>
              <h2 className="bento-title" id="club-heading">
                Salas equipadas y cultivo medido de punta a punta.
              </h2>
              <p className="bento-copy">
                Operamos como Asociación Civil sin fines de lucro bajo la Ley 27.350, exclusivamente para socios vinculados. No somos un comercio abierto al público: cuidamos cada parámetro en sala y testeamos los lotes para compartir información clara y real con los pacientes.
              </p>
              <Link to="/cultivos" className="bento-inline-link">
                Conocer nuestras salas y cultivo →
              </Link>
            </div>

            <div className="bento-stats-row">
              <div className="bento-stat-tile">
                <div className="gummy-icon-dock">
                  <ClimateLeafIcon size={34} />
                </div>
                <div className="bento-stat-text">
                  <strong>Parámetros medidos</strong>
                  <span>Clima, luz, riego y nutrición controlados en sala.</span>
                </div>
              </div>

              <div className="bento-stat-tile">
                <div className="gummy-icon-dock">
                  <FlaskLabIcon size={28} body="#0D8A5E" detail="#F8F9F6" />
                </div>
                <div className="bento-stat-text">
                  <strong>Lotes testeados</strong>
                  <span>Análisis de potencia y perfil terpénico por cosecha.</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          03. 4 PILARES — MATRIZ HORIZONTAL 2×2 CON ÍCONOS GUMMY
         ===================================================================== */}
      <section className="pillars-v2-section" id="pilares" aria-labelledby="pilares-heading">
        <header className="section-header-center">
          <span className="section-kicker">NUESTROS PILARES</span>
          <h2 className="section-title-v2" id="pilares-heading">
            Cultivo sustentable con trazabilidad real
          </h2>
        </header>

        <div className="pillars-v2-grid">
          <article className="pillar-v2-card">
            <div className="pillar-v2-dock">
              <ShieldLegalIcon size={30} body="#1A382B" detail="#F3EFE6" />
            </div>
            <div className="pillar-v2-content">
              <span className="pillar-v2-meta">01 · LEY 27.350</span>
              <h3 className="pillar-v2-title">Marco Legal REPROCANN</h3>
              <p className="pillar-v2-desc">
                Actividad regulada ante el Ministerio de Salud y vinculación formal exclusiva para socios habilitados.
              </p>
            </div>
          </article>

          <article className="pillar-v2-card">
            <div className="pillar-v2-dock">
              <FlaskLabIcon size={30} body="#0D8A5E" detail="#F8F9F6" />
            </div>
            <div className="pillar-v2-content">
              <span className="pillar-v2-meta">02 · ANÁLISIS POR COSECHA</span>
              <h3 className="pillar-v2-title">Lotes Testeados</h3>
              <p className="pillar-v2-desc">
                Testeamos cada cosecha no solo por exigencia regulatoria, sino para que cada paciente conozca exactamente qué recibe.
              </p>
            </div>
          </article>

          <article className="pillar-v2-card">
            <div className="pillar-v2-dock">
              <ClimateLeafIcon size={34} />
            </div>
            <div className="pillar-v2-content">
              <span className="pillar-v2-meta">03 · SALAS EQUIPADAS</span>
              <h3 className="pillar-v2-title">Cultivo Controlado</h3>
              <p className="pillar-v2-desc">
                Salas cerradas con fotoperiodo, clima y nutrición bio-orgánica medidos en cada etapa, sin pesticidas sintéticos.
              </p>
            </div>
          </article>

          <article className="pillar-v2-card">
            <div className="pillar-v2-dock">
              <HeartMedIcon size={30} body="#B07824" detail="#F8F9F6" />
            </div>
            <div className="pillar-v2-content">
              <span className="pillar-v2-meta">04 · LEY 26.529</span>
              <h3 className="pillar-v2-title">Acompañamiento Médico</h3>
              <p className="pillar-v2-desc">
                Seguimiento clínico continuo con profesionales habilitados e historia clínica protegida bajo reserva legal.
              </p>
            </div>
          </article>
        </div>
      </section>

      {/* =====================================================================
          04. PROCESO — BIFURCACIÓN VISUAL REAL EN 3 ETAPAS
         ===================================================================== */}
      <section className="process-v2-section" id="proceso" aria-labelledby="proceso-heading">
        <div className="process-v2-inner">
          <header className="section-header-center">
            <span className="section-kicker">CÓMO ASOCIARSE</span>
            <h2 className="section-title-v2" id="proceso-heading">
              Dos caminos claros, un mismo acompañamiento
            </h2>
          </header>

          <div className="process-fork-grid">
            {/* Etapa 1: Entrada */}
            <article className="process-card process-entry-card">
              <div className="process-card-head">
                <div className="pillar-v2-dock is-sm">
                  <ChatIntakeIcon size={26} body="#1A382B" detail="#F3EFE6" />
                </div>
                <span className="process-step-tag">ETAPA 01 • INICIO</span>
              </div>
              <h3 className="process-card-title">01 · Consulta inicial</h3>
              <p className="process-card-desc">
                Nos escribís, revisamos los requisitos y definimos tu ruta según si ya contás con REPROCANN vigente o necesitás iniciarlo desde cero.
              </p>
              <Link to="/asociarse" className="process-entry-cta">
                Iniciar evaluación de ingreso →
              </Link>
            </article>

            <div className="process-connector" aria-hidden="true">
              <span className="arrow-desktop">↗</span>
              <span className="arrow-desktop">↘</span>
              <span className="arrow-mobile">↙</span>
              <span className="arrow-mobile">↘</span>
            </div>

            {/* Etapa 2: Bifurcación Paralela */}
            <div className="process-fork-branches">
              <article className="process-card is-branch-amber">
                <div className="process-branch-row">
                  <div className="pillar-v2-dock is-xs is-amber">
                    <DocMedIcon size={22} body="#B07824" detail="#F8F9F6" />
                  </div>
                  <div>
                    <span className="process-branch-pill is-amber">02A · SIN REPROCANN</span>
                    <h3 className="process-card-title is-sm">Derivación médica</h3>
                    <p className="process-card-desc is-sm">
                      Te orientamos con profesionales habilitados para la evaluación clínica y el alta en el registro.
                    </p>
                  </div>
                </div>
              </article>

              <article className="process-card is-branch-emerald">
                <div className="process-branch-row">
                  <div className="pillar-v2-dock is-xs is-emerald">
                    <BadgeCheckIcon size={22} body="#0D8A5E" detail="#F8F9F6" />
                  </div>
                  <div>
                    <span className="process-branch-pill is-emerald">02B · CON REPROCANN</span>
                    <h3 className="process-card-title is-sm">Vinculación directa</h3>
                    <p className="process-card-desc is-sm">
                      Verificamos tu vigencia ante MINSAL y completamos el código de vinculación con la Asociación Civil.
                    </p>
                  </div>
                </div>
              </article>
            </div>

            <div className="process-connector is-merge" aria-hidden="true">
              <span className="arrow-desktop">→</span>
              <span className="arrow-desktop">→</span>
              <span className="arrow-mobile">↘</span>
              <span className="arrow-mobile">↙</span>
            </div>

            {/* Etapa 3: Convergencia */}
            <div className="process-outcomes">
              <article className="process-outcome-card">
                <span className="process-outcome-tag is-gold">03 · ALTA DE SOCIO</span>
                <h3 className="process-outcome-title">Portal de Socios y cuota social</h3>
                <p className="process-outcome-desc">
                  Acuerdo asociativo, credencial digital y acceso al seguimiento personalizado de tu plan.
                </p>
              </article>

              <article className="process-outcome-card is-emerald">
                <span className="process-outcome-tag is-emerald">04 · SEGUIMIENTO</span>
                <h3 className="process-outcome-title">Acompañamiento y lotes trazables</h3>
                <p className="process-outcome-desc">
                  Entregas seguras y discretas en CABA con información transparente de cada cosecha.
                </p>
              </article>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          05. DOSSIER REPROCANN INVERTIDO (CREDENCIAL IZQ + 3 FILAS DER)
         ===================================================================== */}
      <section className="reprocann-v2-section" id="reprocann" aria-labelledby="reprocann-heading">
        <div className="reprocann-v2-inner">
          {/* Izquierda: Pass ilustrativo (cero PII real) */}
          <div className="reprocann-pass-stage">
            <div className="reprocann-pass-card">
              <div className="reprocann-pass-header">
                <span>CREDENCIAL REPROCANN • MINSAL</span>
                <GekkoMonogramIcon size={24} />
              </div>
              <div className="reprocann-pass-body">
                <div className="reprocann-pass-qr" aria-hidden="true">QR</div>
                <div className="reprocann-pass-lines">
                  <strong>SOCIO VINCULADO</strong>
                  <span className="reprocann-pass-sub">Ley Nacional 27.350 · Vigencia activa</span>
                  <div className="pass-skeleton-bar" />
                  <div className="pass-skeleton-bar is-short" />
                  <span className="reprocann-pass-status">● ESTADO: HABILITADO</span>
                </div>
              </div>
            </div>

            <div className="reprocann-pass-chips">
              <span>MINSAL · Ley 27.350</span>
              <span>Acceso exclusivo socios</span>
              <span>Protección Ley 25.326</span>
            </div>
          </div>

          {/* Derecha: Explicador en 3 filas con íconos gummy */}
          <div className="reprocann-v2-copy">
            <span className="reprocann-kicker">MARCO REGULATORIO</span>
            <h2 className="reprocann-v2-title" id="reprocann-heading">
              ¿Cómo te respalda el REPROCANN?
            </h2>
            <p className="reprocann-v2-intro">
              El Registro del Programa de Cannabis del Ministerio de Salud habilita el acceso seguro y legal al cultivo medicinal a través de Asociaciones Civiles inscriptas.
            </p>

            <ul className="reprocann-checklist">
              <li>
                <div className="repro-check-icon">
                  <ShieldLegalIcon size={22} body="#10B981" detail="#07120D" />
                </div>
                <div>
                  <strong>Respaldo legal nacional (Ley 27.350)</strong>
                  <span>Habilitación oficial ante el Ministerio de Salud para cultivo solidario y acompañamiento.</span>
                </div>
              </li>
              <li>
                <div className="repro-check-icon">
                  <HeartMedIcon size={22} body="#D4A359" detail="#07120D" />
                </div>
                <div>
                  <strong>Indicación médica individual</strong>
                  <span>Vinculación acompañada por un profesional de la salud con seguimiento clínico vigente.</span>
                </div>
              </li>
              <li>
                <div className="repro-check-icon">
                  <FlaskLabIcon size={22} body="#10B981" detail="#07120D" />
                </div>
                <div>
                  <strong>Datos protegidos y lotes transparentes</strong>
                  <span>Información de cada cosecha disponible para socios y resguardo estricto bajo Ley 25.326.</span>
                </div>
              </li>
            </ul>

            <Link to="/asociarse" className="pill-btn pill-primary reprocann-v2-cta">
              Consultar requisitos ↗
            </Link>
          </div>
        </div>
      </section>

      {/* =====================================================================
          06. RESPALDO INSTITUCIONAL (4 TILES) + SPOTLIGHT BOTÁNICO POP-OUT
         ===================================================================== */}
      <section className="backing-spotlight-section" aria-label="Respaldo institucional y variedades">
        <div className="backing-strip-grid">
          <div className="backing-tile">
            <strong>MINISTERIO DE SALUD</strong>
            <span>Nación Argentina</span>
          </div>
          <div className="backing-tile">
            <strong>REPROCANN</strong>
            <span>Ley Nacional 27.350</span>
          </div>
          <div className="backing-tile">
            <strong>LOTES TESTEADOS</strong>
            <span>Perfil de cannabinoides</span>
          </div>
          <div className="backing-tile">
            <strong>ASOCIACIÓN CIVIL</strong>
            <span>Sin fines de lucro · CABA</span>
          </div>
        </div>

        <div className="spotlight-popout-stage">
          <div className="spotlight-popout-card">
            <img
              src={cogolloDark}
              alt=""
              aria-hidden="true"
              width={1400}
              height={782}
              loading="lazy"
              decoding="async"
              className="spotlight-pop-img is-top-left"
            />
            <img
              src={aceite}
              alt=""
              aria-hidden="true"
              width={966}
              height={1200}
              loading="lazy"
              decoding="async"
              className="spotlight-pop-img is-bottom-right"
            />

            <div className="spotlight-pop-content">
              <div className="spotlight-icon-pill">
                <TrichomeIcon size={26} />
                <span>VARIEDADES Y LOTES ANALIZADOS</span>
              </div>
              <h2 className="spotlight-pop-title">Cultivo colectivo y variedades analizadas</h2>
              <p className="spotlight-pop-desc">
                Explorá los perfiles terpénicos, ratios THC/CBD y la información de cada cosecha cultivada para nuestros socios en CABA.
              </p>
              <Link to="/geneticas" className="pill-btn pill-primary spotlight-pop-cta">
                Explorar genéticas y lotes ↗
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          07. FAQ ACORDEÓN + PROTOCOLO + CTA FINAL
         ===================================================================== */}
      <FaqAndContactSection />
    </main>
  );
}
