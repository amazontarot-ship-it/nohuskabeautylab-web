'use strict';
// Última etapa para referencias comerciales que aparecen fuera de las cartas.
// La clave del servicio, no el importe anterior, determina la tarifa aplicable.
const {tarifa,codigos,codigosAdicionales,combinado}=require('./tarifas.cjs');
const codes=new Set([...codigos,...codigosAdicionales]);
const bc=code=>tarifa('barcelona',code).price;
const gr=code=>tarifa('granollers',code).price;
const from=code=>bc(code).toLowerCase();
const both=code=>gr(code)+' en Granollers y '+bc(code)+' en Barcelona';
const aliases={'pelo-a-pelo':'primera-puesta',volumen:'primera-puesta','extensiones-pestanas':'primera-puesta',
 'limpieza-facial':'kbeauty',freckles:'signature-freckles','beauty-spot':'lunar','candy-lips':'lip-blush','powder-lips':'lip-blush'};
function reservation(href){
  const msg=new URL(href).searchParams.get('text');
  const raw=msg.match(/Referencia: WEB-([A-Z0-9-]+)-BARCELONA-DIRECTO-/)?.[1]?.toLowerCase();
  if(!raw)return href;
  const [body,ref]=msg.split('\n\nReferencia: ');
  let code=aliases[raw]||raw;
  if(raw.startsWith('pecas-')||raw==='freckles-barcelona')code='signature-freckles';
  if(raw==='pestanas'&&/extensiones|primera puesta/i.test(body)&&!/lifting/.test(body))code='primera-puesta';
  if(raw==='micropigmentacion-capilar'&&body.includes('femenina'))code='capilar-femenino';
  if(codes.has(code)&&href===tarifa('barcelona',code).url)return href;
  if(codes.has(code)&&body.includes('Me interesa ')&&raw===code&&!body.includes('experiencia ')&&body.includes('€'))
    return tarifa('barcelona',code).url;
  let next=body.replace(/^Hola,? Nohuska(?: Beauty Lab)?(?! Beauty Lab)(?! Barcelona)[.,]/,'Hola, Nohuska Beauty Lab Barcelona.');
  if(!next.includes('Valentina')){
    next=next.replace('¿Qué disponibilidad tenéis','¿Qué disponibilidad tiene Valentina')
      .replace('¿Podéis orientarme y decirme qué fechas tenéis disponibles?', '¿Qué fechas tiene disponibles Valentina?');
    if(!next.includes('Valentina'))next+=' ¿Podría atenderme Valentina?';
  }
  if(codes.has(code)&&/€/.test(next)){
    next=next.replace(/(?:[Dd]esde )?\+?[\d.]+ €/g,old=>old.startsWith('desde')?from(code):bc(code));
  }else if(codes.has(code)&&!['Gratis','Tras valoración'].includes(bc(code))){
    next=next.replace(/ en Barcelona ciudad/, ' ('+bc(code)+') en Barcelona ciudad');
  }else if(!codes.has(code)&&next.includes('€'))throw Error('Reserva sin tarifa: '+raw);
  if(next===body)return href;
  return 'https://wa.me/34624011715?text='+encodeURIComponent(next+'\n\nReferencia: '+ref)
    .replaceAll('(','%28').replaceAll(')','%29');
}
function bookings(h){
  h=h.replaceAll(encodeURIComponent('Pecas de autor (Desde 190 €) en Granollers o Barcelona ciudad.'),
    encodeURIComponent('Pecas de autor en Granollers (desde 190 €) o Barcelona ciudad ('+from('signature-freckles')+').'));
  return h.replace(/https:\/\/wa\.me\/34624011715\?text=[^"<>\s]*?WEB-[A-Z0-9-]+-BARCELONA-DIRECTO-O-DESCONOCIDO/g,reservation);
}
function directory(h){
  const gaze=combinado('barcelona','korean-gaze'),pair=combinado('granollers','korean-gaze');
  return h.replace(/<a id="bcn-([\w-]+)"[^>]*>[^<]+<\/a>/g,(a,id)=>!codes.has(id)?a:
      a.replace(/(?:[Dd]esde )?\d+ €/g,old=>old.startsWith('desde')?from(id):bc(id)))
    .replace(/Powder Brows en Barcelona: \d+ €/g,'Powder Brows en Barcelona: '+bc('powder-brows'))
    .replace(/<strong>Micropigmentación de cejas: desde 257 €\.<\/strong>[^<]*tras valoración\./,
      '<strong>Microblading y nanoblading manual.</strong> En Granollers: 257 € y 277 €, respectivamente. En Barcelona: '+bc('microblading')+' y '+bc('nanoblading')+'. Repaso a las 6–8 semanas aparte: '+both('repaso-nohuska')+'. Correcciones tras valoración: desde 350 € y '+from('correccion')+', respectivamente.')
    .replace('<strong>45 €</strong> · cita','<strong>'+both('lifting-sin-tinte')+'</strong> · cita')
    .replace('<strong>55 €</strong> con el tinte incluido','<strong>'+both('lifting-con-tinte')+'</strong> con el tinte incluido')
    .replace(/Pack: <strong>85 €<\/strong>, por separado, 110 € en Granollers o \d+ € en Barcelona/,
      'Granollers: <strong>'+pair.price+'</strong> ('+pair.total+' por separado). Barcelona: <strong>'+gaze.price+'</strong> ('+gaze.total+' por separado)')
    .replace('volumen</a>: 55 €</strong>','volumen</a>: '+both('primera-puesta')+'</strong>')
    .replace('relleno</a> 35 € o ','relleno</a> '+both('relleno')+' o ')
    .replace('retirada</a> 15 €.','retirada</a> '+both('retirada-extensiones')+'.')
    .replace('Powder Lips: <strong>285 €</strong> cada uno','Powder Lips: <strong>'+both('lip-blush')+'</strong> por técnica')
    .replace('<strong>50 €</strong> · cita','<strong>'+both('kbeauty')+'</strong> · cita')
    .replace('desde 750 € en ambos estudios','desde 750 € en Granollers y '+from('capilar-femenino')+' en Barcelona')
    .replace(/diseño de entradas<\/a> incluye tres sesiones por \d+ €/,'diseño de entradas</a> incluye tres sesiones por '+bc('capilar-entradas'))
    .replace(/densidad localizada desde \d+ €<\/a>/,'densidad localizada '+from('capilar-densidad')+'</a>')
    .replace(/densificación tras un injerto desde \d+ €<\/a>/,'densificación tras un injerto '+from('densificacion-injerto')+'</a>')
    .replace(/(<script type="application\/ld\+json"[^>]*>)([^]*?)<\/script>/g,(_,open,raw)=>{
      const doc=JSON.parse(raw);
      for(const node of doc['@graph']||[doc]){
        if(node['@type']==='CollectionPage'){
          for(const action of node.potentialAction||[]){
            const id=action['@id']?.split('#consulta-bcn-')[1];
            if(codes.has(id))action.name=action.name.replace(/(?:Desde )?\d+ €$/,bc(id));
          }
        }
        if(node['@type']==='Service'&&node.provider?.['@id']==='https://nohuska.com/#barcelona'){
          const id=node['@id'].includes('bcn-diseno-cejas')?'diseno-cejas':node['@id'].includes('limpieza-facial-barcelona')?'kbeauty':null;
          if(id){
            node.offers.price=parseInt(bc(id)).toFixed(2);
            node.description=node.description.replace(/K-Beauty: \d+ €/,'K-Beauty: '+bc(id));
          }
        }
      }
      return open+JSON.stringify(doc)+'</script>';
    });
}
function guides(file,h){
  if(file==='guias/limpieza-facial-coreana-que-es.html')return h
    .replace(/¿Qué incluye la limpieza facial coreana (?:de 50 €|en Granollers y Barcelona)\?/g, 'Limpieza facial coreana en Granollers y Barcelona.')
    .replace('La higiene de 50 € no incluye','La higiene facial no incluye')
    .replace(/ritual con dermaplaning por \d+ €/,'ritual con dermaplaning por '+bc('silk-skin-ritual'))
    .replace(/sesión de Dermapen por \d+ €/,'sesión de Dermapen por '+bc('dermapen-facial'))
    .replaceAll('cuesta 50 € e incluye masaje','cuesta '+both('kbeauty')+' e incluye masaje')
    .replaceAll('incluye el facial y el complemento por 65 €.','incluye el facial y el complemento por '+both('silk-skin-ritual')+'.')
    .replace('>50 € · Solicitar cita de higiene facial','>Solicitar cita de higiene facial')
    .replace(/href="https:\/\/wa.me\/[^"]*WEB-LIMPIEZA-FACIAL-SIN-ESPECIFICAR-[^"]+"/g,x=>x.replace('%20de%2050%20%E2%82%AC',''));
  if(file==='guias/micropigmentacion-capilar-mujer-densidad-entradas.html')return h
    .replaceAll('femenina parte de 750 €.','femenina parte de 750 € en Granollers y de '+bc('capilar-femenino').slice(6)+' en Barcelona.')
    .replaceAll('Los 450 € por tres sesiones','Los 450 € de Granollers y los '+bc('capilar-entradas')+' de Barcelona por tres sesiones');
  if(file==='guias/micropigmentacion-capilar-precio-duracion-sesiones.html')return h
    .replace('<strong>450 € en total e incluye 3 sesiones</strong>, no 450 € por sesión','<strong>'+both('capilar-entradas')+'</strong>. El total incluye 3 sesiones')
    .replace('450 € en total por 3 sesiones',both('capilar-entradas')+' por 3 sesiones')
    .replace(/entradas cuestan \d+ € en total/,'entradas cuestan '+bc('capilar-entradas')+' en total')
    .replace(/coronilla parte de \d+ €/,'coronilla parte de '+bc('capilar-coronilla').slice(6))
    .replace(/sin rapar parte de 750 €(?: en Granollers y de 790 € en Barcelona)*/g,'sin rapar parte de 750 € en Granollers y de '+bc('capilar-femenino').slice(6)+' en Barcelona')
    .replaceAll('cuesta 450 € en total por tres sesiones','cuesta '+both('capilar-entradas')+' por tres sesiones')
    .replaceAll('3 sesiones por 450 € en total','3 sesiones por '+both('capilar-entradas'));
  if(file==='guias/lifting-o-extensiones-pestanas.html')return h
    .replace('Sin tinte: 45 € · aproximadamente 1 hora','Sin tinte: '+both('lifting-sin-tinte')+' · 1 h aprox.')
    .replace('Con tinte: 55 € · aproximadamente 1 hora · tinte incluido','Con tinte: '+both('lifting-con-tinte')+' · 1 h aprox.')
    .replace('<td>55 € · primera puesta','<td>'+both('primera-puesta')+' · primera puesta')
    .replace('Relleno: 35 €; retirada: 15 €.','Relleno y retirada: 35 € y 15 € en Granollers; '+bc('relleno')+' y '+bc('retirada-extensiones')+' en Barcelona.')
    .replace('lifting con tinte por 85 € /','lifting con tinte por '+both('korean-gaze')+' /')
    .replace('sin tinte, 45 € /','sin tinte, '+both('lifting-sin-tinte')+' /')
    .replace('con tinte vegano, 55 € /','con tinte vegano, '+both('lifting-con-tinte')+' /')
    .replaceAll('Sí. Puedes elegir lifting coreano con tinte vegano por 55 € y aproximadamente 1 hora, o sin tinte por 45 € y aproximadamente 1 hora. El tinte solo cuesta 10 € y no incluye lifting; no se suma a los 55 € del servicio combinado.',
      'Sí. El lifting coreano dura aproximadamente una hora. Con tinte vegano cuesta '+both('lifting-con-tinte')+'; sin tinte, '+both('lifting-sin-tinte')+'. El tinte solo cuesta '+both('tinte-pestanas')+' y no se suma al servicio combinado.')
    .replaceAll('Cuesta 55 € en ambos casos.','Ambas técnicas cuestan '+both('primera-puesta')+'.');
  return h;
}
function format(file,h){
  if(file==='tratamientos/nohuska-men-granollers.html')h=h.replaceAll('Limpieza facial masculina con tres masajes, 50 €. Depilación de cejas 15 € o diseño con visagismo 25 €. Cita en Granollers y Barcelona por WhatsApp.', 'En Granollers: limpieza facial masculina con tres masajes 50 €, depilación de cejas 15 € y diseño con visagismo 25 €. Consulta la carta de Barcelona.');
  if(file==='index.html')h=h.replace(/nanoblading en Barcelona<\/a> · \d+ €/,'nanoblading en Barcelona</a> · '+bc('nanoblading'));
  if(file==='contacto.html')h=h.replace('Valentina te atiende en el Eixample, cerca de Balmes.','reserva directamente con Nohuska Beauty Lab. Al llegar al espacio compartido del Eixample, pregunta por Valentina. Te atenderá en una cabina privada.');
  if(file==='resultados.html')h=h.replace('Pestañas · 55 €','Granollers · 55 €').replace('Volumen · primera puesta · 55 €','Granollers · primera puesta · 55 €');
  if(file==='tratamientos/guia-tratamientos-nohuska.html')h=directory(h);
  if(file.startsWith('guias/'))h=guides(file,h);
  if(file==='tratamientos/limpieza-facial-coreana-granollers.html'){
    h=h.replace(/(bono de tres por 225 € en <a [^>]+>Granollers<\/a> o )en /,'$1por '+bc('dermapen-3')+' en ')
      .replace('dermaplaning por 65 €. Consulta en','dermaplaning por '+both('silk-skin-ritual')+'. Consulta en');
  }
  if(file==='tratamientos/micropigmentacion-capilar-granollers.html')
    h=h.replaceAll('Entradas: 450 € en total con las tres sesiones incluidas.','Entradas en Granollers: 450 € en total con las tres sesiones incluidas.');
  if(file==='tratamientos/micropigmentacion-pecas-granollers.html')
    h=h.replaceAll('efecto que buscas. Signature Freckles parte de 190 €.', 'efecto que buscas. En Granollers, Signature Freckles parte de 190 €.');
  if(file==='tratamientos/freckles-valles-oriental.html')h=h.replaceAll('Des de 190 € segons el disseny.', 'Des de 190 € a Granollers i des de '+bc('signature-freckles').slice(6)+' a Barcelona, segons el disseny.');
  if(file.startsWith('pecas/')||file==='tratamientos/freckles-espana.html'){
    h=h.replace(/(Signature Freckles (?:parte de|desde) |Granollers\. Desde )190 € según/g,'$1190 € en Granollers y '+from('signature-freckles')+' en Barcelona según')
      .replaceAll('Signature Freckles starts at €190,','Signature Freckles starts at €190 in Granollers and €'+bc('signature-freckles').slice(6,-2)+' in Barcelona,')
      .replace(/Puedes elegirlo en ((?:<a [^>]*>)?Barcelona(?:<\/a>)?) o Granollers por 65 €/g,'Puedes elegirlo en $1 por '+bc('lunar')+' o en Granollers por 65 €');
  }
  if(file==='smile.html'){
    h=h.replaceAll('Desde 55 € por una gema (Diamond Touch).','Diamond Touch (una gema) cuesta '+both('diamond-touch')+'.')
      .replace(/(<script type="application\/ld\+json"[^>]*>)([^]*?)<\/script>/g,(block,open,raw)=>{
        const doc=JSON.parse(raw);
        if(doc['@type']!=='Service')return block;
        for(const offer of doc.offers){
          offer.seller=doc.provider;
          offer.eligibleRegion=doc.areaServed;
        }
        doc.isRelatedTo=require('./multisede.cjs').groups.at(-1).codes.map(id=>({'@id':'https://nohuska.com/tratamientos/carta-barcelona.html#servicio-'+id}));
        return open+JSON.stringify(doc)+'</script>';
      });
  }
  return bookings(h);
}
function llms(s){
  const basic=bc('signature-freckles');
  const normalized=s.split('\n').map(line=>{
    if(line.startsWith('- Densidad capilar femenina desde 750 € ·'))return line.replace('750 € ·','750 € en Granollers y '+from('capilar-femenino')+' en Barcelona ·');
    if(line.startsWith('- [Reserva directa de extensiones en Nohuska]'))return line.replace('El [relleno de 35 €]', 'En Granollers, el [relleno de 35 €]');
    if(line.startsWith('- [Estudio de Barcelona ciudad]')&&!line.includes('cabina privada'))return line+' Reserva directamente con Nohuska Beauty Lab Barcelona. Al llegar al espacio compartido, pregunta por Valentina. Atención en cabina privada.';
    if(line.startsWith('- Extensiones de pestañas:'))return line.replace('cuesta 55 € (unos','cuesta '+both('primera-puesta')+' (unos').replace('El relleno de 35 € y la retirada de 15 € son para extensiones ya colocadas.', 'Relleno y retirada de extensiones: 35 € y 15 € en Granollers; '+bc('relleno')+' y '+bc('retirada-extensiones')+' en Barcelona.');
    if(line.startsWith('- Microblading manual:'))return line.replace('primera sesión 257 €.','primera sesión '+both('microblading')+'.').replace('cuesta 50 € aparte','se cobra aparte: '+both('repaso-nohuska'));
    if(line.startsWith('- Diseño personalizado de cejas'))return line.replace('15 €. El mantenimiento de la forma cuesta 10 €.', both('diseno-cejas')+'. El mantenimiento cuesta '+both('mantenimiento-cejas')+'.');
    if(line.startsWith('- Limpieza facial K-Beauty'))return line.replace('50 €, unos',both('kbeauty')+', unos');
    if(line.startsWith('- [Laminado de cejas en Barcelona]'))return line.replace(/Sin tinte \d+ €; Natural Brow™ con tinte híbrido \d+ €/,'Sin tinte '+bc('laminado-sin-tinte')+'; Natural Brow™ con tinte híbrido '+bc('natural-brow-con-tinte'));
    if(line.startsWith('- [Korean Gaze™]'))return line.replace('85 €, cita',both('korean-gaze')+', cita');
    if(line.startsWith('- [Microblading y nanoblading en Barcelona]'))return line.replace(/\): \d+ € y \d+ € respectivamente. Repaso aparte: \d+ €/,
      '): '+bc('microblading')+' y '+bc('nanoblading')+' respectivamente. Repaso aparte: '+bc('repaso-nohuska')).replace(/WhatsApp · \d+ €/,'WhatsApp · '+bc('nanoblading'));
    if(line.startsWith('- [Micropigmentación de labios en Barcelona]'))return line.replace(/Powder Lips \d+ €/,'Powder Lips '+bc('lip-blush'));
    if(line.startsWith('- [Lifting y extensiones en Barcelona]'))return line.replace(/sin tinte \d+ € o con tinte vegano \d+ €/,'sin tinte '+bc('lifting-sin-tinte')+' o con tinte vegano '+bc('lifting-con-tinte')).replace(/volumen \d+ €/,'volumen '+bc('primera-puesta'));
    if(line.startsWith('- Signature Freckles:'))return line.replace('desde 190 € según','desde 190 € en Granollers y '+basic.toLowerCase()+' en Barcelona según');
    if(line.startsWith('- Lunar de la suerte (Beauty Spot):'))return line.replace('65 € por un lunar cosmético nuevo en piel sana. Pack Dúo (2): 110 €. Pack Fortuna (3): 150 €.',both('lunar')+' por un lunar cosmético nuevo en piel sana. Pack Dúo (2): '+both('pack-duo')+'. Pack Fortuna (3): '+both('pack-fortuna')+'.');
    if(line.startsWith('- [Micropigmentación capilar en Barcelona ciudad]'))return line.replace(/Entradas \d+ €/,'Entradas '+bc('capilar-entradas'));
    if(line.startsWith('- [Densidad capilar femenina en Barcelona]'))return line.replace(/ciudad desde \d+ €/,'ciudad '+from('capilar-femenino'));
    if(line.startsWith('- [Limpieza facial masculina]'))return line.replace('50 € /',both('men-facial')+' /');
    if(line.startsWith('- [Capilar masculino]'))return line.replace('Entradas 450 €','En Granollers: entradas 450 €').replace('250 € en ambos estudios.', '250 €. En Barcelona: entradas '+bc('capilar-entradas')+' por tres sesiones y densidad femenina '+from('capilar-femenino')+'.');
    if(/^-\s\[(?:Powder Brows|Repaso a las|Depilación de cejas y mantenimiento|Dermapen y microneedling|Dermaplaning y Silk|Luxury Skin Programs|Mantenimiento de cejas masculino|Experiencias Nohuska Men|Cejas despobladas)/.test(line)&&!line.includes('[WhatsApp Barcelona]')&&!line.includes('en Granollers:'))
      return line.replace('): ',') en Granollers: ');
    return line;
  }).join('\n');
  return bookings(normalized);
}
module.exports={format,llms,bookings,reservation};
