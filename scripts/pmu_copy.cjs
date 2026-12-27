'use strict';
// EN and CA share the same service facts. Keep prices out of editorial strings.
module.exports=function(ctx,book){
 const {lang,city,town,bcn,address,postal,price:p,total,first,review,annual,advice,correction}=ctx;
 const en=lang==='en';
 const t=(eng,cat)=>en?eng:cat;
 const micro=p('microblading'),nano=p('nanoblading'),powder=p('powder-brows'),combo=p('tecnica-mixta');
 const touch=p(review),refresh=p(annual),fix=p(correction);
 const link=(href,label)=>'<a href="'+href+'">'+label+'</a>';
 const hub=bcn?'/tratamientos/carta-barcelona.html#cejas':'/tratamientos/cejas-granollers.html';
 const men=bcn?'/tratamientos/carta-barcelona.html#nohuska-men':'/tratamientos/nohuska-men-granollers.html?sede=granollers#huecos';
 const lamination=require('./brow_languages.cjs').route(city,lang);
 const consultation=(code,label,position)=>book(ctx,code,'valuation',label,position);
 const artist=link('/valentina.html?sede='+city+'#valentina','Valentina');
 const headline=t('Microblading and nanoblading in ','Microblading i nanoblading a ')+town;
 const title=headline+' | Nohuska';
 const desc=bcn?
  t('Microblading in Barcelona '+micro+' or manual nanoblading '+nano+'. Separate touch-up '+touch+' at 6–8 weeks. Ask Valentina for a free brow consultation in Eixample.',
    'Microblading a Barcelona per '+micro+' o nanoblading manual per '+nano+'. Repàs a part, '+touch+' al cap de 6–8 setmanes. Valoració gratuïta de celles a l’Eixample.'):
  t('Microblading in Granollers '+micro+' or manual nanoblading '+nano+'. See real brow results, compare shading and book a free consultation with Valentina on WhatsApp.',
    'Microblading a Granollers, '+micro+', o nanoblading manual, '+nano+'. Mira resultats reals de celles pèl a pèl i demana una valoració gratuïta amb la Valentina.');
 const intro=bcn?
  t('If you usually draw in the tails of your brows, show '+artist+' where your pencil starts. At Nohuska in Eixample, we map those gaps with you before choosing a technique.',
    'Si cada matí et dibuixes la cua de les celles, explica a la '+artist+' on comences el traç. A Nohuska, a l’Eixample, primer en dibuixem la forma amb tu.'):
  t('You might only want to fill a gap, not change the arch. In Granollers, '+artist+' sketches the missing strokes so you can see how they blend with your brows.',
    'Potser només vols omplir una clapa sense canviar l’arc. A Granollers, la '+artist+' et dibuixa els traços perquè vegis com s’integrarien amb els teus pèls.');
 const rates=t('Manual nanoblading '+nano+' · microblading '+micro+'. Touch-up at 6–8 weeks: '+touch+' extra.',
  'Nanoblading manual '+nano+' · microblading '+micro+'. Repàs al cap de 6–8 setmanes: '+touch+' a part.');
 const services=[
  [first[0],t('Manual nanoblading','Nanoblading manual'),
    t('For a hyperrealistic look, Valentina draws fine strokes by hand, varying their angle and spacing to follow your own brow hairs. Allow about two hours for the first session.',
      'Per buscar un efecte hiperrealista, la Valentina dibuixa a mà traços molt fins i en varia la direcció i la separació segons el teu pèl. Calcula unes dues hores per a la primera sessió.')],
  [first[1],'Microblading',
    t('Individual strokes can define a sparse tail or reconnect a break in the arch. We check the outline and colour with you before adding pigment by hand.',
      'Els traços pèl a pèl permeten definir una cua poc poblada o donar continuïtat a l’arc. Revisem la forma i el color amb tu abans de pigmentar a mà.')],
  [first[2],'Powder Brows',
    t('Soft shading gives a hint of colour between the hairs. If you like the finish of a brow powder, compare this with individual strokes on your own brow shape.',
      'El difuminat aporta un fons suau de color entre els pèls. Si t’agrada l’efecte de l’ombra de celles, compara aquest acabat amb el pèl a pèl.')],
  [first[3],t('Combination brows','Tècnica mixta'),
    t('We can leave visible strokes at the front and build up a little more shade towards the tail. The balance depends on the gaps you want to soften.',
      'Podem combinar traços visibles a l’inici amb una mica més d’ombra cap a la cua. La proporció depèn de les zones que vulguis definir.')],
  [correction,t('Correction of previous brow work','Correcció de treballs anteriors'),
    t('We assess the shape, colour and density of the remaining pigment first. Covering it with new strokes is not always possible.',
      'Primer valorem la forma, el color i la saturació del pigment que queda. No sempre és possible cobrir-lo amb traços nous.')],
  [review,t('Brow touch-up at 6–8 weeks','Repàs de celles al cap de 6–8 setmanes'),
    t('A separate visit to review how the colour has settled and refine selected areas if needed. Not included in the initial price.',
      'Visita a part per veure com ha quedat el color i ajustar algunes zones si cal. No s’inclou en el preu inicial.')],
  [annual,t('Annual brow refresh','Retoc anual de celles'),
    t('We check the colour and shape of your previous Nohuska work before refreshing the pigment.',
      'Abans de renovar el pigment, revisem el color i la forma del treball que et vam fer a Nohuska.')],
  [advice,t('Free brow consultation','Valoració gratuïta de celles'),
    t('Talk to Valentina about your brows before deciding. The consultation is free; treatment is priced separately.',
      'Parla amb la Valentina sobre les teves celles abans de decidir-te. La valoració és gratuïta i el tractament es cobra a part.')]
 ];
 const result=link('/resultados.html?sede='+city+'#resultado-1',t('Compare Marina’s brows before and after','Compara les celles de la Marina abans i després'));
 const reviews='<a href="/index.html?sede=granollers#opiniones"'+(bcn?' data-cambio-sede="granollers"':'')+'>'+t('reviews of our Granollers studio','opinions de l’estudi de Granollers')+'</a>';
 const example=t(result+' using the slider. Notice where you can still see the direction of individual hairs. This is a real Nohuska nanoblading case shared with permission. The photo does not document a healed result or predict yours. Read the '+reviews+'.',
  result+' amb el control lliscant. Fixa’t en la direcció dels pèls. És un cas real de nanoblading de Nohuska publicat amb autorització. La foto no documenta el resultat cicatritzat ni prediu el teu. Consulta les '+reviews+'.');
 const studio=link(bcn?'/barcelona.html#como-llegar':'/contacto.html?sede=granollers#cita-granollers',address+', '+postal+' '+town);
 const visit=bcn?
  t('Your appointment is with Valentina at Nohuska Beauty Lab Barcelona, in a private treatment room in Eixample. We’ll send you access details when we confirm your appointment.',
    'La teva cita és amb la Valentina de Nohuska Beauty Lab Barcelona, en una cabina privada a l’Eixample. T’enviarem les indicacions d’accés quan et confirmem la cita.'):
  t('Coming from Canovelles, Les Franqueses del Vallès or Cardedeu? You can start with a free consultation on WhatsApp and plan the first visit and possible follow-up in Granollers before travelling.',
    'Vens de Canovelles, les Franqueses del Vallès o Cardedeu? Pots començar amb una valoració gratuïta per WhatsApp i planificar la primera visita i el possible repàs a Granollers abans de desplaçar-te.');
 const ethos=link('/the-soul-of-nohuska.html?sede='+city,t('animal welfare','protecció animal'));
 const cause=t('Nohuska gives 5% of its profits to '+ethos+'.','A Nohuska destinem el 5 % dels beneficis a la '+ethos+'.');
 const faq=[];
 const q=(question,answer,pregunta,resposta)=>faq.push([t(question,pregunta),t(answer,resposta)]);
 const consult=consultation(advice,t('request a free brow consultation','demanar una valoració gratuïta de celles'),'faq-valoracion');
 if(bcn){
  q('Where can I get microblading or nanoblading in Eixample?',
    'Nohuska Beauty Lab Barcelona is at '+address+', 08008 Barcelona, by appointment only. Take the FGC to Provença or the metro to Diagonal (L3 or L5). You can '+consult+' with Valentina on WhatsApp.',
    'On em puc fer un microblading o un nanoblading a l’Eixample?',
    'Nohuska Beauty Lab Barcelona és a '+address+', 08008 Barcelona. T’atenem amb cita prèvia. Hi pots arribar amb FGC fins a Provença o amb metro fins a Diagonal (L3 o L5). Pots '+consult+' amb la Valentina per WhatsApp.');
 }else{
  q('Where can I get natural-looking brows in Granollers?',
    'At Nohuska Beauty Lab, '+address+', 08402 Granollers, you can '+consult+' with Valentina. Tell us what you want to keep about your brows as well as what you want to change. Visits are by appointment only.',
    'On em puc fer unes celles naturals a Granollers?',
    'A Nohuska Beauty Lab, a '+address+', 08402 Granollers, pots '+consult+' amb la Valentina. Explica’ns què vols conservar i què t’agradaria canviar. T’atenem amb cita prèvia.');
 }
 q('How much does microblading cost in '+town+'?',
   'The first microblading session at Nohuska Beauty Lab '+town+' costs '+micro+'. A touch-up at 6–8 weeks is '+touch+' extra, bringing the total with one touch-up to '+total('microblading')+'.',
   'Quant costa el microblading a '+town+'?',
   'La primera sessió de microblading a Nohuska Beauty Lab '+town+' costa '+micro+'. El repàs al cap de 6–8 setmanes costa '+touch+' a part. Amb un repàs, el total és de '+total('microblading')+'.');
 q('How much is nanoblading in '+town+' and how long is the appointment?',
   'Manual nanoblading at Nohuska Beauty Lab '+town+' costs '+nano+' for the first session, which takes about two hours. Allow another visit at 6–8 weeks if a touch-up is needed. It costs '+touch+' separately, so the total with one touch-up is '+total('nanoblading')+'.',
   'Quin preu té el nanoblading a '+town+' i quant dura la sessió?',
   'A Nohuska Beauty Lab '+town+', la primera sessió de nanoblading manual costa '+nano+' i dura unes dues hores. Si cal un repàs al cap de 6–8 setmanes, són '+touch+' a part. Amb un repàs, el total és de '+total('nanoblading')+'.');
 q('What is the difference between microblading and nanoblading?',
   'Both are forms of eyebrow micropigmentation. At Nohuska, we do both by hand. Microblading defines individual hairs. With nanoblading we draw especially fine strokes among your existing hairs. Our manual nanoblading is different from machine nano brows.',
   'Quina diferència hi ha entre microblading i nanoblading?',
   'Són dues tècniques de micropigmentació de celles que fem a mà. El microblading defineix els pèls un a un. Amb el nanoblading intercalem traços especialment fins entre els teus pèls. No és la tècnica de nano brows amb dermògraf.');
 q('What does the first session include?',
   'We look at your skin, brow hair, previous pigment and the movement of your face. You review the drawing in a mirror and can adjust it with Valentina. We agree on a colour before we begin and give you written aftercare instructions.',
   'Què inclou la primera sessió?',
   'Observem la pell, el pèl, el pigment anterior i la teva expressió. Mires el dibuix al mirall i el pots ajustar amb la Valentina. Acordem el to abans de començar i et donem les pautes de cura per escrit.');
 q('Do I need to choose a technique before asking for advice?',
   'No. Tell us which part you fill in each morning. You can send an unfiltered photo in daylight without brow makeup, or ask for an appointment without sharing photos.',
   'He de triar la tècnica abans de demanar una valoració?',
   'No. Explica’ns quina part et maquilles cada matí. Si vols, envia una foto amb llum natural, sense filtre ni maquillatge a les celles. També pots demanar visita sense enviar fotos.');
 q('I overplucked my eyebrows in the 90s. Can I make them look fuller?',
   'Bring a photo of a shape you liked. We can sketch a little width back in where your brow has thinned and check the outline against your features today. Pigment creates the appearance of hairs; it does not regrow them.',
   'Em vaig depilar molt les celles als anys noranta. Com puc recuperar visualment la densitat?',
   'Pots portar una foto d’una forma que t’agradava. Dibuixarem una mica més d’amplada on la cella s’ha afinat i comprovarem com encaixa amb les faccions d’ara. El pigment imita el pèl, però no el fa créixer.');
 q('Can I fill gaps or balance uneven brows without a sharp outline?',
   'We can sketch only the gap, the tail or the less defined side and compare both brows while your face is at rest and in motion. The aim is balance, not identical mirror images.',
   'Es poden omplir clapes o equilibrar unes celles asimètriques sense marcar el contorn?',
   'Podem dibuixar només la clapa, la cua o el costat menys definit. Comparem les celles en repòs i quan gesticules. Busquem equilibri, no dues celles idèntiques.');
 q('How do you choose a natural brow design at 40, 50, 60 or over?',
   'We start with your expression rather than your age. If your brows look thinner, including around menopause, we can compare a few fine strokes with a soft background shade. This is a cosmetic consultation, not a medical assessment.',
   'Com trieu un disseny natural als 40, 50, 60 anys o més?',
   'Partim de la teva expressió, no de l’edat. Si et veus les celles més fines, també durant la menopausa, podem comparar uns traços subtils amb una ombra suau de fons. És una valoració estètica, no un diagnòstic mèdic.');
 q('What if my brow hair is suddenly thinning?',
   'If the change is sudden, ongoing or unexplained, speak with a healthcare professional first. Our work is cosmetic and does not address the cause of hair loss.',
   'Què faig si de sobte em cau el pèl de les celles?',
   'Si la pèrdua és sobtada, progressiva o no en coneixes la causa, consulta primer un professional sanitari. La micropigmentació és estètica i no tracta la causa de la caiguda.');
 const mens=link(men,'Nohuska Men');
 q('Can men have natural-looking eyebrow micropigmentation in '+town+'?',
   'Yes. With '+mens+' we can work on individual gaps without imposing a new arch. Valentina follows the direction, thickness and spacing of your own brow hairs. Ask for a free consultation in '+town+'.',
   'Feu micropigmentació de celles per a homes a '+town+'?',
   'Sí. A '+mens+' podem treballar clapes concretes sense imposar un arc nou. La Valentina segueix la direcció, el gruix i la separació del teu pèl. Demana una valoració gratuïta a '+town+'.');
 q('Are fine hair strokes right for every skin type?',
   'No. We check the skin, the space between hairs and any old pigment before recommending a technique. If you have oily, mature or sensitive skin, discuss it with Valentina before booking.',
   'El pèl a pèl és adequat per a tots els tipus de pell?',
   'No. Valorem la pell, l’espai entre els pèls i el pigment anterior. Si tens la pell grassa, madura o sensible, comenta-ho amb la Valentina abans de reservar.');
 q('Should I choose nanoblading, Powder Brows or combination brows?',
   'Choose the detail you prefer in the mirror. Nanoblading aims for individual fine hairs. Powder Brows ('+powder+') gives a soft shaded finish. Combination brows ('+combo+') blend the two effects. These are first-session prices, without a touch-up.',
   'Què em convé més, nanoblading, Powder Brows o tècnica mixta?',
   'Fixa’t en el detall que prefereixes al mirall. El nanoblading imita pèls fins. Powder Brows ('+powder+') deixa una ombra difuminada. La tècnica mixta ('+combo+') combina els dos efectes. Són preus de primera sessió, sense el repàs.');
 const lam=link(lamination,t('Brow lamination','El laminat de celles'));
 q('Can I try a fuller shape without permanent makeup?',
   lam+' redirects the hair you already have. If brushing your own hairs into place gives you the look you want, start there. Microblading and nanoblading use pigment to suggest individual hairs in gaps.',
   'Puc provar una forma més plena sense micropigmentació?',
   lam+' orienta el pèl que ja tens. Si en pentinar-lo aconsegueixes l’efecte que vols, pots començar per aquí. El microblading i el nanoblading fan servir pigment per simular pèls on en falten.');
 q('Is eyebrow micropigmentation the same as a brow tattoo?',
   'Eyebrow micropigmentation is a form of cosmetic tattooing. At Nohuska we agree the placement of strokes or shading and the colour with you first. Do not assume the pigment will disappear completely.',
   'La micropigmentació de celles és un tatuatge?',
   'És una forma de tatuatge cosmètic. A Nohuska acordem amb tu el color i on situarem els traços o l’ombra abans de començar. No podem assegurar que el pigment desaparegui del tot.');
 q('Can you correct old microblading?',
   'Ask for a '+consultation(correction,'review of your previous work','faq-correccion')+' before booking new strokes. We look at the remaining tone, shape and saturation. Correction in '+town+' starts at '+fix.replace('from ','')+' and depends on what is possible.',
   'Podeu corregir un microblading antic?',
   'Demana una '+consultation(correction,'valoració del treball anterior','faq-correccion')+' abans de reservar traços nous. Revisem el to, la forma i la saturació del pigment. La correcció a '+town+' s’ofereix '+fix+', segons la valoració.');
 q('What if the colour looks too strong at first?',
   'Fresh pigment can look darker than the settled colour. Compare the result with your agreed design at the follow-up, not with a photo taken immediately after treatment. The final tone varies from person to person.',
   'I si al principi em veig les celles massa fosques?',
   'El pigment acabat d’aplicar es pot veure més intens. Compara el resultat amb el disseny acordat quan fem el seguiment, no amb una foto del primer dia. El to final varia segons la persona.');
 q('How long do the results last? Is an annual refresh the same as a touch-up?',
   'There is no fixed lifespan for a brow design. We assess the colour as it evolves. The first touch-up costs '+touch+' at 6–8 weeks. An annual refresh is a separate maintenance visit at '+refresh+', after reviewing the pigment.',
   'Quant dura el resultat? El retoc anual és el mateix que el repàs?',
   'No hi ha una durada fixa per a tothom. Valorem com evoluciona el color. El repàs al cap de 6–8 setmanes costa '+touch+'. El retoc anual és una visita de manteniment diferent, de '+refresh+', després de valorar el pigment.');
 q('Can I book before my wedding or another event?',
   'Share the event date before deciding. Leave time for the colour to settle and for a possible touch-up. If the date is close, ask about a temporary brow design instead.',
   'Puc reservar abans del casament o d’un esdeveniment?',
   'Digues-nos la data abans de decidir. Cal preveure com evolucionarà el color i deixar marge per a un possible repàs. Si falta poc, podem valorar un disseny temporal.');
 if(bcn){
  q('Can I have microblading while visiting Barcelona?',
    'Share your travel dates with us before booking. Plan for aftercare and a possible return to Barcelona at 6–8 weeks. If you cannot return, discuss follow-up with Valentina first. You can write on WhatsApp in English and check the language of your appointment before you travel.',
    'Em puc fer microblading durant una estada a Barcelona?',
    'Digues-nos les dates d’arribada i sortida abans de reservar. Preveu les cures i un possible retorn a Barcelona al cap de 6–8 setmanes. Si no pots tornar, acorda primer amb la Valentina com fareu el seguiment.');
 }else{
  q('Can I plan both visits in Granollers if I live elsewhere in Vallès Oriental?',
    'Yes. Ask about dates in Granollers for your first session and the possible touch-up 6–8 weeks later. If you need a particular language for your appointment, check with us before travelling.',
    'Si visc fora de Granollers, puc planificar les dues visites al Vallès Oriental?',
    'Sí. Consulta les dates disponibles a Granollers per a la primera sessió i per a un possible repàs al cap de 6–8 setmanes. Confirma la disponibilitat abans de desplaçar-te.');
 }
 return {t,link,hub,title,headline,desc,intro,rates,services,example,studio,visit,cause,faq};
};
