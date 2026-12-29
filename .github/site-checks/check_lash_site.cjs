'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const out=path.resolve(__dirname,'..');
const {routes}=require('./build_lash_phase3.cjs');
const {route,whatsapp}=require('./lash_languages.cjs');
const base='https://nohuska.com';
const read=f=>fs.readFileSync(path.join(out,f),'utf8').replace(/\r/g,'');
const list=require('node:child_process').execFileSync('git',['ls-files','-z'],{cwd:out,encoding:'utf8'}).split('\0').filter(f=>!f.startsWith('scripts/')&&!f.startsWith('.github/')).map(f=>f.replaceAll('\\','/')).filter(f=>fs.statSync(path.join(out,f)).isFile());
const docs=new Map(list.filter(f=>f.endsWith('.html')).map(f=>[f,read(f)]));
const markup=s=>s.replace(/<script\b[^]*?<\/script>/gi,'');
const clean=s=>s.replace(/<[^>]*>/g,'').replace(/&amp;/g,'&').replace(/\s+/g,' ').trim();
const attr=(s,k)=>s.match(new RegExp('\\b'+k+'="([^"]*)"'))?.[1];
const ids=h=>[...markup(h).matchAll(/\sid="([^"]+)"/g)].map(x=>x[1]);
const anchors=new Map([...docs].map(([f,h])=>[f,new Set(ids(h))]));
const net=new Map(),issues=[];
const sitemap=read('sitemap.xml'), loc=[...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map(x=>x[1]);
assert.equal(loc.length,new Set(loc).size);
assert.equal(loc.length,docs.size-5);
assert.equal((sitemap.match(/<url>/g)||[]).length,loc.length);
assert.equal((sitemap.match(/<\/url>/g)||[]).length,loc.length);
assert.equal(read('robots.txt').trim(),'User-agent: *\nAllow: /\n\nSitemap: https://nohuska.com/sitemap.xml');
let nlinks=0,schema=0,photos=0,wa=0,media=0;
for(const f of list){
 if(!/\.(?:js|html|txt|xml|css)$/i.test(f))continue;
 const s=read(f);
 const flat=s.replace(/(?:%[0-9a-f]{2})+/gi,x=>{try{return decodeURIComponent(x)}catch{return x}});
 assert.doesNotMatch(flat,/\b(?:bajos|baixos|ground floor|al llegar|quan arribis|when you arrive|carolina alfonzo|click lash)\b/i,f);
 if(f.startsWith('assets/')&&!['assets/nohuska-recorrido.js','assets/rediseno/js/site.js','assets/nohuska-conversiones.js'].includes(f))
  assert.equal(s,fs.readFileSync(f,'utf8').replace(/\r/g,''));
}
for(const f of list.filter(f=>f.startsWith('assets/')&&!f.endsWith('.js'))){
 assert.deepEqual(fs.readFileSync(f),fs.readFileSync(path.join(out,f)));media++;
}
for(const [f,h] of docs){
 const stripped=markup(h),links=new Set();net.set(f,links);
 const url=base+'/'+(f==='index.html'?'':f);
 if(!['404.html','aviso-legal.html','cookies.html','privacidad.html','opina.html'].includes(f)){
  assert(loc.includes(url),f);
  assert.equal(attr(h.match(/<link [^>]*rel="canonical"[^>]*>/)?.[0]||'','href'),url,f);
 }
 const dup=ids(h).filter((x,i,a)=>a.indexOf(x)!==i);
 if(dup.length)issues.push([f,'duplicate',dup.join(',')]);
 for(const x of h.matchAll(/<script [^>]*type="application\/ld\+json"[^>]*>([^]*?)<\/script>/g)){JSON.parse(x[1]);schema++}
 for(const x of stripped.matchAll(/(?:\shref|data-href-barcelona|data-href-granollers|data-cambio-defecto)="([^"]+)"/g)){
  const u=new URL(x[1].replace(/&amp;/g,'&'),url);
  if(u.hostname==='wa.me'){
   const msg=u.searchParams.get('text');
   assert.equal(u.pathname,'/34624011715',f);
   if(!msg||msg.includes('�')||(msg.match(/Referencia: /g)||[]).length>1)issues.push([f,'WA',msg?.slice(0,40)]);
   wa++;
  }
  if(u.origin!==base)continue;
  const target=u.pathname.slice(1)||'index.html';
  if(!docs.has(target)&&!list.includes(target))issues.push([f,target,'missing']);
  if(!docs.has(target))continue;
  links.add(target);nlinks++;
  if(u.hash&&!anchors.get(target).has(decodeURIComponent(u.hash.slice(1))))issues.push([f,target,u.hash]);
 }
 const images=stripped.match(/<(?:img|video|source)\b[^>]*>/gi)||[];
 photos+=images.length;
 if(fs.existsSync(f)){
  const before=markup(fs.readFileSync(f,'utf8')).match(/<(?:img|video|source)\b[^>]*>/gi)||[];
  assert.deepEqual(images,before,f);
 }
}
console.log({documents:docs.size,sitemap:loc.length,media,photos,wa,nlinks,schema,issues:issues.length},issues.slice(0,6));
assert.equal(issues.length,0);
const depth=new Map([['index.html',0]]);
for(const [f,d] of depth)for(const link of net.get(f))if(!depth.has(link))depth.set(link,d+1);
const faq=[];
for(const {city,lang,file} of routes){
 const h=docs.get(file),doc=markup(h);
 const alt=doc.match(/<link [^>]+hreflang="[^>]+>/g);
 assert.equal(alt.length,4);
 for(const l of ['es','ca','en','x-default'])assert(alt.some(a=>attr(a,'hreflang')===l&&attr(a,'href')===base+route(city,l==='x-default'?'es':l)));
 assert.equal((doc.match(/<h1\b/g)||[]).length,1);
 assert.doesNotMatch(doc,/noindex|(?:treatwell|booksy)\.\w/i);
 const other=city==='barcelona'?'granollers':'barcelona';
 const switching=attr(doc,'data-cambio-defecto');
 assert.equal(switching,route(other,lang));
 for(const [key,dest] of new URLSearchParams(attr(doc,'data-cambio-anclas').replace(/&amp;/g,'&'))){
  assert(dest.startsWith(switching+'#') && anchors.get(switching.slice(1)).has(dest.split('#')[1]),key+' '+dest);
 }
 for(const code of ['primera-puesta','extensiones-natural','extensiones-volumen','relleno','retirada-extensiones','extensiones-pestanas']){
  const target=whatsapp(city,lang,code);
  assert(doc.includes('href="'+target+'"'),file+' '+code);
  if(city==='granollers'&&lang==='es')faq.push('[WhatsApp · '+code+']('+target+')');
 }
 if(lang==='es'&&city==='granollers'){
  const qs=JSON.parse(h.match(/<script type="application\/ld\+json">([^]*?)<\/script>/)[1])['@graph'].find(d=>d['@type']==='FAQPage').mainEntity;
  assert.equal(qs.length,16);
  for(const q of qs){
   const el=doc.match(/<details>[^]+?<\/details>/g).find(e=>e.includes(q.name));
   assert(el&&clean(el).endsWith(clean(q.acceptedAnswer.text)),q.name);
   faq.push('### '+q.name+'\n\n'+q.acceptedAnswer.text);
  }
 }
 assert(depth.get(file)<=3,file);
 console.log(file,Buffer.byteLength(h),'bytes; profundidad',depth.get(file));
}
for(const [where,prices] of Object.entries({'pestanas-granollers':[55,35,15,45,55,85],'carta-barcelona':[65,40,20,49,59,105]})){
 const doc=markup(read('tratamientos/'+where+'.html'));
 for(const [i,key] of ['primera-puesta','relleno','retirada-extensiones','lifting-sin-tinte','lifting-con-tinte','korean-gaze'].entries()){
  const id=where==='pestanas-granollers'&&key==='korean-gaze'?key:'tarifa-'+key;
  const row=where==='pestanas-granollers'&&key==='retirada-extensiones'
   ? doc.match(/La retirada de extensiones cuesta [\d]+ €/)?.[0]
   : doc.match(new RegExp('<li id="'+id+'">[^]*?</li>'))?.[0];
  assert(row&&clean(row).includes(prices[i]+' €'),where+' '+key);
 }
}
if(process.argv.includes('--anexos'))fs.writeFileSync(path.join(out,'../granollers-es.md'),'# Granollers · Ficha existente y preguntas de la propuesta\n\n'+faq.join('\n\n')+'\n');
console.log('PASS · reservas, selección de sede, catálogo y clúster lingüístico');
