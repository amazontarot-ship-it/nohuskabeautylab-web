'use strict';
// A single pass over existing questions; preserve every booking and derive
// the matching JSON-LD from the rendered answer, never a second copy of it.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const files=[
  "tratamientos/nohuska-natural-brow-granollers.html",
  "tratamientos/laminado-cejas-barcelona.html",
  "tratamientos/lifting-pestanas-granollers.html",
  "tratamientos/pestanas-barcelona.html",
  "ca/laminat-celles-granollers.html",
  "ca/laminat-celles-barcelona.html",
  "en/brow-lamination-granollers.html",
  "en/brow-lamination-barcelona.html"
];
const plain=s=>s.replace(/<[^>]*>/g,'').replaceAll('&amp;','&').replace(/\s+/g,' ').trim();
const link=(href,text)=>'<a href="'+href+'">'+text+'</a>';
const metadata=/<meta content="[^"]*" (?:name="(?:twitter:)?description"|property="og:description")\s*\/?>/g;
const schema=/<script type="application\/ld\+json">([^]*?)<\/script>/g;
function format(file,html){
 const f=file.replaceAll('\\','/').replace(/^\/+/,'');
 if(!files.includes(f))return html;
 const b=f.endsWith('-barcelona.html'),ca=f.startsWith('ca/'),en=f.startsWith('en/');
 const city=b?'Barcelona':'Granollers',base=b?55:45,colour=base+10;
 let desc,body,matched=0;
 const changes=new Map();
 function faq(before,name,edit){
   const fragment=/<details\b[^>]*>\s*<summary[^>]*>([^]*?)<\/summary>([^]*?)<\/details>/g;
   body=body.replace(fragment,(block,old,answer)=>{
     if(old!==before&&old!==name)return block;
     const revised=edit(answer);
     assert(!changes.has(name),'Repeated FAQ: '+name);
     changes.set(name,{old,text:plain(revised)});
     return block.replace(answer,()=>revised).replace('>'+old+'</summary>','>'+name+'</summary>');
   });
   assert(changes.has(name),f+': '+before);
 }
 const out=html.replace(/<main\b[^>]*>[^]*?<\/main>/,main=>{
  body=main;
  if(ca){
   desc='Laminat de celles a '+city+(b?' (Eixample)':' (Vallès Oriental)')+': disseny i depilació per '+base+' € sense tint. Natural Brow™ amb tint híbrid, '+colour+' €. Cita per WhatsApp.';
   body=body.replace('Tria el laminat per '+base+' €','Tria el laminat sense tint per '+base+' €');
   const title='Quant costa el laminat de celles a '+city+' i què inclou?';
   faq(title,title,()=>'<p>A Nohuska Beauty Lab '+city+', el '+link('#laminado-sin-tinte','laminat de celles sense tint')+' costa '+base+' €. Inclou l’estudi de les faccions, el disseny, la depilació del contorn i el laminat. '+(b?'Si t’agrada el color de les celles, podem orientar el pèl cap a la templa sense enfosquir-lo.':'Si la cua de la cella creix cap avall, podem pentinar-la cap enfora sense canviar-ne el color.')+'</p>');
   faq('Puc fer-me el disseny, el laminat i el tint en una sola visita?', 'Què inclou Natural Brow™ i quan em convé afegir-hi tint?',s=>s.replace(/^<p>.*?(?= Si vols combinar)/,'<p>'+link('#natural-brow-con-tinte','Natural Brow™')+' és el laminat de celles amb tint híbrid de Nohuska. Per '+colour+' € a '+city+' inclou el disseny, la depilació, el laminat i el tint. Si després de pentinar-te encara et marques les puntes amb llapis perquè són clares, triem el to amb tu.'));
  }else if(en){
   desc='Brow lamination in '+city+(b?' (Eixample)':'')+': €'+base+' without tint, including shaping and hair removal. Natural Brow™ with hybrid tint: €'+colour+'. Book via WhatsApp.';
   body=body.replace('Choose lamination for €'+base,'Choose lamination without tint for €'+base);
   faq('Can I book shaping, lamination and tint together?', 'Does Natural Brow™ include shaping and a hybrid tint?',s=>s.replace(/^<p>.*?(?= To combine)/,'<p>Yes. '+link('#natural-brow-con-tinte','Natural Brow™')+' at Nohuska '+city+' includes brow mapping, shaping, hair removal, lamination and a customised hybrid tint for €'+colour+'. If you like your natural colour, choose '+link('#laminado-sin-tinte','lamination without tint')+' for €'+base+'.'));
  }else if(f===files[0]){
   faq('¿Cómo adaptáis el laminado de cejas a mi mirada en Granollers?', '¿Qué laminado de cejas elijo en Granollers si tengo las puntas rebeldes o claras?',()=>'<p>En Nohuska Beauty Lab Granollers, si la cola se despeina pero te gusta su color, el '+link('#laminado-sin-tinte','laminado de cejas sin tinte')+' cuesta 45 €. Incluye visagismo, diseño personalizado, depilación y laminado. Si después de peinarte sigues marcando las puntas claras con lápiz, '+link('#natural-brow-con-tinte','Natural Brow™ con tinte híbrido')+' cuesta 55 € en total. Reserva una hora aproximadamente en ambos casos. Si solo buscas color, el '+link('/tratamientos/tinte-hibrido-cejas-granollers.html#tinte-cejas-solo','tinte híbrido con visagismo')+' cuesta 35 € sin laminado.</p>');
  }else if(f===files[1]){
   desc='Laminado de cejas en Barcelona, Eixample: 55 € sin tinte, con visagismo, diseño y depilación. Natural Brow™ con tinte híbrido, 65 €. Cita por WhatsApp.';
   faq('¿Qué incluye el laminado de cejas sin tinte en Barcelona?', '¿El laminado de cejas sin tinte en Barcelona incluye diseño y depilación?',()=>'<p>Sí. En Nohuska Barcelona, el '+link('#laminado-sin-tinte','laminado sin tinte')+' cuesta 55 € e incluye visagismo, diseño y depilación. Si la cola de la ceja se riza, podemos dirigir el pelo hacia la sien sin oscurecerlo. Puedes ver el '+link('/resultados.html?sede=barcelona#resultado-4','antes y después sin tinte')+'.</p>');
   faq('¿Puedo añadir color al laminado?', '¿Qué incluye Natural Brow™ y en qué se diferencia del tinte solo?',()=>'<p>En Barcelona, '+link('#natural-brow-con-tinte','Natural Brow™')+' incluye visagismo, diseño, depilación, laminado y tinte híbrido por 65 €. Si la forma se mantiene al peinarte y solo quieres dar color al pelo más claro, el '+link('#tinte-hibrido','tinte híbrido con visagismo')+' cuesta 35 € y no incluye laminado.</p>');
   const title='On puc reservar un laminat de celles a l’Eixample?';
   faq(title,title,()=>'<p>A Nohuska Barcelona, al carrer de Provença, 238. El '+link('/ca/laminat-celles-barcelona.html','laminat de celles amb disseny i depilació')+' costa 55 € sense tint. Natural Brow™ amb tint híbrid costa 65 €. Demana cita per WhatsApp.</p>');
   const eng='Can I book brow lamination in Barcelona with shaping and tint?';
   faq(eng,eng,()=>'<p>Yes. '+link('/en/brow-lamination-barcelona.html','Brow lamination in Barcelona')+' includes mapping, shaping and hair removal for €55. Natural Brow™ adds a customised hybrid tint for €65 in total. Ask Nohuska for available dates in the Eixample by WhatsApp.</p>');
  }else if(f===files[2]){
   faq('¿Cuánto dura el resultado del lifting?', '¿Cuánto dura el resultado del lifting y cuándo puedo repetirlo?',()=>'<p>El efecto del lifting coreano suele durar unas 5–6 semanas, según el ciclo de tus pestañas y los cuidados. No hace falta repetirlo en cuanto empiece a bajar la curva. En Nohuska Granollers, la pauta orientativa para repetir es de 6 a 8 semanas. Antes de fijar la cita revisamos el estado de tus pestañas. La sesión dura aproximadamente 1 hora, con o sin tinte.</p>');
   faq('¿Cómo debo acudir a la cita?', '¿Cómo preparo la cita si aún llevo extensiones?',()=>'<p>Antes de reservar el lifting, dinos si aún llevas extensiones y dónde te las pusiste. Te orientamos sobre el siguiente paso según el estado de tus pestañas. Si dudas entre las dos técnicas, '+link('/guias/lifting-o-extensiones-pestanas.html?sede=granollers','compara el lifting con las extensiones')+'. Acude sin maquillaje de ojos y avisa si notas molestias.</p>');
  }else if(f===files[3]){
   desc='Lifting de pestañas en Barcelona, Eixample: coreano sin tinte 49 € o con tinte vegano 59 €. Una hora aprox. Primera puesta de extensiones: 65 €.';
   body=body.replace(/<p class="lead">(<a [^>]+>Extensiones de pestañas en Barcelona ciudad<\/a>.*?<\/a>)\. ¿Prefieres trabajar solo tu pestaña natural\? Elige lifting coreano (.*?)\.<\/p>/,(_,ext,lift)=>'<p class="lead">Lifting coreano de pestañas en Barcelona: '+lift+'. Una hora aprox. '+ext+'.</p>');
   assert(body.includes('<p class="lead">Lifting coreano de pestañas en Barcelona: '));
   faq('¿Debo venir sin maquillaje?', '¿Puedo pasar de extensiones a lifting de pestañas?',()=>'<p>Si aún llevas extensiones, '+link('#valoracion','consúltanos antes de reservar')+'. Dinos si te las pusiste en Nohuska o en otro centro. Valoramos tu pestaña natural y te explicamos si conviene retirarlas antes del lifting. Ven sin maquillaje de ojos y avisa si notas molestias o has tenido alguna reacción.</p>');
   faq('¿Puedo elegir solo el tinte de pestañas?', '¿Puedo pedir solo tinte o combinar lifting y cejas en una cita?',s=>s.replace('combina Natural Brow™ y lifting con tinte por 95 € en unos 90 minutos.', 'combina '+link('/tratamientos/laminado-cejas-barcelona.html#natural-brow-con-tinte','Natural Brow™')+' y lifting coreano con tinte vegano por 95 € en unos 90 minutos. Por separado suman 124 €: ahorras 29 €.'));
  }
  return body;
 });
 assert(changes.size,f);
 return out.replace(metadata,tag=>desc?tag.replace(/content="[^"]*"/,'content="'+desc+'"'):tag)
 .replace(schema,(source,json)=>{
  const data=JSON.parse(json);
  for(const node of data['@graph']){
   if(node['@type']==='FAQPage')for(const q of node.mainEntity){
     const pair=[...changes].find(([name,item])=>q.name===item.old||q.name===name);
     if(pair){q.name=pair[0];q.acceptedAnswer.text=pair[1].text;matched++}
   }
   if(desc&&node['@type']==='WebPage')node.description=desc;
   if(f===files[3]&&node['@type']==='Service'){
     if(node.name==='Pestañas, lifting y extensiones en Barcelona ciudad')node.description=desc;
     if(node.name==='Lifting coreano sin tinte en Barcelona ciudad')node.description='Lifting coreano sin tinte sobre tu pestaña natural, con hidratación. 49 € en Barcelona, una hora aproximadamente.';
     if(node.name==='Lifting coreano con tinte vegano en Barcelona ciudad')node.description='Lifting coreano con hidratación y tinte vegano. 59 € en Barcelona, una hora aproximadamente.';
   }
  }
  assert.equal(matched,changes.size,f+' · FAQ/JSON-LD');
  return source.replace(json,()=>JSON.stringify(data).replaceAll('<','\\u003c'));
 });
}
function build(root){
 const jobs=files.map(f=>{
  const file=path.join(root,f),before=fs.readFileSync(file,'utf8'),after=format(f,before);
  assert.equal(before.match(schema)?.length,1,f);
  const fixed=h=>h.match(/<h1\b[^]*?<\/h1>|<header\b[^]*?<\/header>|<footer\b[^]*?<\/footer>|<(?:img|source|video)\b[^>]*>|<a\b[^>]*href="(?:https:\/\/wa\.me\/|tel:)[^>]*>|<link [^>]*rel="(?:stylesheet|canonical)"[^>]*>/g);
  assert.deepEqual(fixed(after),fixed(before),f+' · identidad y contactos');
  assert.equal(format(f,after),after,f+' · idempotencia');
  return {file,before,after}
 });
 for(const {file,before,after} of jobs)if(before!==after)fs.writeFileSync(file,after);
}
module.exports={files,build,format};
