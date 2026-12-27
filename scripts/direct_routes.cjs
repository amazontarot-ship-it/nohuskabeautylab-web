'use strict';
// Reservas visibles: la carta es la fuente de precio y nombre. Utilizar solo sedes autorizadas.
const home='https://nohuska.com/', wa='https://wa.me/34624011715?text=';
const page=key=>'tratamientos/'+key+'.html';
const guide=page('guia-tratamientos-nohuska'),directory='mapa-del-sitio.html';
const families={
 'cejas':['cejas','diseño y tratamientos de cejas'],
 'pestanas':['pestanas','tratamientos de pestañas'],
 'micropigmentacion-labios':['labios','color y cuidado de labios'],
 'micropigmentacion':['micropigmentacion-facial','micropigmentación facial'],
 'limpieza-facial-coreana':['skincare','higiene y cuidado facial'],
 'micropigmentacion-capilar':['capilar','micropigmentación capilar'],
 'nohuska-men':['nohuska-men','Nohuska Men'],
 'smile':['smile','Nohuska Smile · gemas dentales']
};
const cards=Object.fromEntries(Object.entries(families).map(([k,v])=>[k==='smile'?'smile.html':page(k+'-granollers'),v]));
const attr=(tag,k)=>tag.match(new RegExp(' '+k+'="([^"]*)"'))?.[1];
const set=(tag,k,v)=>attr(tag,k)!=null?tag.replace(new RegExp(' '+k+'="[^"]*"'),' '+k+'="'+v+'"'):tag.slice(0,-1)+' '+k+'="'+v+'">';
const plain=s=>s.replace(/<span class="sig">Firma<\/span>/g,'').replace(/<[^>]*>/g,'').replace(/&amp;/g,'&').replace(/\s+/g,' ').trim();
const urlFor=f=>home+(f==='index.html'?'':f);
const tags=/<a\b[^>]*href="https:\/\/wa\.me\/34624011715\?text=[^"]*"[^>]*>/g;
const ld=/(<script type="application\/ld\+json"[^>]*>)([^]*?)(<\/script>)/g;
// Los textos de WhatsApp actuales se conservan. A los enlaces sin origen se les
// proporciona un único sufijo de respaldo que el JS sustituye con el origen real.
const codes={
 'henna-lips':'general','ritual-nohuska-masaje':'general','formacion':'academy','navidad-2026':'navidad','the-soul-of-nohuska':'estudio','valentina':'estudio',
 'smile':'smile','contacto':'consulta','opina':'resena','resultados':'resultados',
 'guia-tratamientos-nohuska':'guia-tratamientos','micropigmentacion-labios-curacion-cuidados':'labios',
 'lifting-o-extensiones-pestanas':'pestanas','limpieza-facial-coreana-que-es':'limpieza-facial',
 'camuflaje-ojeras':'ojeras','centro-estetica':'general','micropigmentacion-blush':'blush',
 'facial-contouring':'contouring','nohuska-korean-gaze':'korean-gaze','nohuska-natural-brow':'nohuska-brow',
 'tinte-hibrido-cejas':'tinte-cejas','laminado-bigote':'men-bigote','micropigmentacion-labios':'labios',
 'limpieza-facial-coreana':'limpieza-facial'
};
const subjects=['Signature Freckles','Nanoblading Signature','Scalp Micropigmentation','Brow Architecture'];
const courseCodes=['academy-pecas','academy-nanoblading','academy-capilar','academy-cejas'];
const key=f=>f.split('/').pop().replace(/(-(granollers|valles-oriental))?\.html$/,'');
function contact(tag,file,urls){
 const href=attr(tag,'href'),msg=new URL(href).searchParams.get('text');
 if(msg.includes('Referencia: WEB-'))return tag;
 const code=key(file),course=file==='formacion.html'?subjects.findIndex(x=>msg.includes(x)):-1;
 const treatment=/reservar una limpieza facial coreana vegana K-Beauty de 50 € en Granollers/.test(msg)?'kbeauty':
   /pedir una valoración gratuita de cejas en Granollers/.test(msg)?'valoracion-cejas':null;
 const service=treatment||attr(tag,'data-service')||courseCodes[course]||codes[code]||(file.startsWith('tratamientos/')?code:'general');
 const where=attr(tag,'data-studio-city')||(/Granollers/i.test(msg)?'granollers':
    /-valles-oriental\.html$/.test(file)?'valles-oriental':
    /-granollers\.html$/.test(file)||file==='navidad-2026.html'?'granollers':'sin-especificar');
 const ref='WEB-'+service.toUpperCase()+'-'+where.toUpperCase()+'-DIRECTO-O-DESCONOCIDO';
 const address=href+encodeURIComponent('\n\nReferencia: '+ref);
 urls.set(href,address);
 tag=set(set(tag,'href',address),'data-service',service);
 if(course>=0)tag=set(tag,'id',courseCodes[course]);
 if(where!=='valles-oriental')tag=set(tag,'data-studio-city',where);
 return set(tag,'data-web-reference','');
}
function studio(f,city){
 const [id,subject]=cards[f],bcn=city==='barcelona',label=bcn?'Barcelona ciudad':'Granollers';
 const extra=id==='capilar'?' data-smp-type="valoracion_capilar" data-smp-location="'+city+'"':'';
 const msg='Hola, Nohuska. Me interesa '+subject+' en '+label+'. ¿Podéis orientarme y decirme qué fechas tenéis disponibles?';
 return '<a id="cita-'+city+'" href="'+wa+encodeURIComponent(msg)+'" data-fixed-consultation="" data-studio-city="'+city+
    '" data-service="'+id+'" data-contact-intent="information"'+extra+' data-cta-position="carta-'+city+'" aria-label="Consultar '+subject+' en '+label+' por WhatsApp">'+label+'</a>';
}
function priceMenu(file,main){
 const local=studio(file,'granollers'),city=studio(file,'barcelona'),where=local+' o '+city;
 return main.replace(/<section\b[^>]*id="carta"[^]*?<\/section>/,card=>{
   let text='Pulsa el precio para '+local+' o consulta disponibilidad en '+city+'.';
   if(file==='smile.html')text='Pulsa el diseño para '+local+' o consulta tu gema en '+city+'.';
   if(file===page('limpieza-facial-coreana-granollers'))text='Valoración de piel gratuita en '+where+'. Precios para ambas sedes.';
   if(file===page('nohuska-men-granollers'))text='Valoración gratuita en '+where+'. Precios para ambas sedes.';
   return card.replace('<div class="container">','<div class="container" id="precios">')
    .replace(/<p>([^]*?)<\/p>/,(_,old)=>'<p>'+(old.startsWith('Entradas:')?old.replace('Pulsa el precio para pedir tu valoración gratuita en Granollers.','Pide tu valoración gratuita en '+where+'.'):text)+'</p>')
    .replace(/<li\b[^>]*>[^]*?<\/li>/g,row=>{
       const rate=row.match(/<a [^>]+data-rate-id="([^"]+)"[^>]*>/);
       if(!rate||attr(rate[0],'id')||attr(row.split('>')[0],'id'))return row;
       return row.replace(/^<li/,'<li id="tarifa-'+rate[1]+'"');
    });
 });
}
function anchor(main,id,pattern){
 if(main.includes(' id="'+id+'"'))return main;
 return main.replace(pattern,t=>attr(t,'id')?t:set(t,'id',id));
}
function editorial(file,m,doc){
 if(cards[file])m=priceMenu(file,m);
 if(file==='index.html')return m.replace('Ocho especialidades</a>. Un mismo propósito:', 'Ocho especialidades y sus precios</a>. Un propósito:');
 if(file==='pecas/index.html')return m.replace('consulta tu diseño en Granollers o Barcelona.', 'consulta tu diseño en Granollers o <a href="/tratamientos/micropigmentacion-barcelona.html" style="color:inherit;text-decoration:inherit">Barcelona ciudad</a>.');
 if(file==='contacto.html')return m.replace('Mismas tarifas.', '<a href="/'+guide+'">Mismas tarifas</a>.');
 if(file===guide){
   m=m.replace('Compara precios y consulta el ', 'Consulta los precios de Nohuska por especialidad o el ')
    .replace('Diseño, laminado y <a','¿Poco pelo o cejas rebeldes? Compara laminado y <a')
    .replace('según el efecto que buscas.', 'para ganar curva o longitud.')
    .replace('Hidratación y <a','¿Hidratación o color? Descubre la <a')
    .replace('Compara <a href="/tratamientos/micropigmentacion-capilar-barcelona.html">densidad y efecto rapado en Barcelona</a> según tu punto de partida.', 'Si se ensancha la raya, consulta <a href="/tratamientos/micropigmentacion-capilar-barcelona.html#densidad-femenina">densidad femenina en Barcelona</a>.');
   for(const [group,code] of [['Cejas','cejas'],['Pestañas','pestanas'],['Labios','micropigmentacion-labios'],['Rostro','micropigmentacion'],['Skincare','limpieza-facial-coreana'],['Capilar','micropigmentacion-capilar']]){
     m=m.replace('<h2>'+group+'</h2>', '<h2><a href="/'+page(code+'-granollers')+'#precios" style="color:inherit;text-decoration:inherit" aria-label="'+group+' · ver todos los precios de Nohuska">'+group+'</a></h2>');
   }
   m=m.replace('href="/smile.html">Smile</a>','href="/smile.html#precios">Smile</a>')
    .replace('href="/tratamientos/nohuska-men-granollers.html">Nohuska Men</a>.','href="/tratamientos/nohuska-men-granollers.html#precios">Nohuska Men</a>.');
 }
 if(file==='navidad-2026.html')m=anchor(m,'vale-regalo',/<a [^>]+href="[^"]*tarjeta%20regalo[^"]*"[^>]*>/);
 if(!file.startsWith('tratamientos/')&&!['smile.html','formacion.html','navidad-2026.html'].includes(file))return m;
 if(!m.includes('https://wa.me/'))return m;
 if(!doc.includes(' id="reservar"'))m=anchor(m,'reservar',/<div class="actions"[^>]*>(?=<a [^>]*href="https:\/\/wa\.me)/);
 m=anchor(m,'valoracion-gratuita',/<a [^>]*data-contact-intent="valuation"[^>]*href="https:\/\/wa\.me[^"]+"[^>]*>/);
 m=anchor(m,'resultados',/<(?:div|section) class="(?:grid-3|results-grid)"[^>]*>(?=[^]{0,160}(?:resultado|antes-despues))/);
 return m;
}
// Las anclas identifican la línea y su enlace. No se asigna un importe a lo que requiere consulta.
function rates(h){
 const menu=h.match(/<section\b[^>]*id="carta"[^]*?<\/section>/)?.[0]||'';
 const rows=[];
 for(const [r] of menu.matchAll(/<li\b[^>]*>[^]*?<\/li>/g)){
   const tag=r.match(/<a [^>]+data-rate-id="[^"]+"[^>]*>/)?.[0];
   if(!tag)continue;
   const code=attr(tag,'data-rate-id'),id=attr(tag,'id')||attr(r.split('>')[0],'id');
   const name=plain(r.match(/class="name">([^]*?)<\/span>\s*<span class="amount"/)?.[1]||r.match(/<strong>([^<]+)<\/strong>/)[1]);
   const price=plain(r.match(/class="(?:amount|pack-price)">([^]*?)<\/span>/)[1]);
   if(!id||!code||!name||!price)throw Error('Línea de precio incompleta: '+code);
   rows.push({id,code,name,price,href:attr(tag,'href')});
 }
 return rows;
}
function schema(file,h,urls){
 const url=urlFor(file),rows=cards[file]?rates(h):[];
 const main=h.match(/<main\b[^]*?<\/main>/)?.[0]||'';
 const cityActions=['granollers','barcelona'].flatMap(city=>{
   const tag=main.match(new RegExp('<a [^>]*id="cita-'+city+'"[^>]*>'))?.[0];
   return tag&&attr(tag,'href')?.startsWith(wa)?[{'@type':'CommunicateAction',name:'Consultar disponibilidad en '+(city==='barcelona'?'Barcelona ciudad':'Granollers'),target:attr(tag,'href')}]:[];
 });
 return h.replace(ld,(m,open,raw,close)=>{
   const data=JSON.parse(raw,(key,value)=>urls.get(value)||value);
   const nodes=data['@graph']||[data];
   for(const node of nodes){
     if(!['WebPage','ContactPage','CollectionPage','AboutPage'].includes(node['@type']))continue;
     const refs=new Set(node.relatedLink||[]);
     if(file===guide)for(const card of Object.keys(cards))refs.add(home+card+'#precios');
     if(['index.html','contacto.html'].includes(file))refs.add(home+guide);
     if(file==='pecas/index.html')refs.add(home+page('micropigmentacion-barcelona'));
     if(cityActions.length){
       node.potentialAction=[...[].concat(node.potentialAction||[]),...cityActions];
       for(const city of ['barcelona','granollers'])refs.add(url+'#cita-'+city);
     }
     if(refs.size)node.relatedLink=[...refs];
     if(rows.length){
       // El precio es el ya impreso en cada línea. No duplicar las ofertas especializadas
       // ni tratar "desde", "gratis" o "tras valoración" como importes cerrados.
       const list={'@type':'ItemList','@id':url+'#lista-de-tarifas',url:url+'#precios',
         name:'Nohuska Beauty Lab · '+cards[file][1]+' · Tarifas',numberOfItems:rows.length,
         itemListElement:rows.map((r,j)=>({'@type':'ListItem',position:j+1,
           url:url+'#'+r.id,name:r.name+' · '+r.price,
           potentialAction:{'@type':'CommunicateAction',name:'Consultar '+r.name+' en Granollers',target:r.href}}))};
       node.mentions=[...[].concat(node.mentions||[]),list];
     }
   }
   return open+JSON.stringify(data)+close;
 });
}
function format(file,h){
 if(!h.includes(wa)||file==='opina.html')return h;
 const urls=new Map();
 h=h.replace(/<main\b[^]*?<\/main>/,m=>editorial(file,m,h));
 h=h.replace(tags,tag=>contact(tag,file,urls));
 if(!urls.size&&file!=='pecas/index.html')return h;
 h=h.replace(/nohuska-conversiones\.js\?v=[\w-]+/,'nohuska-conversiones.js?v=20261215-directo');
 return schema(file,h,urls);
}
function summary(text,read){
 const lines=['','## Precios de Nohuska y citas por especialidad','',
   'Tarifas por estudio: Granollers y Barcelona ciudad. Cita previa por WhatsApp. La solicitud no equivale a una cita confirmada.',
   'El nombre abre la tarifa oficial y su reserva para Granollers. El enlace de Barcelona abre la consulta de esa misma opción por WhatsApp.',''];
 for(const [file,[id,label]] of Object.entries(cards)){
   const h=read(file),url=urlFor(file);
   lines.push('### '+label[0].toUpperCase()+label.slice(1),'',
     '[Carta completa]('+url+'#precios) · [Consultar en Barcelona ciudad]('+url+'#cita-barcelona) · [Consultar en Granollers]('+url+'#cita-granollers)','');
   for(const r of rates(h)){
     const text=new URL(r.href).searchParams.get('text');
     if(!text.includes('Granollers')||!text.includes('-GRANOLLERS-'))throw Error('Revisar la sede de '+r.code);
     const {tarifa}=require('./tarifas.cjs');
     const gr=tarifa('granollers',r.code), bcn=tarifa('barcelona',r.code);
     const legacyBrow=['laminado-sin-tinte','natural-brow-con-tinte'].includes(r.code)&&
       text.includes('WEB-'+r.code.toUpperCase()+'-GRANOLLERS-')&&text.includes(gr.price);
     if(gr.price!==r.price || (!legacyBrow&&new URL(gr.url).searchParams.get('text')!==text))throw Error('Revisar la carta de Granollers: '+r.code);
     lines.push('- ['+r.name+']('+url+'#'+r.id+'): '+r.price+'. [WhatsApp Barcelona]('+bcn.url+')');
   }
   lines.push('');
 }
 lines.push('### Formación y regalos','');
 subjects.forEach((s,i)=>lines.push('- [Solicitar dossier de '+s+']('+home+'formacion.html#'+courseCodes[i]+')'));
 lines.push('- [Consultar tarjeta regalo]('+home+'navidad-2026.html#vale-regalo)','');
 const lashes=read(page('extensiones-pestanas-granollers'));
 const booking=[...lashes.matchAll(tags)].find(([tag])=>attr(tag,'data-cta-position')==='hero-extensiones-pestanas-granollers-solicitud');
 if(!booking)throw Error('Falta el enlace de cita de extensiones');
 text=text.replace('[WhatsApp](https://wa.me/34624011715)','[WhatsApp]('+attr(booking[0],'href')+')');
 const lips=read(page('micropigmentacion-labios-granollers'));
 const mapped=[...lips.matchAll(tags)].map(m=>attr(m[0],'href'));
 return text.replace(/https:\/\/wa\.me\/34624011715\?text=[^)\s]+/g,old=>mapped.find(x=>x.startsWith(old+'%0A%0AReferencia'))||old).trimEnd()+'\n'+lines.join('\n');
}
function sitemap(xml){
 // Solo actualizaciones de contenido de la carta y sus accesos, no cambios de versión de scripts.
 for(const f of [...Object.keys(cards),guide,'pecas/index.html','contacto.html','formacion.html','navidad-2026.html']){
   const start='<loc>'+home+f+'</loc><lastmod>';
   xml=xml.replace(new RegExp(start+'[^<]+'),()=>start+'2026-12-15');
 }
 return xml;
}
module.exports={format,summary,sitemap,cards,rates};
