'use strict';
// Contrato independiente: precios y mensajes autorizados, no inferidos del generador.
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..');
const read=file=>fs.readFileSync(path.join(root,file),'utf8').replace(/\r/g,'');
const base='https://nohuska.com/';
const file='tratamientos/laminado-cejas-barcelona.html';
const granollers='tratamientos/nohuska-natural-brow-granollers.html';
const codes=['laminado-sin-tinte','natural-brow-con-tinte'];
const prices={granollers:[45,55],barcelona:[55,65]};
const bodies={
  granollers:[
    'Hola, Nohuska Beauty Lab Granollers. Me gustaría reservar un laminado de cejas sin tinte, con visagismo, diseño y depilación por 45 €. ¿Qué disponibilidad tenéis?',
    'Hola, Nohuska Beauty Lab Granollers. Me gustaría reservar Natural Brow™ con visagismo, diseño, depilación, laminado y tinte híbrido por 55 €. ¿Qué disponibilidad tenéis?'
  ],
  barcelona:[
    'Hola, Nohuska Beauty Lab Barcelona. Me gustaría reservar un laminado de cejas sin tinte, con visagismo, diseño y depilación por 55 € en Barcelona. ¿Qué disponibilidad tiene Valentina?',
    'Hola, Nohuska Beauty Lab Barcelona. Me gustaría reservar Natural Brow™ con visagismo, diseño, depilación, laminado y tinte híbrido por 65 € en vuestro estudio de Barcelona, en Carrer de Provença, 238, bajos. ¿Qué disponibilidad tiene Valentina?'
  ]
};
function message(city,code){
  assert(codes.includes(code),code);
  return bodies[city][codes.indexOf(code)]+'\n\nReferencia: WEB-'+code.toUpperCase()+'-'+city.toUpperCase()+'-DIRECTO-O-DESCONOCIDO';
}
function approved(city,code,previous){
  if(codes.includes(code))return message(city,code);
  return previous;
}
module.exports={file,granollers,codes,prices,bodies,message,approved};

const plain=html=>html.replace(/<script\b[^>]*>[^]*?<\/script>/g,'').replace(/<[^>]+>/g,' ')
  .replaceAll('&amp;','&').replaceAll('&nbsp;',' ').replace(/\s+/g,' ').trim();
const attr=(tag,name)=>tag.match(new RegExp('\\s'+name+'="([^"]*)"'))?.[1]?.replaceAll('&amp;','&');
const links=html=>[...html.matchAll(/<a\b[^>]+>/g)].map(([tag])=>tag);
const graphs=html=>[...html.matchAll(/<script\b[^>]*type="application\/ld\+json"[^>]*>([^]*?)<\/script>/g)]
  .flatMap(([,raw])=>{const doc=JSON.parse(raw);return doc['@graph']||[doc]});
function walk(node,fn){
  if(node&&typeof node==='object'){
    if(!Array.isArray(node))fn(node);
    for(const child of Object.values(node))walk(child,fn);
  }
}
function whatsapp(href){
  const u=new URL(href);
  assert.equal(u.origin+u.pathname,'https://wa.me/34624011715');
  assert.deepEqual([...u.searchParams.keys()],['text']);
  return u.searchParams.get('text');
}
function checkDetail(city,route){
  const local=city==='barcelona',town=local?'Barcelona':'Granollers';
  const branch=base+(local?'#barcelona':'#business'),url=base+route;
  const html=read(route),nodes=graphs(html);
  const main=plain(html.match(/<main\b[^>]*>[^]*?<\/main>/)[0]);
  const title=html.match(/<title>([^<]+)<\/title>/)[1];
  assert(title.toLowerCase().includes('laminado de cejas en '+city),route);
  const canonical=html.match(/<link\b[^>]*rel="canonical"[^>]*>/g);
  assert.equal(canonical.length,1);
  assert.equal(attr(canonical[0],'href'),url);
  assert.equal(html.match(/<h1\b/g).length,1);
  assert.doesNotMatch(html,/<meta\b[^>]*(noindex|nofollow)|href="[^"]*(?:booksy|treatwell)/i);
  assert.equal(read('sitemap.xml').split('<loc>'+url+'</loc>').length,2);
  assert(read('llms.txt').includes(url));
  assert(plain(html).includes(local?'Carrer de Provença, 238, bajos':'Avinguda Sant Esteve, 40'));
  for(const term of [/visagismo/i,/diseño/i,/depilación/i,/tinte híbrido/i,/sin tinte/i,/Natural Brow/i,
      /valoración (?:personalizada )?gratuita/i,/\b(?:1 h|una hora|60 min)/i])assert.match(main,term,route);
  assert.match(main,/Nohuska Beauty Lab/);
  for(const value of prices[city])assert(main.includes(value+' €'),route+' · '+value);
  const other=local?'granollers':'barcelona';
  for(const amount of prices[other].filter(n=>!prices[city].includes(n))){
    assert(!main.includes(amount+' €'),route+': importe ajeno '+amount);
    for(const node of nodes.filter(n=>n['@type']==='FAQPage'))assert(!JSON.stringify(node).includes(amount+' €'),route);
  }
  assert.equal(prices[city][1]-prices[city][0],10);
  const page=nodes.find(n=>n['@type']==='WebPage');
  assert.equal(page.url,url);
  assert(nodes.some(n=>n['@type']==='FAQPage'&&n.mainEntity.length));
  assert(nodes.some(n=>n['@type']==='BreadcrumbList'));
  if(local){
    assert.equal(html,require('./laminado.cjs').render());
    assert.match(title,/55 €/);
    const meta=attr(html.match(/<meta\b[^>]*name="description"[^>]*>/)[0],'content');
    assert.match(meta,/Barcelona/i);
    assert.match(meta,/55 €.*65 €/);
    assert.doesNotMatch(meta,/\b(?:45|49|59) €/);
    assert.match(main,/Eixample/);
    assert.match(main,/Provença/);
    assert.match(plain(html),/08008 Barcelona/);
    assert.match(html,/indexed\.css/);
    assert.doesNotMatch(html,/"(?:aggregateRating|review)":/);
    for(const ref of ['barcelona.html','tratamientos/guia-tratamientos-nohuska.html']){
      const source=read(ref).match(/<main\b[^>]*>[^]*?<\/main>/)[0];
      assert(links(source).some(tag=>new URL(attr(tag,'href')||'',base+ref).pathname==='/'+route),ref+': enlace contextual');
    }
  }
  const tags=links(html).filter(tag=>attr(tag,'href')?.startsWith('https://wa.me/'));
  const offerList=[];
  walk(nodes,n=>{if(n['@type']==='Offer')offerList.push(n)});
  for(const [i,code] of codes.entries()){
    const expected=message(city,code),amount=prices[city][i].toFixed(2),target=url+'#'+code;
    const appointments=tags.filter(tag=>attr(tag,'data-service')===code);
    assert(appointments.length,route+' · '+code+': falta enlace directo sin JavaScript');
    for(const tag of appointments){
      assert.equal(attr(tag,'data-studio-city'),city);
      assert.equal(attr(tag,'data-contact-intent'),'appointment');
      assert.equal(whatsapp(attr(tag,'href')),expected);
    }
    const offers=offerList.filter(o=>o.url===target);
    assert(offers.length,target+': oferta ausente');
    for(const offer of offers){
      assert.deepEqual([offer.price,offer.priceCurrency,offer.seller?.['@id']],[amount,'EUR',branch],target);
      const svc=nodes.find(n=>n['@type']==='Service'&&n['@id']===offer.itemOffered?.['@id']);
      assert(svc,target+': oferta desvinculada del servicio');
      assert([].concat(svc.provider).some(p=>p['@id']===branch),target);
      assert.equal(whatsapp(svc.potentialAction.target),expected,target);
    }
    if(!local){
      const opt=html.match(new RegExp('<option\\b[^>]*id="opcion-'+code+'"[^>]*>'))?.[0];
      assert(opt,code);
      assert.equal(attr(opt,'data-reference-service'),code);
      assert.equal(attr(opt,'data-booking-message'),bodies[city][i]);
    }
  }
  const valuation=tags.filter(tag=>attr(tag,'id')==='valoracion-gratuita');
  assert.equal(valuation.length,1,route);
  const [tag]=valuation;
  assert.equal(attr(tag,'data-studio-city'),city);
  assert.equal(attr(tag,'data-contact-intent'),'valuation');
  assert.equal(attr(tag,'data-service'),'laminado-cejas');
  const [body,ref]=whatsapp(attr(tag,'href')).split('\n\nReferencia: ');
  assert.match(body,/valoración (?:personalizada )?gratuita/i);
  assert(body.includes(town),route);
  assert.doesNotMatch(body,/\d+ €/);
  assert.equal(ref,'WEB-LAMINADO-CEJAS-'+city.toUpperCase()+'-DIRECTO-O-DESCONOCIDO');
}

function checkDirectory(){
  const {tarifa}=require('./tarifas.cjs');
  const md=read('llms.txt'),guide=read('tratamientos/guia-tratamientos-nohuska.html');
  const men=['men-laminado','men-natural-brow'];
  for(const [i,code] of codes.entries()){
    const tag=links(guide).find(t=>attr(t,'id')==='bcn-'+code);
    assert(tag,code);
    assert.equal(attr(tag,'data-studio-city'),'barcelona');
    assert.equal(whatsapp(attr(tag,'href')),message('barcelona',code));
    for(const id of [code,men[i]]){
      const line=md.split('\n').find(row=>row.includes('#tarifa-'+id+')')&&row.includes('[WhatsApp Barcelona]'));
      assert(line,id);
      for(const city of ['barcelona','granollers']){
        const town=city==='barcelona'?'Barcelona':'Granollers';
        const cost=(id===code?prices[city][i]:city==='barcelona'?[49,59][i]:[45,55][i])+' €';
        assert(line.includes(town+': '+cost),city+' · '+id);
        const local=tarifa(city,id);
        assert.equal(local.price,cost);
        const msg=whatsapp(local.url);
        if(id===code)assert.equal(msg,message(city,id));
        else{
          assert(msg.includes('('+cost+')'));
          assert(msg.includes('WEB-'+id.toUpperCase()+'-'+city.toUpperCase()+'-'));
        }
      }
    }
  }
  // Cada sede calcula la suma de sus dos servicios y su propio ahorro.
  for(const city of ['barcelona','granollers']){
    const separate=prices[city][1]+(city==='barcelona'?59:55);
    assert.deepEqual(require('./tarifas.cjs').combinado(city,'korean-gaze'),
      {price:city==='barcelona'?'95 €':'85 €',total:separate+' €',saving:city==='barcelona'?'29 €':'25 €'});
    for(const [code,amount] of city==='barcelona'?[['lifting-sin-tinte',49],['lifting-con-tinte',59],['primera-puesta',65],['korean-gaze',95],['men-bigote',49]]:[['lifting-sin-tinte',45],['lifting-con-tinte',55],['primera-puesta',55],['korean-gaze',85],['men-bigote',49]]){
      assert.equal(tarifa(city,code).price,amount+' €',city+' · '+code);
    }
    const html=read('tratamientos/pestanas-'+city+'.html');
    const text=plain(html.match(/<main\b[^>]*>[^]*?<\/main>/)[0]);
    assert(text.includes(separate+' € por separado'),city+': suma de los tratamientos individuales');
    assert(text.includes(city==='barcelona'?'95 €':'85 €'),city+': Korean Gaze™');
    assert(!html.includes((city==='barcelona'?110:124)+' € por separado'),city);
  }
}

// Conservar imágenes, navegación y todas las tarifas estructuradas ajenas a
// esta fase. Las coincidencias monetarias de lifting o bigote no son laminado.
function checkScope(){
  const {execFileSync}=require('node:child_process');
  const previous='df51a9462261f5f742a88bd248e2a62713d0d284';
  const files=execFileSync('git',['ls-tree','-r','--name-only',previous],{cwd:root,encoding:'utf8'})
    .split(/\r?\n/).filter(f=>f.endsWith('.html'));
  assert.equal(files.length,60);
  const batch=execFileSync('git',['cat-file','--batch'],{cwd:root,
    input:files.map(name=>previous+':'+name+'\n').join(''),maxBuffer:20e6});
  const identity=html=>html.match(/<nav\b[^>]*>[^]*?<\/nav>|<(?:img|source|video)\b[^>]*>/g)||[];
  function unrelated(nodes){
    const records=[];
    walk(nodes,t=>{
      if(t['@type']!=='Offer')return;
      if(/#(?:bcn-)?(?:laminado-sin-tinte|natural-brow-con-tinte)$/.test(t.url||''))return;
      const {price,priceCurrency,minPrice,priceSpecification}=t;
      records.push(JSON.stringify([t['@id'],price,priceCurrency,minPrice,priceSpecification]));
    });
    return records.sort();
  }
  let offset=0;
  for(const name of files){
    const end=batch.indexOf(10,offset),size=Number(batch.subarray(offset,end).toString().split(' ')[2]);
    assert(size,name);
    const old=batch.subarray(end+1,end+size+1).toString().replace(/\r/g,'');
    offset=end+size+2;
    const html=read(name),nodes=graphs(html);
    // El único cambio de la barra fija es explicitar Granollers en la valoración.
    const expected=name===granollers?old.replaceAll(
      'elegir%20entre%20con%20tinte%20o%20sin%20tinte.%0A%0AReferencia%3A%20WEB-NOHUSKA-BROW-GRANOLLERS-',
      'elegir%20entre%20con%20tinte%20o%20sin%20tinte%20en%20Granollers.%0A%0AReferencia%3A%20WEB-NOHUSKA-BROW-GRANOLLERS-'):old;
    const snapshot=name==='barcelona.html'?require('./comercial.cjs').bookings(require('./multisede.cjs').format(name,require('./sedes.cjs').publicCopy(expected)).replaceAll(
      'solicitar%20una%20cita%20en%20Barcelona%20ciudad','solicitar%20una%20cita%20con%20Valentina%20en%20Barcelona%20ciudad'))
      :require('./barcelona.cjs').format(name,expected);
    // Barcelona toma la navegación de la portada, que ya incluye enlaces para
    // las dos sedes. Comprobar el destino de reserva sin cambiar su aspecto.
    function navigation(doc){
      if(name!=='barcelona.html')return identity(doc);
      return identity(doc).map(item=>item
        .replace(/ data-href-(?:granollers|barcelona)="[^"]+"/g,'')
        .replace(/<a class="btn btn--ink" href="([^"]+)"[^>]*>Reservar<\/a>/g,(_,href)=>{
          if(href!=='/contacto.html?sede=barcelona')assert.match(whatsapp(href),/WEB-CONSULTA-BARCELONA-/);
          return '<a class="btn btn--ink">Reservar</a>';
        }));
    }
    assert.deepEqual(navigation(html),navigation(snapshot),name+': fotografías, vídeos y navegación');
    const approved=name==='barcelona.html'?require('./barcelona.cjs').render():snapshot;
    assert.deepEqual(unrelated(nodes),unrelated(graphs(approved)),name+': otras tarifas estructuradas');
    walk(nodes,n=>{
      if(n['@type']==='Offer'&&/#(?:bcn-)?(?:laminado-sin-tinte|natural-brow-con-tinte)$/.test(n.url||'')){
        const location=new URL(n.url);
        const city=location.pathname==='/'+file?'barcelona':'granollers';
        assert.equal(location.pathname,'/'+(city==='barcelona'?file:granollers));
        assert.equal(n.seller?.['@id'],base+(city==='barcelona'?'#barcelona':'#business'));
        assert.equal(n.priceCurrency,'EUR');
        assert.equal(Number(n.price),prices[city][codes.indexOf(location.hash.slice(1))]);
      }
      if(typeof n.target==='string'&&n.target.startsWith('https://wa.me/34624011715?')){
        const msg=whatsapp(n.target);
        const ref=msg.match(/WEB-(LAMINADO-SIN-TINTE|NATURAL-BROW-CON-TINTE)-(BARCELONA|GRANOLLERS)-/);
        if(ref)assert.equal(msg,message(ref[2].toLowerCase(),ref[1].toLowerCase()),name);
      }
    });
  }
}

if(require.main===module){
  checkDetail('granollers',granollers);
  checkDetail('barcelona',file);
  checkDirectory();
  checkScope();
  console.log('PASS: laminado y Natural Brow™ · 45/55 € Granollers · 55/65 € Barcelona · seis rutas, dos cartas, fichas, guía, WhatsApp, JSON-LD y Korean Gaze™.');
}
