"use strict";

// Behavioral checks with a minimal DOM; no network, Analytics request or message is sent.
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const script = fs.readFileSync(path.join(__dirname, "../assets/nohuska-conversiones.js"), "utf8");

function createPage(options = {}) {
  const elements = [];
  class Element {
    constructor(tag, href) {
      this.tagName = tag;
      this.href = href;
      this.dataset = {};
      this.listeners = {};
      this.children = [];
      this.textContent = "Consultar disponibilidad";
      elements.push(this);
    }
    setAttribute(name, value) { this[name] = value; }
    getAttribute(name) { return this[name] || null; }
    appendChild(child) { this.children.push(child); }
    addEventListener(name, listener) { (this.listeners[name] ||= []).push(listener); }
    click() { (this.listeners.click || []).forEach(listener => listener({})); }
    remove() { this.removed = true; }
    querySelectorAll() {
      if (this.id !== "nohuska-cookie-banner") return [];
      if (!this.choices) this.choices = ["denied", "granted"].map(choice => {
        const button = new Element("button");
        button.dataset.cookieChoice = choice;
        return button;
      });
      return this.choices;
    }
  }
  const wa = new Element("a", "https://wa.me/34624011715?text=" + encodeURIComponent(options.message || "Hola, quiero información de lifting."));
  Object.assign(wa.dataset, options.waData);
  if (options.waService) wa.dataset.service = options.waService;
  if (options.browSelector) new Element("select").id = "consultation-choice";
  const phone = new Element("a", "tel:+34624011715");
  Object.assign(phone.dataset, options.phoneData);
  if (options.phoneService) phone.dataset.service = options.phoneService;
  const booksy = new Element("a", "https://booksy.com/es-es/192632_nohuska-beauty-lab");
  const maps = new Element("a", "https://www.google.com/maps/place/Nohuska");
  const inlineSettings = new Element("button");
  if (options.inline) {
    const banner = new Element("div");
    banner.id = "nohuska-cookie-banner";
    banner.dataset.inlineConsent = "true";
    banner.hidden = true;
  }
  const storage = (initial, blocked) => {
    const values = { ...initial };
    return {
      values,
      reads: 0,
      writes: 0,
      getItem(key) { this.reads++; if (blocked) throw new Error("Storage blocked"); return values[key] || null; },
      setItem(key, value) { this.writes++; if (blocked) throw new Error("Storage blocked"); values[key] = value; },
      removeItem(key) { if (blocked) throw new Error("Storage blocked"); delete values[key]; }
    };
  };
  const location = new URL(options.url || "https://nohuska.com/tratamientos/lifting-pestanas-granollers.html");
  const fixture = options.fixture?.(Element,location);
  const listeners = {};
  const document = {
    head: new Element("head"),
    body: new Element("body"),
    referrer: options.referrer || "",
    cookie: "",
    createElement(tag) { return new Element(tag); },
    getElementById(id) { return elements.find(element => element.id === id && !element.removed) || null; },
    querySelector(selector) { return fixture ? fixture.query(selector) : { name: "heading" }; },
    querySelectorAll(selector) {
      if (selector === "a[href]") return elements.filter(el => el.tagName === "a" && el.href);
      if (selector === "a[data-cambio-tratamiento]") return elements.filter(el => el.tagName === "a" && el.dataset.cambioTratamiento !== undefined);
      if (fixture && selector === ".header-cta a, .mobile-bar a, a.wa-float") return fixture.sticky;
      if (fixture && selector.includes('a[href^="https://wa.me/')) return fixture.wa;
      if (fixture && selector.includes('a[href^="tel:')) return fixture.tel;
      if (fixture && selector.includes(".results-gallery")) return [];
      if (selector.includes("main .amount")) return [{textContent:"277 €",querySelector:()=>null}];
      if (selector.includes(".results-gallery")) return [{name:"result"}];
      if (selector === "[data-cookie-open]") return [inlineSettings];
      if (selector.includes('a[href^="https://wa.me/')) return [wa];
      if (selector.includes('a[href^="tel:')) return [phone];
      if (selector.includes('a[href*="booksy.com')) return [booksy];
      if (selector.includes("maps")) return [maps];
      return [];
    }
  };
  if (options.sede) document.body.dataset.sede = options.sede;
  if (options.bodyData) Object.assign(document.body.dataset, options.bodyData);
  const window = {
    addEventListener(type,fn) { (listeners[type] ||= []).push(fn); },
    IntersectionObserver: options.observer,
    location,
    history: { replaceState(state, title, url) { location.href = url; } },
    localStorage: storage({ nohuska_analytics_consent: options.consent, "nohuska-consent": options.prototypeConsent }, options.blockLocal),
    sessionStorage: storage(options.session, options.blockSession)
  };
  const context = vm.createContext({ window, document, URL, URLSearchParams, Date });
  const run = () => vm.runInContext(script, context);
  run();
  return {
    window, document, wa, phone, booksy, maps, run,
    fixture,
    navigate(url, type) { location.href = url; (listeners[type] || []).forEach(fn=>fn()); },
    hash(id) { location.hash=id; (listeners.hashchange || []).forEach(fn=>fn()); },
    events: () => (window.dataLayer || []).filter(entry => entry[0] === "event"),
    choose(value) {
      const banner = document.getElementById("nohuska-cookie-banner");
      assert.ok(banner, "Consent dialog must exist");
      banner.querySelectorAll().find(button => button.dataset.cookieChoice === value).click();
    },
    reopen() { (options.inline ? inlineSettings : elements.find(element => element.className === "nohuska-cookie-settings")).click(); },
    scripts: () => document.head.children.filter(element => element.tagName === "script")
  };
}

module.exports = createPage;
if (require.main !== module) return;

let observer;
class TestObserver {
  constructor(callback) { observer = this; this.elements = new Set(); this.callback = callback; }
  observe(el) { this.elements.add(el); }
  unobserve(el) { this.elements.delete(el); }
  disconnect() { this.elements.clear(); }
  show(ratio) { this.callback(Array.from(this.elements,target=>({target,isIntersecting:true,intersectionRatio:ratio})),this); }
}
const catalogue = createPage({ observer:TestObserver, inline:true });
assert.equal(observer,undefined);
catalogue.choose("denied");
assert.equal(observer,undefined);
catalogue.reopen(); catalogue.choose("granted");
observer.show(0.1);
assert.equal(catalogue.events().length,0);
observer.show(1); observer.show(1);
catalogue.wa.dataset.contactIntent="valuation"; catalogue.wa.click();
catalogue.wa.dataset.contactIntent="appointment"; catalogue.wa.click();
assert.deepEqual(Array.from(catalogue.events(), e=>e[1]),["view_treatment","view_prices","view_results","click_whatsapp","click_whatsapp","booking_start"]);
catalogue.reopen(); catalogue.choose("denied");
observer.show(1); catalogue.wa.click();
assert.equal(catalogue.events().length,6);

const granted = createPage({
  consent: "granted",
  referrer: "https://maps.google.com/",
  url: "https://nohuska.com/tratamientos/lifting-pestanas-granollers.html?utm_source=google&utm_medium=organic&utm_campaign=perfil_empresa_granollers"
});
[granted.wa, granted.phone, granted.booksy, granted.maps].forEach(link => link.click());
assert.deepEqual(Array.from(granted.events(), event => event[1]), ["click_whatsapp", "click_call", "click_booksy", "maps_click"]);
assert.equal(granted.events()[0][2].source, "google-organic");
assert.equal(granted.events()[0][2].campaign, "perfil_empresa_granollers");
const campaignConfig = granted.window.dataLayer.find(entry => entry[0] === "config")[2];
assert.equal(campaignConfig.campaign_source, "google");
assert.equal(campaignConfig.campaign_medium, "organic");
assert.equal(campaignConfig.campaign_name, "perfil_empresa_granollers");
assert.equal(granted.events()[0][2].service, "lifting-pestanas");
assert.equal(granted.events()[0][2].page_path, "/tratamientos/lifting-pestanas-granollers.html");
assert.equal(granted.scripts().length, 1);
assert.equal(new URL(granted.wa.href).pathname, "/34624011715");
assert.match(new URL(granted.wa.href).searchParams.get("text"), /Referencia: WEB-LIFTING-PESTANAS-GRANOLLERS-GOOGLE-ORGANIC-PERFIL_EMPRESA_GRANOLLERS/);
assert.equal((granted.window.dataLayer || []).filter(entry => entry.event).length, 0, "No second dataLayer event alongside gtag");
granted.run();
granted.wa.click();
assert.equal(granted.events().length, 5, "Loading script twice must not attach duplicate handlers");
assert.equal(granted.scripts().length, 1);

// La campaña de la nueva sede identifica la procedencia; no acredita una ficha publicada.
const barcelonaURL = "https://nohuska.com/barcelona.html";
const profileURL = barcelonaURL + "?utm_source=google&utm_medium=organic&utm_campaign=perfil_empresa_barcelona";
const barcelonaPage = fs.readFileSync(path.join(__dirname, "../barcelona.html"), "utf8");
const whatsappTags = html => html.match(/<a\b[^>]*href="https:\/\/wa\.me\/34624011715\?[^"]+"[^>]*>/g);
const barcelonaLinks = whatsappTags(barcelonaPage);
assert(barcelonaLinks?.length, "Enlaces de reserva del estudio");
function whatsappFixture(tag) {
  const waData = {};
  for (const [,key,value] of tag.matchAll(/ data-([\w-]+)="([^"]*)"/g)) {
    waData[key.replace(/-([a-z])/g, (_,c) => c.toUpperCase())] = value;
  }
  const message = new URL(tag.match(/href="([^"]+)"/)[1]).searchParams.get("text");
  return {waData,message};
}
for (const tag of barcelonaLinks) {
  const {waData,message} = whatsappFixture(tag);
  const [body] = message.split("\n\nReferencia:");
  assert.equal(waData.studioCity, "barcelona");
  assert.match(body, /Barcelona/);
  assert.match(body, /Carrer de Provença, 238, bajos 2\b/);
  for (const consent of [undefined, "denied", "granted"]) {
    const page = createPage({inline:true, consent, url:profileURL, message, waData});
    page.wa.click();
    const params = new URL(page.wa.href).searchParams;
    const code = page.wa.dataset.service.toUpperCase();
    assert.equal(params.get("text"), body + "\n\nReferencia: WEB-" + code + "-BARCELONA-GOOGLE-MAPS-PERFIL_EMPRESA_BARCELONA");
    if (consent!=="granted") {
      assert.equal(page.events().length,0);
      assert.equal(page.scripts().length,0);
      assert.equal(page.window.sessionStorage.reads + page.window.sessionStorage.writes,0);
      continue;
    }
    const config = page.window.dataLayer.find(e=>e[0]==="config")[2];
    assert.equal(config.campaign_source,"google");
    assert.equal(config.campaign_medium,"organic");
    assert.equal(config.campaign_name,"perfil_empresa_barcelona");
    const expected = waData.contactIntent==="appointment" ? ["click_whatsapp","booking_start"] : ["click_whatsapp"];
    assert.deepEqual(Array.from(page.events(),e=>e[1]),expected);
    for (const [,event,payload] of page.events()) {
      assert.equal(payload.location,"barcelona",event);
      assert.equal(payload.service,page.wa.dataset.service);
      assert.equal(payload.source,"google-maps");
      assert.equal(payload.campaign,"perfil_empresa_barcelona");
    }
    page.reopen(); page.choose("denied"); page.wa.click();
    assert.equal(page.events().length,expected.length);
  }
}
for(const [url,referrer,expected] of [
  [barcelonaURL,"","directo-o-desconocido"],
  [barcelonaURL,"https://www.google.es/","google-organico"],
  [barcelonaURL,"https://www.google.com/maps/","google-maps"],
  [barcelonaURL,"https://chatgpt.com/","chatgpt"],
  [barcelonaURL,"https://gemini.google.com/","gemini"],
  [barcelonaURL,"https://perplexity.ai/","perplexity"],
  [barcelonaURL,"https://www.instagram.com/","instagram"],
  [barcelonaURL+"?utm_source=google&utm_medium=organic","","google-organic"],
  [profileURL.replace("source=google","source=instagram"),"","instagram-organic"]
]) {
  const page = createPage({url,referrer,consent:"granted",waData:{service:"consulta",studioCity:"barcelona"}});
  page.wa.click();
  assert.equal(page.events()[0][2].source,expected);
  assert.equal(page.events()[0][2].location,"barcelona");
}
// La campaña de entrada y la sede solicitada no son el mismo dato.
const barcelonaSession = createPage({url:profileURL, consent:"granted"}).window.sessionStorage.values;
// Las fichas reales deben mantener modalidad, estudio, precio y mensaje:
// al navegar desde la campaña solo cambia el sufijo de procedencia.
const treatments = path.join(__dirname, "../tratamientos");
const barcelonaDetails = fs.readdirSync(treatments).filter(file => file.endsWith("-barcelona.html"));
const laminatedFile=path.basename(require('./test_laminado.cjs').file);
assert.equal(barcelonaDetails.length,9);
assert(barcelonaDetails.includes(laminatedFile));
assert(barcelonaDetails.includes("carta-barcelona.html"));
let catalogueContacts=0;
let laminatedContacts=0;
let detailContacts = 0;
for (const file of barcelonaDetails) {
  const html = fs.readFileSync(path.join(treatments,file),"utf8");
  for (const tag of whatsappTags(html)) {
    const {waData,message} = whatsappFixture(tag);
    const next = createPage({url:"https://nohuska.com/tratamientos/"+file, consent:"granted",
      referrer:profileURL, session:barcelonaSession, waData, message});
    next.wa.click();
    const payload = next.events()[0][2];
    assert.equal(payload.location,waData.studioCity || "barcelona",file);
    assert.equal(payload.source,"google-maps",file);
    assert.equal(payload.campaign,"perfil_empresa_barcelona",file);
    assert.equal(new URL(next.wa.href).searchParams.get("text"),
      message.replace(/DIRECTO-O-DESCONOCIDO$/,"GOOGLE-MAPS-PERFIL_EMPRESA_BARCELONA"),file);
    if(file===laminatedFile)laminatedContacts++;
    else if(file==="carta-barcelona.html")catalogueContacts++;
    else detailContacts++;
  }
}
assert.equal(detailContacts,103);
assert.equal(catalogueContacts,92);
assert(laminatedContacts>=3);
// Seis recorridos reales con fuente de IA. El DOM simulado no envía tráfico
// ni convierte un clic o un inicio de reserva en una solicitud recibida.
const browContract=require('./test_laminado.cjs');
for(const [city,file] of [['granollers',browContract.granollers],['barcelona',browContract.file]]){
  const tags=whatsappTags(fs.readFileSync(path.join(__dirname,'..',file),'utf8'));
  for(const key of [...browContract.codes,'valoracion-gratuita']){
    const appointment=key!=='valoracion-gratuita';
    const tag=tags.find(t=>t.includes(appointment?'data-service="'+key+'"':'id="'+key+'"'));
    assert(tag,file+' · '+key);
    const {waData,message}=whatsappFixture(tag);
    for(const consent of ['denied','granted']){
      const fixture=createPage({url:'https://nohuska.com/'+file,referrer:'https://chatgpt.com/',
        inline:true,consent,message,waData:{...waData}});
      fixture.wa.click();
      assert.equal(new URL(fixture.wa.href).searchParams.get('text'),
        message.replace(/DIRECTO-O-DESCONOCIDO$/,'CHATGPT'),city+' · '+key);
      if(consent==='denied'){
        assert.equal(fixture.events().length,0);
        assert.equal(fixture.scripts().length,0);
        continue;
      }
      const expected=appointment?['click_whatsapp','booking_start']:['click_whatsapp'];
      assert.deepEqual(Array.from(fixture.events(),e=>e[1]),expected);
      for(const [,,event] of fixture.events()){
        assert.equal(event.service,appointment?key:'laminado-cejas');
        assert.equal(event.location,city);
        assert.equal(event.contact_intent,appointment?'appointment':'valuation');
        assert.equal(event.source,'chatgpt');
      }
    }
  }
}
for (const city of ["barcelona","granollers"]) {
  const next = createPage({url:"https://nohuska.com/tratamientos/pestanas-"+city+".html",
    consent:"granted", referrer:barcelonaURL, session:barcelonaSession,
    waData:{service:"pestanas", studioCity:city, contactIntent:"appointment"}});
  next.wa.click();
  const data = next.events()[0][2];
  assert.equal(data.location,city);
  assert.equal(data.source,"google-maps");
  assert.equal(data.campaign,"perfil_empresa_barcelona");
  assert(new URL(next.wa.href).searchParams.get("text").endsWith(
    "WEB-PESTANAS-"+city.toUpperCase()+"-GOOGLE-MAPS-PERFIL_EMPRESA_BARCELONA"));
}
const denied = createPage({ consent: "denied" });
[denied.wa, denied.phone, denied.booksy, denied.maps].forEach(link => link.click());
assert.equal(denied.events().length, 0);
assert.equal(denied.scripts().length, 0);
assert.equal(denied.window.sessionStorage.reads, 0);
assert.equal(denied.window.sessionStorage.writes, 0);
assert.match(new URL(denied.wa.href).searchParams.get("text"), /DIRECTO-O-DESCONOCIDO/);

const blocked = createPage({ blockLocal: true, blockSession: true, referrer: "https://www.google.es/search?q=lifting" });
assert.equal(blocked.wa.listeners.click.length, 1, "Blocked storage must not prevent contact handlers");
blocked.wa.click();
assert.equal(blocked.events().length, 0);
blocked.choose("granted");
blocked.wa.click();
assert.equal(blocked.events().length, 1, "Consent works for this visit even if saving it fails");
assert.equal(blocked.events()[0][2].source, "google-organico");
blocked.reopen();
blocked.choose("denied");
blocked.wa.click();
assert.equal(blocked.events().length, 1, "Revoking consent stops subsequent contact events");
assert.equal(blocked.window["ga-disable-G-EV7CGL8W75"], true);
assert.equal(new URL(blocked.wa.href).hostname, "wa.me");

const privateUtm = createPage({
  consent: "granted",
  url: "https://nohuska.com/?utm_source=ana%40example.com&utm_campaign=34666777888&email=ana%40example.com",
  referrer: "https://instagram.com/direct/ana@example.com"
});
privateUtm.wa.click();
const transmitted = JSON.stringify(privateUtm.window.dataLayer);
assert.doesNotMatch(transmitted, /ana@|34666777888|example\.com|email=/);
assert.equal(privateUtm.events()[0][2].source, "campana-otra");
assert.equal(privateUtm.events()[0][2].campaign, "campana-otra");
const config = privateUtm.window.dataLayer.find(entry => entry[0] === "config");
assert.equal(config[2].page_location, "https://nohuska.com/");
assert.equal(config[2].page_referrer, "https://instagram.com");

const continued = createPage({ consent: "granted", referrer: "https://nohuska.com/", session: { nohuska_source: "instagram", nohuska_campaign: "perfil_empresa_granollers" } });
continued.wa.click();
assert.equal(continued.events()[0][2].source, "instagram");
assert.equal(continued.events()[0][2].campaign, "perfil_empresa_granollers");
const internalUnknown = createPage({ consent: "granted", referrer: "https://nohuska.com/" });
internalUnknown.wa.click();
assert.equal(internalUnknown.events()[0][2].source, "directo-o-desconocido");
const newCampaign = createPage({
  consent: "granted", url: "https://nohuska.com/?utm_source=instagram&utm_medium=social",
  session: { nohuska_source: "google-organic", nohuska_campaign: "perfil_empresa_granollers" }
});
newCampaign.wa.click();
assert.equal(newCampaign.events()[0][2].source, "instagram-social");
assert.equal(newCampaign.events()[0][2].campaign, "sin-campana");
assert.equal(newCampaign.window.sessionStorage.values.nohuska_campaign, "sin-campana");
assert.doesNotMatch(new URL(newCampaign.wa.href).searchParams.get("text"), /PERFIL_EMPRESA/);
const nextOrganic = createPage({ consent: "granted", referrer: "https://nohuska.com/", session: newCampaign.window.sessionStorage.values });
nextOrganic.wa.click();
assert.equal(nextOrganic.events()[0][2].source, "instagram-social");
assert.equal(nextOrganic.events()[0][2].campaign, "sin-campana", "Internal navigation must not invent a campaign");
assert.doesNotMatch(new URL(nextOrganic.wa.href).searchParams.get("text"), /CAMPANA-OTRA/);
const explicitPhone = createPage({ consent: "granted", phoneService: "tinte-pestanas" });
explicitPhone.phone.click();
assert.equal(explicitPhone.events()[0][2].service, "tinte-pestanas");
for (const slug of ["nohuska-natural-brow", "cejas"]) {
  const test = createPage({browSelector:true,inline:true,url:"https://nohuska.com/tratamientos/"+slug+"-granollers.html"});
  const select = test.document.getElementById("consultation-choice");
  const choose = value => {
    select.value = test.wa.dataset.service = value;
    select.listeners.change.forEach(fn => fn());
  };
  test.run();
  choose("nohuska-brow");
  test.choose("denied");
  choose("laminado-cejas");
  test.phone.click();
  assert.equal(test.events().length,0);
  test.reopen();test.choose("granted");
  choose("tinte-cejas");
  choose("laminado-cejas");test.phone.click();
  choose("nohuska-brow");test.wa.dataset.contactIntent="appointment";test.wa.click();
  test.reopen();test.choose("denied");
  choose("laminado-cejas");test.wa.click();
  assert.deepEqual(Array.from(test.events(),e=>[e[1],e[2].modality]),[
    ["select_service","sin_tinte"],["click_call","sin_tinte"],["select_service","con_tinte_hibrido"],
    ["click_whatsapp","con_tinte_hibrido"],["booking_start","con_tinte_hibrido"]
  ]);
}
for (const [slug, id, modality] of [
  ["cejas","opcion-diseno-cejas","diseno_femenino"],
  ["cejas","opcion-visagismo-cejas","diseno_femenino"],
  ["cejas","opcion-depilacion-cejas","mantenimiento_femenino"],
  ["cejas","","mantenimiento_femenino"],
  ["nohuska-men","opcion-men-diseno","mantenimiento_masculino"],
  ["nohuska-men","opcion-men-premium","diseno_masculino_premium"],
  ["nohuska-men","opcion-men-facial","kbeauty_men"]
]) {
  const test = createPage({browSelector:true,inline:true,url:"https://nohuska.com/tratamientos/"+slug+"-granollers.html"});
  const select = test.document.getElementById("consultation-choice");
  select.value = test.wa.dataset.service = id === "opcion-men-facial" ? "limpieza-facial" : "cejas";
  select.options = [{id,dataset:id ? {} : {browMaintenance:""}}];
  select.selectedIndex = 0;
  test.wa.dataset.contactIntent = "appointment";
  const act = () => { select.listeners.change.forEach(fn=>fn()); test.wa.click(); test.phone.click(); };
  test.run(); act(); test.choose("denied"); act();
  assert.equal(test.events().length,0);
  test.reopen(); test.choose("granted"); act();
  test.reopen(); test.choose("denied"); act();
  assert.deepEqual(Array.from(test.events(),e=>[e[1],e[2].modality]),
    ["select_service","click_whatsapp","booking_start","click_call"].map(event=>[event,modality]));
}
const treatmentUrl = slug => "https://nohuska.com/tratamientos/" + slug + ".html";
const pmuUrl = treatmentUrl("micropigmentacion-cejas-granollers");
const browRates = {
  microblading:"microblading", nanoblading:"nanoblading", "powder-brows":"powder_brows",
  "tecnica-mixta":"tecnica_mixta", correccion:"correccion_cejas",
  "repaso-nohuska":"repaso_cejas", "retoque-anual-cejas":"retoque_anual_cejas"
};
for (const [option, type] of Object.entries({
  ...browRates, micropigmentacion:"micropigmentacion_cejas", "retoque-antiguo":"correccion_cejas",
  "trabajo-otro-centro":"correccion_cejas", "men-microblading":"microblading",
  "men-nanoblading":"nanoblading", "men-micropigmentacion":"micropigmentacion_cejas"
})) {
  const url = option.startsWith("men-") ? treatmentUrl("nohuska-men-granollers") : pmuUrl;
  const page = createPage({url,inline:true,browSelector:true,referrer:"https://chatgpt.com/"});
  const select = page.document.getElementById("consultation-choice");
  const service = option === "powder-brows" ? "powder-brows" : "micropigmentacion-cejas";
  select.value = page.wa.dataset.service = service;
  select.options = [{id:"opcion-"+option}];
  select.selectedIndex = 0;
  const quote = type === "correccion_cejas" || type === "micropigmentacion_cejas";
  const act = () => {
    select.listeners.change.forEach(fn=>fn());
    page.wa.dataset.contactIntent = quote ? "quote" : "appointment";
    page.wa.click(); page.phone.click();
    page.wa.dataset.contactIntent = "valuation"; page.wa.click();
  };
  page.run(); act(); page.choose("denied"); act();
  assert.equal(page.events().length,0);
  assert.equal(page.scripts().length,0);
  page.reopen(); page.choose("granted"); act();
  page.reopen(); page.choose("denied"); act();
  assert.deepEqual(Array.from(page.events(),e=>e[1]),
    ["select_service","click_whatsapp",...(quote?[]:["booking_start"]),"click_call","click_whatsapp"]);
  assert.ok(page.events().every(e=>e[2].brow_type===type && e[2].modality===type && e[2].service===service &&
    e[2].source==="chatgpt" && !("extension_type" in e[2])),option);
  assert.equal(page.events().at(-1)[2].contact_intent,"valuation");
}
for (const men of [false,true]) {
  const page = createPage({url:treatmentUrl(men?"nohuska-men-granollers":"cejas-granollers"),consent:"granted"});
  const rates = {...browRates};
  if (!men) rates["valoracion-cejas"]="valoracion_cejas";
  for (const [key,type] of Object.entries(rates)) {
    const rateId = men ? "men-"+({"repaso-nohuska":"repaso","retoque-anual-cejas":"retoque"}[key]||key) : key;
    const intent = ["correccion_cejas","valoracion_cejas"].includes(type) ? "valuation" : "appointment";
    Object.assign(page.wa.dataset,{rateId,service:rateId,contactIntent:intent,fixedConsultation:""});
    const count=page.events().length;
    page.wa.click();
    const names = intent==="appointment" ? ["click_whatsapp","booking_start"] : ["click_whatsapp"];
    assert.deepEqual(Array.from(page.events().slice(count),e=>[e[1],e[2].service,e[2].brow_type]),
      names.map(name=>[name,rateId,type]));
  }
}
const browDefault = createPage({url:pmuUrl,consent:"granted",browSelector:true});
browDefault.wa.dataset.contactIntent="appointment"; browDefault.wa.click(); browDefault.phone.click();
browDefault.wa.dataset.contactIntent="valuation"; browDefault.wa.click();
assert.deepEqual(Array.from(browDefault.events(),e=>e[2].brow_type),
  ["micropigmentacion_cejas","micropigmentacion_cejas",undefined,"valoracion_cejas"]);
const pmuChoice = browDefault.document.getElementById("consultation-choice");
pmuChoice.value="micropigmentacion-cejas"; pmuChoice.selectedIndex=0;
pmuChoice.options=[{id:"opcion-hair-stroke"}];
pmuChoice.listeners.change.forEach(fn=>fn()); browDefault.wa.click();
assert.equal(browDefault.events().length,5);
assert.ok(!("brow_type" in browDefault.events().at(-1)[2]));
pmuChoice.options=[{id:"opcion-nanoblading"}];
for (const code of [...Object.values(browRates),"micropigmentacion_cejas","valoracion_cejas","unknown-private-value"]) {
  Object.assign(browDefault.wa.dataset,{browType:code,fixedConsultation:""});
  browDefault.wa.click();
  const data = browDefault.events().at(-1)[2];
  assert.equal(data.brow_type, code==="unknown-private-value" ? undefined : code);
  assert.equal(data.modality,undefined,"A fixed consultation must not inherit the selector");
}
assert.doesNotMatch(JSON.stringify(browDefault.window.dataLayer),/unknown-private-value/);
for (const [slug,expected] of [
  ["micropigmentacion-cejas-barcelona","valoracion_cejas"],
  ["powder-brows-granollers","powder_brows"]
]) {
  const page = createPage({url:treatmentUrl(slug)+"?utm_source=internal-test&utm_medium=qa&utm_campaign=whatsapp-qa-20261022",consent:"granted"});
  page.wa.dataset.contactIntent="valuation"; page.wa.click();
  assert.deepEqual(Array.from(page.events(),e=>[e[1],e[2].brow_type,e[2].test_event,e[2].debug_mode]),
    [["click_whatsapp",expected,true,true]]);
}
for (const slug of ["nohuska-natural-brow-granollers","cejas-granollers","cejas-valles-oriental","nohuska-men-granollers","micropigmentacion-labios-granollers","micropigmentacion-capilar-granollers"]) {
  const page=createPage({url:treatmentUrl(slug),consent:"granted"});
  page.wa.dataset.contactIntent="valuation"; page.wa.click(); page.phone.click();
  assert.ok(page.events().every(e=>!("brow_type" in e[2])),slug);
}
const frecklesUrl = "https://nohuska.com/tratamientos/freckles-barcelona.html";
const faceMenu = "https://nohuska.com/tratamientos/micropigmentacion-granollers.html";
const frecklesCodes = [
  "signature_freckles", "freckles_barcelona", "freckles_granollers", "pecas_nariz",
  "pecas_mejillas", "pecas_full_face", "beauty_spot", "lunar_suerte",
  "pack_duo", "pack_fortuna", "valoracion_pecas", "valoracion_lunares"
];
for (const type of frecklesCodes) {
  const service = type.replaceAll("_","-");
  const intent = type.startsWith("valoracion_") ? "valuation" : "appointment";
  const city = type==="freckles_barcelona" ? "barcelona" : "granollers";
  const url = city==="barcelona" ? faceMenu : frecklesUrl;
  const waData = {service,freckleType:type,freckleLocation:city,contactIntent:intent,fixedConsultation:""};
  const prefix = "Hola, Nohuska Beauty Lab. ¿Disponibilidad?\n\nReferencia: WEB-"+service.toUpperCase()+"-"+city.toUpperCase()+"-";
  const page = createPage({url,inline:true,waData,referrer:"https://chatgpt.com/",
    message:prefix+"DIRECTO-O-DESCONOCIDO"});
  Object.assign(page.phone.dataset,{service,freckleType:type,freckleLocation:city});
  assert.equal(new URL(page.wa.href).searchParams.get("text"),prefix+"CHATGPT");
  page.wa.click(); page.phone.click(); page.choose("denied");
  page.wa.click(); page.phone.click();
  assert.equal(page.events().length,0);
  assert.equal(page.scripts().length,0);
  assert.equal(page.window.sessionStorage.writes,0);
  page.reopen(); page.choose("granted"); page.run();
  page.wa.click(); page.phone.click();
  const expected = intent==="valuation" ? ["click_whatsapp","click_call"] : ["click_whatsapp","booking_start","click_call"];
  assert.deepEqual(Array.from(page.events(),e=>e[1]),expected,type);
  assert.ok(page.events().every(e=>e[2].freckle_type===type && e[2].service===service &&
    e[2].location===city && e[2].source==="chatgpt" && !("brow_type" in e[2]) && !("extension_type" in e[2])),type);
  assert.doesNotMatch(JSON.stringify(page.window.dataLayer),/Disponibilidad|Referencia: WEB-/);
  page.reopen(); page.choose("denied"); page.wa.click(); page.phone.click();
  assert.equal(page.events().length,expected.length);
}
for (const [rateId,code] of [["signature-freckles","signature_freckles"],["lunar","lunar_suerte"],
  ["pack-duo","pack_duo"],["pack-fortuna","pack_fortuna"],["valoracion-facial",undefined],["blush",undefined]]) {
  const page = createPage({url:faceMenu,consent:"granted",waData:{rateId}});
  page.wa.click(); page.phone.click();
  assert.deepEqual(Array.from(page.events(),e=>e[2].freckle_type),[code,undefined]);
}
const defaultRef = "Hola.\n\nReferencia: WEB-PACK-DUO-BARCELONA-DIRECTO-O-DESCONOCIDO";
const fixedFreckles = {service:"pack-duo",freckleType:"pack_duo",freckleLocation:"barcelona",contactIntent:"appointment"};
for (const file of ["pecas/","pecas/index.html","pecas/como-tener-pecas-naturales.html",
  "guias/micropigmentacion-pecas-curacion-cuidados.html","tratamientos/freckles-espana.html"]) {
  const url="https://nohuska.com/"+file;
  const waData={service:"signature-freckles",freckleType:"signature_freckles",contactIntent:"appointment"};
  const message="Hola, Nohuska Beauty Lab. Granollers o Barcelona ciudad.\n\nReferencia: WEB-SIGNATURE-FRECKLES-ESPANA-DIRECTO-O-DESCONOCIDO";
  const page=createPage({url,consent:"granted",referrer:"https://chatgpt.com/",waData,message});
  assert.equal(new URL(page.wa.href).searchParams.get("text"),message.replace("DIRECTO-O-DESCONOCIDO","CHATGPT"));
  page.wa.click();
  assert.deepEqual(Array.from(page.events(),e=>e[2].location),["espana","espana"],file);
  const city=createPage({url,consent:"granted",waData:fixedFreckles});
  city.wa.click();
  assert.equal(city.events()[0][2].location,"barcelona");
  assert.match(new URL(city.wa.href).searchParams.get("text"),/WEB-PACK-DUO-BARCELONA-/);
}
for (const [waData,message] of [[fixedFreckles,defaultRef.replace("DIRECTO-O-DESCONOCIDO","GOOGLE-MAPS")],
  [fixedFreckles,defaultRef+"\nMás información."],[{rateId:"pack-duo"},defaultRef],[{},defaultRef],
  [{freckleType:"unknown-private-value",freckleLocation:"unknown-private-value"},defaultRef]]) {
  const page = createPage({url:frecklesUrl,consent:"granted",referrer:"https://chatgpt.com/",waData,message});
  page.wa.click(); page.phone.click();
  assert.equal(new URL(page.wa.href).searchParams.get("text"),message);
  if(waData!==fixedFreckles) assert.ok(page.events().every(e=>!("freckle_type" in e[2])));
  assert.doesNotMatch(JSON.stringify(page.window.dataLayer),/unknown-private-value/);
}
const frecklesQA = createPage({url:faceMenu+"?utm_source=internal-test&utm_medium=qa&utm_campaign=whatsapp-qa-20261022",
  consent:"granted",waData:fixedFreckles});
frecklesQA.wa.click();
assert.match(new URL(frecklesQA.wa.href).searchParams.get("text"),/WEB-PACK-DUO-BARCELONA-INTERNAL-TEST-QA-WHATSAPP-QA-20261022$/);
assert.ok(frecklesQA.events().every(e=>e[2].test_event && e[2].debug_mode && e[2].freckle_type==="pack_duo"));

// Reconstruir los contactos de las fichas publicables: no inventar textos, referencias ni tarifas.
function contactFixture(Element,loc) {
  const h=fs.readFileSync(path.join(__dirname,"..",loc.pathname),"utf8");
  const attr=(t,n)=>t.match(new RegExp('\\s'+n+'="([^"]*)"'))?.[1];
  const sticky=[], wa=[], tel=[], blocks=new Map();
  const bar=h.indexOf('class="mobile-bar"'), main=h.indexOf("<main");
  for (const match of h.matchAll(/<([a-z][\w-]*)\b[^>]*>/gi)) {
    const [tag,name]=match, id=attr(tag,"id"), href=attr(tag,"href");
    if (!id && !(name==="a" && /^(tel:|https:\/\/wa.me\/34624011715\?)/.test(href))) continue;
    const el=new Element(name,href);
    el.id=id;
    for (const [,key,value] of tag.matchAll(/ data-([\w-]+)="([^"]*)"/g)) {
      el.dataset[key.replace(/-([a-z])/g,(_,k)=>k.toUpperCase())]=value;
    }
    el.closest=selector=>{
      const start=h.lastIndexOf("<"+selector,match.index);
      if (start<0)return null;
      if (!blocks.has(start))blocks.set(start,{tagName:selector});
      return blocks.get(start);
    };
    if (href?.startsWith("tel:"))tel.push(el);
    else if (href?.startsWith("https://wa.me/34624011715?"))wa.push(el);
    else continue;
    if (match.index<main || (bar>0 && match.index>bar) || attr(tag,"class")==="wa-float")sticky.push(el);
  }
  const query=selector=>{
    const smp=selector.match(/^main a\[data-smp-target="([^"]+)"\]$/);
    if(smp)return wa.find(a=>a.dataset.smpTarget===smp[1]);
    if (selector==="main #resultados video")return /<figure[^>]* id="resultados"[^>]*>\s*<video\b/.test(h) ? {name:"video"} : null;
    if (selector==='main a[data-rate-id="signature-freckles"]')return wa.find(a=>a.dataset.rateId==="signature-freckles");
    if (selector==='#lunares a[data-freckle-type="lunar_suerte"]')return wa.find(a=>a.dataset.freckleType==="lunar_suerte");
    return {name:"heading"};
  };
  return {sticky,wa,tel,query};
}
const granFreckles="https://nohuska.com/tratamientos/micropigmentacion-pecas-granollers.html";
const paramsOf=a=>new URL(a.href).searchParams.get("text");
const contactSnapshot=links=>links.map(a=>[a.href,{...a.dataset}]);
// La tarifa real, no el hash ni el importe compartido, identifica la técnica que se reserva.
const barcelonaPmuUrl=treatmentUrl("micropigmentacion-cejas-barcelona");
for (const url of [pmuUrl,barcelonaPmuUrl]) {
  const page=createPage({url,fixture:contactFixture,consent:"granted"});
  const direct=page.fixture.wa.filter(a=>/^directo-(microblading|nanoblading)$/.test(a.dataset.ctaPosition));
  assert.ok(direct.length,url);
  for (const a of direct) {
    const count=page.events().length;
    a.click();
    assert.deepEqual(Array.from(page.events().slice(count),e=>[e[1],e[2].brow_type]),
      [["click_whatsapp",a.dataset.service],["booking_start",a.dataset.service]]);
  }
}
for (const technique of ["nanoblading","microblading"]) {
  const opts={fixture:contactFixture,inline:true,referrer:"https://chatgpt.com/",observer:TestObserver};
  const page=createPage({...opts,url:barcelonaPmuUrl});
  const {wa,tel,sticky}=page.fixture;
  const bookings=sticky.filter(a=>a.dataset.contactIntent==="appointment");
  const other=[...wa,...tel].filter(a=>!bookings.includes(a));
  assert.equal(bookings.length,2);
  const baseline=contactSnapshot(bookings), fixed=contactSnapshot(other);
  page.choose("denied");
  page.hash(technique);
  const route=observer, rate=page.document.getElementById(technique);
  assert.ok(route.elements.has(rate));
  const initial=createPage({...opts,url:barcelonaPmuUrl+"#"+technique});
  assert.deepEqual(contactSnapshot(sticky),contactSnapshot(initial.fixture.sticky));
  assert.deepEqual(contactSnapshot(other),fixed);
  for (const a of bookings) {
    assert.equal(a.href,rate.href);
    assert.match(paramsOf(a),new RegExp(technique+" manual \\("+(technique==="microblading"?279:299)+" €\\) en Barcelona ciudad","i"));
    assert.ok(paramsOf(a).endsWith("WEB-"+technique.toUpperCase()+"-BARCELONA-CHATGPT"));
    a.click();
  }
  assert.equal(page.events().length,0);
  page.reopen(); page.choose("granted");
  bookings[0].click();
  assert.deepEqual(Array.from(page.events(),e=>[e[1],e[2].brow_type,e[2].location]),
    [["click_whatsapp",technique,"barcelona"],["booking_start",technique,"barcelona"]]);
  route.show(1);
  route.callback([{target:rate,isIntersecting:false}],route);
  assert.deepEqual(contactSnapshot(bookings),baseline);
  for (const id of ["bcn-powder-brows","precios-cejas-barcelona",""]) {
    page.hash(technique);
    page.hash(id);
    assert.deepEqual(contactSnapshot(bookings),baseline);
    assert.deepEqual(contactSnapshot(other),fixed);
  }
}
const zonesFreckles=[["pecas-nariz","pecas_nariz",/nariz/i],["pecas-mejillas","pecas_mejillas",/nariz y mejillas/i],
  ["pecas-full-face","pecas_full_face",/Full Face/i]];
for (const url of [frecklesUrl,faceMenu,granFreckles]) {
  const isCity=url===frecklesUrl, city=isCity?"barcelona":"granollers";
  const single=isCity?"beauty_spot":"lunar_suerte";
  const targets=[
    ...(url===faceMenu?[["signature-freckles","signature_freckles",/Signature Freckles/i]]:zonesFreckles),
    ...(url===granFreckles?[]:[
      ["beauty-spot",single,/Lunar de la suerte/i],["lunares-de-la-suerte",single,/Beauty Spot/i],
      ["pack-duo","pack_duo",/Pack Dúo/i],["pack-fortuna","pack_fortuna",/Pack Fortuna/i],
      ["valoracion-lunares","valoracion_lunares",/Valoración gratuita de lunares/i]
    ])
  ];
  if(url===faceMenu)targets.push(["lunares",single,/Lunar de la suerte/i]);
  const options={fixture:contactFixture,url,inline:true,referrer:"https://chatgpt.com/"};
  const page=createPage(options);
  const {sticky,wa,tel}=page.fixture;
  const fixed=[...wa,...tel].filter(a=>!sticky.includes(a));
  const baseline=contactSnapshot(sticky), untouched=contactSnapshot(fixed);
  assert.equal(sticky.length,6,url);
  page.choose("denied");
  page.hash(targets[0][0]);
  sticky.forEach(a=>a.click());
  assert.equal(page.events().length,0);
  assert.equal(page.window.sessionStorage.writes,0);
  page.reopen(); page.choose("granted");
  for (const [hash,type,technique] of targets) {
    page.hash(hash);
    const initial=createPage({...options,url:url+"#"+hash});
    assert.deepEqual(contactSnapshot(sticky),contactSnapshot(initial.fixture.sticky),url+"#"+hash);
    assert.deepEqual(contactSnapshot(fixed),untouched);
    const price=isCity?({pack_duo:119,pack_fortuna:159,beauty_spot:69,valoracion_lunares:0}[type]??199)
      :({pack_duo:110,pack_fortuna:150,lunar_suerte:65,valoracion_lunares:0}[type]??190);
    for(const [index,a] of sticky.entries()) {
      const call=baseline[index][0].startsWith("tel:");
      const booking=!call && baseline[index][1].contactIntent==="appointment" && type!=="valoracion_lunares";
      if(call)assert.equal(a.href,"tel:+34624011715");
      else {
        const message=paramsOf(a);
        assert.equal(new URL(a.href).pathname,"/34624011715");
        assert.match(message,technique);
        assert.match(message,isCity?/Barcelona ciudad/:/Granollers/);
        assert.match(message,booking?/Quisiera pedir cita/i:/valoración gratuita/i);
        assert.deepEqual([...message.matchAll(/(\d+) €/g)].map(m=>Number(m[1])),price?[price]:[]);
        if(price===190)assert.match(message,/desde 190 €/i);
        if(price===199)assert.match(message,/desde 199 €/i);
        assert.equal(message.split("Referencia: ").length,2);
        assert(message.endsWith("WEB-"+a.dataset.service.toUpperCase()+"-"+city.toUpperCase()+"-CHATGPT"));
      }
      const count=page.events().length;
      a.click();
      const events=Array.from(page.events().slice(count));
      assert.deepEqual(events.map(e=>e[1]),call?["click_call"]:booking?["click_whatsapp","booking_start"]:["click_whatsapp"]);
      assert(events.every(e=>e[2].freckle_type===type && e[2].location===city && e[2].source==="chatgpt"));
      assert.doesNotMatch(JSON.stringify(events),/Referencia:|disponibilidad|wa\.me/);
    }
  }
  for(const hash of ["precios","blush","unknown-private-value",""]) {
    page.hash(hash);
    assert.deepEqual(contactSnapshot(sticky),baseline);
  }
  page.hash("pack-duo"); page.reopen(); page.choose("denied");
  const count=page.events().length;
  sticky.forEach(a=>a.click());
  assert.equal(page.events().length,count);
}
// Restauración al salir de la sección. Un callback de la navegación anterior no invalida el nuevo.
const contextual=createPage({url:frecklesUrl,fixture:contactFixture,observer:TestObserver,consent:"denied"});
const plainSticky=contactSnapshot(contextual.fixture.sticky);
contextual.hash("pecas-nariz");
const previousRoute=observer;
contextual.hash("pack-duo");
const currentRoute=observer, block=[...currentRoute.elements][0];
assert.equal(block.tagName,"p");
const visible=(obs,value)=>obs.callback([{target:block,isIntersecting:value}],obs);
visible(currentRoute,false); visible(currentRoute,true); visible(previousRoute,false);
assert.equal(contextual.fixture.sticky[0].dataset.freckleType,"pack_duo");
visible(currentRoute,false);
assert.deepEqual(contactSnapshot(contextual.fixture.sticky),plainSticky);
assert.equal(contextual.events().length,0);
const contextualVideo=createPage({url:frecklesUrl,fixture:contactFixture,observer:TestObserver,inline:true});
contextualVideo.choose("granted");
const watchVideo=observer;
assert([...watchVideo.elements].some(e=>e.name==="video"));
watchVideo.show(0.1);
assert.equal(contextualVideo.events().length,0);
watchVideo.show(1); watchVideo.show(1);
assert.equal(contextualVideo.events().filter(e=>e[1]==="view_results").length,1);
contextualVideo.reopen(); contextualVideo.choose("denied");
assert.equal(watchVideo.elements.size,0);

// SMP: la referencia estática funciona sin scripts. Con JS cambia el origen, no la tarifa.
const smpTargets = {
  entradas:"smp_entradas", coronilla:"smp_coronilla", densidad:"smp_densidad", "efecto-rapado":"smp_rapado",
  cicatrices:"smp_cicatrices", "cicatrices-fue":"smp_cicatrices", "cicatriz-fut":"smp_cicatrices",
  "post-injerto":"smp_post_injerto", mantenimiento:"smp_mantenimiento", "densidad-femenina":"smp_mujer",
  "micropigmentacion-femenina":"smp_mujer", "micropigmentacion-masculina":"smp_hombre"
};
const smpPages = [
  ["tratamientos/micropigmentacion-capilar-barcelona.html","barcelona","valoracion_capilar"],
  ["tratamientos/micropigmentacion-capilar-granollers.html","granollers","valoracion_capilar"],
  ["guias/micropigmentacion-capilar-mujer-densidad-entradas.html","sin-especificar","smp_mujer"],
  ["guias/micropigmentacion-capilar-precio-duracion-sesiones.html","sin-especificar","valoracion_capilar"]
];
for(const [file,city,defaultType] of smpPages) {
  const url="https://nohuska.com/"+file;
  const options={url,fixture:contactFixture,inline:true,referrer:"https://chatgpt.com/"};
  const page=createPage(options), {sticky,wa,tel}=page.fixture;
  const contacts=[...wa,...tel], fixed=contacts.filter(a=>!sticky.includes(a));
  assert.equal(sticky.length,6,file);
  const baseline=contactSnapshot(sticky), untouched=contactSnapshot(fixed);
  const direct=createPage({...options,referrer:""}).fixture;
  page.choose("denied");
  contacts.forEach(a=>a.click());
  assert.equal(page.events().length,0);
  assert.equal(page.window.sessionStorage.writes,0);
  page.reopen(); page.choose("granted");
  function checkContact(a,type,service,cityOverride=city) {
    const call=a.href.startsWith("tel:");
    if(call)assert.equal(a.href,"tel:+34624011715");
    else {
      assert.equal(new URL(a.href).pathname,"/34624011715");
      assert.equal(paramsOf(a).split("Referencia: ").length,2);
      assert.ok(paramsOf(a).endsWith("WEB-"+service.toUpperCase()+"-"+cityOverride.toUpperCase()+"-CHATGPT"),paramsOf(a));
    }
    const count=page.events().length;
    a.click();
    const events=Array.from(page.events().slice(count));
    const booking=!call && a.dataset.contactIntent==="appointment";
    assert.deepEqual(events.map(e=>e[1]),call?["click_call"]:booking?["click_whatsapp","booking_start"]:["click_whatsapp"]);
    for (const [,,data] of events) {
      assert.equal(data.smp_type,type);
      assert.equal(data.service,service);
      assert.equal(data.location,cityOverride);
      assert.equal(data.smp_market,cityOverride==="sin-especificar"?undefined:"smp_"+cityOverride);
      assert.equal(data.contact_intent,a.dataset.contactIntent);
      assert.equal(data.source,"chatgpt");
      assert.doesNotMatch(JSON.stringify(data),/Referencia:|disponibilidad|wa\.me|34624011715|freckle_type|brow_type|extension_type/);
    }
  }
  for(const [i,a] of wa.entries()) {
    assert.equal(paramsOf(a),paramsOf(direct.wa[i]).replace("DIRECTO-O-DESCONOCIDO","CHATGPT"));
  }
  for(const a of contacts) {
    const type=sticky.includes(a)?defaultType:a.dataset.smpType;
    assert.ok(type);
    const bcnLink=["carta-barcelona","directo-densidad-guia"].includes(a.dataset.ctaPosition);
    checkContact(a,type,a.dataset.service,bcnLink?"barcelona":city);
  }
  const targets=city==="barcelona" ? {...smpTargets,"valoracion-densidad-femenina":"smp_mujer"} : smpTargets;
  for(const [hash,type] of Object.entries(targets)) {
    page.hash(hash);
    assert.deepEqual(contactSnapshot(fixed),untouched);
    if(city==="sin-especificar") {
      assert.deepEqual(contactSnapshot(sticky),baseline);
      continue;
    }
    const initial=createPage({...options,url:url+"#"+hash});
    assert.deepEqual(contactSnapshot(sticky),contactSnapshot(initial.fixture.sticky));
    const target=hash==="valoracion-densidad-femenina" ? page.document.getElementById(hash)
      : wa.find(a=>a.dataset.smpTarget===(hash==="densidad-femenina"?"micropigmentacion-femenina":hash));
    assert.ok(target && page.document.getElementById(hash),url+"#"+hash);
    assert.equal(target.dataset.smpType,type);
    assert.equal(target.dataset.contactIntent,"valuation");
    for(const a of sticky) {
      if (!a.href.startsWith("tel:")) {
        assert.equal(a.href,target.href);
        assert.equal(a.dataset.contactIntent,"valuation");
      }
      checkContact(a,type,target.dataset.service);
    }
  }
  for(const hash of ["precios","private-value",""]) {
    page.hash(hash);
    assert.deepEqual(contactSnapshot(sticky),baseline);
  }
  page.reopen(); page.choose("denied");
  const count=page.events().length;
  page.hash("cicatrices-fue"); sticky.forEach(a=>a.click());
  assert.equal(page.events().length,count);
  if(city==="sin-especificar")continue;
  const watched=createPage({...options,observer:TestObserver,consent:"denied"});
  watched.hash("cicatrices-fue");
  const obs=observer;
  assert.ok(obs.elements.has(watched.document.getElementById("cicatrices-fue")));
  obs.show(1);
  assert.equal(watched.fixture.sticky[0].dataset.service,"cicatrices-fue");
  obs.callback([{isIntersecting:false}],obs);
  assert.deepEqual(contactSnapshot(watched.fixture.sticky),baseline);
}
const smpExample={smpType:"smp_entradas",smpLocation:"barcelona",service:"capilar-entradas",contactIntent:"valuation"};
const smpUrl="https://nohuska.com/"+smpPages[0][0];
const customRef="Hola.\n\nReferencia: WEB-CAPILAR-ENTRADAS-BARCELONA-ORIGEN-PREVIO";
for(const [url,waData] of [[smpUrl,{...smpExample,smpType:"private-value"}],[smpUrl,{...smpExample,smpLocation:"private-value"}],
  [frecklesUrl,smpExample],[smpUrl,{}]]) {
  const page=createPage({url,waData,message:customRef,consent:"granted",referrer:"https://chatgpt.com/"});
  page.wa.click();
  assert.equal(paramsOf(page.wa),customRef);
  assert.doesNotMatch(JSON.stringify(page.events()),/private-value|smp_type|smp_market/);
}
const qaSmp=createPage({url:smpUrl+"?utm_source=internal-test&utm_medium=qa&utm_campaign=whatsapp-qa-20261022",
  waData:smpExample,message:customRef,consent:"granted"});
qaSmp.wa.click();
assert.equal(paramsOf(qaSmp.wa),customRef);
assert.equal(qaSmp.events().length,1);
assert.ok(qaSmp.events()[0][2].test_event && qaSmp.events()[0][2].debug_mode);

// Una ciudad elegida en el CTA prevalece aunque la ficha y su ubicación por defecto sean otras.
for (const [file,studioCity,details,segment] of [
  ["tratamientos/cejas-granollers.html","barcelona",{service:"diseno-cejas"},{}],
  ["tratamientos/micropigmentacion-labios-barcelona.html","granollers",{service:"lip-blush"},{}],
  ["guias/micropigmentacion-labios-curacion-cuidados.html","sin-especificar",{service:"labios"},{}],
  ["tratamientos/freckles-barcelona.html","granollers",fixedFreckles,{freckle_type:"pack_duo"}],
  [smpPages[0][0],"granollers",smpExample,{smp_type:"smp_entradas",smp_market:"smp_granollers"}],
  [smpPages[0][0],"sin-especificar",smpExample,{smp_type:"smp_entradas"}]
]) {
  const data={...details,studioCity,contactIntent:"appointment",fixedConsultation:""};
  const prefix="Consulta.\n\nReferencia: WEB-"+details.service.toUpperCase()+"-"+studioCity.toUpperCase()+"-";
  const page=createPage({url:"https://nohuska.com/"+file,inline:true,referrer:"https://chatgpt.com/",
    waData:data,phoneData:{...details,studioCity},message:prefix+"DIRECTO-O-DESCONOCIDO"});
  assert.equal(paramsOf(page.wa),prefix+"CHATGPT");
  assert.equal(page.phone.href,"tel:+34624011715");
  page.choose("denied");
  page.wa.click(); page.phone.click();
  assert.equal(page.events().length,0);
  page.reopen(); page.choose("granted");
  page.wa.click(); page.phone.click();
  assert.deepEqual(Array.from(page.events(),e=>e[1]),["click_whatsapp","booking_start","click_call"]);
  for(const [,,event] of page.events()) {
    assert.equal(event.service,details.service);
    assert.equal(event.location,studioCity);
    assert.equal(event.source,"chatgpt");
    for (const k of ["smp_type","smp_market","freckle_type"])assert.equal(event[k],segment[k]);
  }
  page.reopen(); page.choose("denied");
  page.wa.click(); page.phone.click();
  assert.equal(page.events().length,3);
}
for(const studioCity of ["ciudad-no-real","dato@example.invalid","barcelona-1234","__proto__",""]) {
  const page=createPage({consent:"granted",waData:{studioCity},phoneData:{studioCity},referrer:"https://chatgpt.com/"});
  page.wa.click(); page.phone.click();
  assert.ok(page.events().every(e=>e[2].location==="granollers"));
  assert.match(paramsOf(page.wa),/-GRANOLLERS-CHATGPT$/);
  assert.doesNotMatch(JSON.stringify(page.window.dataLayer),/ciudad-no-real|dato@|barcelona-1234|__proto__/);
}
const preservedCity=createPage({waData:{studioCity:"barcelona"},message:customRef,referrer:"https://chatgpt.com/"});
assert.equal(paramsOf(preservedCity.wa),customRef);

const extensionsUrl = "https://nohuska.com/tratamientos/extensiones-pestanas-granollers.html";
const extensionOptions = [
  ["extensiones-pelo-a-pelo", {}, "pelo_a_pelo", "extensiones_pelo_a_pelo"],
  ["extensiones-volumen", {}, "volumen", "extensiones_volumen"],
  ["extensiones-pestanas", {id:"opcion-relleno"}, "relleno", "relleno_extensiones"],
  ["extensiones-pestanas", {textContent:"Retirada de extensiones · 15 €"}, "retirada", "retirada_extensiones"]
];
for (const [service, option, modality, type] of extensionOptions) {
  const page = createPage({browSelector:true,inline:true,url:extensionsUrl});
  const select = page.document.getElementById("consultation-choice");
  select.value = page.wa.dataset.service = service;
  select.options = [option];
  select.selectedIndex = 0;
  page.wa.dataset.contactIntent = "appointment";
  const act = () => { select.listeners.change.forEach(fn=>fn()); page.wa.click(); page.phone.click(); };
  page.run(); act(); page.choose("denied"); act();
  assert.equal(page.events().length,0);
  page.reopen(); page.choose("granted"); act();
  page.wa.dataset.contactIntent = "valuation";
  page.wa.click();
  page.wa.dataset.fixedConsultation = "";
  page.wa.dataset.extensionType = "valoracion_extensiones";
  page.wa.click();
  page.reopen(); page.choose("denied"); act();
  assert.deepEqual(Array.from(page.events(),e=>[e[1],e[2].service,e[2].modality,e[2].extension_type]),[
    ...["select_service","click_whatsapp","booking_start","click_call","click_whatsapp"].map(event=>[event,service,modality,type]),
    ["click_whatsapp",service,undefined,"valoracion_extensiones"]
  ]);
}
for (const type of [...extensionOptions.map(row=>row[3]), "extensiones_primera_puesta","extensiones_natural","extensiones_fox_eye","extensiones_cat_eye","extensiones_anime","extensiones_medusa", "valoracion_extensiones"]) {
  const page = createPage({inline:true,url:extensionsUrl});
  const intent = type === "valoracion_extensiones" ? "valuation" : "appointment";
  Object.assign(page.wa.dataset, {fixedConsultation:"",extensionType:type,contactIntent:intent});
  page.wa.click(); page.choose("denied"); page.wa.click();
  assert.equal(page.events().length,0);
  assert.equal(page.scripts().length,0);
  page.reopen(); page.choose("granted"); page.wa.click();
  page.reopen(); page.choose("denied"); page.wa.click();
  assert.deepEqual(Array.from(page.events(),e=>[e[1],e[2].extension_type,e[2].contact_intent]),
    (intent === "appointment" ? ["click_whatsapp","booking_start"] : ["click_whatsapp"]).map(name=>[name,type,intent]));
}
const extDefault = createPage({url:extensionsUrl,consent:"granted"});
extDefault.wa.dataset.contactIntent="appointment"; extDefault.wa.click(); extDefault.phone.click();
extDefault.wa.dataset.contactIntent="valuation"; extDefault.wa.click();
extDefault.wa.dataset.extensionType="unknown-private-value"; extDefault.wa.click();
assert.deepEqual(Array.from(extDefault.events(),e=>e[2].extension_type),
  [undefined,undefined,undefined,"valoracion_extensiones",undefined]);
assert.doesNotMatch(JSON.stringify(extDefault.window.dataLayer),/unknown-private-value/);
for (const [rateId, type] of [
  ["relleno","relleno_extensiones"], ["primera-puesta","extensiones_primera_puesta"],
  ["lifting-con-tinte",undefined], ["lifting-sin-tinte",undefined], ["tinte-pestanas",undefined], ["korean-gaze",undefined]
]) {
  const page = createPage({inline:true,url:"https://nohuska.com/tratamientos/pestanas-granollers.html"});
  Object.assign(page.wa.dataset,{rateId,service:rateId,contactIntent:"appointment",fixedConsultation:""});
  page.choose("denied"); page.wa.click(); page.phone.click();
  assert.equal(page.events().length,0);
  page.reopen(); page.choose("granted"); page.wa.click(); page.phone.click();
  assert.deepEqual(Array.from(page.events(),e=>[e[1],e[2].extension_type]),[
    ["click_whatsapp",type],["booking_start",type],["click_call",undefined]
  ]);
}
const mixedGuide = createPage({consent:"granted",url:"https://nohuska.com/guias/lifting-o-extensiones-pestanas.html"});
Object.assign(mixedGuide.wa.dataset,{contactIntent:"valuation",service:"extensiones-pestanas"});
mixedGuide.wa.click(); mixedGuide.phone.click();
assert.ok(mixedGuide.events().every(e=>!("extension_type" in e[2])));
const extQa = createPage({consent:"granted",url:extensionsUrl+"?utm_source=internal-test&utm_medium=qa&utm_campaign=whatsapp-qa-20261022"});
Object.assign(extQa.wa.dataset,{fixedConsultation:"",extensionType:"extensiones_natural",contactIntent:"appointment"});
extQa.wa.click();
assert.ok(extQa.events().every(e=>e[2].test_event && e[2].debug_mode && e[2].extension_type==="extensiones_natural"));
for (const [id, modality] of [["opcion-lifting-con-tinte","con_tinte_vegano"],["opcion-lifting-sin-tinte","sin_tinte"]]) {
  const page = createPage({browSelector:true,inline:true});
  const select = page.document.getElementById("consultation-choice");
  select.value = page.wa.dataset.service = "lifting-pestanas";
  select.selectedIndex = 0;
  select.options = [{id}];
  const change = () => select.listeners.change.forEach(fn => fn());
  change();page.wa.click();
  assert.equal(page.events().length,0);
  page.choose("granted");
  change();page.wa.dataset.contactIntent="valuation";page.wa.click();page.phone.click();
  page.wa.dataset.contactIntent="appointment";page.wa.click();
  page.reopen();page.choose("denied");change();page.phone.click();
  assert.deepEqual(Array.from(page.events(),e=>e[1]),["select_service","click_whatsapp","click_call","click_whatsapp","booking_start"]);
  assert.ok(page.events().every(e=>e[2].service==="lifting-pestanas"&&e[2].modality===modality));
  assert.ok(page.events().every(e=>!("extension_type" in e[2])));
  assert.equal(page.events()[1][2].contact_intent,"valuation");
}
const gazePage=createPage({consent:"granted",url:"https://nohuska.com/tratamientos/nohuska-korean-gaze-granollers.html"});
gazePage.wa.click();gazePage.phone.click();
assert.ok(gazePage.events().every(e=>e[2].service==="korean-gaze"));
const naturalBrow = createPage({ consent: "granted", url: "https://nohuska.com/tratamientos/nohuska-natural-brow-granollers.html" });
naturalBrow.wa.click();
assert.equal(naturalBrow.events()[0][2].service, "nohuska-brow", "Keep historical Natural Brow code");
const spoofed = createPage({ consent: "granted", referrer: "https://google.es.attacker.example/?instagram.com" });
spoofed.wa.click();
assert.equal(spoofed.events()[0][2].source, "referencia-web");
for (const [referrer, expected] of [
  ["https://maps.google.com/", "google-maps"],
  ["https://www.google.es/maps/place/visita-privada?dato=privado", "google-maps"],
  ["https://www.google.com/", "google-organico"],
  ["https://www.google.es/search?q=maps", "google-organico"],
  ["https://www.google.com/maps-extra", "google-organico"],
  ["https://maps.google.com.example.org/maps", "referencia-web"]
]) {
  const page = createPage({ consent: "granted", referrer });
  page.wa.click();
  const message = new URL(page.wa.href).searchParams.get("text");
  assert.equal(page.events()[0][2].source, expected, referrer);
  assert.equal(page.events()[0][2].campaign, "sin-campana", "A Maps referrer does not prove a Business Profile campaign");
  assert.ok(message.endsWith("-" + expected.toUpperCase()));
  assert.doesNotMatch(message + JSON.stringify(page.window.dataLayer), /visita-privada|dato=privado/);
  const next = createPage({ consent: "granted", referrer: "https://nohuska.com/", session: page.window.sessionStorage.values });
  assert.equal(next.wa.dataset.source, expected);
}
const mapsOptOut = createPage({ consent: "denied", referrer: "https://maps.google.com/" });
mapsOptOut.wa.click();
assert.equal(mapsOptOut.events().length, 0);
assert.equal(mapsOptOut.window.sessionStorage.writes, 0);
const existingReference = createPage({ message: "Hola\n\nReferencia: WEB-CAPILAR-HERO", consent: "granted" });
assert.equal((new URL(existingReference.wa.href).searchParams.get("text").match(/Referencia:/g) || []).length, 1);
const qa = createPage({ consent: "granted", url: "https://nohuska.com/?utm_source=internal-test&utm_medium=qa&utm_campaign=whatsapp-qa-20261022" });
qa.wa.click();
assert.equal(qa.events()[0][2].source, "internal-test-qa");
assert.equal(qa.events()[0][2].campaign, "whatsapp-qa-20261022");
assert.equal(qa.events()[0][2].debug_mode, true);
assert.equal(qa.events()[0][2].test_event, true);
assert.equal(qa.window.dataLayer.find(entry => entry[0] === "config")[2].debug_mode, true);
for (const page of [granted, denied, blocked, privateUtm, continued, internalUnknown, spoofed, existingReference]) {
  assert.ok(page.events().every(event => !["generate_lead", "nohuska_lead"].includes(event[1])));
}
for (const [alias, canonical] of [["lifting-coreano", "lifting-pestanas"], ["natural-brow", "nohuska-brow"]]) {
  const page = createPage({ consent: "granted", waService: alias, phoneService: alias });
  page.wa.click();
  page.phone.click();
  assert.equal(page.wa.dataset.service, canonical);
  assert.ok(page.events().every(event => event[2].service === canonical));
  assert.ok(new URL(page.wa.href).searchParams.get("text").includes("WEB-" + canonical.toUpperCase() + "-"));
  const historical = "Hola\n\nReferencia: WEB-" + alias.toUpperCase() + "-GRANOLLERS-DIRECTO";
  const old = createPage({ waService: alias, message: historical });
  assert.equal(new URL(old.wa.href).searchParams.get("text"), historical);
}
for (const [source, hosts] of [
  ["chatgpt", ["chatgpt.com", "www.chatgpt.com"]],
  ["gemini", ["gemini.google.com"]],
  ["perplexity", ["perplexity.ai", "www.perplexity.ai"]],
  ["copilot", ["copilot.microsoft.com", "copilot.com"]],
  ["claude", ["claude.ai"]]
]) {
  for (const utmSource of [source, ...hosts]) {
    const page = createPage({ consent: "granted", url: "https://nohuska.com/?utm_source=" + utmSource + "&utm_medium=referral" });
    page.wa.click();
    assert.equal(page.events()[0][2].source, source + "-referral");
    assert.equal(page.window.dataLayer.find(event => event[0] === "config")[2].campaign_source, source);
    const next = createPage({ consent: "granted", referrer: "https://nohuska.com/", session: page.window.sessionStorage.values });
    next.wa.click();
    assert.equal(next.events()[0][2].source, source + "-referral", "Keep AI attribution through internal navigation");
  }
  for (const host of hosts) {
    const page = createPage({ consent: "granted", referrer: "https://" + host + "/private-conversation?prompt=private-prompt" });
    page.wa.click();
    assert.equal(page.events()[0][2].source, source);
    assert.match(new URL(page.wa.href).searchParams.get("text"), new RegExp("GRANOLLERS-" + source.toUpperCase() + "$"));
    assert.doesNotMatch(JSON.stringify(page.window.dataLayer) + page.wa.href, /private-conversation|private-prompt/);
    assert.deepEqual(Array.from(page.events(), event => event[1]), ["click_whatsapp"], "An AI click is not a lead or booking");
    const next = createPage({ consent: "granted", referrer: "https://nohuska.com/", session: page.window.sessionStorage.values });
    next.wa.click();
    assert.equal(next.events()[0][2].source, source);
    const fake = createPage({ consent: "granted", referrer: "https://" + host + ".attacker.example/" });
    fake.wa.click();
    assert.equal(fake.events()[0][2].source, "referencia-web", "An AI name inside a foreign hostname is not a match");
    const fakeUtm = createPage({ consent: "granted", url: "https://nohuska.com/?utm_source=" + host + ".attacker.example" });
    fakeUtm.wa.click();
    assert.equal(fakeUtm.events()[0][2].source, "campana-otra");
    const retained = createPage({ consent: "granted", referrer: "https://" + host + "/", session: { nohuska_source: "google-organic" } });
    retained.wa.click();
    assert.equal(retained.events()[0][2].source, "google-organic", "Keep the existing session attribution priority");
    for (const consent of [undefined, "denied"]) {
      const deniedAi = createPage({ consent, referrer: "https://" + host + "/", url: "https://nohuska.com/?utm_source=" + source + "&utm_medium=referral" });
      deniedAi.wa.click();
      assert.equal(deniedAi.events().length, 0);assert.equal(deniedAi.scripts().length, 0);
      assert.equal(deniedAi.window.sessionStorage.reads, 0);assert.equal(deniedAi.window.sessionStorage.writes, 0);
    }
  }
}
for (const blockLocal of [false, true]) {
  const page = createPage({ inline: true, prototypeConsent: "granted", blockLocal });
  const banner = page.document.getElementById("nohuska-cookie-banner");
  assert.equal(banner.hidden, false, "Prototype permission did not authorize Analytics");
  assert.equal(page.scripts().length, 0);
  page.choose("denied"); page.wa.click();
  assert.equal(banner.hidden, true); assert.equal(page.events().length, 0);
  page.reopen(); assert.equal(banner.hidden, false);
  page.choose("granted"); page.wa.click();
  assert.equal(page.scripts().length, 1); assert.equal(page.events().length, 1);
  page.reopen(); page.choose("granted");
  assert.equal(page.scripts().length, 1, "Only one Analytics script");
  page.reopen(); page.choose("denied"); page.wa.click();
  assert.equal(page.events().length, 1, "No contact events after withdrawal");
  assert.equal(page.window["ga-disable-G-EV7CGL8W75"], true);
  assert.equal(page.document.getElementById("nohuska-cookie-banner"), banner, "Keep the redesign banner");
}
for (const consent of ["granted", "denied"]) {
  const page = createPage({ inline: true, consent });
  assert.equal(page.document.getElementById("nohuska-cookie-banner").hidden, true);
  assert.equal(page.scripts().length, consent === "granted" ? 1 : 0);
}
// Pruebas sin tráfico: cada audiencia conserva una única señal y el consentimiento.
for(const [page,service,audience,intent,events] of [
  ['formacion','academy-nanoblading','student',undefined,['click_academy_whatsapp','click_academy_call']],
  ['nohuska-partners','partners','b2b','partnership',['click_partner_whatsapp','click_partner_call']],
  ['tratamientos/nohuska-men-granollers','men-facial','men','appointment',['click_whatsapp','booking_start','click_call']]
]){
  const t=createPage({url:'https://nohuska.com/'+page+'.html',inline:true,waService:service,
    waData:{contactIntent:intent,studioCity:'barcelona'},phoneData:{contactIntent:intent,studioCity:'barcelona'}});
  const act=()=>{t.wa.click();t.phone.click();};
  t.run();act();t.choose('denied');act();assert.equal(t.events().length,0);
  t.reopen();t.choose('granted');act();t.reopen();t.choose('denied');act();
  assert.deepEqual(Array.from(t.events(),e=>e[1]),events);
  for(const [,name,payload] of t.events()){
    assert.equal(payload.audience,audience,name);
    assert.equal(payload.location,{men:'barcelona',b2b:'sin-especificar',student:'granollers'}[audience]);
    assert(!JSON.stringify(payload).includes('wa.me'));
  }
}
console.log("PASS: contact events, shared inline/legacy consent, rejection, withdrawal, blocked storage, AI attribution and WhatsApp references.");
