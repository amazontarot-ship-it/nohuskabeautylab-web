'use strict';
// Auditoría estática completa: no usa red, cookies ni credenciales.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {execFileSync}=require('node:child_process');
const root=path.resolve(__dirname,'..'),origin='https://nohuska.com/';
const read=f=>fs.readFileSync(path.join(root,f),'utf8').replace(/\r/g,'');
const multi=require('./multisede.cjs'),rates=require('./tarifas.cjs'),gen=require('./barcelona.cjs');
const files=['','guias','pecas','tratamientos'].flatMap(dir=>fs.readdirSync(path.join(root,dir))
 .filter(n=>n.endsWith('.html')).map(n=>path.posix.join(dir,n)));
const translations=require('./brow_routes.cjs').entries.map(e=>e.file);
const pages=new Map([...files,...translations].map(f=>[f,read(f)]));
const old=f=>execFileSync('git',['show','ca12169726e7930c79ef846210d91e2c981362ef:'+f],{cwd:root,encoding:'utf8'}).replace(/\r/g,'');
const visual=/<(?:img|video|source|link|style|h1|button|form)\b[^>]*>|<(style|h1)>[^]*?<\/\1>/g;
const twoDays=/(?:dos|2|dues|two)\s+(?:d[ií]as|dies|jornad[ae]s|days)\s+(?:(?:a |por |per |la |cada |al )+)?(?:se[t m]*mana|semana|week)|twice a week/i;
const attr=(tag,k)=>tag.match(new RegExp('\\s'+k+'="([^"]*)"'))?.[1];
const where=(base,href)=>new URL(href.replaceAll('&amp;','&'),origin+base);
const anchors=new Map([...pages].map(([f,h])=>[f,new Set([...h.matchAll(/\sid="([^"]+)"/g)].map(m=>m[1]))]));
let links=0, contacts=0, data=0;
function check(f,href,kind){
 const target=where(f,href);
 if(target.origin+'/'===origin){
   const file=target.pathname.slice(1)||'index.html';
   if(!file.endsWith('.html'))return;
   assert(pages.has(file),f+' → '+file);
   if(target.hash)assert(anchors.get(file).has(decodeURIComponent(target.hash.slice(1))),f+' → '+href);
   const to=multi.ficha(file);
   if(to!=='compartida'&&kind&&kind!=='compartida')assert.equal(to,kind,f+' → '+href);
   if(to==='compartida'&&target.searchParams.has('sede')&&kind&&kind!=='compartida')
     assert.equal(target.searchParams.get('sede'),kind,f+' → '+href);
   links++;
 }else if(target.hostname==='wa.me'){
   assert.equal(target.pathname,'/34624011715',f);
   const msg=target.searchParams.get('text');
   assert(msg?.trim(),f);
   assert(!twoDays.test(msg)&&!/Click Lash/i.test(msg),f);
   const ref=msg.split('Referencia: ').at(1);
   if(ref&&kind&&kind!=='compartida'){
     const match=ref.match(/-(BARCELONA|GRANOLLERS|VALLES-ORIENTAL|SIN-ESPECIFICAR)-DIRECTO-/);
     if(match)assert.equal(match[1].replace('VALLES-ORIENTAL','GRANOLLERS'),kind.toUpperCase(),f+' '+ref);
   }
   contacts++;
 }
}

for(const f of files){
 const h=pages.get(f);
 assert(!twoDays.test(h)&&!/click[ +%-]?lash/i.test(h),f);
 if(f!==multi.carta){
   const initial=old(f);
   const rebuilt=f==='barcelona.html'?gen.render():gen.format(f,initial);
   assert(h===rebuilt,'Generación desde la edición anterior: '+f);
   const fallback='<noscript><link rel="stylesheet" href="/assets/rediseno/css/sedes-sin-js.css"></noscript>';
   if(h.includes('data-menu-toggle'))assert.equal(h.split(fallback).length,2,f);
   const withSizes=require('./fotos_adaptativas.cjs').format(f,initial);
   assert.deepEqual(h.replace(fallback,'').replace(/<link rel="alternate" hreflang="(?:en|ca|es|x-default)" [^>]+>/g,'').match(visual),withSizes.match(visual),'Componentes visuales: '+f);
   for(const [,id] of initial.matchAll(/\sid="([^"]+)"/g))assert(anchors.get(f).has(id),f+' #'+id);
 }
 assert.equal(gen.format(f,h)===h,true,'Idempotencia '+f);
 const city=multi.ficha(f);
 assert(h.includes('data-sede="'+city+'"'),f);
 for(const [,tag] of h.matchAll(/(<a\b[^>]*>)/g)){
   const href=attr(tag,'href');
   if(!href)continue;
   if((f==='resultados.html'||f.endsWith('/guia-tratamientos-nohuska.html'))&&href.includes('nohuska-natural-brow-granollers.html#')){
      assert.equal(attr(tag,'data-cambio-sede'),'granollers');
      assert(!attr(tag,'data-href-barcelona'));
   }
   check(f,href,attr(tag,'data-cambio-sede')||city);
   for(const branch of Object.keys(multi.sede)){
     const alt=attr(tag,'data-href-'+branch);
     if(alt)check(f,alt,branch);
   }
 }
 for(const [,raw] of h.matchAll(/<script type="application\/ld\+json"[^>]*>([^]*?)<\/script>/g)){
   JSON.parse(raw,(key,value)=>{
     if(typeof value==='string'&&value.startsWith('https://wa.me/'))check(f,value);
     return value;
   });
   data++;
 }
}
for(const f of ['llms.txt','sitemap.xml','assets/nohuska-conversiones.js','assets/nohuska-recorrido.js','assets/rediseno/js/site.js','assets/rediseno/js/legacy-links.js','scripts/laminado.cjs','scripts/barcelona.cjs'])assert(!twoDays.test(read(f)),f);
for(const [f,fn] of [['llms.txt',gen.llms],['sitemap.xml',gen.sitemap]]){
 assert(fn(old(f))===read(f)&&fn(read(f))===read(f),f);
}
const all=multi.groups.flatMap(g=>g.codes);
assert.deepEqual([...all].sort(),[...rates.codigos,...rates.codigosAdicionales].sort());
const schema=JSON.parse(pages.get(multi.carta).match(/<script type="application\/ld\+json">([^]*?)<\/script>/)[1])['@graph'];
for(const code of all)for(const city of Object.keys(multi.sede)){
 const t=rates.tarifa(city,code),href=multi.destino(city,code),file=new URL(href).pathname.slice(1);
 check('index.html',href,city);
 const html=pages.get(file);
 const tags=[...html.matchAll(/<a\b[^>]*>/g)].map(m=>m[0]).filter(tag=>attr(tag,'data-rate-id')===code);
 if(code==='retirada-extensiones'&&city==='granollers'){
    assert(html.includes('id="retirada"')&&html.includes('15 €')&&html.includes('WEB-RETIRADA-EXTENSIONES-GRANOLLERS-'));
 }else{
    assert(tags.some(tag=>decodeURIComponent(attr(tag,'data-href-'+city)||attr(tag,'href'))===decodeURIComponent(t.url)),city+' '+code);
 }
 if(city==='barcelona'){
    const service=schema.find(n=>n['@id']===origin+multi.carta+'#servicio-'+code);
    assert.equal(service.offers.seller['@id'],multi.sede[city].id);assert.equal(service.provider['@id'],multi.sede[city].id);
    const o=service.offers;
    assert.equal(o.url,href);
    if(t.price==='Tras valoración')assert(!o.price&&!o.priceSpecification);
    else assert.equal(Number(t.price.startsWith('Desde')?o.priceSpecification.minPrice:o.price),Number(t.price.replace(/\D/g,'')),code);
 }
}
console.log('PASS', {pages:pages.size,links,contacts,data,branchRates:2*all.length});
