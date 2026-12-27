'use strict';
// A separate, reproducible public tree. Never write into a checkout or an arbitrary destination.
const fs=require('node:fs'),path=require('node:path');
const assert=require('node:assert/strict');
const {execFileSync}=require('node:child_process');
const root=path.resolve(__dirname,'..'), out=path.resolve(root,'../lash-export');
const {render,route,whatsapp}=require('./lash_languages.cjs');
const base='https://nohuska.com',gra='granollers',bcn='barcelona';
const esG=route(gra,'es'),esB=route(bcn,'es');
const read=f=>fs.readFileSync(path.join(root,f),'utf8').replace(/\r/g,'');
const langs=['es','ca','en'];
const routes=[gra,bcn].flatMap(city=>langs.map(lang=>({city,lang,file:route(city,lang).slice(1)})));
function publicCopy(h){
 return h.replace(/(Provença, 238), (?:bajos|baixos)\b/gi,'$1')
 .replace(/(Proven%C3%A7a%2C(?:%20|\+)238)%2C(?:%20|\+)(?:bajos|baixos)\b/gi,'$1')
 .replace(/ *Al llegar al espacio compartido del Eixample, pregunta por Valentina(?: de Nohuska Beauty Lab)?\./g,' Tu cita en el Eixample es con Valentina de Nohuska Beauty Lab.')
 .replace(/Al llegar, pregunta por Valentina de Nohuska Beauty Lab\./g,'Valentina de Nohuska Beauty Lab te dará los detalles de acceso al confirmar tu cita.')
 .replace(/Confirma tu cita por WhatsApp y pregunta por Valentina de Nohuska Beauty Lab al llegar\./g,'Confirma tu cita con Valentina de Nohuska Beauty Lab por WhatsApp.')
 .replaceAll('Al llegar al espacio compartido, pregunta por Valentina.', 'Valentina te facilitará el acceso al confirmar tu cita.')
 .replaceAll('Quan arribis, demana per la Valentina de Nohuska Beauty Lab.','La Valentina de Nohuska Beauty Lab et donarà els detalls d’accés quan confirmis la cita.')
 .replaceAll('Please ask for Valentina from Nohuska Beauty Lab when you arrive.','Valentina from Nohuska Beauty Lab will send access details when you confirm your appointment.')
 .replace(/((?:nohuska-recorrido|nohuska-conversiones|site)\.js\?v=)20261227-cejas4/g,'$120261227-lash5');
}
function alternate(h,city){
 const links=[...langs,'x-default'].map(l=>'<link rel="alternate" hreflang="'+l+'" href="'+base+route(city,l==='x-default'?'es':l)+'"/>');
 return h.replace('</head>',links.join('')+'</head>');
}
function book(city,code){return whatsapp(city,'es',code)}
const mcode={'primera-puesta':'primera-puesta','extensiones-primera-puesta':'primera-puesta','extensiones-natural':'extensiones-natural','extensiones-volumen':'extensiones-volumen','volumen':'extensiones-volumen',relleno:'relleno','relleno-extensiones':'relleno','retirada-extensiones':'retirada-extensiones','valoracion-extensiones':'extensiones-pestanas'};
function fixedLinks(h,city) {
 return h.replace(/<a [^>]*href="https:\/\/wa\.me[^"]+"[^>]*>/g,a=>{
  const id=a.match(/data-service="([^"]+)"/)?.[1];
  const code=mcode[id]||(id==='extensiones-pestanas'?(a.includes('data-contact-intent="appointment"')?'primera-puesta':'extensiones-pestanas'):null);
  if(!code)return a;
  const href=book(city,code);
  return a.replace(/href="[^"]+"/,'href="'+href+'"').replace('data-service="'+id+'"','data-service="'+code+'"');
 });
}
function transformLD(h,fn){
 return h.replace(/(<script type="application\/ld\+json"[^>]*>)([^]*?)(<\/script>)/g,(_,tag,data,tail)=>{
  const d=JSON.parse(data);
  for(const x of d['@graph']||[d])fn(x);
  return tag+JSON.stringify(d).replaceAll('<','\\u003c')+tail;
 });
}
function granollers(h) {
 const switchMap=new URLSearchParams(['primera-puesta','pelo-a-pelo','volumen','relleno','retirada','valoracion-gratuita','reservar','precios','faq','cuidados-extensiones','resultados'].map(key=>[key,esB+'#'+key]));
 for(const [key,section] of Object.entries({'opcion-relleno':'relleno','opcion-retirada':'retirada','extensiones-pelo-a-pelo':'pelo-a-pelo','extensiones-volumen':'volumen'})){
  switchMap.set(key,esB+'#'+section);
 }
 h=h.replace(/data-cambio-defecto="[^"]+"/,'data-cambio-defecto="'+esB+'"')
   .replace(/data-cambio-anclas="[^"]+"/,'data-cambio-anclas="'+switchMap.toString().replaceAll('&','&amp;')+'"')
   .replace(/<a [^>]+data-cambio-tratamiento=""[^>]*>/g,a=>a.replace(/href="[^"]+"/,'href="'+esB+'"'));
 h=h.replace(/<option [^>]+data-reference-service="(relleno-extensiones|retirada-extensiones)"[^>]+>/g,(a,id)=>{
  const message=new URL(book(gra,mcode[id])).searchParams.get('text').split('\n')[0];
  return a.replace(/data-booking-message="[^"]+"/,'data-booking-message="'+message+'"');
 });
 const qa=[
  ['¿Cómo puedo alargar mis pestañas si no quiero más volumen?', 'Si buscas una mirada más larga y ligera, empieza por el pelo a pelo. Valentina adapta la curva y reparte la longitud según la forma de tus ojos. Si prefieres levantar tu propia pestaña sin añadir fibras, compara el <a href="/guias/lifting-o-extensiones-pestanas.html?sede=granollers">lifting y las extensiones</a>.'],
  ['¿Cuánto duran y cómo sé si necesito una puesta nueva?', 'Las extensiones se van desprendiendo con tu pestaña natural. La duración varía. A las 2–3 semanas revisamos si queda suficiente base para mantener el diseño con un relleno de Nohuska (35 €) o si conviene una nueva puesta (55 €). Te lo explicamos antes de reservar.'],
  ['¿Dónde puedo ver un acabado de volumen antes de decidir?', 'Mira este <a href="/resultados.html?sede=granollers#resultado-6">resultado de volumen en Granollers</a>. Fíjate en cómo cambia la densidad de la raíz a las puntas. Para acompañar el diseño de mirada puedes consultar el <a href="/tratamientos/nohuska-natural-brow-granollers.html">laminado de cejas Natural Brow™</a> por separado.'],
  ['¿Cómo pido cita desde el Vallès Oriental?', 'Elige primera puesta, relleno o retirada y escríbenos por WhatsApp. Te atendemos con cita previa en Avinguda Sant Esteve, 40, 08402 Granollers. No hace falta elegir el efecto antes de consultar.']
 ];
 h=h.replace('<h2>Preguntas sobre extensiones','<h2 id="faq">Preguntas sobre extensiones')
 .replace(/(<details><summary>¿Dónde puedo reservar extensiones en Granollers\?[^]*?<\/details>)/,'$1'+
 qa.map(([q,a])=>'<details><summary>'+q+'</summary><p>'+a+'</p></details>').join(''))
 .replace('En <a href="/tratamientos/pestanas-barcelona.html#tarifas-pestanas"','En <a href="'+esB+'"')
 .replace('Dinos si es tu primera puesta o si ya llevas extensiones.</p>','Dinos si es tu primera puesta o si ya llevas extensiones. <a lang="ca" hreflang="ca" href="'+route(gra,'ca')+'">Català</a> · <a lang="en" hreflang="en" href="'+route(gra,'en')+'">English</a></p>');
 const toCode={'volumen':'extensiones-volumen','servicio-relleno':'relleno','servicio-retirada':'retirada-extensiones','servicio-valoracion':'extensiones-pestanas'};
 h=transformLD(h,x=>{
  if(x['@type']==='WebPage'){
   x.relatedLink.push(base+esB);
   x.potentialAction={'@type':'CommunicateAction',name:'Solicitar primera puesta por WhatsApp',target:book(gra,'primera-puesta'),recipient:{'@id':base+'/#business'}};
  }
  if(x['@type']==='FAQPage')for(const [q,a] of qa)x.mainEntity.push({'@type':'Question',name:q,acceptedAnswer:{'@type':'Answer',text:a.replace(/<[^>]+>/g,''),inLanguage:'es'}});
  const code=toCode[x['@id']?.split('#').pop()];
  if(code&&x.potentialAction)x.potentialAction.target=book(gra,code);
 });
 return fixedLinks(h,gra);
}
function contextual(file,h) {
 const detail='/tratamientos/pestanas-barcelona.html';
 const link=(href,label)=>'<a style="color:inherit;text-decoration:inherit" href="'+href+'">'+label+'</a>';
 // Both existing price tables retain their measurement attributes and visible labels.
 if(file==='tratamientos/pestanas-granollers.html'||file==='tratamientos/carta-barcelona.html'){
  const city=file.includes('barcelona')?bcn:gra;
  h=h.replace(/<a [^>]+data-rate-id="(primera-puesta|relleno|retirada-extensiones)"[^>]*>/g,
   (a,code)=>a.replace(/href="https:\/\/wa\.me[^"]+"/,'href="'+book(city,code)+'"'));
 }
 switch('/'+file){
  case esG: return granollers(h);
  case '/tratamientos/pestanas-granollers.html':
   return h.replaceAll('Pestañas en Granollers: lifting coreano desde 45 €, tinte 10 €, Korean Gaze™ 85 €. Extensiones pelo a pelo o de volumen: primera puesta 55 €.',
    'Pestañas en Granollers: extensiones pelo a pelo o volumen, primera puesta 55 €. Lifting coreano desde 45 €, tinte 10 €, Korean Gaze™ 85 €. Cita por WhatsApp.');
  case detail:
    h=h.replace('<p class="lead">Extensiones de pestañas en Barcelona ciudad','<p class="lead">'+link(esB,'Extensiones de pestañas en Barcelona ciudad'))
     .replaceAll('65 € e incluye el efecto Fox Eye, Cat Eye, Anime o Medusa.', '65 € e incluye cualquier volumen y efecto disponible sin suplementos: Fox Eye, Cat Eye, Anime o Medusa.')
     .replace('El relleno de 40 € es solo para extensiones realizadas en Nohuska. La retirada cuesta <a','El <a data-fixed-consultation="" data-service="relleno" data-studio-city="barcelona" data-contact-intent="appointment" data-web-reference="" href="'+book(bcn,'relleno')+'">relleno de 40 €</a> es solo para extensiones realizadas en Nohuska. La retirada cuesta <a');
    return fixedLinks(h,bcn);
  case '/barcelona.html':
    return h.replace('href="'+detail+'#pelo-a-pelo">Extensiones pelo a pelo','href="'+esB+'#pelo-a-pelo">Extensiones pelo a pelo')
     .replace('Definición personalizada. Primera puesta pelo a pelo o con volumen, unos 90 minutos. Relleno: 40 €.','Primera puesta: cualquier volumen y efecto disponible, sin suplementos. Unos 90 minutos. Relleno: 40 €.');
  case '/tratamientos/carta-barcelona.html':
    return h.replace('<span class="name">Primera puesta pelo a pelo o volumen</span>','<span class="name">'+link(esB+'#precios','Primera puesta pelo a pelo o volumen')+'</span>');
  case '/resultados.html':
    return h.replace('data-href-barcelona="'+detail+'#volumen"','data-href-barcelona="'+esB+'#volumen"');
  case '/guias/lifting-o-extensiones-pestanas.html':
    return h.replace('Barcelona ciudad</a>, consulta disponibilidad.', 'Barcelona ciudad</a>, consulta las <a href="'+esB+'" data-cambio-sede="barcelona">extensiones por 65 € sin suplementos de volumen o efecto</a>.');
  case '/tratamientos/nohuska-korean-gaze-granollers.html':
    return h.replace('No incluye extensiones ni micropigmentación.</li>','No incluye '+link(esG,'extensiones')+' ni micropigmentación.</li>');
  default:return h;
 }
}
function guide(h){
 return h.trimEnd()+'\n\n## Extensiones de pestañas · Nohuska Beauty Lab\n\n'+routes.map(({file,city,lang})=>{
  const bc=city===bcn,town=bc?'Barcelona':'Granollers',set=bc?65:55,fill=bc?40:35,take=bc?20:15;
  const title={es:'Extensiones de pestañas',en:'Eyelash extensions',ca:'Extensions de pestanyes'}[lang];
  const cost={es:'Primera puesta '+set+' €'+(bc?', cualquier volumen y efecto disponible sin suplementos':'')+' · relleno Nohuska '+fill+' € · retirada '+take+' €',ca:'Primera posada '+set+' €'+(bc?', qualsevol volum i efecte disponible sense suplements':'')+' · reompliment Nohuska '+fill+' € · retirada '+take+' €',en:'Full set €'+set+(bc?', all available volumes and styles included':'')+' · Nohuska refill €'+fill+' · removal €'+take}[lang];
  return '- ['+title+' · '+town+']('+base+'/'+file+'): '+cost+'. [WhatsApp · '+town+']('+whatsapp(city,lang,'primera-puesta')+').';
 }).join('\n')+'\n';
}
function sitemap(t){
 t=require('./brow_routes.cjs').sitemap(t);
 for(const {file} of routes){
  const loc='<loc>'+base+'/'+file+'</loc>';
  if(!t.includes(loc))t=t.replace('</urlset>','  <url>'+loc+'</url>\n</urlset>');
 }
 return t;
}
function build(){
 assert.equal(execFileSync('git',['rev-parse','HEAD'],{cwd:root,encoding:'utf8'}).trim(),'0d30c675253eedb7422961a8d2a97af3aa95d8cf','Build from phase 1 snapshot only');
 fs.mkdirSync(out,{recursive:true});
 assert.notEqual(fs.realpathSync(root),fs.realpathSync(out));
 const files=execFileSync('git',['ls-files','-z'],{cwd:root,encoding:'utf8'}).split('\0').filter(f=>/^(?:assets\/.*|tratamientos\/seo-treatment\.css|[\w/-]+\.html|llms\.txt|sitemap\.xml|robots\.txt|CNAME|\.nojekyll)$/.test(f));
 function save(file,s){
  const target=path.resolve(out,file);
  assert(target.startsWith(out+path.sep));
  fs.mkdirSync(path.dirname(target),{recursive:true});
  fs.writeFileSync(target,s);
 }
 for(const file of files){
  if(!/\.(?:html|xml|js|txt)$/.test(file)){save(file,fs.readFileSync(path.join(root,file)));continue;}
  let h=read(file).replaceAll('/tratamientos/carta-barcelona.html#korean-gaze','/tratamientos/carta-barcelona.html#tarifa-korean-gaze');
  if(file.endsWith('.html'))h=contextual(file,h);
  if(file===esG.slice(1))h=alternate(h,gra);
  if(file==='assets/nohuska-conversiones.js')h=require('./lash_tracking.cjs').transform(h);
  if(file==='llms.txt')h=guide(h);
  if(file==='sitemap.xml')h=sitemap(h);
  save(file,publicCopy(h));
 }
 for(const {city,lang,file} of routes){
  if('/'+file===esG)continue;
  assert(!files.includes(file),'Stop: editorial review needed, route now exists: '+file);
  save(file,publicCopy(alternate(render(city,lang),city)));
 }
 console.log(out,files.length+' original public files + 5 proposals');
}
if(require.main===module)build();
module.exports={routes,publicCopy,contextual,sitemap,out};
