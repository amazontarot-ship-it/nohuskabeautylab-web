'use strict';
// Post-Omega: use the already published rate rows and WhatsApp anchors. No new routes.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const site='https://nohuska.com/', wa='https://wa.me/34624011715?text=';
const cards={
  es:'tratamientos/carta-barcelona.html',
  ca:'ca/tractaments-preus-barcelona.html',
  en:'en/treatments-prices-barcelona.html'
};
const labels={
  es:'Pedir cita en Barcelona por WhatsApp',
  ca:'Demanar hora a Barcelona per WhatsApp',
  en:'Request an appointment in Barcelona via WhatsApp'
};
const json=/<script type="application\/ld\+json">([^]*?)<\/script>/;
const graph=h=>JSON.parse(h.match(json)[1])['@graph'];
const href=a=>a.match(/\bhref="([^"]+)"/)[1];
function edit(f,h){
  const lang=Object.keys(cards).find(k=>cards[k]===f);
  if(!lang)return h;
  const targets=new Set(h.match(/<a\b[^>]+>/g)
    .filter(a=>a.includes('data-service="consulta"')&&a.includes('data-studio-city="barcelona"')
       &&a.includes('data-contact-intent="appointment"')&&a.includes('href="'+wa))
    .map(href));
  assert.equal(targets.size,1,f);
  const [target]=targets;
  assert(new URL(target).searchParams.get('text').includes('WEB-CONSULTA-BARCELONA-'+lang.toUpperCase()+'-'));
  const raw=h.match(json)[1],data=JSON.parse(raw);
  const page=data['@graph'].find(n=>n['@type']==='WebPage');
  assert.equal(page.url,site+f);
  assert.equal(page.inLanguage,lang);
  assert.equal(page.contentLocation['@id'],site+'#barcelona');
  const action={'@type':'CommunicateAction',name:labels[lang],recipient:page.contentLocation,target};
  if(page.potentialAction)assert.deepEqual(page.potentialAction,action);
  page.potentialAction=action;
  if(page.dateModified<'2026-12-29')page.dateModified='2026-12-29';
  return h.replace(raw,()=>JSON.stringify(data));
}

function rows(h,lang){
  const catalog=graph(h).find(n=>n['@type']==='OfferCatalog');
  assert.equal(catalog.url,site+cards[lang]+'#precios');
  const rates=new Map();
  for(const entry of catalog.itemListElement){
    const s=entry.itemOffered||entry;
    const id=s.url.match(/^#tarifa-([a-z0-9-]+)$/)[1];
    const row=h.split('<li id="tarifa-'+id+'">')[1].split('</li>')[0];
    const link=row.match(/<a\b[^>]*data-rate-id="[^"]+"[^>]*>[^<]+<\/a>/)[0];
    assert(link.includes('data-rate-id="'+id+'"')&&link.includes('data-studio-city="barcelona"'),id);
    const target=href(link);
    const price=link.split('>')[1].split('<')[0];
    const msg=new URL(target).searchParams.get('text');
    assert(target.startsWith(wa)&&msg.includes('('+price+')')&&msg.includes('WEB-'+id.toUpperCase()+'-BARCELONA-'+lang.toUpperCase()+'-'),id);
    assert.equal(s.provider['@id'],site+'#barcelona');
    assert.equal(s.potentialAction['@type'],'CommunicateAction');
    assert.equal(s.potentialAction.target,target);
    rates.set(id,{url:new URL(s.url,catalog.url).href,target,price,name:s.name});
  }
  assert.equal(rates.size,88);
  return rates;
}

// Keep the specialist guides and Granollers destinations. Index the exact existing
// Barcelona anchors in each language, not an intermediary or a made-up checkout.
function directory(txt,rates,contact){
  const heading='## Reservas oficiales por sede · Cites · Appointments';
  const start='## Citas directas por especialidad y ciudad';
  if(txt.includes(heading))txt=txt.slice(0,txt.indexOf(heading))+txt.slice(txt.indexOf(start));
  assert(txt.includes(start));
  const lines=[heading,''];
  for(const city of ['Barcelona','Granollers']){
    const slug=city.toLowerCase(),addr=city==='Barcelona'?'Carrer de Provença, 238':'Avinguda Sant Esteve, 40';
    const links=Object.entries(cards).map(([lang,f])=>'['+lang.toUpperCase()+']('+site+f.replace('barcelona',slug)+'#precios)');
    const anchor=contact.match(/<a\b[^>]+>/g).find(a=>a.includes('id="cita-'+slug+'"'));
    const direct=href(anchor);
    assert(direct.startsWith(wa)&&new URL(direct).searchParams.get('text').includes('WEB-CONSULTA-'+slug.toUpperCase()+'-'));
    lines.push('- Nohuska '+city+' · '+addr+' · [Pedir cita por WhatsApp]('+direct+') · Tarifas y citas: '+links.join(' · '));
  }
  lines.push('','El precio de cada servicio abre el WhatsApp del estudio elegido. Cita previa, pendiente de confirmación.','');
  txt=txt.replace(start,lines.join('\n')+'\n'+start);
  const seen=new Set(),extra='retirada-extensiones';
  const key='## Precios de Nohuska y citas por especialidad';
  const tail='## Extensiones de pestañas · Nohuska Beauty Lab';
  const segment=txt.split(key)[1].split(tail)[0];
  const format=id=>{
    assert(!seen.has(id),id);
    seen.add(id);
    const {url,target}=rates.es.get(id);
    const encoded=target.replaceAll('(','%28').replaceAll(')','%29');
    return '[Cita Barcelona]('+url+') · [CA]('+rates.ca.get(id).url+') · [EN]('+rates.en.get(id).url+') · [WhatsApp Barcelona]('+encoded+')';
  };
  const missing=!segment.includes('WEB-RETIRADA-EXTENSIONES-BARCELONA-');
  const next=segment.split('\n').map(line=>{
    if(!line.includes('[WhatsApp Barcelona]('))return line;
    const prefix=line.split('[Cita Barcelona](')[0].split('[WhatsApp Barcelona](')[0];
    const id=line.match(/WEB-([A-Z0-9-]+)-BARCELONA-/)[1].toLowerCase();
    let result=prefix+format(id);
    if(id==='relleno'&&missing){
      const r=rates.es.get(extra);
      result+='\n- '+r.name+' · Barcelona: '+r.price+'. '+format(extra);
    }
    return result;
  }).join('\n');
  assert.equal(seen.size,rates.es.size);
  return txt.replace(segment,()=>next);
}

function build(root){
  const read=f=>fs.readFileSync(path.join(root,f),'utf8').replace(/\r/g,'');
  const files=new Map(),rates={};
  for(const [lang,f] of Object.entries(cards)){
    const html=edit(f,read(f));
    assert(edit(f,html)===html,f);
    rates[lang]=rows(html,lang);
    files.set(f,html);
  }
  const contact=read('contacto.html');
  const txt=directory(read('llms.txt'),rates,contact);
  assert(directory(txt,rates,contact)===txt,'llms.txt');
  files.set('llms.txt',txt);
  for(const [f,h] of files)if(read(f)!==h)fs.writeFileSync(path.join(root,f),h);
}
if(require.main===module)build(process.cwd());
module.exports={build,edit};
