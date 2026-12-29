'use strict';
// Control independiente del render: solo se pueden cambiar los importes de
// Barcelona y sus cálculos. La base fija también protege las páginas mixtas.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const exec=require('node:child_process').execFileSync;
const root=path.resolve(__dirname,'..');
const base='b4f1826ef0cb5f795707c0fca0b83e6c4c9a44cd';
const approved=require('./test_tarifas_bcn.cjs');
const reference=require('./check_phase11_reference.cjs');
const {revised}=require('./build_phase11.cjs');
const {tarifa}=require('./tarifas.cjs');
const git=(args,opts={})=>exec('git',args,{cwd:root,maxBuffer:40*1024*1024,...opts});
const files=git(['ls-tree','-r','--name-only',base],{encoding:'utf8'}).split('\n')
  .filter(f=>f.endsWith('.html')||['llms.txt','sitemap.xml','robots.txt'].includes(f));
const input=files.map(f=>base+':'+f+'\n').join('');
const blobs=git(['cat-file','--batch'],{input});
let offset=0;
function prior(){
  const end=blobs.indexOf(10,offset);
  const bytes=Number(blobs.toString('utf8',offset,end).split(' ')[2]);
  offset=end+2+bytes;
  return blobs.toString('utf8',end+1,offset-1).replace(/\r/g,'');
}
const snapshot=process.argv[2]||root;
const read=f=>fs.readFileSync(path.join(snapshot,f),'utf8').replace(/\r/g,'');
const amounts=s=>[...s.matchAll(/\d+(?:[.,]\d{3})?\s*€|€\d+(?:[.,]\d{3})?/g)].map(t=>Number(t[0].replace(/\D/g,'')));
const aliases={'limpieza-facial':'kbeauty',freckles:'signature-freckles','beauty-spot':'lunar',
  'pelo-a-pelo':'primera-puesta',volumen:'primera-puesta','candy-lips':'lip-blush','powder-lips':'lip-blush'};
const urls=h=>h.match(/https:\/\/wa\.me\/\d+\?text=[^\s"'<>]+/g)||[];
const counts={html:0,modified:0,rows:0,links:0,targets:0,updated:0,pricedBCN:0};
const changes=new Set(),messages=new Set();
function contacts(f,before,after){
  const was=urls(before),now=urls(after);
  assert.equal(now.length,was.length,f);
  counts.links+=(after.match(/<a\b[^>]* href="https:\/\/wa\.me\//g)||[]).length;
  for(const [i,url] of now.entries()){
    counts.targets++;
    const parsed=new URL(url),text=parsed.searchParams.get('text');
    assert.equal(parsed.pathname,'/34624011715',f);
    assert(text&&!text.includes('\uFFFD'),f);
    if(was[i]!==url){
      assert(/barcelona/i.test(text)&&!/WEB-[A-Z-]+-GRANOLLERS-/.test(text),f+': cambio ajeno a Barcelona');
      counts.updated++;
      messages.add(text);
    }
    const prices=amounts(text);
    if(!prices.length||!/barcelona/i.test(text))continue;
    counts.pricedBCN++;
    const code=text.match(/WEB-([A-Z0-9-]+?)-BARCELONA-/)?.[1].toLowerCase();
    if(!code){
      assert(text.includes('Signature Freckles')&&text.includes('Granollers'),f);
      assert.deepEqual(prices,[190,219],f);
      continue;
    }
    const key=aliases[code]||(/^pecas-/.test(code)?'signature-freckles':/^extensiones-/.test(code)?'primera-puesta':code);
    assert(approved[key],f+': '+key);
    assert.deepEqual(prices,amounts(approved[key]),f+': '+key);
  }
}
function catalogue(f,h){
  const graph=JSON.parse(h.match(/<script [^>]+ld\+json[^>]*>([^]*?)<\/script>/)[1])['@graph'];
  const offers=graph.find(n=>n['@type']==='OfferCatalog').itemListElement;
  assert.equal(offers.length,88);
  assert.equal(new Set(offers.map(t=>(t.itemOffered||t).url)).size,88);
  for(const t of offers){
    const s=t.itemOffered||t,key=s.url.slice('#tarifa-'.length),price=approved[key];
    assert(price&&tarifa('barcelona',key).price===price,key);
    const row=h.split('<li id="tarifa-'+key+'">')[1].split('</li>')[0];
    const label=row.match(/class="amount"><a [^>]+>([^<]+)<\/a>/)[1];
    assert.deepEqual(amounts(label),amounts(price),key);
    assert.equal(urls(row)[0],s.potentialAction.target,key);
    if(price==='Tras valoración')assert.equal(t['@type'],'Service');
    else{
      const money=t.priceSpecification||t;
      assert.equal(money.priceCurrency,'EUR',key);
      assert.equal(Number(price.startsWith('Desde')?money.minPrice:money.price),amounts(price)[0]||0,key);
    }
    counts.rows++;
  }
}
const transitions=new Set('65:69 299:319 329:339 15:20 95:105 199:219 75:85 90:100 169:179 349:359 124:128 29:23 379:399 409:419 185:195 410:420 104:114 5:15 124:134 9:19 173:183 14:24 229:239 20:30'.split(' '));
function economicOnly(f,a,b){
  const decode=s=>decodeURIComponent(s.replace(/%(?![\da-f]{2})/ig,'%25').replace(/\+/g,' '));
  const price=/\d+(?=\s*€)|(?<=€)\d+|(?<="(?:price|minPrice)":"?)\d+/g;
  const x=decode(a),y=decode(b).replace(/(?<=<b>319)\u2002(?=€<\/b>)|(?<=399|100|105|128|419)[\u202f\u200a\u2007](?=€)/g,' ');
  assert(x.replace(price,'#')===y.replace(price,'#'),f+': cambio no monetario');
  const current=y.match(price)||[];
  for(const [i,n] of (x.match(price)||[]).entries())
    assert(n===current[i]||transitions.has(n+':'+current[i]),f+': importe no previsto '+n+' → '+current[i]);
}
for(const f of files){
  const old=prior(),h=read(f);
  if(f==='sitemap.xml'){
    assert(old.replace(/(<loc>https:\/\/nohuska\.com\/([^<]*)<\/loc><lastmod>)[\d-]+/g,
      (tag,prefix,url)=>revised.has(url||'index.html')?prefix+'2026-12-29':tag)===h,f);
    continue;
  }
  if(f.endsWith('.html'))counts.html++;
  contacts(f,old,h);
  if(old===h)continue;
  if(f!=='llms.txt')changes.add(f);
  if(/\/(carta|treatments-prices|tractaments-preus)-barcelona\.html$/.test(f)){
    assert(reference(f,old)===h,f+': carta no autorizada');
    catalogue(f,h);
  }else economicOnly(f,old,h);
  if(f.endsWith('-granollers.html')){
    const trim=s=>s.replace(/data-[a-z-]+-barcelona="[^"]*"/g,'')
      .replace(/https:\/\/wa\.me\/34624011715\?text=[^"]*?WEB-[A-Z-]+-BARCELONA-[^"]*/g,'');
    assert(trim(h)===trim(old),f+': se alteró Granollers');
  }
}
assert.deepEqual(changes,revised);
assert.equal(counts.rows,264);
assert.equal(counts.html,92);
counts.modified=changes.size;
console.log('PASS F11',JSON.stringify({...counts,distinctUpdated:messages.size}));
