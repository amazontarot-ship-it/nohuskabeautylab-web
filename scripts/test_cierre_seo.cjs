'use strict';
// Ensayo de contratos sobre la última publicación y la salida real del generador.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const {execFileSync} = require('node:child_process');
const {format, pages} = require('./cierre_seo.cjs');
const reserva = require('./reserva_estudio.cjs');
const micro = require('./microblading.cjs');
const root = path.resolve(__dirname, '..');
const read = f => fs.readFileSync(path.join(root,f),'utf8').replace(/\r/g,'');
const main = h => h.match(/<main\b[^]*?<\/main>/)[0];
const protectedContent = h => main(h).match(/<(?:img|video|source|button|select|option|input|label|h1|h2|h3|section|figure)\b[^>]*>|<a [^>]*href="(?:tel:|https:\/\/wa\.me\/)[^"]*"[^>]*>[^]*?<\/a>/g);
const links = h => [...main(h).matchAll(/<a [^>]*href="([^"]+)"/g)].map(t=>t[1]);
const graph = h => [...h.matchAll(/<script type="application\/ld\+json"[^>]*>([^]*?)<\/script>/g)]
  .map(t=>JSON.parse(t[1])).flatMap(g=>g['@graph']||[g]);
const before = 'fb4b489';
const scalp = '/tratamientos/micropigmentacion-capilar-barcelona.html';
const guide = '/tratamientos/guia-tratamientos-nohuska.html';
const skin = 'tratamientos/limpieza-facial-coreana-granollers.html';
let additions = 0;
const scalpSources = new Set();
assert.equal(pages.size,12);
for (const file of pages) {
  const prior = execFileSync('git',['show',before+':'+file],{cwd:root,encoding:'utf8'}).replace(/\r/g,'');
  const expected = format(file,prior);
  const actual = execFileSync('git',['show','0e2557a:'+file],{cwd:root,encoding:'utf8'}).replace(/\r/g,'');
  const currentPage = read(file);
  const local = require('./local17.cjs').format(file,actual);
  assert.deepEqual(protectedContent(local),protectedContent(prior),'Se mantienen medios y controles '+file);
  const updated=require('./refuerzo_local.cjs').format(file,micro.format(file,reserva.format(file,local)));
  const withExtensions=require('./extensiones_local.cjs').format(file,updated);
  const signature=require('./signature_freckles.cjs');
  const withBrows=require('./cejas_local.cjs').format(file,withExtensions);
  assert.equal(require('./men360.cjs').format(file,require('./capilar_local.cjs').format(file,signature.format(file,withBrows))),currentPage,'Integración en versión actual '+file);
  const repriced=require('./refuerzo_local.cjs').microbladingRate(file,prior);
  const updatedControls=signature.metadata(file,repriced);
  const cityControls=file==='tratamientos/nohuska-men-granollers.html'?require('./sedes.cjs').men(updatedControls):updatedControls;
  const expectedControls=require('./barcelona.cjs').format(file,require('./laminado.cjs').format(file,cityControls));
  const withOriginalRates='/'+file===scalp?currentPage.replace(require('./barcelona.cjs').format(file,require('./scalp_profile.cjs').densityPrice()),''):currentPage;
  assert.deepEqual(protectedContent(withOriginalRates).filter(t=>!/data-cta-position="(?:reserva-local-|directo-densidad-(?:barcelona|guia)")/.test(t)),
    protectedContent(expectedControls),'Se mantienen medios y controles en la versión actual '+file);
  assert.equal(format(file,expected),expected,'Idempotencia '+file);
  assert.equal(main(actual),main(expected),'Integración '+file);
  assert.deepEqual(protectedContent(actual),protectedContent(prior),'Medios y controles '+file);
  assert.deepEqual(actual.match(/<title>.*?<\/title>|<meta\b[^>]*>|<link rel="canonical"[^>]*>/g),
                   prior.match(/<title>.*?<\/title>|<meta\b[^>]*>|<link rel="canonical"[^>]*>/g),file);
  const old = links(prior), current = links(actual);
  for(const href of old) assert(current.includes(href),'Enlace protegido '+file+' '+href);
  const extra = current.slice();
  for(const href of old) extra.splice(extra.indexOf(href),1);
  const page = graph(actual).find(g=>['WebPage','CollectionPage'].includes(g['@type']));
  for(const href of extra) {
    additions++;
    assert(href.startsWith('/')||href.startsWith('#'),href);
    const [target,id] = href.split('#');
    assert(id,href);
    const content = target ? read(target.slice(1)) : actual;
    const matches = [...content.matchAll(/\sid="([^"]+)"/g)].filter(m=>m[1]===id);
    assert.equal(matches.length,1,href+' destino único');
    if(page && target) assert(page.relatedLink.includes('https://nohuska.com'+href),file+' '+href);
    if(target===scalp) scalpSources.add(file);
  }
  if(file===skin) {
    for(const id of ['dermapen','dermaplaning']) {
      const node=graph(actual).find(g=>g['@id']==='https://nohuska.com/'+file+'#'+id);
      assert.equal(node.image,'https://nohuska.com/assets/rediseno/img/'+id+'-nohuska.jpg');
      assert(main(actual).includes('src="'+new URL(node.image).pathname+'"'));
      assert(fs.existsSync(path.join(root,new URL(node.image).pathname)));
    }
    for(const id of ['tarifa-dermapen-3','tarifa-dermapen-cuello','tarifa-silk-skin-ritual'])
      assert(current.includes('#'+id),id);
    for(const id of ['bcn-silk-skin-ritual','bcn-dermapen-3']) assert(current.includes(guide+'#'+id));
  }
}
assert.equal(scalpSources.size,7);
assert(scalpSources.has('resultados.html')&&scalpSources.has('valentina.html'));
assert.equal(format('contacto.html','sin cambios'),'sin cambios');
console.log('PASS:',pages.size,'páginas; nuevos enlaces:',additions,'· fuentes de capilar Barcelona:',scalpSources.size);
