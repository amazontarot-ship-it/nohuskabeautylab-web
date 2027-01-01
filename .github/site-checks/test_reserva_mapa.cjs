'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const createPage = require('./test_contact_tracking.cjs');
const origin = 'https://nohuska.com';
const query = '?utm_source=google&utm_medium=organic&utm_campaign=reserva_perfil_empresa';
const booking = query+'#reserva';
const open = (route, options={}) => createPage({
  url:origin+route, sede:'compartida', waData:{studioCity:'sin-especificar',service:'general',webReference:''},
  message:'Hola Nohuska, me gustaría pedir una valoración gratuita.\n\nReferencia: WEB-GENERAL-SIN-ESPECIFICAR-DIRECTO-O-DESCONOCIDO', ...options
});
function check(page,city) {
  const target=new URL(page.wa.href);
  const text=target.searchParams.get('text');
  assert.equal(target.origin+target.pathname,'https://wa.me/34624011715');
  assert.equal(page.wa.dataset.studioCity,city);
  assert.equal(text.match(/Referencia: WEB-/g)?.length,1);
  assert(text.includes('WEB-GENERAL-'+city.toUpperCase()+'-'),text);
  assert.equal(text.includes('Sede: Granollers'),city==='granollers');
  assert.equal(text.includes('Sede: Barcelona ciudad'),city==='barcelona');
}
for (const consent of [undefined,'denied','granted']) {
  const p=open('/'+booking,{consent,session:{nohuska_campaign:'perfil_empresa_barcelona'}});
  check(p,'granollers');
  assert.equal(p.window.location.searchParams.get('sede'),'granollers');
  assert.equal(p.window.location.hash,'#reserva');
  assert.match(new URL(p.wa.href).searchParams.get('text'),/GOOGLE-ORGANIC-RESERVA_PERFIL_EMPRESA$/);
  p.wa.click();
  if (consent!=='granted') assert.equal(p.events().length,0);
  p.hash('#otras'); check(p,'granollers');
  p.hash('#cita-barcelona'); check(p,'barcelona');
  p.hash('#reserva'); check(p,'barcelona');
}
check(open('/index.html'+booking,{blockLocal:true,blockSession:true}),'granollers');
check(open('/'+query+'&sede=barcelona#reserva'),'barcelona');
check(open('/barcelona.html'+booking,{sede:'barcelona',waData:{studioCity:'barcelona',service:'general'},message:'Sede: Barcelona ciudad'}),'barcelona');
for (const route of ['/#reserva','/'+query,'/valentina.html'+booking,'/contacto.html'+booking,
  '/'+booking.replace('google','bing'),'/'+booking.replace('organic','cpc'),
  '/'+booking.replace('reserva_perfil_empresa','perfil_empresa_barcelona')]){
  check(open(route,{consent:'granted',session:{nohuska_campaign:'reserva_perfil_empresa'}}),'sin-especificar');
}
const studio=fs.readFileSync(path.join(__dirname,'../valentina.html'),'utf8');
assert(studio.includes('62 reseñas de Granollers (consultado el 1 de enero de 2027)'));
assert(!studio.includes('59 reseñas de Granollers'));
console.log('PASS: reserva del perfil de Granollers, cambios de sede, consentimiento y reseñas');
