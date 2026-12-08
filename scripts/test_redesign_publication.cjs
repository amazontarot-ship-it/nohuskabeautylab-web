const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),vm=require('node:vm');
const root=path.resolve(__dirname,'..'),read=p=>fs.readFileSync(path.join(root,p),'utf8');
const files=['','tratamientos','guias','pecas'].flatMap(dir=>fs.readdirSync(path.join(root,dir)).filter(p=>p.endsWith('.html')).map(p=>path.posix.join(dir,p)));
const sitemap=[...read('sitemap.xml').matchAll(/<loc>(.*?)<\/loc>/g)].map(m=>m[1]);
assert(sitemap.length>=47);
for(const url of sitemap){const file=new URL(url).pathname.slice(1)||'index.html',html=read(file);const robots=html.match(/<meta\b(?=[^>]*name="robots")[^>]*>/)?.[0]||'';assert(!/content="[^"]*noindex/.test(robots),file);const canonical=html.match(/<link\b(?=[^>]*rel="canonical")[^>]*>/)?.[0]||'';assert(canonical.includes('href="'+url+'"'),file);}
for(const file of files){
 const html=read(file),ids=[...html.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]);assert.equal(new Set(ids).size,ids.length,file+' duplicate ID');
 assert(!/127\.0\.0\.1|localhost/.test(html),file);
 for(const m of html.matchAll(/(?:href|src|poster)="([^"<>]+)"/g)){
  if(/^(?:https?:|mailto:|tel:|data:)/.test(m[1]))continue;
  const url=new URL(m[1],'https://nohuska.com/'+file),target=url.pathname.slice(1)||'index.html';
  assert(fs.existsSync(path.join(root,target)),file+' -> '+target);
  if(url.hash&&target.endsWith('.html'))assert(read(target).includes('id="'+url.hash.slice(1)+'"'),file+' -> '+m[1]);
 }
 for(const block of html.matchAll(/type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g))JSON.parse(block[1]);
}
for(const [hash,target] of [['nohuska','valentina.html#quien-soy'],['formacion','formacion.html'],['higiene-seguridad','valentina.html#higiene']]){
 let destination;vm.runInNewContext(read('assets/rediseno/js/legacy-links.js'),{location:{hash:'#'+hash,replace:t=>destination=t},addEventListener:()=>{}});assert.equal(destination,target);
 const [file,id]=target.split('#');if(id)assert(read(file).includes('id="'+id+'"'));
}
const home=read('index.html');
for(const id of ['cejas','pestanas','labios','rostro','skincare','capilar'])assert(new RegExp('<a class="tile[^>]*id="'+id+'"').test(home),id+' must target visible content, not the hidden menu');
assert(read('robots.txt').includes('Allow: /'));
console.log(`PASS: ${files.length} pages, ${sitemap.length} canonical sitemap routes, local resources, fragments, JSON-LD and legacy destinations.`);
