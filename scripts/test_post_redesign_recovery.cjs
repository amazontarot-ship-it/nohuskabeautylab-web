const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),{execFileSync}=require('node:child_process');
const root=path.resolve(__dirname,'..'),read=p=>fs.readFileSync(path.join(root,p),'utf8');
const pages=['index.html','resultados.html','valentina.html','the-soul-of-nohuska.html','formacion.html','contacto.html','smile.html'];
for(const file of pages){
 const now=read(file),before=execFileSync('git',['show','80477a0:'+file],{cwd:root,encoding:'utf8'});
 assert.equal((now.match(/src="assets\/nohuska-conversiones.js/g)||[]).length,1,file+' tracking');
 assert.equal((now.match(/id="nohuska-cookie-banner"/g)||[]).length,1,file+' consent');
 assert(now.includes('data-inline-consent="true"'));
 assert(!now.includes('Esta página no activa analítica'));
 for(const re of [/<title>[\s\S]*?<\/title>/g,/<h1\b[\s\S]*?<\/h1>/g,/<meta name="description"[^>]*>/g,/<link rel="canonical"[^>]*>/g,/<script type="application\/ld\+json"[^>]*>[\s\S]*?<\/script>/g,/\d+(?:[.,]\d+)?\s*(?:€|&euro;)/g])assert.deepEqual(now.match(re),before.match(re),file+' unchanged SEO/prices');
}
assert(!read('assets/rediseno/js/site.js').includes('localStorage.getItem(KEY)'));
const home=read('index.html');
for(const slug of ['lifting-pestanas-granollers','extensiones-pestanas-granollers','nohuska-natural-brow-granollers','freckles-barcelona'])assert(home.includes('href="tratamientos/'+slug+'.html"'));
for(const name of ['valentina-academy-diciembre','valentina-mascarilla-diciembre','valentina-nohuska-pasion','valentina-y-nohuska-diciembre']){
 const png=path.join(root,'assets/rediseno/img',name+'.png'),webp=path.join(root,'assets/rediseno/img',name+'.webp');
 assert(fs.statSync(webp).size<fs.statSync(png).size);
 assert(fs.readFileSync(png).equals(execFileSync('git',['show','80477a0:assets/rediseno/img/'+name+'.png'],{cwd:root,maxBuffer:5000000})),'Original image unchanged');
}
assert.equal(execFileSync('git',['diff','80477a0','--','assets/rediseno/css/site.css'],{cwd:root,encoding:'utf8'}),'','Approved design stylesheet unchanged');
console.log('PASS: seven editorial pages share consent/tracking; SEO, prices, JSON-LD, original photos and CSS unchanged; four direct service links and smaller images.');
