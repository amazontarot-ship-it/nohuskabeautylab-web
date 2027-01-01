// Centro de Granollers. Publicar solo la página local; reutilizar los servicios de sus fichas.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const site='https://nohuska.com/',day='2027-01-01',pages=['tratamientos/centro-estetica-granollers.html'];
const url=site+pages[0],root='/tratamientos/',card=root+'carta-granollers.html';
const file=k=>root+k+'-granollers.html';
const link=(k,s,hash='')=>'<a href="'+file(k)+hash+'">'+s+'</a>';
const plain=s=>s.replace(/<[^>]+>/g,'').replace(/\s+/g,' ').trim();
const title='Centro de estética en Granollers | Nohuska Beauty Lab';
const desc='Cejas, pestañas, limpieza facial coreana y micropigmentación hiperrealista en Granollers. Consulta precios, mira resultados y pide valoración gratuita por WhatsApp.';
const answers=[
 'La sede de Granollers está en Avinguda Sant Esteve, 40, 08402 Granollers, Barcelona. Si vienes de Cardedeu, Les Franqueses del Vallès u otro municipio del Vallès Oriental, confirma tu cita antes de desplazarte. <a href="#estudio">Ver el estudio y cómo llegar</a>.',
 'En Nohuska Beauty Lab nos especializamos en cejas, pestañas, estética facial coreana y micropigmentación hiperrealista. Si quieres definir la mirada sin añadir pigmento semipermanente, '+link('nohuska-natural-brow','Natural Brow™','#natural-brow-con-tinte')+' incluye visagismo, diseño, depilación, laminado y tinte híbrido por 55 €. Para curvar tus pestañas sin extensiones, puedes elegir el '+link('lifting-pestanas','lifting coreano')+'. Para cuidar la piel, consulta la {0}, {2}, {3} o los rituales de {1}.',
 'Si buscas un acabado natural, fíjate en casos que se parezcan al tuyo. En <a href="/resultados.html?sede=granollers">Nohuska Results Lab</a> puedes ver trabajos propios. El visagismo y la colorimetría nos ayudan a elegir la forma y el tono. Para cejas con huecos valoramos el '+link('micropigmentacion-cejas','nanoblading','#nanoblading')+'. Con Nohuska Signature Freckles™ diseñamos '+link('micropigmentacion-pecas','pecas hiperrealistas a mano')+' desde 190 €. Para dar sensación de densidad al cabello, '+link('micropigmentacion-capilar','Nohuska Nano Capilar™','#nano-capilar')+' sigue la dirección del pelo existente, con presupuesto personalizado. Conoce a {0}, fundadora de Nohuska, y lee las {1}: 5,0 sobre 5 en Google, con 62 reseñas de Granollers a 1 de enero de 2027.',
 'Sí, atendemos con cita previa. Si aún no sabes qué necesitas, <a href="#valoracion-gratuita">pide una valoración gratuita por WhatsApp</a> y cuéntanos qué te gustaría realzar. Para el cuidado facial puedes solicitar una {1}. Si ya has elegido, consulta los precios en la {0} y pulsa el precio para pedir cita. La cita queda confirmada cuando acordamos día y hora contigo.'
];
const ld=/<script type="application\/ld\+json">([^]*?)<\/script>/;
const graph=h=>JSON.parse(h.match(ld)[1]);
const ref=id=>({'@id':id});
function edit(html,read){
 const obj=graph(html),g=obj['@graph'],type=k=>g.find(n=>n['@type']===k);
 const p=type('WebPage'),salon=type('BeautySalon'),faq=type('FAQPage').mainEntity;
 assert.equal(p.url,url);assert.equal(p.name,'Centro de estética en Granollers | Cejas y facial · Nohuska');
 assert.equal(salon.address.addressLocality,'Granollers');assert.equal(salon.telephone,'+34624011715');
 let i=0;
 let h=html.replace(/<details><summary>(.*?)<\/summary><p>(.*?)<\/p><\/details>/gs,(all,q,body)=>{
  const row=faq[i],links=body.match(/<a\b[^]*?<\/a>/g)||[];
  assert.equal(plain(q),row.name);assert.equal(plain(body),row.acceptedAnswer.text);
  const a=answers[i++].replace(/\{(\d+)\}/g,(_,n)=>{assert(links[n]);return links[n]});
  for(const l of links)assert(a.includes(l));
  row.acceptedAnswer.text=plain(a);
  return all.replace('<p>'+body+'</p>','<p>'+a+'</p>');
 });
 assert.equal(i,answers.length);assert.equal(faq.length,i);
 h=h.replaceAll(p.name,title).replaceAll(p.description,desc);
 Object.assign(p,{name:title,description:desc,dateModified:day});
 const id=salon['@id'],catalogue=site.slice(0,-1)+card+'#catalogo';
 const req=h.match(/<a [^>]*id="valoracion-gratuita"[^>]*>/)[0].match(/href="([^"]+)"/)[1];
 assert(req.startsWith('https://wa.me/34624011715?text=')&&decodeURIComponent(req).includes('GRANOLLERS'));
 const ask={'@type':'CommunicateAction',name:'Solicitar una valoración gratuita en Granollers',target:req,recipient:ref(id)};
 p.potentialAction=ask;
 salon.hasOfferCatalog=ref(catalogue);
 salon.knowsAbout=['Diseño de cejas','Pestañas','Estética facial coreana','Micropigmentación hiperrealista'];
 salon.founder=ref(type('Person')['@id']);
 const local=k=>site.slice(0,-1)+file(k);
 const services=k=>graph(read(file(k).slice(1)))['@graph'].filter(x=>x['@type']==='Service');
 const selection=[['nohuska-natural-brow',55],['lifting-pestanas',55],['nohuska-korean-gaze',85],['limpieza-facial-coreana',50],['micropigmentacion-pecas',190]];
 const sel=[];
 for(const [k,amount] of selection){
  const item=services(k).find(n=>n['@id']===local(k)+'#service');
  const o=Array.isArray(item.offers)?item.offers.find(x=>x['@id'].endsWith('#lifting-con-tinte-oferta')):item.offers;
  const s=o.itemOffered['@type']==='Service'?o.itemOffered:item;
  const rate=amount===190?o.priceSpecification:o;
  assert.equal(Number(rate.price??rate.minPrice),amount);assert.equal(rate.priceCurrency,'EUR');
  assert(plain(h.split('<body')[1]).includes(amount+' €'));
  assert(o.url.startsWith(local(k))&&s['@id'].startsWith(local(k)));
  const offer={'@type':'Offer','@id':o['@id'],url:o.url,seller:ref(id),itemOffered:ref(s['@id']),priceCurrency:'EUR'};
  if(amount===190){assert.equal(Number(rate.minPrice),190);offer.priceSpecification=rate}
  else offer.price=o.price;
  const svc={'@type':'Service','@id':s['@id'],name:s.name,url:s.url||local(k),provider:ref(id),offers:offer};
  sel.push(svc);
 }
 const nano=services('micropigmentacion-capilar').find(n=>n['@id'].endsWith('#servicio-nano-capilar'));
 sel.push({'@type':'Service','@id':nano['@id'],name:nano.name,url:local('micropigmentacion-capilar')+'#nano-capilar',provider:ref(id)});
 g.push(...sel);
 p.mentions.push(...sel.map(s=>ref(s['@id'])));
 p.relatedLink=[...new Set([...p.relatedLink,...selection.map(([k])=>local(k)),local('micropigmentacion-cejas'),local('micropigmentacion-capilar')+'#nano-capilar',site+'resultados.html?sede=granollers',url+'#valoracion-gratuita'])];
 h=h.replace(ld,()=>'<script type="application/ld+json">'+JSON.stringify(obj)+'</script>');
 const protect=v=>v.slice(v.indexOf('<body')).replace(/(<details><summary>.*?<\/summary><p>).*?<\/p><\/details>/gs,'$1</p></details>');
 assert.equal(protect(h),protect(html));
 assert(!h.includes('aggregateRating'));assert.equal(h.split(title).length,5);
 return h;
}
function build(out){
 const read=f=>fs.readFileSync(path.join(out,f),'utf8');
 const h=edit(read(pages[0]),read);
 const tag='<loc>'+url+'</loc><lastmod>';
 const sitemap=read('sitemap.xml'),before=tag+'2026-12-29</lastmod>';
 assert.equal(sitemap.split(before).length,2);
 const line='- [Centro de estética en Granollers]('+url+')',llms=read('llms.txt');
 assert.equal(llms.split(line+'\n').length,2);
 const summary=line+': Nohuska Beauty Lab, Avinguda Sant Esteve, 40, 08402 Granollers, Vallès Oriental. Cejas, pestañas, estética facial coreana y micropigmentación hiperrealista. [Valoración gratuita por WhatsApp]('+url+'#valoracion-gratuita) · [Precios y solicitud de cita en Granollers]('+site.slice(0,-1)+card+').';
 for(const [f,v] of [[pages[0],h],['sitemap.xml',sitemap.replace(before,tag+day+'</lastmod>')],['llms.txt',llms.replace(line,summary)]])fs.writeFileSync(path.join(out,f),v);
}
module.exports={build,pages,edit};
