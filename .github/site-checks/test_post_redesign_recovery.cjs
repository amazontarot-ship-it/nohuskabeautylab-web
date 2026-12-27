const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),{execFileSync}=require('node:child_process');
const root=path.resolve(__dirname,'..'),read=p=>fs.readFileSync(path.join(root,p),'utf8');
const pages=['index.html','resultados.html','valentina.html','the-soul-of-nohuska.html','formacion.html','contacto.html','smile.html'];
for(const file of pages){
 const original=execFileSync('git',['show','80477a0:'+file],{cwd:root,encoding:'utf8'});
 const now=read(file),before=require('./search_profile.cjs').format(file,original.replace(/(src="assets\/rediseno\/img\/(?:valentina-academy-diciembre|valentina-mascarilla-diciembre|valentina-nohuska-pasion|valentina-y-nohuska-diciembre))\.png"/g,'$1.webp"'));
 assert.equal((now.match(/src="assets\/nohuska-conversiones.js/g)||[]).length,1,file+' tracking');
 assert.equal((now.match(/id="nohuska-cookie-banner"/g)||[]).length,1,file+' consent');
 assert(now.includes('data-inline-consent="true"'));
 assert(!now.includes('Esta página no activa analítica'));
 const protectedFields=[/<h1\b[\s\S]*?<\/h1>/g,/<link rel="canonical"[^>]*>/g,/\d+(?:[.,]\d+)?\s*(?:€|&euro;)/g];
 // Smile metadata and its new Service are checked explicitly by test_geo_premium.
 if(file!=='smile.html')protectedFields.push(/<title>[\s\S]*?<\/title>/g,/<meta name="description"[^>]*>/g,/<script type="application\/ld\+json"[^>]*>[\s\S]*?<\/script>/g);
 const comparable=h=>file==='smile.html'?h.replace(/<script type="application\/ld\+json">(.*?)<\/script>/g,(m,json)=>JSON.parse(json)['@type']==='Service'?'':m):h;
 for(const re of protectedFields)assert.deepEqual(comparable(now).match(re),comparable(before).match(re),file+' unchanged SEO/prices');
}
assert(!read('assets/rediseno/js/site.js').includes('localStorage.getItem(KEY)'));
const home=read('index.html');
for(const slug of ['lifting-pestanas-granollers','extensiones-pestanas-granollers','nohuska-natural-brow-granollers','freckles-barcelona'])assert(home.includes('href="tratamientos/'+slug+'.html"'));
for(const name of ['valentina-academy-diciembre','valentina-mascarilla-diciembre','valentina-nohuska-pasion','valentina-y-nohuska-diciembre']){
 const png=path.join(root,'assets/rediseno/img',name+'.png'),webp=path.join(root,'assets/rediseno/img',name+'.webp');
 assert(fs.statSync(webp).size<fs.statSync(png).size);
 assert(fs.readFileSync(png).equals(execFileSync('git',['show','80477a0:assets/rediseno/img/'+name+'.png'],{cwd:root,maxBuffer:5000000})),'Original image unchanged');
}
const css='assets/rediseno/css/site.css';
const approved=execFileSync('git',['show','80477a0:'+css],{cwd:root,encoding:'utf8'}).replace(/\r/g,'');
const desktopMenu='a#dark-lips[data-fixed-consultation],a#korean-gaze[data-fixed-consultation]{scroll-margin-top:var(--header-h,76px)}\n@media (min-width:1281px){\n  .nav>a,.nav-item>button{white-space:nowrap;padding-inline:clamp(4px,calc(5vw - 60px),14px)}\n}\n';
assert.equal(read(css).replace(/\r/g,''),approved.replace('@media (max-width:1280px){',desktopMenu+'@media (max-width:1280px){'),'Only authorized Partners desktop navigation fit');
console.log('PASS: seven editorial pages preserve consent, prices, original photos and CSS; SEO unchanged except the explicitly tested Smile metadata/Service.');
