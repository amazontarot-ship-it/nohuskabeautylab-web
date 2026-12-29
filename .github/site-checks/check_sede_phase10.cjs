'use strict';
// Sin red. Ejecuta los scripts de reservas sobre los atributos del HTML publicado.
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const createPage = require('./test_contact_tracking.cjs');
const {tarifa,codigos,codigosAdicionales} = require('./tarifas.cjs');
const codes=new Set([...codigos,...codigosAdicionales]);
const base = 'https://nohuska.com/';
const read = f => fs.readFileSync(path.join(__dirname,'..',f),'utf8');
const files = ['','tratamientos/','guias/','ca/','en/','pecas/'].flatMap(dir =>
  fs.readdirSync(path.join(__dirname,'..',dir)).filter(f => f.endsWith('.html')).map(f => dir+f));
const attrs = tag => Object.fromEntries([...tag.matchAll(/([\w:-]+)="([^"]*)"/g)]
  .map(([,k,v])=>[k,v.replaceAll('&amp;','&')]));
const data = a => Object.fromEntries(Object.entries(a).filter(([k])=>k.startsWith('data-'))
  .map(([k,v])=>[k.slice(5).replace(/-([a-z])/g,(_,s)=>s.toUpperCase()),v]));
const docs = Object.fromEntries(files.map(f=>{
  const h=read(f);
  const tags=[...h.matchAll(/<a\b([^>]*)>([\s\S]*?)<\/a>/g)].map(([,a,t])=>
    ({...attrs(a),text:t.replace(/<[^>]+>/g,' ').replace(/\s+/g,' ').trim()}));
  return [f,{h,tags,body:data(attrs(h.match(/<body\b[^>]*>/)[0]))}];
}));
const cities=['granollers','barcelona'];
const opposite=c=>cities[Number(c==='granollers')];
const count={pages:files.length,htmlWhatsApp:0,phones:0,internalTargets:0,switchTargets:0,jsWhatsApp:0,tariffs:0,options:0};
const errors=new Set();
function check(test,context) { if(!test) errors.add(context); }
function message(link,context) {
  const url=new URL(link.href);
  const text=url.searchParams.get('text')||'';
  check(url.origin==='https://wa.me'&&url.pathname==='/34624011715'&&text.trim()&&
    !/undefined|\[object|�/.test(text)&&(text.match(/WEB-/g)||[]).length<2,context+' WhatsApp inválido');
  return text;
}
function fixture({h,tags}) {
  return function(Element,location) {
    function element(tag,a){
      const el=new Element(tag,a.href?new URL(a.href,location).href:undefined);
      Object.assign(el,{id:a.id,dataset:data(a),textContent:a.text||'',value:a.value});
      el.initialCity=el.dataset.studioCity||el.dataset.freckleLocation||el.dataset.smpLocation;
      if(a['aria-label'])el.setAttribute('aria-label',a['aria-label']);
      if(el.dataset.rateId){
        el.price=new Element('span');
        el.querySelector=s=>s==='.pack-price'?el.price:null;
      }
      return el;
    }
    const anchors=tags.map(a=>element('a',a));
    const wa=anchors.filter(a=>a.href?.startsWith('https://wa.me/'));
    const tel=anchors.filter(a=>a.href?.startsWith('tel:'));
    const map=new Map();
    const choiceTag=h.match(/<select[^>]*data-consultation-choice[^>]*>/);
    if(choiceTag){
      const choice=element('select',attrs(choiceTag[0]));
      choice.options=[...h.matchAll(/<option\b([^>]*)>(.*?)<\/option>/g)]
        .map(([,a,t])=>element('option',{...attrs(a),text:t}));
      choice.selectedIndex=0;
      Object.defineProperty(choice,'value',{get:()=>choice.options[choice.selectedIndex].value});
      map.set('[data-consultation-choice]',choice);
      map.set('#carta .label',new Element('span'));
      map.set('[data-men-switch]',anchors.find(a=>a.dataset.menSwitch!==undefined));
      for(const tag of h.match(/<[^>]*data-consultation-value="[^"]+"[^>]*>/g)||[])element('section',attrs(tag));
    }
    return {anchors,wa,tel,sticky:[],query:s=>map.get(s)||null};
  };
}
function run(file,query) {
  const doc=docs[file];
  const page=createPage({url:base+file+query,bodyData:doc.body,fixture:fixture(doc),
    referrer:'https://chatgpt.com/',consent:'denied'});
  if(doc.h.includes('/nohuska-recorrido.js')){
    vm.runInNewContext(read('assets/nohuska-recorrido.js'),{window:page.window,document:page.document,URL});
  }
  return page;
}
function verify(page,file,city,where) {
  let priced=0;
  for(const a of page.fixture.anchors.filter(a=>a.textContent==='Reservar')){
    check(a.href.startsWith('https://wa.me/34624011715?text='),file+' '+where+' · reserva indirecta');
  }
  for(const a of page.fixture.wa){
    const d=a.dataset;
    const key=d.rateId||d.service;
    const context=[file,where,key].join(' ');
    const text=message(a,context);
    const main=text.split('WEB-')[0].toLowerCase();
    count.jsWhatsApp++;
    const fixed=a.id?.match(/^cita-(barcelona|granollers)$/)?.[1];
    const shared=docs[file].body.sede==='compartida'&&!file.endsWith('/nohuska-men-granollers.html');
    const explicit=shared&&cities.includes(a.initialCity)&&!d.hrefBarcelona&&a.initialCity;
    const selected=fixed||d.cambioSede||explicit||city;
    if(cities.includes(selected)){
      check(!main.includes(opposite(selected)),context+' ciudad cruzada: '+main);
      check(!text.includes('-'+opposite(selected).toUpperCase()+'-'),context+' referencia cruzada: '+text);
      // Solo un servicio con código de catálogo e importe explícito puede contrastarse.
      const quoted=codes.has(key)&&main.includes('€');
      if(d.rateId||d.waBarcelona||quoted){
        const {price,intent}=tarifa(selected,key);
        const digits=price.match(/[\d.]+/)?.[0];
        const branch=d.studioCity||d.smpLocation||d.freckleLocation;
        if(d.rateId||d.waBarcelona){
          check(branch===selected&&main.includes(selected)&&text.includes('-'+selected.toUpperCase()+'-'),context+' falta sede: '+text);
          check(d.contactIntent===intent,context+' intención esperada '+intent+', marcada '+d.contactIntent);
        }
        if(digits) {
          const value=digits.replace('.','[.,]');
          check(new RegExp('(?:€\\s*'+value+'\\b|\\b'+value+'\\s*€)').test(main),context+' falta '+price+': '+text);
        }
        if(file==='smile.html'&&d.rateId)check(a.price.textContent===price,context+' precio visible: '+a.price.textContent);
        if(d.priceBarcelona&&d.waBarcelona)check(a.textContent===price,context+' tarifa visible: '+a.textContent);
        count.tariffs++;
        if(d.rateId)priced++;
      }
    }
  }
  if(file==='smile.html')assert.equal(priced,9);
  if(/\/(?:carta-|tractaments-preus-|treatments-prices-)/.test(file))assert.equal(priced,88);
  assert.equal(page.events().length,0);
}
for(const file of files) {
  const doc=docs[file],city=doc.body.sede;
  const bookings=doc.tags.filter(a=>a.text==='Reservar');
  if(['index','contacto','valentina','resultados','the-soul-of-nohuska','smile','formacion','nohuska-partners'].includes(file.replace(/\.html$/,''))){
    assert.equal(bookings.length,2,file+' · cabecera y barra móvil');
    const intent=file==='formacion.html'?'education':file==='nohuska-partners.html'?'partnership':'appointment';
    for(const a of bookings){
      assert.equal(a['data-contact-intent'],intent,file);
      assert.equal(a.href,bookings[0].href,file);
    }
  }
  for(const a of bookings)check(a.href?.startsWith('https://wa.me/34624011715?text='),file+' · reserva indirecta sin JS');
  for(const a of doc.tags) {
    if(!a.href)continue;
    for(const href of [a.href,a['data-href-granollers'],a['data-href-barcelona']].filter(Boolean)){
      const url=new URL(href,base+file);
      if(url.origin!==new URL(base).origin||!/(\/|\.html)$/.test(url.pathname))continue;
      const target=docs[url.pathname.slice(1).replace(/(^|\/)$/,'$1index.html')];
      check(target&&(!url.hash||target.h.includes('id="'+decodeURIComponent(url.hash.slice(1))+'"')),
        file+' destino incorrecto: '+href);
      count.internalTargets++;
    }
    // opina.html incluye un enlace explícito a un perfil de reseñas, no de reserva.
    if(file!=='opina.html')check(!/booksy\.com|treatwell\./i.test(a.href),file+' reserva externa');
    if(a.href.includes('wa.me/')) {message(a,file);count.htmlWhatsApp++;}
    if(a.href.startsWith('tel:')) {check(a.href==='tel:+34624011715',file+' teléfono incorrecto');count.phones++;}
  }
  if(!doc.h.includes('/nohuska-conversiones.js'))continue;
  const destinations=new URLSearchParams(doc.body.cambioAnclas);
  if(doc.body.cambioDefecto)destinations.set('',doc.body.cambioDefecto);
  for(const [key,href] of destinations) {
    const u=new URL(href,base+file),dest=docs[u.pathname.slice(1)];
    check(u.origin===new URL(base).origin&&dest&&dest.body.sede!==city&&
      (!u.hash||dest.h.includes('id="'+u.hash.slice(1)+'"')),file+' destino incorrecto '+key+' '+href);
    count.switchTargets++;
  }
  const men=file==='tratamientos/nohuska-men-granollers.html';
  const smile=file==='smile.html';
  const dedicated=cities.includes(city);
  const first=dedicated?city:'barcelona';
  if(men||smile)verify(run(file,''),file,'granollers','sin parámetros');
  const page=run(file,'?sede='+(dedicated?opposite(first):first)+'&utm_source=chatgpt');
  const separate=['nohuska-partners.html','formacion.html','opina.html'].includes(file);
  verify(page,file,separate?null:first,'entrada');
  if(dedicated){
    for(const [key,href] of destinations){
      page.hash(key);
      for(const a of page.fixture.anchors.filter(a=>a.dataset.cambioTratamiento!==undefined)){
        check(new URL(a.href,base+file).href===new URL(href,base+file).href,file+' destino dinámico incorrecto: '+key);
      }
    }
  }
  if(!dedicated){
    for(const town of cities){
      page.hash('cita-'+town);
      verify(page,file,separate?null:town,town);
      page.hash('carta');
      assert.equal(page.window.location.searchParams.get('sede'),town,file);
    }
    page.navigate(base+file,'popstate');
    if(smile||men)verify(page,file,'granollers','atrás');
  }
  const choice=page.fixture.query('[data-consultation-choice]');
  if(!choice)continue;
  for(const town of men?cities:[city]){
    if(men)page.hash('cita-'+town);
    for(const [i,opt] of choice.options.entries()){
      if(!opt.value)continue;
      choice.selectedIndex=i;
      choice.listeners.change.forEach(handler=>handler());
      const context=[file,town,opt.id||opt.value].join(' ');
      if(dedicated){
        const key=opt.dataset.browMaintenance!==undefined?'depilacion-cejas':opt.id||opt.value;
        const target=destinations.get(key)||doc.body.cambioDefecto;
        for(const a of page.fixture.anchors.filter(a=>a.dataset.cambioTratamiento!==undefined)){
          check(new URL(a.href,base+file).href===new URL(target,base+file).href,context+' cambio manual incorrecto');
        }
      }
      for(const link of page.fixture.wa.filter(a=>a.dataset.fixedConsultation===undefined)){
        const text=message(link,context);
        check(!text.toLowerCase().includes(opposite(town)),context+' cruce en selector: '+text);
        const expected=town==='barcelona'?opt.dataset.bookingBarcelona:opt.dataset.bookingMessage;
        if(expected&&link.dataset.contactIntent==='appointment'&&link.dataset.keepMessage===undefined){
          check(text.includes(expected),context+' borrador incorrecto: '+text);
        }
      }
      count.options++;
    }
  }
}
console.log(count);
if(errors.size){console.error([...errors].join('\n'));process.exitCode=1;}
