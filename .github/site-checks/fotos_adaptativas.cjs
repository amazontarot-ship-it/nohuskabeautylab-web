'use strict';
// Mismos encuadres, prioridades y originales. Las variantes son sólo para <img>;
// no sustituir la foto a tamaño completo en metadatos ni en previsualizaciones.
const path=require('node:path');
const dir='assets/rediseno/img/';
const hero=height=>'(max-width: 444px) calc(100vw - 40px), (max-width: 820px) 91vw, min(43vw, 640px, '+height+'vh)';
const photos=[
 ['nohuska-partners.html','valentina-academy-diciembre',1086,1448,[360,480,640,768],hero(58.5)],
 ['the-soul-of-nohuska.html','valentina-y-nohuska-diciembre',1380,1140,[368,483,644,782,966],hero(94.43)],
 ['valentina.html','valentina-nohuska-pasion',941,1672,[360,460,640,768],'min(460px, 91vw, 100vw - 40px)'],
 ['valentina.html','valentina-mascarilla-diciembre',1084,1451,[360,480,640,768],'(max-width: 1100px) min(380px, 91vw, 100vw - 40px), 460px']
].map(([page,name,width,height,widths,sizes])=>{
  const original=dir+name+'.webp', source=w=>w===width?original:dir+name+'-'+w+'.webp';
  return {page,name,width,height,widths,sizes,original,source};
});
function format(file,html){
  for(const p of photos){
    if(file!==p.page)continue;
    const fallback=p.source(p.widths[1]);
    const srcset=[...p.widths,p.width].map(w=>p.source(w)+' '+w+'w').join(', ');
    html=html.replace(/<img\b[^>]*>/g,tag=>{
      const src=tag.match(/ src="([^"]+)"/)?.[1];
      if(src!==p.original&&!tag.includes(p.original+' '+p.width+'w'))return tag;
      // Estudio usa aspect-ratio:auto en .studio-photo. Reservar la caja del
      // original evita saltos al cargar y redondeos distintos según la variante.
      const ratio=file==='valentina.html'?' style="aspect-ratio:'+p.width+'/'+p.height+'"':'';
      const rest=tag.replace(/ (src|width|height|sizes|srcset)="[^"]*"/g,'')
        .replace(/ style="aspect-ratio:\d+\/\d+"/,'');
      return rest.replace('<img','<img src="'+fallback+'" width="'+p.width+'" height="'+p.height+
        '" srcset="'+srcset+'" sizes="'+p.sizes+'"'+ratio);
    });
  }
  return html;
}

// Reproducir con sharp 0.35.6 sólo al cambiar un original. La generación
// del HTML y las pruebas de CI no requieren dependencias adicionales.
async function build(){
  const sharp=require('sharp');
  const assert=require('node:assert/strict');
  const local=file=>path.resolve(__dirname,'..',file);
  for(const p of photos){
    const src=sharp(local(p.original));
    const {width,height,space,hasAlpha}=await src.metadata();
    assert.deepEqual([width,height,space,hasAlpha],[p.width,p.height,'srgb',false]);
    for(const w of p.widths){
      const file=local(p.source(w));
      const resized=src.clone().resize({width:w,kernel:sharp.kernel.lanczos3,withoutEnlargement:true});
      const rgb=await resized.clone().raw().toBuffer();
      const info=await resized.webp({lossless:true,effort:6}).toFile(file);
      assert.equal(info.width,w);
      assert((await sharp(file).raw().toBuffer()).equals(rgb),file);
      console.log(p.source(w),info.size,'bytes, RGB exacto al tamaño servido');
    }
  }
}
module.exports={format,photos};
if(require.main===module)build().catch(err=>{console.error(err);process.exitCode=1;});
