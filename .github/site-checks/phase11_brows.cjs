'use strict';
const {tarifa, combinado} = require('./tarifas.cjs');

// También se aplica a la referencia anterior de las pruebas, donde diseño y
// PMU aún no usaban la nueva tarifa. El 65 de extensiones, el 15 de
// mantenimiento y el 29 de Men no forman parte de estas reglas.
const natural = [65];
const lamination = [...natural, 95, 124];
const pmu = [299, 329, 379, 409];
const routes = new Map([
  ['tratamientos/diseno-cejas-barcelona.html', natural],
  ['tratamientos/laminado-cejas-barcelona.html', natural],
  ['ca/laminat-celles-barcelona.html', lamination],
  ['en/brow-lamination-barcelona.html', lamination],
  ['tratamientos/micropigmentacion-cejas-barcelona.html', [...pmu, ...natural]],
  ['ca/micropigmentacio-celles-barcelona.html', pmu],
  ['en/microblading-nanoblading-barcelona.html', pmu],
  ['tratamientos/pestanas-barcelona.html', [15, 95, 124, 29]]
]);

const price = code => parseInt(tarifa('barcelona',code).price,10);
const touchUp = price('repaso-nohuska');
const gaze = combinado('barcelona','korean-gaze');
const nano = /nanoblading/i;
const mixed = /mixta|combination brows/i;
const rules = {
  15: [/tinte[- ](?:de )?pesta/i, price('tinte-pestanas')],
  65: [/natural[- ]brow|laminado y tinte híbrido|laminat i tint|lamination and a customised/i, price('natural-brow-con-tinte')],
  95: [/korean[- ]gaze/i, parseInt(gaze.price,10)],
  124: [/korean[- ]gaze/i, parseInt(gaze.total,10)],
  29: [/ahorras $/i, parseInt(gaze.saving,10)],
  299: [nano, price('nanoblading')],
  329: [mixed, price('tecnica-mixta')],
  379: [nano, price('nanoblading') + touchUp],
  409: [mixed, price('tecnica-mixta') + touchUp]
};

// Se editan los dígitos, no la URL completa: conservar la codificación de
// WhatsApp, las referencias, la posición de € y los decimales de cada Offer.
const money = /("price":"|€|%E2%82%AC)(\d+)|(%20|%28|(?<!\d))(\d+)(?= €|(?:%20|\+)%E2%82%AC)/g;
function update(file,html) {
  const allowed = routes.get(file);
  if (!allowed) return html;
  return html.replace(money,(token,prefix,left,space,right,pos)=>{
    const old = Number(left || right);
    if (!allowed.includes(old)) return token;
    const [service,amount] = rules[old];
    // Rótulo de la ficha, ID de oferta, texto de la pregunta o del mensaje.
    // En el resumen ES el nombre va después del total («379 € para …»).
    const before = html.slice(Math.max(0,pos-280),pos).replace(/%20|\+/g,' ');
    const after = html.slice(pos,pos+32);
    if (!service.test(before) && !(old===379 && after.startsWith('379 € para nanoblading'))) {
      throw Error(file+': falta confirmar el contexto del importe '+old);
    }
    return (prefix || space || '') + amount;
  });
}
module.exports = {update};
