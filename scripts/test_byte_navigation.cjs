"use strict";
// Navigation contracts for the approved editorial layout, not the retired mobile-contact template.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..'),read=p=>fs.readFileSync(path.join(root,p),'utf8');
const attr=(tag,name)=>tag.match(new RegExp('\\b'+name+'="([^"]*)"'))?.[1]?.replaceAll('&amp;','&');
const files=['','tratamientos','guias','pecas'].flatMap(d=>fs.readdirSync(path.join(root,d)).filter(n=>n.endsWith('.html')).map(n=>path.posix.join(d,n)));
let contacts=0,migrated=0;
for(const file of files){
 const html=read(file);
 for(const m of html.matchAll(/<a\b[^>]*>/g)){
  const href=attr(m[0],'href');if(!href)continue;
  if(href.startsWith('tel:')){assert.equal(href,'tel:+34624011715',file);contacts++;continue}
  if(href.startsWith('https://wa.me/')){
   const url=new URL(href),message=url.searchParams.get('text');assert.equal(url.pathname,'/34624011715',file);assert(message?.trim(),file);
   assert(!/os he encontrado en Google|CAMPANA-OTRA/i.test(message),file+': no invented source');contacts++;
  }
  if(!/^(https?:|tel:|mailto:|data:)/.test(href)){
   const url=new URL(href,'https://nohuska.com/'+file),target=url.pathname.slice(1)||'index.html';
   assert(fs.existsSync(path.join(root,target)),file+' -> '+href);
   if(url.hash&&target.endsWith('.html'))assert(read(target).includes('id="'+url.hash.slice(1)+'"'),file+' -> '+href);
  }
 }
 if(html.includes('indexed.css')){
  migrated++;
  for(const pattern of ['id="main-nav"','class="menu-toggle"','class="mobile-bar"','class="wa-float"','nohuska-cookie-banner','data-inline-consent="true"','assets/rediseno/js/site.js','assets/nohuska-conversiones.js'])assert(html.includes(pattern),file+': '+pattern);
  assert(html.includes('tel:+34624011715'),file);
  assert(!html.includes('seo-treatment.css')&&!html.includes('class="mobile-contact"'),file+': no old layout mixed in');
  if(html.includes('data-consultation-choice')){
    const enhanced=/\/(lifting-pestanas|nohuska-natural-brow)-granollers\.html$/.test(file);
    const version=enhanced?'20261223-reservas':file==='tratamientos/nohuska-men-granollers.html'?'20261227-laminado':'20261208-diseno-indexadas';
    assert(html.includes('nohuska-recorrido.js?v='+version),file+': current selector version');
  }
 }
}
assert.equal(migrated,48);
assert(read(require('./test_laminado.cjs').file).includes('indexed.css'));
assert(read('barcelona.html').includes('indexed.css'));
assert(read(require('./facial_barcelona.cjs').file).includes('indexed.css'));
console.log('PASS: '+migrated+' new-layout routes, shared menu/consent controls, all local fragments and '+contacts+' WhatsApp/telephone destinations. Selector intent/labels are covered by test_iris_journey.');
