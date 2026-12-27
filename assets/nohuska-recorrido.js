(function () {
  "use strict";
  var choice = document.querySelector("[data-consultation-choice]");
  if (!choice) return;
  var finish = document.querySelector("[data-consultation-finish]");
  // Estado local de la página: no guarda información ni cambia el consentimiento.
  var links = Array.from(document.querySelectorAll('a[href^="https://wa.me/34624011715"]')).map(function (link) {
    return { link: link, href: link.href, service: link.dataset.service, label: link.textContent, intent: link.dataset.contactIntent };
  });
  function update() {
    var option = choice.options[choice.selectedIndex];
    var preference = finish ? finish.value.replace(/\s+/g, " ").trim().slice(0, 120) : "";
    var finishMessage = preference ? "\nAcabado que busco: " + preference : "";
    // La valoración no lleva tarifa. Un trabajo a valorar tampoco ofrece cita de tratamiento.
    var terms = choice.dataset.pricedOptions !== undefined && option.textContent.match(/^(.+) · ((?:Desde )?\d+ €|A valorar)$/);
    var technique = option.dataset.consultationLabel || (terms ? terms[1] : option.textContent);
    var quoteOnly = terms && (terms[2] === "A valorar" || terms[2].indexOf("Desde ") === 0);
    links.forEach(function (original) {
      var link = original.link;
      // Un enlace de una técnica concreta no es parte del selector general.
      if (original.service === "extensiones-volumen" || link.dataset.fixedConsultation !== undefined) return;
      if (original.intent === "appointment") link.dataset.contactIntent = quoteOnly ? "quote" : "appointment";
      if (!choice.value) {
        var originalUrl = new URL(original.href);
        var originalMessage = originalUrl.searchParams.get("text") || "";
        var originalParts = originalMessage.split("\n\nReferencia: WEB-");
        if (finishMessage) originalUrl.searchParams.set("text", originalParts[0] + finishMessage + (originalParts.length > 1 ? "\n\nReferencia: WEB-" + originalParts[1] : ""));
        link.href = finishMessage ? originalUrl.toString() : original.href;
        link.dataset.service = original.service;
        if (link.dataset.preserveLabel === undefined) link.textContent = original.label;
        return;
      }
      var url = new URL(original.href);
      var message = url.searchParams.get("text") || "";
      var reference = message.match(/\n\nReferencia: WEB-[^\n]+/);
      var suffix = reference ? reference[0].replace("WEB-" + original.service.toUpperCase() + "-", "WEB-" + (option.dataset.referenceService || choice.value).toUpperCase() + "-") : "";
      var request = original.intent === "appointment" ? "solicitar cita para " : original.intent === "valuation" ? "una valoración gratuita de " : "consultar ";
      var keepMessage = link.dataset.keepMessage !== undefined;
      var selectedMessage = keepMessage
        ? message.split("\n\nReferencia: WEB-")[0] + "\nMe interesa: " + technique + "."
        : "Hola Nohuska, quiero " + request + (original.intent === "appointment" ? option.textContent : technique) + " en Granollers.";
      if (link.dataset.contactIntent === "quote") selectedMessage = "Hola Nohuska, quiero una valoración gratuita de " + technique + " en Granollers para conocer mi presupuesto.";
      if (original.intent === "appointment" && switchTown && choice.dataset.studioCity === "barcelona" && option.dataset.bookingBarcelona) selectedMessage = option.dataset.bookingBarcelona;
      else if (original.intent === "appointment" && option.dataset.bookingMessage) selectedMessage = option.dataset.bookingMessage;
      else if (original.intent === "appointment" && option.dataset.bookingDetail) selectedMessage += " Incluye " + option.dataset.bookingDetail + ". ¿Qué disponibilidad hay?";
      if (original.intent === "valuation" && option.dataset.valuationMessage) selectedMessage = option.dataset.valuationMessage;
      url.searchParams.set("text", selectedMessage + finishMessage + suffix);
      link.href = switchTown ? withTown(url.toString(), choice.dataset.studioCity) : url.toString();
      link.dataset.service = choice.value;
      if (keepMessage || link.dataset.preserveLabel !== undefined) return;
      if (link.dataset.contactIntent === "quote") link.textContent = "Pedir presupuesto tras valoración";
      else if (original.intent === "appointment") link.textContent = terms ? terms[2] + " · Reservar " + technique : "Solicitar cita de " + technique;
      else if (original.intent === "valuation") link.textContent = "Valoración gratuita: " + technique;
      else link.textContent = "Consultar " + technique + " por WhatsApp";
    });
  }
  // En Men, la elección de ciudad también actualiza la carta local. Las dos consultas
  // explícitas de la cabecera de la carta conservan siempre sus destinos.
  var switchTown = document.querySelector("[data-men-switch]");
  var menLinks = switchTown ? links.filter(function (original) {
    return original.link.dataset.studioCity === "granollers" && original.link.id !== "cita-granollers";
  }).map(function (original) { return { original: original, base: original.href }; }) : [];
  function withTown(href, city) {
    var url = new URL(href);
    var parts = url.searchParams.get("text").split("\n\nReferencia: ");
    var town = city === "barcelona" ? "Barcelona ciudad" : "Granollers";
    if (city === "barcelona") {
      parts[0] = parts[0].replace(/\nSede: Granollers[^\n]*/, "\nSede: Barcelona ciudad · Carrer de Provença, 238, bajos 2.");
      if (!parts[0].includes("Valentina")) parts[0] += "\nQuisiera consultar disponibilidad con Valentina.";
    }
    parts[0] = parts[0].replace(/\bGranollers\b/g, town);
    if (!parts[0].includes(town)) parts[0] += "\nCiudad: " + town + ".";
    if (parts[1]) parts[1] = parts[1].replace("-GRANOLLERS-", "-" + city.toUpperCase() + "-");
    url.searchParams.set("text", parts.join("\n\nReferencia: "));
    return url.toString();
  }
  function selectTown() {
    if (!switchTown) return;
    var hash = window.location.hash;
    var linked = new URL(window.location.href || "https://nohuska.com/").searchParams.get("sede");
    var bcn = hash === "#cita-barcelona" || (hash !== "#cita-granollers" && linked === "barcelona");
    var city = bcn ? "barcelona" : "granollers";
    choice.dataset.studioCity = city;
    Array.from(choice.options).forEach(function (option) {
      if (!option.dataset.labelBarcelona) return;
      if (!option.dataset.labelGranollers) option.dataset.labelGranollers = option.textContent;
      option.textContent = bcn ? option.dataset.labelBarcelona : option.dataset.labelGranollers;
    });
    switchTown.href = bcn ? "#cita-granollers" : "#cita-barcelona";
    switchTown.textContent = bcn ? "Ver carta para Granollers" : "Ver carta para Barcelona";
    document.querySelector("#carta .label").textContent = "Carta Nohuska Men · " + (bcn ? "Barcelona" : "Granollers");
    document.querySelectorAll("[data-men-barcelona]").forEach(function (value) {
      // El precio del programa va seguido del desglose en <span>; conservarlo.
      value.firstChild.nodeValue = bcn ? value.dataset.menBarcelona : value.dataset.menGranollers;
    });
    document.querySelectorAll('a[href^="tel:"]').forEach(function (a) { a.dataset.studioCity = city; });
    menLinks.forEach(function (item) {
      var target = item.original;
      target.link.dataset.studioCity = city;
      var rates = target.link.dataset;
      if (rates.priceBarcelona && rates.priceGranollers) {
        var amount = bcn ? rates.priceBarcelona : rates.priceGranollers;
        target.link.textContent = amount;
        var label = target.link.getAttribute("aria-label");
        if (label) target.link.setAttribute("aria-label", label.replace(/(?:Desde )?\d+ €/, amount));
      }
      // Una tarifa de Barcelona nunca se deduce de la carta de Granollers.
      if (bcn && target.link.dataset.waBarcelona) {
        var local = new URL(target.link.dataset.waBarcelona);
        var source = new URL(item.base).searchParams.get("text").split("-GRANOLLERS-")[1];
        if (source) local.searchParams.set("text", local.searchParams.get("text").replace(/-BARCELONA-.+$/, "-BARCELONA-" + source));
        target.href = local.toString();
      } else target.href = withTown(item.base, city);
      target.link.href = target.href;
    });
    update();
  }
  var manualChoice = !!choice.value;
  function followSection() {
    if (manualChoice || !window.location.hash) return;
    var target = document.getElementById(window.location.hash.slice(1));
    if (!target || !target.dataset.consultationValue) return;
    var key = target.dataset.consultationValue;
    var index = Array.from(choice.options).findIndex(function (opt) { return opt.id === key || opt.value === key; });
    if (index === -1) return;
    choice.selectedIndex = index;
    update();
  }
  choice.addEventListener("change", function () { manualChoice = true; update(); });
  if (finish) finish.addEventListener("input", update);
  if (switchTown) {
    // Al saltar por el enlace de ciudad, mantener visible el encabezado bajo la barra fija.
    ["cita-barcelona","cita-granollers"].forEach(function (id) {
      var anchor = document.getElementById(id);
      if (anchor && anchor.style) anchor.style.scrollMarginTop = "15rem";
    });
    selectTown();
    window.addEventListener("hashchange", selectTown);
    window.addEventListener("popstate", selectTown);
    window.addEventListener("pageshow", selectTown);
  }
  window.addEventListener("hashchange", followSection);
  window.addEventListener("pageshow", update);
  update();
  followSection();
  // Solo sustituir los enlaces de reserva directa si el selector ya funciona.
  var fallback = document.querySelector("[data-choice-fallback]");
  if (fallback) {
    document.querySelectorAll("[data-choice-enhanced]").forEach(function (field) {
      field.hidden = false;
    });
    fallback.hidden = true;
  }
})();
