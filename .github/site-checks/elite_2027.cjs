'use strict';
// Post-Dominio. Only public, verifiable information within existing answers and media.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const origin='https://nohuska.com', prefix='/tratamientos/';
const a=(href,text)=>'<a href="'+href+'">'+text+'</a>';
const example=(city,id,text)=>a('/resultados.html?sede='+city+'#resultado-'+id,text);
const g=(n,t)=>example('granollers',n,t), b=(n,t)=>example('barcelona',n,t);
const natural='nohuska-natural-brow-granollers',lam='laminado-cejas-barcelona';
const data={
 [lam]:['¿Qué incluye Natural Brow™ y en qué se diferencia del tinte solo?',
  'Si buscas laminado de cejas con diseño y tinte en el Eixample, '+a('#natural-brow-con-tinte','Natural Brow™ en Barcelona')+' incluye visagismo, diseño, depilación, laminado y tinte híbrido. Son 69 € en una cita de una hora aproximadamente. Si solo quieres realzar el color, el '+a('#tinte-hibrido','tinte híbrido con visagismo')+' cuesta 35 € sin laminado. Puedes pedir cita por WhatsApp desde la ficha de Natural Brow™.',
  'Laminado de cejas con diseño, depilación y tinte híbrido en Barcelona, Eixample. Natural Brow™: 69 € en aprox. 1 h. Sin tinte: 55 €. Reserva por WhatsApp.'],
 [natural]:['¿Qué laminado de cejas elijo en Granollers si tengo las puntas rebeldes o claras?',
  'Si las puntas se despeinan pero te gusta su color, el '+a('#laminado-sin-tinte','laminado de cejas sin tinte')+' cuesta 45 €. Si también quieres definir las puntas claras, elige '+a('#natural-brow-con-tinte','Natural Brow™ con tinte híbrido')+' por 55 € en total. En Granollers ambas citas incluyen visagismo, diseño, depilación y laminado y duran una hora aproximadamente. Si solo buscas color, el '+a(prefix+'tinte-hibrido-cejas-granollers.html#tinte-cejas-solo','tinte híbrido con visagismo')+' cuesta 35 € sin laminado. Para pedir cita, selecciona el tratamiento y pulsa WhatsApp.'],
 'diseno-cejas-barcelona':['¿Qué incluye el diseño de cejas en Barcelona por 20 €?',
  'Estudiamos tus facciones, acordamos la forma y depilamos el contorno. Si solo quieres conservar el dibujo que ya llevas, el mantenimiento cuesta 15 €. Para añadir color sin cambiar la dirección del pelo, consulta el '+a('#tarifa-tinte-hibrido','tinte híbrido')+'. Si quieres también peinarlo, compara el '+a(prefix+lam+'.html#natural-brow-con-tinte','laminado con diseño y tinte en Barcelona')+'.'],
 'tinte-hibrido-cejas-granollers':['¿Qué es el visagismo de cejas?',
  'Observamos dónde nace tu ceja, cómo se curva y dónde termina. Así decidimos contigo qué zonas conviene destacar con el '+a('#tinte-cejas-solo','tinte híbrido')+'. Si buscas cambiar la forma, el '+a(prefix+'cejas-granollers.html#diseno-cejas','diseño de cejas en Granollers')+' es una opción distinta.'],
 'pestanas-barcelona':['¿Puedo pasar de extensiones a lifting de pestañas?',
  'Si aún llevas extensiones, '+a('#valoracion','consúltanos antes de reservar')+'. Dinos si te las pusiste en Nohuska o en otro centro. Valoramos si conviene retirarlas antes del lifting. El '+a('carta-barcelona.html#tarifa-lifting-con-tinte','lifting coreano con tinte vegano')+' realza la curva y el color de tu propia pestaña, sin añadir fibras. Si solo buscas color, puedes elegir '+a('carta-barcelona.html#tarifa-tinte-pestanas','tinte de pestañas sin lifting')+'. Ven sin maquillaje de ojos y avisa si notas molestias o has tenido alguna reacción.'],
 'lifting-pestanas-granollers':['¿Qué diferencia hay entre lifting y extensiones de pestañas?',
  'El lifting coreano curva tu pestaña natural sin añadir fibras. Si es corta, Valentina valora qué elevación es posible sin forzar el rizo. Si te gusta la curva y solo quieres color, puedes pedir '+a('carta-granollers.html#tarifa-tinte-pestanas','tinte de pestañas en Granollers')+'. Para añadir longitud, compara '+a('/guias/lifting-o-extensiones-pestanas.html?sede=granollers','lifting y extensiones')+' o consulta la '+a('extensiones-pestanas-granollers.html#pelo-a-pelo','primera puesta pelo a pelo')+'.'],
 'micropigmentacion-cejas-barcelona':['¿Cómo llego al estudio de Barcelona?',
  'Te atendemos con cita previa en Carrer de Provença, 238, en el Eixample de Barcelona. Antes de desplazarte, consulta la '+a('#nanoblading','primera sesión de nanoblading')+' o la de '+a('#microblading','microblading')+' y solicita por WhatsApp la fecha que prefieres. Valentina te confirma los detalles de acceso al reservar.'],
 'micropigmentacion-cejas-granollers':['¿Y si me quedan demasiado oscuras?',
  'Revisamos contigo el grosor, el dibujo y el tono antes de empezar. El color puede verse más intenso al salir de la sesión y suavizarse al cicatrizar. La duración del nanoblading varía según tu piel y la evolución del color. En los '+a('#resultado-nanoblading','casos de Marina y Marisa')+' puedes comparar la dirección y el grosor de los trazos. Las imágenes no predicen tu tono cicatrizado.'],
 'micropigmentacion-capilar-barcelona':['¿Hace crecer el pelo?',
  'No. La micropigmentación capilar reduce visualmente el contraste entre el pelo y el cuero cabelludo. Si se abre la raya, en Barcelona valoramos si es posible trabajar la '+a('#densidad-femenina','densidad femenina sin rapar')+'. Si llevas el pelo muy corto, puedes consultar el '+a('#efecto-rapado','efecto rapado')+'. No frena la caída ni sustituye la valoración de un dermatólogo.'],
 'micropigmentacion-capilar-granollers':['¿La micropigmentación capilar hace crecer pelo?',
  'No. El pigmento simula folículos, pero no estimula el crecimiento del pelo ni trata la causa de la alopecia. En Granollers valoramos el contraste con tu raíz para un '+g(16,'efecto rapado')+' y la separación entre los cabellos para '+g(13,'dar sensación de densidad en la raya')+'.'],
 'freckles-barcelona':['¿Puedo elegir un efecto sutil sin renunciar a mis pecas?',
  'Sí. En el diseño de Signature Freckles dejamos espacio alrededor de tus pecas. Valentina tiene en cuenta el tono y el subtono de tu piel. Antes de empezar, probamos contigo la distribución sobre la nariz y las mejillas. En este '+b(10,'ejemplo de pecas a mano de Nohuska')+' puedes ver cómo varían el tamaño y la separación. La prueba orienta, no predice el color cicatrizado.'],
 'micropigmentacion-pecas-granollers':['¿Dónde queda natural un lunar de la suerte?',
  'Valentina prueba primero la posición y el tamaño con un dibujo encima del labio, en la mejilla o en el pómulo. Unos milímetros pueden cambiar cómo se ve al sonreír. Si dudas entre un '+a('carta-granollers.html#tarifa-lunar','lunar de belleza')+' y varias pecas, compara con este '+g(10,'diseño de Signature Freckles')+' antes de decidir. Diseñamos un punto nuevo solo sobre piel sana. No pigmentamos lunares existentes, manchas dudosas ni lesiones. Ante un cambio en la piel, consulta antes con dermatología.'],
 'extensiones-pestanas-barcelona':['¿Qué incluye la primera puesta?',
  'En Barcelona acordamos la longitud, el grosor y la curva según tu pestaña natural. Si dudas entre pelo a pelo y volumen, puedes ver este '+b(6,'trabajo de volumen de Nohuska')+'. Limpiamos las pestañas, protegemos la zona inferior del ojo y aplicamos las fibras con adhesivo profesional. Al terminar revisamos la separación y el equilibrio entre ambos ojos.'],
 'extensiones-pestanas-granollers':['¿Qué pestañas elegir si quiero dejar el rímel?',
  'Para alargar con un acabado discreto puedes elegir pelo a pelo. Si buscas una mirada más intensa, compara este '+g(6,'ejemplo de volumen')+' con un '+g(5,'lifting coreano con tinte')+'. El lifting trabaja tu pestaña natural, sin añadir fibras. Si tienes pocas pestañas o son cortas, Valentina te orienta según tu base natural.'],
 'cejas-valles-oriental':['¿Dónde se realizan los tratamientos?',
  'En Nohuska Beauty Lab, Avinguda Sant Esteve, 40, 08402 Granollers. Si vienes de Canovelles, Bellavista o Corró d’Avall, consulta la '+a('carta-granollers.html#tarifa-diseno-cejas','carta de cejas de Granollers')+' antes de desplazarte. Para mantener la forma basta con limpiar el contorno. Si quieres cambiar el arco, pide diseño con visagismo.'],
 'pestanas-valles-oriental':['¿Dónde se realizan los tratamientos?',
  'En Avinguda Sant Esteve, 40, Granollers, con cita previa. Si vienes desde La Torreta, Montornès del Vallès o Vilanova del Vallès para un evento, indica la fecha al pedir cita. Compara el '+a('lifting-pestanas-granollers.html#lifting-con-tinte','lifting con tinte')+' para realzar la curva y las '+a('extensiones-pestanas-granollers.html#pelo-a-pelo','extensiones pelo a pelo')+' si buscas más longitud.'],
 'en/freckles-tattoo-barcelona':['Can I keep my own freckles and add a subtle sun-kissed effect?',
  'Yes. For a subtle freckle tattoo, Valentina considers your skin tone and undertone. We sketch around your natural freckles and vary the size and spacing of each dot. Look at the gaps across the nose and cheeks in this '+b(10,'Signature Freckles example from Nohuska')+'. At your Barcelona appointment we agree on the design together. The sketch cannot predict the healed colour.'],
 'ca/micropigmentacio-pigues-barcelona':['Puc conservar les meves pigues i triar un efecte subtil?',
  'Sí. La Valentina té en compte el to i el subto de la pell. A la cita de Barcelona dibuixem les pigues noves al voltant de les que ja tens. En aquest '+b(10,'exemple de Signature Freckles de Nohuska')+' pots veure com varien la mida i la separació dels punts al nas i a les galtes. La prova orienta, però no prediu el color un cop la pell ha cicatritzat.']
};
const edits=new Map(Object.entries(data).map(([k,v])=>[(k.includes('/')?k:'tratamientos/'+k)+'.html',v]));
const gallery='resultados.html';
const files=[...edits.keys(),gallery];
const plain=s=>s.replace(/<[^>]+>/g,'').replace(/&amp;/g,'&').replace(/\s+/g,' ').trim();
const updateLd=(h,fn)=>h.replace(/(<script [^>]*type="application\/ld\+json"[^>]*>)([^]*?)(<\/script>)/g,(_,tag,data,close)=>{
 const obj=JSON.parse(data);
 for(const n of obj['@graph']||[obj])fn(n);
 return tag+JSON.stringify(obj).replace(/<\//g,'<\\/')+close;
});
function edit(f,h){
 if(!edits.has(f))return h;
 const [name,answer,meta]=edits.get(f);
 const marker='<summary>'+name+'</summary>';
 assert.equal(h.split(marker).length,2,f+' '+name);
 const start=h.indexOf(marker)+marker.length, end=h.indexOf('</details>',start),prev=h.slice(start,end);
 assert(/^<p>[^]*<\/p>$/.test(prev)&&!/(wa\.me|tel:)/.test(prev),f);
 h=h.slice(0,start)+'<p>'+answer+'</p>'+h.slice(end);
 if(meta)h=h.replaceAll(h.match(/<meta content="([^"]*)" name="description"/)[1],meta);
 let faq=0,page=0;
 const urls=[...answer.matchAll(/href="([^"]+)"/g)].map(m=>new URL(m[1],origin+'/'+f).href);
 h=updateLd(h,n=>{
  if(n['@type']==='WebPage'){
   n.relatedLink=[...new Set([...(n.relatedLink||[]),...urls])];
   page++;
  }
  if(n['@type']==='FAQPage')for(const q of n.mainEntity.filter(q=>q.name===name)){
   assert.equal(plain(q.acceptedAnswer.text),plain(prev),f);q.acceptedAnswer.text=plain(answer);faq++;
  }
 });
 assert.equal(page,1,f);assert.equal(faq,1,f);
 return h;
}
// Read the actual dimensions; never re-encode or rename the studio's photographs.
function size(buf){
 if(buf.toString('ascii',1,4)==='PNG')return [buf.readUInt32BE(16),buf.readUInt32BE(20)];
 assert.equal(buf.readUInt16BE(0),0xffd8);
 for(let i=2;i+9<buf.length;){
  assert.equal(buf[i],255);
  if([192,193,194].includes(buf[i+1]))return [buf.readUInt16BE(i+7),buf.readUInt16BE(i+5)];
  i+=2+buf.readUInt16BE(i+2);
 }
 throw Error('Image size unavailable');
}
function results(h,root){
 const photos=new Map();
 h=h.replace(/<img [^>]+>/g,tag=>{
  const src=tag.match(/src="([^"]+)"/)[1],url=new URL(src,origin).href;
  const [width,height]=size(fs.readFileSync(path.join(root,src)));
  const alt=tag.match(/alt="([^"]+)"/)[1].replace(/^Marina, antes$/,'Marina antes del nanoblading de cejas').replace(/^Marina, después$/,'Marina después del nanoblading de cejas').replace(/^Ceja real con Natural Brow$/,'Antes y después de Natural Brow™: laminado y tinte híbrido de cejas');
  photos.set(url,{alt,width,height});
  return tag.replace(/alt="[^"]*"/,'alt="'+alt+'"');
 });
 assert.equal(photos.size,19);
 const linked=new Set();
 const content=updateLd(h,node=>{
  if(node['@type']!=='ItemList')return;
  for(const entry of node.itemListElement){
   for(const img of entry.item.image||[entry.item]){
    const p=photos.get(img.contentUrl);
    assert(p&&img['@type']==='ImageObject',entry.name);
    img.width=p.width;img.height=p.height;img.caption ||=p.alt;
    img.isPartOf={'@id':origin+'/resultados.html'};
    img.creditText='Nohuska Beauty Lab';
    linked.add(img.contentUrl);
   }
  }
 });
 assert.equal(linked.size,19);
 return content;
}
function build(root){
 const read=f=>fs.readFileSync(path.join(root,f),'utf8').replace(/\r/g,'');
 const changes=new Map(files.map(f=>[f,f===gallery?results(read(f),root):edit(f,read(f))]));
 const xml='sitemap.xml';
 changes.set(xml,read(xml).replace(/(<loc>https:\/\/nohuska\.com\/([^<]*)<\/loc>)(?:<lastmod>[\d-]+<\/lastmod>)?/g,
 (m,p,f)=>files.includes(f)?p+'<lastmod>2026-12-29</lastmod>':m));
 for(const [f,h] of changes)if(read(f)!==h)fs.writeFileSync(path.join(root,f),h);
}
if(require.main===module)build(process.cwd());
module.exports={files,edit,build,edits,plain};
