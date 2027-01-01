'use strict';
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');

const pages = ['index.html', 'valentina.html', 'assets/nohuska-conversiones.js'];
function build(out) {
  function replace(file, before, after) {
    const target = path.join(out, file);
    const input = fs.readFileSync(target, 'utf8');
    if (input.includes('\r\n')) {
      before = before.replaceAll('\n', '\r\n');
      after = after.replaceAll('\n', '\r\n');
    }
    assert.equal(input.split(before).length, 2, file);
    fs.writeFileSync(target, input.replace(before, () => after));
  }
  replace(pages[0], 'assets/nohuska-conversiones.js?v=20261227-lash5',
    'assets/nohuska-conversiones.js?v=20270101-reserva-gr');
  replace(pages[1], '59 reseñas de Granollers (consultado el 27 de diciembre de 2026)',
    '62 reseñas de Granollers (consultado el 1 de enero de 2027)');
  const stamp = '<loc>https://nohuska.com/valentina.html</loc><lastmod>';
  replace('sitemap.xml', stamp + '2026-12-29', stamp + '2027-01-01');
  // build_phase10 ya copia el JS de la versión; test_reserva_mapa verifica su comportamiento.
}
module.exports = {build, pages};
