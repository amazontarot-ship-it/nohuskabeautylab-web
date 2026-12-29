'use strict';
const fs = require('node:fs'),path=require('node:path'), assert=require('node:assert/strict');
const readUrl='https://www.google.com/maps/place//data=!4m4!3m3!1s0x12a4c77ebd55dc5b:0x75c96dffffd853b8!9m1!1b1';
const writeUrl='https://g.page/r/CbhT2P__bcl1EBM/review';
const personalUrl='https://share.google/avmiWneWwmrhqdJWC';
// El mismo destino debe funcionar desde la cabecera y la barra móvil, incluso
// sin JavaScript. bindBranch añade la sede solo si el cliente la ha elegido.
function directBooking(html) {
  const legacy='<a class="btn btn--ink" href="contacto.html" data-href-barcelona="/contacto.html?sede=barcelona" data-href-granollers="/contacto.html?sede=granollers">Reservar</a>';
  if(!html.includes(legacy))return html;
  const floating=html.match(/<a class="wa-float" [^>]+>/)?.[0];
  const service=floating?.match(/data-service="([^"]+)"/)?.[1];
  assert(service,'Falta el servicio de WhatsApp de la página');
  let attrs;
  if(service==='partners'){
    const url=floating.match(/href="(https:\/\/wa\.me\/34624011715\?text=[^"]+)"/)[1];
    attrs='href="'+url+'" data-service="partners" data-contact-intent="partnership"';
  }else{
    const academy=service==='academy';
    const city=academy?'granollers':'sin-especificar';
    const intent=academy?'education':'appointment';
    const request=academy?'reservar una formación en Granollers':
      service==='smile'?'pedir cita para Nohuska Smile':'pedir cita';
    const message='Hola, Nohuska. Me gustaría '+request+'. ¿Qué disponibilidad tenéis?'+
      '\n\nReferencia: WEB-'+service.toUpperCase()+'-'+city.toUpperCase()+'-DIRECTO-O-DESCONOCIDO';
    attrs='href="https://wa.me/34624011715?text='+encodeURIComponent(message)+'" data-service="'+service+
      '" data-studio-city="'+city+'" data-contact-intent="'+intent+'" data-web-reference=""';
  }
  return html.replaceAll(legacy,'<a class="btn btn--ink" '+attrs+'>Reservar</a>');
}
function repair(h) {
  return directBooking(h).replace(/<a\b[^>]*>[^<]+<\/a>/g, tag=>{
    if (/>(?:Reseñas de Granollers en Google|Ressenyes de Granollers a Google|Google reviews for Granollers)<\/a>$/.test(tag))
      return tag.replace(writeUrl, readUrl);
    if (tag.endsWith('>59 reseñas de Granollers en Google</a>'))return tag.replace(personalUrl,readUrl);
    return tag;
  });
}
// Las dos páginas comparan varias técnicas. La reserva de cabecera y pie
// no debe presuponer una primera puesta ni perder la sede o la atribución.
function repairLashBooking(file,src) {
  const shared=file==='guias/lifting-o-extensiones-pestanas.html';
  if(!shared&&file!=='tratamientos/pestanas-valles-oriental.html')return src;
  let count=0;
  const corrected=src.replace(/<a [^>]+>Reservar<\/a>/g, tag=>{
    if(!tag.includes('data-service="pestanas"')||!tag.includes('data-contact-intent="appointment"'))return tag;
    return tag.replace(/((?:data-href-(?:granollers|barcelona)|href)="https:\/\/wa\.me\/34624011715\?text=)([^"]+)"/g,(_,prefix,text)=>{
      const city=prefix.startsWith('data-href-barcelona')?'Barcelona':
        prefix.startsWith('data-href-granollers')||!shared?'Granollers':'';
      const reference='WEB-PESTANAS-'+(city.toUpperCase()||'SIN-ESPECIFICAR')+'-';
      const draft=decodeURIComponent(text);
      const marker=draft.indexOf('\n\nReferencia: '+reference);
      assert.ok(marker>0,file+' · falta referencia '+reference);
      const neutral='Hola, Nohuska. Me gustaría pedir cita para mis pestañas'+(city?' en '+city:'')+'. ¿Qué disponibilidad tenéis?';
      const previous=draft.slice(0,marker);
      assert.ok(previous===neutral||/(?:extensiones|Primera puesta) pelo a pelo o volumen/.test(previous),file+' · revisar mensaje de cita');
      count++;
      return prefix+encodeURIComponent(neutral+draft.slice(marker))+'"';
    });
  });
  assert.equal(count,shared?6:2,file+' · enlaces generales y variantes por sede');
  return corrected;
}
function build(root) {
  let total=0;
  for(const name of fs.readdirSync(root,{recursive:true}).filter(x=>x.endsWith('.html')&&!x.startsWith('.github')&&!x.startsWith('scripts'))) {
    const file=path.join(root,name),src=fs.readFileSync(file,'utf8'),out=repairLashBooking(name.replaceAll('\\','/'),repair(src));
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
module.exports={repair,repairLashBooking,build};
if(require.main===module)build(process.cwd());
