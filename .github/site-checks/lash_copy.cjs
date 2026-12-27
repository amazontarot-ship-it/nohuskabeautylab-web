'use strict';
// A single editorial source for the visible questions and their structured equivalents.
module.exports=function copy(ctx,book){
 const {city,lang,town,bcn,address,postal,l,price}=ctx;
 const first=price('primera-puesta'),refill=price('relleno'),off=price('retirada-extensiones');
 const hub='/tratamientos/pestanas-'+city+'.html';
 const lift=bcn?hub+'#lifting-sin-tinte':'/tratamientos/lifting-pestanas-granollers.html';
 const gaze=bcn?hub+'#korean-gaze':'/tratamientos/nohuska-korean-gaze-granollers.html';
 const brow=require('./brow_languages.cjs').route(city,lang);
 const studio=address+', '+postal+' '+town;
 const name=l('Extensiones de pestañas','Eyelash extensions','Extensions de pestanyes');
 const headline=name+l(' en ',' in ',' a ')+town;
 const title=headline+' · '+first+' | Nohuska';
 const desc=bcn?l(
  'Extensiones de pestañas en Barcelona: precio único de '+first+' la primera puesta, sin suplementos por volumen o efecto. Cita por WhatsApp en el Eixample.',
  'Eyelash extensions in Barcelona. A full set costs '+first+' with any available volume and style, no extra charge. Book with Nohuska in Eixample on WhatsApp.',
  'Extensions de pestanyes a Barcelona: preu únic de '+first+' per la primera posada, sense suplements per volum ni efecte. Reserva per WhatsApp a l’Eixample.'):
  l('Extensiones de pestañas en Granollers: diseño personalizado pelo a pelo o con volumen. Primera puesta por '+first+'. Pide cita directa por WhatsApp.',
  'Eyelash extensions in Granollers: classic or volume lashes tailored to your eyes. A full set costs '+first+' and takes about 90 minutes. Book on WhatsApp.',
  'Extensions de pestanyes a Granollers. Tria un acabat natural pèl a pèl o amb volum per '+first+' la primera posada. Demana cita per WhatsApp.');
 const intro=bcn?l(
  'Primera puesta por un precio único de '+first+'. Elige cualquier volumen y efecto del catálogo sin suplementos. Valentina adapta el diseño a la forma de tus ojos y a tus pestañas naturales.',
  'A full set costs '+first+'. Choose any available volume and style at no extra charge. Valentina tailors the length and curl to your eyes and natural lashes.',
  'La primera posada té un preu únic de '+first+'. Tria qualsevol volum i efecte del catàleg sense suplements. La Valentina adapta el disseny als teus ulls i a les teves pestanyes naturals.'):
  l('Desde un acabado ligero hasta una línea de pestañas más intensa. Tu primera puesta en Granollers cuesta '+first+', tanto pelo a pelo como con volumen.',
  'Would you like a little extra length or a fuller lash line? Valentina designs your set around the lashes you have. Classic or volume, a full set costs '+first+'.',
  'Vols allargar una mica les pestanyes o donar més intensitat a la mirada? La Valentina adapta el disseny a les teves pestanyes. La primera posada, pèl a pèl o amb volum, costa '+first+'.');
 const minutes=l('Unos 90 minutos','About 90 minutes','Uns 90 minuts');
 const services=[
  ['primera-puesta','primera-puesta',l('Primera puesta de extensiones de pestañas','Full set of eyelash extensions','Primera posada d’extensions de pestanyes'),
   intro+' '+minutes+'.'],
  ['relleno','relleno',l('Relleno de extensiones','Lash refill','Reompliment d’extensions'),
   l('El relleno es solo para extensiones puestas en Nohuska. A las 2–3 semanas valoramos si es el momento de hacerlo.',
     'We only refill sets applied at Nohuska. We usually assess whether a refill is needed after 2–3 weeks.',
     'Només fem reompliments d’extensions posades a Nohuska. Al cap de 2–3 setmanes valorem si cal fer el manteniment.')],
  ['retirada-extensiones','retirada',l('Retirada de extensiones','Eyelash extension removal','Retirada d’extensions'),
   l('La retirada profesional no incluye una nueva puesta.','Professional removal does not include a new set.','La retirada professional no inclou una nova posada.')]
 ];
 const link=(href,label)=>'<a href="'+href+'">'+label+'</a>';
 const faq=[
  [l('¿Cuánto cuestan las extensiones de pestañas en '+town+'?',
     'How much do eyelash extensions cost in '+town+'?',
     'Quant costa posar-se extensions de pestanyes a '+town+'?'),
   bcn?l(
    'En Nohuska Beauty Lab Barcelona, la primera puesta tiene un precio único de '+first+'. El diseño y cualquier volumen y efecto del catálogo están incluidos sin suplementos. Reserva unos 90 minutos.',
    'At Nohuska Beauty Lab Barcelona a full set is '+first+', including a personalised design and any available volume and style. There are no extra style fees. Allow about 90 minutes.',
    'A Nohuska Beauty Lab Barcelona, la primera posada té un preu únic de '+first+'. Inclou el disseny i qualsevol volum i efecte del catàleg, sense suplements. Reserva uns 90 minuts.'):
    l('En Nohuska Beauty Lab Granollers la primera puesta cuesta '+first+' e incluye el diseño. La cita dura unos 90 minutos.',
    'At Nohuska Beauty Lab Granollers a full set is '+first+', including your personalised design. Classic and volume sets both take about 90 minutes.',
    'A Nohuska Beauty Lab Granollers, la primera posada costa '+first+', amb el disseny inclòs. La cita dura uns 90 minuts, tant si tries pèl a pèl com si prefereixes volum.')],
  [l('¿Qué incluye la primera puesta?',
     'What happens at my first lash appointment?',
     'Què inclou la primera posada?'),
   l('Acordamos la longitud, el grosor y la curva. Limpiamos las pestañas, protegemos la zona inferior del ojo y aplicamos las fibras con adhesivo profesional. Al terminar revisamos la separación y el equilibrio entre ambos ojos.',
     'We agree on length, thickness and curl. We clean the lashes, protect the area under each eye and apply the fibres with professional lash adhesive. We check the separation and balance on both sides before you leave.',
     'Acordem la llargada, el gruix i la corba. Netegem les pestanyes, protegim la zona de sota dels ulls i hi apliquem les fibres amb adhesiu professional. Al final revisem la separació i l’equilibri entre els dos ulls.')],
  [l('Quiero que parezcan mías, pero más largas. ¿Qué elijo?',
     'How can I get longer lashes that still look like mine?',
     'Vull que semblin les meves, però més llargues. Què trio?'),
   l('Para un acabado discreto, el '+link('#pelo-a-pelo','pelo a pelo clásico')+' sigue tu línea natural. Podemos concentrar la longitud donde más la notes al abrir los ojos y dejar más cortas las fibras del lagrimal.',
     'For a subtle change, '+link('#pelo-a-pelo','classic lash extensions')+' follow your natural lash line. We can keep the inner corners short and add length where it shows when your eyes are open.',
     'Per a un acabat discret, les '+link('#pelo-a-pelo','extensions clàssiques pèl a pèl')+' segueixen la teva línia natural. Podem deixar les fibres més curtes a la part interior i afegir llargada allà on es noti quan obres els ulls.')],
  [l('¿Pelo a pelo o volumen para dejar de usar rímel?',
     'Classic or volume lashes if I want to skip mascara?',
     'Pèl a pèl o volum per deixar de fer servir rímel?'),
   l('El pelo a pelo alarga y separa. Para un efecto máscara, podemos trabajar con '+link('#volumen','volumen personalizado')+' y dar más presencia a la raíz sin alargar todas las puntas.',
     'Classic lashes add length and separation. For a mascara effect, '+link('#volumen','volume lashes')+' can give the roots more definition without making every tip longer.',
     'El pèl a pèl allarga i separa. Per a un efecte de màscara de pestanyes, el '+link('#volumen','volum personalitzat')+' pot donar més presència a l’arrel sense allargar totes les puntes.')],
  [l('Tengo pocas pestañas y son muy finas. ¿Puedo ponerme extensiones?',
     'Can I get extensions if my lashes are short, fine or sparse?',
     'Tinc poques pestanyes i són molt fines. Em puc posar extensions?'),
   l('Primero valoramos cuántas pestañas pueden servir de base y qué peso admiten. Añadir longitud no siempre aporta densidad. Si la base está debilitada, podemos aconsejarte esperar.',
     'We first check which lashes can support extensions and how much weight they can take. Extra length alone may not give you a fuller look. If your lashes are weak, we may suggest waiting.',
     'Primer valorem quines pestanyes poden servir de base i quin pes admeten. Afegir llargada no sempre dona més densitat. Si les tens debilitades, et podem recomanar que esperis.')],
  [l('¿Qué efecto favorece a los ojos pequeños, redondos o almendrados?',
     'Which lash style suits small, round or almond-shaped eyes?',
     'Quin efecte afavoreix els ulls petits, rodons o ametllats?'),
   l('Si quieres abrir la mirada, probamos dónde situar la curva sobre el iris. Para alargarla hacia fuera, podemos desplazar el punto de mayor longitud. También importa si el extremo de la pestaña natural baja o sube.',
     'If you want your eyes to look more open, we consider the curl above the iris. For a more elongated look, we shift the longest point outwards. The way the outer lashes grow matters as much as your eye shape.',
     'Per obrir la mirada valorem com queda la corba damunt l’iris. Per allargar-la podem desplaçar el punt de més llargada cap enfora. També ens fixem en si les pestanyes de l’extrem creixen cap amunt o cap avall.')],
  [l('¿Puedo elegir efecto gato, Fox Eye, Anime o Medusa?',
     'Can I choose Cat Eye, Fox Eye, Anime or Medusa?',
     'Puc triar l’efecte d’ull de gat, Fox Eye, Anime o Medusa?'),
   l('Sí. Para alargar la mirada pregunta por Cat Eye o Fox Eye. Si te gustan las puntas marcadas y distintas longitudes, compara Anime y Medusa. Estos cuatro efectos están incluidos en la primera puesta.',
     'Yes. Cat Eye and Fox Eye draw attention outwards. If you like defined spikes and contrasting lengths, ask about Anime and Medusa. All four effects are included in the full-set price.',
     'Sí. Cat Eye i Fox Eye allarguen visualment la mirada. Si t’agraden les puntes marcades i les llargades diferents, compara Anime i Medusa. Tots quatre efectes estan inclosos en el preu de la primera posada.')],
  [l('¿Qué diferencia hay entre pestañas híbridas y volumen ruso?',
     'What’s the difference between hybrid lashes and Russian volume?',
     'Quina diferència hi ha entre les pestanyes híbrides i el volum rus?'),
   l('El término híbridas suele describir una mezcla de fibras individuales y abanicos. El volumen ruso se asocia a abanicos de fibras finas. Si buscas un acabado concreto, enséñanos una referencia para confirmar qué podemos reproducir con las técnicas de Nohuska.',
     'Hybrid usually describes a mix of individual extensions and fans. Russian volume typically refers to fans of fine fibres. Show us a reference photo so we can confirm which elements we can recreate with the techniques we offer.',
     'El terme híbrides sol descriure una barreja de fibres individuals i ventalls. El volum rus s’associa a ventalls de fibres fines. Ensenya’ns una referència per confirmar quins detalls podem reproduir amb les tècniques de Nohuska.')],
  [l('¿Cómo os explico si busco un efecto mojado o de eyeliner?',
     'What if I want a wet look, wispy tips or an eyeliner effect?',
     'Com us explico si vull un efecte mullat o de delineat?'),
   l('Dinos si lo que te gusta son los pequeños grupos de puntas, las longitudes irregulares o la línea oscura junto a la raíz. Una foto con el ojo abierto nos ayuda a valorar si ese detalle es viable antes de reservar.',
     'Tell us whether you like defined groups of tips, uneven lengths or a dark line at the roots. A photo with the eye open helps us check what’s possible before you book.',
     'Digues si t’agraden les puntes agrupades, les llargades irregulars o la línia fosca arran de les pestanyes. Una foto amb l’ull obert ens ajuda a valorar què és possible abans de reservar.')],
  [l('¿Y si solo quiero oscurecer o curvar mis pestañas?',
     'Should I choose a lash lift, tint or extensions?',
     'I si només vull enfosquir o corbar les pestanyes?'),
   l('Si las tienes claras, el '+link(hub+'#tinte-pestanas','tinte de pestañas')+' aporta color. El '+link(lift,'lifting coreano')+' realza la curva sin añadir fibras, con o sin tinte. Para añadir longitud y densidad, valora las extensiones.',
     'If your lashes are pale, a '+link(hub+'#tinte-pestanas','lash tint')+' adds colour. A '+link(lift,'Korean lash lift')+' enhances your natural curl without fibres, with or without tint. Extensions add length and fullness.',
     'Si les tens clares, el '+link(hub+'#tinte-pestanas','tint de pestanyes')+' hi dona color. El '+link(lift,'lífting coreà')+' potencia la corba natural sense fibres, amb tint o sense. Per guanyar llargada i densitat valora les extensions.')],
  [l('¿Puedo elegir también un diseño de cejas?',
     'Can I have my brows styled too?',
     'També puc triar un disseny de celles?'),
   l('Consulta '+link(brow,'Natural Brow™')+' para el diseño, laminado y tinte híbrido de cejas. Si prefieres combinar cejas y pestañas sin extensiones, '+link(gaze,'Korean Gaze™')+' incluye Natural Brow™ y lifting con tinte vegano. Te ayudamos a organizar las citas.',
     'Explore '+link(brow,'Natural Brow™')+' for brow mapping, lamination and hybrid tint. If you prefer a combined treatment without extensions, '+link(gaze,'Korean Gaze™')+' pairs Natural Brow™ with a lash lift and vegan tint. Ask us about timing.',
     'Consulta '+link(brow,'Natural Brow™')+' per al disseny, laminat i tint híbrid de celles. Si prefereixes combinar celles i pestanyes sense extensions, '+link(gaze,'Korean Gaze™')+' inclou Natural Brow™ i un lífting amb tint vegà. T’ajudem a organitzar les cites.')],
  [l('¿Hay extensiones marrones o de colores?',
     'Can I ask about brown or coloured lashes?',
     'Puc demanar extensions marrons o de colors?'),
   bcn?l(
    'Si tienes un tono en mente, consúltanos antes de pedir cita para comprobar los materiales disponibles en Barcelona. El volumen y el efecto no cambian el precio de la primera puesta.',
    'If you have a shade in mind, ask us to confirm the colours available in Barcelona before booking. Your choice of volume and effect does not change the full-set price.',
    'Si tens un to al cap, consulta’ns abans de reservar per confirmar els colors disponibles a Barcelona. El volum i l’efecte no canvien el preu de la primera posada.'):
    l('En Granollers puedes consultar disponibilidad y precio de extensiones marrones, granates y de otros tonos antes de reservar.',
      'For brown, burgundy or other colours, check shade availability and pricing with our Granollers studio before booking.',
      'Si vols extensions marrons, granats o d’altres tons, consulta la disponibilitat i el preu a l’estudi de Granollers abans de reservar.')],
  [l('¿Cuánto duran y cada cuánto se hace el relleno?',
     'How long do extensions last and when should I book a refill?',
     'Quant duren i cada quant cal fer el reompliment?'),
   l('No todas las pestañas se renuevan a la vez. A las 2–3 semanas solemos revisar cuántas extensiones conservas y cómo ha crecido la base. Si aún podemos mantener el diseño que hicimos en Nohuska, el '+link('#relleno','relleno')+' cuesta '+refill+'.',
     'Natural lashes shed at different times. After 2–3 weeks we usually check how much of your set remains and how far it has grown out. If we can maintain your Nohuska set, a '+link('#relleno','refill')+' costs '+refill+'.',
     'Les pestanyes naturals no es renoven totes alhora. Al cap de 2–3 setmanes solem revisar quantes extensions conserves i com ha crescut la base. Si podem mantenir el disseny fet a Nohuska, el '+link('#relleno','reompliment')+' costa '+refill+'.')],
  [l('¿Cómo cuido las extensiones en casa?',
     'How should I look after my lashes at home?',
     'Com cuido les extensions a casa?'),
   l('Límpialas a diario con un producto adecuado y cepíllalas con suavidad. Evita frotar los ojos, tirar de las fibras y usar rizador. Sigue las instrucciones de la cita para el adhesivo utilizado.',
     'Clean them daily with a suitable cleanser and brush gently. Avoid rubbing your eyes, pulling on fibres or using a lash curler. Follow the aftercare instructions for the adhesive used at your appointment.',
     'Neteja-les cada dia amb un producte adequat i raspalla-les amb suavitat. Evita fregar-te els ulls, estirar les fibres o fer servir un arrissador. Segueix les indicacions específiques de l’adhesiu utilitzat.')],
  [l('Llevo extensiones de otro centro. ¿Puedo reservar un relleno?',
     'Can you refill a set from another salon?',
     'Porto extensions d’un altre centre. Puc demanar un reompliment?'),
   l('El relleno es solo para extensiones puestas en Nohuska. Cuéntanos cuándo te las pusieron y qué acabado quieres conservar. Antes de reservar, valoramos si conviene retirarlas ('+off+') y hacer una nueva puesta ('+first+'). Son dos servicios distintos.',
     'We only refill sets applied at Nohuska. Tell us when your current extensions were applied and what you’d like to keep. We’ll check whether you need removal ('+off+') and a new set ('+first+') before you book. They are separate services.',
     'Només fem reompliments de treballs de Nohuska. Explica’ns quan te les van posar i quin acabat vols conservar. Abans de reservar, valorem si convé retirar-les ('+off+') i fer una nova posada ('+first+'). Són dos serveis diferents.')],
  [l('¿Qué hago si quiero quitármelas sin poner otras?',
     'Can I book removal without a new set?',
     'Me les puc treure sense posar-me’n de noves?'),
   l('Pide una '+link('#retirada','retirada profesional')+' por '+off+'. No tienes que hacerte una nueva puesta. Evita tirar de las extensiones en casa.',
     'Yes. Request '+link('#retirada','professional removal')+' for '+off+'. There is no need to book another set. Avoid pulling the fibres off at home.',
     'Sí. Demana una '+link('#retirada','retirada professional')+' per '+off+'. No cal que et facis una nova posada. Evita estirar les extensions a casa.')],
  [l('¿Cómo preparo la cita?','How should I prepare for my appointment?','Com em preparo per a la cita?'),
   l('Ven sin maquillaje de ojos. Si llevas lentillas, retíralas antes de comenzar. Si notas irritación o has tenido una reacción a un adhesivo, avísanos antes de venir para valorar si conviene aplazar la cita.',
     'Come without eye makeup and remove contact lenses before we start. If your eyes feel irritated or you’ve reacted to an adhesive before, contact us in advance so we can discuss whether to postpone.',
     'Vine sense maquillatge als ulls. Si portes lents de contacte, treu-te-les abans de començar. Si tens irritació o has tingut una reacció a algun adhesiu, avisa’ns abans de venir per valorar si convé ajornar la cita.')],
  [l('¿Cómo elijo un acabado para una boda o unas vacaciones?',
     'What if I’m visiting for a holiday or a wedding?',
     'Quin acabat puc triar per a un casament o les vacances?'),
   l('Dinos la fecha y si acostumbras a llevar rímel o delineado. Para un evento puedes enseñarnos el maquillaje previsto. Si viajas, cuéntanos también cuándo te marchas para planificar la primera puesta y el mantenimiento.',
     'Send your travel dates and tell us how you normally wear mascara or liner. For a wedding, a photo of your planned makeup can help. We’ll discuss your preferred look and whether you’ll be here long enough for maintenance.',
     'Digues quin dia és i si acostumes a portar rímel o delineat. Per a un casament ens pots ensenyar el maquillatge previst. Si viatges, explica’ns quan marxes per planificar la primera posada i el manteniment.')],
  [bcn?l('¿Dónde puedo ponerme extensiones en el Eixample cerca de Passeig de Gràcia?',
         'Where can I get lash extensions in Eixample near Passeig de Gràcia?',
         'On em puc posar extensions a l’Eixample, a prop del passeig de Gràcia?'):
       l('¿Dónde puedo pedir cita en el Vallès Oriental?',
         'Where can I book a lash appointment in the Vallès Oriental?',
         'On puc reservar extensions de pestanyes al Vallès Oriental?'),
   l('Nohuska Beauty Lab '+town+' te atiende en '+studio+'. '+book(ctx,'primera-puesta','Solicita tu cita por WhatsApp','faq-cita')+' al +34 624 011 715. Espera la confirmación del día y la hora antes de desplazarte.',
     'Nohuska Beauty Lab '+town+' is at '+studio+'. '+book(ctx,'primera-puesta','Request an appointment on WhatsApp','faq-cita')+' at +34 624 011 715. Please wait for confirmation of your date and time before travelling.',
     'Adreça de Nohuska Beauty Lab '+town+': '+studio+'. '+book(ctx,'primera-puesta','Demana cita per WhatsApp','faq-cita')+' al +34 624 011 715. Espera la confirmació del dia i l’hora abans de desplaçar-te.')]
 ];
 return {hub,studio,name,headline,title,desc,intro,minutes,services,faq,first,refill,off,link};
};
