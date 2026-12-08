"use strict";
// Approved catalogue, 2026-12-08: general and Men prices intentionally differ.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..'),read=file=>fs.readFileSync(path.join(root,file),'utf8');
const brow=read('tratamientos/micropigmentacion-cejas-granollers.html');
const men=read('tratamientos/nohuska-men-granollers.html');
const general=brow;
for(const [name,price] of [['Microblading','257'],['Nanoblading','277'],['Powder Brows','287'],['Técnica mixta','327']])assert(new RegExp(name+'[\\s\\S]{0,180}?'+price+' €').test(men),name);
assert(men.includes('Desde 350 €'));
assert(!/\b(?:257|277|287|327|350)\s*€/.test(general),'No male prices in the general offer');
for(const [id,label] of [['microblading','Microblading manual · 297 €'],['nanoblading','Nanoblading manual · 297 €'],['powder-brows','Powder Brows · A valorar'],['tecnica-mixta','Técnica mixta · A valorar'],['correccion','Corrección de un trabajo antiguo · A valorar']]){
 const option=general.match(new RegExp('<option\\b(?=[^>]*id="opcion-'+id+'")[^>]*>([^<]+)</option>'));
 assert.equal(option?.[1],label);
}
const graph=JSON.parse(general.match(/type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/)[1])['@graph'];
for(const id of ['microblading','nanoblading'])assert.equal(graph.find(v=>v['@id']?.endsWith('#'+id)).offers.price,'297.00');
const question='¿Cuánto cuesta la micropigmentación de cejas?';
const answer=graph.find(v=>v['@type']==='FAQPage').mainEntity.find(v=>v.name===question).acceptedAnswer.text;
assert(answer.includes('Powder Brows y técnica mixta: según valoración.'));
assert.equal(general.match(/<summary>¿Cuánto cuesta la micropigmentación de cejas\?<\/summary><p>([\s\S]*?)<\/p>/)[1].replace(/<[^>]+>/g,''),answer);
const powder=read('tratamientos/powder-brows-granollers.html');
assert(!/\b(?:287|327)\s*€/.test(powder));
assert.equal((powder.match(/Powder Brows se presupuesta tras valoración\./g)||[]).length,2);
for(const file of ['cejas-granollers','cejas-valles-oriental','guia-tratamientos-nohuska','micropigmentacion-barcelona','micropigmentacion-cejas-barcelona']){
 const html=read('tratamientos/'+file+'.html');assert(!/\b(?:257|277|350)\s*€/.test(html),file);assert(html.includes('297 €'),file);
}
assert(read('tratamientos/micropigmentacion-granollers.html').includes('href="/tratamientos/micropigmentacion-cejas-granollers.html"'));
const lips=read('tratamientos/micropigmentacion-labios-granollers.html');
const lipGraph=JSON.parse(lips.match(/type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/)[1])['@graph'];
const lipAnswer=lipGraph.find(v=>v['@type']==='FAQPage').mainEntity.find(v=>v.name==='¿Cuánto cuesta la micropigmentación de labios?').acceptedAnswer.text;
assert.equal(lips.match(/<summary>¿Cuánto cuesta la micropigmentación de labios\?<\/summary><p>([\s\S]*?)<\/p>/)[1],lipAnswer);
assert(lipAnswer.includes('Dark Lips se presupuesta según valoración.'));
assert(lipGraph.find(v=>v['@type']==='Service').offers.description.includes('Dark Lips: según valoración.'));
const llms=read('llms.txt');assert(llms.includes('Microblading: 297 €. Nanoblading manual: 297 €'));assert(llms.includes('microblading 257 € y nanoblading 277 €'));assert(llms.includes('Neutralización Dark Lips: según valoración.'));
// Additional prototype tariffs remain pending commercial confirmation.
for(const [file,allowed] of [
 ['micropigmentacion-labios-granollers',[285]],['limpieza-facial-coreana-granollers',[50]],
 ['micropigmentacion-capilar-granollers',[450]],['micropigmentacion-granollers',[190]],
 ['cejas-granollers',[15,18,35,45,55,297]],['nohuska-men-granollers',[15,18,45,48,50,55,257,277,287,327,350]]
]){
 const html=read('tratamientos/'+file+'.html');
 const carta=html.match(/<section\b[^>]*id="carta"[^>]*>([\s\S]*?)<\/section>/)?.[1];assert(carta,file+' tariff menu');
 for(const price of carta.matchAll(/class="amount">(?:Desde )?(\d+) €/g))assert(allowed.includes(Number(price[1])),file+': unconfirmed tariff '+price[1]);
}
assert(!/repaso[^<.]{0,80}(?:cuesta|precio es de) 50 €/i.test(general));
assert(!/\b(?:325|350|60|150|175|55|65|145) €/.test(lips));
console.log('PASS: general/Men tariffs remain distinct; selectors, FAQ, JSON-LD, regional pages and llms.txt agree; prototype extras await approval.');
