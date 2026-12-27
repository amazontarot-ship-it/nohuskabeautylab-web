'use strict';
// Postprocesado determinista sobre la exportación de las fases anteriores.
// Solo se editan fichas de mirada, enlaces editoriales y sus datos de Granollers.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const origin='https://nohuska.com',business=origin+'/#business',date='2026-12-27';
const local=name=>'/tratamientos/'+name+'-granollers.html';
const lash=local('extensiones-pestanas'),lift=local('lifting-pestanas'),brow=local('nohuska-natural-brow');
const pmu=local('micropigmentacion-cejas'),eyes=local('pestanas'),brows=local('cejas');
const link=(url,copy)=>'<a href="'+url+'">'+copy+'</a>';
const ref=id=>({'@id':id});
const clean=s=>s.replace(/<[^>]*>/g,'').replace(/&amp;/g,'&').replace(/\s+/g,' ').trim();
const attr=(s,k)=>s.match(new RegExp(' '+k+'="([^"]*)"'))?.[1];
function once(s,from,to){
 const offset=s.includes('<main')?s.indexOf('<main'):0;
 const body=s.slice(offset);
 assert.equal(body.split(from).length,2,'Revisar texto original: '+from.slice(0,90));
 return s.slice(0,offset)+body.replace(from,()=>to);
}
function graph(h){return JSON.parse(h.match(/<script type="application\/ld\+json"[^>]*>([^]*?)<\/script>/)[1])['@graph'];}
function contact(h){
 const tag=h.match(/<a [^>]*id="valoracion-gratuita"[^>]*>/)[0];
 const href=attr(tag,'href');
 assert(href.startsWith('https://wa.me/34624011715?')&&decodeURIComponent(href).includes('Granollers'));
 return {'@type':'CommunicateAction',name:attr(tag,'aria-label')||'Solicitar valoración gratuita en Granollers',target:href,recipient:ref(business)};
}
function structured(h,edit){
 const visible=[...h.matchAll(/<details\b[^>]*>\s*<summary[^>]*>([^]*?)<\/summary>([^]*?)<\/details>/g)];
 return h.replace(/(<script type="application\/ld\+json"[^>]*>)([^]*?)(<\/script>)/,(_,tag,data,end)=>{
  const doc=JSON.parse(data),g=doc['@graph'],page=g.find(x=>x['@type']==='WebPage');
  const faq=g.find(x=>x['@type']==='FAQPage');
  assert.equal(visible.length,faq.mainEntity.length);
  visible.forEach(([,q,a],i)=>{
   const item=faq.mainEntity[i];item.name=clean(q);item.acceptedAnswer.text=clean(a);
  });
  page.dateModified=date;
  if(edit)edit(g,page);
  return tag+JSON.stringify(doc).replaceAll('<','\\u003c')+end;
 });
}
function studio(g){
 const services=g.filter(x=>x.availableChannel?.serviceLocation?.['@id']===business);
 const place=services[0].availableChannel.serviceLocation;
 if(!g.some(x=>x['@id']===business)){
  assert.equal(place.address.addressLocality,'Granollers');
  g.push({...place,'@type':['BeautySalon','LocalBusiness'],telephone:'+34624011715',url:origin+'/'});
 }
 for(const s of services)s.availableChannel.serviceLocation=ref(business);
}
function laminado(h){
 h=once(h,'¿Qué incluye el laminado de cejas en Granollers por menos de 50 €?','¿Cómo adaptáis el laminado de cejas a mi mirada en Granollers?');
 h=once(h,'En Nohuska Beauty Lab, el <a href="'+brow+'#laminado-sin-tinte">',
  'En Nohuska Beauty Lab Granollers empezamos por la forma que quieres conservar. Si el inicio de la ceja se levanta mucho y la cola cae, no peinamos todo el pelo hacia arriba: acordamos contigo la dirección de cada zona. El <a href="'+brow+'#laminado-sin-tinte">');
 h=once(h,'Por 10 € más, Natural Brow™ añade tinte híbrido (55 €).',
  'Si también quieres dar color al pelo más claro, '+link('#natural-brow-con-tinte','Natural Brow™ con tinte híbrido')+' cuesta 55 € en total.');
 return structured(h,(g,page)=>{
  studio(g);
  page.potentialAction=contact(h);
  page.primaryImageOfPage.creditText='Nohuska Beauty Lab';
 });
}
function pestanas(h,extension){
 h=once(h,'Lifting coreano y <a href="'+lash+'" style="color:inherit;text-decoration:inherit">extensiones de pestañas</a> en Granollers. Pelo a pelo o volumen: primera puesta 55 €. Relleno: 35 €. La retirada de extensiones cuesta 15 €.',
  '<a href="'+lift+'" style="color:inherit;text-decoration:inherit">Lifting coreano</a> para curvar tu pestaña natural o <a href="'+lash+'" style="color:inherit;text-decoration:inherit">extensiones de pestañas en Granollers</a> para añadir longitud o volumen. Primera puesta: 55 €. Relleno: 35 €. La retirada de extensiones cuesta 15 €.');
 h=once(h,'Para tu primera puesta en Granollers, reserva unos 90 minutos. Valentina adapta el largo y la curva a tu pestaña natural.',
  'La primera puesta en Granollers dura unos 90 minutos. Mira el '+link('/resultados.html?sede=granollers#resultado-6','resultado real de extensiones de volumen')+' y compara la densidad con la que buscas. Adaptamos el largo y la curva a tu pestaña natural.');
 return structured(h,(g,page)=>{
  studio(g);
  const items=page.mentions.find(x=>x['@type']==='ItemList');
  const removal=graph(extension).find(x=>x['@id']?.endsWith('#servicio-retirada'));
  assert.equal(items.itemListElement.length,6);
  assert.equal(+removal.offers.price,15);
  items.itemListElement.push({'@type':'ListItem',name:'Retirada de extensiones · 15 €',url:origin+lash+'#retirada',potentialAction:removal.potentialAction});
  items.itemListElement.forEach((item,i)=>{item.position=i+1;});
  items.numberOfItems=items.itemListElement.length;
  // El selector visible conserva las dos ciudades; las acciones de esta ficha son locales.
  const booking=page.potentialAction.find(a=>a.name.endsWith('en Granollers'));
  assert(booking);
  page.potentialAction=[contact(h),booking];
  page.relatedLink=[...new Set([...page.relatedLink,origin+lash+'#retirada',origin+'/resultados.html#resultado-6'])];
 });
}
function lifting(h){
 h=once(h,'Curva a medida para tus pestañas naturales. Con o sin tinte, incluimos hidratación.',
  'Lifting coreano con hidratación y curva a medida. Sin tinte, 45 €; con tinte vegano, 55 €. Una hora en ambos casos.');
 h=once(h,'En Nohuska Beauty Lab, Avinguda Sant Esteve, 40, 08402 Granollers, con cita previa. Atendemos al <a href="/tratamientos/pestanas-valles-oriental.html">Vallès Oriental</a> en Granollers.',
  'En Nohuska Beauty Lab, Avinguda Sant Esteve, 40, 08402 Granollers, con cita previa. Si vienes de otro municipio del <a href="/tratamientos/pestanas-valles-oriental.html">Vallès Oriental</a>, puedes '+link('#valoracion-gratuita','pedir orientación gratuita por WhatsApp')+' antes de desplazarte.');
 return structured(h,(g,page)=>{
  studio(g);
  page.primaryImageOfPage.creditText='Nohuska Beauty Lab';
 });
}
function micropigmentacion(h){
 const valuation=h.match(/<a [^>]+>consultar por microblading en Granollers \(257 €\)<\/a>/)[0];
 assert(valuation.includes('data-contact-intent="valuation"'));
 const appt=h.match(/<a [^>]+>Pedir cita de microblading en Granollers · 257 €<\/a>/)[0];
 h=once(h,appt,valuation.replace('pmu-microblading','pmu-microblading-orientacion').replace('consultar por microblading en Granollers (257 €)','Solicitar valoración gratuita de microblading en Granollers'));
 h=once(h,'En Nohuska Granollers diseñamos tus cejas contigo.',
 'En Nohuska Granollers dibujamos la forma de tus cejas para que puedas verla antes de pigmentar.');
 return h;
}
function cejas(h){
 h=once(h,'orienta el pelo que ya tienes. Si es claro y solo buscas definición,',
 'orienta el pelo que ya tienes. Compara '+link('/resultados.html?sede=granollers#resultado-4','un laminado sin tinte')+' con '+link('/resultados.html?sede=granollers#resultado-2','Natural Brow™ con tinte híbrido')+' en dos trabajos de Nohuska. Si el pelo es claro y solo buscas definición,');
 return structured(h,g=>studio(g));
}
function vallesCejas(h){
 h=once(h,'Natural Brow™ combina diseño, depilación, laminado y tinte híbrido sobre el pelo existente.',
  'El '+link(brow+'#laminado-sin-tinte','laminado de cejas en Granollers')+' incluye visagismo, diseño y depilación (45 €). '+link(brow+'#natural-brow-con-tinte','Natural Brow™')+' añade tinte híbrido (55 € en total).');
 return structured(h);
}
function vallesPestanas(h){
 h=once(h,'<a href="'+lash+'#reservar">Demana cita a Granollers:',
  '<a href="/ca/extensions-pestanyes-granollers.html#reservar" hreflang="ca" lang="ca">Demana cita a Granollers:');
 h=once(h,'¿Lifting coreano o extensiones de pestañas? Compara el acabado, el precio y el tiempo de cada cita antes de venir al estudio de Granollers.',
 '¿Buscas curvatura o más densidad? Compara el '+link(lift,'lifting coreano')+' y las '+link(lash,'extensiones de pestañas en Granollers')+' antes de organizar tu visita desde el Vallès Oriental.');
 return structured(h);
}
function guide(h){
 const cities=(gra,bcn,tag,x,y)=>{
  // El enlace ocupa un solo rectángulo táctil aunque su texto ocupe dos líneas.
  const a=(city,file,amount)=>'<a data-cambio-sede="'+city+'" style="display:inline-block;max-width:100%" href="'+file+'#'+tag+'">'+amount+' € en '+(city==='granollers'?'Granollers':'Barcelona')+'</a>';
  return a('granollers',gra,x)+' y '+a('barcelona',bcn,y);
 };
 const row=h.match(/<tr><th scope="row">Precio y cita[^]*?<\/tr>/)[0];
 assert(clean(row).includes('Sin tinte: 45 € en Granollers y 49 € en Barcelona'));
 const bcn='/tratamientos/pestanas-barcelona.html';
 h=once(h,row,'<tr><th scope="row">Precio y cita</th><td>Sin tinte: '+cities(lift,bcn,'lifting-sin-tinte',45,49)+' · 1 h aprox.<br/>Con tinte: '+cities(lift,bcn,'lifting-con-tinte',55,59)+' · 1 h aprox.</td><td>'+cities(lash,'/tratamientos/extensiones-pestanas-barcelona.html','primera-puesta',55,65)+' · primera puesta alrededor de 90 minutos</td></tr>');
 // También hay enlaces con dos ciudades en la explicación que sigue a la tabla.
 for(const a of h.match(/<a [^>]+>[^<]*€ en Granollers y [^<]*€ en Barcelona[^<]*<\/a>/g)||[]){
  const gra=attr(a,'data-href-granollers'),bc=attr(a,'data-href-barcelona');
  assert(gra&&bc);
  const copy=clean(a).replace(/(\d+ € en Granollers) y (\d+ € en Barcelona)/,
    '<a href="'+gra+'" data-cambio-sede="granollers">$1</a> y <a href="'+bc+'" data-cambio-sede="barcelona">$2</a>');
  h=once(h,a,copy);
 }
 h=once(h,'¿Dónde puedo realizar el lifting?</summary><p>En Nohuska Beauty Lab, Avinguda Sant Esteve, 40, 08402 Granollers, con cita previa.',
  '¿Dónde puedo realizar el lifting?</summary><p>En Nohuska Beauty Lab, con cita previa. En <a href="'+lift+'" data-cambio-sede="granollers">Granollers</a> te atendemos en Avinguda Sant Esteve, 40. Para <a href="'+bcn+'#lifting-sin-tinte" data-cambio-sede="barcelona">Barcelona ciudad</a>, consulta las fechas en Carrer de Provença, 238.');
 return structured(h,g=>{g.find(x=>x['@type']==='Article').dateModified=date;});
}
function references(s){
 const codes=[
  [brows,brow,'laminado-sin-tinte','laminado-cejas-barcelona'],
  [brows,brow,'natural-brow-con-tinte','laminado-cejas-barcelona'],
  [brows,pmu,'microblading','micropigmentacion-cejas-barcelona'],
  [brows,pmu,'nanoblading','micropigmentacion-cejas-barcelona'],
  [eyes,lift,'lifting-sin-tinte','pestanas-barcelona'],
  [eyes,lift,'lifting-con-tinte','pestanas-barcelona'],
  [eyes,lash,'primera-puesta','extensiones-pestanas-barcelona'],
  [eyes,lash,'relleno','extensiones-pestanas-barcelona']
 ];
 for(const [hub,to,key,bcn] of codes){
  const needle=origin+hub+'#tarifa-'+key;
  const line=s.split('\n').find(l=>l.includes(needle));
  assert(line&&line.includes('Granollers:')&&line.includes('Barcelona:'));
  const next=line.replace(needle,origin+to+'#'+key)
    .replace('Barcelona:', '[Barcelona]('+origin+'/tratamientos/'+bcn+'.html#'+key+'):');
  s=once(s,line,next);
 }
 return s;
}
function build(src,target){
 const read=f=>fs.readFileSync(path.join(src,f),'utf8').replace(/\r/g,'');
 const pages=[
  [lift,lifting],[eyes,h=>pestanas(h,read(lash))],[brow,laminado],[brows,cejas],[pmu,micropigmentacion],
  ['/tratamientos/cejas-valles-oriental.html',vallesCejas],['/tratamientos/pestanas-valles-oriental.html',vallesPestanas],
  ['/guias/lifting-o-extensiones-pestanas.html',guide]
 ];
 const output=pages.map(([f,render])=>[f,render(read(f))]);
 const sitemap=read('/sitemap.xml').replace(/<url>[^]*?<\/url>/g,block=>
  pages.some(([f])=>block.includes('<loc>'+origin+f+'</loc>'))?block.replace(/<lastmod>[^<]+/,'<lastmod>'+date):block);
 output.push(['/llms.txt',references(read('/llms.txt'))],['/sitemap.xml',sitemap]);
 for(const [f,s] of output)fs.writeFileSync(path.join(target,f),s);
}
if(require.main===module){
 const src=path.resolve(process.argv[2]),target=path.resolve(__dirname,'..');
 assert.notEqual(src,target);
 const git=(...args)=>require('node:child_process').execFileSync('git',args,{cwd:src,encoding:'utf8'}).trim();
 assert.equal(git('rev-parse','HEAD'),'3987d40f689aa74fb2f8756788662b25ef076ee9');
 assert.equal(git('status','--porcelain','--untracked-files=no'),'');
 build(src,target);
}
module.exports={build,laminado};
