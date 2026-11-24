export function acortarNombrePdf(nombre) {
  if (!nombre) return 'Pendiente PDF';
  if (nombre.length <= 24) return nombre;
  const sinExt = nombre.replace(/\.pdf$/i, '');
  const partes = sinExt.split('_').filter(Boolean);
  const sufijo = partes[partes.length - 1] || sinExt.slice(-6);
  return `Informe_${sufijo}.pdf`;
}
