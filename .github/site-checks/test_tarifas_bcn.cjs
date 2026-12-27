'use strict';
// Carta autorizada, independiente del generador. La corrección de 299 €
// sustituye los dos importes de nanoblading del documento inicial.
const assert=require('node:assert/strict');
const approved=Object.freeze({
  'mantenimiento-cejas':'15 €','diseno-cejas':'20 €','tinte-hibrido':'35 €',
  'laminado-sin-tinte':'55 €','natural-brow-con-tinte':'65 €',
  microblading:'279 €',nanoblading:'299 €','powder-brows':'289 €','tecnica-mixta':'329 €',
  correccion:'Desde 375 €','repaso-nohuska':'80 €','retoque-anual-cejas':'177 €','valoracion-cejas':'Gratis',
  'tinte-pestanas':'15 €','lifting-sin-tinte':'49 €','lifting-con-tinte':'59 €',
  'korean-gaze':'95 €','primera-puesta':'65 €',relleno:'40 €','retirada-extensiones':'20 €',
  'lip-blush':'299 €','labios-3d':'325 €','dark-lips':'Desde 350 €','repaso-labios':'60 €',
  'neutralizacion-adicional':'150 €','retoque-anual-labios':'175 €','valoracion-labios':'Gratis',
  'hydra-lips':'55 €','hydra-lips-color':'65 €','bono-hydra-lips':'145 €','bono-hydra-lips-color':'175 €',
  'signature-freckles':'Desde 199 €',blush:'Desde 325 €',contouring:'Desde 375 €',ojeras:'Desde 325 €',
  lunar:'69 €','pack-duo':'119 €','pack-fortuna':'159 €','valoracion-facial':'Gratis',
  kbeauty:'75 €','silk-skin-ritual-complemento':'+15 €','silk-skin-ritual':'90 €',
  'dermapen-facial':'95 €','dermapen-cuello':'115 €','dermapen-escote':'125 €',
  'dermapen-3':'255 €','dermapen-5':'395 €','skin-consulting':'35 €','valoracion-piel':'Gratis',
  'luxury-skin-journey':'169 €','diamond-skin-journey':'349 €',
  'capilar-entradas':'540 €','capilar-coronilla':'Desde 720 €','capilar-densidad':'Desde 590 €',
  'capilar-completa':'Desde 1.290 €','capilar-femenino':'Desde 790 €','capilar-mantenimiento':'Desde 275 €',
  'cicatrices-localizadas':'Desde 325 €','cicatrices-fue':'Desde 425 €','cicatrices-fut':'Desde 525 €',
  'densificacion-injerto':'Desde 650 €','valoracion-capilar':'Gratis',
  'men-mantenimiento':'15 €','men-premium':'29 €','men-laminado':'49 €','men-natural-brow':'59 €',
  'men-bigote':'49 €','men-facial':'75 €','men-microblading':'279 €','men-nanoblading':'299 €',
  'men-powder-brows':'289 €','men-tecnica-mixta':'329 €','men-correccion':'Desde 375 €',
  'men-repaso':'80 €','men-retoque':'177 €','men-essential':'99 €','men-signature':'115 €',
  'men-total':'159 €','men-diamond':'209 €',
  'diamond-touch':'45 €','diamond-duo':'65 €','diamond-trio':'85 €','diamond-quartet':'105 €',
  'fantasy-gem':'55 €','vampire-smile':'85 €',butterfly:'85 €','diamond-constellation':'Desde 125 €',
  'signature-smile':'Tras valoración'
});
module.exports=approved;
if(require.main===module){
  const {codigos,codigosAdicionales,tarifa}=require('./tarifas.cjs');
  assert.equal(Object.keys(approved).length,88);
  assert.deepEqual(Object.keys(approved).sort(),[...codigos,...codigosAdicionales].sort());
  for(const [code,price] of Object.entries(approved)){
    const t=tarifa('barcelona',code);
    assert.equal(t.price,price,code);
    const text=new URL(t.url).searchParams.get('text');
    assert(text.includes('Valentina')&&text.includes('Barcelona'),code);
    const prices=text.match(/(?:Desde )?\+?[\d.]+ €|Gratis/g)||[];
    assert.deepEqual(prices,price==='Tras valoración'?[]:[price],code);
  }
  console.log('PASS: 88 tarifas de Barcelona por código y mensaje oficial.');
}
