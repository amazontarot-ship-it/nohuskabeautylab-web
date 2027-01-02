'use strict';
// Postprocesado de la exportación de Granollers. No comparte tarifas ni acciones con Barcelona.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const date = '2027-01-02';
const site = 'https://nohuska.com/';
const route = slug => 'tratamientos/' + slug + '.html';
const brow = route('cejas-granollers'), tint = route('tinte-hibrido-cejas-granollers');
const lam = route('nohuska-natural-brow-granollers'), micro = route('micropigmentacion-cejas-granollers');
const lash = route('pestanas-granollers'), lift = route('lifting-pestanas-granollers');
const ext = route('extensiones-pestanas-granollers'), region = route('micropigmentacion-valles-oriental');
const centre = route('centro-estetica-granollers');
const pages = [brow,tint,lam,micro,lash,lift,ext,region,centre];

function once(html,from,to){
  assert.equal(html.split(from).length,2,from);
  return html.replace(from,()=>to);
}
const attr = (a,k) => a.match(new RegExp(' '+k+'="([^"]*)"'))?.[1];
const plain = h => h.replace(/<[^>]+>/g,'').replace(/\s+/g,' ').trim();
const byPosition = (h,pos) => h.match(new RegExp('<a [^>]*data-cta-position="'+pos+'"[^>]*>'))?.[0];
function action(a,name){
  const target = attr(a,'href');
  assert.match(target,/^https:\/\/wa\.me\/34624011715\?text=/);
  const text = new URL(target).searchParams.get('text');
  assert.match(text,/Granollers/);
  assert.doesNotMatch(text,/Barcelona/i);
  return {'@type':'CommunicateAction',name,target};
}
// Reuse the exact public message and service that the existing booking already tracks.
function contact(a,slot,label,accessible){
  const {target} = action(a,accessible);
  const technique = attr(a,'data-extension-type');
  const extra = technique ? ' data-extension-type="'+technique+'"' : '';
  return '<a href="'+target+'" data-fixed-consultation="" data-web-reference="" data-service="'+attr(a,'data-service')+
    '" data-studio-city="granollers" data-contact-intent="'+attr(a,'data-contact-intent')+
    '" data-cta-position="faq-gr-'+slot+'"'+extra+' aria-label="'+accessible+'">'+label+'</a>';
}
function linkRate(h,label,destination){
  const span = '<span class="name">'+label+'</span>';
  return once(h,span,'<span class="name"><a href="/'+destination+'" style="color:inherit;text-decoration:inherit">'+label+'</a></span>');
}
function edit(f,html){
  if(!pages.includes(f)) return html;
  const before = html;
  const faqs = new Map();
  function answer(question,change){
    const row = [...html.matchAll(/<details[^>]*>\s*<summary[^>]*>([^<]*)<\/summary><p>((?:(?!<\/details>).)*?)<\/p><\/details>/gs)]
      .find(m=>plain(m[1])===question);
    assert(row,question);
    const updated = change(row[2]);
    faqs.set(question,[plain(row[2]),plain(updated)]);
    html = once(html,row[0],once(row[0],row[2],updated));
  }
  function meta(field,value){
    const from = field==='title' ? html.match(/<title>(.*?)<\/title>/)[1] :
      html.match(/<meta content="([^"]*)" name="description"/)[1];
    // Title/description, Open Graph, Twitter and WebPage are authored together.
    assert(html.split(from).length>=5,field+': '+f);
    html = html.replaceAll(from,value);
  }
  if(f===brow){
    meta('title','Diseño y depilación de cejas en Granollers | Nohuska');
    html = linkRate(html,'Tinte híbrido de cejas con visagismo',tint+'#tinte-cejas-solo');
    html = linkRate(html,'Laminado de cejas sin tinte',lam+'#laminado-sin-tinte');
    answer('¿Qué elijo si solo quiero limpiar el contorno de mis cejas?',s=>{
      const [maintenance,design] = s.match(/<a [^>]*>.*?<\/a>/g);
      return 'Si te gusta tu forma, pide el '+maintenance+'. Retiramos el pelo que queda fuera del contorno sin redibujar el arco. Si quieres cambiar el grosor o la forma, elige el '+design+': acordamos el dibujo contigo antes de depilar. Puedes pedir ambas citas por WhatsApp en Granollers.';
    });
  }
  if(f===tint){
    meta('title','Tinte de cejas en Granollers | Híbrido con visagismo · Nohuska');
    meta('description','Tinte de cejas en Granollers: 35 € con visagismo. Define las puntas claras con color híbrido sin cambiar la dirección del pelo. Pide cita por WhatsApp.');
    const book = html.match(/<a [^>]*data-service="tinte-cejas"[^>]*>Reservar<\/a>/)[0];
    answer('¿Cuánto cuesta el tinte de cejas solo?',s=>
      'El tinte de cejas en Granollers cuesta 35 € e incluye visagismo. Si ya te gusta la dirección del pelo y solo quieres definir las puntas claras, puedes '+
      contact(book,'tinte','reservar el tinte híbrido por WhatsApp','Reservar tinte de cejas en Granollers · 35 € por WhatsApp')+
      ' sin hacerte un laminado. Para peinar y dar color en la misma cita, elige '+s.match(/<a [^>]+>Natural Brow™<\/a>/)[0]+' por 55 €.');
  }
  if(f===lam){
    answer('¿Qué laminado de cejas elijo en Granollers si tengo las puntas rebeldes o claras?',s=>{
      const color = s.match(/<a [^>]+>tinte híbrido con visagismo<\/a>/)[0];
      return 'Si las puntas se desordenan pero te gusta tu color, elige el '+
        contact(byPosition(html,'reserva-local-laminado-sin-tinte'),'laminado','laminado de cejas sin tinte por 45 €','Pedir cita de laminado sin tinte en Granollers por WhatsApp · 45 €')+
        '. Si son claras y quieres definirlas, '+contact(byPosition(html,'reserva-local-natural-brow-con-tinte'),'natural','Natural Brow™ por 55 €','Pedir cita de Natural Brow™ con tinte en Granollers por WhatsApp · 55 €')+
        ' incluye el tinte híbrido. La diferencia entre ambas opciones es de 10 €. En Nohuska Granollers, ambas opciones incluyen visagismo, diseño, depilación y laminado. Reserva una hora aproximadamente. Si solo quieres color, el '+color+' cuesta 35 € sin laminado.';
    });
  }
  if(f===micro){
    meta('description','Microblading de cejas en Granollers: diseño previo y trazos manuales por 257 €. Nanoblading hiperrealista: 277 €. Repaso aparte: 50 €. Cita por WhatsApp.');
    answer('¿Qué incluyen los 257 € del microblading en Granollers?',s=>{
      const [work,book,review,renew,correct] = s.match(/<a [^>]+>.*?<\/a>/g);
      return 'La primera sesión de microblading de cejas en Nohuska Granollers cuesta 257 €. Incluye visagismo, diseño previo, elección del tono, trazos manuales pelo a pelo y cuidados por escrito. Antes de empezar, ves el dibujo y ajustamos contigo el grosor. Las molestias varían de una persona a otra. Puedes '+work+' o '+book+'. El '+review+' aparte: primera sesión y repaso suman 307 €. El '+renew+'. Si ya llevas pigmento, la valoración es gratuita para saber si es viable una '+correct+'.';
    });
  }
  if(f===lash){
    html = linkRate(html,'Lifting coreano sin tinte',lift+'#lifting-sin-tinte');
    html = linkRate(html,'Lifting coreano con tinte vegano',lift+'#lifting-con-tinte');
    answer('¿El volumen de las extensiones tiene un coste adicional?',s=>
      once(s,'<a href="/'+ext+'#reservar">Reservar extensiones directamente con Nohuska</a>',
        contact(byPosition(html,'carta-primera-puesta'),'primera','Reservar extensiones directamente con Nohuska','Reservar extensiones por WhatsApp en Granollers · Primera puesta 55 €')));
  }
  if(f===lift){
    meta('description','Lifting de pestañas en Granollers con técnica coreana, hidratación y curva a medida. Una hora, sin tinte (45 €) o con tinte vegano (55 €). Cita por WhatsApp.');
    answer('¿Dónde se realiza el lifting de pestañas?',s=>
      once(s,'<a href="#valoracion-gratuita">pedir orientación gratuita por WhatsApp</a>',
        contact(byPosition(html,'hero-lifting-valoracion'),'lifting','pedir orientación gratuita por WhatsApp','Pedir orientación gratuita sobre lifting en Granollers por WhatsApp')));
  }
  if(f===ext){
    meta('description','Extensiones de pestañas en Granollers: pelo a pelo o volumen por 55 € con diseño a medida. Primera puesta en unos 90 min, relleno 35 €. Reserva por WhatsApp.');
    answer('¿Cómo pido cita desde el Vallès Oriental?',()=> {
      const book = (pos,label,amount)=>contact(byPosition(html,'faq-'+pos),pos,label+' · '+amount+' €',
        'Pedir cita de extensiones en Granollers por WhatsApp: '+label+' · '+amount+' €');
      return 'Elige tu cita por WhatsApp: '+book('primera-puesta','primera puesta',55)+', '+book('relleno','relleno',35)+' o '+
        book('retirada','retirada',15)+'. Si es tu primera vez, puedes decidir el efecto en el estudio. Confirma la hora antes de desplazarte a Avinguda Sant Esteve, 40, 08402 Granollers.';
    });
  }
  if(f===region){
    html = once(html,'<a href="/'+micro+'#microblading">técnicas manuales de microblading y nanoblading en Granollers</a>',
      'técnicas manuales de <a href="/'+micro+'#microblading">microblading</a> y <a href="/'+micro+'#nanoblading">nanoblading</a> en Granollers');
  }
  if(f===centre){
    html = once(html,'Para extensiones, micropigmentación y otros servicios,',
      'Para <a href="/'+ext+'" style="color:inherit;text-decoration:inherit">extensiones</a>, micropigmentación y otros servicios,');
    answer('¿Por qué elegir un centro de estética especializado?',s=>once(s,'Para cejas con huecos valoramos el ',
      'Si tienes huecos en las cejas, compara el <a href="/'+micro+'#microblading">microblading de cejas en Granollers</a> con el '));
  }
  const ld = /(<script [^>]*type="application\/ld\+json"[^>]*>)([^]*?)(<\/script>)/g;
  html = html.replace(ld,(all,start,json,end)=>{
    const data = JSON.parse(json), graph = data['@graph'] || [];
    const web = graph.find(x=>x['@type']==='WebPage');
    if(web) web.dateModified = date;
    for(const entry of graph.find(x=>x['@type']==='FAQPage')?.mainEntity || []){
      const updated = faqs.get(entry.name);
      if(!updated)continue;
      assert.equal(entry.acceptedAnswer.text,updated[0],entry.name);
      entry.acceptedAnswer.text = updated[1];
      faqs.delete(entry.name);
    }
    if(f===brow || f===tint){
      const id = f===brow ? '#depilacion-cejas' : '#tinte-cejas-solo';
      const service = graph.find(x=>x['@type']==='Service' && x['@id'].endsWith(id));
      assert(!service.potentialAction && service.offers);
      const cta = byPosition(html,f===brow?'carta-mantenimiento-cejas':'faq-gr-tinte');
      service.potentialAction = action(cta,f===brow?'Pedir cita de depilación de mantenimiento en Granollers · 10 €':'Pedir cita de tinte híbrido de cejas en Granollers · 35 €');
      service.offers.potentialAction = service.potentialAction;
    }
    if(f===lift || f===lam || f===ext){
      for(const service of graph.filter(x=>x['@type']==='Service' && x.offers)){
        for(const offer of [].concat(service.offers)){
          const request = offer.itemOffered?.potentialAction || service.potentialAction;
          if(!request || !Number(offer.price)) continue;
          assert.equal(request['@type'],'CommunicateAction');
          assert(html.includes('href="'+request.target+'"'));
          offer.potentialAction = request['@id'] ? {'@id':request['@id']} : request;
        }
      }
    }
    return start+JSON.stringify(data)+end;
  });
  assert.equal(faqs.size,0,'FAQ sin sincronizar: '+f);
  assert.notEqual(before,html,f);
  return html;
}
function build(root){
  const read = f=>fs.readFileSync(path.join(root,f),'utf8');
  const results = new Map(pages.map(f=>[f,edit(f,read(f))]));
  let sitemap = read('sitemap.xml');
  for(const f of pages){
    const stamp = '<loc>'+site+f+'</loc><lastmod>';
    assert.equal(sitemap.split(stamp).length,2,f);
    const prior = sitemap.split(stamp)[1].split('<')[0];
    assert.match(prior,/^\d{4}-\d\d-\d\d$/);
    assert(prior<date,f);
    sitemap = once(sitemap,stamp+prior,stamp+date);
  }
  results.set('sitemap.xml',sitemap);
  let directory = read('llms.txt');
  for(const [f,pos,phrase,label] of [
    [brow,'carta-mantenimiento-cejas','10 € para conservar la forma actual. Cera o pinzas.','depilación de mantenimiento'],
    [tint,'faq-gr-tinte','35 €, con visagismo, sin laminado.','tinte de cejas']
  ]){
    const href = attr(byPosition(results.get(f),pos),'href').replaceAll('(','%28').replaceAll(')','%29');
    directory = once(directory,phrase,phrase+' [Pedir cita de '+label+' en Granollers por WhatsApp]('+href+').');
  }
  results.set('llms.txt',directory);
  for(const [f,html] of results) fs.writeFileSync(path.join(root,f),html);
}
module.exports = {pages, edit, build};
if(require.main===module)build(process.cwd());
