'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {execFileSync}=require('node:child_process');
const root=path.resolve(__dirname,'..');
const phase=require('./recuperacion.cjs');
const bcn=require('./barcelona.cjs');
const brow=require('./test_laminado.cjs');
const files=[...phase.pages,'llms.txt','sitemap.xml'];
const clean=s=>s.replace(/\r/g,'');
for(const f of files){
 const current=clean(fs.readFileSync(path.join(root,f),'utf8'));
 const prior=clean(execFileSync('git',['show','6c8e2e694f575469d475eaf165046ecc03d00661:'+f],{cwd:root,encoding:'utf8'}));
 const transform=f==='llms.txt'?t=>bcn.llms(phase.llms(t)):
   f==='sitemap.xml'?t=>bcn.sitemap(phase.sitemap(t)):h=>bcn.format(f,phase.format(f,h));
 assert(transform(prior)===current,'Cambios sin reproducir en '+f);
 assert(transform(current)===current,'No idempotente: '+f);
 assert(!/click[-+ ]?lash|\bhilo\b/i.test(current),f+': servicio inactivo');
 if(!f.endsWith('.html'))continue;
 const fixed=/<(?:img|video|source|link|style|h1|nav|header|footer)\b[^>]*>|<(title|header|footer|nav|style|h1)>[^]*?<\/\1>/g;
 assert.deepEqual(current.replace(/<link rel="alternate" hreflang="(?:en|ca|es|x-default)" [^>]+>/g,'').match(fixed),require('./multisede.cjs').format(f,prior).match(fixed),f);
 const codes=f.endsWith('/lifting-pestanas-granollers.html')?['lifting-sin-tinte','lifting-con-tinte']:
  f.endsWith('/nohuska-natural-brow-granollers.html')?['laminado-sin-tinte','natural-brow-con-tinte']:null;
 if(!codes)continue;
 assert(current.includes('hidden data-choice-enhanced=""'));
 const fallback=current.match(/<div class="consultation-choice" data-choice-fallback="">([^]*?)<\/div>/)[1];
 const anchors=[...fallback.matchAll(/<a ([^>]+)>([^<]+)<\/a>/g)];
 assert.equal(anchors.length,2);
 for(const [i,[,tag,label]] of anchors.entries()){
   const value=[45,55][i],code=codes[i];
   const u=new URL(tag.match(/href="([^"]+)"/)[1]);
   assert.equal(u.origin+u.pathname,'https://wa.me/34624011715');
   const m=u.searchParams.get('text');
   assert(label.endsWith(value+' €'));
   if(f===brow.granollers)assert.equal(m,brow.message('granollers',code));
   else assert(m.includes('('+value+' €) en Granollers.'));
   assert(m.includes('WEB-'+code.toUpperCase()+'-GRANOLLERS-'));
   assert(tag.includes('data-service="'+code+'"')&&tag.includes('data-fixed-consultation'));
 }
}
console.log('PASS: 10 páginas, directorio y sitemap reproducibles; reservas independientes 45/55 € en ambos selectores.');
