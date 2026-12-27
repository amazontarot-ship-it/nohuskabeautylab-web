"use strict";
// DOM local, sin navegador, solicitudes de red ni mensajes a clientes.
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const createPage = require("./test_contact_tracking.cjs");
const base = "https://nohuska.com/";
const branch = {barcelona:"Provença, 238, bajos 2", granollers:"Sant Esteve, 40"};
const consult = "Hola, Nohuska. Quiero una valoración en Granollers o Barcelona ciudad.";
const text = link => new URL(link.href).searchParams.get("text");
const reserve = message => "https://wa.me/34624011715?text=" + encodeURIComponent(message);

for (const consent of ["denied", "granted"]) {
  const options = {
    url: base + "contacto.html?utm_source=google&utm_medium=organic&utm_campaign=control",
    sede: "compartida", consent,
    message: consult + "\n\nReferencia: WEB-CONSULTA-SIN-ESPECIFICAR-DIRECTO-O-DESCONOCIDO",
    waData: {service:"consulta",studioCity:"sin-especificar",contactIntent:"appointment"},
    phoneData: {studioCity:"sin-especificar"}
  };
  const page = createPage(options);
  const check = (p, city) => {
    const message = text(p.wa);
    assert.equal(message.split("Referencia:").length, 2, message);
    assert(message.endsWith("WEB-CONSULTA-" + city.toUpperCase() + "-GOOGLE-ORGANIC-CAMPANA-OTRA"), message);
    if (branch[city]) {
      assert(message.includes(branch[city]), message);
      assert(!message.includes(city === "barcelona" ? "Granollers" : "Barcelona"), message);
    } else assert(message.startsWith(consult), message);
    assert.equal(p.phone.href, "tel:+34624011715");
    const start = p.events().length;
    p.wa.click();
    p.phone.click();
    const events = p.events().slice(start);
    if (consent === "denied") {
      assert.equal(events.length, 0);
      assert.equal(p.scripts().length, 0);
    } else {
      assert.deepEqual(Array.from(events, e=>e[1]), ["click_whatsapp", "booking_start", "click_call"]);
      for (const event of events) assert.equal(event[2].location, city);
    }
  };
  check(page, "sin-especificar");
  page.hash("cita-barcelona");
  check(page, "barcelona");
  page.hash("tratamientos");
  const saved = page.window.location.href;
  assert.equal(new URL(saved).searchParams.get("sede"), "barcelona");
  check(createPage({...options, url:saved}), "barcelona");
  page.hash("cita-granollers");
  check(page, "granollers");
  const next = page.window.location.href;
  page.navigate(saved, "popstate");
  check(page, "barcelona");
  page.navigate(next, "pageshow");
  check(page, "granollers");
  page.navigate(options.url + "&sede=otra", "popstate");
  check(page, "sin-especificar");
}

for (const city of Object.keys(branch)) {
  const opposite = city === "barcelona" ? "granollers" : "barcelona";
  const direct = createPage({
    consent:"granted", sede:city, referrer:"https://chatgpt.com/",
    url:base + "tratamientos/pestanas-" + city + ".html?sede=" + opposite + "#cita-" + opposite
  });
  direct.wa.click();
  assert.equal(direct.events()[0][2].location, city);
  assert(text(direct.wa).endsWith("-" + city.toUpperCase() + "-CHATGPT"));
  const shared = createPage({
    url:base + "smile.html?sede=" + city, sede:"compartida", consent:"granted",
    fixture(Element) {
      const rate = new Element("a", reserve("Diamond Touch"));
      const tile = new Element("span"), label = new Element("span"), toggle = new Element("a");
      rate.querySelector = s => s === ".pack-price" ? tile : null;
      rate.dataset = {
        service:"diamond-touch", studioCity:"sin-especificar",
        priceBarcelona:"45 €",priceGranollers:"55 €",
        hrefBarcelona:reserve("Diamond Touch (45 €) en Barcelona ciudad."),
        hrefGranollers:reserve("Diamond Touch (55 €) en Granollers.")
      };
      const fixed = new Element("a", reserve("Cita en " + opposite));
      fixed.dataset = {service:"smile",studioCity:opposite};
      const menu = new Element("a", "/tratamientos/cejas-granollers.html");
      menu.dataset = {hrefBarcelona:"/bcn", hrefGranollers:"/gra"};
      const change = new Element("a", "/otra-sede");
      change.dataset = {...menu.dataset, cambioSede:opposite};
      return {rate,tile,label,toggle,fixed,menu,change,wa:[rate,fixed],tel:[],sticky:[],
        query:s=>s==="[data-smile-city]"?label:s==="[data-smile-switch]"?toggle:null};
    }
  });
  const {rate, tile, label, toggle, fixed, menu, change} = shared.fixture;
  assert.equal(menu.href, city === "barcelona" ? "/bcn" : "/gra");
  assert.equal(change.href, "/otra-sede");
  assert.equal(tile.textContent,city==="barcelona"?"45 €":"55 €");
  assert(text(rate).includes(tile.textContent) && text(rate).includes("-" + city.toUpperCase() + "-"));
  assert(label.textContent.toLowerCase().includes(city));
  assert.equal(toggle.href,"#cita-"+opposite);
  shared.hash("cita-"+opposite);
  assert.equal(tile.textContent,opposite==="barcelona"?"45 €":"55 €");
  assert(text(rate).includes(tile.textContent));
  shared.hash("cita-"+city);
  assert.equal(rate.dataset.studioCity, city);
  assert(text(fixed).includes("Cita en " + opposite));
  fixed.click();
  assert.equal(shared.events()[0][2].location, opposite);
  shared.navigate(base + "smile.html", "popstate");
  assert.equal(menu.href, "/tratamientos/cejas-granollers.html");
  assert(text(rate).includes("-SIN-ESPECIFICAR-"));
}

const legacy = fs.readFileSync(path.join(__dirname, "../assets/rediseno/js/legacy-links.js"), "utf8");
function bookmark(hash, city) {
  let target;
  const location = {hash, search:"?sede="+city+"&utm_source=ig&utm_campaign=cejas&extra=no",replace:t=>{target=t}};
  vm.runInNewContext(legacy, {location, URLSearchParams, addEventListener(){}});
  return target;
}
assert.equal(bookmark("#capillary-title","barcelona"),"tratamientos/micropigmentacion-capilar-barcelona.html?utm_source=ig&utm_campaign=cejas");
assert.equal(bookmark("#valoracion-capilar","granollers"),"tratamientos/micropigmentacion-capilar-granollers.html?utm_source=ig&utm_campaign=cejas");
assert.equal(bookmark("#nohuska","barcelona"),"valentina.html?sede=barcelona&utm_source=ig&utm_campaign=cejas#quien-soy");
assert.equal(bookmark("#navlinks","granollers"),"#main-nav");
assert.equal(bookmark("#constructor","granollers"),undefined);
{
  const location = {search:"?sede=barcelona"};
  const link = {href:"/", dataset:{hrefBarcelona:"/barcelona.html", hrefGranollers:"/index.html?sede=granollers"}};
  const events = {};
  const document = {currentScript:{hasAttribute:name=>name==="data-retorno-sede"},querySelectorAll:()=>[link]};
  vm.runInNewContext(legacy, {document, location, URLSearchParams, addEventListener:(name,fn)=>{events[name]=fn;}});
  assert.equal(link.href, link.dataset.hrefBarcelona);
  location.search = "?sede=granollers"; events.pageshow();
  assert.equal(link.href, link.dataset.hrefGranollers);
  location.search = "?sede=otra"; events.popstate();
  assert.equal(link.href, "/");
}
{
  const site = fs.readFileSync(path.join(__dirname, "../assets/rediseno/js/site.js"), "utf8");
  const events = {}, label = {textContent:"Mapa de Granollers"};
  const button = {addEventListener:(name,fn)=>{events[name]=fn;},closest:()=>box};
  const box = {childNodes:[button],replaceChildren(...nodes) { this.childNodes = nodes; }};
  const window = {addEventListener:(name,fn)=>{events[name]=fn;}};
  const document = {
    documentElement:{classList:{add(){}}}, addEventListener(){},
    querySelectorAll:selector=>selector==="[data-map-load]"?[button]:[],
    querySelector:selector=>selector==="[data-map-title]"?label:null,
    createElement:()=>({style:{}})
  };
  vm.runInNewContext(site, {document,window,matchMedia:()=>({addEventListener(){}})});
  for (const city of ["barcelona","granollers"]) {
    events["nohuska:sede"]({detail:city});
    assert.equal(label.textContent.toLowerCase(), "mapa de " + city);
    assert.equal(box.childNodes[0],button,"No iframe before explicit click, including after switching city");
    events.click();
    const url = new URL(box.childNodes[0].src);
    assert.equal(url.origin,"https://www.google.com");
    assert(url.searchParams.get("q").toLowerCase().includes(city));
  }
}
console.log("PASS: sede explícita y compartida, menús, Smile, mapas, enlaces fijos, teléfono, consentimiento, historial y marcadores antiguos.");

const htmlFiles = ["", "tratamientos/", "guias/", "pecas/"].flatMap(dir =>
  fs.readdirSync(path.join(__dirname, "..", dir)).filter(file=>file.endsWith(".html")).map(file=>dir+file)
);
let pages = 0, contacts = 0, links = 0, expectedContacts = 0;
for (const file of htmlFiles) {
  const html = fs.readFileSync(path.join(__dirname, "..", file), "utf8");
  const sede = html.match(/<body\b[^>]*data-sede="([^"]+)"/)?.[1];
  assert(sede === "compartida" || branch[sede], file);
  if (["404.html", "aviso-legal.html", "privacidad.html"].includes(file)) {
    assert.match(html, /<script\b[^>]*\bdata-retorno-sede\b[^>]*src="\/assets\/rediseno\/js\/legacy-links\.js/);
    assert.doesNotMatch(html, /nohuska-conversiones\.js/);
    continue;
  }
  assert.match(html, /<script\b[^>]*src="[^"]*nohuska-conversiones\.js/, file);
  if (file === "tratamientos/nohuska-men-granollers.html") continue; // Men: test_iris_journey.cjs
  const fixture = (Element, location) => {
    const anchors = [];
    for (const [tag, href] of html.matchAll(/<a\b[^>]*?\shref="([^"]*)"[^>]*>/g)) {
      const link = new Element("a", new URL(href.replaceAll("&amp;", "&"),location).href);
      for (const [,k,v] of tag.matchAll(/ data-([\w-]+)="([^"]*)"/g)) {
        link.dataset[k.replace(/-([a-z])/g, (_,c)=>c.toUpperCase())] = v.replaceAll("&amp;", "&");
      }
      if (file==="smile.html" && link.dataset.rateId) {
        const price = new Element("span");
        link.querySelector = s => s===".pack-price" ? price : null;
      }
      anchors.push({link, original:link.href, data:{...link.dataset}});
    }
    const names = prefix => anchors.map(a=>a.link).filter(link=>link.href.startsWith(prefix));
    return {anchors,wa:names("https://wa.me/34624011715"),tel:names("tel:"),query:()=>null,sticky:[]};
  };
  const shared = sede === "compartida";
  const separateAudience = /^(?:formacion|nohuska-partners|opina)\.html$/.test(file);
  if (!separateAudience) {
    const allContacts = html.match(/<a\b[^>]*\shref="(?:https:\/\/wa\.me|tel:)[^"]*"[^>]*>/g) || [];
    expectedContacts += allContacts.length * (shared ? 2 : 1);
  }
  const contrary = sede === "barcelona" ? "granollers" : "barcelona";
  const page = createPage({url:base+file+(shared?"":"?sede="+contrary), sede, consent:"granted", referrer:"https://chatgpt.com/", fixture});
  pages++;
  for (const city of shared ? ["barcelona","granollers"] : [sede]) {
    if (shared) page.navigate(base+file+"?sede="+city, "popstate");
    for (const {link, original, data} of page.fixture.anchors) {
      const target = city === "barcelona" ? data.hrefBarcelona : data.hrefGranollers;
      if (!/^(?:https:\/\/wa\.me|tel:)/.test(original)) {
        if (target || data.cambioSede) {
          const expected = data.cambioSede ? original : target;
          assert.equal(new URL(link.href,base+file).href, new URL(expected,base+file).href, file);
          links++;
        }
        continue;
      }
      if (separateAudience) continue;
      const fixed = [data.studioCity,data.smpLocation,data.freckleLocation].find(c=>branch[c]);
      const choice = shared ? (target ? city : fixed || city) : data.cambioSede || city;
      if (original.startsWith("tel:")) assert.equal(link.href, "tel:+34624011715", file);
      else {
        const message = text(link);
        const info = file + ": " + message;
        if (shared && original.includes("WEB-SIGNATURE-FRECKLES-ESPANA-")) {
          assert.deepEqual(message.match(/\d+ €/g), [city === "barcelona" ? "199 €" : "190 €"],info);
          assert(!message.includes(city==="barcelona"?"Granollers":"Barcelona ciudad"),info);
        }
        if (file==="smile.html" && data.rateId) {
          const price=require("./tarifas.cjs").tarifa(city,data.rateId).price;
          assert.equal(link.querySelector(".pack-price").textContent,price,info);
          if (price!=="Tras valoración") assert(message.includes(price),info);
        }
        assert.equal(message.split("Referencia:").length, 2, info);
        assert(message.endsWith("-"+choice.toUpperCase()+"-CHATGPT"), info);
        assert(choice === "barcelona" ? /Barcelona/i.test(message.split("Referencia:")[0]) :
          /Granollers/i.test(message.split("Referencia:")[0]), info);
        assert(!message.includes(choice === "barcelona" ? "Sant Esteve" : "Provença"), info);
      }
      const start = page.events().length;
      link.click();
      assert.equal(page.events()[start]?.[2].location, choice, file+" "+original);
      contacts++;
    }
  }
}
assert.equal(contacts,expectedContacts,"Todos los contactos de clientes de las páginas incluidas");
assert.equal(pages,htmlFiles.length-4,"Todo el sitio salvo Men y tres páginas sin analítica");
assert(contacts >= 1168 && links > 2000, "Generar el HTML multisede antes de probar");
console.log("PASS: "+pages+" páginas, "+links+" destinos y "+contacts+" contactos simulados entre ambas sedes.");

// Probar también el cambio inverso: no basta con que una URL exista, el
// fragmento tiene que llevar a la misma técnica en la otra ciudad.
const multi = require("./multisede.cjs");
const read = f => fs.readFileSync(path.join(__dirname, "..", f),"utf8");
let switches=0, rates=0;
const expectedRoutes = {
  "micropigmentacion-cejas-granollers.html#nanoblading":"micropigmentacion-cejas-barcelona.html#nanoblading",
  "micropigmentacion-cejas-barcelona.html#nanoblading":"micropigmentacion-cejas-granollers.html#nanoblading",
  "micropigmentacion-cejas-barcelona.html#bcn-tecnica-mixta":"micropigmentacion-cejas-granollers.html#tecnica-mixta",
  "pestanas-barcelona.html#lifting-con-tinte":"lifting-pestanas-granollers.html#lifting-con-tinte",
  "pestanas-barcelona.html#volumen":"extensiones-pestanas-granollers.html#volumen",
  "limpieza-facial-barcelona.html#ritual":"limpieza-facial-coreana-granollers.html#ritual",
  "limpieza-facial-coreana-granollers.html#ritual":"limpieza-facial-barcelona.html#ritual",
  "nohuska-natural-brow-granollers.html#natural-brow-con-tinte":"laminado-cejas-barcelona.html#natural-brow-con-tinte",
  "laminado-cejas-barcelona.html#laminado-sin-tinte":"nohuska-natural-brow-granollers.html#laminado-sin-tinte"
};
for (const file of htmlFiles) {
  const html=read(file);
  const config=html.match(/<body\b[^>]*data-cambio-defecto="([^"]*)" data-cambio-anclas="([^"]*)"/);
  if (!config) continue;
  const bodyData={cambioDefecto:config[1],cambioAnclas:config[2].replaceAll("&amp;","&")};
  const sede=multi.ficha(file),other=sede==="barcelona"?"granollers":"barcelona";
  const fixture = Element => {
    const anchors=[...html.matchAll(/<a [^>]+data-cambio-tratamiento[^>]*>/g)].map(([tag])=>{
      assert(tag.includes('data-cambio-sede="'+other+'"'),file);
      const el=new Element("a",tag.match(/ href="([^"]+)"/)[1]);
      el.dataset.cambioTratamiento="";
      return el;
    });
    const choice=new Element("select");
    choice.options=[{id:"opcion-microblading",dataset:{}},{id:"opcion-nanoblading",dataset:{}}];
    return {anchors,choice,wa:[],tel:[],sticky:[],query:s=>s==="[data-consultation-choice]"?choice:null};
  };
  const p=createPage({url:base+file,fixture,sede,bodyData,consent:"denied"});
  const {anchors,choice}=p.fixture;
  assert(anchors.length>0,file);
  for(const [key,dest] of [["",bodyData.cambioDefecto],...new URLSearchParams(bodyData.cambioAnclas)]) {
    p.hash(key);
    for (const a of anchors) assert.equal(a.href,dest,file+"#"+key);
    const u=new URL(dest,base),target=u.pathname.slice(1);
    assert.equal(u.origin,"https://nohuska.com");
    assert.equal(u.searchParams.get("sede")||multi.ficha(target),other,file+"#"+key);
    if(u.hash)assert(read(target).includes('id="'+u.hash.slice(1)+'"'),dest);
    const src=file.slice("tratamientos/".length)+"#"+key;
    if(expectedRoutes[src]){
      assert.equal(dest,"/tratamientos/"+expectedRoutes[src],src);
      delete expectedRoutes[src];
    }
    if(file===multi.carta&&key.startsWith("tarifa-")){
      assert.equal(u.href,multi.destino("granollers",key.slice(7)),key);
      rates++;
    }
    switches++;
  }
  p.hash("https://example.org/");
  for (const a of anchors) assert.equal(a.href,bodyData.cambioDefecto);
  if(file==="tratamientos/micropigmentacion-cejas-granollers.html"){
    for (const [i,name] of ["microblading","nanoblading"].entries()){
      choice.selectedIndex=i;
      choice.value=name;
      choice.listeners.change.forEach(handler=>handler());
      assert(anchors[0].href.endsWith("micropigmentacion-cejas-barcelona.html#"+name));
    }
  }
  assert.equal(p.events().length,0);
}
assert.deepEqual(expectedRoutes,{});
assert.equal(rates,88);
console.log("PASS: "+switches+" cruces entre estudios, incluidas las "+rates+" tarifas de la carta de Barcelona.");
