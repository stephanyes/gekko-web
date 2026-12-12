/**
 * Vista editorial formal de un acta (formato libro rubricado / centro de copiado):
 * - Razón social y título centrados en negrita.
 * - Listado del Orden del Día en negrita cursiva con sangría.
 * - Párrafos justificados y bloque simétrico de firmas al pie.
 */
export default function MinutePaperPreview({
  renderedText = '',
  attendees = [],
  maxHeight,
}) {
  const lines = (renderedText || '')
    .split('\n')
    .filter((l) => !l.startsWith('___') && !l.includes('(PRESIDENTE)'));

  const presidentName =
    attendees.find((a) => a.role === 'PRESIDENTE')?.fullName || 'Presidente';
  const secretaryName =
    attendees.find((a) => a.role === 'SECRETARIO')?.fullName || 'Secretario/a';

  const agendaSplitIdx = lines.findIndex((l) =>
    l.trim().startsWith('A continuación, se pasa a tratar'),
  );

  return (
    <div
      className="gov-paper-sheet"
      style={maxHeight ? { maxHeight } : undefined}
    >
      <div>
        {lines.map((rawLine, idx) => {
          const line = rawLine.trim();
          if (!line) return null;

          if (idx === 0) {
            return (
              <div key={idx} className="gov-paper-entity">
                {line}
              </div>
            );
          }

          if (line.startsWith('ACTA DE ')) {
            return (
              <div key={idx} className="gov-paper-heading">
                {line}
              </div>
            );
          }

          if (/^\d+\)\s/.test(line)) {
            if (agendaSplitIdx === -1 || idx < agendaSplitIdx) {
              return (
                <div key={idx} className="gov-paper-agenda-item">
                  {line}
                </div>
              );
            }
            return (
              <div key={idx} className="gov-paper-section-title">
                {line}
              </div>
            );
          }

          return (
            <p key={idx} className="gov-paper-paragraph">
              {line}
            </p>
          );
        })}
      </div>

      <div className="gov-paper-signatures">
        <div className="gov-paper-sig-slot">
          <div className="gov-paper-sig-name">{presidentName}</div>
          <div className="gov-paper-sig-role">PRESIDENTE</div>
        </div>
        <div className="gov-paper-sig-slot">
          <div className="gov-paper-sig-name">{secretaryName}</div>
          <div className="gov-paper-sig-role">SECRETARIO/A</div>
        </div>
      </div>
    </div>
  );
}
