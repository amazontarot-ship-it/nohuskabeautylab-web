'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict');
const {execFileSync}=require('node:child_process');
const {files,catalogues,routes}=require('./diamond.cjs');
const reference=require('./check_phase11_reference.cjs');
const git=(...args)=>execFileSync('git',args,{encoding:'utf8',maxBuffer:5000000}).replace(/\r/g,'');
const read=f=>fs.readFileSync(f,'utf8').replace(/\r/g,'');
const before='bb0f39199c52856eaadce706787670c3fc9283a7';
const strip=h=>h.replace(/<[^>]+>/g,'').replace(/&amp;/g,'&').replace(/&nbsp;/g,' ').replace(/\s/g,'');
const graph=h=>[...h.matchAll(/<script [^>]*type="application\/ld\+json"[^>]*>([^]*?)<\/script>/g)].flatMap(m=>JSON.parse(m[1])['@graph']||[JSON.parse(m[1])]);
const protectedParts=h=>h.match(/<h1\b[^]*?<\/h1>|<header\b[^]*?<\/header>|<footer\b[^]*?<\/footer>|<(?:picture|img|video|source|track|link|script [^>]*src=)\b[^>]*>|<style\b[^]*?<\/style>/g);
const contacts=h=>h.match(/<a\b[^>]*\shref="(?:https:\/\/wa\.me\/|tel:)[^>]*>/g);
const site='https://nohuska.com/',wa='https://wa.me/34624011715?text=';
const sitemap=read('sitemap.xml');
let faq=0,changed=0,links=0,bookings=0,cta=0;
assert.equal(new Set(files).size,34);
for(const f of files){
 const h=read(f),prior=reference(f,git('show',before+':'+f));
 assert(sitemap.includes('<loc>'+site+f+'</loc>'),f);
 assert(!/noindex/i.test(h),f);
 const expected=/^(ca|en)\//.test(f)?require('./brow_menu.cjs').edit(f,prior):prior;
 const reviewed=require('./nano_granollers.cjs').approvedReference(f,expected);
 assert.deepEqual(protectedParts(h),protectedParts(reviewed),f+' · identidad');
 const originalLinks=contacts(require('./nano_granollers.cjs').approvedReference(f,prior));
 const repeated={
  'tratamientos/nohuska-natural-brow-granollers.html':['laminado','natural'],
  'tratamientos/lifting-pestanas-granollers.html':['lifting']
 }[f] || [];
 const currentLinks=contacts(h);
 for(const slot of repeated){
  const i=currentLinks.findIndex(a=>a.includes('data-cta-position="faq-gr-'+slot+'"'));
  assert(i>=0,slot);
  const [copy]=currentLinks.splice(i,1);
  const href=copy.match(/ href="[^"]+"/)[0];
  assert(originalLinks.some(a=>a.includes(href)),slot+' · el enlace debe existir en la versión anterior');
 }
 assert.deepEqual(currentLinks,originalLinks,f+' · contacto');
 cta+=contacts(h).length;
 assert(Buffer.byteLength(h)<150000,f);
 const faqFor=s=>graph(s).filter(n=>n['@type']==='FAQPage').flatMap(n=>n.mainEntity);
 const original=faqFor(prior),current=faqFor(h);
 assert.equal(current.length,original.length,f);
 const rows=[...h.matchAll(/<details\b[^>]*>\s*<summary[^>]*>([^]*?)<\/summary>([^]*?)<\/details>/g)];
 for(const [i,q] of current.entries()){
  assert(rows.some(m=>strip(m[1])===strip(q.name)&&strip(m[2])===strip(q.acceptedAnswer.text)),f+' · '+q.name);
  faq++;
  if(q.acceptedAnswer.text!==original[i].acceptedAnswer.text)changed++;
 }
 if(!catalogues.includes(f))continue;
 const expectedCard=graph(require('./omega.cjs').edit(f,prior));
 const currentCard=graph(h);
 if(f.endsWith('-barcelona.html')){
  const page=currentCard.find(n=>n['@type']==='WebPage');
  const action=page.potentialAction;
  assert.equal(action['@type'],'CommunicateAction');
  assert.equal(action.recipient['@id'],site+'#barcelona');
  assert(action.name.includes('WhatsApp')&&action.target.startsWith(wa));
  assert(contacts(h).some(a=>a.includes('href="'+action.target+'"')&&a.includes('data-contact-intent="appointment"')));
  const previous=expectedCard.find(n=>n['@type']==='WebPage');
  previous.dateModified='2026-12-29';
  delete page.potentialAction;
 }
 assert.deepEqual(currentCard,expectedCard,f+' · carta y precios');
 assert.equal(strip(h.split('<body').pop()),strip(prior.split('<body').pop()),f+' · texto de carta');
 for(const [id,url] of Object.entries(routes(f))){
  const [to,hash]=url.slice(1).split('#');
  assert.equal(f.split('/')[0],to.split('/')[0]);
  assert(to.endsWith(f.endsWith('-barcelona.html')?'-barcelona.html':'-granollers.html'));
  const row=h.split('<li id="tarifa-'+id+'">')[1].split('</li>')[0];
  assert(row.includes('href="'+url+'"')&&row.includes('href="'+wa));
  assert(read(to).includes(' id="'+hash+'"'),url);
  links++;
 }
}

assert.equal(links,52);
const directory=read('llms.txt').split('## Colaboración profesional')[0];
for(const city of ['Granollers','Barcelona']){
 const f='tratamientos/carta-'+city.toLowerCase()+'.html';
 const h=read(f),prices=city==='Granollers'?[277,257,45,55,45,55,190,750,50]:[319,279,55,69,49,59,219,790,85];
 const list=directory.split('### '+city)[1].split('###')[0];
 const entries=[...list.matchAll(/^- \[([^\]]+)\]\(([^)]+)\) · ([^·]+) · \[([^\]]+)\]\(([^)]+)\)\./gm)];
 assert.equal(entries.length,9,city);
 for(const [i,[,name,link,price,action,href]] of entries.entries()){
  const key=Object.keys(routes(f)).find(k=>'https://nohuska.com'+routes(f)[k]===link);
  assert(key,link);
  const row=h.split('<li id="tarifa-'+key+'">')[1].split('</li>')[0];
  const msg=new URL(href).searchParams.get('text');
  assert.equal(price,([6,7].includes(i)?'Desde ':'')+prices[i]+' €');
  assert(href.startsWith(wa)&&action.includes('WhatsApp en '+city));
  assert(msg.includes('('+price+')')&&msg.includes(city)&&msg.includes('WEB-'+key.toUpperCase()+'-'+city.toUpperCase()+'-ES-'));
  assert(row.includes('>'+name+'</a>')&&row.includes('>'+price+'</a>'));
  assert.equal(msg,new URL(row.match(/href="(https:\/\/wa.me\/[^"]+)"/)[1]).searchParams.get('text'));
  bookings++;
 }
}
for(const f of git('ls-files','*.html').trim().split('\n').concat('llms.txt')){
 const h=read(f);
 assert(!/https?:\/\/(?:[^/"\s]+\.)?booksy\.com/i.test(h),f+' · enlace a plataforma externa');
 for(const m of h.matchAll(/https?:\/\/wa\.me\/(\d+)/g))assert.equal(m[1],'34624011715',f);
}
console.log('PASS Diamante:',{pages:files.length,faq,changed,links,bookings,cta});
