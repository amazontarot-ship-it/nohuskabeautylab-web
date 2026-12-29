"use strict";
// Validate the current selectors, independently of the retired template's markup.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const {execFileSync}=require('node:child_process');
const root=path.resolve(__dirname,'..'),read=p=>fs.readFileSync(path.join(root,p),'utf8');
const base='933813aa6da4df78f77da0609c0334a4ff5be68d';
const old=p=>execFileSync('git',['show',base+':'+p],{cwd:root,encoding:'utf8'});
const decode=s=>s.replace(/&amp;/g,'&').replace(/&quot;/g,'"').replace(/&#39;/g,"'").replace(/&lt;/g,'<').replace(/&gt;/g,'>');
const plain=s=>decode(s.replace(/<[^>]*>/g,'')).replace(/\s+/g,' ').trim();
const attrs=s=>Object.fromEntries([...s.matchAll(/([\w:-]+)="([^"]*)"/g)].map(m=>[m[1],decode(m[2])]));
const data=a=>Object.fromEntries(Object.entries(a).filter(([k])=>k.startsWith('data-')).map(([k,v])=>[k.slice(5).replace(/-([a-z])/g,(_,c)=>c.toUpperCase()),v]));
const getOptions=html=>[...html.matchAll(/<option\b([^>]*)>([^<]*)<\/option>/g)].map(m=>({attributes:attrs(m[1]),textContent:decode(m[2])}));
const pages=['cejas-granollers','extensiones-pestanas-granollers','micropigmentacion-cejas-granollers','lifting-pestanas-granollers','nohuska-natural-brow-granollers','nohuska-men-granollers'];
let cases=0;
for(const name of pages){
 const file='tratamientos/'+name+'.html',html=read(file),before=old(file);
 let confirmed=getOptions(before);
 if(name==='cejas-granollers'){
   confirmed=confirmed.filter(o=>o.textContent!=='Depilación de cejas con hilo');
   assert.doesNotMatch(html,/\bhilo\b/i);
   assert.doesNotMatch(read('llms.txt'),/\bhilo\b/i);
   for(const method of ['cera','pinzas']){
     const option=getOptions(html).find(o=>o.textContent==='Depilación de cejas con '+method);
     assert(option?.attributes['data-booking-message'].includes('10 € con '+method+' en Granollers'));
   }
 }
 if(name==='micropigmentacion-cejas-granollers'){
   confirmed=confirmed.filter(o=>o.attributes.id!=='opcion-hair-stroke');
   confirmed.push({attributes:{id:'opcion-retoque-anual-cejas',value:'micropigmentacion-cejas'}});
 }
 if(name==='extensiones-pestanas-granollers') confirmed=confirmed.filter(o=>o.attributes.value!=='click-lash');
 assert.deepEqual(getOptions(html).map(o=>[o.attributes.id,o.attributes.value]),confirmed.map(o=>[name==='extensiones-pestanas-granollers'&&o.textContent.startsWith('Retirada de extensiones')?'opcion-retirada':o.attributes.id,o.attributes.value]),name+': technique identifiers and destinations unchanged; current prices validated by catalogue test');
 assert.equal(/data-consultation-finish/.test(html),/data-consultation-finish/.test(before));
 const closing=html.match(/<section\b[^>]*class="cta"[^>]*>([\s\S]*?)<\/section>/)?.[1];assert(closing,name+': closing contact');
 const closingWa=[...closing.matchAll(/<a\b[^>]*href="https:\/\/wa\.me\/[^\"]+"[^>]*>/g)];assert(closingWa.length,name+': closing valuation');
 for(const [tag] of closingWa){assert(!tag.includes('data-fixed-consultation'),name+': generic closing follows selected technique');assert(tag.includes('data-contact-intent="valuation"'))}
 assert(html.indexOf('nohuska-conversiones.js')<html.indexOf('nohuska-recorrido.js'));
 for(const reference of ['', '\n\nReferencia: WEB-TEST-GRANOLLERS-INSTAGRAM-SOCIAL']){
  const options=getOptions(html).map(o=>({id:o.attributes.id,value:o.attributes.value,textContent:o.textContent,dataset:data(o.attributes)}));
  const links=[...html.matchAll(/<a\b([^>]*)>([\s\S]*?)<\/a>/g)].map(m=>({a:attrs(m[1]),content:m[2]})).filter(x=>x.a.href?.startsWith('https://wa.me/34624011715')).map(x=>{
   const url=new URL(x.a.href),original=url.searchParams.get('text')||'';
   assert.equal(original.split('Referencia: ').length,2,name+' single static reference');
   url.searchParams.set('text',original.replace(/\n\nReferencia: WEB-[A-Z0-9_-]+-DIRECTO-O-DESCONOCIDO$/,'')+reference);
   return {href:url.href,textContent:plain(x.content),dataset:{...data(x.a),service:'test'}};
  });
  if(name==='extensiones-pestanas-granollers')assert(links.some(l=>/volumen/.test(l.textContent)&&l.dataset.fixedConsultation!==undefined));
  const originals=structuredClone(links),listeners={};
  const choice={options,selectedIndex:0,dataset:/data-priced-options/.test(html)?{pricedOptions:''}:{},get value(){return this.options[this.selectedIndex].value},addEventListener:(n,f)=>listeners[n]=f};
  const finish=/data-consultation-finish/.test(html)?{value:'',addEventListener:(n,f)=>listeners['finish-'+n]=f}:null;
  const anchors=new Map([...html.matchAll(/<[a-z]+\b[^>]*>/g)].map(m=>attrs(m[0])).filter(a=>a.id&&a['data-consultation-value']).map(a=>[a.id,{dataset:{consultationValue:a['data-consultation-value']}}]));
  const location={hash:''};
  const start=()=>vm.runInNewContext(read('assets/nohuska-recorrido.js'),{URL,document:{querySelector:s=>s==='[data-consultation-choice]'?choice:s==='[data-consultation-finish]'?finish:null,querySelectorAll:()=>links,getElementById:id=>anchors.get(id)},window:{location,addEventListener:(n,f)=>listeners[n]=f}});
  start();assert.deepEqual(links,originals,'Initial advice does not inject a technique or price');
  for(let i=1;i<options.length;i++){
   choice.selectedIndex=i;listeners.change();listeners.pageshow();
   const opt=options[i],terms=choice.dataset.pricedOptions!==undefined&&opt.textContent.match(/^(.+) · ((?:Desde )?\d+ €|A valorar)$/);
   const technique=opt.dataset.consultationLabel||(terms?terms[1]:opt.textContent),quote=terms&&(terms[2]==='A valorar'||terms[2].startsWith('Desde '));
   links.forEach((link,j)=>{
    const original=originals[j];if(original.dataset.fixedConsultation!==undefined){assert.deepEqual(link,original);return}
    const u=new URL(link.href),message=u.searchParams.get('text').split('\n\nReferencia: WEB-')[0];
    assert.equal(u.origin+u.pathname,'https://wa.me/34624011715');
    const intent=original.dataset.contactIntent;
    let expected=intent==='appointment'?'Hola Nohuska, quiero solicitar cita para '+opt.textContent+' en Granollers.':intent==='valuation'?'Hola Nohuska, quiero una valoración gratuita de '+technique+' en Granollers.':'Hola Nohuska, quiero consultar '+technique+' en Granollers.';
    if(intent==='appointment'&&quote)expected='Hola Nohuska, quiero una valoración gratuita de '+technique+' en Granollers para conocer mi presupuesto.';
    if(intent==='appointment'&&opt.dataset.bookingMessage)expected=opt.dataset.bookingMessage;
    else if(intent==='appointment'&&opt.dataset.bookingDetail)expected+=' Incluye '+opt.dataset.bookingDetail+'. ¿Qué disponibilidad hay?';
    if(intent==='valuation'&&opt.dataset.valuationMessage)expected=opt.dataset.valuationMessage;
    assert.equal(message,expected,name+' exact request');
    assert.equal(link.dataset.contactIntent,intent==='appointment'&&quote?'quote':intent);
    if(original.dataset.preserveLabel!==undefined)assert.equal(link.textContent,original.textContent,'Compact menu and fixed bar labels stay intact');
    assert.equal(link.dataset.service,opt.value);
    if(reference)assert(u.searchParams.get('text').endsWith('Referencia: WEB-'+(opt.dataset.referenceService||opt.value).toUpperCase()+'-GRANOLLERS-INSTAGRAM-SOCIAL'));
   });cases++;
  }
  if(finish){
   finish.value='  Más elevadas\n y fluffy '+ 'x'.repeat(130);listeners['finish-input']();
   for(const link of links.filter(l=>l.dataset.fixedConsultation===undefined)){
    const message=new URL(link.href).searchParams.get('text');
    assert.equal(message.split('\nAcabado que busco: ')[1].split('\n\nReferencia: WEB-')[0].length,120);
    assert.equal((message.match(/Acabado que busco/g)||[]).length,1);
   }finish.value='';listeners['finish-input']();
  }
  choice.selectedIndex=0;listeners.change();assert.deepEqual(links,originals,'Reset restores advice and attribution');
  for(const [id,target] of anchors){
   location.hash='#'+id;start();
   assert(options[choice.selectedIndex].id===target.dataset.consultationValue||choice.value===target.dataset.consultationValue,name+' fragment '+id);
   const explicit=options.length-1;choice.selectedIndex=explicit;listeners.change();location.hash='#other';listeners.hashchange();listeners.pageshow();assert.equal(choice.selectedIndex,explicit,'Manual choice wins');
   choice.selectedIndex=0;listeners.change();
  }
 }
}
// Men: exercise the real hash switch and compare against each studio's own
// published action, including a return trip with a manual selection in place.
for(const probe of [false,true]){
 const html=read('tratamientos/nohuska-men-granollers.html'),events={};
 const location=new URL('https://nohuska.com/tratamientos/nohuska-men-granollers.html?sede=barcelona#carta');
 const on=(name,fn)=>(events[name]??=[]).push(fn),emit=name=>events[name].forEach(fn=>fn());
 const options=getOptions(html).map(({attributes:a,textContent})=>({id:a.id,value:a.value,dataset:data(a),textContent}));
 const choice={options,selectedIndex:0,dataset:data(attrs(html.match(/<select\b[^>]*data-consultation-choice[^>]*>/)[0])),
   get value(){return this.options[this.selectedIndex].value},addEventListener:on};
 const links=[...html.matchAll(/<a\b([^>]*)>([\s\S]*?)<\/a>/g)].map(m=>{
   const a=attrs(m[1]);return {id:a.id,href:a.href,dataset:data(a),textContent:plain(m[2]),
     getAttribute:key=>a[key]??null,setAttribute:(key,value)=>{a[key]=value}};
 }).filter(a=>a.href?.startsWith('https://wa.me/34624011715'));
 const wa=href=>new URL(href).searchParams.get('text');
 const actions=new Map();
 for(const [,json] of html.matchAll(/<script type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)){
   const doc=JSON.parse(json);
   for(const node of doc['@graph']||[doc])if(node['@type']==='Service')for(const a of node.potentialAction){
     const msg=wa(a.target);actions.set(msg.match(/WEB-(MEN-[A-Z-]+-(?:GRANOLLERS|BARCELONA))-/)[1],msg);
   }
 }
 assert.equal(actions.size,34);
 // Probe only the in-memory Granollers sources. Barcelona must never inherit
 // these markers, even where today's independently published prices coincide.
 const origin=probe?'GOOGLE-MAPS-PERFIL_EMPRESA_BARCELONA':'DIRECTO-O-DESCONOCIDO';
 if(probe){
   for(const link of links){
     const url=new URL(link.href);
     let msg=wa(link.href).replace('DIRECTO-O-DESCONOCIDO',origin);
     if(link.dataset.studioCity==='granollers')msg=msg.replace(/(\d+) €/,'CONTROL $1 €');
     url.searchParams.set('text',msg);link.href=url.href;
   }
   for(const opt of options){
     if(opt.dataset.bookingMessage)opt.dataset.bookingMessage='CONTROL '+opt.dataset.bookingMessage;
     else if(!opt.textContent.includes('Desde '))opt.textContent='CONTROL '+opt.textContent;
   }
 }
 const switchTown={dataset:data(attrs(html.match(/<a\b[^>]*data-men-switch[^>]*>/)[0]))};
 const fields={'[data-consultation-choice]':choice,'[data-men-switch]':switchTown,'#carta .label':{}};
 const comparisons=[...html.matchAll(/<(s|p)\b([^>]*\bdata-men-barcelona="[^"]+"[^>]*)>([^<]*)/g)]
   .map(([,type,a,textContent])=>({type,dataset:data(attrs(a)),firstChild:{nodeValue:textContent}}));
 assert.equal(comparisons.length,12);
 const document={querySelector:s=>fields[s]||null,querySelectorAll:s=>s.includes('wa.me')?links:
   s==='[data-men-barcelona]'?comparisons:[],getElementById:id=>links.find(a=>a.id===id)};
 vm.runInNewContext(read('assets/nohuska-recorrido.js'),{URL,document,window:{location,addEventListener:on}});
 assert.equal(links.filter(a=>a.dataset.rateId).length,17);
 assert.equal(choice.dataset.studioCity,'barcelona');
 if(!probe){
   location.search='?sede=granollers';emit('popstate');
   assert.equal(choice.dataset.studioCity,'granollers');
   location.search='?sede=barcelona';emit('pageshow');
   assert.equal(choice.dataset.studioCity,'barcelona');
 }
 for(let i=0;i<options.length;i++){
   choice.selectedIndex=i;emit('change');
   for(const city of probe?['barcelona']:['barcelona','granollers','barcelona']){
     location.hash='#cita-'+city;emit('hashchange');emit('pageshow');
     assert.equal(choice.selectedIndex,i);
     assert.equal(switchTown.href,city==='barcelona'?'#cita-granollers':'#cita-barcelona');
     const totals=city==='barcelona'?[114,134,183,239]:[75,95,144,190];
     const packs=city==='barcelona'?[99,115,159,209]:[72,90,137,177];
     const expected=totals.flatMap((sum,index)=>[packs[index]+' €',sum+' €','Ahorro de '+(sum-packs[index])+' €']);
     assert.deepEqual(comparisons.map(item=>item.firstChild.nodeValue),expected,city);
     if(city==='granollers')assert(html.includes('>75 €</s>')&&html.includes('Ahorro de 3 €'));
     for(const link of links){
       const {studioCity,rateId,service,contactIntent}=link.dataset;
       const msg=wa(link.href),destination=link.id?.startsWith('cita-')?link.id.slice(5):city;
       assert.equal(studioCity,destination,msg);
       assert(msg.endsWith('-'+destination.toUpperCase()+'-'+origin),msg);
       if(destination==='barcelona')assert(!msg.includes('CONTROL'),msg);
       assert.doesNotMatch(msg.split('\n\nReferencia: ')[0],destination==='barcelona'?/granollers|sant esteve/i:/barcelona|provença/i);
       const key=code=>actions.get((code+'-'+city).toUpperCase()).replace('DIRECTO-O-DESCONOCIDO',origin);
       if(rateId){
         assert.equal(msg,key(rateId),rateId+' · '+city);
         const price=key(rateId).match(/(?:Desde )?\d+ €/)[0];
         assert.equal(link.textContent,price,rateId+' · texto '+city);
         assert(link.getAttribute('aria-label').includes(' · '+price+' · '),rateId+' · etiqueta accesible '+city);
         if(rateId==='men-laminado'||rateId==='men-natural-brow'){
           const base=city==='barcelona'?49:45;
           assert.equal(price,(rateId==='men-laminado'?base:base+10)+' €');
           assert(options.find(o=>o.id==='opcion-'+rateId).textContent.includes(price),rateId+' · opción '+city);
         }
       }
       else if(service.startsWith('men-'))assert.equal(msg.match(/\d+ €/)[0],key(service).match(/\d+ €/)[0]);
       else if(i&&contactIntent==='appointment'){
         const code=options[i].id.slice(7).replace('men-diseno','men-mantenimiento');
         assert.equal(msg.match(/\d+ €/)[0],key(code).match(/\d+ €/)[0],code+' · '+city);
       }else if(contactIntent==='valuation'||contactIntent==='quote')assert.doesNotMatch(msg,/\d+ €/);
     }
   }
 }
}
// Returning to advice must not erase the icon or reveal screen-reader text.
let writes=0;const compact={href:'https://wa.me/34624011715?text=Consulta',dataset:{preserveLabel:'',contactIntent:'valuation'},get textContent(){return 'WhatsApp (pestaña nueva)'},set textContent(v){writes++}};
const choice={options:[{textContent:'Orientación',value:'',dataset:{}}],selectedIndex:0,dataset:{},value:'',addEventListener(){}};
vm.runInNewContext(read('assets/nohuska-recorrido.js'),{URL,document:{querySelector:s=>s==='[data-consultation-choice]'?choice:null,querySelectorAll:()=>[compact]},window:{location:{hash:''},addEventListener(){}}});assert.equal(writes,0);
for(const dir of ['tratamientos','guias','pecas'])for(const file of fs.readdirSync(path.join(root,dir)).filter(f=>f.endsWith('.html'))){
 for(const tag of read(dir+'/'+file).matchAll(/<a\b[^>]*>/g)){
  const a=attrs(tag[0]);if(a.href?.startsWith('tel:'))assert.equal(a.href,'tel:+34624011715');
  if(a.href?.startsWith('https://wa.me/')){const u=new URL(a.href);assert.equal(u.pathname,'/34624011715');assert(u.searchParams.get('text')?.trim())}
 }
}
console.log('PASS: '+cases+' technique/reference combinations; 17 Men rates and 11 selector states by studio, options/messages, price vs quote, valuation, fixed volume, finish, fragments, reset, compact labels, telephone and WhatsApp. No network or calls.');
