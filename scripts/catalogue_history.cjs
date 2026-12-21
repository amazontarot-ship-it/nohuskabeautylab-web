'use strict';
// Reproducir las etapas publicadas desde el catálogo que ya diferenciaba las
// dos técnicas. Las instantáneas de pasos intermedios contienen el error 277/277.
const {execFileSync}=require('node:child_process');
const root=require('node:path').resolve(__dirname,'..');
const stages=['refuerzo_local','lifting_local','extensiones_local','cejas_local','signature_freckles','capilar_local','men360'];
function before(file,stage){
  const limit=stages.indexOf(stage);
  if(limit<0)throw Error('Etapa desconocida: '+stage);
  const directory=file==='llms.txt';
  const base=directory?'5387f12d04df25d03b00e15dbef655c93330a053':'3ada89821e7c2f34b7069e4b70406d224b50a2e5';
  let text=execFileSync('git',['show',base+':'+file],{cwd:root,encoding:'utf8'}).replace(/\r/g,'');
  for(const name of stages.slice(0,limit)){
    const step=require('./'+name+'.cjs');
    if(directory){
      if(name==='cejas_local')text=step.llms(text,f=>before(f,'signature_freckles'));
      else if(step.llms)text=step.llms(text);
    }else if(file==='sitemap.xml')text=step.sitemap(text);
    else text=step.format(file,text);
  }
  return text;
}
module.exports={before};
