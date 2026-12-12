// src/data/legalDocModels.js
// Modelos textuales imprimibles y copiables para GEKKO CULTIVO MEDICINAL ASOCIACIÓN CIVIL
// Regla de privacidad: cero DNIs ni domicilios particulares hardcodeados (usar placeholders).

export const LEGAL_DOC_MODELS = {
  solicitudMembresiaAdherente: {
    id: 'solicitud-membresia-adherente',
    puntoRef: '02',
    nombre: 'Solicitud de Membresía (Socio Adherente) + Compromiso de Indemnidad',
    nota: 'Firma obligatoria del paciente al ingresar como Socio Adherente junto con inscripción REPROCANN (aprobada o en trámite) y fotocopia de DNI frente y dorso.',
    content: `NOTA DE SOLICITUD DE MEMBRESÍA, DECLARACIÓN JURADA Y COMPROMISO DE INDEMNIDAD

                                         Buenos Aires, _____ de _______________ de 20____

COMISIÓN DIRECTIVA
GEKKO CULTIVO MEDICINAL ASOCIACIÓN CIVIL
S / D

Tengo el agrado de dirigirme a la honorable Comisión Directiva a fin de solicitarle la inscripción bajo la categoría de SOCIO ADHERENTE a GEKKO CULTIVO MEDICINAL ASOCIACIÓN CIVIL (Inscripción IGJ N° 2431, Libro 5 AC · CUIT 30-71970644-0). Para ello adjunto por la presente el certificado de inscripción al REPROCANN (aprobado o en trámite), conjuntamente con la indicación médica y el código de vinculación correspondiente.

Asimismo, solicito acceder al acompañamiento y tratamiento con cannabis medicinal a través de la Asociación, atento a que no me encuentro en condiciones de obtenerlo mediante autocultivo propio. A tal fin, me comprometo a brindar información médica veraz, suficiente y actualizada, a seguir las indicaciones del equipo médico y/o técnico de la Asociación, y a informar cualquier modificación en mi situación frente al REPROCANN. La información personal y médica aportada será tratada con carácter confidencial (Leyes 25.326 y 26.529), salvo requerimiento legal de autoridad competente.

Me comprometo a no ceder bajo ningún título a terceros la medicina dispensada y a dejar indemne frente a eventuales investigaciones penales a la Asociación y a la totalidad de sus miembros.

Declaro que he tenido acceso al reglamento interno de la Asociación y comprendo mis obligaciones y derechos como socio adherente.


FIRMA: ___________________________________________

ACLARACIÓN: _____________________________________

DNI: _____________________________________________

CÓDIGO DE VINCULACIÓN REPROCANN: _________________


IMPORTANTE: Presentar documento de identidad y adjuntar fotocopia anverso y reverso.`,
  },
  cartaDocumentoGcba: {
    id: 'carta-documento-gcba-art13',
    puntoRef: '08',
    nombre: 'Carta Documento — Notificación de Domicilio de Cultivo al GCBA (Art. 13 Res. 1780/2025)',
    nota: 'Modelo oficial para notificar fehacientemente el predio de cultivo al Gobierno de la Ciudad Autónoma de Buenos Aires (Comuna 12 · Holmberg 2548) y aportar la constancia ante REPROCANN.',
    content: `A.R. / CARTA DOCUMENTO — NOTIFICACIÓN FEHACIENTE (ART. 13 RES. 1780/2025)

REMITENTE: [NOMBRE Y APELLIDO DEL PRESIDENTE] (Presidente — GEKKO CULTIVO MEDICINAL ASOCIACIÓN CIVIL)
DOMICILIO CONSTITUIDO: [DOMICILIO CONSTITUIDO DEL REMITENTE]
CÓDIGO POSTAL / LOCALIDAD / PROVINCIA: [CP · LOCALIDAD · PROVINCIA]

DESTINATARIO: Gobierno de la Ciudad Autónoma de Buenos Aires
DOMICILIO: Holmberg 2548
CÓDIGO POSTAL: 1430 — LOCALIDAD / PROVINCIA: CABA

--------------------------------------------------------------------------------

Por la presente, [NOMBRE Y APELLIDO DEL PRESIDENTE], D.N.I. [DNI DEL PRESIDENTE], correo electrónico [EMAIL NOTIFICACIONES IGJ], con domicilio a los presentes efectos en [DOMICILIO CONSTITUIDO], en mi carácter de Presidente de GEKKO CULTIVO MEDICINAL ASOCIACIÓN CIVIL, C.U.I.T. 30-71970644-0, me dirijo a Uds. a los efectos de hacerles saber:

En este sentido, la Ley 27.350 y 27.669 establecen hoy el MARCO REGULATORIO PARA EL DESARROLLO DE LA INDUSTRIA DEL CANNABIS MEDICINAL Y EL CÁÑAMO INDUSTRIAL.

El Decreto reglamentario 883/2020 de la Ley 27.350 establece que "El REPROCANN registrará, con el fin de emitir la correspondiente autorización, a los y las pacientes que acceden a través del cultivo controlado a la planta de Cannabis y sus derivados, como tratamiento medicinal, terapéutico y/o paliativo del dolor. Los y las pacientes podrán inscribirse para obtener la autorización de cultivo para sí, a través de un o una familiar, una tercera persona o una organización civil autorizada por la Autoridad de Aplicación".

Asimismo, la Resolución 1780/25 estableció nuevos requisitos para la aprobación de ONGs en REPROCANN, reforzando el carácter meramente medicinal de las mismas.

Así, el artículo 13 establece: "Personas Jurídicas Permitidas y el tercero cultivador, que se encuentren tramitando el expediente de inscripción y/o que cuenten con el trámite de inscripción finalizado y permiso vigente en el REPROCANN, deberán presentar por ante el REPROCANN declaración jurada del domicilio y/o los domicilios donde se realiza o se realizará el cultivo según corresponda. Adicionalmente, deberán notificar fehacientemente el domicilio y/o los domicilios donde se realiza o se realizará el cultivo según corresponda también a la autoridad jurisdiccional municipal o comunal, o al Gobierno de la Ciudad Autónoma de Buenos Aires, según corresponda. Dicha notificación deberá ser aportada al REPROCANN. En caso de no cumplimentar lo requerido, se darán de baja las inscripciones otorgadas. No podrán realizar tareas de cultivo en más de tres (3) domicilios diferentes."

Que conforme al artículo mencionado vengo a notificar el domicilio de cultivo que estará situado en Tronador 3391, Ciudad Autónoma de Buenos Aires (CP 1430).

Atento a lo solicitado, se adjunta DNI de mi persona y se tiene por cumplimentado en esta nota la fundamentación del derecho que me asiste.

Esta notificación tiene efectos de Declaración Jurada a los efectos de ser presentada ante REPROCANN.`,
  },
};

export function printLegalDocModel(model) {
  if (typeof window === 'undefined' || !model) return;
  const win = window.open('', '_blank', 'width=860,height=920');
  if (!win) return;
  const escapedTitle = String(model.nombre).replace(/[<>&]/g, '');
  const escapedBody = String(model.content)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
  win.document.write(`<!doctype html>
<html lang="es">
  <head>
    <meta charset="utf-8" />
    <title>${escapedTitle}</title>
    <style>
      body { font-family: Georgia, "Times New Roman", serif; margin: 2.2cm; color: #111827; line-height: 1.55; }
      pre { white-space: pre-wrap; font-family: inherit; font-size: 11.5pt; margin: 0; }
      @media print { body { margin: 1.8cm; } }
    </style>
  </head>
  <body>
    <pre>${escapedBody}</pre>
    <script>window.onload = function(){ window.focus(); window.print(); };</script>
  </body>
</html>`);
  win.document.close();
}
