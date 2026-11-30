export function acortarNombrePdf(nombre) {
  if (!nombre) return 'Pendiente PDF';
  if (nombre.length <= 24) return nombre;
  const sinExt = nombre.replace(/\.pdf$/i, '');
  const partes = sinExt.split('_').filter(Boolean);
  const sufijo = partes[partes.length - 1] || sinExt.slice(-6);
  return `Informe_${sufijo}.pdf`;
}

/**
 * Converts a display batch code like "#CL-2606" into a URL-safe slug "cl-2606"
 * so "#" never gets encoded as "%23" or truncated as a URL fragment.
 */
export function toBatchSlug(codigo) {
  return String(codigo || '')
    .trim()
    .replace(/^#+/, '')
    .toLowerCase();
}

/**
 * Matches either a clean URL slug ("cl-2606") or a legacy encoded code ("%23CL-2606" / "#CL-2606").
 */
export function matchesBatchSlug(codigo, param) {
  if (!codigo || !param) return false;
  let decoded;
  try {
    decoded = decodeURIComponent(param);
  } catch {
    decoded = param;
  }
  return toBatchSlug(codigo) === toBatchSlug(decoded);
}
