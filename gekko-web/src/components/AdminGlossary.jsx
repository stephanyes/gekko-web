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
      : ['REPROCANN', 'SEMAFORO', 'CROMATOGRAFIA', 'SHA256', 'HCE', 'FARMACOVIGILANCIA'];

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
