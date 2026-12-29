'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');

// Each translated catalogue includes all brow services, not just permanent make-up.
function edit(file,html){
  const lang=file.split('/')[0], city=file.match(/-(barcelona|granollers)\.html$/)[1];
  const label=lang==='ca'?'Celles':'Brows';
  const target='/'+(lang==='ca'?'ca/tractaments-preus-':'en/treatments-prices-')+city+'.html#cejas';
  const old='/tratamientos/'+(city==='barcelona'?'micropigmentacion-cejas-barcelona.html':'cejas-granollers.html');
  const crumb=city==='barcelona'?'/tratamientos/carta-barcelona.html#cejas':old;
  for(const name of ['<strong>'+label+'</strong>',label+'</a>']){
    html=html.replaceAll('href="'+old+'">'+name,'href="'+target+'">'+name);
  }
  const prefix='"name":"'+label+'","position":2,"item":"https://nohuska.com';
  html=html.replace('href="'+crumb+'">'+label+'</a>','href="'+target+'">'+label+'</a>')
           .replace(prefix+crumb+'"',prefix+target+'"');
  assert(html.includes('id="mega">\n<a href="'+target+'"><strong>'+label+'</strong>'),file);
  assert(html.split('<footer').pop().includes('href="'+target+'">'+label+'</a>'),file);
  return html;
}

function build(root){
  const read=f=>fs.readFileSync(path.join(root,f),'utf8').replace(/\r/g,'');
  const changes=new Map();
  for(const lang of ['ca','en']){
    for(const name of fs.readdirSync(path.join(root,lang)).filter(n=>n.endsWith('.html'))){
      const file=lang+'/'+name;
      const next=edit(file,read(file));
      assert(edit(file,next)===next,file);
      changes.set(file,next);
    }
  }
  assert.equal(changes.size,26);
  // Fixed release dates, never the regeneration date.
  const dates=new Map([...changes.keys()].map(f=>[f,'2026-12-29']));
  // Recover the dates of the actual booking and location link changes, not today's date.
  for(const name of ['contacto','formacion','smile','the-soul-of-nohuska','valentina','nohuska-partners'])
    dates.set(name+'.html','2026-12-29');
  for(const name of ['navidad-2026','guias/micropigmentacion-labios-curacion-cuidados',
    ...['nohuska-korean-gaze','henna-lips','powder-brows','ritual-nohuska-masaje'].map(x=>'tratamientos/'+x+'-granollers')])
    dates.set(name+'.html','2026-12-27');
  const xml=read('sitemap.xml').replace(/(<loc>https:\/\/nohuska\.com\/([^<]+)<\/loc>)(?:<lastmod>[\d-]+<\/lastmod>)?/g,
    (m,p,f)=>dates.has(f)?p+'<lastmod>'+dates.get(f)+'</lastmod>':m);
  changes.set('sitemap.xml',xml);
  for(const [f,h] of changes)if(read(f)!==h)fs.writeFileSync(path.join(root,f),h);
}
if(require.main===module)build(process.cwd());
module.exports={build,edit};
