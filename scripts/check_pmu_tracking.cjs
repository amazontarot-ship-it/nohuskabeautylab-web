'use strict';
// Ensayo sin navegador, red, escritura de HTML ni envíos a Google o WhatsApp.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const {route} = require('./pmu_languages.cjs');
const {tarifa} = require('./tarifas.cjs');
const root = path.resolve(process.argv[2] || path.join(__dirname, '..'));
const read = file => fs.readFileSync(path.join(root, file), 'utf8');
const tracking = read('assets/nohuska-conversiones.js');
const journey = read('assets/nohuska-recorrido.js');
const general='micropigmentacion-cejas', advice='valoracion-cejas';
const codes = {
  [general]:'micropigmentacion_cejas', [advice]:'valoracion_cejas',
  microblading:'microblading', nanoblading:'nanoblading', 'powder-brows':'powder_brows',
  'tecnica-mixta':'tecnica_mixta', correccion:'correccion_cejas',
  'repaso-nohuska':'repaso_cejas', 'retoque-anual-cejas':'retoque_anual_cejas'
};
const methods=['microblading','nanoblading','powder-brows','tecnica-mixta'];
const typeOf = (service,intent) => service===general && intent==='valuation' ? codes[advice] : codes[service];
const direct='directo-o-desconocido';
const message = href => new URL(href).searchParams.get('text');
const counters = {pages:0,links:0,choices:0,hashes:0};
function checkAmount(text,city,lang,service,required) {
  const sums = Array.from(text.matchAll(/€\s*(\d+)|(\d+)\s*€/g),m=>Number(m[1]||m[2]));
  if(service===advice||service===general){
    assert.equal(sums.length,0,'La consulta general no es una tarifa '+text);
    return;
  }
  const amount=Number(tarifa(city,service).price.match(/\d+/)[0]);
  if(required || sums.length){
    assert.deepEqual(sums,[amount],service+' · importe de la carta local: '+text);
    if(service==='correccion')assert.match(text,lang==='en'?/from\s*€/i:lang==='ca'?/des de \d/i:/desde \d/i);
  }
}
function element(tag='') {
  const dataset = {}, listeners = {};
  for (const [, key, value] of tag.matchAll(/data-([\w-]+)="([^"]*)"/g)) {
    dataset[key.replace(/-(.)/g, (_, c) => c.toUpperCase())] = value.replaceAll('&amp;','&');
  }
  const href = tag.match(/href="([^"]+)"/)?.[1];
  return {
    id:tag.match(/ id="([^"]+)"/)?.[1], value:tag.match(/ value="([^"]*)"/)?.[1],
    textContent:tag.split('>')[1]?.split('<')[0] || '',
    dataset, href, original: href, rawService: dataset.service, rawIntent: dataset.contactIntent,
    addEventListener(name, fn) { (listeners[name] ||= []).push(fn); },
    fire(name='click') { for (const listener of listeners[name] || []) listener(); },
    querySelector() { return null; }
  };
}

function check(city, lang, referrer, source) {
  const file = route(city,lang), other=city==='barcelona'?'granollers':'barcelona';
  const selector = lang==='es' && city==='granollers';
  const html = read(file);
  assert(html.includes('lang="'+lang+'"')&&html.includes('data-inline-consent="true"'));
  assert(html.includes('/assets/nohuska-conversiones.js'));
  assert(!/<script[^>]+src="https:\/\/(?:www\.)?(?:googletagmanager|google-analytics)\./i.test(html));
  const links=Array.from(html.matchAll(/<a\b[^>]*href="(?:tel:|https:\/\/wa\.me\/)[^>]*>/g),m=>{
    const node=element(m[0]);
    const preceding=html.slice(0,m.index);
    node.sticky=preceding.lastIndexOf('<main')<0 || preceding.includes('</main>');
    return node;
  });
  const wa=links.filter(a=>a.href.startsWith('https:')),tel=links.filter(a=>a.href.startsWith('tel:'));
  assert(wa.length && tel.length);
  for(const a of tel) assert.equal(a.href,'tel:+34624011715');
  const switches=Array.from(html.matchAll(/<a\b[^>]*data-cambio-tratamiento[^>]*>/g),m=>element(m[0]));
  const targets=Array.from(html.matchAll(/<[^>]+data-consultation-value="[^"]+"[^>]*>/g),m=>element(m[0]));
  const actions={};
  const hash=id=>{window.location.hash=id;for(const listener of actions.hashchange||[])listener();};
  const choices = html.match(/<button [^>]*data-cookie-choice="[^"]+"[^>]*>/g).map(element);
  const banner = element(html.match(/<div [^>]*data-inline-consent="true"[^>]*>/)[0]);
  banner.querySelectorAll = () => choices;
  const settings = element(), heading = element(html.match(/<h1\b[^>]*>/)[0]);
  const prices = html.match(/<(?:p|h3|td|strong|a)\b[^>]*>[^<]*€[^<]*/g)?.map(element) || [];
  assert(prices.length>0, 'Precio visible en '+file);
  const scripts = [];
  let choice, observer;
  if(selector)assert(html.includes("/assets/nohuska-recorrido.js"));
  if (selector) {
    choice = element(html.match(/<select [^>]*id="consultation-choice"[^>]*>/)[0]);
    choice.options = html.match(/<option [^>]*>[^<]*<\/option>/g).map(element);
    choice.selectedIndex = 0;
    Object.defineProperty(choice,'value',{get(){return this.options[this.selectedIndex].value;}});
  }
  const document = {
    referrer, body: element(html.match(/<body [^>]*>/)[0]), cookie: '',
    head: {appendChild(node) { scripts.push(node); }}, createElement: element,
    getElementById: id => id==='nohuska-cookie-banner' ? banner : id==='consultation-choice' ? choice : [...links,...targets].find(x=>x.id===id)||null,
    querySelector: s => s==='[data-consultation-choice]' ? choice : s==='main h1' ? heading : null,
    querySelectorAll(s) {
      if (s==='a[data-cambio-tratamiento]') return switches;
      if (s==='.header-cta a, .mobile-bar a, a.wa-float') return links.filter(a=>a.sticky);
      if (s==='[data-cookie-open]') return [settings];
      if (s.startsWith('main h3,') || s.startsWith('main .amount,')) return prices;
      if (s.includes('wa.me')) return wa;
      if (s.includes('tel:')) return tel;
      return [];
    }
  };
  const storage = () => ({values:new Map(), getItem(k){return this.values.get(k);},
    setItem(k,v){this.values.set(k,v);},removeItem(k){this.values.delete(k);}});
  const window = {
    location:new URL('https://nohuska.com'+file+'?sede='+other+'&extra=no-enviar'),
    localStorage:storage(), sessionStorage:storage(), addEventListener(name,fn){(actions[name] ||= []).push(fn);},
    IntersectionObserver: class {
      constructor(fn){observer=this;this.notify=fn;this.targets=[];}
      observe(node){this.targets.push(node);}
      unobserve(){}
      disconnect(){}
    }
  };
  const context = vm.createContext({window,document,URL,URLSearchParams});
  vm.runInContext(tracking,context);
  vm.runInContext(tracking,context); // La carga duplicada no debe duplicar los eventos.
  if (selector) vm.runInContext(journey,context);
  const choose = state => choices.find(b=>b.dataset.cookieChoice===state).fire();
  const events = () => Array.from(window.dataLayer||[]).filter(entry=>entry[0]==='event');
  function reference(code,origin) {
    return 'WEB-'+[code,city,...(lang==='es'?[]:[lang]),origin].join('-').toUpperCase();
  }
  function checkText(href,code,origin) {
    const url=new URL(href);
    assert.equal(url.origin+url.pathname,'https://wa.me/34624011715');
    assert.deepEqual([...url.searchParams.keys()],['text']);
    const parts=message(href).split('\n\nReferencia: ');
    assert.equal(parts.length,2,'Referencia única para '+code+' · '+message(href));
    assert.equal(parts[1],reference(code,origin));
    assert(parts[0].toLowerCase().includes(city),parts[0]);
    assert(!parts[0].toLowerCase().includes(other),parts[0]);
    assert(!parts[0].includes('WEB-'));
    return parts[0];
  }
  assert(switches.length && switches.every(a=>a.href===route(other,lang)));
  const services=new Set();
  for(const a of wa){
    const code=a.rawService,intent=a.rawIntent;
    assert(code && ['valuation','quote','appointment'].includes(intent),a.original);
    assert.equal(a.dataset.service,code);
    assert.equal(a.dataset.contactIntent,intent);
    assert.equal(a.dataset.source,source);
    services.add(code);
    const original=checkText(a.original,code,direct);
    assert.equal(checkText(a.href,code,source),original,'No se reescribe el cuerpo del mensaje');
    if(lang!=='es')assert.equal(a.dataset.browType,codes[code]);
    if(methods.includes(code))assert.match(original,({
      microblading:/microblading/i,nanoblading:/nanoblading/i,'powder-brows':/powder brows/i,
      'tecnica-mixta':/t[éeè]cnica mixta|combination brows/i
    })[code]);
    if(code==='correccion')assert.notEqual(intent,'appointment','Una corrección necesita valoración');
    checkAmount(original,city,lang,code,intent==='appointment'||code==='correccion');
  }
  for(const code of [general,...methods,'repaso-nohuska','correccion'])assert(services.has(code),file+' · falta '+code);
  if(lang!=='es')assert.deepEqual(services,new Set(Object.keys(codes)));
  if(selector){
    for(const code of methods){
      hash(code);
      const option=choice.options[choice.selectedIndex];
      assert.equal(option.dataset.referenceService,code,'Ancla de Granollers #'+code);
      for(const a of wa.filter(a=>a.dataset.fixedConsultation===undefined))checkText(a.href,code,source);
      for(const a of switches)assert(a.href.startsWith(route(other,lang)+'#')&&a.href.endsWith(code),a.href);
      counters.hashes++;
    }
    hash('');
    choice.selectedIndex=0;
    choice.fire('change');
  }
  const tryClicks=()=>{
    links.forEach(a=>a.fire());
    if(selector)for(const i of [1,0]){choice.selectedIndex=i;choice.fire('change');}
  };
  function silent(){
    tryClicks();
    assert.equal(scripts.length,0);
    assert.equal(window.sessionStorage.values.size,0);
    assert.equal(events().length,0);
    assert(!observer&&!window.gtag);
  }
  assert.equal(banner.hidden,false);
  silent();choose('denied');silent();
  settings.fire();choose('granted');
  assert.equal(scripts.length,1);
  assert.match(scripts[0].src,/^https:\/\/www\.googletagmanager\.com\/gtag\/js\?id=G-/);
  assert.equal(window.sessionStorage.getItem('nohuska_source'),source);
  const config=window.dataLayer.find(e=>e[0]==='config');
  assert.equal(config[2].page_location,'https://nohuska.com'+file);
  assert.equal(config[2].page_referrer,referrer?new URL(referrer).origin:'');
  assert(observer.targets.includes(heading)&&observer.targets.length>=2);
  const notify=ratio=>observer.notify(observer.targets.map(target=>({target,isIntersecting:true,intersectionRatio:ratio})),observer);
  notify(.1);assert.equal(events().length,0);
  notify(1);notify(1);
  assert.deepEqual(events().map(e=>e[1]),['view_treatment','view_prices']);
  for(const e of events())assert([general,general+'-'+city].includes(e[2].service),e[2].service);

  function click(a,selection) {
    const before=events().length;
    a.fire();
    const clicked=events().slice(before),call=a.href.startsWith('tel:');
    const want=call?['click_call']:['click_whatsapp'];
    if(!call&&a.dataset.contactIntent==='appointment')want.push('booking_start');
    assert.deepEqual(clicked.map(e=>e[1]),want);
    for(const [,,data] of clicked){
      assert.equal(data.method,call?'call':'whatsapp');
      assert.equal(data.contact_intent,a.dataset.contactIntent);
      const service=selection&&call?choice.value:a.dataset.service;
      assert.equal(data.service,service);
      const type=selection||typeOf(service,a.dataset.contactIntent);
      if(type&&(!call||selection))assert.equal(data.brow_type,type,a.dataset.ctaPosition+' · '+service+' · '+type);
      assert.equal(data.modality,selection);
    }
    counters.links++;
  }
  links.forEach(a=>click(a));
  if(selector) {
    const dynamic=wa.filter(a=>a.dataset.fixedConsultation===undefined);
    const fixed=wa.filter(a=>a.dataset.fixedConsultation!==undefined);
    assert(dynamic.some(a=>a.rawIntent==='valuation')&&dynamic.some(a=>a.rawIntent==='appointment')&&fixed.length);
    const snapshot=arr=>arr.map(a=>[a.href,a.dataset.service,a.dataset.contactIntent]);
    const frozen=snapshot(fixed),defaults=snapshot(dynamic);
    const options=choice.options.slice(1);
    assert.deepEqual(new Set(options.map(o=>o.dataset.referenceService)),new Set(Object.keys(codes).filter(c=>c!==advice)));
    for(const [index,opt] of options.entries()){
      choice.selectedIndex=index+1;
      const before=events().length;
      choice.fire('change');
      const code=opt.dataset.referenceService,type=codes[code];
      const picked=events().slice(before);
      assert.deepEqual(picked.map(e=>e[1]),['select_service']);
      assert.equal(picked[0][2].modality,type);assert.equal(picked[0][2].brow_type,type);
      assert.equal(picked[0][2].service,opt.value);
      for(const a of dynamic){
        const intent=a.rawIntent==='appointment'&&[general,'correccion'].includes(code)?'quote':a.rawIntent;
        assert.equal(a.dataset.contactIntent,intent);
        assert.equal(a.dataset.service,opt.value);
        const body=checkText(a.href,code,source);
        assert.equal(body,a.rawIntent==='appointment'?opt.dataset.bookingMessage:opt.dataset.valuationMessage);
        if(code!==general)checkAmount(body,city,lang,code,intent==='appointment');
        else if(body.includes('€'))assert(body.includes(tarifa(city,'microblading').price));
        click(a,type);
      }
      assert.deepEqual(snapshot(fixed),frozen);
      fixed.forEach(a=>click(a));
      for(const a of tel)click(a,a.dataset.fixedConsultation===undefined?type:undefined);
      choice.selectedIndex=0;
      choice.fire('change');
      assert.deepEqual(snapshot(dynamic),defaults);
      counters.choices++;
    }
  }
  if(city==='barcelona'&&lang==='es'){
    const sticky=wa.filter(a=>a.sticky&&a.rawIntent==='appointment');
    const saved=links.map(a=>a.href);
    assert(sticky.length);
    for(const code of ['microblading','nanoblading']){
      hash(code);
      const target=wa.find(a=>a.id===code);
      assert(target);
      for(const a of sticky){
        assert.equal(a.href,target.href);assert.equal(a.dataset.service,code);click(a);
      }
      for(const [i,a] of links.entries())if(!sticky.includes(a))assert.equal(a.href,saved[i]);
      hash('');
      assert.deepEqual(links.map(a=>a.href),saved);
      counters.hashes++;
    }
  }
  for(const [,name,data] of events()){
    assert(['view_treatment','view_prices','click_whatsapp','click_call','booking_start','select_service'].includes(name));
    assert.equal(data.location,city);
    assert.equal(data.source,source);
    assert.equal(data.page_language,lang,name+' · idioma');
    assert.equal(data.page_path,file);
    assert(!/wa\.me|34624011715|Referencia:|no-enviar|€|Hola|Hello/i.test(JSON.stringify(data)));
  }
  const count=events().length;
  settings.fire();choose('denied');tryClicks();
  assert.equal(events().length,count);
  assert.equal(window.sessionStorage.values.size,0);
  assert.equal(window['ga-disable-'+config[1]],true);
  counters.pages++;
}
const sources=[
  ['',direct],['https://chatgpt.com/', 'chatgpt'],['https://gemini.google.com/', 'gemini'],
  ['https://www.google.es/search?q=consulta','google-organico'],['https://www.google.es/maps/','google-maps']
];
for(const city of ['barcelona','granollers'])for(const lang of ['ca','en','es']){
  for(const [origin,source] of sources){
    try {check(city,lang,origin,source);}
    catch(error){console.error(city,lang,source);throw error;}
  }
}
console.log('PASS: PMU 6 fichas × 5 fuentes; consentimiento, GA4 local, WhatsApp, enlaces profundos y selector.',counters);
