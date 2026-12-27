'use strict';
// Control independiente de la regeneración. Requiere la revisión publicada 5e42f6e.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..'),before='5e42f6e9879b6b9ddff00ea06d17ad8b855ead29';
const read=f=>fs.readFileSync(path.join(root,f),'utf8').replace(/\r/g,'');
const facial=require('./facial_barcelona.cjs').file;
const lam=require('./test_laminado.cjs');
const files=['','tratamientos','guias','pecas'].flatMap(dir=>fs.readdirSync(path.join(root,dir))
 .filter(n=>n.endsWith('.html') && n!=='nohuska-partners.html').map(n=>path.posix.join(dir,n))).filter(f=>f!==facial && f!=='barcelona.html' && f!==lam.file && f!=='tratamientos/carta-barcelona.html');
assert.equal(read('tratamientos/carta-barcelona.html'),require('./carta_barcelona.cjs').render());
assert.equal(read(lam.file),require('./laminado.cjs').render());
assert(fs.existsSync(path.join(root,facial)));
assert.equal(files.length,57);
const batch=require('node:child_process').execFileSync('git',['cat-file','--batch'],
 {cwd:root,input:files.map(f=>before+':'+f+'\n').join(''),maxBuffer:20e6});
const llms=read('llms.txt'),rates=new Map(),additions=new Map();
const protectedTags=/<(?:img|video|source|option|select|button|script src|link|meta)\b[^>]*>|<(nav|h1|title|style)\b[^>]*>[^]*?<\/\1>/g;
const contacts=doc=>doc.match(/<a [^>]*href="(?:tel:|https:\/\/wa.me\/)[^"]*"[^>]*>/g)||[];
const attr=(tag,name)=>tag.match(new RegExp(' '+name+'="([^"]*)"'))?.[1];
// Los seis mensajes originales de Barcelona solo añaden el importe de la cita.
const quoted=new Map([
 ['tratamientos/pestanas-barcelona.html#tinte-pestanas',10],
 ['tratamientos/pestanas-barcelona.html#korean-gaze',85],
 ['tratamientos/micropigmentacion-cejas-barcelona.html#microblading',257],
 ['tratamientos/micropigmentacion-cejas-barcelona.html#nanoblading',277],
 ['tratamientos/pestanas-barcelona.html#pelo-a-pelo',55],
 ['tratamientos/pestanas-barcelona.html#volumen',55]
]);
function withPrice(file,tag){
 const key=file+'#'+attr(tag,'id');
 if(!quoted.has(key))return tag;
 const href=attr(tag,'href'),text=new URL(href).searchParams.get('text');
 const priced=text.replace(' en Barcelona ciudad',' ('+quoted.get(key)+' €) en Barcelona ciudad');
 assert.notEqual(priced,text,key);
 quoted.delete(key);
 // Los paréntesis también se codifican para que el mismo enlace sea válido en llms.txt.
 const encoded=encodeURIComponent(priced).replaceAll('(','%28').replaceAll(')','%29');
 return tag.replace(href,'https://wa.me/34624011715?text='+encoded);
}
let offset=0,original=0;
for(const f of files){
 const end=batch.indexOf(10,offset),size=Number(batch.subarray(offset,end).toString().split(' ')[2]);
 assert(size,f);
 const prior=batch.subarray(end+1,end+1+size).toString().replace(/\r/g,''),now=read(f);
 const old=require('./refuerzo_local.cjs').microbladingRate(f,prior);
 offset=end+size+2;
 let expected=require('./partner_profile.cjs').format(f,old);
 if(f==='formacion.html'){
   const portrait='assets/rediseno/img/valentina-academy-instagram.jpg';
   expected=expected.replaceAll('assets/rediseno/img/valentina-academy-diciembre.webp',portrait)
     .replace('alt="Valentina, formadora de Nohuska Academy, con guantes negros y traje marrón"',
              'width="1086" height="1448" alt="Valentina, formadora de Nohuska Academy, muestra el perfil de Instagram de Nohuska en su móvil"');
   assert(fs.existsSync(path.join(root,portrait)));
   assert.equal(now.split(portrait).length-1,4,'Foto en portada, Open Graph, Twitter y JSON-LD');
   assert.match(read('nohuska-partners.html'),/<img [^>]*srcset="[^"]*assets\/rediseno\/img\/valentina-academy-diciembre\.webp 1086w"/);
 }
 expected=require('./local17.cjs').metadata(f,expected);
 expected=require('./refuerzo_local.cjs').metadata(f,expected);
 expected=require('./lifting_local.cjs').metadata(f,expected);
 const extensions=require('./extensiones_local.cjs');
 expected=extensions.metadata(f,expected)
   .replaceAll('pelo%20a%20pelo%2C%20volumen%20o%20Click%20Lash','pelo%20a%20pelo%20o%20volumen%20%2855%20%E2%82%AC%29')
   .replaceAll('pelo%20a%20pelo%2C%20volumen%20y%20Click%20Lash','pelo%20a%20pelo%20y%20volumen')
   .replaceAll('coreano%2C%20Click%20Lash%20y','coreano%20y')
   .replace(/<option value="click-lash"[^>]*>[^<]+<\/option>/,'')
   .replace('alt="Extensiones de pestañas realizadas en Nohuska"','alt="Resultado de extensiones de pestañas de volumen realizadas en Nohuska"');
 if(f==='tratamientos/micropigmentacion-cejas-granollers.html'){
   expected=expected.replace('<h1>Micropigmentación de cejas en Granollers y Vallès Oriental: compara las técnicas</h1>',
     '<h1>Microblading de cejas en Granollers</h1>');
 }
 const brows=require('./cejas_local.cjs');
 expected=brows.metadata(f,expected);
 expected=require('./signature_freckles.cjs').metadata(f,expected);
 // De este histórico solo se comparan controles y medios, no las ofertas ya retiradas.
 expected=require('./men360.cjs').metadata(f,require('./capilar_local.cjs').metadata(f,
   expected.replace(/<script type="application\/ld\+json"[^>]*>[^]*?<\/script>/g,'')));
 const season=f==='navidad-2026.html'?require('./temporada.cjs'):text=>text;
  const multi=require('./multisede.cjs');
  const project=h=>require('./barcelona.cjs').format(f,h.replace(/<script type="application\/ld\+json"[^>]*>[^]*?<\/script>/g,''));
  assert.deepEqual(now.match(protectedTags),project(season(expected)).match(protectedTags),f);
const withOriginalRates=f==='tratamientos/micropigmentacion-capilar-barcelona.html'?now.replace(require('./barcelona.cjs').format(f,require('./scalp_profile.cjs').densityPrice()),''):now;
 const established=contacts(withOriginalRates).filter(t=>!attr(t,'id')?.startsWith('bcn-')&&!/^(directo-|reserva-local-)/.test(attr(t,'data-cta-position')));
 const controls=f==='tratamientos/nohuska-men-granollers.html'?require('./sedes.cjs').men(season(old)):season(old);
  const updated=require('./laminado.cjs').format(f,controls)
    .replace(/<a [^>]+>/g,tag=>withPrice(f,tag));
  const historical=contacts(project(updated));
 if (extensions.pages.has(f)) {
   const priorBatch=require('./catalogue_history.cjs').before(f,'extensiones_local');
   const currentRates=require('./recuperacion.cjs').metadata(f,season(priorBatch));
   assert.deepEqual(contacts(project(currentRates)).filter(t=>!attr(t,'id')?.startsWith('bcn-')&&!/^(directo-|reserva-local-)/.test(attr(t,'data-cta-position'))),historical,f);
   const assembled=require('./capilar_local.cjs').format(f,brows.format(f,extensions.format(f,priorBatch)));
   assert.equal(now,require('./men360.cjs').format(f,assembled),f+': extensiones, cejas y enlaces por ciudad');
 } else assert.deepEqual(established,historical,f);
 for(const tag of contacts(old)){
   if(f!=='opina.html'&&attr(tag,'href').startsWith('https:'))original++;
   if(attr(tag,'data-rate-id'))rates.set(attr(tag,'data-rate-id'),tag);
 }
 const ld=[...now.matchAll(/<script type="application\/ld\+json"[^>]*>([^]*?)<\/script>/g)]
  .map(m=>JSON.parse(m[1])).flatMap(x=>x['@graph']||[x]);
 if(f==='tratamientos/pestanas-barcelona.html'){
   for(const [id,price] of [['lifting-sin-tinte',49],['lifting-con-tinte',59],['tinte-pestanas',15],['korean-gaze',95]]){
     const [tag]=contacts(now).filter(t=>attr(t,'id')===id);
     const url=attr(tag,'href'), message=new URL(url).searchParams.get('text');
     assert(message.includes('('+price+' €) en Barcelona ciudad.'),id);
     assert.equal(ld.find(n=>n['@id']?.endsWith('#'+id)).potentialAction.target,url);
   }
 }
 for(const tag of contacts(now).filter(t=>attr(t,'id')?.startsWith('bcn-'))){
   const code=attr(tag,'data-service'),id='bcn-'+code,target=attr(tag,'href');
   assert.equal(attr(tag,'id'),id);
   assert.equal(attr(tag,'data-studio-city'),'barcelona');
   assert(!additions.has(code));
   const url='https://nohuska.com/'+f+'#'+id;
   const actions=ld.flatMap(n=>[].concat(n.potentialAction||[])).filter(x=>x.url===url);
   assert.equal(actions.length,1,url);
   assert.equal(actions[0].target,target);
   assert(llms.includes(']('+url+') · [WhatsApp Barcelona]('+target+')'),url);
   additions.set(code,tag);
 }
}
assert.equal(original,654);
assert.equal(quoted.size,0,'Falta un mensaje de reserva con importe');
assert.equal(rates.size,88); // Histórico del 15 de diciembre.
assert(rates.delete('click-lash'));
assert.equal(rates.size,87);
assert.equal(additions.size,18);
// Los enlaces de la guía y las fichas deben corresponder a la carta de Barcelona.
const contactsBarcelona=[...llms.matchAll(/\[WhatsApp Barcelona\]\((https:\/\/wa\.me\/34624011715\?text=[^)]+)\)/g)]
  .map(([,href])=>new URL(href).searchParams.get('text'));
const assessments=new Set(['blush','contouring','ojeras','dermapen-3','dermapen-facial','correccion']);
for(const [code,tag] of additions){
 const message=new URL(attr(tag,'href')).searchParams.get('text');
 if(lam.codes.includes(code))assert.equal(message,lam.message('barcelona',code));
 else assert.match(message,/Barcelona ciudad/);
 assert.doesNotMatch(message,/Granollers/);
 assert(message.endsWith('WEB-'+code.toUpperCase()+'-BARCELONA-DIRECTO-O-DESCONOCIDO'),code);
 assert(contactsBarcelona.includes(message),code+': mensaje distinto de la carta de Barcelona');
 assert.equal(attr(tag,'data-contact-intent'),assessments.has(code)?'valuation':'appointment',code);
}
console.log('PASS: 654 contactos históricos (6 con importe añadido), 87 tarifas activas, 18 enlaces BCN · HTML, acción, ficha e intención.');
