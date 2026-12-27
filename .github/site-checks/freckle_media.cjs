'use strict';
const fs = require('node:fs');
const path = require('node:path');
const home = 'https://nohuska.com/';
const photos = home + 'assets/rediseno/img/';
const photo = photos + 'caso-micropigmentacion-pecas-nohuska-20261021.jpg';
const local = 'tratamientos/micropigmentacion-pecas-granollers.html';
const city = 'tratamientos/freckles-barcelona.html';
const pages = new Set([
  'guias/micropigmentacion-pecas-curacion-cuidados.html', 'pecas/como-tener-pecas-naturales.html',
  'pecas/index.html', 'resultados.html', city, 'tratamientos/freckles-espana.html',
  'tratamientos/freckles-valles-oriental.html', 'tratamientos/micropigmentacion-barcelona.html',
  'tratamientos/micropigmentacion-granollers.html', local
]);
const ref = id => ({'@id':id});
// Alta de los dos MP4 y sus pósteres: 80477a0, «Publica rediseño aprobado».
const uploadDate = '2026-12-08T20:01:45+01:00';
const videos = [
  {
    name:'Signature Freckles: el primer vistazo a las pecas en Nohuska',
    description:'Clientas de Nohuska Beauty Lab ven sus pecas recién hechas.',
    contentUrl:home+'assets/rediseno/video/pecas-estrella-bucle.mp4',
    thumbnailUrl:photos+'pecas-estrella-poster.jpg',duration:'PT60.466667S',width:540,height:946
  },
  {
    name:'Pecas a mano, punto a punto, en Nohuska',
    description:'Detalle de la técnica manual Handpoke de Signature Freckles en Nohuska Beauty Lab.',
    contentUrl:home+'assets/rediseno/video/rostro-pecas.mp4',
    thumbnailUrl:photos+'rostro-pecas-poster.jpg',duration:'PT10.5S',width:480,height:860
  }
];
const rendered = new Map();

// No basta una URL en el JSON-LD o en la previsualización social: comprobar el reproductor y su póster.
function media(file,html) {
  const tags = html.replace(/<script\b[^>]*>[\s\S]*?<\/script>|<!--[\s\S]*?-->/gi,'');
  const absolute = src => new URL(src,home+file).href;
  const players = tags.match(/<video\b[^>]*>[\s\S]*?<\/video>/gi) || [];
  const clips = videos.filter(v => players.some(block => {
    const poster = block.match(/\sposter=["']([^"']+)["']/i);
    return poster && absolute(poster[1])===v.thumbnailUrl &&
      [...block.matchAll(/<(?:video|source)\b[^>]*?\ssrc=["']([^"']+)["']/gi)]
        .some(m=>absolute(m[1])===v.contentUrl);
  }));
  // La fotografía ilustrativa rostro-lunar.jpg no acredita un caso de Nohuska.
  const real = [...tags.matchAll(/<img\b[^>]*?\ssrc=["']([^"']+)["']/gi)].some(m=>absolute(m[1])===photo);
  return {clips,real};
}

function link(page,key,id) {
  const items = [].concat(page[key] || []);
  if (!items.some(item=>item===id || item['@id']===id)) page[key]=items.concat(ref(id));
}

function enrich(file,graph,html) {
  if (!pages.has(file)) return;
  const page = graph.find(n=>['WebPage','CollectionPage'].includes(n['@type']));
  if (!page || !page['@id']) return;
  const {clips,real} = media(file,html);
  rendered.set(file,{clips,real});
  const own = graph.find(n=>n['@type']==='Service' && n['@id']===home+file+'#service');
  const subject = own && /(?:pecas|freckles)/.test(file) ? own['@id'] :
    home + (file.endsWith('-barcelona.html') ? city : local) + '#service';
  for (const clip of clips) {
    const id = clip.contentUrl;
    if (!graph.some(n=>n['@id']===id)) {
      graph.push({'@type':'VideoObject',...ref(id),...clip,uploadDate,publisher:ref(home+'#business'),
        about:ref(subject),isPartOf:ref(page['@id'])});
    }
    link(page,'video',id);
  }
  if (!real) return;
  // Reutilizar tanto el objeto de portada como el incluido en el caso 10 de Resultados.
  const images = [page.primaryImageOfPage, ...graph];
  for (const list of graph.filter(n=>n['@type']==='ItemList')) {
    for (const row of list.itemListElement || []) images.push(row.item);
  }
  let image = images.find(n=>n?.['@type']==='ImageObject' && n.contentUrl===photo);
  if (!image) {
    if (graph.some(n=>n['@id']===photo)) return;
    image = {'@type':'ImageObject',...ref(photo),contentUrl:photo};
    graph.push(image);
  }
  image['@id'] ||= photo;
  image.url ||= home+'resultados.html#resultado-10';
  image.creator ||= ref(home+'#valentina');
  image.creditText ||= 'Nohuska Beauty Lab';
  image.about ||= ref(subject);
  image.caption ||= 'Signature Freckles · Pecas hiperrealistas a mano';
  image.width = 736;
  image.height = 981;
  link(page,'image',image['@id']);
}

function sitemap(xml) {
  return xml.replace(/<url>\s*<loc>https:\/\/nohuska\.com\/([^<]+)<\/loc>[\s\S]*?<\/url>/g,(block,file)=>{
    if (!pages.has(file)) return block;
    const {clips,real} = rendered.get(file) || media(file,fs.readFileSync(path.join(__dirname,'..',file),'utf8'));
    const urls = new Set(clips.map(v=>v.thumbnailUrl));
    if (real) urls.add(photo);
    for (const [,url] of block.matchAll(/<image:loc>([^<]+)<\/image:loc>/g)) urls.delete(url.trim());
    const additions = [...urls].map(url=>'<image:image><image:loc>'+url+'</image:loc></image:image>').join('');
    return block.replace('</url>',additions+'</url>');
  });
}
module.exports={enrich,sitemap};
