import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import '../pages/admin/AdminGovernance.css';

const STATUTE_SECTIONS = [
  {
    id: 'cd',
    category: 'REUNIONES',
    title: '¿Cómo hacemos una reunión de Comisión Directiva?',
    subtitle: 'Son las reuniones de los 3 directivos para administrar el club día a día.',
    articles: 'Arts. 14°, 16°, 17° y 20°',
    actionLink: { to: '/admin/actas', label: 'Crear un Acta de CD →' },
    rules: [
      {
        label: 'Cada cuánto hay que juntarse',
        detail:
          'Como mínimo 1 vez cada 3 meses (en el día y horario que definan en la primera reunión del año). Si pasan 75 días sin hacer un acta, el sistema te avisa para que no te atrases.',
      },
      {
        label: 'Cómo se avisa la reunión',
        detail:
          'Se manda un email a cada directivo con al menos 5 días de anticipación. Si alguno no confirma dentro de esos 5 días, se le avisa por circular/escrito.',
      },
      {
        label: 'Cuántos tienen que estar para que la reunión valga',
        detail:
          'Al menos 2 de los 3 directivos titulares (Presidente, Secretario y Tesorero). El Revisor de Cuentas y los Vocales Suplentes pueden participar y opinar, pero NO cuentan para llegar a esos 2 ni votan.',
      },
      {
        label: 'Qué pasa si hay empate o quieren cambiar una decisión anterior',
        detail:
          'Si votan 1 a 1, el voto del Presidente vale doble y define. Si en otra reunión quieren dar marcha atrás con algo ya aprobado, necesitan 2/3 de los votos y que haya al menos la misma cantidad de presentes que en la reunión original.',
      },
    ],
  },
  {
    id: 'asambleas',
    category: 'REUNIONES',
    title: '¿Cómo organizamos la Asamblea anual con los socios?',
    subtitle: 'Es la reunión grande donde participan todos los socios Activos.',
    articles: 'Arts. 21° a 27°',
    actionLink: { to: '/admin/actas', label: 'Crear un Acta de Asamblea →' },
    rules: [
      {
        label: 'Cuándo hay que hacerla sí o sí',
        detail:
          'El año contable cierra todos los 31 de diciembre. Desde ahí tienen 4 meses (hasta el 30 de abril) para hacer la Asamblea Ordinaria anual y aprobar las cuentas del año.',
      },
      {
        label: 'Con cuánto tiempo avisar antes de la fecha',
        detail:
          '20 días antes: avisar a los socios y mostrar el Padrón y el Balance. 10 días antes: vence el plazo para presentar listas si hay elecciones. 5 días antes: vence el plazo para reclamos sobre el padrón. (Al crear el acta, el sistema te calcula estas fechas solo).',
      },
      {
        label: 'Qué pasa si a la hora citada llega poca gente',
        detail:
          'A la hora exacta hace falta más de la mitad de los socios con voto. Si no llegan, se espera 30 minutos y la Asamblea arranca válidamente con los socios que estén presentes.',
      },
      {
        label: 'Qué NO pueden votar los directivos y cómo hacerla por Zoom/Meet',
        detail:
          'Cuando se vota el Balance o la gestión del año, los directivos y el Revisor se abstienen (no pueden aprobarse a sí mismos). Si se hace online, hay que informar el link en la convocatoria y guardar la grabación durante 5 años.',
      },
    ],
  },
  {
    id: 'decisiones',
    category: 'TESORERIA',
    title: '¿Qué deciden los 3 directivos y qué necesita Asamblea?',
    subtitle: 'Para saber rápido qué acta corresponde armar en cada caso.',
    articles: 'Arts. 5°, 15° y 21°',
    actionLink: { to: '/admin/pendientes', label: 'Ver Pendientes para Acta →' },
    rules: [
      {
        label: 'Lo que decide la Comisión Directiva (reunión de los 3)',
        detail:
          'Aprobar el ingreso o la baja de socios (Activos, Adherentes y Benefactores), pagar gastos del club, contratar personal, aplicar sanciones y preparar el Balance anual.',
      },
      {
        label: 'Lo que SOLO puede decidir la Asamblea (con los socios)',
        detail:
          'Fijar el monto de la cuota social y las reglas para aumentarla, aprobar el Balance anual, aprobar el Reglamento Interno (que luego se presenta en IGJ), nombrar Socios Honorarios, comprar/vender inmuebles y elegir o remover autoridades.',
      },
      {
        label: '¿Y si abren o cambian una sede operativa?',
        detail:
          'La Comisión Directiva puede definirlo, pero tiene que informarlo en la primera Asamblea que se haga y avisar a la IGJ.',
      },
    ],
  },
  {
    id: 'firmas',
    category: 'TESORERIA',
    title: '¿Quién firma cada papel y cómo se maneja la plata?',
    subtitle: 'Regla simple: nunca firma una sola persona, siempre van de a dos.',
    articles: 'Arts. 17°, 18° y 19°',
    actionLink: { to: '/admin/finanzas', label: 'Ir a Finanzas & Caja →' },
    rules: [
      {
        label: 'Libro de Actas (CD y Asamblea)',
        detail: 'Firman siempre Presidente + Secretario.',
      },
      {
        label: 'Cuenta bancaria, pagos y recibos de plata',
        detail: 'Firman siempre Presidente + Tesorero (cuenta bancaria a orden conjunta).',
      },
      {
        label: 'Registro de Asociados (Padrón IGJ)',
        detail: 'Lo llevan y firman Secretario + Tesorero.',
      },
      {
        label: 'Límite de efectivo en caja y balances mensuales',
        detail:
          'La plata que entra tiene que ir al banco: en efectivo solo se puede guardar hasta el tope que fije la CD (lo cargás en Configuración). Además, el Tesorero presenta un balance mensual a la CD y el Revisor firma un informe anual.',
      },
    ],
  },
  {
    id: 'categorias',
    category: 'SOCIOS',
    title: '¿Qué tipos de socios existen y quién puede votar?',
    subtitle: 'No todos los socios tienen los mismos derechos en la Asamblea.',
    articles: 'Arts. 5°, 6° y 29°',
    actionLink: { to: '/admin?tab=igj', label: 'Ver Padrón Oficial IGJ →' },
    rules: [
      {
        label: 'Socios Activos (los únicos que votan)',
        detail:
          'Mayores de 18 aceptados por la CD (profesionales de salud, inscriptos en REPROCANN o comprometidos con el club). Son los únicos con voz, voto y posibilidad de ser elegidos directivos.',
      },
      {
        label: 'Socios Adherentes y Benefactores',
        detail:
          'Adherentes: mayores de 18 que pagan cuota social pero no votan ni ocupan cargos. Benefactores: personas o empresas que aportan dinero/recursos para sostener la ONG, sin voto.',
      },
      {
        label: 'Socios Honorarios',
        detail:
          'Reconocimiento especial que solo puede otorgar la Asamblea (no la CD sola). No tienen voto en las decisiones asamblearias.',
      },
      {
        label: '¿Hace falta antigüedad para ser directivo?',
        detail:
          'El estatuto pide 2 años como socio Activo y tener las cuotas al día, pero como Gekko se constituyó recién el 06/10/2026, esa antigüedad NO se exige hasta el 06/10/2028.',
      },
    ],
  },
  {
    id: 'sanciones',
    category: 'SOCIOS',
    title: 'Sanciones a socios, mandatos y qué pasa si falta un directivo',
    subtitle: 'Reglas de cuidado para evitar conflictos legales o bloqueos.',
    articles: 'Arts. 7° a 13° y Acta Constitutiva',
    actionLink: { to: '/admin/autoridades', label: 'Ver Autoridades →' },
    rules: [
      {
        label: 'Cómo sancionar a un socio (si hiciera falta)',
        detail:
          'Hay 3 niveles: Amonestación, Suspensión (máximo 1 año) o Expulsión. SIEMPRE hay que darle oportunidad de defenderse antes. Una vez notificado, tiene 30 días para apelar ante la Asamblea y mientras tanto la sanción queda en pausa.',
      },
      {
        label: 'Mora en cuotas sociales',
        detail:
          'Para dar de baja o sancionar a alguien por no pagar, primero tiene que estar aprobado por Asamblea el Reglamento Interno e inscripto en IGJ.',
      },
      {
        label: 'Cuánto duran las autoridades y qué pasa si renuncian',
        detail:
          'Los mandatos duran 4 ejercicios y se pueden reelegir 1 vez seguida. Si por renuncias la CD queda con menos de 2 titulares, hay que convocar a Asamblea dentro de los 15 días para completar los cargos.',
      },
      {
        label: 'Declaración Jurada PEP (obligación de cada directivo)',
        detail:
          'Si alguna autoridad pasa a ser Persona Expuesta Políticamente (o deja de serlo), tiene 30 días para informarlo con una nueva declaración jurada.',
      },
    ],
  },
  {
    id: 'instructivo-dispensacion',
    category: 'OPERATIVO',
    title: '¿Cómo habilitar y dispensar a un paciente?',
    subtitle: 'Paso a paso operativo para incorporar un paciente y empezar a dispensar.',
    articles: 'Ley 27.350 · Res. 1780/2025',
    actionLink: { to: '/admin/contratos?tab=res1780', label: 'Descargar Solicitud de Membresía →' },
    rules: [
      {
        label: '1. Verificar REPROCANN (aprobado o en trámite)',
        detail:
          'El paciente al que se le va a dispensar tiene que estar inscripto en REPROCANN, ya sea con trámite pendiente o aprobado como autocultivo.',
      },
      {
        label: '2. Firmar Solicitud de Membresía (Socio Adherente)',
        detail:
          'Firma la Nota de Solicitud de Membresía + Compromiso de Indemnidad, adjuntando su inscripción/código REPROCANN, indicación médica y fotocopia de DNI (frente y dorso). Con eso ya se le puede dispensar.',
      },
      {
        label: '3. Armar legajo y cargar en Padrón IGJ como Adherente',
        detail:
          'Se guarda su carpeta digital en «Asociados» y se lo da de alta en el Padrón Oficial IGJ en categoría Adherente (luego se aprueba en el próximo Acta de CD). Nunca se reutiliza un N° de Socio.',
      },
    ],
  },
  {
    id: 'instructivo-arca',
    category: 'OPERATIVO',
    title: '¿Cómo usar la cuenta bancaria / MP y facturar en ARCA?',
    subtitle: 'Regla obligatoria para respaldar todas las transferencias de socios.',
    articles: 'ARCA · Cuota Social mensual',
    actionLink: { to: '/admin/finanzas', label: 'Ver Consolidado ARCA en Finanzas →' },
    rules: [
      {
        label: '1. Desde dónde se emite el recibo',
        detail:
          'Cuando un socio transfiere a la cuenta bancaria o Mercado Pago de la asociación civil, se ingresa al perfil de ARCA de la ONG (desde el perfil del Presidente, que es el administrador).',
      },
      {
        label: '2. Concepto obligatorio',
        detail:
          'Emitir un recibo o factura por concepto «Cuota social» correspondiente al mes en que se realizó la transferencia.',
      },
      {
        label: '3. Regla clave: 1 solo recibo mensual por socio',
        detail:
          'Si un mismo socio hizo varias transferencias dentro del mismo mes, NO se emiten varios recibos: se emite UN SOLO recibo por la suma total de todas sus transferencias de ese mes.',
      },
    ],
  },
];

const CATEGORY_FILTERS = [
  { id: 'FAQ', label: 'Preguntas Frecuentes (7)' },
  { id: 'OPERATIVO', label: 'Instructivo Operativo & ARCA' },
  { id: 'REUNIONES', label: 'Reuniones & Asambleas' },
  { id: 'TESORERIA', label: 'Decisiones, Firmas & Plata' },
  { id: 'SOCIOS', label: 'Socios, Sanciones & Autoridades' },
];

const STATUTE_FAQS = [
  {
    q: '¿Los 4 fundadores somos Socios Activos además de tener cargos (Presidente, Secretario, Tesorero y Revisor)?',
    a: 'Sí. No solo se puede, sino que para los 3 cargos de la Comisión Directiva (Presidente, Secretario y Tesorero) ES OBLIGATORIO ser Socio Activo (Art. 11°). Además, los 4 firmaron el Acta Constitutiva como socios fundadores, así que figuran en el Padrón IGJ como Socios Activos y al mismo tiempo ocupan sus cargos.',
  },
  {
    q: '¿Podemos anotar a casi todos los socios nuevos como Adherentes y dejar pocos Activos?',
    a: 'Sí, es la práctica más habitual. Los socios Adherentes pagan cuota social y participan del club, pero no votan en Asamblea ni ocupan cargos (Art. 5° inc. b). Eso mantiene la Asamblea chica y ordenada. Ojo: Activos y Adherentes suman juntos para el tope de 100 socios del Art. 10°.',
  },
  {
    q: 'Si los únicos Socios Activos son los 4 con cargo, ¿quién vota el Balance anual en la Asamblea?',
    a: 'Buen punto del Art. 25°: los directivos y el Revisor de Cuentas deben abstenerse de votar la aprobación de su propia gestión (Memoria y Balance). Por eso, antes de la primera Asamblea Ordinaria conviene incorporar al menos 1 o 2 Socios Activos de confianza que NO tengan cargo, para que puedan votar el Balance sin trabas.',
  },
  {
    q: '¿Qué es la alerta del efectivo en caja chica y qué monto ponemos?',
    a: 'El Art. 19° inc. f exige depositar la plata en la cuenta bancaria de Gekko (firma conjunta Presidente + Tesorero) y solo guardar en efectivo en caja chica el tope que fijen ustedes en un Acta de CD (el estatuto no impone un número fijo). Mientras no carguen un monto en Configuración, no salta ninguna alerta.',
  },
  {
    q: '¿Cómo se pasa un acta desde el sistema al libro físico rubricado?',
    a: 'Paso 1: armás el borrador en «Creación de actas» sumando los pendientes (altas, bajas, gastos). Paso 2: cuando está revisada, la confirmás y el sistema le da su número definitivo y te genera el PDF listo. Paso 3: copiás o pegás/imprimís ese texto en el libro físico sellado por IGJ, lo firman Presidente + Secretario, cargás los números de folio y subís la foto/escaneo en «Libros».',
  },
  {
    q: '¿Por qué existen dos padrones (Operativo REPROCANN vs. Padrón Oficial IGJ)?',
    a: 'Por privacidad legal (Leyes 25.326 y 26.529). Si un inspector de IGJ pide ver el Registro de Asociados, solo puede ver datos societarios (nombre, DNI, domicilio, categoría, fecha de ingreso/acta). Jamás puede ver diagnósticos, historias clínicas ni códigos REPROCANN.',
  },
  {
    q: 'En resumen, ¿cuál es la rutina mínima del año para no tener problemas con IGJ?',
    a: 'Todos los meses: cargar cuotas y gastos con factura en Finanzas & Caja. Cada 3 meses: hacer 1 reunión de Comisión Directiva (mínimo 2 de los 3 titulares) y pasar el acta al libro físico. Una vez al año (entre enero y abril): cerrar el Balance al 31/12 con el contador, informe del Revisor, avisar 20 días antes y hacer la Asamblea Ordinaria antes del 30 de abril.',
  },
];

export default function StatuteGuidePanel() {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('FAQ');
  const isSearching = search.trim().length > 0;

  const filteredSections = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q && category === 'FAQ') return [];
    return STATUTE_SECTIONS.filter((sec) => {
      if (!q && sec.category !== category) return false;
      if (!q) return true;
      return (
        sec.title.toLowerCase().includes(q) ||
        sec.subtitle.toLowerCase().includes(q) ||
        sec.articles.toLowerCase().includes(q) ||
        sec.rules.some(
          (r) =>
            r.label.toLowerCase().includes(q) || r.detail.toLowerCase().includes(q),
        )
      );
    });
  }, [search, category]);

  const filteredFaqs = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q && category !== 'FAQ') return [];
    if (!q) return STATUTE_FAQS;
    return STATUTE_FAQS.filter(
      (f) => f.q.toLowerCase().includes(q) || f.a.toLowerCase().includes(q),
    );
  }, [search, category]);

  return (
    <div className="statute-wrap">
      <section className="gov-card">
        <div className="gov-header" style={{ marginBottom: 0 }}>
          <div>
            <h2 className="admin-card-title" style={{ margin: 0 }}>
              Guía Práctica del Estatuto de Gekko (en lenguaje simple)
            </h2>
            <p className="gov-subtitle" style={{ marginTop: 4 }}>
              Escritura Pública N° 316 · Inscripción IGJ N° 2431 (Libro 5 AC) · Todo lo necesario
              para llevar la Asociación Civil al día.
            </p>
          </div>
          <span className="gov-badge gov-badge-ok">Vigente · IGJ CABA</span>
        </div>

        <div className="statute-kpi-grid">
          <div className="statute-kpi-card">
            <span className="statute-kpi-label">Para que una reunión de CD valga</span>
            <strong className="statute-kpi-value">Mínimo 2 de 3</strong>
            <span className="statute-kpi-note">
              Entre Presidente, Secretario y Tesorero. El Revisor opina, pero no cuenta.
            </span>
          </div>
          <div className="statute-kpi-card">
            <span className="statute-kpi-label">Asamblea anual obligatoria</span>
            <strong className="statute-kpi-value">Hasta el 30 de abril</strong>
            <span className="statute-kpi-note">
              El año cierra el 31/12. Avisar a los socios 20 días antes de la fecha.
            </span>
          </div>
          <div className="statute-kpi-card">
            <span className="statute-kpi-label">Antigüedad para ser directivo</span>
            <strong className="statute-kpi-value">Libre hasta 2028</strong>
            <span className="statute-kpi-note">
              Hasta el 06/10/2028 cualquier socio Activo puede ocupar cargos (Art. 29°).
            </span>
          </div>
          <div className="statute-kpi-card">
            <span className="statute-kpi-label">Límite antes de ampliar control</span>
            <strong className="statute-kpi-value">Hasta 100 socios</strong>
            <span className="statute-kpi-note">
              Si pasan de 100 socios, hay que sumar más Revisores de Cuentas (avisa a los 85).
            </span>
          </div>
        </div>
      </section>

      <div className="statute-toolbar">
        <div className="statute-filters">
          {CATEGORY_FILTERS.map((f) => (
            <button
              key={f.id}
              type="button"
              className={`gov-btn gov-btn-sm ${!isSearching && category === f.id ? 'gov-btn-primary' : ''}`}
              onClick={() => {
                setSearch('');
                setCategory(f.id);
              }}
            >
              {f.label}
            </button>
          ))}
        </div>
        <input
          type="search"
          className="statute-search-input"
          placeholder="Buscar en toda la guía (ej. firmas, cuota, zoom, adherente)..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {filteredSections.length === 0 && filteredFaqs.length === 0 ? (
        <section className="gov-card">
          <p className="gov-kpi-note" style={{ margin: 0 }}>
            No encontramos ninguna regla que coincida con «{search}». Probá con palabras como
            «firmas», «cuota», «reunión», «adherente» o «asamblea».
          </p>
        </section>
      ) : (
        <>
          {filteredFaqs.length > 0 && (
            <section className="gov-card">
              {!isSearching && (
                <div className="statute-intro-grid">
                  <div className="statute-intro-step">
                    <span className="statute-intro-title">1. Comisión Directiva (CD)</span>
                    <span className="statute-intro-text">
                      Los 3 directivos (Presidente, Secretario y Tesorero) que administran el club.
                      Se reúnen mínimo 1 vez cada 3 meses.
                    </span>
                  </div>
                  <div className="statute-intro-step">
                    <span className="statute-intro-title">2. Asamblea de Socios</span>
                    <span className="statute-intro-text">
                      Reunión anual de los socios Activos (antes del 30 de abril) para aprobar
                      balances y cuotas.
                    </span>
                  </div>
                  <div className="statute-intro-step">
                    <span className="statute-intro-title">3. Libro de Actas físico</span>
                    <span className="statute-intro-text">
                      Cada decisión se arma en «Creación de actas», se confirma y luego se pasa y
                      firma en el libro sellado por IGJ.
                    </span>
                  </div>
                </div>
              )}

              <div>
                <h3 className="statute-section-title" style={{ marginBottom: 4 }}>
                  Preguntas Frecuentes
                </h3>
                <p className="gov-kpi-note" style={{ margin: 0 }}>
                  Hacé clic en cualquier duda para desplegar la respuesta.
                </p>
              </div>
              <div className="statute-faq-list">
                {filteredFaqs.map((item) => (
                  <details key={item.q} className="statute-faq-item">
                    <summary className="statute-faq-summary">{item.q}</summary>
                    <div className="statute-faq-answer">{item.a}</div>
                  </details>
                ))}
              </div>
            </section>
          )}

          {filteredSections.length > 0 && (
            <div className="statute-grid">
              {filteredSections.map((sec) => (
                <article key={sec.id} className="statute-section-card">
                  <div className="statute-section-head">
                    <h3 className="statute-section-title">{sec.title}</h3>
                    <p className="gov-kpi-note" style={{ margin: 0 }}>
                      {sec.subtitle}
                    </p>
                  </div>

                  <ul className="statute-rules-list">
                    {sec.rules.map((rule) => (
                      <li key={rule.label} className="statute-rule-item">
                        <div className="statute-rule-label">{rule.label}</div>
                        <div className="statute-rule-detail">{rule.detail}</div>
                      </li>
                    ))}
                  </ul>

                  <div
                    className="statute-section-foot"
                    style={{ justifyContent: 'space-between', alignItems: 'center' }}
                  >
                    <span className="gov-badge gov-badge-neutral">{sec.articles}</span>
                    {sec.actionLink && (
                      <Link to={sec.actionLink.to} className="gov-btn gov-btn-sm">
                        {sec.actionLink.label}
                      </Link>
                    )}
                  </div>
                </article>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}
