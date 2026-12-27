'use strict';
// Modifica en memoria el controlador existente, sin duplicar listeners o la lógica de consentimiento.
const assert = require('node:assert/strict');

function transform(text) {
  const nl = text.includes('\r\n') ? '\r\n' : '\n';
  let js = text.replaceAll('\r\n', '\n');
  if (js.includes('var lashLanguage = ')) return text;

  function edit(from, to, count = 1) {
    assert.equal(js.split(from).length - 1, count, 'Revisar el controlador de conversiones: ' + from);
    js = js.replaceAll(from, () => to);
  }

  // Reutilizar el contrato previo de referencias WEB-servicio-ciudad[-idioma]-fuente.
  // El sufijo de idioma se omite en castellano, como en la carta y el selector.
  const country = '    ? path.slice(1, 3) : "";';
  edit(country, country + '\n' + String.raw`  var extensionPage = /^\/(?:tratamientos\/extensiones-pestanas|en\/eyelash-extensions|ca\/extensions-pestanyes)-(?:granollers|barcelona)\.html$/.test(path);
  var lashLanguage = extensionPage ? (path.startsWith("/tratamientos/") ? "es" : path.slice(1, 3)) : "";
  // Las fichas internacionales de extensiones comparten la referencia localizada de cejas.
  if (extensionPage && lashLanguage !== "es") browLanguage = lashLanguage;`);
  edit('  var extensionPage = path === "/tratamientos/extensiones-pestanas-granollers.html";\n', '');
  edit('    if (browLanguage) return "laminado-cejas";',
    '    if (extensionPage) return "extensiones-pestanas";\n    if (browLanguage) return "laminado-cejas";');
  // El CTA general de primera puesta puede cambiar de servicio mediante el selector.
  // No fijar el tipo en el enlace: la modalidad elegida tiene preferencia.
  const advice = '      } else if (data.service === "extensiones-pestanas" && data.contact_intent === "valuation") {';
  edit(advice, '      } else if (data.service === "primera-puesta" && data.contact_intent === "appointment") {\n' +
    '        code = extensionCodes.primera_puesta;\n' + advice);

  // Para GA4 sí interesa distinguir las seis fichas, también las dos en español.
  for (const [object, count] of [['data', 1], ['eventData', 2]]) {
    edit('if (browLanguage) ' + object + '.page_language = browLanguage;',
      'if (browLanguage || lashLanguage) ' + object + '.page_language = lashLanguage || browLanguage;', count);
  }
  edit('    addExtensionType(data);\n', '    if (lashLanguage) data.page_language = lashLanguage;\n    addExtensionType(data);\n');
  return js.replaceAll('\n', nl);
}

module.exports = {transform};
