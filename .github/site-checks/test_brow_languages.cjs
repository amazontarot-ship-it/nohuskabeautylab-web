'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const root=path.join(__dirname,'..'),base='https://nohuska.com';
const read=f=>fs.readFileSync(path.join(root,f),'utf8').replace(/\r/g,'');
const map=read('sitemap.xml'),guide=read('llms.txt'),brows=require('./brow_routes.cjs');
const codes=['mantenimiento-cejas','diseno-cejas','tinte-hibrido','laminado-sin-tinte','natural-brow-con-tinte'];
const rates={granollers:[10,15,35,45,55],barcelona:[15,20,35,55,65]};
const attr=(tag,n)=>tag.match(new RegExp('\\s'+n+'="([^"]*)"'))?.[1]?.replaceAll('&amp;','&');
const plain=s=>s.replace(/<[^>]+>/g,'').replaceAll('&amp;','&').replace(/\s+/g,' ').trim();
const route=(c,l)=>({es:c==='barcelona'?'/tratamientos/laminado-cejas-barcelona.html':'/tratamientos/nohuska-natural-brow-granollers.html',
 ca:'/ca/laminat-celles-'+c+'.html',en:'/en/brow-lamination-'+c+'.html'})[l];
let contacts=0,questions=0,internal=0;
const unique=new Set();
for(const [city,prices] of Object.entries(rates))for(const lang of ['es','ca','en']){
 const pathname=route(city,lang),url=base+pathname,f=pathname.slice(1),html=read(f);
 const provider=base+(city==='barcelona'?'/#barcelona':'/#business');
 if(lang!=='es')assert.equal(html,brows.format(f),f);
 assert(html.includes('<html lang="'+lang+'">')&&!/noindex|nofollow|aggregateRating|booksy|treatwell/i.test(html),f);
 assert.equal(map.split('<loc>'+url+'</loc>').length,2,f);
 assert(guide.includes(url),f);
 const title=html.match(/<title>(.+?)<\/title>/)[1];
 assert(!unique.has(title)&&title.toLowerCase().includes(city),f);unique.add(title);
 const links=html.match(/<link [^>]+>/g);
 assert.deepEqual(links.filter(l=>attr(l,'rel')==='canonical').map(l=>attr(l,'href')),[url]);
 const alternates=links.filter(l=>attr(l,'hreflang'));
 assert.equal(alternates.length,4);
 for(const l of ['es','ca','en','x-default']){
   const other=route(city,l==='x-default'?'es':l);
   assert.equal(attr(alternates.find(t=>attr(t,'hreflang')===l),'href'),base+other);
   if(l!==lang&&l!=='x-default')assert(html.includes('hreflang="'+l+'" href="'+other+'"'),f);
 }
 const nodes=[...html.matchAll(/<script [^>]*type="application\/ld\+json"[^>]*>([^]*?)<\/script>/g)]
   .flatMap(m=>{const d=JSON.parse(m[1]);return d['@graph']||[d]});
 assert.equal(nodes.find(n=>n['@type']==='WebPage').url,url);
 const faq=nodes.find(n=>n['@type']==='FAQPage').mainEntity;
 const visible=[...html.matchAll(/<details\b[^>]*>\s*<summary[^>]*>([^]*?)<\/summary>([^]*?)<\/details>/g)].map(m=>[plain(m[1]),plain(m[2])]);
 assert(faq.length>=13);assert.equal(new Set(faq.map(q=>q.name)).size,faq.length);
 for(const q of faq)assert(visible.some(([name,text])=>name===q.name&&plain(q.acceptedAnswer.text)===text),f+': '+q.name);
 questions+=faq.length;
 const actions=new Map();
 for(const tag of html.match(/<a\b[^>]*>/g)){
   const href=attr(tag,'href');if(!href)continue;
   const dest=new URL(href,url);
   if(dest.origin===base){
     const file=dest.pathname.slice(1)||'index.html';
     if(dest.hash)assert(read(file).includes('id="'+decodeURIComponent(dest.hash.slice(1))+'"'),f+' → '+href);
     assert(fs.existsSync(path.join(root,file)),href);internal++;
   }
   if(dest.hostname!=='wa.me')continue;
   assert.equal(dest.origin+dest.pathname,'https://wa.me/34624011715');
   const code=attr(tag,'data-service'),msg=dest.searchParams.get('text');
   assert.equal(attr(tag,'data-studio-city'),city);
   assert(msg.toLowerCase().includes(city)&&!msg.toLowerCase().includes(city==='barcelona'?'granollers':'barcelona'),msg);
   assert(msg.endsWith(('WEB-'+code+'-'+city+(lang==='es'?'':'-'+lang)+'-DIRECTO-O-DESCONOCIDO').toUpperCase()),msg);
   if(codes.includes(code)){
    const price=prices[codes.indexOf(code)];
    assert(msg.includes(lang==='en'?'€'+price:price+' €'),msg);
    assert.equal(attr(tag,'data-contact-intent'),'appointment');
    actions.set(code,href);
   }
   contacts++;
 }
 assert.equal(actions.size,5,f);
 for(const code of codes.slice(lang==='es'?3:0)){
   const service=nodes.find(n=>n['@type']==='Service'&&n.offers?.url===url+'#'+code);
   assert(service,f+' '+code);
   assert.equal(service.offers.seller['@id'],provider);
   assert.equal(service.offers.priceCurrency,'EUR');
   assert.equal(+service.offers.price,prices[codes.indexOf(code)]);
   assert.equal(service.potentialAction.target,actions.get(code));
 }
}
for(const f of ['llms.txt','assets/nohuska-conversiones.js','assets/nohuska-recorrido.js','assets/rediseno/js/site.js',
 ...['','guias','tratamientos','ca','en','pecas'].flatMap(d=>fs.readdirSync(path.join(root,d)).filter(n=>n.endsWith('.html')).map(n=>path.join(d,n)))]){
 const decoded=read(f).replace(/(?:%[0-9a-f]{2})+/gi,t=>decodeURIComponent(t)).replaceAll('+',' ');
 assert.doesNotMatch(decoded,/\b(?:bajos|baixos)\s+\d|Balmes|Enric Granados|Nuo Dermo/i,f);
}
console.log('PASS: 6 fichas, 24 alternates, '+contacts+' enlaces WA, '+internal+' enlaces internos, '+questions+' FAQ y direcciones públicas.');
