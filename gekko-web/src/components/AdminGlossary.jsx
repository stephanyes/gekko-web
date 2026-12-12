import { useId } from 'react';
import AdminDialog from './AdminDialog';

const GLOSARIO_TERMINOS = {
  HCE: {
    titulo: 'HCE — Historia Clínica Electrónica',
    desc: 'Registro digital único y cronológico del paciente con sus diagnósticos, antecedentes y evoluciones médicas. Por Ley 26.529 solo accede el equipo médico (nunca Administración).',
  },
  CIE10: {
    titulo: 'CIE-10 — Clasificación Internacional de Enfermedades',
    desc: 'Código médico estándar (ej. G47.0 Insomnio, M79.7 Fibromialgia) usado para ordenar diagnósticos y generar estadísticas anonimizadas para el Ministerio de Salud.',
  },
  EVA: {
    titulo: 'EVA — Escala Visual Analógica (0 a 10)',
    desc: 'Puntaje simple del 0 al 10 que mide la intensidad de un síntoma (ej. dolor o molestia) para comparar si el paciente mejora entre consultas.',
  },
  CYP450: {
    titulo: 'CYP450 — Interacción Farmacológica (Citocromo P450)',
    desc: 'Alerta médica que advierte si el paciente toma otra medicación (ej. anticoagulantes o antidepresivos) cuyo metabolismo hepático puede interactuar con cannabinoides.',
  },
  REPROCANN: {
    titulo: 'REPROCANN — Registro del Programa de Cannabis',
    desc: 'Autorización oficial del Ministerio de Salud (Ley 27.350) que habilita al paciente a vincularse con la ONG, transportar hasta 40 g y recibir fitoterapia medicinal.',
  },
  FARMACOVIGILANCIA: {
    titulo: 'Farmacovigilancia — Seguimiento de Efectos Adversos',
    desc: 'Registro de reacciones no deseadas reportadas por el paciente o el médico (mareos, somnolencia, taquicardia) para ajustar dosis o perfil de cultivo.',
  },
  FE_ERRATAS: {
    titulo: 'Registro Inmutable (Append-Only) y Fe de Erratas',
    desc: 'Por normativa sanitaria, las evoluciones cerradas no se pueden borrar ni editar. Si hubo un error, se agrega una "Nota aclaratoria (Fe de erratas)" vinculada a la original.',
  },
  SEMAFORO: {
    titulo: 'Semáforo Legal de Documentación',
    desc: 'Estado automático del legajo asociativo: Activo (Contrato + Delegación firmados), Pendiente (falta uno o en firma) y Bloqueado (sin documentos cargados).',
  },
  CROMATOGRAFIA: {
    titulo: 'Análisis Cromatográfico (HPLC)',
    desc: 'Estudio de laboratorio por lote que certifica porcentajes exactos de THC, CBD, CBG y terpenos para garantizar calidad terapéutica.',
  },
  SHA256: {
    titulo: 'Huella SHA-256 e Inmutabilidad',
    desc: 'Código criptográfico único de cada PDF subido o firmado que demuestra ante auditorías que el archivo original no fue modificado.',
  },
  IGJ: {
    titulo: 'IGJ — Inspección General de Justicia (CABA)',
    desc: 'Organismo que controla a las Asociaciones Civiles en CABA: autoriza el estatuto, rubrica los 5 libros obligatorios y supervisa las actas y balances anuales.',
  },
  COMISION_DIRECTIVA: {
    titulo: 'CD — Comisión Directiva y Quórum',
    desc: 'Los 3 directivos titulares (Presidente, Secretario y Tesorero) que administran el club. Para que una reunión valga tienen que estar al menos 2 de los 3. El Revisor de Cuentas opina, pero no suma quórum.',
  },
  ASAMBLEA: {
    titulo: 'Asamblea Ordinaria y Extraordinaria',
    desc: 'Reunión general de todos los socios Activos. La Ordinaria es obligatoria 1 vez al año (antes del 30 de abril) para aprobar el Balance y fijar la cuota social. Se avisa 20 días antes.',
  },
  LIBRO_RUBRICADO: {
    titulo: 'Libro Rubricado y Folios',
    desc: 'Cuaderno físico sellado y numerado por la IGJ donde se transcriben y firman las actas. Cada hoja numerada se llama folio; al llegar al 80% de uso hay que pedir un tomo nuevo.',
  },
  ACTIVO_VS_ADHERENTE: {
    titulo: 'Socio Activo vs. Socio Adherente',
    desc: 'Los Activos tienen voz, voto en Asamblea y pueden ser directivos. Los Adherentes pagan cuota y participan del club, pero no votan ni ocupan cargos. Ambos suman para el tope de 100 socios.',
  },
  PENDIENTES_ACTA: {
    titulo: 'Bandeja de Pendientes para Acta',
    desc: 'Todo cambio importante (alta o baja de socio, gasto, cambio de cuota) queda en espera hasta que se incluye y aprueba en un Acta confirmada. Así el sistema y el libro físico siempre coinciden.',
  },
  CAJA_CHICA: {
    titulo: 'Tope de Efectivo en Caja Chica (Art. 19° inc. f)',
    desc: 'La plata de la ONG debe depositarse en la cuenta bancaria conjunta (Presidente + Tesorero). En efectivo solo se retiene hasta el monto máximo que fijen los directivos en un Acta de CD.',
  },
  REGLAMENTO_INTERNO: {
    titulo: 'Reglamento Interno y DDJJ PEP',
    desc: 'El Reglamento Interno (aprobado en Asamblea e inscripto en IGJ) define reglas de convivencia y mora. La DDJJ PEP declara si un directivo es Persona Expuesta Políticamente (actualizar en 30 días ante cambios).',
  },
};

export function GlossaryHint({ termKey, label }) {
  const rawId = useId();
  const id = `hint-${rawId.replace(/[^a-zA-Z0-9_-]/g, '')}`;
  const anchorName = `--anchor-${id}`;
  const item = GLOSARIO_TERMINOS[termKey];
  if (!item) return null;

  return (
    <span
      className="admin-help-wrap"
      onClick={(e) => e.stopPropagation()}
      onKeyDown={(e) => e.stopPropagation()}
    >
      <button
        type="button"
        className="admin-help-dot"
        popoverTarget={id}
        popoverTargetAction="toggle"
        style={{ anchorName }}
        aria-label={label || `Qué significa ${item.titulo}`}
      >
        ?
      </button>
      <div
        id={id}
        popover="auto"
        role="tooltip"
        className="admin-help-popover"
        style={{ positionAnchor: anchorName }}
      >
        <strong>{item.titulo}</strong>
        <span>{item.desc}</span>
      </div>
    </span>
  );
}

export function AdminGlossaryDialog({ open, onClose, surface = 'ADMIN' }) {
  const keys =
    surface === 'MEDICO'
      ? ['HCE', 'CIE10', 'EVA', 'CYP450', 'FARMACOVIGILANCIA', 'FE_ERRATAS', 'REPROCANN', 'SHA256']
      : [
          'IGJ',
          'COMISION_DIRECTIVA',
          'ASAMBLEA',
          'LIBRO_RUBRICADO',
          'ACTIVO_VS_ADHERENTE',
          'PENDIENTES_ACTA',
          'CAJA_CHICA',
          'REGLAMENTO_INTERNO',
          'REPROCANN',
          'SEMAFORO',
          'CROMATOGRAFIA',
          'SHA256',
          'HCE',
        ];

  return (
    <AdminDialog
      open={open}
      onClose={onClose}
      title={surface === 'MEDICO' ? 'Glosario Rápido — Portal Médico' : 'Glosario Rápido — Backoffice Club'}
    >
      <div className="admin-glossary-list">
        {keys.map((k) => {
          const item = GLOSARIO_TERMINOS[k];
          return (
            <article key={k} className="admin-info-box" style={{ gap: 4 }}>
              <span className="admin-cell-main">{item.titulo}</span>
              <span className="admin-cell-sub" style={{ color: 'var(--ink-muted)', lineHeight: 1.45 }}>
                {item.desc}
              </span>
            </article>
          );
        })}
      </div>
      <div className="admin-dialog-actions" style={{ marginTop: 14 }}>
        <button type="button" className="admin-btn admin-btn-dark" onClick={onClose}>
          Entendido
        </button>
      </div>
    </AdminDialog>
  );
}
