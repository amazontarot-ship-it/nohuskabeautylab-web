'use strict';
// Una sola matriz de destinos. En las páginas compartidas la sede viaja en el
// enlace, no en una cookie, una redirección o una deducción por geolocalización.
const {tarifa}=require('./tarifas.cjs');
const photos=require('./fotos_adaptativas.cjs');
const base='https://nohuska.com/', dir='tratamientos/';
const carta=dir+'carta-barcelona.html', men=dir+'nohuska-men-granollers.html';
const sede={
  granollers:{name:'Granollers',address:'Avinguda Sant Esteve, 40',postal:'08402',id:base+'#business'},
  barcelona:{name:'Barcelona',address:'Carrer de Provença, 238, bajos 2',postal:'08008',id:base+'#barcelona'}
};
function ficha(file){
  file=file.replace(/^\//,'').split(/[?#]/)[0];
  if(file===men||file==='smile.html')return 'compartida';
  if(/(?:^|-)barcelona\.html$/.test(file))return 'barcelona';
  if(/-(granollers|valles-oriental)\.html$/.test(file)||file==='navidad-2026.html')return 'granollers';
  return 'compartida';
}
const groups=[
 ['cejas','Cejas','cejas-granollers','mantenimiento-cejas diseno-cejas tinte-hibrido laminado-sin-tinte natural-brow-con-tinte microblading nanoblading powder-brows tecnica-mixta correccion repaso-nohuska retoque-anual-cejas valoracion-cejas'],
 ['pestanas','Pestañas','pestanas-granollers','tinte-pestanas lifting-sin-tinte lifting-con-tinte korean-gaze primera-puesta relleno retirada-extensiones'],
 ['labios','Labios','micropigmentacion-labios-granollers','lip-blush labios-3d dark-lips repaso-labios neutralizacion-adicional retoque-anual-labios valoracion-labios hydra-lips hydra-lips-color bono-hydra-lips bono-hydra-lips-color'],
 ['rostro','Micropigmentación facial','micropigmentacion-granollers','signature-freckles blush contouring ojeras lunar pack-duo pack-fortuna valoracion-facial'],
 ['skincare','Skincare','limpieza-facial-coreana-granollers','kbeauty silk-skin-ritual-complemento silk-skin-ritual dermapen-facial dermapen-cuello dermapen-escote dermapen-3 dermapen-5 skin-consulting valoracion-piel luxury-skin-journey diamond-skin-journey'],
 ['capilar','Micropigmentación capilar','micropigmentacion-capilar-granollers','capilar-entradas capilar-coronilla capilar-densidad capilar-completa capilar-femenino capilar-mantenimiento cicatrices-localizadas cicatrices-fue cicatrices-fut densificacion-injerto valoracion-capilar'],
 ['nohuska-men','Nohuska Men','nohuska-men-granollers','men-mantenimiento men-premium men-laminado men-natural-brow men-bigote men-facial men-microblading men-nanoblading men-powder-brows men-tecnica-mixta men-correccion men-repaso men-retoque men-essential men-signature men-total men-diamond'],
 ['nohuska-smile','Nohuska Smile','smile','diamond-touch diamond-duo diamond-trio diamond-quartet fantasy-gem vampire-smile butterfly diamond-constellation signature-smile']
].map(([id,name,slug,list])=>({id,name,file:slug==='smile'?'smile.html':dir+slug+'.html',codes:list.split(' ')}));
const group=new Map(groups.flatMap(g=>g.codes.map(code=>[code,g])));
const granAnchors={
 'korean-gaze':'korean-gaze','repaso-labios':'repaso-labios','neutralizacion-adicional':'neutralizacion-adicional',
 'retoque-anual-labios':'retoque-anual-labios','capilar-entradas':'entradas','capilar-coronilla':'coronilla',
 'capilar-densidad':'densidad','capilar-completa':'efecto-rapado','capilar-mantenimiento':'mantenimiento',
 'cicatrices-localizadas':'cicatrices','cicatrices-fue':'cicatrices-fue','cicatrices-fut':'cicatriz-fut',
 'densificacion-injerto':'post-injerto','valoracion-capilar':'valoracion-capilar'
};
function destino(city,code){
  const g=group.get(code);
  if(!sede[city]||!g)throw Error('Destino desconocido: '+city+'/'+code);
  if(city==='barcelona')return base+carta+'#tarifa-'+code;
  if(code==='retirada-extensiones')return base+dir+'extensiones-pestanas-granollers.html#retirada';
  return base+g.file+(ficha(g.file)==='compartida'?'?sede=granollers':'')+'#'+(granAnchors[code]||'tarifa-'+code);
}
const bcn={
 'cejas-granollers':'micropigmentacion-cejas-barcelona','micropigmentacion-cejas-granollers':'micropigmentacion-cejas-barcelona',
 'lifting-pestanas-granollers':'pestanas-barcelona#lifting-sin-tinte',
 'extensiones-pestanas-granollers':'pestanas-barcelona#pelo-a-pelo',
 'pestanas-granollers':'pestanas-barcelona','nohuska-korean-gaze-granollers':'pestanas-barcelona#korean-gaze',
 'tinte-hibrido-cejas-granollers':'carta-barcelona#tarifa-tinte-hibrido',
 'nohuska-natural-brow-granollers':'laminado-cejas-barcelona',
 'micropigmentacion-labios-granollers':'micropigmentacion-labios-barcelona',
 'micropigmentacion-capilar-granollers':'micropigmentacion-capilar-barcelona',
 'micropigmentacion-pecas-granollers':'freckles-barcelona',
 'micropigmentacion-granollers':'micropigmentacion-barcelona',
 'limpieza-facial-coreana-granollers':'limpieza-facial-barcelona',
 'powder-brows-granollers':'micropigmentacion-cejas-barcelona#bcn-powder-brows',
 'micropigmentacion-blush-granollers':'carta-barcelona#tarifa-blush',
 'facial-contouring-granollers':'carta-barcelona#tarifa-contouring',
 'camuflaje-ojeras-granollers':'carta-barcelona#tarifa-ojeras',
 'laminado-bigote-granollers':'carta-barcelona#tarifa-men-bigote',
 'centro-estetica-granollers':'carta-barcelona'
};
const gra={
 'micropigmentacion-cejas-barcelona':'micropigmentacion-cejas-granollers',
 'pestanas-barcelona':'pestanas-granollers','laminado-cejas-barcelona':'nohuska-natural-brow-granollers',
 'micropigmentacion-labios-barcelona':'micropigmentacion-labios-granollers',
 'micropigmentacion-capilar-barcelona':'micropigmentacion-capilar-granollers',
 'freckles-barcelona':'micropigmentacion-pecas-granollers',
 'micropigmentacion-barcelona':'micropigmentacion-granollers','limpieza-facial-barcelona':'limpieza-facial-coreana-granollers'
};
const common=dir+'guia-tratamientos-nohuska.html';
const escape=s=>s.replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;');
const get=(tag,k)=>tag.match(new RegExp('\\s'+k+'="([^"]*)"'))?.[1];
function set(tag,key,value){
  const found=get(tag,key);
  if(found===value)return tag;
  return found==null?tag.slice(0,-1)+' '+key+'="'+value+'">':tag.replace(' '+key+'="'+found+'"',' '+key+'="'+value+'"');
}
const qa=(f,city,hash='')=>'/'+f+'?sede='+city+hash;
const route=(key)=>{const [f,id]=key.split('#');return '/'+dir+f+'.html'+(id?'#'+id:'')};
const toBCN={
  'diseno-cejas':'tarifa-diseno-cejas','depilacion-cejas':'tarifa-mantenimiento-cejas',
  'ojeras':'tarifa-ojeras','blush':'tarifa-blush','contouring':'tarifa-contouring','dermapen':'tarifa-dermapen-facial',
  'rutina':'tarifa-skin-consulting','valoracion-piel':'tarifa-valoracion-piel',
  'lunares':'tarifa-lunar','alisado-bigote':'tarifa-men-bigote'
};
const localHash={
 'micropigmentacion-capilar-barcelona':'densidad-femenina entradas coronilla efecto-rapado densidad cicatrices cicatrices-fue cicatriz-fut post-injerto mantenimiento valoracion-capilar',
 'micropigmentacion-cejas-barcelona':'microblading nanoblading bcn-powder-brows bcn-tecnica-mixta bcn-correccion bcn-repaso-nohuska',
 'pestanas-barcelona':'lifting-sin-tinte lifting-con-tinte pelo-a-pelo volumen tinte-pestanas korean-gaze retirada',
 'laminado-cejas-barcelona':'laminado-sin-tinte natural-brow-con-tinte valoracion-gratuita',
 'micropigmentacion-labios-barcelona':'lip-blush candy-lips powder-lips labios-3d dark-lips precios-labios',
 'freckles-barcelona':'signature-freckles beauty-spot pack-duo pack-fortuna',
 'limpieza-facial-barcelona':'ritual dermaplaning facial-hombre'
};
// Solo los vínculos de cambio identificados en el contenido admiten otra sede.
function routeFor(city,f,hash='',label=''){
  const bc=city==='barcelona',slug=f.slice(dir.length,-5),id=hash.slice(1);
  if(f===men||f==='smile.html'){
    if(bc)return '/'+carta+'#'+(id.startsWith('tarifa-')?id:f===men?'nohuska-men':'nohuska-smile');
    return qa(f,city,hash==='#cita-barcelona'?'#cita-granollers':hash);
  }
  if(f===common&&bc){
    if(id.startsWith('bcn-')&&group.has(id.slice(4)))return '/'+carta+'#tarifa-'+id.slice(4);
    if(!hash||groups.some(g=>g.id===id))return '/'+carta+hash;
  }
  if(ficha(f)==='compartida'){
    if(f==='index.html'&&bc&&!hash)return '/barcelona.html';
    return qa(f,city,hash);
  }
  if(ficha(f)===city)return '/'+f+hash;
  if(bc){
    if(id.startsWith('tarifa-')||toBCN[id])return '/'+carta+'#'+(toBCN[id]||id);
    const target=bcn[slug];
    if(!target)return null;
    const targetSlug=target.split('#')[0];
    if(id&&localHash[targetSlug]?.split(' ').includes(id))return route(targetSlug+hash);
    if(id==='precios')return '/'+carta+'#'+(groups.find(g=>g.file===f)?.id||'precios');
    if(id==='resultado-nanoblading')return route('micropigmentacion-cejas-barcelona#caso-nanoblading');
    return route(target);
  }
  if(gra[slug]){
    if(slug==='micropigmentacion-capilar-barcelona'&&localHash[slug].split(' ').includes(id))return route(gra[slug]+hash);
    return route(gra[slug]);
  }
  return null;
}
function internal(tag,href,label,file,city){
  if(!href||href.startsWith('#')||/^(?:tel:|mailto:|https?:|\/\/)/i.test(href))return tag;
  const u=new URL(href.replaceAll('&amp;','&'),base+file);
  const target=u.pathname.slice(1)||'index.html',hash=u.hash;
  if(!target.endsWith('.html'))return tag;
  if(get(tag,'data-cambio-sede'))return tag;
  if(target===file&&hash&&!u.search&&!['smile.html',men].includes(file))return tag;
  const other=ficha(target);
  // La guía rotula estas tarifas como Granollers y en Resultados figura la
  // ciudad de cada trabajo junto al nombre. No sustituir el destino por 49/59 €.
  if((file===common||file==='resultados.html')&&target===dir+'nohuska-natural-brow-granollers.html'&&
     ['#natural-brow-con-tinte','#laminado-sin-tinte'].includes(hash)&&(file==='resultados.html'||/45 €|55 €/.test(label)))
    return set(tag.replace(/ data-href-(?:barcelona|granollers)="[^"]*"/g,''),'data-cambio-sede','granollers');
  if(city==='barcelona'&&/^Guía (?:completa de |de )micropigmentación/i.test(label)){
    if(file===dir+'micropigmentacion-capilar-barcelona.html')return set(tag,'href','#precios');
    if(file===dir+'micropigmentacion-barcelona.html')return set(tag,'href','#precios-barcelona');
  }
  let explicit=/Granollers|Vallès Oriental/i.test(label)?'granollers':/Barcelona|Provença/i.test(label)?'barcelona':null;
  if(hash==='#cita-granollers')explicit='granollers';
  if(hash==='#cita-barcelona')explicit='barcelona';
  if(/-valles-oriental\.html$/.test(target)||target==='navidad-2026.html')explicit='granollers';
  if(target==='barcelona.html'&&city!=='barcelona')explicit='barcelona';
  if(file==='mapa-del-sitio.html'&&other!=='compartida')explicit=other;
  if(city==='granollers'&&other==='barcelona'&&!explicit)explicit='barcelona'; // enlaces en frases que nombran Barcelona
  function urlFor(c){
    const value=routeFor(c,target,hash,label);
    if(!value)return null;
    const out=new URL(value,base);
    for(const [k,v] of u.searchParams)if(k!=='sede')out.searchParams.append(k,v);
    return escape(out.pathname+out.search+out.hash);
  }
  if(explicit&&explicit!==city&&!(explicit==='granollers'&&city==='barcelona'&&/nohuska-men/.test(target)&&hash==='#cita-barcelona')){
    if(other==='compartida'&&urlFor(explicit))tag=set(tag,'href',urlFor(explicit));
    return set(tag,'data-cambio-sede',explicit);
  }
  if(city==='compartida'||file===men){
    for(const town of ['barcelona','granollers']){
      const dest=urlFor(town);
      if(dest)tag=set(tag,'data-href-'+town,dest);
    }
    return tag;
  }
  if(other===city&&!u.searchParams.has('sede'))return tag;
  const dest=urlFor(city);
  return dest?set(tag,'href',dest):tag;
}
const wa='https://wa.me/34624011715?text=';
const encoded=text=>wa+encodeURIComponent(text).replaceAll('(','%28').replaceAll(')','%29');
function stamped(href){
  const decoded=new URL(href).searchParams.get('text')||'';
  const [msg,ref]=decoded.split('\n\nReferencia: ');
  const town=ref?.match(/-(BARCELONA|GRANOLLERS|VALLES-ORIENTAL)-DIRECTO-/)?.[1];
  if(!town)return href;
  const place=sede[town==='BARCELONA'?'barcelona':'granollers'];
  if(msg.includes(place.name))return href;
  return encoded(msg+'\nSede: '+place.name+' · '+place.address+'.\n\nReferencia: '+ref);
}
function contact(tag,file,city){
  const href=get(tag,'href');
  const msg=new URL(href).searchParams.get('text')||'';
  const [body,ref]=msg.split('\n\nReferencia: ');
  const fixed=ref?.match(/^WEB-(.+)-(BARCELONA|GRANOLLERS|VALLES-ORIENTAL)-DIRECTO-/);
  const own=fixed?(fixed[2]==='BARCELONA'?'barcelona':'granollers'):null;
  if(file==='nohuska-partners.html'||file==='formacion.html'||file==='opina.html')return tag;
  const code=get(tag,'data-rate-id');
  if((file==='smile.html'&&code)||(file.startsWith('guias/')&&own==='granollers')){
    const generic=body.replace(/ en Granollers/gi,'').replace(/\nSede: Granollers.*/g,'');
    const gr=code?tarifa('granollers',code).url:href;
    const bc=code?tarifa('barcelona',code).url:encoded(msg.replaceAll('Granollers','Barcelona ciudad').replace('-GRANOLLERS-','-BARCELONA-'));
    tag=set(tag,'data-href-barcelona',stamped(bc));
    tag=set(tag,'data-href-granollers',stamped(gr));
    tag=set(tag,'data-studio-city','sin-especificar');
    tag=set(tag,'href',encoded(generic+'\n\nReferencia: '+ref.replace('-GRANOLLERS-','-SIN-ESPECIFICAR-')));
    if(get(tag,'aria-label'))tag=set(tag,'aria-label',get(tag,'aria-label').replace(/ en Granollers/gi,''));
  }else if(own&&own!==city&&city!=='compartida'){
    tag=set(tag,'data-cambio-sede',own);
  }
  if(get(tag,'data-contact-intent')==='appointment'&&/solicitar una valoración gratuita/i.test(body)){
    tag=set(tag,'data-contact-intent','valuation');
  }
  if(own&&!get(tag,'data-studio-city')&&!get(tag,'data-smp-location')&&!get(tag,'data-freckle-location'))
    tag=set(tag,'data-studio-city',own);
  return tag;
}
function format(file,h){
  const city=ficha(file);
  h=h.replace(/<body\b[^>]*>/,tag=>set(tag,'data-sede',city))
    .replace(/(src="[^"]*assets\/(?:rediseno\/js\/(?:site|legacy-links)|nohuska-(?:conversiones|recorrido))\.js)(?:\?v=[^"]*)?"/g,'$1?v=20261227-sedes2"')
    .replace('<span class="label">Mapa de Granollers</span>','<span class="label" data-map-title>Mapa de Granollers</span>');
  if(h.includes('data-menu-toggle')&&!h.includes('sedes-sin-js.css'))
    h=h.replace('</head>','<noscript><link rel="stylesheet" href="/assets/rediseno/css/sedes-sin-js.css"></noscript></head>');
  if(['404.html','aviso-legal.html','privacidad.html'].includes(file)&&!h.includes('data-retorno-sede'))
    h=h.replace('</body>','<script defer data-retorno-sede src="/assets/rediseno/js/legacy-links.js?v=20261227-sedes2"></script></body>');
  if(file==='404.html')h=h.replaceAll(' href="index.html"',' href="/"');
  {
    h=h.replace(/<a\b[^>]*>[\s\S]*?<\/a>/g,anchor=>{
      const tag=anchor.slice(0,anchor.indexOf('>')+1),href=get(tag,'href');
      if(!href)return anchor;
      const label=anchor.replace(/<[^>]*>/g,' ').replace(/\s+/g,' ').trim();
      let updated=href.startsWith(wa)?contact(tag,file,city):internal(tag,href,label,file,city);
      if((file==='contacto.html'||file==='opina.html')&&/maps\.apple|google\.com\/maps/.test(href))
        updated=set(updated,'data-studio-city',href.includes('08008')?'barcelona':'granollers');
      return updated+anchor.slice(tag.length);
    }).replace(/https:\/\/wa\.me\/34624011715\?text=[^"<>\s]+/g,stamped);
  }
  return photos.format(file,h);
}
function llms(t){
  return t.replace(/https:\/\/wa\.me\/34624011715\?text=[^)<>\s]+/g,stamped);
}
module.exports={carta,sede,groups,ficha,destino,format,llms};
