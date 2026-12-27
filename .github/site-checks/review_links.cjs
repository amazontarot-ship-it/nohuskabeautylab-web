'use strict';
const fs = require('node:fs'),path=require('node:path'), assert=require('node:assert/strict');
const readUrl='https://www.google.com/maps/place//data=!4m4!3m3!1s0x12a4c77ebd55dc5b:0x75c96dffffd853b8!9m1!1b1';
const writeUrl='https://g.page/r/CbhT2P__bcl1EBM/review';
const personalUrl='https://share.google/avmiWneWwmrhqdJWC';
function repair(h) {
  return h.replace(/<a\b[^>]*>[^<]+<\/a>/g, tag=>{
    if (/>(?:Reseñas de Granollers en Google|Ressenyes de Granollers a Google|Google reviews for Granollers)<\/a>$/.test(tag))
      return tag.replace(writeUrl, readUrl);
    if (tag.endsWith('>59 reseñas de Granollers en Google</a>'))return tag.replace(personalUrl,readUrl);
    return tag;
  });
}
function build(root) {
  let total=0;
  for(const name of fs.readdirSync(root,{recursive:true}).filter(x=>x.endsWith('.html')&&!x.startsWith('.github')&&!x.startsWith('scripts'))) {
    const file=path.join(root,name),src=fs.readFileSync(file,'utf8'),out=repair(src);
    const count=out.split(readUrl).length-1;
    total+=count;
    if(out!==src)fs.writeFileSync(file,out);
  }
  assert.equal(total,88);
  const file=path.join(root,'tratamientos','centro-estetica-granollers.html');
  const src=fs.readFileSync(file,'utf8');
  const general=encodeURIComponent('Hola, Nohuska. Me gustaría pedir cita en Granollers. ¿Qué disponibilidad tenéis?');
  const corrected=src.replace(/<a [^>]+>Reservar<\/a>/g, tag=>{
    if(!tag.includes('data-service="general"')||!tag.includes('WEB-GENERAL-GRANOLLERS-'))return tag;
    return tag.replace(/(https:\/\/wa\.me\/34624011715\?text=)[^"]*?K-Beauty[^"]*?(?=%0ASede)/, '$1'+general);
  });
  assert.equal(corrected.split(general).length-1,2);
  if(corrected!==src)fs.writeFileSync(file,corrected);
}
module.exports={repair,build};
if(require.main===module)build(process.cwd());
