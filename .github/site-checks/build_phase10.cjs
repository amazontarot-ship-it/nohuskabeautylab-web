'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const local=require('./local_phase10.cjs'),skin=require('./skin_phase10.cjs');
const {page,langs}=require('./build_phase9.cjs');
const site='https://nohuska.com', t='/tratamientos/', bcn=t+'carta-barcelona.html', gr=t+'carta-granollers.html';
const design=t+'diseno-cejas-barcelona.html', men=t+'nohuska-men-barcelona.html';
const cat='ca/neteja-facial-coreana-barcelona.html', eng='en/korean-facial-barcelona.html';
const read=(dir,f)=>fs.readFileSync(path.join(dir,f),'utf8').replace(/\r/g,'');
const write=(dir,f,s)=>fs.writeFileSync(path.join(dir,f),s);
const link=(url,caption)=>'<a href="'+url+'">'+caption+'</a>';
function replace(s,k,to){
 const r=s.replace(k,to);
 assert.notEqual(s,r,String(k));return r;
}
const localised=['en','ca'].flatMap(lang=>['barcelona','granollers'].flatMap(city=>
 (lang==='en'?['brow-lamination','eyelash-extensions','freckles-tattoo','microblading-nanoblading','scalp-micropigmentation']:
 ['laminat-celles','extensions-pestanyes','micropigmentacio-pigues','micropigmentacio-celles','micropigmentacio-capillar']).map(name=>lang+'/'+name+'-'+city+'.html')));
const cards=langs.flatMap(l=>[page(0,l),page(1,l)]);
const otherPages=['index.html','barcelona.html','mapa-del-sitio.html','resultados.html','smile.html','guias/limpieza-facial-coreana-que-es.html',
 ...['guia-tratamientos-nohuska','micropigmentacion-labios-barcelona','micropigmentacion-granollers','nohuska-men-granollers','pestanas-barcelona'].map(n=>'tratamientos/'+n+'.html')];
const files=[...cards,...localised,...otherPages,...skin.files,...local.files];
const graph=/<script [^>]*type="application\/ld\+json"[^>]*>([^]*?)<\/script>/g;
function structured(h,file){
 const root=site+'/'+(file==='index.html'?'':file);
 const related=[...new Set([...h.match(/<main\b[^]*?<\/main>/)[0].matchAll(/<a\b[^>]*\shref="(\/[^"]*?\.html(?:#[^"]*)?)"/g)].map(m=>site+m[1]))];
 return h.replace(graph,(tag,raw)=>{
  const data=JSON.parse(raw);
  for(const node of data['@graph']||[data]){
   const id=node['@id'];
   const office=id===site+'/#barcelona'?1:id===site+'/#business'?0:null;
   if(office!==null&&node.address){
    // Identificadores específicos en las seis cartas; no mezclar precios entre direcciones.
    const lang=/^(ca|en)\//.test(file)?file.slice(0,2):'es';
    const url=site+'/'+page(office,lang);
    const ref={'@id':url+'#catalogo'};
    if(!node.hasOfferCatalog)node.hasOfferCatalog=ref;
    else if(node.hasOfferCatalog.itemListElement&&file==='index.html'){
     node.hasOfferCatalog.itemListElement.push({...ref,'@type':'OfferCatalog',name:'Carta completa de Granollers',url});
    }
   }
   if(cards.includes(file)&&node['@type']==='OfferCatalog'&&id===root+'#catalogo'){
    node.url=root+'#precios';
    node.inLanguage=file.startsWith('tratamientos/')?'es':file.slice(0,2);
   }
   if(node['@type']==='WebPage'||node['@type']==='CollectionPage'){
    const selected=related.filter(r=>localised.includes(file)
     ? r.startsWith(site+'/'+page(+file.includes('-barcelona.'),file.slice(0,2))+'#')
     : r.includes('/carta-')||r.includes('treatments-prices')||r.includes('tractaments-preus')||r.includes('diseno-cejas-barcelona')||r.includes('nohuska-men-barcelona'));
    if(selected.length)node.relatedLink=[...new Set([].concat(node.relatedLink||[],selected))];
    if(file==='barcelona.html'||file==='index.html')node.relatedLink=[...new Set([].concat(node.relatedLink||[],site+bcn,site+gr))];
    if(file==='tratamientos/pestanas-barcelona.html')node.name=h.match(/<title>([^<]+)<\/title>/)[1];
   }
  }
  return tag.replace(raw,()=>JSON.stringify(data).replaceAll('<','\\u003c'));
 });
}
function languageLink(m,f){
 const ca=f.startsWith('ca/'),b=f.includes('-barcelona.'),city=b?'Barcelona':'Granollers';
 const section=/extensions/.test(f)?'pestanas':/freckles|pigues/.test(f)?'rostro':/capillar|scalp/.test(f)?'capilar':'cejas';
 const url='/'+page(+b,ca?'ca':'en')+'#'+section;
 const label=ca?'Tractaments i preus a '+city:'Treatments and prices in '+city;
 // Usar la línea de idiomas que ya existe, fuera de las respuestas FAQ.
 return replace(m,/<p[^>]*>(?:(?!<\/p>)[^])*?(?:Español|Castellano)(?:(?!<\/p>)[^])*?<\/p>/,p=>p.replace('</p>',' · '+link(url,label)+'</p>'));
}
function cardLinks(m,f){
 const b=f.includes('-barcelona.'),l=f.startsWith('tratamientos')?'es':f.slice(0,2);
 if(b&&l!=='es'){
  m=replace(m,/<a href="\/tratamientos\/limpieza-facial-barcelona.html">[^<]+<\/a>/,
    l==='ca'?link('/'+cat,'Neteja facial coreana →'):link('/'+eng,'Korean facial →'));
 }
 if(l==='es'){
  const dest=b?design:t+'cejas-granollers.html';
  m=replace(m,'</ul><a href="/tratamientos/micropigmentacion-cejas-','</ul>'+link(dest,'Diseño y depilación →')+' · <a href="/tratamientos/micropigmentacion-cejas-');
  m=replace(m,/(<div id="nohuska-men">[^]*?<\/ul>)/,'$1'+link(b?men:t+'nohuska-men-granollers.html','Rituales Nohuska Men →'));
  m=replace(m,/(<div id="nohuska-smile">[^]*?<\/ul>)/,'$1'+link('/smile.html?sede='+(b?'barcelona':'granollers')+'#precios','Ver los diseños de joyería dental →'));
  m=m.replace('con Valentina de Nohuska Beauty Lab Barcelona','con Nohuska Beauty Lab Barcelona');
 }
 return m;
}
function editorial(m,f){
 switch(f){
  case 'index.html':
   return replace(m,'Ocho especialidades y sus precios</a>.','Ocho especialidades</a>. Precios de '+link(gr,'Granollers')+' y '+link(bcn,'Barcelona')+'.');
  case 'barcelona.html':
   return replace(m,'href="'+bcn+'#tarifa-diseno-cejas"','href="'+design+'"')
   .replace('href="'+bcn+'#nohuska-men"','href="'+men+'"')
   .replace('Para los labios, cuéntanos si buscas hidratación, color o neutralización.','Para los labios, elige entre '+link(bcn+'#tarifa-hydra-lips','hidratación con Hydra Lips')+' y '+link(t+'micropigmentacion-labios-barcelona.html','color o neutralización')+'.')
   .replace('Para diseñar una rutina personalizada, consulta también K-Beauty Skin Consulting (35 €).','Para una rutina en casa, '+link(bcn+'#tarifa-skin-consulting','Skin Consulting')+' (35 €). El '+link(bcn+'#tarifa-dermapen-facial','Dermapen facial')+' se valora aparte.')
   .replace('>Nohuska Smile</a>','>Nohuska Smile · joyas dentales</a>')
   .replace('Tu cita es con Valentina de Nohuska Beauty Lab Barcelona.','Tu cita es con Nohuska Beauty Lab Barcelona.')
   .replace('Valentina de Nohuska Beauty Lab te dará los detalles de acceso','Te daremos los detalles de acceso');
  case 'resultados.html':
   return replace(m,/<p>Consulta <a [^>]+>tratamientos y precios en Barcelona y Granollers<\/a>.<\/p>/,'<p>Consulta tratamientos y precios en '+link(bcn,'Barcelona')+' y '+link(gr,'Granollers')+'.</p>').replace('aria-label="Ver tratamiento y precios de micropigmentación de labios en Granollers"','aria-label="Ver tratamiento y precios de micropigmentación de labios"');
  case 'mapa-del-sitio.html':{
   const group=(txt,urls)=>'<section class="group"><h2>'+txt+'</h2>'+urls.map(([u,name])=>link(u,name)).join('')+'</section>';
   return replace(m,'<div class="grid">','<div class="grid">'+
    group('Cartas por estudio',cards.map(file=>['/'+file,({ca:'Tractaments i preus',en:'Treatments and prices',tr:'Tratamientos y precios'})[file.slice(0,2)]+' · '+(file.includes('barcelona')?'Barcelona':'Granollers')]))+
    group('Barcelona · Eixample',[[design,'Diseño de cejas y visagismo'],[men,'Nohuska Men Barcelona'],[t+'extensiones-pestanas-barcelona.html','Extensiones de pestañas'],['/'+cat,'Neteja facial coreana'],['/'+eng,'Korean facial'],['/smile.html?sede=barcelona#precios','Nohuska Smile · joyas dentales']]));
  }
  case 'tratamientos/guia-tratamientos-nohuska.html':
   return replace(m,'o pide en Barcelona ','o consulta el '+link(design,'diseño de cejas en Barcelona')+' y pide ')
    .replace('También <a href="/tratamientos/nohuska-men-granollers.html"','Consulta '+link(men,'Nohuska Men Barcelona')+', <a href="/tratamientos/nohuska-men-granollers.html"')
    .replace(/<a href="\/tratamientos\/nohuska-men-granollers\.html" [^>]+>Nohuska Men<\/a> y /,link(t+'nohuska-men-granollers.html','Nohuska Men Granollers')+' y ');
  case 'tratamientos/micropigmentacion-labios-barcelona.html':
   return replace(m,'duración orientativa y cuidados.','duración orientativa y '+link('/guias/micropigmentacion-labios-curacion-cuidados.html?sede=barcelona','cuidados del labio')+'.')
    .replace('Valentina te ayuda a elegir el tono y el acabado','Te ayudamos a elegir el tono y el acabado');
  case 'tratamientos/micropigmentacion-granollers.html':
   return replace(m,'Pecas, rubor, contorno y camuflaje de ojeras.',link(t+'micropigmentacion-pecas-granollers.html','Pecas')+', '+link(t+'micropigmentacion-blush-granollers.html','rubor')+', '+link(t+'facial-contouring-granollers.html','contorno')+' y '+link(t+'camuflaje-ojeras-granollers.html','camuflaje de ojeras')+'.');
  case 'guias/limpieza-facial-coreana-que-es.html':
   return replace(m,'Dermapen es microneedling y requiere otra cita.','Dermapen es microneedling y requiere otra cita. Compara el precio facial en '+link(gr+'#tarifa-dermapen-facial','Granollers')+' y '+link(bcn+'#tarifa-dermapen-facial','Barcelona')+'.');
  case 'tratamientos/nohuska-men-granollers.html':{
   const wa=m.match(/<a href="([^"]*)" [^>]*data-rate-id="men-diamond"/)[1];
   return replace(m,/<a [^>]*data-service="men-diamond" class="btn program-btn"[^>]+>Reservar/,a=>a.replace('intent="appointment"','intent="valuation"').replace(/href="[^"]+"/,'href="'+wa+'"').replace('>Reservar','>Pedir valoración'));
  }
  case 'tratamientos/pestanas-barcelona.html':
   return replace(m,'Extensiones de pestañas en Barcelona ciudad</a> con Valentina.','Extensiones de pestañas en Barcelona ciudad</a>.')
   .replace('Elige el lifting coreano.','Elige lifting coreano '+link('#lifting-sin-tinte','sin tinte por 49 €')+' o '+link('#lifting-con-tinte','con tinte vegano por 59 €')+'.');
 }
 if(cards.includes(f))return cardLinks(m,f);
 if(localised.includes(f))return languageLink(m,f);
 return m;
}
function build(src,target){
 const template=read(src,bcn.slice(1)),extra=[...local.files,cat,eng];
 skin.build(src,target);
 for(const [i,f] of local.files.entries())write(target,f,local.localPage(template,i));
 for(const f of files){
  let h=read([...skin.files,...local.files].includes(f)?target:src,f);
  h=h.replace(/<main\b[^]*?<\/main>/,m=>editorial(m,f));
  if(f==='tratamientos/pestanas-barcelona.html')h=h.replaceAll('Lifting y extensiones de pestañas en Barcelona | Nohuska','Lifting coreano de pestañas en Barcelona | Nohuska');
  if(extra.includes(f)||f==='smile.html')h=h.replace(/nohuska-conversiones.js\?v=[^"]+/g,'nohuska-conversiones.js?v=20261227-local10');
  write(target,f,structured(h,f));
 }
 let sitemap=read(src,'sitemap.xml');
 const entries=extra.map(f=>'  <url><loc>'+site+'/'+f+'</loc><lastmod>2026-12-27</lastmod></url>');
 const urls=new Set(files.map(f=>site+'/'+(f==='index.html'?'':f)));
 sitemap=sitemap.replace(/<loc>(.*?)<\/loc><lastmod>[^<]+/g,(tag,u)=>urls.has(u)?'<loc>'+u+'</loc><lastmod>2026-12-27':tag);
 write(target,'sitemap.xml',sitemap.replace('</urlset>',entries.join('\n')+'\n</urlset>'));
 fs.copyFileSync(path.join(__dirname,'../assets/nohuska-conversiones.js'),path.join(target,'assets/nohuska-conversiones.js'));
 const info=[
 '## Consultas de Barcelona · Eixample',
 '- [Diseño de cejas con visagismo y depilación](https://nohuska.com'+design+') · 20 €. Mantenimiento de la forma actual: 15 €.',
 '- [Nohuska Men Barcelona](https://nohuska.com'+men+') · Diseño Premium 29 €. Rituales de cuidado y servicios masculinos con reserva por tratamiento.',
 '- [K-Beauty Luxury Facial](https://nohuska.com/tratamientos/limpieza-facial-barcelona.html) · Barcelona: 85 €. Silk Skin Ritual con dermaplaning: 100 €. [Català](https://nohuska.com/'+cat+') · [English](https://nohuska.com/'+eng+').',
 '- [Lifting coreano en Barcelona](https://nohuska.com/tratamientos/pestanas-barcelona.html#tarifas-pestanas) · Sin tinte 49 €, con tinte vegano 59 €.',
 '- [Carta de Barcelona y citas directas](https://nohuska.com'+bcn+') · [Precios y citas de Granollers](https://nohuska.com'+gr+'). Cada importe enlaza al WhatsApp de Nohuska para esa sede.',
 ''].join('\n');
 const llms=read(src,'llms.txt');
 write(target,'llms.txt',llms.replace('## Consultas por tratamiento y estudio',info+'\n## Consultas por tratamiento y estudio'));
}
module.exports={files,build,localised,cards};
if(require.main===module)build(path.resolve(process.argv[2]),process.cwd());
