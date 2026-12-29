'use strict';
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const {context, page} = require('./build_phase9.cjs');

const site = 'https://nohuska.com';
const routes = {
  es: 'tratamientos/limpieza-facial-barcelona.html',
  ca: 'ca/neteja-facial-coreana-barcelona.html',
  en: 'en/korean-facial-barcelona.html'
};
const files = Object.values(routes);
const language = {es:'Español', ca:'Català', en:'English'};
const schema = /<script type="application\/ld\+json">([^]*?)<\/script>/;
const alternates = Object.entries({...routes, 'x-default':routes.es}).map(([l,f]) =>
  `<link rel="alternate" hreflang="${l}" href="${site}/${f}"/>`).join('\n');
const switcher = l => Object.entries(routes).filter(([k])=>k!==l).map(([k,f]) =>
  `<a lang="${k}" hreflang="${k}" href="/${f}">${language[k]}</a>`).join(' · ');
const read = (root,file) => fs.readFileSync(path.join(root,file),'utf8').replace(/\r/g,'');
const clean = s => s.replace(/<[^>]+>/g,'').replace(/&amp;/g,'&').replace(/\s+/g,' ').trim();
const faqFrom = body => [...body.matchAll(/<details\b[^>]*>\s*<summary>([^]*?)<\/summary><p>([^]*?)<\/p><\/details>/g)]
  .map(([,q,a])=>({'@type':'Question',name:clean(q),acceptedAnswer:{'@type':'Answer',text:clean(a)}}));
const serialize = graph => '<script type="application/ld+json">'+JSON.stringify({'@context':'https://schema.org','@graph':graph}).replaceAll('<','\\u003c')+'</script>';
const visit = 'Carrer de Provença, 238, 08008 Barcelona';

// Keep the established Spanish treatment URL, hero, media, appointment message and reference.
function spanish(html) {
  if(html.includes('hreflang="ca" href="'+site+'/'+routes.ca+'"')) return html;
  const graph=JSON.parse(html.match(schema)[1])['@graph'];
  const service=graph.find(s=>s['@id'].endsWith('#service'));
  const consult=graph.find(s=>s['@id'].endsWith('#valoracion'));
  const web=graph.find(s=>s['@type']==='WebPage');
  const faq=graph.find(s=>s['@type']==='FAQPage');
  const q = '<details><summary>¿Puedo reservar una limpieza facial si estoy unos días en Barcelona?</summary><p>Sí. Indícanos las fechas de tu estancia y si tienes un evento. Para la limpieza K-Beauty, cuenta con unos 60 minutos en cabina. Si es tu primera visita, podemos valorar contigo qué ritual elegir antes de acordar el día. <a data-fixed-consultation="" data-studio-city="barcelona" data-contact-intent="appointment" data-service="kbeauty" data-cta-position="facial-visita-barcelona" href="'+service.potentialAction.target+'">Consultar disponibilidad en Barcelona por WhatsApp</a>.</p></details>';
  const before=html.lastIndexOf('</details>')+10;
  assert(before>10);
  html=(html.slice(0,before)+'\n'+q+html.slice(before))
    .replace('En el Eixample de Barcelona adaptamos la limpieza facial coreana a tu piel.', 'En Nohuska Beauty Lab adaptamos la limpieza facial coreana a tu piel. Te atendemos con cita previa en el Eixample de Barcelona.')
    .replace(visit+'.</p>', `<a href="/barcelona.html#como-llegar">${visit}</a>.</p>`)
    .replace('<summary>¿La limpieza incluye extracción de puntos negros?</summary>', '<summary>¿La limpieza facial profunda incluye extracción de puntos negros?</summary>')
    .replace('<h2>Antes de venir</h2>',`<h2>Antes de venir</h2>\n<p>${switcher('es')}</p>`);
  faq.mainEntity=faqFrom(html);
  assert.equal(faq.mainEntity.length,10);
  service.alternateName=['Higiene facial coreana en Barcelona','Limpieza de cutis vegana en el Eixample'];
  consult.description='Te ayudamos a elegir el ritual sin coste ni compromiso. K-Beauty Skin Consulting, la rutina para casa, se reserva aparte.';
  web.relatedLink=[...new Set([...web.relatedLink,site+'/tratamientos/carta-barcelona.html#skincare',site+'/barcelona.html#como-llegar'])];
  web.dateModified='2026-12-27';
  return html.replace(schema,()=>alternates+'\n'+serialize(graph));
}

function translation(source,card,l) {
  const x = context(1,l);
  const t=(ca,en)=>l==='ca'?ca:en;
  const url=site+'/'+routes[l], other='/'+page(0,l)+'#skincare', prices='/'+page(1,l);
  const facial='kbeauty', evaluation='valoracion-piel', silk='silk-skin-ritual', extra=silk+'-complemento';
  const rate=k=>x.rate(k);
  const p=k=>rate(k).display;
  const h1=t('Neteja facial coreana a Barcelona','Korean facial in Barcelona');
  const title=h1+' · '+p(facial)+' | Nohuska';
  const desc=t(
    `Neteja facial vegana a Barcelona, a l’Eixample. Massatge facial, cervical i capil·lar. ${p(facial)} · uns 60 minuts. Valoració gratuïta i cita per WhatsApp.`,
    `Vegan Korean facial in Barcelona’s Eixample with face, neck and scalp massage. ${p(facial)} · about 60 minutes. Free consultation. Book on WhatsApp.`
  );
  const alt=t('Neteja amb escuma i massatge facial durant el ritual K-Beauty de Nohuska','Foam cleansing and facial massage during a K-Beauty facial at Nohuska');
  function contact(code,label,attrs='',position='facial-faq'){
    const a=rate(code);
    return `<a ${attrs} href="${a.wa}" data-fixed-consultation="" data-web-reference="" data-f9="" data-studio-city="barcelona" data-service="${code}" data-contact-intent="${a.intent}" data-cta-position="${position}">${label}</a>`;
  }
  const treatment=(key,label)=>contact(key,label+' · '+p(key),`id="tarifa-${key}"`);
  const buttons=hero=>{
    const loc=hero?'hero-facial-barcelona':'cierre-facial-barcelona';
    const book=t('Demanar hora','Book on WhatsApp')+' · '+p(facial);
    return contact(facial,book,hero?'id="reservar" class="btn btn--ink"':'class="btn btn--white"',loc+'-appointment')+
      contact(evaluation,t('Valoració gratuïta','Free consultation'),hero?'id="valoracion" class="btn btn--line"':'class="btn btn--line-white"',loc+'-valuation');
  };
  const branch=`<a href="/barcelona.html#como-llegar">${visit}</a>`;
  const consultations=t('Abans de reservar','Before you book');
  const otherCity=`<a href="${other}" data-cambio-sede="granollers">${t('preus de Granollers','Granollers prices')}</a>`;
  const q=(question,answer,id='')=>`<details${id?' id="'+id+'"':''}><summary>${question}</summary><p>${answer}</p></details>`;
  const questions=[
    q(t('Quant costa una neteja facial a Barcelona i què inclou?','How much is a Korean facial in Barcelona?'),
      t(`A Nohuska Beauty Lab Barcelona, ${treatment(facial,'K-Beauty Luxury Facial')} dura uns 60 minuts. Inclou neteja, exfoliació, mascareta, hidratació i massatge facial, cervical i capil·lar amb cosmètica vegana. La valoració de la pell és gratuïta.`,
        `At Nohuska Beauty Lab Barcelona, ${treatment(facial,'K-Beauty Luxury Facial')} takes about 60 minutes. The price includes cleansing, exfoliation, a mask, hydration and a face, neck and scalp massage. We use vegan skincare. There is no charge for a skin consultation.`)),
    q(t('Si tinc punts negres, em fareu extraccions?','Does a deep cleansing facial include blackhead extraction?'),
      t('Primer observem la pell i et preguntem com la notes. Si és adient, fem extraccions de punts negres durant la higiene. No cal afegir dermaplaning per aquest motiu.',
        'We look at your skin and ask how it feels. If appropriate, we include blackhead extraction during the facial. You do not need to add dermaplaning for this.')),
    q(t('Com és la primera neteja facial per a homes?','What should I expect from a men’s facial?'),
      t(`Explica’ns com et notes la pell després d’afaitar-te i si portes barba. Adaptem la neteja i l’exfoliació. El ritual de ${contact('men-facial','Nohuska Men · '+p('men-facial'))} inclou els tres massatges i dura uns 60 minuts.`,
        `Tell us about your beard or how your skin feels after shaving. We tailor cleansing and exfoliation to your skin. The ${contact('men-facial','Nohuska Men facial · '+p('men-facial'))} includes all three massages and takes about 60 minutes.`),'facial-hombre'),
    q(t('Quina diferència hi ha entre la valoració i Skin Consulting?','Is a personalised skincare routine included in the free consultation?'),
      t(`La ${treatment(evaluation,'valoració de la pell')} t’ajuda a triar el ritual. Amb ${treatment('skin-consulting','K-Beauty Skin Consulting')} revisem els productes que tens a casa i preparem una rutina de matí i de nit amb l’ordre d’aplicació.`,
        `The ${treatment(evaluation,'skin consultation')} helps you choose a facial. A home routine is a separate service: with ${treatment('skin-consulting','K-Beauty Skin Consulting')} we review your products and plan your morning and evening routine, including the order of application.`)),
    q(t('Com puc demanar hora a l’Eixample?','Where is the studio in Eixample and how do I book?'),
      t(`T’atenem amb cita prèvia al ${branch}. Per ${contact(facial,'demanar hora per WhatsApp','','reserva-local-kbeauty')}, digues-nos quins dies et van bé. Si prefereixes la seu del Vallès Oriental, consulta els ${otherCity}.`,
        `Visit us by appointment at ${branch}. ${contact(facial,'Request a facial on WhatsApp','','reserva-local-kbeauty')} and tell us your preferred dates. For our other studio, check the ${otherCity}.`)),
    q(t('Puc afegir dermaplaning a una cita que ja tinc?','Can I add dermaplaning to an existing facial appointment?'),
      t(`Sí. Consulta’ns abans de venir per ${treatment(extra,'afegir dermaplaning')} a la neteja. Només s’ofereix com a complement, si és adient per a la teva pell. Si encara no tens cita, el preu total és ${treatment(silk,'Silk Skin Ritual')}.`,
        `Yes. Contact us before your visit about the ${treatment(extra,'dermaplaning add-on')}. It is only available with the facial, subject to a skin consultation. For a new booking, ${treatment(silk,'Silk Skin Ritual')} is the total for both.`)),
    q(t('Dermaplaning i Dermapen són el mateix?','How does Dermapen differ from dermaplaning?'),
      t('No. El dermaplaning retira el borrissol facial i exfolia la superfície. Dermapen és microneedling amb microagulles. Si et preocupa la textura de la pell, ho podem valorar en una altra cita. No forma part de la neteja.',
        'Dermaplaning removes fine facial hair and exfoliates the surface. Dermapen is microneedling. If skin texture is your concern, ask about it separately. It is not part of the cleansing facial.')),
    q(t('Què costa una sessió de Dermapen a Barcelona?','What are the prices for Dermapen in Barcelona?'),
      t(`Tria la zona per demanar una valoració: ${treatment('dermapen-facial','cara')}, ${treatment('dermapen-cuello','cara i coll')} o ${treatment('dermapen-escote','cara, coll i escot')}. També pots consultar els abonaments de ${treatment('dermapen-3','3 sessions')} i ${treatment('dermapen-5','5 sessions')}.`,
        `Select an area to request a consultation: ${treatment('dermapen-facial','face')}, ${treatment('dermapen-cuello','face and neck')} or ${treatment('dermapen-escote','face, neck and décolletage')}. If you are considering a course, ask about ${treatment('dermapen-3','3 sessions')} or ${treatment('dermapen-5','5 sessions')}.`)),
    q(t('Què inclouen els programes de cura facial?','What do the skincare programmes include?'),
      t(`Tots dos inclouen Silk Skin Ritual. ${treatment('luxury-skin-journey','Luxury Skin Journey')} hi afegeix una sessió de Dermapen facial. ${treatment('diamond-skin-journey','Diamond Skin Journey')} n’hi afegeix tres i una rutina coreana personalitzada per a casa.`,
        `Both include Silk Skin Ritual. ${treatment('luxury-skin-journey','Luxury Skin Journey')} adds one Dermapen facial. ${treatment('diamond-skin-journey','Diamond Skin Journey')} adds three Dermapen facials and a personalised Korean skincare routine for home.`)),
    q(t('Puc reservar si només soc a Barcelona uns dies?','Can I book if I am only in Barcelona for a few days?'),
      t('Sí. Escriu-nos amb les dates de l’estada i avisa’ns si tens algun esdeveniment. Deixa uns 60 minuts per a la neteja, a banda del trajecte. Acordarem el dia i l’hora per WhatsApp.',
        'Yes. Send us the dates of your stay and mention any upcoming event. Allow about 60 minutes at the studio plus travel time. We will agree the date and time with you on WhatsApp.'))
  ].join('\n');
  const photo=source.match(/<figure class="photo">[^]*?<\/figure>/)[0].replace(/alt="[^"]*"/,'alt="'+alt+'"');
  const cause=`<a href="/the-soul-of-nohuska.html?sede=barcelona" hreflang="es">${t('la protecció animal','animal protection')}</a>`;
  const main=`<main class="indexed-article" id="main">
<section class="page-hero page-hero--bleed"><div class="container">
<div>
<nav aria-label="${t('Ruta de navegació','Breadcrumb')}" class="crumbs"><ol><li><a href="/barcelona.html">${t('Inici','Home')}</a></li><li aria-current="page">${h1}</li></ol></nav>
<span class="label">K-Beauty Luxury Facial</span>
<h1>${h1}</h1>
<p class="lead">${t(`A l’Eixample de Barcelona adaptem la higiene facial a la teva pell. <strong>${p(facial)} · uns 60 minuts</strong> amb cosmètica vegana i massatge facial, cervical i capil·lar.`,
 `A personalised Korean cleansing facial in Barcelona’s Eixample. <strong>${p(facial)} · about 60 minutes</strong> with vegan skincare and a face, neck and scalp massage.`)}</p>
<div class="actions">${buttons(true)}</div>
</div>
${photo}
</div></section>
<section class="section" id="ritual"><div class="container content">
<h2>${t('Com és el ritual de neteja facial?','What happens during the facial?')}</h2>
<p>${t('Abans de començar et preguntem què fas servir per rentar-te la cara. Si notes tibantor a les galtes, brillantor al front o punts negres al nas, ens ho pots explicar. Aquesta conversa ens ajuda a triar els productes i adaptar l’exfoliació.',
 'We start by asking what you use at home and how your skin feels after cleansing. Tight cheeks, a shiny forehead or blackheads around the nose can all influence the products we choose and how we exfoliate.')}</p>
<p>${t('La sessió inclou neteja, exfoliació, extraccions si escau, mascareta i hidratació. El massatge a la cara, les cervicals i el cuir cabellut no té cap suplement.',
 'The ritual includes cleansing, exfoliation, extractions where appropriate, a mask and hydration. Massage of the face, neck and scalp is part of the appointment, not an extra.')}</p>
<p>${t(`A Nohuska destinem el 5 % dels beneficis a ${cause}.`,`Nohuska donates 5% of its profits to ${cause}.`)}</p>
</div></section>
<section class="section section--alt" data-tone="alt" id="dermaplaning"><div class="container">
<h2>${t('Amb dermaplaning o sense?','Should I add dermaplaning?')}</h2>
<div class="steps">
<div class="step"><b>K-Beauty Luxury Facial · ${p(facial)}</b><span>${t('Si busques una higiene amb massatge o la teva <a href="#facial-hombre">primera neteja facial per a homes</a>, el ritual ja inclou exfoliació.','Choose this for a cleanse and massage or your <a href="#facial-hombre">first men’s facial</a>. Exfoliation is already included.')}</span></div>
<div class="step"><b>Silk Skin Ritual · ${p(silk)}</b><span>${t(`Afegeix la retirada del borrissol facial amb dermaplaning (${p(extra)}). El preu del ritual inclou la neteja i el complement.`,
 `Add dermaplaning (${p(extra)}) to remove fine facial hair. The total shown includes both the facial and the add-on.`)}</span></div>
</div></div></section>
<section class="section" id="faq"><div class="container content faq">
<h2>${t('La primera cita a Barcelona','Your first appointment in Barcelona')}</h2>
${questions}
</div></section>
<section class="section section--alt" data-tone="alt"><div class="container">
<h2>${consultations}</h2>
<p>${switcher(l)}</p>
<div class="related"><a href="${prices}#skincare">${t('Tractaments i preus a Barcelona','Barcelona treatments and prices')} →</a><a href="/barcelona.html#como-llegar" hreflang="es">${t('Com arribar a l’estudi','Directions to the studio')} →</a></div>
</div></section>
<p class="container booking-notice">${t('Enviar un missatge no confirma la reserva. Acordarem el tractament, el dia i l’hora per WhatsApp. T’atenem en una cabina privada a l’Eixample.',
 'Sending a message does not confirm a booking. We agree the treatment, date and time with you on WhatsApp. Your visit takes place in a private treatment room in Eixample.')}</p>
<section class="cta"><div class="container">
<h2>${t('Quin dia et va bé?','When would you like to visit?')}</h2>
<p>${t('Demana hora per WhatsApp. Si dubtes entre els dos rituals, comença per la valoració gratuïta.',
 'Request an appointment on WhatsApp. If you are unsure which facial to choose, start with a free consultation.')}</p>
<div class="conversion-actions">${buttons(false)}</div>
</div></section>
</main>`;

  // Preserve the ES hero and use the site's translated navigation, consent and mobile controls.
  const head=source.split('</head>')[0].replace(schema,'').replace(/<link rel="alternate"[^>]+>\n?/g,'')
    .replace('<html lang="es">','<html lang="'+l+'">')
    .replaceAll(site+'/'+routes.es,url)
    .replaceAll(source.match(/<title>(.*?)<\/title>/)[1],title)
    .replaceAll(source.match(/<meta content="([^"]*)" name="description"/)[1],desc)
    .replaceAll(source.match(/<meta content="([^"]*)" property="og:image:alt"/)[1],alt)
    .replace('content="es_ES"','content="'+t('ca_ES','en_GB')+'"');
  const links=Object.fromEntries(['ritual','dermaplaning','facial-hombre',...Array.from(main.matchAll(/id="(tarifa-[^"]+)"/g),v=>v[1])].map(id=>[id,
    id.startsWith('tarifa-') ? '/'+page(0,l)+'#'+id : id==='facial-hombre'?'/'+page(0,l)+'#tarifa-men-facial':other]));
  const shell=card.split('</head>')[1].replace(/<body [^>]+>/,
    `<body data-sede="barcelona" data-cambio-defecto="${other}" data-cambio-anclas="${new URLSearchParams(links).toString().replaceAll('&','&amp;')}">`)
    .replace(/<main\b[^]*?<\/main>/,'<!-- facial-10 -->')
    .replaceAll('href="/'+routes.es+'"','href="/'+routes[l]+'"')
    .replace(/<a [^>]*data-estudio-granollers[^>]*>/,s=>s.replace(/href="[^"]+"/,'href="'+other+'"'))
    .replace(/<a [^>]*href="https:\/\/wa\.me[^>]+>/g,s=>{
      const key=s.includes('data-contact-intent="appointment"')?facial:evaluation;
      return s.replace(/href="[^"]+"/,'href="'+rate(key).wa+'"').replace('data-service="consulta"','data-service="'+key+'"');
    }).replaceAll('data-service="consulta"','data-service="'+facial+'"')
    .replace('<!-- facial-10 -->',()=>main);

  const graph=JSON.parse(source.match(schema)[1])['@graph'];
  const office={'@id':site+'/#barcelona'};
  const ref=id=>({'@id':url+'#'+id});
  const nodes=graph.filter(n=>[site+'/#barcelona',site+'/#organization',site+'/#valentina'].includes(n['@id']));
  nodes.find(n=>n['@id']===office['@id']).description=t('Nohuska Beauty Lab a l’Eixample de Barcelona. Només amb cita prèvia.','Nohuska Beauty Lab in Barcelona’s Eixample, by appointment only.');
  nodes.find(n=>n['@type']==='Person').jobTitle=t('Fundadora de Nohuska Beauty Lab','Founder of Nohuska Beauty Lab');
  for(const s of graph.filter(n=>n['@type']==='Service')) {
    const id=s['@id'].split('#')[1];
    const code=id==='service'?facial:id==='valoracion'?evaluation:id.slice('servicio-'.length);
    const r=rate(code), fragment=code===facial?'reservar':code===evaluation?'valoracion':'tarifa-'+code;
    const link=url+'#'+fragment;
    assert(main.includes('id="'+fragment+'"') && main.includes('href="'+r.wa+'"'),code);
    const name=code===facial?h1+' · K-Beauty Luxury Facial':r.name+' · Barcelona';
    const text=code===facial?desc:code===extra?t('Només amb el ritual K-Beauty.','Only with the K-Beauty facial.'):undefined;
    const action={'@type':'CommunicateAction',name:(r.intent==='appointment'?t('Demanar hora','Book'):t('Consultar','Enquire'))+' · '+name,url:link,target:r.wa,recipient:office};
    const service={'@type':'Service',...ref(id),name,description:text,serviceType:r.name,provider:office,areaServed:{'@type':'City',name:'Barcelona'},url:code===facial?url:link,
      availableChannel:{'@type':'ServiceChannel',serviceLocation:office,serviceUrl:link},
      offers:{'@type':'Offer',...ref(id+'-oferta'),name,price:s.offers.price,priceCurrency:'EUR',seller:office,availableAtOrFrom:office,itemOffered:ref(id),url:link},
      potentialAction:action};
    assert.equal(+s.offers.price,Number(r.price.replace(/\D/g,'')),code);
    nodes.push(service);
  }
  nodes.push({'@type':'BreadcrumbList',...ref('breadcrumbs'),itemListElement:[
    {'@type':'ListItem',position:1,name:t('Inici','Home'),item:site+'/barcelona.html'},
    {'@type':'ListItem',position:2,name:h1,item:url}
  ]},{'@type':'FAQPage',...ref('faq'),inLanguage:l,isPartOf:ref('webpage'),mainEntity:faqFrom(main)},
  {'@type':'WebPage',...ref('webpage'),url,name:title,description:desc,inLanguage:l,
    isPartOf:{'@id':site+'/#website'},publisher:{'@id':site+'/#organization'},contentLocation:office,
    breadcrumb:ref('breadcrumbs'),dateModified:'2026-12-27',mainEntity:ref('service'),
    primaryImageOfPage:{'@type':'ImageObject',...ref('primaryimage'),contentUrl:site+photo.match(/src="([^"]+)"/)[1],caption:alt,about:ref('service')},
    relatedLink:[site+prices+'#skincare',site+'/barcelona.html#como-llegar'],
    potentialAction:[{...nodes.find(n=>n['@id']===ref('service')['@id']).potentialAction,object:ref('service')}]
  });
  return head.trimEnd()+'\n'+alternates+'\n'+serialize(nodes)+'</head>'+shell;
}
function build(src,target=src) {
  const es=require('./phase11_skin.cjs').update(routes.es,spanish(read(src,routes.es)));
  const result=[es,...['ca','en'].map(l=>translation(es,read(src,page(1,l)),l))];
  files.forEach((f,i)=>{
    const dest=path.join(target,f);
    fs.mkdirSync(path.dirname(dest),{recursive:true});
    fs.writeFileSync(dest,result[i]);
  });
}
module.exports={build,files};
