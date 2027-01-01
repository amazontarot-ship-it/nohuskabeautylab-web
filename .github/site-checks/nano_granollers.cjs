'use strict';
// Post-Omega step. Only the Granollers scalp profiles, in the same order as copy[].
// The clip is a real case. Never infer a publication date from its file name.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const site='https://nohuska.com/';
const pages=["tratamientos/micropigmentacion-capilar-granollers.html","ca/micropigmentacio-capillar-granollers.html","en/scalp-micropigmentation-granollers.html"];
const assets=["assets/rediseno/video/nohuska-nano-capilar-sien-granollers.mp4","assets/rediseno/img/nohuska-nano-capilar-sien-granollers.webp"];
const firstPublication='2027-01-01'; // Authorised first public release, not the treatment date.
const copy=[
 {
  lang:'es', date:'2026-12-29',
  description:'Micropigmentación capilar en Granollers. ¿Se te ve la raya o la coronilla? Densidad femenina desde 750 €. Entradas: 450 € por 3 sesiones. Valoración gratuita.',
  protocol:'Trazos hiperrealistas de Nohuska para mujeres y hombres. Seguimos la dirección del cabello que conservas para suavizar el contraste con la piel. Valoración gratuita y presupuesto individual.',
  clip:'Nano Capilar™ en la sien: antes y resultado inmediato',
  caption:'Valentina · Nohuska Granollers. Primero se separa el cabello para mostrar la sien. Después se ven los trazos entre el pelo existente, justo al terminar. No es el resultado cicatrizado.',
  faq:{
   1:['¿Nano Capilar™ hace crecer el pelo?', 'No. A diferencia de un injerto, el pigmento no añade cabello ni trata la causa de la caída. Una peluca o una prótesis aporta pelo para cubrir una zona. La micropigmentación imita el pelo al ras con un {0} o suaviza el contraste para {1}.'],
   3:['¿Puedo disimular los clareos sin raparme?', 'Depende del caso. Con el pelo fino o largo, miramos cómo cae y cuánta piel queda a la vista. Valoramos si un {0} puede suavizar el contraste. En hombres también estudiamos la coronilla sin cambiar el corte. Si llevas el pelo al ras, podemos valorar el {1}.'],
   5:['¿Duele la micropigmentación capilar?', 'La sensibilidad varía según la persona y la zona. Antes de empezar, cuéntanos qué te preocupa. Trabajamos con precisión para reducir las molestias, también en las sienes y la línea frontal.'],
   7:['Tras el injerto sigo viendo claros. ¿Qué puedo valorar?', 'Consulta primero con el equipo que te intervino. En piel completamente cicatrizada y estable, valoramos la {0} si se ve el cuero cabelludo entre los pelos o el {1} si te preocupa la zona donante. No todas las cicatrices son aptas. Necesitamos autorización médica cuando corresponda.'],
   8:['Me ha aparecido una zona sin pelo. ¿Puedo disimularla?', 'Si aparece de repente, hay inflamación, la caída sigue activa o desconoces la causa, consulta primero con dermatología. Una vez aclarada la causa y estabilizada la zona, podemos valorar el camuflaje estético. Esto también se aplica si notas cambios tras el parto o en la menopausia. No tratamos la alopecia.'],
   15:['¿Cuánto cuesta Nohuska Nano Capilar™ en Granollers?', 'Los trazos se presupuestan de forma individual, tanto para mujeres como para hombres. No tienen una tarifa fija. Los 450 € corresponden al protocolo de entradas de tres sesiones y los 750 € son el precio de partida de la densidad femenina. {0} por WhatsApp para conocer el presupuesto de tu zona.'],
   16:['¿Cómo quedan los trazos en la sien? ¿Son como los puntos del efecto rapado?', 'En Nano Capilar™ dibujamos trazos que siguen la dirección del cabello que conservas. Para un {0}, los puntos imitan el aspecto del folículo. El diseño depende de tu corte y del contraste entre la raíz y la piel.'],
   17:['Tengo la raya más ancha y se me ve el cuero cabelludo. ¿Qué opciones tengo?', 'Las fibras disimulan los claros de forma temporal. Si prefieres no aplicarlas a diario, en la valoración de {0} estudiamos la raya con el pelo suelto y recogido. Si tu caso lo permite, podemos suavizar el contraste sin rapar. El pigmento no añade volumen ni hace crecer el pelo. Si la caída es repentina o hay inflamación, consulta primero con dermatología.']
  },example:16
 },
 {
  lang:'ca', date:'2026-12-27',
  description:'Micropigmentació capil·lar a Granollers, Vallès Oriental. Densitat femenina des de 750 €. Entrades: 450 € per 3 sessions. Valoració gratuïta.',
  protocol:'Tècnica pròpia de Nohuska per a dones i homes. Els traços hiperrealistes segueixen la direcció dels cabells per suavitzar el contrast amb la pell. Valoració gratuïta i pressupost personalitzat.',
  clip:'Nano Capilar™ a la templa: abans i resultat immediat',
  caption:'Valentina · Nohuska Granollers. Primer se separen els cabells per mostrar la templa. Després es veuen els traços entre els cabells just en acabar, abans de la cicatrització.',
  faq:{
   1:['Se m’eixampla la ratlla i se’m veu el cuir cabellut. Ho puc dissimular sense rapar-me?', 'Depèn del cas. Si tens els cabells fins o llargs, mirem com s’obre la ratlla quan te’ls reculls. A Granollers valorem si la {0} pot suavitzar el contrast sense rapar-te. Les fibres són una opció temporal. El pigment no fa créixer cabells.'],
   2:['Quina diferència hi ha entre els traços a la templa i els punts?', 'Amb {0} seguim la direcció dels cabells que conserves. Els punts imiten l’efecte rapat. Valorem els traços tant en dones com en homes i en fem un pressupost personalitzat.'],
   3:['Quantes sessions inclou el preu?', 'El protocol d’entrades costa 450 € en total per tres sessions. Si vols traços a les temples, el pressupost de Nano Capilar™ és personalitzat. Per a altres zones acordem les sessions a la visita. El manteniment és a part.'],
   4:['Puc dissimular una clapa o una cicatriu després d’un empelt?', 'Si la clapa és recent, hi ha inflamació, la caiguda continua o no en saps la causa, consulta primer dermatologia. Després d’un empelt, parla amb l’equip mèdic. Només valorem el camuflatge quan la pell està del tot cicatritzada i estable, amb autorització mèdica quan calgui.']
  },example:2
 },

 {
  lang:'en', date:'2026-12-27',
  description:'Scalp micropigmentation in Granollers for women and men. Female density from €750. Receding hairline: €450 for three sessions. Free consultation.',
  protocol:'Nohuska’s individual hair strokes for women and men follow the direction of your own hair to soften scalp contrast. Free assessment and a personalised quote.',
  clip:'Nano Capilar™ at the temple: before and immediately after',
  caption:'Valentina · Nohuska Granollers. The hair is parted to show the temple. The second view shows strokes among the existing hairs just after treatment, not the healed result.',
  faq:{
   1:['My part is getting wider. Can I keep my long hair?', 'Sometimes. We look at your part with your hair up and down to see if we can soften scalp contrast without shaving. Explore our {0} in Granollers. Hair fibres can cover gaps temporarily. Pigment does not grow hair.'],
   2:['How do hair strokes at the temples differ from dots?', 'With {0}, we follow the direction of your own hair. Dots mimic closely shaved follicles. Hair strokes are available to women and men after an assessment, with an individual quote.'],
   3:['How many appointments are included?', 'The standard hairline treatment costs €450 in total for three sessions. For individual hair strokes at the temples, we quote Nano Capilar™ separately after a free assessment. Other areas have individual session plans. Maintenance is separate.'],
   4:['Can I camouflage a bare patch or an FUE or FUT scar?', 'For a new patch, inflammation, ongoing thinning or unexplained hair loss, see a dermatologist first. After a transplant, consult your surgical team. We only assess camouflage on fully healed, stable skin, with medical clearance when needed.']
  },example:2
 }
];
function figure(c){
 return '<figure class="capilar-video" id="caso-nano-capilar"><video width="352" aria-label="'+c.clip+'" controls="" playsinline="" preload="none" poster="/'+assets[1]+'"><source src="/'+assets[0]+'" type="video/mp4"/></video><figcaption>'+c.clip+'. '+c.caption+'</figcaption></figure>';
}
function contact(f,h){
 return f===pages[2]?h.replaceAll('Nano%20Capilar%E2%84%A2%20for%20women','Nano%20Capilar%E2%84%A2'):h;
}
function approvedReference(f,h){
 if(!pages.includes(f))return h;
 const c=copy[pages.indexOf(f)];
 let index=0;
 return contact(f,h).replace(/<\/details>/g,end=>(++index===c.example?figure(c):'')+end);
}
const strip=s=>s.replace(/<[^>]+>/g,' ').replace(/\s+/g,' ').trim();
const ref=id=>({'@id':id});
function edit(f,h,published=firstPublication){
 const c=copy[pages.indexOf(f)];
 assert(c && !h.includes('id="caso-nano-capilar"'));
 if(c.lang==='en'){
  assert.equal(h.split('Nano%20Capilar%E2%84%A2%20for%20women').length,4);
  h=h.replace('Our signature hair-stroke scalp micropigmentation for women recreates','Our signature hair-stroke scalp micropigmentation recreates');
 }
 h=contact(f,h);
 const script=/<script type="application\/ld\+json">([^]*?)<\/script>/;
 const data=JSON.parse(h.match(script)[1]),g=data['@graph'];
 const faq=g.find(n=>n['@type']==='FAQPage').mainEntity;
 const web=g.find(n=>n['@type']==='WebPage'),url=site+f;
 const nano=g.find(n=>n['@id']===url+'#servicio-nano-capilar');
 assert.equal(web.url,url);assert.equal(web.dateModified,c.date);
 assert.equal(web.inLanguage,c.lang);
 assert(!nano.offers && !nano.price);
 assert(g.some(n=>n['@id']===url+'#capilar-masculino'));
 nano.description=c.protocol;
 nano.isRelatedTo=['capilar-femenino','capilar-masculino'].map(k=>ref(url+'#'+k));
 h=h.replaceAll(web.description,c.description);
 web.description=c.description;
 web.dateModified='2027-01-01';
 web.significantLink=[...new Set([...(web.significantLink||[]),url+'#nano-capilar',url+'#caso-nano-capilar'])];
 let i=0;
 h=h.replace(/<details><summary>(.*?)<\/summary><p>(.*?)<\/p><\/details>/gs,(all,q,a)=>{
  const row=faq[i++],revision=c.faq[i];
  if(!revision)return all;
  assert.equal(row.name,strip(q));
  const links=a.match(/<a\b.*?<\/a>/gs)||[];
  const answer=revision[1].replace(/\{(\d+)\}/g,(_,n)=>{assert(links[n]);return links[n]});
  assert.deepEqual(answer.match(/<a\b.*?<\/a>/gs)||[],links);
  const extra=i===c.example?figure(c):'';
  row.name=revision[0];row.acceptedAnswer.text=strip(answer+' '+extra);
  return '<details><summary>'+row.name+'</summary><p>'+answer+'</p>'+extra+'</details>';
 });
 assert.equal(i,faq.length);assert.equal(i,c.lang==='es'?19:5);
 const still={'@type':'ImageObject','@id':url+'#fotograma-nano',contentUrl:site+assets[1],width:352,height:624,caption:c.caption,about:ref(nano['@id']),isPartOf:ref(web['@id']),inLanguage:c.lang};
 g.push(still);nano.subjectOf=[ref(still['@id'])];
 if(published){
  assert(/^\d{4}-\d\d-\d\d$/.test(published) && new Date(published).toISOString().slice(0,10)===published);
  const video={'@type':'VideoObject','@id':url+'#video-nano',name:c.clip,description:c.caption,thumbnailUrl:still.contentUrl,contentUrl:site+assets[0],uploadDate:published,duration:'PT10.983S',about:ref(nano['@id']),inLanguage:c.lang,isPartOf:ref(web['@id'])};
  g.push(video);web.video=ref(video['@id']);nano.subjectOf.push(web.video);
 }
 return h.replace(script,()=>'<script type="application/ld+json">'+JSON.stringify(data)+'</script>');
}
function build(out,source=out){
 const digest=['1432DC003C302F72167F8BE81E11253FBF57E6099F38F9FD4FFE524002C7132B','9FFEF24FF7F7E4604AC82889503D5F6D130E72C72F78D178BB8202A28053EEF0'];
 const read=f=>fs.readFileSync(path.join(out,f),'utf8');
 const modified=new Map();
 let map=read('sitemap.xml');
 for(const f of pages){
  const before=read(f),after=edit(f,before);
  assert(after.includes(figure(copy[pages.indexOf(f)])));
  assert.deepEqual(after.match(/<a\b[^>]+>/g),contact(f,before).match(/<a\b[^>]+>/g));
  modified.set(f,after);
  const marker='<loc>'+site+f+'</loc><lastmod>';
  assert.equal(map.split(marker+'2026-12-29').length,2);
  map=map.replace(marker+'2026-12-29',marker+'2027-01-01');
 }
 const term=site+pages[0]+'#nano-capilar): trazos de cabello hiperrealistas, presupuesto individual.';
 const llms=read('llms.txt');
 assert.equal(llms.split(term).length,2);
 modified.set('llms.txt',llms.replace(term,site+pages[0]+'#nano-capilar): trazos hiperrealistas para mujeres y hombres con cabello existente, previa valoración y presupuesto individual. La densidad femenina desde 750 € es una referencia distinta. [Antes y resultado inmediato en la sien]('+site+pages[0]+'#caso-nano-capilar).'));
 modified.set('sitemap.xml',map);
 for(const [i,f] of assets.entries()){
  const data=fs.readFileSync(path.join(source,f));
  assert.equal(require('node:crypto').createHash('sha256').update(data).digest('hex').toUpperCase(),digest[i]);
  if(source!==out)modified.set(f,data);
 }
 for(const [f,v] of modified)fs.writeFileSync(path.join(out,f),v);
}
module.exports={build,pages,assets,edit,approvedReference};
