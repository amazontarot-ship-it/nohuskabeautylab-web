'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

// Conservar el controlador de consentimiento y la única escucha por contacto.
function transform(input) {
  const newline = input.includes('\r\n') ? '\r\n' : '\n';
  let js = input.replaceAll('\r\n', '\n');
  if (js.includes('var freckleLanguage = ')) return input;
  function edit(from, replacement, count = 1) {
    assert.equal(js.split(from).length - 1, count, 'Revisar el controlador de conversiones: ' + from);
    js = js.replaceAll(from, () => replacement);
  }
  const rules = '  var serviceRules = [';
  edit(rules, String.raw`  // Solo las seis fichas con referencias localizadas, no las guías ni la carta facial.
  var freckleLanguage = /^\/(?:tratamientos\/(?:freckles-barcelona|micropigmentacion-pecas-granollers)|(?:en\/freckles-tattoo|ca\/micropigmentacio-pigues)-(?:barcelona|granollers))\.html$/.test(path) &&
    Array.from(document.querySelectorAll('a[href^="https://wa.me/34624011715"]')).some(function (a) {
      return a.dataset.f6 !== undefined;
    }) ? (path.startsWith("/tratamientos/") ? "es" : path.slice(1, 3)) : "";
` + rules);
  const service = '  function getService() {';
  edit(service, service + '\n    if (freckleLanguage) return "pecas";');
  const type = '    var code = link.dataset.freckleType;';
  edit(type, type + '\n    if (freckleLanguage && ["blush", "contouring", "ojeras"].includes(code)) return code;');
  edit('      browLanguage ? service : path === "/smile.html"', '      browLanguage || freckleLanguage ? service : path === "/smile.html"');
  edit('var prices = browLanguage ?', 'var prices = browLanguage || freckleLanguage ?');
  edit('|| browLanguage && /€', '|| (browLanguage || freckleLanguage) && /€');
  edit('    if (path === "/tratamientos/freckles-barcelona.html") {',
       '    if (freckleLanguage || path === "/tratamientos/freckles-barcelona.html") {');
  const observation = '        if (pmuPage || browLanguage || lashLanguage) data.page_language = pmuLanguage || lashLanguage || browLanguage;';
  edit(observation, observation + '\n        if (freckleLanguage) data.page_language = freckleLanguage;');
  for (const indent of ['    ', '      ']) {
    const contact = '\n' + indent + 'if (pmuPage || browLanguage || lashLanguage) eventData.page_language = pmuLanguage || lashLanguage || browLanguage;';
    edit(contact, contact + '\n' + indent + 'if (freckleLanguage) eventData.page_language = freckleLanguage;');
  }

  // El HTML ya contiene el mensaje completo para navegar sin JS. Solo sustituir
  // el último código de procedencia por el valor filtrado del controlador.
  const prepare = '      var linkService = normalizeService(link.dataset.service || service);';
  edit(prepare, prepare + String.raw`
      if (freckleLanguage && link.dataset.f6 !== undefined) {
        var adapted = message.replace(/(WEB-[A-Z0-9_-]+-(?:GRANOLLERS|BARCELONA)-(?:ES|EN|CA)-(?:VALORACION|RESERVA)-)DIRECTO-O-DESCONOCIDO$/, "$1" + source.toUpperCase());
        if (adapted !== message) {
          url.searchParams.set("text", adapted);
          link.href = url.toString();
        }
        link.dataset.source = source;
        return;
      }`);

  // Un fragmento solo elige entre enlaces editoriales de la misma sede. No se
  // utiliza como texto, selector CSS, parámetro de analítica ni URL de destino.
  edit('  if (barcelonaBrows || smpPage ||', '  if (freckleLanguage || barcelonaBrows || smpPage ||');
  const restore = '    function restoreStickyContacts() {';
  edit(restore, String.raw`    var freckleContacts = freckleLanguage ?
      Array.from(document.querySelectorAll('a[href^="https://wa.me/34624011715"]')).filter(function (a) {
        return a.dataset.f6 !== undefined && contactLocation(a) === locationName && freckleType(a) &&
          !sticky.some(function (item) { return item.link === a; });
      }) : [];

` + restore);
  const branch = '      var target;\n      if (barcelonaBrows) {';
  edit(branch, String.raw`      var target;
      if (freckleLanguage) {
        var key = /^(lunares|lunares-de-la-suerte|valoracion-lunares)$/.test(id) ? "beauty-spot" : id;
        if (!/^(beauty-spot|pack-duo|pack-fortuna|pecas-nariz|pecas-mejillas|pecas-full-face|blush|contouring|ojeras)$/.test(key)) return;
        var zone = key.startsWith("pecas-");
        target = freckleContacts.find(function (a) {
          return zone ? a.id === key : a.dataset.service === key;
        });
      } else if (barcelonaBrows) {`);
  const copy = '        a.dataset.service = target.dataset.service;';
  edit(copy, String.raw`        if (freckleLanguage) {
          var call = item.href.startsWith("tel:");
          var intent = id === "valoracion-lunares" ? "valuation" : item.original.contactIntent;
          var choice = call || zone ? target : freckleContacts.find(function (link) {
            return link.dataset.service === target.dataset.service && link.dataset.contactIntent === intent;
          });
          if (!choice) return;
          a.dataset.service = choice.dataset.service;
          a.dataset.freckleType = id === "valoracion-lunares" ? "valoracion_lunares" :
            key === "beauty-spot" ? "beauty_spot" : freckleType(choice);
          a.dataset.freckleLocation = contactLocation(choice);
          if (!call) {
            a.dataset.contactIntent = intent;
            var appointment = zone && intent === "appointment" && choice.dataset.f6Appointment;
            if (appointment && appointment.startsWith("https://wa.me/34624011715?text=")) {
              a.href = appointment;
              prepareWhatsApp(a);
            } else {
              a.dataset.contactIntent = choice.dataset.contactIntent;
              a.href = choice.href;
            }
          }
          return;
        }
` + copy);
  const hashEvent = '    window.addEventListener("hashchange", updateStickyContacts);';
  edit(hashEvent, hashEvent + '\n    if (freckleLanguage) window.addEventListener("pageshow", updateStickyContacts);');
  return js.replaceAll('\n', newline);
}

function build(src, target) {
  const file = 'assets/nohuska-conversiones.js';
  const output = transform(fs.readFileSync(path.join(src, file), 'utf8'));
  fs.mkdirSync(path.join(target, 'assets'), {recursive:true});
  fs.writeFileSync(path.join(target, file), output);
}

module.exports = {build};
