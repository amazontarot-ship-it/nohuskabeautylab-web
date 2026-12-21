'use strict';
// Cartas reales, sin navegador, red ni envío a WhatsApp o Analytics.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const read = file => fs.readFileSync(path.join(__dirname, '..', file), 'utf8');
const page = 'tratamientos/pestanas-granollers.html';
const html = read(page);
const tracking = read('assets/nohuska-conversiones.js');

function load(hash) {
  const links = [...html.matchAll(/<a\b[^>]*href="https:\/\/wa\.me\/34624011715\?[^"]+"[^>]*>/g)].map(([tag]) => {
    const dataset = {};
    for (const [,name,value] of tag.matchAll(/ data-([\w-]+)="([^"]*)"/g)) {
      dataset[name.replace(/-([a-z])/g, (_,c) => c.toUpperCase())] = value;
    }
    return {href:tag.match(/ href="([^"]+)"/)[1], id:tag.match(/ id="([^"]+)"/)?.[1], dataset, addEventListener() {}};
  });
  const listeners = [];
  const window = {
    location:new URL('https://nohuska.com/' + page + hash),
    localStorage:{getItem:() => 'denied'},
    addEventListener(name,fn) { if (name === 'hashchange') listeners.push(fn); }
  };
  const banner = {dataset:{inlineConsent:'true'},querySelectorAll:() => []};
  const document = {
    getElementById:id => id === 'nohuska-cookie-banner' ? banner : links.find(link => link.id === id),
    querySelectorAll:selector => selector.includes('a[href^="https://wa.me/') ? links : []
  };
  vm.runInNewContext(tracking, {window,document,URL,URLSearchParams});
  return {links, go(id) { window.location.hash = id; listeners.forEach(fn => fn()); }};
}

const snapshot = link => [link.id, link.href, link.dataset.service, link.dataset.studioCity, link.dataset.contactIntent];
const fixed = links => links.filter(a => a.dataset.fixedConsultation !== undefined).map(snapshot);
const bookings = links => links.filter(a => a.dataset.contactIntent === 'appointment' && a.dataset.fixedConsultation === undefined);
const baseline = load('').links;
for (const city of ['barcelona','granollers']) {
  const link = baseline.find(a => a.id === 'cita-' + city);
  assert.equal(link.dataset.studioCity, city);
  assert.notEqual(link.dataset.fixedConsultation, undefined);
  const msg = new URL(link.href).searchParams.get('text');
  assert.match(msg, city === 'barcelona' ? /en Barcelona ciudad\./ : /en Granollers\./);
  assert.ok(msg.includes('WEB-PESTANAS-' + city.toUpperCase() + '-'));
}
assert.ok(bookings(baseline).length >= 2, 'Reservar en cabecera y barra móvil');

for (const [first,second] of [['tinte-pestanas','korean-gaze'],['korean-gaze','tinte-pestanas']]) {
  const {links,go} = load('#' + first);
  function check(service) {
    for (const link of bookings(links)) {
      assert.equal(link.dataset.service, service);
      const msg = new URL(link.href).searchParams.get('text');
      assert.match(msg, service === 'tinte-pestanas' ? /tinte de pestañas sin lifting de 10 €/ : /Korean Gaze™.*85 €/);
      assert.ok(msg.includes('WEB-' + service.toUpperCase() + '-GRANOLLERS-'));
    }
    assert.deepEqual(fixed(links), fixed(baseline), 'La ruta ' + service + ' no debe reescribir sedes, tarifas ni consultas fijas');
  }
  check(first);
  go(second);
  check(second);
  go('carta');
  assert.deepEqual(links.map(snapshot), baseline.map(snapshot), 'Restaurar al salir de la técnica');
}
console.log('PASS: pestañas · carga y cambio de técnica, contactos fijos de Barcelona y Granollers intactos.');
