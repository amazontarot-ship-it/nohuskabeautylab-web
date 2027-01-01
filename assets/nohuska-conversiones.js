(function () {
  "use strict";

  if (window.nohuskaContactTrackingInitialized) return;
  window.nohuskaContactTrackingInitialized = true;

  var analyticsId = "G-EV7CGL8W75";
  var consentKey = "nohuska_analytics_consent";
  var analyticsConsent = getStoredConsent();
  var allowedSources = ["google", "instagram", "facebook", "booksy", "chatgpt", "gemini", "perplexity", "copilot", "claude", "bing", "whatsapp", "newsletter", "internal-test"];
  var allowedMediums = ["organic", "referral", "social", "email", "cpc", "paid-social", "qa"];
  // Solo códigos públicos revisados: nunca nombres, teléfonos o texto libre.
  var allowedCampaigns = ["perfil_empresa_granollers", "perfil_empresa_barcelona", "reserva_perfil_empresa", "gbp_micropigmentacion_cejas_oct2026", "gbp_korean_gaze_oct2026", "christmas_glow_2026", "whatsapp-qa-20261022"];

  function getStoredConsent() {
    try {
      return window.localStorage.getItem(consentKey);
    } catch (error) {
      return null;
    }
  }

  function storeConsent(value) {
    try {
      window.localStorage.setItem(consentKey, value);
    } catch (error) {
      // La elección sigue aplicándose durante esta visita si el almacenamiento está bloqueado.
    }
  }

  function loadAnalytics() {
    if (analyticsConsent !== "granted") return;
    if (window.nohuskaAnalyticsLoaded) return;
    if (!["nohuska.com", "www.nohuska.com"].includes(window.location.hostname)) return;

    window.nohuskaAnalyticsLoaded = true;
    window.dataLayer = window.dataLayer || [];
    window.gtag = window.gtag || function () {
      window.dataLayer.push(arguments);
    };
    window.gtag("consent", "default", {
      analytics_storage: "granted",
      ad_storage: "denied",
      ad_user_data: "denied",
      ad_personalization: "denied"
    });
    window.gtag("js", new Date());
    var analyticsConfig = {
      allow_google_signals: false,
      allow_ad_personalization_signals: false,
      // No enviar parámetros de la URL ni rutas completas de referencia.
      page_location: window.location.origin + window.location.pathname,
      page_referrer: getReferrerOrigin()
    };
    var params = new URLSearchParams(window.location.search);
    var campaignSource = (params.get("utm_source") || "").toLowerCase();
    campaignSource = getAiSource(campaignSource) || campaignSource;
    var campaignMedium = (params.get("utm_medium") || "").toLowerCase();
    // Conservar atribución GA4 de las campañas públicas aunque se suprima la query.
    if (campaignSource) {
      analyticsConfig.campaign_source = allowedSources.indexOf(campaignSource) !== -1 ? campaignSource : "campana-otra";
      if (campaignMedium) analyticsConfig.campaign_medium = allowedMediums.indexOf(campaignMedium) !== -1 ? campaignMedium : "otro";
    }
    if (params.get("utm_campaign")) analyticsConfig.campaign_name = campaign;
    if (isContactQa()) analyticsConfig.debug_mode = true;
    window.gtag("config", analyticsId, analyticsConfig);

    var script = document.createElement("script");
    script.async = true;
    script.src = "https://www.googletagmanager.com/gtag/js?id=" + analyticsId;
    document.head.appendChild(script);
    observeCatalogue();
  }

  function deleteAnalyticsCookies() {
    document.cookie.split(";").forEach(function (cookie) {
      var name = cookie.split("=")[0].trim();
      if (name === "_gid" || name.indexOf("_ga") === 0) {
        document.cookie = name + "=; Max-Age=0; path=/; SameSite=Lax";
        document.cookie = name + "=; Max-Age=0; path=/; domain=.nohuska.com; SameSite=Lax";
      }
    });
  }

  function removeConsentBanner() {
    var banner = document.getElementById("nohuska-cookie-banner");
    if (banner && banner.dataset.inlineConsent === "true") banner.hidden = true;
    else if (banner) banner.remove();
  }

  function setConsent(value) {
    analyticsConsent = value;
    storeConsent(value);
    removeConsentBanner();
    window["ga-disable-" + analyticsId] = value !== "granted";
    if (typeof window.gtag === "function") {
      window.gtag("consent", "update", { analytics_storage: value });
    }
    if (value === "granted") {
      saveAttribution();
      loadAnalytics();
      observeCatalogue();
    }
    if (value === "denied") {
      if (catalogueObserver) catalogueObserver.disconnect();
      catalogueObserver = null;
      clearAttribution();
      deleteAnalyticsCookies();
    }
  }

  function showConsentBanner() {
    var existing = document.getElementById("nohuska-cookie-banner");
    if (existing) { existing.hidden = false; return; }

    var banner = document.createElement("section");
    banner.id = "nohuska-cookie-banner";
    banner.className = "nohuska-cookie-banner";
    banner.setAttribute("role", "dialog");
    banner.setAttribute("aria-label", "Preferencias de cookies");
    banner.innerHTML = [
      '<div><strong>Tu privacidad importa</strong><p>Usamos Google Analytics para saber qué páginas ayudan a conseguir citas. Solo se activa si aceptas. Puedes cambiar tu elección cuando quieras.</p><a href="/cookies.html">Ver política de cookies</a></div>',
      '<div class="nohuska-cookie-actions"><button type="button" data-cookie-choice="denied">Rechazar</button><button type="button" data-cookie-choice="granted">Aceptar</button></div>'
    ].join("");
    document.body.appendChild(banner);

    banner.querySelectorAll("[data-cookie-choice]").forEach(function (button) {
      button.addEventListener("click", function () {
        setConsent(button.dataset.cookieChoice);
      });
    });
  }

  function addConsentControls() {
    var inlineBanner = document.getElementById("nohuska-cookie-banner");
    if (inlineBanner && inlineBanner.dataset.inlineConsent === "true") {
      inlineBanner.hidden = analyticsConsent === "granted" || analyticsConsent === "denied";
      inlineBanner.querySelectorAll("[data-cookie-choice]").forEach(function (button) {
        button.addEventListener("click", function () { setConsent(button.dataset.cookieChoice); });
      });
      document.querySelectorAll("[data-cookie-open]").forEach(function (button) {
        button.addEventListener("click", showConsentBanner);
      });
      return;
    }
    var style = document.createElement("style");
    style.textContent = [
      ".nohuska-cookie-banner{position:fixed;z-index:10000;left:18px;right:18px;bottom:18px;max-width:820px;margin:auto;padding:20px;display:grid;grid-template-columns:1fr auto;gap:22px;align-items:center;background:#102522;color:#fff;border:1px solid rgba(255,255,255,.22);box-shadow:0 18px 60px rgba(8,28,25,.32);font:400 14px/1.5 Arial,sans-serif}",
      ".nohuska-cookie-banner strong{display:block;margin-bottom:4px;font-size:17px}.nohuska-cookie-banner p{margin:0 0 5px}.nohuska-cookie-banner a{color:#bce8e3;text-decoration:underline}.nohuska-cookie-actions{display:grid;grid-template-columns:1fr 1fr;gap:9px}.nohuska-cookie-actions button{min-width:112px;min-height:44px;padding:0 16px;border:1px solid #fff;background:#f7f3ec;color:#102522;font-weight:700;cursor:pointer}.nohuska-cookie-actions button:last-child{background:#087b79;color:#fff;border-color:#087b79}",
      ".nohuska-cookie-settings{position:fixed;z-index:89;left:10px;bottom:10px;padding:7px 10px;border:1px solid rgba(16,37,34,.35);border-radius:2px;background:#fffdf9;color:#102522;font:600 11px/1 Arial,sans-serif;cursor:pointer;box-shadow:0 6px 18px rgba(16,37,34,.12)}",
      "@media(max-width:760px){.nohuska-cookie-banner{grid-template-columns:1fr;gap:14px;padding:17px;bottom:78px}.nohuska-cookie-actions button{min-width:0}.nohuska-cookie-settings{bottom:78px}}"
    ].join("");
    document.head.appendChild(style);

    var settings = document.createElement("button");
    settings.type = "button";
    settings.className = "nohuska-cookie-settings";
    settings.textContent = "Cookies";
    settings.setAttribute("aria-label", "Cambiar preferencias de cookies");
    settings.addEventListener("click", showConsentBanner);
    document.body.appendChild(settings);

    var reset = document.getElementById("nohuska-cookie-reset");
    if (reset) reset.addEventListener("click", showConsentBanner);
  }

  var path = window.location.pathname.replace(/\/{2,}/g, "/").toLowerCase();
  // Idioma de estas fichas, no el del navegador ni el de la campaña.
  var browLanguage = /^\/(?:en\/brow-lamination|ca\/laminat-celles)-(?:granollers|barcelona)\.html$/.test(path)
    ? path.slice(1, 3) : "";
  var extensionPage = /^\/(?:tratamientos\/extensiones-pestanas|en\/eyelash-extensions|ca\/extensions-pestanyes)-(?:granollers|barcelona)\.html$/.test(path);
  var lashLanguage = extensionPage ? (path.startsWith("/tratamientos/") ? "es" : path.slice(1, 3)) : "";
  // Las fichas internacionales de extensiones comparten la referencia localizada de cejas.
  if (extensionPage && lashLanguage !== "es") browLanguage = lashLanguage;
  var pmuPage = /^\/(?:tratamientos\/micropigmentacion-cejas|en\/microblading-nanoblading|ca\/micropigmentacio-celles)-(?:granollers|barcelona)\.html$/.test(path);
  var pmuLanguage = pmuPage ? (path.startsWith("/tratamientos/") ? "es" : path.slice(1, 3)) : "";
  if (pmuPage && pmuLanguage !== "es") browLanguage = pmuLanguage;
  // Las fichas derivadas de la carta comparten su referencia, no su categoría.
  var localService = {
    "/ca/neteja-facial-coreana-barcelona.html": "limpieza-facial",
    "/en/korean-facial-barcelona.html": "limpieza-facial",
    "/tratamientos/diseno-cejas-barcelona.html": "diseno-cejas",
    "/tratamientos/nohuska-men-barcelona.html": "nohuska-men"
  }[path];
  var menuLanguage = /^\/(?:tratamientos\/carta|en\/treatments-prices|ca\/tractaments-preus)-(?:granollers|barcelona)\.html$/.test(path) ?
    (path.startsWith("/tratamientos/") ? "es" : path.slice(1,3)) : "";
  if (localService) menuLanguage = path.startsWith("/tratamientos/") ? "es" : path.slice(1,3);
  var scalpLanguage = /^\/(?:tratamientos\/micropigmentacion-capilar|en\/scalp-micropigmentation|ca\/micropigmentacio-capillar)-(?:granollers|barcelona)\.html$/.test(path) ?
    (path.startsWith("/tratamientos/") ? "es" : path.slice(1,3)) : "";
  var freckleLanguage = /^\/(?:tratamientos\/(?:freckles-barcelona|micropigmentacion-pecas-granollers)|(?:en\/freckles-tattoo|ca\/micropigmentacio-pigues)-(?:barcelona|granollers))\.html$/.test(path) &&
    Array.from(document.querySelectorAll('a[href^="https://wa.me/34624011715"]')).some(function (a) {
      return a.dataset.f6 !== undefined;
    }) ? (path.startsWith("/tratamientos/") ? "es" : path.slice(1, 3)) : "";
  var serviceRules = [
    ["henna-lips", "henna-lips"],
    ["ritual-nohuska-masaje", "ritual-nohuska"],
    ["ritual-nohuska", "ritual-nohuska"],
    ["masaje", "ritual-nohuska"],
    ["korean-gaze", "korean-gaze"],
    ["micropigmentacion-cejas", "micropigmentacion-cejas"],
    ["micropigmentacion-labios", "labios"],
    ["micropigmentacion-pecas", "pecas"],
    ["freckles", "pecas"],
    ["/pecas/", "pecas"],
    ["extensiones-pestanas", "extensiones-pestanas"],
    ["lifting-pestanas", "lifting-pestanas"],
    ["pestanas", "pestanas"],
    ["powder-brows", "powder-brows"],
    ["natural-brow", "nohuska-brow"],
    ["tinte-hibrido", "tinte-cejas"],
    ["cejas", "cejas"],
    ["limpieza-facial", "limpieza-facial"],
    ["micropigmentacion-capilar", "micropigmentacion-capilar"],
    ["micropigmentacion", "micropigmentacion"],
    ["opina", "resena"]
  ];

  function getService() {
    if (localService) return localService;
    if (menuLanguage) return "carta-tratamientos";
    if (scalpLanguage) return "micropigmentacion-capilar";
    if (freckleLanguage) return "pecas";
    if (extensionPage) return "extensiones-pestanas";
    if (pmuPage) return "micropigmentacion-cejas";
    if (browLanguage) return "laminado-cejas";
    for (var i = 0; i < serviceRules.length; i += 1) {
      if (path.indexOf(serviceRules[i][0]) !== -1) return serviceRules[i][1];
    }
    return "general";
  }

  // Unificar modalidades con códigos históricos sin reescribir datos ni referencias previas.
  function normalizeService(value) {
    var aliases = { "lifting-coreano": "lifting-pestanas", "natural-brow": "nohuska-brow" };
    return aliases[value] || value;
  }

  // La sede viaja en el destino, no en las cookies, la procedencia ni el perfil de la clienta.
  // #cita-... es una elección explícita en las páginas compartidas y en la carta de Men.
  var pageCity = document.body && document.body.dataset && document.body.dataset.sede;
  var mensMenu = path === "/tratamientos/nohuska-men-granollers.html";
  var shared = pageCity === "compartida";
  function isBranch(city) {
    return city === "barcelona" || city === "granollers";
  }
  function selectedBranch() {
    var match = /^#cita-(barcelona|granollers)$/.exec(window.location.hash);
    var params = new URLSearchParams(window.location.search);
    var selected = params.get("sede");
    // Enlace de reserva publicado en la ficha de Granollers. No inferir la sede
    // del referente, cookies, campañas anteriores ni de otras páginas o perfiles.
    var mapsBooking = (path === "/" || path === "/index.html") &&
      window.location.hash === "#reserva" && !params.has("sede") &&
      params.get("utm_source") === "google" && params.get("utm_medium") === "organic" &&
      params.get("utm_campaign") === "reserva_perfil_empresa";
    var requested = match ? match[1] : (mapsBooking ? "granollers" : "");
    if (!requested) return isBranch(selected) ? selected : "";
    // Mantener la elección al saltar a otra sección o recargar, sin añadir pasos al historial.
    if (selected !== requested && window.history && window.history.replaceState) {
      try {
        var current = new URL(window.location.href);
        current.searchParams.set("sede", requested);
        window.history.replaceState(window.history.state, "", current.href);
      } catch (ignore) { /* El fragmento sigue identificando la sede. */ }
    }
    return requested;
  }
  function getLocation() {
    if (mensMenu) return selectedBranch() || "granollers";
    if (isBranch(pageCity)) return pageCity;
    if (shared) return selectedBranch() || "sin-especificar";
    if (path.endsWith("/nohuska-partners.html")) return "sin-especificar";
    if (path.indexOf("barcelona") !== -1) return "barcelona";
    if (path.indexOf("valles-oriental") !== -1) return "valles-oriental";
    if (path.indexOf("espana") !== -1) return "espana";
    if (!/-granollers\.html$/.test(path) && !/^\/(?:formacion|navidad-2026|opina)\.html$/.test(path)) return "sin-especificar";
    return "granollers";
  }

  function getSessionValue(key) {
    if (analyticsConsent !== "granted") return null;
    try {
      return window.sessionStorage.getItem(key);
    } catch (error) {
      return null;
    }
  }

  function setSessionValue(key, value) {
    if (analyticsConsent !== "granted") return;
    try {
      window.sessionStorage.setItem(key, value);
    } catch (error) {
      // El contacto y la elección de cookies funcionan sin almacenamiento.
    }
  }

  function clearAttribution() {
    try {
      window.sessionStorage.removeItem("nohuska_source");
      window.sessionStorage.removeItem("nohuska_campaign");
    } catch (error) {
      // Algunos navegadores bloquean sessionStorage por completo.
    }
  }

  function saveAttribution() {
    if (source) setSessionValue("nohuska_source", source);
    if (campaign) setSessionValue("nohuska_campaign", campaign);
  }

  function getReferrerOrigin() {
    try {
      return document.referrer ? new URL(document.referrer).origin : "";
    } catch (error) {
      return "";
    }
  }

  function getAiSource(host) {
    if (/(^|\.)chatgpt\.com$/.test(host)) return "chatgpt";
    if (/^(www\.)?gemini\.google\.com$/.test(host)) return "gemini";
    if (/^(www\.)?perplexity\.ai$/.test(host)) return "perplexity";
    if (/^(www\.)?(copilot\.microsoft\.com|copilot\.com)$/.test(host)) return "copilot";
    if (/^(www\.)?claude\.ai$/.test(host)) return "claude";
    return "";
  }

  function getSource() {
    var params = new URLSearchParams(window.location.search);
    var campaignSource = (params.get("utm_source") || "").toLowerCase();
    campaignSource = getAiSource(campaignSource) || campaignSource;
    var campaignMedium = (params.get("utm_medium") || "").toLowerCase();
    var saved = getSessionValue("nohuska_source");
    var referrerHost = "";
    try {
      var referrer = document.referrer ? new URL(document.referrer) : null;
      referrerHost = referrer ? referrer.hostname.toLowerCase() : "";
    } catch (error) {
      // Un referente inválido no interrumpe los enlaces de contacto.
    }
    var source = "directo-o-desconocido";
    var googleHost = /^(?:(.+)\.)?google\.(?:com|es|cat|fr|de|it|pt|co\.uk)$/.exec(referrerHost);

    if (campaignSource === "google" && campaignMedium === "organic" &&
        params.get("utm_campaign") === "perfil_empresa_barcelona") {
      source = "google-maps";
    } else if (campaignSource) {
      source = allowedSources.indexOf(campaignSource) !== -1 ? campaignSource : "campana-otra";
      if (allowedMediums.indexOf(campaignMedium) !== -1) source += "-" + campaignMedium;
    } else if (saved && (/^(google|instagram|facebook|booksy|chatgpt|gemini|perplexity|copilot|claude|bing|whatsapp|newsletter|internal-test|campana-otra)(-(organic|referral|social|email|cpc|paid-social|organico|qa))?$/.test(saved) || saved === "referencia-web" || saved === "directo-o-desconocido" || saved === "google-maps")) {
      source = saved;
    } else if (getAiSource(referrerHost)) {
      source = getAiSource(referrerHost);
    } else if (googleHost) {
      var isMaps = googleHost[1] === "maps" || ((!googleHost[1] || googleHost[1] === "www") && /^\/maps(?:\/|$)/.test(referrer.pathname));
      source = isMaps ? "google-maps" : "google-organico";
    } else if (/(^|\.)instagram\.com$/.test(referrerHost)) {
      source = "instagram";
    } else if (referrerHost && referrerHost !== window.location.hostname && !/^(www\.)?(nohuska\.com|nohuskabeautylab\.com)$/.test(referrerHost)) {
      source = "referencia-web";
    }

    setSessionValue("nohuska_source", source);
    return source;
  }

  function getCampaign() {
    var params = new URLSearchParams(window.location.search);
    var current = params.get("utm_campaign");
    var saved = getSessionValue("nohuska_campaign");
    // Una nueva fuente UTM inicia otra campaña; no mezclarla con la anterior.
    var candidate = current || (params.get("utm_source") || saved === "sin-campana" ? null : saved);
    var campaign = candidate ? (allowedCampaigns.indexOf(candidate) !== -1 ? candidate : "campana-otra") : "sin-campana";

    if (current || params.get("utm_source")) setSessionValue("nohuska_campaign", campaign);
    return campaign;
  }

  var service = getService();
  var locationName = getLocation();
  var source = getSource();
  var campaign = getCampaign();
  var catalogueObserver = null;
  var observedViews = new Set();
  addConsentControls();
  if (analyticsConsent === "granted") loadAnalytics();
  if (!analyticsConsent) showConsentBanner();

  function isContactQa() {
    return source === "internal-test-qa" && campaign === "whatsapp-qa-20261022";
  }

  function buildReference(serviceName, contactLocation) {
    var result = "WEB-" + serviceName.toUpperCase() + "-" + (contactLocation || locationName).toUpperCase();
    if (browLanguage) result += "-" + browLanguage.toUpperCase();
    result += "-" + source.toUpperCase();
    if (campaign !== "sin-campana") result += "-" + campaign.toUpperCase();
    return result;
  }

  // Solo impresiones reales del contenido en pantalla, una vez por documento.
  // No se conserva lo visto antes del consentimiento ni se envía texto de la página.
  function observeCatalogue() {
    if (!window.nohuskaAnalyticsLoaded || analyticsConsent !== "granted" ||
        catalogueObserver || !window.IntersectionObserver) return;
    var commercial = /^\/tratamientos\/[a-z0-9-]+\.html$/.test(path) &&
      !/\/(henna-lips|ritual-nohuska|guia-|centro-estetica)/.test(path);
    var code = commercial ? path.split("/").pop().replace(".html", "") :
      menuLanguage || browLanguage || scalpLanguage || freckleLanguage ? service : path === "/smile.html" ? "smile" : "";
    var targets = new Map();
    function watch(el, name) {
      if (el && !observedViews.has(name)) targets.set(el, name);
    }
    if (code) watch(document.querySelector("main h1"), "view_treatment");
    if (code || path === "/tratamientos/guia-tratamientos-nohuska.html") {
      var prices = menuLanguage || browLanguage || scalpLanguage || freckleLanguage ? "main h3, main p, main a[data-contact-intent]" :
        "main .amount, main .program-price, main td, main strong, main p, main a[data-contact-intent]";
      document.querySelectorAll(prices).forEach(function (el) {
        if ((/\d\s*€/.test(el.textContent) || (menuLanguage || browLanguage || scalpLanguage || freckleLanguage) && /€\s*\d/.test(el.textContent)) &&
            !el.querySelector("select, option")) watch(el, "view_prices");
      });
    }
    document.querySelectorAll("main .results-gallery img, main #resultado img, main #resultados img").forEach(function (el) {
      watch(el, "view_results");
    });
    if (freckleLanguage || path === "/tratamientos/freckles-barcelona.html") {
      watch(document.querySelector("main #resultados video"), "view_results");
    }
    if (!targets.size) return;
    catalogueObserver = new window.IntersectionObserver(function (entries, observer) {
      if (observer !== catalogueObserver || analyticsConsent !== "granted" || document.hidden) return;
      entries.forEach(function (entry) {
        var name = targets.get(entry.target);
        if (!entry.isIntersecting || entry.intersectionRatio < 0.5 || observedViews.has(name)) return;
        observedViews.add(name);
        var data = {service: code || service, location: locationName, source: source, campaign: campaign, page_path: path};
        if (pmuPage || browLanguage || lashLanguage) data.page_language = pmuLanguage || lashLanguage || browLanguage;
        if (menuLanguage || freckleLanguage || scalpLanguage) data.page_language = menuLanguage || freckleLanguage || scalpLanguage;
        if (isContactQa()) { data.debug_mode = true; data.test_event = true; }
        window.gtag("event", name, data);
        targets.forEach(function (event, el) { if (event === name) observer.unobserve(el); });
      });
    }, {threshold: 0.5});
    targets.forEach(function (_, el) { catalogueObserver.observe(el); });
  }

  // Solo elecciones explícitas del selector: no enviar el texto libre del acabado.
  var serviceChoice = /^\/tratamientos\/(cejas|nohuska-men|nohuska-natural-brow|lifting-pestanas|extensiones-pestanas)-granollers\.html$/.test(path)
    ? document.getElementById("consultation-choice") : null;
  var powderPage = path === "/tratamientos/powder-brows-granollers.html";
  var browMenu = /^\/tratamientos\/(cejas|nohuska-men)-granollers\.html$/.test(path);
  if (pmuPage) serviceChoice = document.getElementById("consultation-choice");
  // El selector comparte un mismo servicio histórico para técnicas muy distintas.
  // Lista cerrada: no enviar el texto de la opción, preferencias ni el mensaje.
  var browCodes = {
    micropigmentacion: "micropigmentacion_cejas",
    microblading: "microblading",
    nanoblading: "nanoblading",
    "powder-brows": "powder_brows",
    "tecnica-mixta": "tecnica_mixta",
    correccion: "correccion_cejas",
    "retoque-antiguo": "correccion_cejas",
    "trabajo-otro-centro": "correccion_cejas",
    "valoracion-cejas": "valoracion_cejas",
    "repaso-nohuska": "repaso_cejas",
    repaso: "repaso_cejas",
    "retoque-anual-cejas": "retoque_anual_cejas",
    retoque: "retoque_anual_cejas"
  };
  function browCode(key) {
    var code = (key || "").replace(/^opcion-/, "").replace(/^men-/, "");
    return Object.prototype.hasOwnProperty.call(browCodes, code) ? browCodes[code] : "";
  }
  function addBrowType(data, link) {
    if (!pmuPage && !powderPage && !browMenu && path !== "/tratamientos/cejas-valles-oriental.html") return;
    var code = data.modality;
    if (link && link.dataset.browType !== undefined) {
      code = link.dataset.browType;
    } else if (link && link.dataset.rateId) {
      code = browCode(link.dataset.rateId);
    } else if (link && !code && data.method === "whatsapp" && data.contact_intent) {
      if (pmuPage && browCode(data.service)) code = browCode(data.service);
      if (powderPage && data.service === "powder-brows") code = browCodes["powder-brows"];
      if (pmuPage && data.service === "micropigmentacion-cejas" && !(serviceChoice && serviceChoice.value)) {
        code = data.contact_intent === "valuation" ? "valoracion_cejas" : "micropigmentacion_cejas";
      }
    }
    if (code && Object.values(browCodes).includes(code)) data.brow_type = code;
  }
  var extensionCodes = {
    primera_puesta: "extensiones_primera_puesta",
    natural: "extensiones_natural",
    fox_eye: "extensiones_fox_eye",
    cat_eye: "extensiones_cat_eye",
    anime: "extensiones_anime",
    medusa: "extensiones_medusa",
    pelo_a_pelo: "extensiones_pelo_a_pelo",
    volumen: "extensiones_volumen",
    relleno: "relleno_extensiones",
    retirada: "retirada_extensiones",
    valoracion: "valoracion_extensiones"
  };
  // El precio, el texto del mensaje y la URL por sí solos no identifican una técnica.
  function addExtensionType(data, link) {
    var code;
    if (extensionPage) {
      if (link && link.dataset.extensionType !== undefined) {
        code = link.dataset.extensionType;
      } else if (data.modality) {
        code = extensionCodes[data.modality];
      } else if (data.service === "primera-puesta" && data.contact_intent === "appointment") {
        code = extensionCodes.primera_puesta;
      } else if (data.service === "extensiones-pestanas" && data.contact_intent === "valuation") {
        code = extensionCodes.valoracion;
      }
    } else if (link && path === "/tratamientos/pestanas-granollers.html") {
      // La primera puesta de 55 € agrupa pelo a pelo y volumen.
      if (link.dataset.rateId === "primera-puesta") code = extensionCodes.primera_puesta;
      if (link.dataset.rateId === "relleno") code = extensionCodes.relleno;
    }
    if (code && Object.values(extensionCodes).includes(code)) data.extension_type = code;
  }
  // Pecas y lunares comparten páginas: ni el precio ni la URL definen la consulta.
  var freckleTypes = [
    "signature_freckles", "freckles_barcelona", "freckles_granollers", "pecas_nariz",
    "pecas_mejillas", "pecas_full_face", "beauty_spot", "lunar_suerte",
    "pack_duo", "pack_fortuna", "valoracion_pecas", "valoracion_lunares"
  ];
  var freckleRates = {
    "signature-freckles": "signature_freckles", lunar: "lunar_suerte",
    "pack-duo": "pack_duo", "pack-fortuna": "pack_fortuna"
  };
  function freckleType(link) {
    var code = link.dataset.freckleType;
    if (freckleLanguage && ["blush", "contouring", "ojeras"].includes(code)) return code;
    if (code === undefined && path === "/tratamientos/micropigmentacion-granollers.html") {
      code = freckleRates[link.dataset.rateId];
    }
    return freckleTypes.includes(code) ? code : "";
  }
  var smpPage = !!scalpLanguage;
  var smpGuide = /^\/guias\/micropigmentacion-capilar-(mujer-densidad-entradas|precio-duracion-sesiones)\.html$/.test(path);
  var smpTypes = [
    "valoracion_capilar", "smp_nano", "smp_completa", "smp_hombre", "smp_mujer", "smp_entradas", "smp_coronilla",
    "smp_densidad", "smp_rapado", "smp_cicatrices", "smp_post_injerto", "smp_mantenimiento"
  ];
  // Solo códigos editoriales de la web. No deducir una ciudad de la URL de campaña ni del mensaje.
  function studioCity(link) {
    var city = link.dataset.studioCity;
    // Las páginas generales no implican una sede. Respetar las tarifas y rutas que sí la eligen.
    if (!city && !shared && !link.dataset.freckleType && !link.dataset.smpType &&
        /^\/(?:resultados|the-soul-of-nohuska|smile|guias\/micropigmentacion-labios-curacion-cuidados)\.html$/.test(path)) {
      if (link.href.indexOf("https://wa.me/") === 0) {
        var text = new URL(link.href).searchParams.get("text") || "";
        if (/\bGranollers\b/i.test(text)) return "granollers";
        if (/\bBarcelona\b/i.test(text)) return "barcelona";
      }
      return "sin-especificar";
    }
    return ["barcelona", "granollers", "sin-especificar"].includes(city) ? city : "";
  }
  // El mercado lo determina el enlace, no la ciudad de la página ni el importe.
  function smpType(link) {
    if (!(smpPage || smpGuide) || !smpTypes.includes(link.dataset.smpType)) return "";
    return ["barcelona", "granollers", "sin-especificar"].includes(link.dataset.smpLocation) ? link.dataset.smpType : "";
  }
  function contactLocation(link) {
    var city = studioCity(link);
    if (city) return city;
    if (smpType(link)) return link.dataset.smpLocation;
    if (!freckleType(link)) return locationName;
    city = link.dataset.freckleLocation;
    if (city === "granollers" || city === "barcelona") return city;
    // Las guías ofrecen ambas ciudades. No atribuir una elección a Granollers sin indicación expresa.
    if (/^\/(?:pecas\/(?:index\.html|como-tener-pecas-naturales\.html)?|guias\/micropigmentacion-pecas-curacion-cuidados\.html)$/.test(path)) return "espana";
    return locationName;
  }
  function selectedModality() {
    if (!serviceChoice) return "";
    if ((pmuPage || browMenu) && (serviceChoice.value === "micropigmentacion-cejas" || serviceChoice.value === "powder-brows")) {
      return browCode(serviceChoice.options[serviceChoice.selectedIndex].id);
    }
    if (serviceChoice.value === "limpieza-facial" && path === "/tratamientos/nohuska-men-granollers.html") return "kbeauty_men";
    if (path === "/tratamientos/extensiones-pestanas-granollers.html") {
      if (serviceChoice.value === "extensiones-pelo-a-pelo") return "pelo_a_pelo";
      if (serviceChoice.value === "extensiones-volumen") return "volumen";
      if (serviceChoice.value === "extensiones-pestanas") {
        var option = serviceChoice.options[serviceChoice.selectedIndex];
        if (option.id === "opcion-relleno") return "relleno";
        if (option.id === "opcion-retirada") return "retirada";
        if (option.textContent.startsWith("Retirada de extensiones")) return "retirada";
      }
      return "";
    }
    if (serviceChoice.value === "lifting-pestanas") {
      var id = serviceChoice.options[serviceChoice.selectedIndex].id;
      if (id === "opcion-lifting-con-tinte") return "con_tinte_vegano";
      if (id === "opcion-lifting-sin-tinte") return "sin_tinte";
    }
    if (serviceChoice.value === "cejas") {
      // El selector comparte un código de servicio para diseño y mantenimiento.
      var selected = serviceChoice.options[serviceChoice.selectedIndex];
      if (selected.id === "opcion-men-premium") return "diseno_masculino_premium";
      if (selected.id === "opcion-men-diseno") return "mantenimiento_masculino";
      if (selected.id === "opcion-diseno-cejas" || selected.id === "opcion-visagismo-cejas") return "diseno_femenino";
      if (selected.id === "opcion-depilacion-cejas" || selected.dataset.browMaintenance !== undefined) return "mantenimiento_femenino";
    }
    if (path === "/tratamientos/nohuska-men-granollers.html") return "";
    if (serviceChoice.value === "nohuska-brow") return "con_tinte_hibrido";
    if (serviceChoice.value === "laminado-cejas") return "sin_tinte";
    return "";
  }
  if (serviceChoice) serviceChoice.addEventListener("change", function () {
    if (analyticsConsent !== "granted" || !window.nohuskaAnalyticsLoaded || !selectedModality()) return;
    var data = {service: serviceChoice.value, modality: selectedModality(), page_path: path,
      source: source, campaign: campaign, location: locationName};
    if (path === "/tratamientos/nohuska-men-granollers.html") {
      data.location = serviceChoice.dataset.studioCity || locationName;
      data.audience = "men";
    }
    if (pmuPage || lashLanguage) data.page_language = pmuLanguage || lashLanguage;
    addExtensionType(data);
    addBrowType(data);
    if (isContactQa()) { data.debug_mode = true; data.test_event = true; }
    window.gtag("event", "select_service", data);
  });

  function trackContactClick(eventName, method, link, position) {
    if (analyticsConsent !== "granted" || typeof window.gtag !== "function") return;
    var eventData = {
      method: method,
      service: normalizeService(link.dataset.service || service),
      location: locationName,
      source: source,
      campaign: campaign,
      cta_position: link.dataset.ctaPosition || String(position),
      page_path: path
    };
    if (pmuPage || browLanguage || lashLanguage) eventData.page_language = pmuLanguage || lashLanguage || browLanguage;
    if (menuLanguage || freckleLanguage || scalpLanguage) eventData.page_language = menuLanguage || freckleLanguage || scalpLanguage;
    if (isContactQa()) {
      eventData.debug_mode = true;
      eventData.test_event = true;
    }
    var fixedTechnique = (extensionPage || pmuPage || browMenu) && link.dataset.fixedConsultation !== undefined;
    if (selectedModality() && (eventName === "click_call" && !fixedTechnique ||
        (eventName === "click_whatsapp" && eventData.service === serviceChoice.value && link.dataset.fixedConsultation === undefined))) {
      eventData.modality = selectedModality();
      eventData.service = serviceChoice.value;
    }
    if (link.dataset.contactIntent) eventData.contact_intent = link.dataset.contactIntent;
    // Los clics no son solicitudes. Separar alumnado y centros de las citas de clientes.
    if (path === "/formacion.html") {
      eventData.location = "granollers";
      eventData.audience = "student";
      eventData.contact_intent = "education";
      if (!/^academy(?:-|$)/.test(eventData.service)) eventData.service = "academy";
      window.gtag("event", method === "call" ? "click_academy_call" : "click_academy_whatsapp", eventData);
      return;
    }
    if (path === "/tratamientos/nohuska-men-granollers.html" || /^men-/.test(eventData.service)) {
      eventData.audience = "men";
    }
    if (link.dataset.contactIntent === "partnership") {
      eventData.location = "sin-especificar";
      eventData.audience = "b2b";
      window.gtag("event", method === "call" ? "click_partner_call" : "click_partner_whatsapp", eventData);
      return;
    }
    if (eventName === "click_whatsapp" || eventName === "click_call") {
      eventData.location = contactLocation(link);
      addExtensionType(eventData, link);
      addBrowType(eventData, link);
      var type = freckleType(link);
      if (type) {
        eventData.freckle_type = type;
      }
      var smp = smpType(link);
      if (smp) {
        eventData.smp_type = smp;
        if (eventData.location !== "sin-especificar") eventData.smp_market = "smp_" + eventData.location;
      }
    }
    // Una única emisión por clic. No acredita conversación, lead ni reserva.
    window.gtag("event", eventName, eventData);
    // Inicio explícito de cita. Ni la valoración ni la reserva se confirman en la web.
    if (eventName === "click_whatsapp" && link.dataset.contactIntent === "appointment") {
      window.gtag("event", "booking_start", eventData);
    }
  }

  function prepareWhatsApp(link) {
    try {
      var url = new URL(link.href);
      var message = url.searchParams.get("text") || "Hola Nohuska, quiero información.";
      var linkService = normalizeService(link.dataset.service || service);
      if (menuLanguage && link.dataset.f9 !== undefined) {
        var attributed = message.replace(/(WEB-[A-Z0-9_-]+-(?:GRANOLLERS|BARCELONA)-(?:ES|EN|CA)-)DIRECTO-O-DESCONOCIDO$/, "$1" + source.toUpperCase());
        if (attributed !== message) {
          url.searchParams.set("text", attributed);
          link.href = url.toString();
        }
        link.dataset.source = source;
        return;
      }
      if ((freckleLanguage && link.dataset.f6 !== undefined) || ((smpGuide || scalpLanguage) && link.dataset.f8 !== undefined)) {
        var adapted = message.replace(/(WEB-[A-Z0-9_-]+-(?:GRANOLLERS|BARCELONA|SIN-ESPECIFICAR)-(?:ES|EN|CA)-(?:VALORACION|RESERVA)-)DIRECTO-O-DESCONOCIDO$/, "$1" + source.toUpperCase());
        if (adapted !== message) {
          url.searchParams.set("text", adapted);
          link.href = url.toString();
        }
        link.dataset.source = source;
        return;
      }
      // Solo retirar el sufijo de reserva sin JS. Las referencias de otras fuentes se conservan.
      if (browLanguage && link.dataset.webReference !== undefined) {
        var fallback = "\n\nReferencia: WEB-" + [linkService, contactLocation(link), browLanguage].join("-").toUpperCase() + "-DIRECTO-O-DESCONOCIDO";
        if (message.endsWith(fallback)) message = message.slice(0, -fallback.length);
      }
      if (freckleTypes.includes(link.dataset.freckleType)) {
        message = message.replace(/\n\nReferencia: WEB-[A-Z0-9_-]+-(GRANOLLERS|BARCELONA|VALLES-ORIENTAL|ESPANA)-DIRECTO-O-DESCONOCIDO$/, "");
      }
      if (smpType(link) || studioCity(link) || link.dataset.webReference !== undefined) {
        message = message.replace(/\n\nReferencia: WEB-[A-Z0-9_-]+-(GRANOLLERS|BARCELONA|SIN-ESPECIFICAR|VALLES-ORIENTAL)-DIRECTO-O-DESCONOCIDO$/, "");
      }
      if (link.dataset.contactIntent !== "partnership" && message.indexOf("Referencia: WEB-") === -1) {
        url.searchParams.set("text", message + "\n\nReferencia: " + buildReference(linkService, contactLocation(link)));
        link.href = url.toString();
      }
      link.dataset.service = linkService;
      link.dataset.source = source;
    } catch (error) {
      // El enlace original continúa funcionando si el navegador no admite URL.
    }
  }

  // Solo se admiten destinos publicados en el HTML: nunca se copia una URL de la consulta.
  // Las tarifas tienen enlaces propios; el texto genérico solo añade la sede solicitada.
  function sharedMessage(href, city) {
    var url = new URL(href);
    var text = (url.searchParams.get("text") || "Hola, Nohuska.")
      .replace(/\n\nReferencia: WEB-[A-Z0-9_-]+-DIRECTO-O-DESCONOCIDO$/, "");
    var town = city === "barcelona" ? "Barcelona ciudad" : "Granollers";
    var street = city === "barcelona" ? "Carrer de Provença, 238" : "Av. de Sant Esteve, 40";
    // Sin selección se indican ambas tarifas; una vez elegida la sede solo queda la suya.
    text = text.replace(/(Granollers \(desde [\d.]+ €\)) o (Barcelona ciudad \(desde [\d.]+ €\))/gi,
      city === "barcelona" ? "$2" : "$1");
    text = text.replace(/Granollers o Barcelona(?: ciudad)?|Barcelona(?: ciudad)? o Granollers/gi, town);
    if (city === "barcelona" && !text.includes("Valentina")) text += "\nQuisiera consultar disponibilidad con Valentina.";
    url.searchParams.set("text", text + "\nSede: " + town + " · " + street + ".");
    return url.href;
  }
  function bindBranch() {
    var customer = shared && !mensMenu && !/^\/(?:nohuska-partners|formacion)\.html$/.test(path);
    var dynamic = [];
    if (path === "/smile.html") {
      var label = document.querySelector("[data-smile-city]");
      var toggle = document.querySelector("[data-smile-switch]");
      if (label && toggle) dynamic.push(function (city) {
        var bcn = city === "barcelona";
        label.textContent = bcn ? "Carta · Barcelona" : "Carta · Granollers";
        toggle.href = bcn ? "#cita-granollers" : "#cita-barcelona";
        toggle.textContent = bcn ? "Ver carta para Granollers" : "Ver carta para Barcelona";
      });
    }
    document.querySelectorAll('a[href]').forEach(function (link) {
      var d = link.dataset;
      if (d.cambioSede !== undefined || d.contactIntent === "partnership") return;
      var wa = link.href.indexOf("https://wa.me/34624011715?") === 0;
      var phone = link.href.indexOf("tel:") === 0;
      var generic = customer && (wa || phone) && !isBranch(d.studioCity) &&
        !isBranch(d.smpLocation) && !isBranch(d.freckleLocation);
      if (!generic && !d.hrefGranollers && !d.hrefBarcelona) return;
      var original = {href:link.href, city:d.studioCity};
      var price = d.priceBarcelona && d.priceGranollers && link.querySelector(".pack-price");
      dynamic.push(function (city) {
        if (price) price.textContent = city === "barcelona" ? d.priceBarcelona : d.priceGranollers;
        // La carta visible de Smile comienza en Granollers. No fijar los contactos genéricos.
        if (price && path === "/smile.html" && d.rateId && !isBranch(city)) city = "granollers";
        var target = city === "barcelona" ? d.hrefBarcelona : city === "granollers" ? d.hrefGranollers : "";
        var assigned = isBranch(city) && (target || generic);
        if (wa || phone || d.studioCity !== undefined || /google\.com\/maps/.test(original.href)) {
          if (assigned) d.studioCity = city;
          else if (original.city !== undefined) d.studioCity = original.city;
          else delete d.studioCity;
        }
        link.href = target || (assigned && wa ? sharedMessage(original.href, city) : original.href);
        if (wa) prepareWhatsApp(link);
      });
    });
    var active;
    function syncBranch() {
      locationName = getLocation();
      if (locationName === active) return;
      active = locationName;
      dynamic.forEach(function (apply) { apply(active); });
      if (path === "/contacto.html" && window.dispatchEvent) {
        window.dispatchEvent(new CustomEvent("nohuska:sede", {detail:active}));
      }
    }
    syncBranch();
    window.addEventListener("hashchange", syncBranch);
    window.addEventListener("popstate", syncBranch);
    window.addEventListener("pageshow", syncBranch);
  }
  if (shared || mensMenu) bindBranch();

  // La técnica y la tarifa viajan con la elección de estudio. El fragmento
  // solo sirve de clave: todos los destinos proceden del HTML de Nohuska.
  function bindTreatmentSwitch() {
    var config = document.body.dataset;
    var destinations = new URLSearchParams(config.cambioAnclas);
    var choice = document.querySelector("[data-consultation-choice]");
    var switches = document.querySelectorAll("a[data-cambio-tratamiento]");
    var manual = false;
    function update() {
      var key = window.location.hash.slice(1);
      if (manual && choice && choice.value) {
        var option = choice.options[choice.selectedIndex];
        key = option.dataset.browMaintenance !== undefined ? "depilacion-cejas" : option.id || option.value;
      }
      var href = destinations.get(key) || config.cambioDefecto;
      switches.forEach(function (link) { link.href = href; });
    }
    if (choice) choice.addEventListener("change", function () { manual = true; update(); });
    window.addEventListener("hashchange", update);
    window.addEventListener("popstate", update);
    window.addEventListener("pageshow", update);
    update();
  }
  if (document.body && document.body.dataset && document.body.dataset.cambioDefecto) bindTreatmentSwitch();

  document.querySelectorAll('a[href^="https://wa.me/34624011715"]').forEach(function (link, index) {
    prepareWhatsApp(link);
    if (!link.dataset.ctaPosition) link.dataset.ctaPosition = "whatsapp-" + (index + 1);
    link.addEventListener("click", function () {
      trackContactClick("click_whatsapp", "whatsapp", link, index + 1);
    });
  });

  document.querySelectorAll('a[href^="tel:"]').forEach(function (link, index) {
    link.addEventListener("click", function () {
      trackContactClick("click_call", "call", link, index + 1);
    });
  });

  document.querySelectorAll('a[href*="booksy.com"]').forEach(function (link, index) {
    link.addEventListener("click", function () {
      trackContactClick("click_booksy", "booksy", link, index + 1);
    });
  });

  document.querySelectorAll('a[href^="tel:"]').forEach(function (link, index) {
    link.dataset.service = normalizeService(link.dataset.service || service);
    link.dataset.source = source;
    if (!link.dataset.ctaPosition) link.dataset.ctaPosition = "telefono-" + (index + 1);
  });

  // Solo los contactos persistentes siguen un enlace profundo. Los precios y mensajes
  // provienen de la tarifa ya publicada, con su referencia y sin copiar texto del hash.
  var barcelonaBrows = path === "/tratamientos/micropigmentacion-cejas-barcelona.html";
  if (freckleLanguage || barcelonaBrows || smpPage || /^\/tratamientos\/(freckles-barcelona|micropigmentacion(-pecas)?-granollers)\.html$/.test(path)) {
    var barcelonaFreckles = path === "/tratamientos/freckles-barcelona.html";
    var facialMenu = path === "/tratamientos/micropigmentacion-granollers.html";
    var contactObserver = null;
    var contactFields = ["service", "freckleType", "freckleLocation", "smpType", "smpLocation", "contactIntent"];
    var sticky = Array.from(document.querySelectorAll(".header-cta a, .mobile-bar a, a.wa-float"))
      .filter(function (a) {
        // En cejas solo cambia «Reservar»: la valoración gratuita y el teléfono son independientes.
        if (barcelonaBrows) return a.dataset.contactIntent === "appointment" && a.href.startsWith("https://wa.me/34624011715?");
        return /^(tel:|https:\/\/wa\.me\/34624011715\?)/.test(a.href);
      })
      .map(function (a) { return {link:a, href:a.href, original:Object.assign({}, a.dataset)}; });

    var freckleContacts = freckleLanguage ?
      Array.from(document.querySelectorAll('a[href^="https://wa.me/34624011715"]')).filter(function (a) {
        return a.dataset.f6 !== undefined && contactLocation(a) === locationName && freckleType(a) &&
          !sticky.some(function (item) { return item.link === a; });
      }) : [];

    function restoreStickyContacts() {
      sticky.forEach(function (item) {
        if (item.link.href !== item.href) item.link.href = item.href;
        contactFields.forEach(function (key) {
          if (item.original[key] === undefined) delete item.link.dataset[key];
          else item.link.dataset[key] = item.original[key];
        });
      });
    }

    function updateStickyContacts() {
      if (contactObserver) contactObserver.disconnect();
      contactObserver = null;
      restoreStickyContacts();
      var id = window.location.hash.slice(1);
      var anchor = id && document.getElementById(id);
      if (!anchor) return;
      var target;
      if (freckleLanguage) {
        var key = /^(lunares|lunares-de-la-suerte|valoracion-lunares)$/.test(id) ? "beauty-spot" : id;
        if (!/^(beauty-spot|pack-duo|pack-fortuna|pecas-nariz|pecas-mejillas|pecas-full-face|blush|contouring|ojeras)$/.test(key)) return;
        var zone = key.startsWith("pecas-");
        target = freckleContacts.find(function (a) {
          return zone ? a.id === key : a.dataset.service === key;
        });
      } else if (barcelonaBrows) {
        if (!/^(microblading|nanoblading)$/.test(id) || anchor.dataset.service !== id ||
            anchor.dataset.contactIntent !== "appointment" || studioCity(anchor) !== "barcelona") return;
        target = anchor;
      } else if (smpPage) {
        // Tanto la sección como su enlace de valoración apuntan al mismo servicio.
        var targetId = /^(valoracion-)?densidad-femenina$/.test(id) ? "micropigmentacion-femenina" : id;
        if (!/^(nano-capilar|rapado|entradas|coronilla|densidad|efecto-rapado|cicatrices|cicatrices-fue|cicatriz-fut|post-injerto|mantenimiento|micropigmentacion-femenina|micropigmentacion-masculina)$/.test(targetId)) return;
        target = document.querySelector('main a[data-smp-target="' + targetId + '"]');
      } else if (!facialMenu && /^(pecas-nariz|pecas-mejillas|pecas-full-face)$/.test(id)) {
        target = anchor;
      } else if (facialMenu && id === "signature-freckles") {
        target = document.querySelector('main a[data-rate-id="signature-freckles"]');
      } else if (barcelonaFreckles || facialMenu) {
        if (/^(pack-duo|pack-fortuna|valoracion-lunares)$/.test(id)) target = anchor;
        if (/^(lunares|lunares-de-la-suerte|beauty-spot)$/.test(id)) {
          target = barcelonaFreckles ? document.getElementById("beauty-spot") :
            document.querySelector('#lunares a[data-freckle-type="lunar_suerte"]');
        }
      }
      if (!target || !/^https:\/\/wa\.me\/34624011715\?/.test(target.href)) return;
      if (!barcelonaBrows && !(smpPage ? smpType(target) : freckleType(target))) return;
      var template = new URL(target.href);
      var text = template.searchParams.get("text");
      if (!text) return;
      sticky.forEach(function (item) {
        var a = item.link;
        if (freckleLanguage) {
          var call = item.href.startsWith("tel:");
          var intent = id === "valoracion-lunares" ? "valuation" : item.original.contactIntent;
          var choice = call || zone ? target : freckleContacts.find(function (link) {
            return link.dataset.service === target.dataset.service && link.dataset.contactIntent === intent;
          });
          if (!choice) return;
          a.dataset.service = choice.dataset.service;
          a.dataset.freckleType = id === "valoracion-lunares" ? "valoracion_lunares" :
            key === "beauty-spot" ? "beauty_spot" : freckleType(choice);
          a.dataset.freckleLocation = contactLocation(choice);
          if (!call) {
            a.dataset.contactIntent = intent;
            var appointment = zone && intent === "appointment" && choice.dataset.f6Appointment;
            if (appointment && appointment.startsWith("https://wa.me/34624011715?text=")) {
              a.href = appointment;
              prepareWhatsApp(a);
            } else {
              a.dataset.contactIntent = choice.dataset.contactIntent;
              a.href = choice.href;
            }
          }
          return;
        }
        a.dataset.service = target.dataset.service;
        if (barcelonaBrows) {
          a.href = target.href;
          return;
        }
        if (smpPage) {
          a.dataset.service = target.dataset.service;
          a.dataset.smpType = target.dataset.smpType;
          a.dataset.smpLocation = target.dataset.smpLocation;
          if (!item.href.startsWith("tel:")) {
            a.dataset.contactIntent = target.dataset.contactIntent;
            a.href = target.href;
          }
          return;
        }
        a.dataset.freckleType = freckleType(target);
        a.dataset.freckleLocation = contactLocation(target);
        if (item.href.startsWith("tel:")) return;
        var appointment = item.original.contactIntent === "appointment" && id !== "valoracion-lunares";
        a.dataset.contactIntent = appointment ? "appointment" : "valuation";
        template.searchParams.set("text", appointment ?
          text.replace("Quisiera una valoración gratuita.", "Quisiera pedir cita.") :
          text.replace("Quisiera pedir cita.", "Quisiera una valoración gratuita."));
        a.href = template.toString();
      });

      // En Barcelona pecas y lunares comparten sección, pero no párrafo. Esperar al
      // primer encuadre del destino para no anularlo durante el salto inicial.
      if (!window.IntersectionObserver) return;
      // Varias tarifas comparten una sección larga: no arrastrar la del primer enlace
      // hasta el final de la carta. En las introducciones sí se sigue la sección completa.
      var block = (barcelonaBrows || (smpPage && anchor === target)) ? anchor : anchor.closest(barcelonaFreckles ? "p" : "section") || anchor;
      var reached = false;
      contactObserver = new window.IntersectionObserver(function (entries, observer) {
        if (observer !== contactObserver) return;
        for (var entry of entries) {
          if (entry.isIntersecting) reached = true;
          else if (reached) {
            observer.disconnect();
            contactObserver = null;
            restoreStickyContacts();
            break;
          }
        }
      });
      contactObserver.observe(block);
    }
    window.addEventListener("hashchange", updateStickyContacts);
    if (freckleLanguage) window.addEventListener("pageshow", updateStickyContacts);
    updateStickyContacts();
  }

  // Solo las rutas explícitas de la carta cambian los enlaces generales.
  if (path === "/tratamientos/limpieza-facial-coreana-granollers.html") {
    var facialLinks = Array.from(document.querySelectorAll('a[href^="https://wa.me/34624011715"], a[href^="tel:"]'))
      .filter(function (a) { return a.dataset.fixedConsultation === undefined; })
      .map(function (a) { return { link: a, href: a.href, code: a.dataset.service }; });
    var facialRoutes = {
      "facial-hombre": ["kbeauty-men", "K-Beauty Luxury Facial de Nohuska Men"],
      "dermaplaning": ["silk-skin-ritual", "Silk Skin Ritual (K-Beauty con Dermaplaning)"],
      "dermapen": ["dermapen", "Dermapen · Advanced Skin Ritual"],
      "rutina": ["skin-consulting", "K-Beauty Skin Consulting"],
      "programas": ["skin-programs", "los programas de cuidado facial"],
      "luxury-skin-journey": ["luxury-skin-journey", "Luxury Skin Journey"],
      "diamond-skin-journey": ["diamond-skin-journey", "Diamond Skin Journey"],
      "valoracion-piel": ["valoracion-piel", "una valoración gratuita de mi piel"]
    };
    function updateFacialContact() {
      var id = window.location.hash.slice(1);
      var route = Object.prototype.hasOwnProperty.call(facialRoutes, id) ? facialRoutes[id] : null;
      if (/^dermapen-(facial|cuello|escote|3|5)$/.test(id)) {
        var row = document.getElementById(id);
        if (row) route = [id, row.textContent.trim()];
      }
      facialLinks.forEach(function (item) {
        var a = item.link;
        a.dataset.service = route ? route[0] : item.code;
        if (!a.dataset.contactIntent || item.href.startsWith("tel:")) return;
        if (!route) { a.href = item.href; return; }
        var appointment = a.dataset.contactIntent === "appointment";
        var text = appointment
          ? "Hola, me gustaría solicitar cita para " + route[1] + ". ¿Qué disponibilidad tenéis?"
          : "Hola, me interesa " + route[1] + ". ¿Podría solicitar una valoración gratuita de mi piel?";
        if (id === "valoracion-piel" && !appointment) text = "Hola, me gustaría solicitar una valoración gratuita de mi piel para saber qué tratamiento facial me recomendáis.";
        text += "\nSede: Granollers · Av. de Sant Esteve, 40.";
        var url = new URL(item.href);
        url.searchParams.set("text", text + "\n\nReferencia: " + buildReference(route[0]));
        a.href = url.toString();
      });
    }
    window.addEventListener("hashchange", updateFacialContact);
    updateFacialContact();
  }

  // Quien entra por la tarifa de tinte o del pack no debe pedir extensiones.
  if (path === "/tratamientos/pestanas-granollers.html") {
    var contacts = Array.from(document.querySelectorAll('a[href^="https://wa.me/34624011715"], a[href^="tel:"]'))
      .filter(function (link) { return !link.dataset.rateId && link.dataset.fixedConsultation === undefined; })
      .map(function (link) { return { link: link, href: link.href, code: link.dataset.service }; });
    function updateLashContact() {
      var tint = window.location.hash === "#tinte-pestanas";
      var pack = window.location.hash === "#korean-gaze";
      var code = tint ? "tinte-pestanas" : pack ? "korean-gaze" : "";
      contacts.forEach(function (item) {
        var link = item.link;
        link.dataset.service = code || item.code;
        if (!link.dataset.contactIntent || item.href.startsWith("tel:")) return;
        if (!code) { link.href = item.href; return; }
        var appointment = link.dataset.contactIntent === "appointment";
        var treatment = tint ? "tinte de pestañas sin lifting" : "Korean Gaze™ (Natural Brow™ y lifting coreano con tinte)";
        var text = appointment
          ? "Hola, quiero solicitar cita para " + treatment + (tint ? " de 10 €" : " de 85 €") + ". ¿Qué disponibilidad tenéis?"
          : "Hola, me gustaría una valoración gratuita para " + treatment + ". ¿Podríais asesorarme?";
        text += "\nSede: Granollers · Av. de Sant Esteve, 40.";
        var url = new URL(item.href);
        url.searchParams.set("text", text + "\n\nReferencia: " + buildReference(code));
        link.href = url.toString();
      });
    }
    window.addEventListener("hashchange", updateLashContact);
    updateLashContact();
  }

  document.querySelectorAll('a[href*="google.com/maps"], a[href*="maps.google.com"], a[href*="maps.app.goo.gl"]').forEach(function (link, index) {
    link.addEventListener("click", function () {
      if (analyticsConsent !== "granted" || typeof window.gtag !== "function") return;
      var eventData = {
        service: link.dataset.service || service,
        location: studioCity(link) || locationName,
        source: source,
        campaign: campaign,
        cta_position: link.dataset.ctaPosition || "mapa-" + (index + 1),
        page_path: path
      };
      if (pmuPage || browLanguage || lashLanguage) eventData.page_language = pmuLanguage || lashLanguage || browLanguage;
      if (menuLanguage || freckleLanguage || scalpLanguage) eventData.page_language = menuLanguage || freckleLanguage || scalpLanguage;
      window.gtag("event", "maps_click", eventData);
    });
  });
})();
