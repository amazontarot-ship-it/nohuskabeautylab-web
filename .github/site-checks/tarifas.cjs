'use strict';
// Barcelona 2027 · Granollers sin cambios. Cada importe se aprueba por sede, sin herencia.
// El formato de la referencia y el texto común de cada modalidad no son tarifas.
const cartas = {
  'mantenimiento-cejas': { granollers: '10 €', barcelona: '15 €', intent: 'appointment', name: "Mantenimiento de cejas con depilación",
    text: "Hola, Nohuska. Me interesa Cejas · Mantenimiento de cejas con depilación {tarifa} en {ciudad}. Quisiera pedir cita. ¿Qué disponibilidad tenéis?" },
  'diseno-cejas': { granollers: '15 €', barcelona: '20 €', intent: 'appointment', name: "Diseño de cejas personalizado con depilación",
    text: "Hola, Nohuska. Me interesa Cejas · Diseño de cejas personalizado con depilación {tarifa} en {ciudad}. Quisiera pedir cita. ¿Qué disponibilidad tenéis?" },
  'tinte-hibrido': { granollers: '35 €', barcelona: '35 €', intent: 'appointment', name: "Tinte híbrido de cejas con visagismo",
    text: "Hola, Nohuska. Me interesa Cejas · Tinte híbrido de cejas con visagismo {tarifa} en {ciudad}. Quisiera pedir cita. ¿Qué disponibilidad tenéis?" },
  'laminado-sin-tinte': { granollers: '45 €', barcelona: '55 €', intent: 'appointment', name: "Laminado de cejas sin tinte",
    text: "Hola, Nohuska. Me gustaría reservar un laminado de cejas sin tinte con visagismo, diseño y depilación por {importe} en {sede}. ¿Qué disponibilidad tenéis?" },
  'natural-brow-con-tinte': { granollers: '55 €', barcelona: '69 €', intent: 'appointment', name: "Natural Brow™",
    text: "Hola, Nohuska. Me gustaría reservar Natural Brow™ con visagismo, diseño, depilación, laminado y tinte híbrido por {importe} en {sede}. ¿Qué disponibilidad tenéis?" },
  'microblading': { granollers: '257 €', barcelona: '279 €', intent: 'appointment', name: "Microblading",
    text: "Hola, Nohuska. Me interesa Cejas · Microblading {tarifa} en {ciudad}. Quisiera pedir cita. ¿Qué disponibilidad tenéis?" },
  'nanoblading': { granollers: '277 €', barcelona: '319 €', intent: 'appointment', name: "Nanoblading",
    text: "Hola, Nohuska. Me interesa Cejas · Nanoblading {tarifa} en {ciudad}. Quisiera pedir cita. ¿Qué disponibilidad tenéis?" },
  'powder-brows': { granollers: '287 €', barcelona: '289 €', intent: 'appointment', name: "Powder Brows",
    text: "Hola, Nohuska. Me interesa Cejas · Powder Brows {tarifa} en {ciudad}. Quisiera pedir cita. ¿Qué disponibilidad tenéis?" },
  'tecnica-mixta': { granollers: '327 €', barcelona: '339 €', intent: 'appointment', name: "Técnica mixta",
    text: "Hola, Nohuska. Me interesa Cejas · Técnica mixta {tarifa} en {ciudad}. Quisiera pedir cita. ¿Qué disponibilidad tenéis?" },
  'correccion': { granollers: 'Desde 350 €', barcelona: 'Desde 375 €', intent: 'valuation', name: "Corrección de trabajos antiguos",
    text: "Hola, Nohuska. Me interesa Cejas · Corrección de trabajos antiguos {tarifa} en {ciudad}. Quisiera solicitar una valoración previa. ¿Qué disponibilidad tenéis?" },
  'repaso-nohuska': { granollers: '50 €', barcelona: '80 €', intent: 'appointment', name: "Repaso a las 6-8 semanas",
    text: "Hola, Nohuska. Me interesa Cejas · Repaso a las 6-8 semanas {tarifa} en {ciudad}. Quisiera pedir cita. ¿Qué disponibilidad tenéis?" },
  'retoque-anual-cejas': { granollers: '177 €', barcelona: '177 €', intent: 'appointment', name: "Retoque anual",
    text: "Hola, Nohuska. Me interesa Cejas · Retoque anual {tarifa} en {ciudad}. Quisiera pedir cita. ¿Qué disponibilidad tenéis?" },
  'valoracion-cejas': { granollers: 'Gratis', barcelona: 'Gratis', intent: 'valuation', name: "Valoración personalizada",
    text: "Hola, Nohuska. Me interesa Cejas · Valoración personalizada de cejas {tarifa} en {ciudad}. ¿Podéis orientarme y decirme qué días tenéis disponibles?" },
  'tinte-pestanas': { granollers: '10 €', barcelona: '20 €', intent: 'appointment', name: "Tinte de pestañas",
    text: "Hola, Nohuska. Me interesa Tinte de pestañas sin lifting {tarifa} en {ciudad}. Quisiera pedir cita. ¿Qué disponibilidad tenéis?" },
  'lifting-sin-tinte': { granollers: '45 €', barcelona: '49 €', intent: 'appointment', name: "Lifting coreano sin tinte",
    text: "Hola, Nohuska. Me interesa Lifting coreano sin tinte {tarifa} en {ciudad}. Quisiera pedir cita. ¿Qué disponibilidad tenéis?" },
  'lifting-con-tinte': { granollers: '55 €', barcelona: '59 €', intent: 'appointment', name: "Lifting coreano con tinte vegano",
    text: "Hola, Nohuska. Me interesa Lifting coreano con tinte vegano {tarifa} en {ciudad}. Quisiera pedir cita. ¿Qué disponibilidad tenéis?" },
  'korean-gaze': { granollers: '85 €', barcelona: '105 €', intent: 'appointment', name: "Korean Gaze™",
    text: "Hola, Nohuska. Me interesa Korean Gaze™ (Natural Brow™ y lifting coreano con tinte vegano) {tarifa} en {ciudad}. Quisiera pedir cita. ¿Qué disponibilidad tenéis?" },
  'primera-puesta': { granollers: '55 €', barcelona: '65 €', intent: 'appointment', name: "Primera puesta pelo a pelo o volumen",
    text: "Hola, Nohuska. Me interesa Primera puesta pelo a pelo o volumen {tarifa} en {ciudad}. Quisiera pedir cita. ¿Qué disponibilidad tenéis?" },
  'relleno': { granollers: '35 €', barcelona: '40 €', intent: 'appointment', name: "Relleno",
    text: "Hola, Nohuska. Me interesa Relleno de extensiones de pestañas {tarifa} en {ciudad}. Quisiera pedir cita. ¿Qué disponibilidad tenéis?" },
  'lip-blush': { granollers: '285 €', barcelona: '299 €', intent: 'appointment', name: "Lip Blush · Candy Lips · Powder Lips",
    text: "Hola, Nohuska. Me interesa Lip Blush · Candy Lips · Powder Lips {tarifa} en {ciudad}. Quisiera pedir cita. ¿Qué disponibilidad tenéis?" },
  'labios-3d': { granollers: '325 €', barcelona: '325 €', intent: 'appointment', name: "Labios 3D",
    text: "Hola, Nohuska. Me interesa Labios 3D {tarifa} en {ciudad}. Quisiera pedir cita. ¿Qué disponibilidad tenéis?" },
  'dark-lips': { granollers: 'Desde 350 €', barcelona: 'Desde 350 €', intent: 'valuation', name: "Dark Lips · Neutralización",
    text: "Hola, Nohuska. Me interesa Dark Lips · Neutralización {tarifa} en {ciudad}. Quisiera solicitar una valoración previa. ¿Qué disponibilidad tenéis?" },
  'repaso-labios': { granollers: '60 €', barcelona: '60 €', intent: 'appointment', name: "Repaso a las 6-8 semanas",
    text: "Hola, Nohuska. Me interesa Repaso de labios a las 6-8 semanas {tarifa} en {ciudad}. Quisiera pedir cita. ¿Qué disponibilidad tenéis?" },
  'neutralizacion-adicional': { granollers: '150 €', barcelona: '150 €', intent: 'appointment', name: "Sesión adicional de neutralización",
    text: "Hola, Nohuska. Me interesa Sesión adicional de neutralización de labios {tarifa} en {ciudad}. Quisiera pedir cita. ¿Qué disponibilidad tenéis?" },
  'retoque-anual-labios': { granollers: '175 €', barcelona: '175 €', intent: 'appointment', name: "Retoque anual de labios",
    text: "Hola, Nohuska. Me interesa Retoque anual de labios {tarifa} en {ciudad}. Quisiera pedir cita. ¿Qué disponibilidad tenéis?" },
  'valoracion-labios': { granollers: 'Gratis', barcelona: 'Gratis', intent: 'valuation', name: "Valoración personalizada",
    text: "Hola, Nohuska. Me interesa Valoración personalizada de labios {tarifa} en {ciudad}. ¿Podéis orientarme y decirme qué días tenéis disponibles?" },
  'hydra-lips': { granollers: '55 €', barcelona: '55 €', intent: 'appointment', name: "Hydra Lips",
    text: "Hola, Nohuska. Me interesa Hydra Lips {tarifa} en {ciudad}. Quisiera pedir cita. ¿Qué disponibilidad tenéis?" },
  'hydra-lips-color': { granollers: '65 €', barcelona: '65 €', intent: 'appointment', name: "Hydra Lips Color",
    text: "Hola, Nohuska. Me interesa Hydra Lips Color {tarifa} en {ciudad}. Quisiera pedir cita. ¿Qué disponibilidad tenéis?" },
  'bono-hydra-lips': { granollers: '145 €', barcelona: '145 €', intent: 'appointment', name: "Bono Hydra Lips · 3 sesiones",
    text: "Hola, Nohuska. Me interesa Bono Hydra Lips · 3 sesiones {tarifa} en {ciudad}. Quisiera pedir cita. ¿Qué disponibilidad tenéis?" },
  'bono-hydra-lips-color': { granollers: '175 €', barcelona: '175 €', intent: 'appointment', name: "Bono Hydra Lips Color · 3 sesiones",
    text: "Hola, Nohuska. Me interesa Bono Hydra Lips Color · 3 sesiones {tarifa} en {ciudad}. Quisiera pedir cita. ¿Qué disponibilidad tenéis?" },
  'signature-freckles': { granollers: 'Desde 190 €', barcelona: 'Desde 219 €', intent: 'valuation', name: "Signature Freckles · pecas",
    text: "Hola, Nohuska Beauty Lab. Me interesa Signature Freckles · Pecas de autor {tarifa} en {ciudad}. Quisiera una valoración gratuita. ¿Qué disponibilidad tenéis?" },
  'blush': { granollers: 'Desde 297 €', barcelona: 'Desde 325 €', intent: 'valuation', name: "Micropigmentación Blush",
    text: "Hola, Nohuska. Me interesa Micropigmentación Blush {tarifa} en {ciudad}. Quisiera solicitar una valoración previa. ¿Qué disponibilidad tenéis?" },
  'contouring': { granollers: 'Desde 350 €', barcelona: 'Desde 375 €', intent: 'valuation', name: "Facial Contouring",
    text: "Hola, Nohuska. Me interesa Facial Contouring {tarifa} en {ciudad}. Quisiera solicitar una valoración previa. ¿Qué disponibilidad tenéis?" },
  'ojeras': { granollers: 'Desde 297 €', barcelona: 'Desde 325 €', intent: 'valuation', name: "Camuflaje de ojeras",
    text: "Hola, Nohuska. Me interesa Camuflaje de ojeras {tarifa} en {ciudad}. Quisiera solicitar una valoración previa. ¿Qué disponibilidad tenéis?" },
  'lunar': { granollers: '65 €', barcelona: '69 €', intent: 'appointment', name: "Lunar de la suerte · Beauty Spot",
    text: "Hola, Nohuska Beauty Lab. Me interesa Lunar de la suerte · Beauty Spot {tarifa} en {ciudad}. Quisiera pedir cita. ¿Qué disponibilidad tenéis?" },
  'pack-duo': { granollers: '110 €', barcelona: '119 €', intent: 'appointment', name: "Pack Dúo · 2 lunares",
    text: "Hola, Nohuska Beauty Lab. Me interesa Pack Dúo · 2 lunares {tarifa} en {ciudad}. Quisiera pedir cita. ¿Qué disponibilidad tenéis?" },
  'pack-fortuna': { granollers: '150 €', barcelona: '159 €', intent: 'appointment', name: "Pack Fortuna · 3 lunares",
    text: "Hola, Nohuska Beauty Lab. Me interesa Pack Fortuna · 3 lunares {tarifa} en {ciudad}. Quisiera pedir cita. ¿Qué disponibilidad tenéis?" },
  'valoracion-facial': { granollers: 'Gratis', barcelona: 'Gratis', intent: 'valuation', name: "Valoración personalizada",
    text: "Hola, Nohuska. Me interesa Valoración de micropigmentación facial {tarifa} en {ciudad}. ¿Podéis orientarme y decirme qué días tenéis disponibles?" },
  'kbeauty': { granollers: '50 €', barcelona: '85 €', intent: 'appointment', name: "K-Beauty Luxury Facial · Higiene facial vegana",
    text: "Hola, Nohuska. Me interesa K-Beauty Luxury Facial · Higiene facial vegana {tarifa} en {ciudad}. Quisiera pedir cita. ¿Qué disponibilidad tenéis?" },
  'silk-skin-ritual-complemento': { granollers: '+15 €', barcelona: '+15 €', intent: 'appointment', name: "Dermaplaning · Complemento K-Beauty",
    text: "Hola, Nohuska. Me interesa Dermaplaning como complemento de K-Beauty Luxury Facial {tarifa} en {ciudad}. Quisiera pedir cita. ¿Qué disponibilidad tenéis?" },
  'silk-skin-ritual': { granollers: '65 €', barcelona: '100 €', intent: 'appointment', name: "K-Beauty + Dermaplaning · Silk Skin Ritual",
    text: "Hola, Nohuska. Me interesa K-Beauty + Dermaplaning · Silk Skin Ritual {tarifa} en {ciudad}. Quisiera pedir cita. ¿Qué disponibilidad tenéis?" },
  'dermapen-facial': { granollers: '85 €', barcelona: '95 €', intent: 'valuation', name: "Dermapen facial",
    text: "Hola, Nohuska. Me interesa Dermapen facial {tarifa} en {ciudad}. Quisiera solicitar una valoración previa. ¿Qué disponibilidad tenéis?" },
  'dermapen-cuello': { granollers: '105 €', barcelona: '115 €', intent: 'valuation', name: "Dermapen · Face & Neck",
    text: "Hola, Nohuska. Me interesa Dermapen · Face & Neck (rostro y cuello) {tarifa} en {ciudad}. Quisiera solicitar una valoración previa. ¿Qué disponibilidad tenéis?" },
  'dermapen-escote': { granollers: '125 €', barcelona: '125 €', intent: 'valuation', name: "Dermapen · Rostro, cuello y escote",
    text: "Hola, Nohuska. Me interesa Dermapen · Rostro, cuello y escote {tarifa} en {ciudad}. Quisiera solicitar una valoración previa. ¿Qué disponibilidad tenéis?" },
  'dermapen-3': { granollers: '225 €', barcelona: '255 €', intent: 'valuation', name: "Bono Dermapen · 3 sesiones",
    text: "Hola, Nohuska. Me interesa Bono Dermapen · 3 sesiones {tarifa} en {ciudad}. Quisiera solicitar una valoración previa. ¿Qué disponibilidad tenéis?" },
  'dermapen-5': { granollers: '350 €', barcelona: '395 €', intent: 'valuation', name: "Bono Dermapen · 5 sesiones",
    text: "Hola, Nohuska. Me interesa Bono Dermapen · 5 sesiones {tarifa} en {ciudad}. Quisiera solicitar una valoración previa. ¿Qué disponibilidad tenéis?" },
  'skin-consulting': { granollers: '35 €', barcelona: '35 €', intent: 'appointment', name: "K-Beauty Skin Consulting · Rutina coreana personalizada",
    text: "Hola, Nohuska. Me interesa K-Beauty Skin Consulting · Rutina coreana personalizada {tarifa} en {ciudad}. Quisiera pedir cita. ¿Qué disponibilidad tenéis?" },
  'valoracion-piel': { granollers: 'Gratis', barcelona: 'Gratis', intent: 'valuation', name: "Valoración personalizada de la piel",
    text: "Hola, Nohuska. Me interesa Valoración personalizada de la piel {tarifa} en {ciudad}. ¿Podéis orientarme y decirme qué días tenéis disponibles?" },
  'luxury-skin-journey': { granollers: '135 €', barcelona: '179 €', intent: 'valuation', name: "Nohuska · Luxury Skin Journey",
    text: "Hola, Nohuska. Me interesa Nohuska · Luxury Skin Journey {tarifa} en {ciudad}. Quisiera solicitar una valoración previa. ¿Qué disponibilidad tenéis?" },
  'diamond-skin-journey': { granollers: '297 €', barcelona: '359 €', intent: 'valuation', name: "Nohuska · Diamond Skin Journey",
    text: "Hola, Nohuska. Me interesa Nohuska · Diamond Skin Journey {tarifa} en {ciudad}. Quisiera solicitar una valoración previa. ¿Qué disponibilidad tenéis?" },
  'capilar-entradas': { granollers: '450 €', barcelona: '540 €', intent: 'valuation', name: "Entradas",
    text: "Hola, Nohuska. Me gustaría solicitar una valoración gratuita de micropigmentación capilar en {ciudad} para Entradas {tarifa} en total, con las tres sesiones incluidas. ¿Qué disponibilidad tenéis?" },
  'capilar-coronilla': { granollers: 'Desde 650 €', barcelona: 'Desde 720 €', intent: 'valuation', name: "Coronilla",
    text: "Hola, Nohuska. Me gustaría solicitar una valoración gratuita de micropigmentación capilar en {ciudad} para Coronilla {tarifa}. ¿Qué disponibilidad tenéis?" },
  'capilar-densidad': { granollers: 'Desde 550 €', barcelona: 'Desde 590 €', intent: 'valuation', name: "Densidad capilar localizada",
    text: "Hola, Nohuska. Me gustaría solicitar una valoración gratuita de micropigmentación capilar en {ciudad} para Densidad capilar localizada {tarifa}. ¿Qué disponibilidad tenéis?" },
  'capilar-completa': { granollers: 'Desde 1.200 €', barcelona: 'Desde 1.290 €', intent: 'valuation', name: "Micropigmentación capilar completa",
    text: "Hola, Nohuska. Me gustaría solicitar una valoración gratuita de micropigmentación capilar en {ciudad} para Micropigmentación capilar completa {tarifa} con efecto rapado. ¿Qué disponibilidad tenéis?" },
  'capilar-femenino': { granollers: 'Desde 750 €', barcelona: 'Desde 790 €', intent: 'valuation', name: "Densidad capilar femenina",
    text: "Hola, Nohuska. Me gustaría solicitar una valoración gratuita de micropigmentación capilar en {ciudad} para Densidad capilar femenina {tarifa}. ¿Qué disponibilidad tenéis?" },
  'capilar-mantenimiento': { granollers: 'Desde 250 €', barcelona: 'Desde 275 €', intent: 'valuation', name: "Mantenimiento anual",
    text: "Hola, Nohuska. Me gustaría solicitar una valoración gratuita de micropigmentación capilar en {ciudad} para Mantenimiento anual {tarifa}. ¿Qué disponibilidad tenéis?" },
  'cicatrices-localizadas': { granollers: 'Desde 297 €', barcelona: 'Desde 325 €', intent: 'valuation', name: "Camuflaje de cicatrices localizadas",
    text: "Hola, Nohuska. Me gustaría solicitar una valoración gratuita de micropigmentación capilar en {ciudad} para Camuflaje de cicatrices localizadas {tarifa}. ¿Qué disponibilidad tenéis?" },
  'cicatrices-fue': { granollers: 'Desde 397 €', barcelona: 'Desde 425 €', intent: 'valuation', name: "Camuflaje de cicatrices FUE",
    text: "Hola, Nohuska. Me gustaría solicitar una valoración gratuita de micropigmentación capilar en {ciudad} para Camuflaje de cicatrices FUE {tarifa}. ¿Qué disponibilidad tenéis?" },
  'cicatrices-fut': { granollers: 'Desde 497 €', barcelona: 'Desde 525 €', intent: 'valuation', name: "Camuflaje de cicatriz FUT/FUSS",
    text: "Hola, Nohuska. Me gustaría solicitar una valoración gratuita de micropigmentación capilar en {ciudad} para Camuflaje de cicatriz FUT/FUSS {tarifa}. ¿Qué disponibilidad tenéis?" },
  'densificacion-injerto': { granollers: 'Desde 597 €', barcelona: 'Desde 650 €', intent: 'valuation', name: "Densificación después de injerto capilar",
    text: "Hola, Nohuska. Me gustaría solicitar una valoración gratuita de micropigmentación capilar en {ciudad} para Densificación después de injerto capilar {tarifa}. ¿Qué disponibilidad tenéis?" },
  'valoracion-capilar': { granollers: 'Gratis', barcelona: 'Gratis', intent: 'valuation', name: "Valoración capilar personalizada",
    text: "Hola, Nohuska. Me gustaría solicitar una valoración gratuita de micropigmentación capilar en {ciudad} {tarifa} y conocer el presupuesto para mi caso. ¿Qué disponibilidad tenéis?" },
  'men-mantenimiento': { granollers: '15 €', barcelona: '15 €', intent: 'appointment', name: "Mantenimiento de cejas masculino",
    text: "Hola, Nohuska. Me interesa Nohuska Men · Mantenimiento de cejas masculino {tarifa} en {ciudad}. Quisiera pedir cita. ¿Qué disponibilidad tenéis?" },
  'men-premium': { granollers: '25 €', barcelona: '29 €', intent: 'appointment', name: "Diseño de cejas masculino Premium",
    text: "Hola, Nohuska. Me interesa Nohuska Men · Diseño de cejas masculino Premium {tarifa} en {ciudad}. Quisiera pedir cita. ¿Qué disponibilidad tenéis?" },
  'men-laminado': { granollers: '45 €', barcelona: '49 €', intent: 'appointment', name: "Laminado de cejas masculino",
    text: "Hola, Nohuska. Me interesa Nohuska Men · Laminado de cejas masculino sin tinte {tarifa} en {ciudad}. Quisiera pedir cita. ¿Qué disponibilidad tenéis?" },
  'men-natural-brow': { granollers: '55 €', barcelona: '59 €', intent: 'appointment', name: "Laminado con tinte híbrido",
    text: "Hola, Nohuska. Me interesa Nohuska Men · Laminado masculino con tinte híbrido {tarifa} en {ciudad}. Quisiera pedir cita. ¿Qué disponibilidad tenéis?" },
  'men-bigote': { granollers: '49 €', barcelona: '49 €', intent: 'appointment', name: "Laminado o alisado de bigote",
    text: "Hola, Nohuska. Me interesa Nohuska Men · Laminado o alisado de bigote {tarifa} en {ciudad}. Quisiera pedir cita. ¿Qué disponibilidad tenéis?" },
  'men-facial': { granollers: '50 €', barcelona: '85 €', intent: 'appointment', name: "K-Beauty Luxury Facial",
    text: "Hola, Nohuska. Me interesa Nohuska Men · K-Beauty Luxury Facial {tarifa} en {ciudad}. Quisiera pedir cita. ¿Qué disponibilidad tenéis?" },
  'men-microblading': { granollers: '257 €', barcelona: '279 €', intent: 'appointment', name: "Microblading",
    text: "Hola, Nohuska. Me interesa Nohuska Men · Microblading {tarifa} en {ciudad}. Quisiera pedir cita. ¿Qué disponibilidad tenéis?" },
  'men-nanoblading': { granollers: '277 €', barcelona: '319 €', intent: 'appointment', name: "Nanoblading",
    text: "Hola, Nohuska. Me interesa Nohuska Men · Nanoblading {tarifa} en {ciudad}. Quisiera pedir cita. ¿Qué disponibilidad tenéis?" },
  'men-powder-brows': { granollers: '287 €', barcelona: '289 €', intent: 'appointment', name: "Powder Brows",
    text: "Hola, Nohuska. Me interesa Nohuska Men · Powder Brows {tarifa} en {ciudad}. Quisiera pedir cita. ¿Qué disponibilidad tenéis?" },
  'men-tecnica-mixta': { granollers: '327 €', barcelona: '339 €', intent: 'appointment', name: "Técnica mixta",
    text: "Hola, Nohuska. Me interesa Nohuska Men · Técnica mixta {tarifa} en {ciudad}. Quisiera pedir cita. ¿Qué disponibilidad tenéis?" },
  'men-correccion': { granollers: 'Desde 350 €', barcelona: 'Desde 375 €', intent: 'valuation', name: "Corrección de trabajos antiguos",
    text: "Hola, Nohuska. Me interesa Nohuska Men · Corrección de trabajos antiguos {tarifa} en {ciudad}. Quisiera solicitar una valoración previa. ¿Qué disponibilidad tenéis?" },
  'men-repaso': { granollers: '50 €', barcelona: '80 €', intent: 'appointment', name: "Repaso a las 6–8 semanas",
    text: "Hola, Nohuska. Me interesa Nohuska Men · Repaso a las 6–8 semanas {tarifa} en {ciudad}. Quisiera pedir cita. ¿Qué disponibilidad tenéis?" },
  'men-retoque': { granollers: '177 €', barcelona: '177 €', intent: 'appointment', name: "Retoque anual",
    text: "Hola, Nohuska. Me interesa Nohuska Men · Retoque anual {tarifa} en {ciudad}. Quisiera pedir cita. ¿Qué disponibilidad tenéis?" },
  'men-essential': { granollers: '72 €', barcelona: '99 €', intent: 'appointment', name: "Men Essential",
    text: "Hola, Nohuska. Me interesa Nohuska Men · Men Essential {tarifa} en {ciudad}. Quisiera pedir cita. ¿Qué disponibilidad tenéis?" },
  'men-signature': { granollers: '90 €', barcelona: '115 €', intent: 'appointment', name: "Men Signature",
    text: "Hola, Nohuska. Me interesa Nohuska Men · Men Signature {tarifa} en {ciudad}. Quisiera pedir cita. ¿Qué disponibilidad tenéis?" },
  'men-total': { granollers: '137 €', barcelona: '159 €', intent: 'appointment', name: "Men Total",
    text: "Hola, Nohuska. Me interesa Nohuska Men · Men Total {tarifa} en {ciudad}. Quisiera pedir cita. ¿Qué disponibilidad tenéis?" },
  'men-diamond': { granollers: '177 €', barcelona: '209 €', intent: 'valuation', name: "Men Diamond",
    text: "Hola, Nohuska. Me interesa Nohuska Men · Men Diamond {tarifa} en {ciudad}. Quisiera solicitar una valoración previa. ¿Qué disponibilidad tenéis?" },
  'diamond-touch': { granollers: '55 €', barcelona: '45 €', intent: 'appointment', name: "Diamond Touch",
    text: "Hola, Nohuska. Me interesa Nohuska Smile · Diamond Touch · 1 gema {tarifa} en {ciudad}. Quisiera pedir cita. ¿Qué disponibilidad tenéis?" },
  'diamond-duo': { granollers: '80 €', barcelona: '65 €', intent: 'appointment', name: "Diamond Duo",
    text: "Hola, Nohuska. Me interesa Nohuska Smile · Diamond Duo · 2 gemas {tarifa} en {ciudad}. Quisiera pedir cita. ¿Qué disponibilidad tenéis?" },
  'diamond-trio': { granollers: '105 €', barcelona: '85 €', intent: 'appointment', name: "Diamond Trio",
    text: "Hola, Nohuska. Me interesa Nohuska Smile · Diamond Trio · 3 gemas {tarifa} en {ciudad}. Quisiera pedir cita. ¿Qué disponibilidad tenéis?" },
  'diamond-quartet': { granollers: '125 €', barcelona: '105 €', intent: 'appointment', name: "Diamond Quartet",
    text: "Hola, Nohuska. Me interesa Nohuska Smile · Diamond Quartet · 4 gemas {tarifa} en {ciudad}. Quisiera pedir cita. ¿Qué disponibilidad tenéis?" },
  'fantasy-gem': { granollers: '65 €', barcelona: '55 €', intent: 'appointment', name: "Fantasy Gem",
    text: "Hola, Nohuska. Me interesa Nohuska Smile · Fantasy Gem · Gema con forma {tarifa} en {ciudad}. Quisiera pedir cita. ¿Qué disponibilidad tenéis?" },
  'vampire-smile': { granollers: '85 €', barcelona: '85 €', intent: 'appointment', name: "Vampire Smile",
    text: "Hola, Nohuska. Me interesa Nohuska Smile · Vampire Smile · 2 colmillos {tarifa} en {ciudad}. Quisiera pedir cita. ¿Qué disponibilidad tenéis?" },
  'butterfly': { granollers: '95 €', barcelona: '85 €', intent: 'appointment', name: "Butterfly",
    text: "Hola, Nohuska. Me interesa Nohuska Smile · Butterfly · Diseño mariposa {tarifa} en {ciudad}. Quisiera pedir cita. ¿Qué disponibilidad tenéis?" },
  'diamond-constellation': { granollers: 'Desde 125 €', barcelona: 'Desde 125 €', intent: 'valuation', name: "Diamond Constellation",
    text: "Hola, Nohuska. Me interesa Nohuska Smile · Diamond Constellation · Composición de gemas {tarifa} en {ciudad}. Quisiera solicitar una valoración previa. ¿Qué disponibilidad tenéis?" },
  'signature-smile': { granollers: 'Tras valoración', barcelona: 'Tras valoración', intent: 'valuation', name: "Signature Smile",
    text: "Hola, Nohuska. Me interesa Nohuska Smile · Signature Smile · Diseño exclusivo en {ciudad}. Quisiera solicitar una valoración previa. ¿Qué disponibilidad tenéis?" }
};
// La retirada tiene reserva y tarifa propias en la FAQ, fuera de las 87 filas de la carta.
const adicionales={
  'retirada-extensiones':{granollers:'15 €',barcelona:'20 €',intent:'appointment',name:'Retirada de extensiones',
    text:'Hola, Nohuska. Quiero reservar Retirada de extensiones · {importe} en {ciudad}. ¿Qué disponibilidad tenéis?'}
};
const codigos=Object.freeze(Object.keys(cartas));
const codigosAdicionales=Object.freeze(Object.keys(adicionales));
function tarifa(city,code){
  const row=cartas[code]||adicionales[code];
  const town={barcelona:'Barcelona ciudad',granollers:'Granollers'}[city];
  if(!town || !row?.[city]) throw Error('Falta tarifa local: '+city+'/'+code);
  const price=row[city];
  const sede=city==='granollers'?'Granollers':code==='natural-brow-con-tinte'?
    'vuestro estudio de Barcelona, en Carrer de Provença, 238, bajos':'Barcelona';
  let message=row.text.replace('{sede}',sede).replace('{importe}',price).replace('{ciudad}',town).replace('{tarifa}','('+price+')');
  if(city==='barcelona'){
    message=message.replace(/^Hola, Nohuska(?: Beauty Lab)?\./,'Hola, Nohuska Beauty Lab Barcelona.')
      .replace('¿Qué disponibilidad tenéis?', '¿Qué disponibilidad tiene Valentina?')
      .replace('¿Podéis orientarme y decirme qué días tenéis disponibles?', '¿Podría orientarme Valentina y decirme qué días tiene disponibles?')
      .replace('Diseño de cejas personalizado con depilación','Diseño de cejas personalizado con visagismo y depilación')
      .replace('Diseño de cejas masculino Premium','Diseño de cejas masculino Premium con visagismo y depilación')
      .replace('Nanoblading','Nanoblading hiperrealista');
  }
  if(code==='laminado-sin-tinte'||code==='natural-brow-con-tinte'){
    message=message.replace('Hola, Nohuska.','Hola, Nohuska Beauty Lab Granollers.').replace('sin tinte con visagismo','sin tinte, con visagismo').replace(' en Granollers. ¿Qué disponibilidad tenéis?', '. ¿Qué disponibilidad tenéis?');
  }
  const ref='WEB-'+code.toUpperCase()+'-'+city.toUpperCase()+'-DIRECTO-O-DESCONOCIDO';
  const url='https://wa.me/34624011715?text='+encodeURIComponent(message+'\n\nReferencia: '+ref)
    .replaceAll('(','%28').replaceAll(')','%29');
  return {code,name:row.name,intent:row.intent,price,url};
}
// Solo se recalcula la comparación: el precio de cada pack se aprueba por separado.
const componentes={
  'korean-gaze':['natural-brow-con-tinte','lifting-con-tinte'],
  'men-essential':['men-premium','men-facial'],
  'men-signature':['men-laminado','men-facial'],
  'men-total':['men-laminado','men-bigote','men-facial'],
  'men-diamond':['men-natural-brow','men-facial','dermapen-facial'],
  'pack-duo':Array(2).fill('lunar'),
  'pack-fortuna':Array(3).fill('lunar'),
  'silk-skin-ritual':['kbeauty','silk-skin-ritual-complemento'],
  'luxury-skin-journey':['silk-skin-ritual','dermapen-facial'],
  'diamond-skin-journey':['silk-skin-ritual',...Array(3).fill('dermapen-facial'),'skin-consulting'],
  'dermapen-3':Array(3).fill('dermapen-facial'),
  'dermapen-5':Array(5).fill('dermapen-facial'),
  'bono-hydra-lips':Array(3).fill('hydra-lips'),
  'bono-hydra-lips-color':Array(3).fill('hydra-lips-color')
};
const combinaciones=Object.freeze(Object.keys(componentes));
function combinado(city,code){
  if(!combinaciones.includes(code))throw Error('Falta el desglose de '+code);
  const amount=id=>{
    const price=tarifa(city,id).price;
    if(!/^\+?\d+ €$/.test(price))throw Error('Precio no fijo en '+city+'/'+id);
    return Number(price.replace(' €',''));
  };
  const total=componentes[code].reduce((sum,id)=>sum+amount(id),0);
  const price=amount(code);
  if(total<price)throw Error('Revisar el ahorro de '+city+'/'+code);
  return {price:price+' €',total:total+' €',saving:(total-price)+' €'};
}
module.exports={tarifa,codigos,codigosAdicionales,combinaciones,combinado};
