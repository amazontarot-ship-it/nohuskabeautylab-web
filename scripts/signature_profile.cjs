'use strict';
// Dos servicios con citas coordinadas en Barcelona. Un solo estudio, en Granollers.
const base='https://nohuska.com/', root='tratamientos/';
const scalp=root+'micropigmentacion-capilar-granollers.html', city=root+'micropigmentacion-capilar-barcelona.html';
const woman='guias/micropigmentacion-capilar-mujer-densidad-entradas.html', plan='guias/micropigmentacion-capilar-precio-duracion-sesiones.html';
const freckles=root+'micropigmentacion-pecas-granollers.html', sun=root+'freckles-barcelona.html', region=root+'freckles-valles-oriental.html', visit=root+'freckles-espana.html';
const looks='pecas/index.html', makeup='pecas/como-tener-pecas-naturales.html', care='guias/micropigmentacion-pecas-curacion-cuidados.html';
const bcn=root+'micropigmentacion-barcelona.html', valles=root+'micropigmentacion-valles-oriental.html', facial=root+'micropigmentacion-granollers.html', men=root+'nohuska-men-granollers.html';
const scalpPages=[scalp,city,woman,plan], frecklePages=[freckles,sun,region,visit,looks,makeup,care];
const founder='valentina.html#valentina', gallery='resultados.html#resultado-';
const link=(f,label)=>'<a href="/'+f+'">'+label+'</a>';
const cards={
 [woman]:["Micropigmentación capilar femenina | Barcelona y Granollers","¿Se te ve la raya más ancha o tienes el pelo fino? Descubre el efecto densidad sin rapar, con casos reales y valoración personalizada de Valentina."],
 [plan]:[null,"Cómo se calcula el precio de la micropigmentación capilar en Nohuska. Compara zonas, sesiones y mantenimiento antes de pedir tu valoración."],
 [care]:[null,"¿Cambia el tono de las pecas después de la sesión? Descubre cómo evoluciona el diseño de Signature Freckles y consulta tus dudas con Valentina."],
 [makeup]:["Cómo pintarse pecas naturales y lograr un efecto Sun-Kissed","Aprende a dibujar pecas con maquillaje en la nariz y las mejillas. Compara el efecto temporal con las pecas semipermanentes de Valentina."],
 [looks]:["Pecas y freckles | Del maquillaje al efecto Sun-Kissed","¿Te gustan las pecas? Descubre cómo probarlas con maquillaje y cuándo valorar un diseño de pecas hiperrealistas con Valentina en Granollers o Barcelona."],
 [sun]:["Micropigmentación de pecas en Barcelona | Signature Freckles","Pecas semipermanentes efecto Sun-Kissed en Barcelona ciudad con cita previa. Valentina diseña tus freckles una a una. Consulta disponibilidad en Nohuska."],
 [visit]:[null,"Pecas hiperrealistas con Valentina en Granollers o, previa coordinación, en Barcelona. Envía tus referencias y organiza tu visita a Nohuska."],
 [region]:["Pecas semipermanentes en el Vallès Oriental | Nohuska","Signature Freckles en Granollers para el Vallès Oriental. Pecas a mano en nariz y mejillas con un diseño adaptado a tu piel. Consulta a Valentina."],
 [bcn]:["Micropigmentación en Barcelona y Granollers | Nohuska","Consulta con Valentina la disponibilidad en Barcelona ciudad para micropigmentación capilar y pecas. Cejas y labios en nuestro estudio de Granollers."],
 [city]:["Micropigmentación capilar en Barcelona | Nohuska","Valentina, especialista en micropigmentación capilar en Barcelona con cita previa. Efecto densidad femenina sin rapar, entradas y efecto rapado. Consulta tu caso."],
 [scalp]:["Micropigmentación capilar en Granollers | Nohuska","Micropigmentación capilar en Granollers con Valentina. Densidad femenina, efecto rapado y diseño de línea frontal. Ver casos y solicitar valoración gratuita."],
 [freckles]:["Micropigmentación de pecas en Granollers | Nohuska","Valentina, especialista en pecas hiperrealistas en Granollers. Descubre Signature Freckles, pecas semipermanentes efecto Sun-Kissed, y pide tu valoración."],
 [valles]:[null,"Micropigmentación en Granollers para el Vallès Oriental. Descubre el efecto densidad capilar, las pecas hiperrealistas, las cejas y los labios de Nohuska."]
};

const questions={
 [scalp]:{
  '¿Tengo que raparme el cabello?':'No siempre. Si se te ve el cuero cabelludo en la raya o la coronilla, Valentina puede valorar un '+link(woman,'efecto de densidad femenina sin rapar')+', también con pelo largo. Para cabello muy corto estudiamos el '+link(scalp+'#capilar-masculino','efecto rapado')+'.',
  '¿La micropigmentación capilar parece natural?':'La clave está en el espacio entre los puntos y en cómo se integran con el pelo que conservas. Compara dos trabajos de Nohuska: '+link(gallery+13,'densidad en la raya')+' y '+link(gallery+16,'efecto rapado')+'. El resultado depende de cada caso.',
  '¿Puedo elegir la forma de mi línea capilar?':'Sí. Valentina dibuja contigo la línea frontal antes de pigmentar. En las entradas se respeta la dirección del cabello y se gradúa la densidad para evitar un borde recto. Puedes consultar también los '+link(men+'#capilar','servicios de Nohuska Men')+'.',
  '¿Dónde puedo realizarme micropigmentación capilar en Granollers?':link(founder,'Valentina')+', especialista en micropigmentación capilar femenina y masculina, te atiende en Nohuska Beauty Lab, Avinguda Sant Esteve, 40, Granollers, en el Vallès Oriental. Si prefieres '+link(city,'una cita en Barcelona ciudad')+', consulta la disponibilidad antes de reservar.'
 },
 [woman]:{
  '¿Sirve si tengo poca densidad?':'Si tienes el pelo fino y la raya se ve muy ancha, el efecto densidad puede reducir el contraste del cuero cabelludo con tu cabello. Puedes comparar un '+link(gallery+13,'caso de raya y zona frontal')+' con otro de '+link(gallery+14,'entradas femeninas')+'. No aumenta la cantidad de pelo.',
  '¿Puede hacerse con el pelo largo?':'Sí, se puede valorar sin rapar. Valentina observa tu raya habitual y cómo se ve la coronilla al cambiar de peinado. El objetivo es que el diseño se integre con el cabello que conservas, también cuando lo recoges.',
  '¿Dónde se realiza?':'En el '+link(scalp+'#capilar-femenino','estudio de Granollers')+' o con cita coordinada en '+link(city,'Barcelona ciudad')+'. Valentina, especialista de Nohuska en micropigmentación capilar femenina, revisa tu caso antes de confirmar el tratamiento.'
 },
 [plan]:{
  '¿Dónde se realiza?':'El estudio de Nohuska está en Avinguda Sant Esteve, 40, Granollers. Para '+link(city,'micropigmentación capilar en Barcelona')+', coordina con Valentina la disponibilidad para la valoración y las sesiones antes de reservar.',
  '¿Funciona para poca densidad de cabello en mujer?':'Si conservas cabello en la zona, puede valorarse un '+link(woman,'efecto de densidad sin rapar')+'. Disimula visualmente el contraste de la raya o la coronilla, sin generar pelo nuevo.'
 },
 [city]:{
  '¿Nohuska está en Barcelona ciudad?':'Valentina se desplaza a Barcelona ciudad para micropigmentación capilar con cita previa y según disponibilidad. Confirma la fecha y el lugar directamente con ella. El '+link(scalp,'estudio de Nohuska')+' está en Granollers.',
  '¿Puedo hacerla con el pelo largo?':'Si notas la raya ancha, entradas o clareos en la coronilla, puede valorarse la '+link(woman,'micropigmentación capilar femenina sin rapar')+'. El pigmento reduce visualmente el contraste de la piel con el pelo existente. Puedes ver un '+link(gallery+13,'caso de densidad femenina')+'.',
  '¿Quién realiza la valoración?':link(founder,'Valentina')+', especialista en micropigmentación capilar de Nohuska. Estudia cómo llevas el pelo, el tono de la raíz y el patrón de las entradas para proponerte un diseño y explicarte sus límites.',
  '¿Puedo enviar fotos antes de desplazarme?':'Sí. Una foto de la zona con luz natural, sin filtros ni fibras capilares, ayuda a orientar la consulta. Indica si prefieres coordinar la cita en Barcelona o acudir al estudio en Granollers.'
 },
 [freckles]:{
  '¿Puedo elegir cuántas pecas quiero?':'Sí. Para un efecto Sun-Kissed, Valentina prueba contigo una distribución irregular sobre la nariz y las mejillas. Combina tamaños, tonos y espacios ajustados a tus rasgos. Puedes ver un '+link(gallery+10,'diseño real de Signature Freckles')+'.',
  '¿Cuánto duran las pecas semipermanentes?':'No se borran al desmaquillarte. La intensidad evoluciona con el tiempo y depende de tu piel, del sol y de los cuidados. Si aún dudas, prueba primero '+link(makeup,'cómo pintarte pecas con maquillaje')+' o consulta '+link(care,'cómo cambia el tono al cicatrizar')+'.',
  '¿Dónde realizáis las freckles?':link(founder,'Valentina')+', especialista en micropigmentación de pecas hiperrealistas, te atiende en Nohuska Beauty Lab, Avinguda Sant Esteve, 40, Granollers. También puedes solicitar '+link(sun,'pecas semipermanentes en Barcelona ciudad')+' con cita previa según disponibilidad.'
 },
 [sun]:{
  '¿Dónde hacerme pecas semipermanentes cerca de Barcelona?':'En Barcelona ciudad, Valentina realiza micropigmentación de pecas hiperrealistas con cita previa según disponibilidad. Si prefieres acudir al estudio, puedes reservar '+link(freckles,'Signature Freckles en Granollers')+'.',
  '¿Nohuska está en Barcelona ciudad?':'El estudio está en Granollers. Para pecas, Valentina se desplaza a Barcelona ciudad en fechas concertadas. Escríbele para confirmar disponibilidad y lugar antes de organizar tu visita.',
  '¿Las freckles se diseñan antes?':'Sí. Para un efecto Sun-Kissed, '+link(founder,'Valentina')+' dibuja primero las pecas sobre la nariz o las mejillas. Ajustáis juntas la intensidad y el espacio entre ellas antes de trabajar a mano, punto a punto. Mira un '+link(gallery+10,'diseño de Nohuska')+'.',
  '¿Puedo enviar referencias antes de reservar?':'Sí. Si ya te pintas pecas, puedes enseñar cómo te gusta llevarlas. Indica si las prefieres solo sobre el puente de la nariz o también en los pómulos. La consulta por WhatsApp no confirma la cita.'
 },
 [makeup]:{
  '¿Cómo hacer que las pecas falsas se vean naturales?':'Para pintarte pecas, prueba con un lápiz de maquillaje para el rostro. Da toques de distinta intensidad sobre el puente de la nariz y difumina algunos con la yema del dedo. Deja huecos en las mejillas y comprueba el efecto con luz natural. Si te gusta y quieres conservarlo al desmaquillarte, valora las '+link(freckles,'pecas semipermanentes efecto Sun-Kissed')+'.',
  '¿Dónde puedo hacerme freckles cerca de Barcelona?':'Valentina ofrece '+link(sun,'micropigmentación de pecas en Barcelona ciudad')+' previa coordinación y en su estudio de Granollers. Puedes enviarle el maquillaje que te gusta como referencia para una valoración personalizada.'
 },
 [looks]:{
  '¿Cómo puedo tener pecas sin maquillarlas cada día?':'Si ya sabes '+link(makeup,'cómo pintarte pecas')+' y te gusta ese efecto, puedes valorar las '+link(freckles,'pecas semipermanentes de Nohuska')+'. Valentina trabaja punto a punto, sin plantillas, para crear un efecto de piel besada por el sol.',
  '¿Puedo probar primero con pocas pecas?':'Sí. Empieza por unos puntos suaves en el puente de la nariz. Antes de pigmentar puedes ver cómo cambia el dibujo al extenderlo hacia las mejillas. Aquí tienes un '+link(gallery+10,'ejemplo de Signature Freckles')+'.',
  '¿Nohuska está en Barcelona ciudad?':'El estudio está en Avinguda Sant Esteve, 40, Granollers. Valentina también atiende citas de '+link(sun,'pecas en Barcelona ciudad')+' según disponibilidad y previa coordinación.'
 },
 [visit]:{
  '¿Dónde realiza Nohuska las freckles?':'En el estudio de '+link(freckles,'Granollers')+' y, en fechas concertadas, en '+link(sun,'Barcelona ciudad')+'. Confirma disponibilidad, diseño y plan de seguimiento con Valentina antes de viajar.'
 },
 [region]:{
  '¿Dónde se hacen?':'En el estudio de Nohuska Beauty Lab, Avinguda Sant Esteve, 40, Granollers. Para venir desde el Vallès Oriental puedes consultar el '+link(freckles,'diseño de pecas hiperrealistas')+' con Valentina antes de reservar.',
  '¿Puedo empezar con pocas pecas?':'Sí. Prueba primero unos puntos de maquillaje en la nariz y observa el efecto con luz natural. Valentina adapta el '+link(gallery+10,'diseño Sun-Kissed')+' a tus rasgos y a la intensidad que te guste.'
 },
 [care]:{
  '¿Dónde se realizan?':'Valentina realiza '+link(freckles,'Signature Freckles en Granollers')+' y atiende en '+link(sun,'Barcelona ciudad')+' con cita concertada. Pregunta por la evolución del color y el seguimiento antes de reservar.'
 },
 [bcn]:{
  '¿El estudio está en Barcelona ciudad?':'La sede de Nohuska es Avinguda Sant Esteve, 40, Granollers. Para '+link(sun,'pecas hiperrealistas')+' y '+link(city,'micropigmentación capilar')+', Valentina también se desplaza a Barcelona ciudad con cita previa según disponibilidad.',
  '¿También hacéis micropigmentación capilar?':'Sí. Para mantener el pelo largo puedes consultar la '+link(woman,'guía de densidad femenina')+'. Para pelo muy corto, mira el '+link(gallery+16,'efecto rapado')+'. Consulta la zona y las fechas con Valentina.'
 },
 [valles]:{
  '¿Atendéis a toda la comarca?':'Sí. El estudio está en Granollers. Si vienes de Canovelles, Les Franqueses del Vallès, Cardedeu o La Garriga, puedes empezar por una consulta sobre '+link(scalp,'micropigmentación capilar')+' o '+link(region,'pecas semipermanentes')+' antes de desplazarte.'
 },
 [facial]:{
  '¿Las pecas semipermanentes parecen naturales?':'En '+link(freckles,'Signature Freckles')+', Valentina adapta a tu rostro el tamaño, el tono y la separación de cada peca. Puedes ver un '+link(gallery+10,'diseño de pecas efecto Sun-Kissed')+' antes de solicitar tu valoración.'
 },
 ['valentina.html']:{
  '¿Quién realiza los tratamientos?':'Valentina, fundadora de Nohuska Beauty Lab, especializada en micropigmentación, belleza natural y técnicas hiperrealistas, con formación sanitaria en Higiene Bucodental. Entre sus especialidades están la '+link(scalp,'micropigmentación capilar')+', la '+link(woman,'densidad femenina')+' y las '+link(freckles,'pecas hiperrealistas')+'.'
 }
};

// Las plantillas heredadas repiten la misma pregunta de precio dos veces.
// Se conserva la tarifa y se aprovecha el segundo acordeón para otra duda real.
const followUp={
 [sun]:['¿Cuánto cuesta la micropigmentación de pecas?','¿Cómo consigo pecas efecto Sun-Kissed?','Puedes '+link(makeup,'dibujarte pecas con maquillaje')+' para probar el efecto. Si buscas que no se borren al desmaquillarte, Valentina puede valorar un diseño semipermanente con puntos de distinta intensidad en la nariz y las mejillas.'],
 [city]:['¿Cuánto cuesta?','¿Y las entradas?','Valentina revisa la línea frontal y el cabello que conservas. Para un acabado de pelo muy corto puedes consultar un '+link(gallery+16,'caso de efecto rapado')+'. Si llevas el pelo largo, mira este '+link(gallery+14,'caso de entradas femeninas')+'.'],
 [plan]:['¿Cuánto cuesta la micropigmentación capilar?','¿Qué incluye la propuesta personalizada?','Valentina delimita contigo la zona, estudia el contraste con tu cabello y te explica el número de sesiones previsto. Consulta la '+link(scalp+'#carta','carta de servicios capilares')+' y confirma qué incluye tu caso antes de reservar.']
};

const places={
 [valles]:[
  ['Todas las citas se realizan en el estudio de Granollers.','Para capilar y pecas, también atendemos en Barcelona ciudad con cita concertada.']
 ],
 [city]:[
  ['Micropigmentación capilar para Barcelona','Micropigmentación capilar en Barcelona'],
  ['Estudio en Granollers · provincia de Barcelona','Nohuska · Barcelona con cita previa'],
  ['Si te preocupa una raya cada vez más visible, las entradas o una zona con menos densidad, puedes enviarnos fotos desde Barcelona y recibir una primera orientación antes de desplazarte. Valoramos densidad entre el cabello existente o efecto rapado con el pelo muy corto. Todas las citas se hacen en Nohuska Beauty Lab, Granollers.',
   'Valentina, especialista de Nohuska en micropigmentación capilar, atiende en Barcelona ciudad con cita previa. Si notas la raya más ancha o clareos en la coronilla, consulta el efecto densidad sin rapar. Para pelo muy corto, valoramos el efecto rapado y el diseño de la línea frontal.'],
  ['no tenemos sede en Barcelona ciudad. Todas las valoraciones presenciales y los procedimientos se realizan en Granollers, con cita previa.',
   'el estudio está en Granollers. Valentina se desplaza a Barcelona ciudad según disponibilidad. Consulta fecha y lugar por WhatsApp.'],
  ['Primera orientación por fotos y tratamiento presencial en Granollers.','Consulta disponibilidad en Barcelona ciudad o en Granollers.'],
  ['Cómo llegar desde Barcelona','Cómo llegar al estudio de Granollers']
 ],
 [sun]:[
  ['Freckles para Barcelona: micropigmentación de pecas naturales','Pecas hiperrealistas en Barcelona'],
  ['Signature Freckles · provincia de Barcelona','Signature Freckles · Nohuska'],
  ['Diseñamos pecas semipermanentes con una distribución irregular y personalizada. Atendemos a clientas de Barcelona en nuestro estudio de Granollers, donde se realizan todas las citas.',
   'Micropigmentación de pecas efecto Sun-Kissed con Valentina. Un diseño a mano para la nariz y las mejillas, en Barcelona ciudad con cita previa según disponibilidad.'],
  ['Antes de desplazarte desde Barcelona puedes','Para preparar tu cita en Barcelona puedes'],
  ['Todas las citas se realizan en Granollers, no en Barcelona ciudad.','Consulta fechas en Barcelona ciudad o en Granollers.'],
  ['No estamos en Barcelona ciudad; todas las citas se realizan en Granollers.','Valentina se desplaza a Barcelona ciudad con cita previa.'],
  ['Todas las citas se realizan en <strong>Avinguda Sant Esteve, 40, Granollers</strong>; no tenemos sede en Barcelona ciudad ni en Girona.',
   'Nuestro estudio está en <strong>Avinguda Sant Esteve, 40, Granollers</strong>. Las citas en Barcelona ciudad se coordinan directamente con Valentina.']
 ],
 [bcn]:[
  ['Micropigmentación cerca de Barcelona','Micropigmentación en Barcelona y Granollers'],
  ['Si buscas un resultado natural y estás en Barcelona o su área metropolitana, te atendemos en nuestro estudio especializado de Granollers. Antes del desplazamiento, puedes solicitar una valoración gratuita para elegir zona, técnica y presupuesto.',
   'Valentina atiende en Barcelona ciudad para micropigmentación capilar y pecas, previa coordinación. Para cejas y labios te recibimos en el estudio de Granollers. Consulta tu caso y confirma disponibilidad antes de reservar.'],
  ['cómo organizar la cita presencial en Granollers','dónde y cuándo organizar la cita presencial'],
  ['Tarifas de referencia de Nohuska · atención presencial en Granollers','Tarifas de referencia de Nohuska · atención con cita previa']
 ],
 [visit]:[
  ['el tratamiento se realiza únicamente en Granollers, Barcelona.','atendemos en Granollers y con cita coordinada en Barcelona ciudad.'],
  ['La valoración definitiva, el diseño y el procedimiento se realizan presencialmente en Nohuska Beauty Lab, en Granollers.','La valoración definitiva, el diseño y el procedimiento son presenciales en Granollers o, previa coordinación, en Barcelona.'],
  ['La valoración definitiva, el dibujo y el procedimiento se realizan en Granollers.','Valentina revisa contigo la distribución de las pecas antes de pigmentar.'],
  ['Consulta previa a distancia y tratamiento presencial en Granollers.','Consulta previa y citas en Granollers o Barcelona.']
 ],
 [care]:[
  ['La orientación inicial puede hacerse a distancia, pero el diseño y el tratamiento son presenciales en Avinguda Sant Esteve, 40, Granollers.','La orientación inicial puede hacerse a distancia. El diseño y la sesión son presenciales en Granollers o, con cita concertada, en Barcelona.'],
  ['Valoración gratuita y tratamiento presencial en Granollers.','Valoración gratuita en Granollers o Barcelona según disponibilidad.']
 ],
 [plan]:[
  ['Micropigmentación capilar femenina cerca de Barcelona','Micropigmentación capilar femenina en Barcelona'],
  ['La valoración y el procedimiento se realizan en Granollers. Antes de desplazarte desde Barcelona, Girona u otra localidad,','Atendemos en Granollers y, con cita coordinada, en Barcelona ciudad. Antes de desplazarte,']
 ],
 [looks]:[
  ['Si quieres probar las pecas un día, empieza con maquillaje. Si buscas un efecto semipermanente, aquí puedes ver un diseño real de Nohuska y pedir una valoración gratuita en Granollers.','Prueba primero con maquillaje. Si te gusta ese efecto Sun-Kissed, descubre las pecas semipermanentes de Valentina y consulta tu diseño en Granollers o Barcelona.']
 ],
 [makeup]:[
  ['Cómo tener un efecto de pecas natural','Cómo pintarse pecas de aspecto natural'],
  ['Maquillaje:</strong> permite experimentar con cantidad, tono y posición sin compromiso. Es la mejor primera prueba si todavía no sabes qué distribución te gusta.','Maquillaje:</strong> con un lápiz de uso facial, dibuja puntos sueltos sobre la nariz y suaviza algunos con el dedo. Varía la presión y deja huecos en las mejillas.']
 ]
};

function message(file,intent,label,original){
 const booking=intent==='appointment';
 if(file===bcn)return 'Hola, Valentina. Quiero '+(booking?'solicitar cita':'pedir una valoración')+' de micropigmentación. ¿Qué opciones hay en Barcelona ciudad y en Granollers?';
 if(frecklePages.includes(file)){
   const where=file===sun?' en Barcelona ciudad':file===freckles||file===region?' en Granollers':'';
   if(booking)return 'Hola, Valentina. Me gustaría reservar una cita para realizarme las pecas hiperrealistas efecto Sun-Kissed'+where+'. ¿Qué disponibilidad tienes?';
   if(/referencias/.test(label))return 'Hola, Valentina. Quiero enseñarte mis referencias de pecas para valorar un diseño Sun-Kissed. ¿Cómo te las envío?';
   if(/consulta|WhatsApp|Hablamos/.test(label)){
     if(file===sun)return 'Hola, Valentina. Me gustaría hacerme unas pecas hiperrealistas en Barcelona ciudad. ¿Podrías informarme sobre el tratamiento y la disponibilidad?';
     return 'Hola, Valentina. He descubierto tus pecas semipermanentes efecto Sun-Kissed y me gustaría recibir más información sobre el tratamiento'+where+'.';
   }
   return 'Hola, Valentina. Me encantan las pecas naturales y me gustaría solicitar una valoración personalizada'+where+' para saber qué diseño quedaría mejor en mi rostro.';
 }
 if(file===city){
   if(booking)return 'Hola, Valentina. Me gustaría reservar una cita para micropigmentación capilar en Barcelona ciudad. ¿Qué fechas tienes disponibles?';
   if(label.includes('masculina'))return 'Hola, Valentina. Me gustaría recibir información sobre micropigmentación capilar masculina en Barcelona y solicitar una valoración de efecto densidad o rapado.';
   if(label.includes('rapado'))return 'Hola, Valentina. Quiero valorar la micropigmentación capilar con efecto rapado en Barcelona ciudad. ¿Qué disponibilidad tienes?';
   if(label.includes('fotos'))return 'Hola, Valentina. Quiero enviar fotos para una primera valoración de micropigmentación capilar en Barcelona. ¿Qué vistas necesitas?';
   return 'Hola, Valentina. Me gustaría solicitar una valoración de micropigmentación capilar en Barcelona ciudad. ¿Qué disponibilidad y presupuesto habría para mi caso?';
 }
 if(file===scalp){
   // Mantener las opciones que ya recogen el motivo de la consulta.
   if(original.includes('Me identifico')||/cicatrices|injerto/.test(original))return original;
   if(original.includes('masculina'))return 'Hola, Valentina. Me gustaría recibir información sobre micropigmentación capilar masculina en Granollers y solicitar una valoración personalizada de efecto densidad o rapado.';
   if(original.includes('femenina'))return 'Hola, Valentina. Me gustaría solicitar una valoración personalizada de micropigmentación capilar femenina en Granollers para mejorar visualmente la densidad de mi cabello.';
   if(booking)return original;
   return 'Hola, Valentina. Me gustaría solicitar una valoración de micropigmentación capilar en Granollers y conocer qué técnica sería adecuada para mi caso.';
 }
 const topic=file===woman?'micropigmentación capilar femenina para mejorar visualmente la densidad de mi cabello':'micropigmentación capilar para conocer el presupuesto y el número de sesiones';
 const action=booking?'pedir cita para una valoración de':/fotografías/i.test(label)?'enviar fotografías para una valoración de':'solicitar una valoración personalizada de';
 return 'Hola, Valentina. Me gustaría '+action+' '+topic+'. ¿Podemos consultar disponibilidad?';
}

function contacts(file,h){
 const destinations=new Set();
 return h.replace(/<a [^>]*href="https:\/\/wa\.me\/34624011715\?text=([^"]+)"[^>]*>[\s\S]*?<\/a>/g,(tag,encoded)=>{
   const label=tag.replace(/<[^>]*>/g,'').trim();
   const intent=tag.match(/data-contact-intent="([^"]+)"/)?.[1]||'valuation';
   const original=decodeURIComponent(encoded.replace(/\+/g,' '));
   const next=message(file,intent,label,original);
   const id=intent==='appointment'?'reservar':/recibir más información|informarme sobre|enseñarte mis referencias/.test(next)?'informacion':'valoracion';
   if(!destinations.has(id)&&!tag.includes(' id="')&&!h.includes('id="'+id+'"')){
     tag=tag.replace('<a ','<a id="'+id+'" ');
     destinations.add(id);
   }
   return next===original?tag:tag.replace('?text='+encoded,'?text='+encodeURIComponent(next));
 });
}

function copy(file,h){
 if(!cards[file]&&!questions[file])return h;
 // Mantener sincronizados los textos desplegables y FAQPage, con enlaces solo en el HTML.
 const extra=followUp[file];
 if(extra){
   const [q,next,answer]=extra;
   const start=h.lastIndexOf('<summary>'+q+'</summary>');
   if(start>h.indexOf('<summary>'+q+'</summary>')){
     h=h.slice(0,start)+h.slice(start).replace(/<summary>[^<]+<\/summary><p>.*?<\/p>/,'<summary>'+next+'</summary><p>'+answer+'</p>');
   }
 }
 h=h.replace(/<summary>([^<]+)<\/summary><p>.*?<\/p>/g,(m,q)=>{
   const a=questions[file]?.[q];
   return a?'<summary>'+q+'</summary><p>'+a+'</p>':m;
 });
 for(const [from,to] of places[file]||[])h=h.replaceAll(from,to);
 // Punto de corte silábico para titulares largos junto al vídeo, sin cambiar el tamaño de letra.
 h=h.replace(/<h1>[^<]+<\/h1>/,title=>title.replace(/micropigmen(?=tación|tadas)/i,part=>part+'&shy;'));
 if(scalpPages.includes(file)||frecklePages.includes(file)||file===bcn)h=contacts(file,h);
 if(frecklePages.includes(file)){
   // Las tarifas siguen visibles. Limitar su uso como fragmento de búsqueda.
   h=h.replace(/<p( [^>]*)?>([^<]*(?:<strong>[^<]*<\/strong>)?[^<]*?\d+ €[^<]*)<\/p>/g,
     m=>m.replace(/\d+ €/g,'<span data-nosnippet>$&</span>'));
 }
 if(file===freckles){
   h=h.replace(/<img alt="Pecas hiperrealistas Signature Freckles hechas a mano en Nohuska" loading="lazy"/g,
    '<img alt="Signature Freckles de Valentina: pecas hiperrealistas dibujadas a mano en Nohuska" width="736" height="981" decoding="async" loading="lazy"')
    .replace('decoding="async" loading="lazy"','decoding="async" fetchpriority="high"');
 }
 if(scalpPages.includes(file)||frecklePages.includes(file)){
   const poster=h.match(/<video [^>]+poster="([^"]+)"/)?.[1];
   if(poster&&!h.includes('as="image"'))h=h.replace('</head>','<link rel="preload" as="image" href="'+poster+'" fetchpriority="high">\n</head>');
 }
 return h;
}

const ref=id=>({'@id':id});
const business=ref(base+'#business'), artist=ref(base+'#valentina');
const professional={'@type':'Person',...artist,name:'Valentina',url:base+founder,worksFor:business,
 jobTitle:'Fundadora de Nohuska Beauty Lab y especialista en micropigmentación',
 knowsAbout:['Micropigmentación capilar','Densidad capilar femenina','Efecto rapado','Micropigmentación de cejas','Micropigmentación de labios','Micropigmentación de pecas hiperrealistas','Signature Freckles con técnica manual Handpoke']};
const topics=[scalp,freckles].map(f=>ref(base+f+'#service'));
const females=scalp+'#capilar-femenino', males=scalp+'#capilar-masculino', scars=scalp+'#cicatrices-injerto';
const area=[{'@type':'City',name:'Granollers'},{'@type':'AdministrativeArea',name:'Vallès Oriental'},{'@type':'City',name:'Barcelona'}];
const images=[
 [10,freckles+'#service','caso-micropigmentacion-pecas-nohuska-20261021.jpg','Signature Freckles · Pecas hiperrealistas a mano'],
 [13,females,'capilar-mujer-antes-despues-2.jpg','Antes y después de densidad femenina en la raya y zona frontal'],
 [14,females,'capilar-mujer-antes-despues-1.jpg','Densidad en entradas femeninas: después arriba y antes abajo'],
 [15,scars,'capilar-cicatriz-antes-despues.jpg','Camuflaje de cicatriz capilar en la nuca'],
 [16,males,'capilar-hombre-antes-despues.jpg','Micropigmentación capilar masculina con efecto rapado']
].map(([number,service,src,caption])=>{
 const contentUrl=base+'assets/rediseno/img/'+src;
 return {'@type':'ImageObject','@id':contentUrl,contentUrl,url:base+gallery+number,creator:artist,about:ref(base+service),caption};
});

// El catálogo se lee de la carta oficial para no mantener una segunda tabla de tarifas.
function catalogue(html){
 const entries=[...html.split('id="carta"').pop().matchAll(/<span class="name">([^<]+)<\/span>\s*<span class="amount">(Desde )?([\d.]+) €<\/span>/g)];
 const ids=['entradas','coronilla','densidad','completa','femenina','mantenimiento','cicatrices','fue','fut','injerto'];
 if(entries.length!==ids.length)throw Error('Revisar la carta capilar antes de generar el catálogo');
 const itemListElement=entries.map(([,name,from,value],i)=>{
   const price=Number(value.replaceAll('.','')).toFixed(2);
   const item=i===4?females:i>=6?scars:scalp+'#service';
   const amount=from?{priceSpecification:{'@type':'PriceSpecification',minPrice:price,priceCurrency:'EUR'}}:{price,priceCurrency:'EUR'};
   return {'@type':'Offer','@id':base+scalp+'#oferta-'+ids[i],name,...amount,url:base+scalp+'#carta',seller:business,itemOffered:ref(base+item)};
 });
 return {'@type':'OfferCatalog','@id':base+scalp+'#catalogo',name:'Micropigmentación capilar',url:base+scalp,itemListElement};
}

const ca=text=>({'@language':'ca','@value':text});
function enrich(url,nodes,web,html){
 const file=url.slice(base.length)||'index.html';
 const hair=scalpPages.includes(file), spots=frecklePages.includes(file);
 const find=type=>nodes.find(n=>n['@type']===type);
 const relate=(...urls)=>{
   web.relatedLink=[...new Set([].concat(web.relatedLink||[],urls.map(f=>base+f)))].filter(x=>x!==url);
 };
 const mention=(...things)=>{web.mentions=[].concat(web.mentions||[],things)};
 if(!hair&&!spots&&![bcn,valles,facial,men,'index.html','valentina.html','resultados.html'].includes(file))return;
 const faq=find('FAQPage');
 if(faq){
   for(const q of faq.mainEntity){
     const markup=questions[file]?.[q.name];
     if(markup)q.acceptedAnswer.text=markup.replace(/<[^>]+>/g,'');
   }
   if(followUp[file]){
     const [,name,answer]=followUp[file];
     faq.mainEntity.push({'@type':'Question',name,acceptedAnswer:{'@type':'Answer',text:answer.replace(/<[^>]+>/g,'')}});
   }
 }
 if(file==='index.html'){
   const salon=nodes.find(x=>x['@id']===business['@id']);
   salon.founder={...salon.founder,...professional};
   const row=salon.hasOfferCatalog.itemListElement.find(c=>c.url===base+scalp);
   row['@id']=base+scalp+'#catalogo';
   mention(...topics);
   return;
 }
 if(file==='valentina.html'){
   web.mainEntity={...web.mainEntity,...professional};
   mention(...topics);relate(scalp,woman,freckles);return;
 }
 if(file==='resultados.html'){
   for(const e of find('ItemList').itemListElement){
     const photo=images.find(x=>x.url===e.url);
     if(photo&&photo.contentUrl===e.item?.contentUrl)Object.assign(e.item,photo);
   }
   relate(freckles,scalp,woman);return;
 }
 if(file===men){mention(ref(base+males));relate(males);return;}
 if(file===facial){relate(freckles,gallery+10);return;}
 if(file===bcn||file===valles){
   mention(...topics);relate(...(file===bcn?[city,sun]:[scalp,region]));
   if(file===bcn)Object.assign(find('Service'),{name:'Micropigmentación en Barcelona y Granollers',description:web.description});
   return;
 }
 const person=find('Person');
 if(person)Object.assign(person,professional);else nodes.push({...professional});
 const main=find('Service'), article=find('Article'), activeTopic=topics[hair?0:1];
 const photo=images[hair?(file===woman?1:2):0];
 web.primaryImageOfPage=photo;
 web.dateModified='2026-12-14';
 const bc=find('BreadcrumbList');
 if(bc&&places[file])for(const entry of bc.itemListElement){
   for(const [from,to] of places[file])if(entry.name===from)entry.name=to;
 }
 if(article){
   article.about=file===woman?ref(base+females):activeTopic;
   article.image=photo;article.dateModified=web.dateModified;
   article.description=web.description;
   if(file===makeup)article.headline='Cómo pintarse pecas de aspecto natural';
   web.mainEntity=ref(article['@id']);
 }
 if(hair)relate(scalp,city,woman,plan,gallery+13,gallery+16);
 else relate(freckles,sun,makeup,care,gallery+10);
 relate(founder);
 if(file===looks||article||!main){mention(activeTopic,artist);return;}
 web.mainEntity=ref(main['@id']);
 main.description=web.description;
 main.image=photo.contentUrl;
 main.provider=[business,artist];
 main.availableChannel={'@type':'ServiceChannel',serviceUrl:url+'#valoracion',serviceLocation:business};
 if([scalp,city,sun,freckles,visit].includes(file)){
   const existing=[].concat(main.areaServed||[]).filter(a=>a.name&&a.name!=='Barcelona');
   main.areaServed=[...new Map([...existing,...area].map(a=>[a.name,a])).values()];
 }
 if(hair){
   main.name='Micropigmentación capilar en '+(file===city?'Barcelona':'Granollers');
   main.alternateName=[...(main.alternateName||[]),ca('Micropigmentació capil·lar'),'Scalp micropigmentation'];
   main.isRelatedTo=[females,males,scars].map(x=>ref(base+x));
   if(file===scalp){
     main.hasOfferCatalog=catalogue(html);
     for(const [target,name,description,image] of [
       [females,'Micropigmentación capilar femenina','Efecto visual de densidad entre el cabello existente en raya, entradas o coronilla. Se valora sin rapar, también con pelo largo.',images[1]],
       [males,'Micropigmentación capilar masculina','Efecto rapado con diseño de línea frontal o densidad entre el cabello existente, según valoración.',images[4]],
       [scars,'Camuflaje de cicatrices e injerto capilar','Valoración estética individual de cicatrices capilares y densidad después de un injerto.',images[3]]
     ])nodes.push({'@type':'Service','@id':base+target,url:base+target,name,description,provider:[business,artist],areaServed:area,image:image.contentUrl,isRelatedTo:activeTopic});
   }else mention(activeTopic);
 }else{
   if(file===sun)main.name='Micropigmentación de pecas en Barcelona';
   main.alternateName=[...new Set([].concat(main.alternateName||[],'Signature Freckles','Pecas semipermanentes efecto Sun-Kissed','Freckle tattoo','Sun-kissed freckles',ca('Micropigmentació de pigues'),ca('Pigues semipermanents')))];
   if(file!==freckles)main.isRelatedTo=activeTopic;
 }
}
module.exports={cards,copy,enrich};
