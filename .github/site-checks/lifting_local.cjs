'use strict';
// Última etapa: no depende de JavaScript en el navegador ni reconstruye las URLs de reserva.
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname,'..');
const read = file=>fs.readFileSync(path.join(root,file),'utf8').replace(/\r/g,'');
const base = 'https://nohuska.com/';
const lifting = 'tratamientos/lifting-pestanas-granollers.html';
const guide = 'tratamientos/pestanas-granollers.html';
const region = 'tratamientos/pestanas-valles-oriental.html';
const pages = new Set([lifting,guide,region]);
const date = '2026-12-20';
const reviews = {count:57, score:'5,0', checked:'20 de diciembre de 2026'};
const description = 'Lifting de pestañas en Granollers: coreano con tinte vegano incluido por 55 € o sin tinte por 45 €. Curva a medida e hidratación. Reserva por WhatsApp.';
const ref = id=>({'@id':id});
const url = base+lifting;
const video = {
  '@type':'VideoObject', ...ref(url+'#video-lifting'),
  name:'Lifting coreano de pestañas en Granollers: antes y después',
  description:'Caso real de Nohuska Beauty Lab. Observa cómo cambia la curva de la pestaña natural sin añadir extensiones.',
  contentUrl:base+'assets/rediseno/video/pestanas-lifting.mp4',
  thumbnailUrl:base+'assets/rediseno/img/pestanas-lifting-poster.jpg',
  // Primera incorporación del MP4 al sitio, no la fecha de esta revisión.
  uploadDate:'2026-12-08T20:01:45+01:00', duration:'PT8S', width:576, height:1024,
  publisher:ref(base+'#business'), about:ref(url+'#service')
};

function contact(html,position){
  const tag = html.match(new RegExp('<a [^>]*data-cta-position="'+position+'"[^>]*>'))?.[0] || '';
  const target = tag.match(/href="([^"]+)"/)?.[1];
  if (!tag.includes('data-studio-city="granollers"') || !target?.startsWith('https://wa.me/34624011715?text=') ||
      !new URL(target).searchParams.get('text')?.includes('GRANOLLERS-')) throw Error('Revisar WhatsApp: '+position);
  return target;
}
function action(html,position,id,name,service){
  return {'@type':'CommunicateAction',...ref(id),name,object:ref(service),target:contact(html,position)};
}
function copy(file,body){
  if (file===lifting) return body
    .replace('En Nohuska Beauty Lab, Granollers, el lifting coreano sin tinte cuesta 45 €. El lifting coreano con tinte vegano cuesta 55 € en total. Ambas citas duran aproximadamente 1 hora e incluyen hidratación. Pide cita por WhatsApp:',
      'En Nohuska Beauty Lab, el lifting coreano de pestañas en Granollers cuesta 55 € con tinte vegano incluido o 45 € sin tinte. En ambos casos, la cita dura aproximadamente 1 hora e incluye curvatura personalizada e hidratación. Reserva directamente por WhatsApp:')
    .replace('El pack cuesta 85 € (110 € por separado) y la cita dura unos 90 minutos.', 'La cita dura unos 90 minutos y cuesta 85 €. Por separado son 110 €: ahorras 25 €.')
    .replace('55 reseñas del estudio</a> a 15 de diciembre de 2026.',reviews.count+' reseñas del estudio</a> a '+reviews.checked+'.')
    .replace('En Nohuska, Lash Lift y lifting de pestañas se refieren al mismo protocolo coreano. Puedes ver', 'En Nohuska, Lash Lift y lifting de pestañas se refieren al mismo protocolo coreano. Si tus pestañas son claras, puedes elegir el tono del tinte vegano según disponibilidad. Puedes ver')
    .replace('reseña de Alba Castelló sobre su lifting con tinte en Google</a>.</p>', 'reseña de Alba Castelló sobre su lifting con tinte en Google</a>. Nohuska Beauty Lab destina el 5 % de sus beneficios a la <a href="/the-soul-of-nohuska.html">protección animal</a>.</p>');
  if (file===guide) return body
    .replace('Si tienes las pestañas rectas, el <a href="/'+lifting+'">lifting coreano de pestañas</a> abre la mirada sin añadir fibras.',
      'Si tus pestañas son largas pero rectas o crecen hacia abajo, el <a href="/'+lifting+'">lifting de pestañas en Granollers</a> realza tu curva sin añadir fibras. Si también quieres oscurecer las puntas, elige el lifting coreano con tinte vegano incluido (55 €).');
  return body.replace('Ambas citas duran aproximadamente 1 hora en Granollers e incluyen hidratación y curvatura personalizada. Hay varios tonos de tinte.',
    'Ambas opciones incluyen hidratación y curvatura personalizada. Si vienes del Vallès Oriental, reserva aproximadamente 1 hora para tu cita en Granollers. Puedes elegir el tono entre los disponibles.');
}

function metadata(file,html){
  if (file===lifting) html=html.replace(/<meta [^>]*(?:name="(?:twitter:)?description"|property="og:description")[^>]*>/g,
    tag=>tag.replace(/content="[^"]*"/,'content="'+description+'"'));
  return html;
}
function format(file,html){
  if (!pages.has(file)) return html;
  html=metadata(file,html);
  html=html.replace(/<main\b[^]*?<\/main>/,body=>copy(file,body));
  const faqs = new Map([...html.matchAll(/<details><summary>([^<]+)<\/summary><p>([^]*?)<\/p><\/details>/g)]
    .map(([,name,body])=>[name,body.replace(/<[^>]*>/g,'')]));
  return html.replace(/(<script type="application\/ld\+json">)([^]*?)(<\/script>)/g,(block,open,raw,close)=>{
    const data=JSON.parse(raw);
    const nodes=data['@graph']||[data];
    const page=nodes.find(o=>o['@type']==='WebPage');
    if (!page) return block;
    if(!page.dateModified||page.dateModified<date)page.dateModified=date;
    const faq=nodes.find(o=>o['@type']==='FAQPage');
    for (const q of faq.mainEntity) if (faqs.has(q.name)) q.acceptedAnswer.text=faqs.get(q.name);
    const service=nodes.find(o=>o['@id']===base+file+'#service');
    if (file===lifting){
      page.description=description;
      page.video=ref(video['@id']);
      if (!nodes.some(o=>o['@id']===video['@id'])) nodes.push(video);
      const advice=action(html,'hero-lifting-valoracion',url+'#consulta-lifting','Pedir valoración gratuita de lifting en Granollers por WhatsApp',service['@id']);
      service.potentialAction=advice;
      page.potentialAction=[];
      for (const offer of service.offers){
        const option=offer.itemOffered, id=new URL(option.url).hash.slice(1);
        const label=offer.name+' · '+Number(offer.price)+' €';
        const request=action(html,'faq-'+id,url+'#consulta-'+id,'Solicitar cita por WhatsApp en Granollers: '+label,option['@id']);
        option.potentialAction=request;
        page.potentialAction.push(ref(request['@id']));
        if (id==='lifting-con-tinte') option.description='Lifting coreano de pestañas en Granollers con tinte vegano incluido por 55 €. Tono según disponibilidad, curvatura personalizada e hidratación. Cita de aproximadamente 1 hora.';
      }
      page.potentialAction.push(ref(advice['@id']));
      service.alternateName=service.alternateName.map(a=>a['@value']==='Lifting coreà de pestanyes amb tint'
        ? {'@language':'ca','@value':'Lifting coreà de pestanyes amb tint vegà inclòs'} : a);
    } else if (file===guide){
      const tint=nodes.find(o=>o['@id']===base+guide+'#tinte-pestanas');
      tint.potentialAction=action(html,'carta-tinte-pestanas',base+guide+'#consulta-tinte','Solicitar tinte de pestañas sin lifting en Granollers · 10 €',tint['@id']);
    } else {
      const related=new Set([service.isRelatedTo||[]].flat().map(o=>o['@id']));
      related.add(url+'#service');
      service.isRelatedTo=[...related].map(ref);
    }
    return open+JSON.stringify(data)+close;
  });
}

function llms(doc,html=read(lifting)){
  const mark='- [Lifting de pestañas en Granollers, con protocolo coreano]';
  const wa=pos=>contact(html,pos).replaceAll('(','%28').replaceAll(')','%29');
  const booking='Reserva directa con Nohuska en Granollers: [WhatsApp con tinte vegano incluido · 55 €]('+wa('faq-lifting-con-tinte')+
    ') · [WhatsApp sin tinte · 45 €]('+wa('faq-lifting-sin-tinte')+') · [Valoración gratuita por WhatsApp]('+wa('hero-lifting-valoracion')+'). La cita se confirma por conversación.';
  if(!doc.includes(mark)) throw Error('No se encuentra el lifting en llms.txt');
  return doc.split('\n').map(line=>line.startsWith(mark)?line.split(' Reserva directa con Nohuska en Granollers:')[0]+' '+booking:line).join('\n');
}
function sitemap(xml){
  return xml.replace(/(<url><loc>https:\/\/nohuska\.com\/([^<]+)<\/loc>)(?:<lastmod>[^<]+<\/lastmod>)?/g,
    (match,loc,file)=>pages.has(file)?loc+'<lastmod>'+date+'</lastmod>':match);
}
module.exports={pages,format,metadata,sitemap,llms,reviews};
if (require.main===module){
  const changes=new Map();
  for(const file of [...pages,'llms.txt','sitemap.xml']){
    const transform=file==='llms.txt'?llms:file==='sitemap.xml'?sitemap:s=>format(file,s);
    const previous=read(file),next=transform(previous);
    if(transform(next)!==next) throw Error('Resultado no estable: '+file);
    if(previous!==next) changes.set(file,next);
  }
  for(const [file,next] of changes) fs.writeFileSync(path.join(root,file),next);
  console.log(changes.size+' archivos actualizados.');
}
