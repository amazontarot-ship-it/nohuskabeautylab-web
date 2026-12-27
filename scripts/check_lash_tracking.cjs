'use strict';
// Ensayo sin navegador, red, escritura de HTML ni envíos a Google o WhatsApp.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const {render, route} = require('./lash_languages.cjs');
const {transform} = require('./lash_tracking.cjs');
const review = process.argv[2] ? path.resolve(process.argv[2]) : null;
const root = review || path.join(__dirname, '..');
const read = file => fs.readFileSync(path.join(root, file), 'utf8');
const sourceJs = read('assets/nohuska-conversiones.js');
const tracking = review ? sourceJs : transform(sourceJs);
const journey = read('assets/nohuska-recorrido.js');
assert.equal(transform(tracking),tracking);
const extensionCodes = {
  'primera-puesta':'extensiones_primera_puesta',
  'extensiones-natural':'extensiones_natural',
  'extensiones-volumen':'extensiones_volumen',
  relleno:'relleno_extensiones',
  'retirada-extensiones':'retirada_extensiones',
  'extensiones-pestanas':'valoracion_extensiones'
};
const message = href => new URL(href).searchParams.get('text');
const counters = {pages:0,links:0,changes:0};

function element(tag='') {
  const dataset = {}, listeners = {};
  for (const [, key, value] of tag.matchAll(/data-([\w-]+)="([^"]*)"/g)) {
    dataset[key.replace(/-(.)/g, (_, c) => c.toUpperCase())] = value.replaceAll('&amp;','&');
  }
  const href = tag.match(/href="([^"]+)"/)?.[1];
  return {
    id:tag.match(/ id="([^"]+)"/)?.[1], value:tag.match(/ value="([^"]*)"/)?.[1],
    textContent:tag.split('>')[1]?.split('<')[0] || '',
    dataset, href, original: href,
    addEventListener(name, fn) { (listeners[name] ||= []).push(fn); },
    fire(name='click') { for (const listener of listeners[name] || []) listener(); },
    querySelector() { return null; }
  };
}

function check(city, lang, referrer, source) {
  const file = route(city,lang);
  const selector = lang==='es' && city==='granollers';
  const html = review || selector ? read(file) : render(city,lang);
  assert(html.includes('lang="'+lang+'"') && html.includes('data-inline-consent="true"'));
  const links = html.match(/<a [^>]*href="(?:tel:|https:\/\/wa\.me\/)[^>]*>/g).map(element);
  const wa = links.filter(a => a.href.startsWith('https:'));
  const tel = links.filter(a => a.href.startsWith('tel:'));
  assert(wa.length && tel.length);
  const choices = html.match(/<button [^>]*data-cookie-choice="[^"]+"[^>]*>/g).map(element);
  const banner = element(html.match(/<div [^>]*data-inline-consent="true"[^>]*>/)[0]);
  banner.querySelectorAll = () => choices;
  const settings = element(), heading = element();
  const prices = html.match(/<(?:p|h3)\b[^>]*>[^<]*€[^<]*/g)?.map(element) || [];
  assert(prices.length>0, 'Precio visible en '+file);
  const scripts = [];
  let choice, observer;
  if (selector) {
    choice = element(html.match(/<select [^>]*id="consultation-choice"[^>]*>/)[0]);
    choice.options = html.match(/<option [^>]*>[^<]*<\/option>/g).map(element);
    choice.selectedIndex = 0;
    Object.defineProperty(choice,'value',{get(){return this.options[this.selectedIndex].value;}});
  }
  const document = {
    referrer, body: element(html.match(/<body [^>]*>/)[0]), cookie: '',
    head: {appendChild(node) { scripts.push(node); }}, createElement: element,
    getElementById: id => id==='nohuska-cookie-banner' ? banner : id==='consultation-choice' ? choice : null,
    querySelector: s => s==='[data-consultation-choice]' ? choice : s==='main h1' ? heading : null,
    querySelectorAll(s) {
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
    location:new URL('https://nohuska.com'+file+'?sede='+(city==='granollers'?'barcelona':'granollers')),
    localStorage:storage(), sessionStorage:storage(), addEventListener(){},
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
  for(const a of wa){
    const text=message(a.original), tag='WEB-'+[a.dataset.service,city,...(lang==='es'?[]:[lang])].join('-').toUpperCase();
    assert(text.endsWith(tag+'-DIRECTO-O-DESCONOCIDO'),a.dataset.ctaPosition+': '+text);
    assert.equal(new URL(a.href).origin+new URL(a.href).pathname,'https://wa.me/34624011715');
    assert.equal(message(a.href),text.replace(/DIRECTO-O-DESCONOCIDO$/,source.toUpperCase()));
    assert.equal(message(a.href).split('Referencia: WEB-').length,2);
    if(a.dataset.contactIntent==='valuation')assert(!text.includes('€'), text);
    if(!selector) {
      assert.equal(a.dataset.extensionType, extensionCodes[a.dataset.service]);
      const amount = city==='barcelona' ? [65,40,20] : [55,35,15];
      const i = a.dataset.service==='relleno'?1:a.dataset.service==='retirada-extensiones'?2:0;
      if(a.dataset.contactIntent==='appointment')assert(text.includes(lang==='en'?'€'+amount[i]:amount[i]+' €'));
      else assert(!text.includes('€'));
    }
  }
  if(!selector)assert.deepEqual(new Set(wa.map(a=>a.dataset.service)),new Set(Object.keys(extensionCodes)));
  assert.equal(banner.hidden,false);
  links.forEach(a=>a.fire());
  choose('denied');links.forEach(a=>a.fire());
  assert.equal(scripts.length,0);
  assert.equal(window.sessionStorage.values.size,0);
  assert.equal(events().length,0);
  assert(!observer);
  settings.fire();choose('granted');
  assert.equal(scripts.length,1);
  assert(observer.targets.includes(heading)&&observer.targets.length>=2);
  observer.notify(observer.targets.map(target=>({target,isIntersecting:true,intersectionRatio:1})),observer);
  assert.deepEqual(events().map(e=>e[1]),['view_treatment','view_prices']);
  for(const a of links) {
    const before=events().length;
    a.fire();
    const clicked=events().slice(before);
    const want=a.href.startsWith('tel:') ? ['click_call']:['click_whatsapp'];
    if(a.dataset.contactIntent==='appointment')want.push('booking_start');
    assert.deepEqual(clicked.map(e=>e[1]),want);
    for(const [,,data] of clicked){
      assert.equal(data.contact_intent,a.dataset.contactIntent);
      assert.equal(data.service,a.dataset.service || 'extensiones-pestanas');
      if(a.dataset.extensionType)assert.equal(data.extension_type,a.dataset.extensionType);
      if(a.dataset.service==='primera-puesta')assert.equal(data.extension_type,'extensiones_primera_puesta');
    }
    counters.links++;
  }
  if(selector) {
    const dynamic = wa.filter(a=>a.dataset.fixedConsultation===undefined && a.dataset.contactIntent==='appointment');
    const valuations = wa.filter(a=>a.dataset.fixedConsultation===undefined && a.dataset.contactIntent==='valuation');
    const fixed = wa.filter(a=>a.dataset.fixedConsultation!==undefined && a.dataset.ctaPosition.startsWith('faq-'));
    assert(dynamic.length>=3 && valuations.length>=3 && fixed.length);
    const defaults=dynamic.map(a=>[a.href,a.dataset.service]);
    const advice=valuations.map(a=>[a.href,a.dataset.service]);
    if(review)for(const a of dynamic) {
      assert.equal(a.dataset.service,'primera-puesta');
      assert(message(a.href).includes('55 €'));
    }
    const snapshot=fixed.map(a=>a.href);
    const types=['','extensiones_pelo_a_pelo','extensiones_volumen','relleno_extensiones','retirada_extensiones'];
    assert.equal(choice.options.length,types.length);
    for(let i=1;i<types.length;i++){
      choice.selectedIndex=i;choice.fire('change');
      const option=choice.options[i],tag=option.dataset.referenceService || option.value;
      const expected=option.dataset.bookingMessage+'\n\nReferencia: WEB-'+tag.toUpperCase()+'-GRANOLLERS-'+source.toUpperCase();
      for(const a of dynamic)assert.equal(message(a.href),expected);
      dynamic[0].fire();
      const last=events().slice(-3);
      assert.deepEqual(last.map(e=>e[1]),['select_service','click_whatsapp','booking_start']);
      for(const [,,data] of last)assert.equal(data.extension_type,types[i]);
      for(const a of valuations) {
        const text=message(a.href);
        assert(!text.includes('€')&&!/\d+\s*euros?/i.test(text),text);
        assert.equal(text.split('Referencia: WEB-').length,2);
        assert(text.endsWith('WEB-'+tag.toUpperCase()+'-GRANOLLERS-'+source.toUpperCase()),text);
        const before=events().length;
        a.fire();
        const clicked=events().slice(before);
        assert.deepEqual(clicked.map(e=>e[1]),['click_whatsapp']);
        assert.equal(clicked[0][2].contact_intent,'valuation');
        assert.equal(clicked[0][2].extension_type,types[i]);
      }
      assert.deepEqual(fixed.map(a=>a.href),snapshot);
      for(const a of fixed) {
        a.fire();
        const data=events().at(-1)[2];
        assert.equal(data.extension_type,a.dataset.extensionType);
        assert.equal(data.service,a.dataset.service);
        assert.equal(data.modality,undefined);
      }
      counters.changes++;
      choice.selectedIndex=0;
      choice.fire('change');
      assert.deepEqual(dynamic.map(a=>[a.href,a.dataset.service]),defaults);
      assert.deepEqual(valuations.map(a=>[a.href,a.dataset.service]),advice);
      if(review){
        dynamic[0].fire();
        assert.equal(events().at(-1)[2].extension_type,'extensiones_primera_puesta');
      }
    }
  }
  for(const [,name,data] of events()){
    assert(['view_treatment','view_prices','click_whatsapp','click_call','booking_start','select_service'].includes(name));
    assert.equal(data.location,city);
    assert.equal(data.source,source);
    assert.equal(data.page_language,lang);
    assert.equal(data.page_path,file);
    assert(!JSON.stringify(data).includes('wa.me'));
  }
  const count=events().length;
  settings.fire();choose('denied');links.forEach(a=>a.fire());
  assert.equal(events().length,count);
  assert.equal(window.sessionStorage.values.size,0);
  counters.pages++;
}
for(const city of ['barcelona','granollers'])for(const lang of ['ca','en','es']){
  check(city,lang,'','directo-o-desconocido');
  check(city,lang,'https://chatgpt.com/','chatgpt');
  check(city,lang,'https://www.google.es/','google-organico');
  check(city,lang,'https://gemini.google.com/','gemini');
}
console.log('PASS: 6 fichas × 4 fuentes; consentimiento, atribución, CTA, selector y FAQ.',counters);
