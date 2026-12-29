'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const features=['brows','gaze','scalp'].map(name=>require('./diamond_'+name+'.cjs'));
const {page,langs}=require('./build_phase9.cjs');
const base='https://nohuska.com';
const catalogues=[0,1].flatMap(b=>langs.map(l=>page(b,l)));
const care=['tratamientos/limpieza-facial-coreana-granollers.html','tratamientos/limpieza-facial-barcelona.html'];
const files=[...features.flatMap(m=>m.files),...catalogues,...care];

// Reuse the name-link pattern already used for extensions in each menu.
// The amount remains a separate, unchanged one-tap WhatsApp request.
function routes(f){
 const city=f.endsWith('-barcelona.html')?'barcelona':'granollers',b=city==='barcelona';
 const lang=f.startsWith('ca/')?1:f.startsWith('en/')?2:0;
 const url=(es,ca,en)=>'/'+['tratamientos/','ca/','en/'][lang]+[es,ca,en][lang]+'-'+city+'.html#';
 const pmu=url('micropigmentacion-cejas','micropigmentacio-celles','microblading-nanoblading');
 const brow=url(b?'laminado-cejas':'nohuska-natural-brow','laminat-celles','brow-lamination');
 const scalp=url('micropigmentacion-capilar','micropigmentacio-capillar','scalp-micropigmentation');
 const freckles=url(b?'freckles':'micropigmentacion-pecas','micropigmentacio-pigues','freckles-tattoo');
 const facial=url(b?'limpieza-facial':'limpieza-facial-coreana','neteja-facial-coreana','korean-facial');
 const links={};
 function group(root,items){for(const [id,anchor] of Object.entries(items))links[id]=root+anchor;}
 group(pmu,{microblading:'microblading',nanoblading:'nanoblading'});
 group(brow,{'laminado-sin-tinte':'laminado-sin-tinte','natural-brow-con-tinte':'natural-brow-con-tinte'});
 group(freckles,{'signature-freckles':'signature-freckles'});
 group(scalp,{'capilar-femenino':'densidad-femenina'});
 if(!lang||b)group(facial,{kbeauty:'ritual','silk-skin-ritual':'dermaplaning'});
 if(!lang){
  group(url(b?'pestanas':'lifting-pestanas'),{'lifting-sin-tinte':'lifting-sin-tinte','lifting-con-tinte':'lifting-con-tinte'});
  group(url('micropigmentacion-labios'),{'lip-blush':'lip-blush'});
  links['diseno-cejas']=b?'/tratamientos/diseno-cejas-barcelona.html#precios':'/tratamientos/cejas-granollers.html#diseno-cejas';
 }
 return links;
}

const json=/<script\b[^>]*type="application\/ld\+json"[^>]*>([^]*?)<\/script>/g;
function catalogue(f,h){
 const dest=routes(f);
 let rows=0;
 const updated=h.replace(/(<li id="tarifa-([^"]+)"><span class="name">)([^]*?)(<\/span>)/g,(tag,start,key,name,end)=>{
  if(!dest[key])return tag;
  rows++;
  const label=name.replace(/^<a [^>]+>(.*)<\/a>$/,'$1');
  assert(!label.includes('<'),f+' '+key);
  return start+'<a style="color:inherit;text-decoration:inherit" href="'+dest[key]+'">'+label+'</a>'+end;
 });
 assert.equal(rows,Object.keys(dest).length,f);
 return updated;
}

// Keep the official booking link and the spoken answer together, including the
// city, the duration and what is included without adding another accordion.
function facial(f,h){
 const b=f===care[1];
 const q=b?'¿Cómo pido cita en el estudio de Barcelona ciudad?':'¿Dónde puedo realizarme una limpieza facial coreana en Granollers?';
 const lead='<summary>'+q+'</summary><p>',start=h.indexOf(lead),end=h.indexOf('</p>',start);
 assert(start>=0&&end>start,f);
 const links=h.slice(start,end).match(/<a [^>]+>[^<]+<\/a>/g);
 assert.equal(links.length,2);
 const reply=b?
  'En Nohuska Beauty Lab Barcelona puedes '+links[0]+' al +34 624 011 715. Dinos qué día te va bien. Te esperamos con cita previa en el Eixample, en '+links[1]+'. El ritual vegano K-Beauty cuesta 85 € e incluye masaje facial, cervical y capilar en unos 60 minutos.':
  'Nohuska Beauty Lab está en Avinguda Sant Esteve, 40, 08402 Granollers. Si vienes del '+links[0]+', cuenta con unos 60 minutos para la higiene facial coreana. El ritual vegano de 50 € incluye masaje facial, cervical y capilar. Puedes '+links[1]+' al +34 624 011 715. Te confirmaremos la disponibilidad.';
 let matched=0;
 const out=(h.slice(0,start)+lead+reply+h.slice(end)).replace(json,(tag,raw)=>{
  if(!raw.includes('FAQPage'))return tag;
  const data=JSON.parse(raw);
  for(const node of data['@graph']||[data]){
   if(node['@type']!=='FAQPage')continue;
   for(const question of node.mainEntity)if(question.name===q){
    question.acceptedAnswer.text=reply.replace(/<[^>]+>/g,'');matched++;
   }
  }
  return tag.replace(raw,()=>JSON.stringify(data).replaceAll('<','\\u003c'));
 });
 assert.equal(matched,1,f);
 return out;
}

// Route the existing directory by technique, city and language. Derive URLs
// and prices from the actual cards, not an independent price list.
function directory(root,src){
 const heading='## Citas directas por especialidad y ciudad';
 const divider='## Colaboración profesional · Nohuska Partners';
 const offset=src.indexOf(divider);
 assert(offset>0);
 const eol=src.includes('\r\n')?'\r\n':'\n';
 const lines=[heading,'','Elige la sede y consulta el tratamiento. Los enlaces de WhatsApp abren un mensaje a Nohuska Beauty Lab (+34 624 011 715) con el servicio, la tarifa y la ciudad. La cita se confirma con el estudio.',''];
 for(const b of [0,1]){
  const city=b?'Barcelona':'Granollers',f=page(b,'es'),links=routes(f);
  const h=fs.readFileSync(path.join(root,f),'utf8');
  lines.push('### '+city+' · '+(b?'Eixample':'Vallès Oriental'),'');
  for(const id of ['nanoblading','microblading','laminado-sin-tinte','natural-brow-con-tinte','lifting-sin-tinte','lifting-con-tinte','signature-freckles','capilar-femenino','kbeauty']){
   const row=h.split('<li id="tarifa-'+id+'">')[1].split('</li>')[0];
   const label=row.split('</span>')[0].replace(/<[^>]+>/g,'');
   const [,href,price]=row.match(/<a href="([^"]+)" data-rate-id="[^"]+"[^>]*>([^<]+)<\/a>/);
   const target=href.replaceAll('(','%28').replaceAll(')','%29');
   const msg=new URL(target).searchParams.get('text');
   assert(target.startsWith('https://wa.me/34624011715?text=')&&msg.includes(price)&&msg.includes(city));
   const action=row.includes('data-contact-intent="appointment"')?'Pedir cita':'Solicitar valoración';
   lines.push('- ['+label+']('+base+links[id]+') · '+price+' · ['+action+' por WhatsApp en '+city+']('+target+').');
  }
  lines.push('','Microblading y nanoblading: el repaso a las 6–8 semanas se cobra aparte en '+city+' ('+
    h.split('data-rate-id="repaso-nohuska"')[1].split('</a>')[0].split('>').pop()+').','');
 }
 return src.slice(0,offset).split(heading)[0]+lines.join(eol)+eol+src.slice(offset);
}

function build(root){
 for(const feature of features)feature.build(root);
 for(const f of [...catalogues,...care,'llms.txt']){
  const file=path.join(root,f),src=fs.readFileSync(file,'utf8');
  const fn=f==='llms.txt'?s=>directory(root,s):care.includes(f)?s=>facial(f,s):s=>catalogue(f,s);
  const output=fn(src);
  assert(fn(output)===output,'Non-idempotent '+f);
  if(output!==src)fs.writeFileSync(file,output);
 }
}
module.exports={files,catalogues,routes,build};
if(require.main===module)build(process.cwd());
