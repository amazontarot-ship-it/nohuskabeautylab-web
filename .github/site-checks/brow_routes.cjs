'use strict';
// A language alternate is never a change of salon. Keep each city's canonical cluster independent.
const {render,route}=require('./brow_languages.cjs');
const base='https://nohuska.com';
const cities=['barcelona','granollers'],translations=['ca','en'];
const entries=cities.flatMap(city=>translations.map(lang=>({city,lang,file:route(city,lang).slice(1)})));
function links(city,lang,h){
  const tags=['es',...translations,'x-default'].map(code=>
    '<link rel="alternate" hreflang="'+code+'" href="'+base+route(city,code==='x-default'?'es':code)+'"/>').join('');
  h=h.replace(/<link rel="alternate" hreflang="[^"]+" href="[^"]+"\/>/g,'').replace('</head>',tags+'</head>');
  if(lang!=='es')return h;
  const langs=translations.map(code=>'<a lang="'+code+'" hreflang="'+code+'" href="'+route(city,code)+'">'+(code==='ca'?'Català':'English')+'</a>').join(' · ');
  return h.includes(langs)?h:h.replace(/(<p class="lead">[^]*?)(<\/p>)/,'$1 · '+langs+'$2');
}
function format(file,h){
  const gran=route('granollers','es');
  const locale=entries.find(x=>x.file===file);
  if(locale)return links(locale.city,locale.lang,render(locale.city,locale.lang));
  if('/'+file===gran)return links('granollers','es',require('./brow_granollers.cjs').format(h));
  if(file==='tratamientos/tinte-hibrido-cejas-granollers.html'){
    h=h.replace('antes de aplicar el color, Nohuska diseña la forma según tus facciones.</p>',
      'antes de aplicar el color, Nohuska diseña la forma según tus facciones. ¿También quieres orientar el pelo? Compara el <a href="'+gran+'">laminado de cejas con y sin tinte en Granollers</a>.</p>');
  }
  if(file==='tratamientos/cejas-granollers.html')
    h=h.replace('En Nohuska, cada laminado se personaliza','En Nohuska, cada <a href="'+gran+'">laminado de cejas</a> se personaliza');
  return h;
}
function sitemap(t){
  t=t.replace(/(<loc>https:\/\/nohuska\.com\/(?:ca\/laminat-celles|en\/brow-lamination)-(?:granollers|barcelona)\.html<\/loc>)<\/url>(?=<lastmod>)/g,'$1');
  for(const {file} of entries){
    const loc='<loc>'+base+'/'+file+'</loc>';
    if(!t.includes(loc))t=t.replace('</urlset>','  <url>'+loc+'</url><lastmod>2026-12-27</lastmod></url>\n</urlset>');
  }
  return t;
}
function guide(t){
  const localized=entries.map(({city,lang,file})=>'- ['+(lang==='ca'?'Laminat de celles a ':'Brow lamination in ')+
    (city==='barcelona'?'Barcelona':'Granollers')+']('+base+'/'+file+')').join('\n');
  return t.includes(localized)?t:t.replace('- [Laminado de cejas en Barcelona]',localized+'\n- [Laminado de cejas en Barcelona]');
}
module.exports={format,links,entries,sitemap,guide};
