document.documentElement.classList.add("js");
// Progressive enhancement only: without JS every link still works and the menu falls back to the footer links.
(() => {
  const nav = document.querySelector("[data-nav]");
  const toggle = document.querySelector("[data-menu-toggle]");
  const dropdowns = [...document.querySelectorAll("[data-dropdown]")];
  const menuLabels = document.documentElement.lang === "en" ? ["Open menu", "Close menu"] :
    document.documentElement.lang === "ca" ? ["Obre el menú", "Tanca el menú"] : ["Abrir menú", "Cerrar menú"];

  const setDropdown = (button, open) => {
    button.setAttribute("aria-expanded", String(open));
    document.getElementById(button.getAttribute("aria-controls")).hidden = !open;
  };
  const closeAll = () => dropdowns.forEach(b => setDropdown(b, false));

  dropdowns.forEach(button => button.addEventListener("click", event => {
    event.stopPropagation();
    const open = button.getAttribute("aria-expanded") !== "true";
    closeAll();
    setDropdown(button, open);
  }));

  const setMenu = open => {
    nav.classList.toggle("is-open", open);
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", menuLabels[open ? 1 : 0]);
    if (!open) closeAll();
  };
  toggle?.addEventListener("click", () => setMenu(!nav.classList.contains("is-open")));
  nav?.addEventListener("click", event => {
    if (event.target.closest("a") && nav.classList.contains("is-open")) setMenu(false);
  });
  matchMedia("(max-width:1280px)").addEventListener("change", () => setMenu(false));

  document.addEventListener("click", event => {
    if (!event.target.closest(".nav-item")) closeAll();
    if (!event.target.closest("[data-nav], [data-menu-toggle]") && nav.classList.contains("is-open")) setMenu(false);
  });
  document.addEventListener("keydown", event => {
    if (event.key !== "Escape") return;
    const openButton = dropdowns.find(b => b.getAttribute("aria-expanded") === "true");
    closeAll();
    if (openButton) openButton.focus();
    else if (nav.classList.contains("is-open")) { setMenu(false); toggle.focus(); }
  });
})();

// Before/after sliders: a native range input drives the split so it works with keyboard, touch and screen readers.
document.querySelectorAll("[data-ba]").forEach(frame => {
  const range = frame.querySelector("input[type=range]");
  const update = () => frame.style.setProperty("--pos", range.value + "%");
  range.addEventListener("input", update);
  update();
});

// Scroll reveal. Content is visible by default; the .js class opts in, and reduced motion skips it in CSS.
(() => {
  const items = document.querySelectorAll(".reveal");
  if (!("IntersectionObserver" in window)) return items.forEach(el => el.classList.add("is-in"));
  const io = new IntersectionObserver(entries => entries.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add("is-in"); io.unobserve(e.target); }
  }), { rootMargin: "0px 0px -8% 0px" });
  items.forEach(el => io.observe(el));
})();

// Results filter: toggle buttons with aria-pressed.
document.querySelectorAll(".filters").forEach(group => {
  const buttons = [...group.querySelectorAll("[data-filter]")];
  const items = document.querySelectorAll(".results-item");
  buttons.forEach(b => b.addEventListener("click", () => {
    buttons.forEach(x => x.setAttribute("aria-pressed", String(x === b)));
    items.forEach(it => { it.hidden = b.dataset.filter !== "all" && it.dataset.cat !== b.dataset.filter; });
    items.forEach(it => it.querySelector(".reveal")?.classList.add("is-in"));
  }));
});

// Consent and contact measurement share the existing nohuska-conversiones.js controller.

// Google map only after an explicit click, so no data reaches Google by just visiting.
document.querySelectorAll("[data-map-load]").forEach(button => {
  const box = button.closest("[data-map]");
  const label = document.querySelector("[data-map-title]");
  const placeholder = Array.from(box.childNodes);
  let barcelona = false;
  window.addEventListener("nohuska:sede", event => {
    const next = event.detail === "barcelona";
    if (next === barcelona) return;
    barcelona = next;
    if (label) label.textContent = barcelona ? "Mapa de Barcelona" : "Mapa de Granollers";
    // No conservar un mapa de la otra sede ni cargar Google sin otro clic.
    box.replaceChildren(...placeholder);
  });
  button.addEventListener("click", () => {
    const frame = document.createElement("iframe");
    const place = barcelona ? "Carrer de Provença, 238, bajos, 08008 Barcelona" :
      "Nohuska Beauty Lab, Avinguda Sant Esteve 40, Granollers";
    frame.src = "https://www.google.com/maps?q=" + encodeURIComponent(place) + "&output=embed";
    frame.title = "Mapa: Nohuska Beauty Lab en " + (barcelona ? "Barcelona" : "Granollers");
    frame.loading = "lazy";
    frame.referrerPolicy = "no-referrer-when-downgrade";
    frame.style.cssText = "width:100%;height:320px;border:0;border-radius:10px";
    box.replaceChildren(frame);
  });
});

// Google reviews through the official Places API (New). Only on request, then remembered, so no visitor data reaches Google by default.
(() => {
  const box = document.querySelector("[data-reviews]");
  const key = box?.dataset.key;
  if (!key) return;
  const list = box.querySelector("[data-reviews-list]");
  const consent = box.querySelector("[data-reviews-consent]");
  const el = (tag, text, cls) => Object.assign(document.createElement(tag), cls ? { className: cls } : {}, text != null ? { textContent: text } : {});

  const load = async () => {
    try { localStorage.setItem("nohuska-reviews", "1"); } catch {}
    consent.querySelector("p").textContent = "Cargando reseñas de Google…";
    try {
      const res = await fetch("https://places.googleapis.com/v1/places:searchText", {
        method: "POST",
        headers: { "Content-Type": "application/json", "X-Goog-Api-Key": key, "X-Goog-FieldMask": "places.reviews,places.googleMapsUri" },
        body: JSON.stringify({ textQuery: box.dataset.query, languageCode: "es" }),
      });
      if (!res.ok) throw new Error(res.status);
      const reviews = (await res.json()).places?.[0]?.reviews ?? [];
      if (!reviews.length) throw new Error("no reviews");
      // Text is inserted with textContent only: review content is third-party data.
      list.replaceChildren(...reviews.slice(0, 4).map(r => {
        const card = el("article", null, "review-card");
        card.append(el("span", "★".repeat(Math.round(r.rating ?? 5)), "stars"), el("p", r.text?.text ?? r.originalText?.text ?? ""));
        const foot = el("footer");
        const who = el("a", r.authorAttribution?.displayName ?? "Usuario de Google");
        if (/^https:\/\//.test(r.authorAttribution?.uri ?? "")) Object.assign(who, { href: r.authorAttribution.uri, target: "_blank", rel: "noopener" });
        foot.append(who, el("span", r.relativePublishTimeDescription ?? ""));
        card.append(foot);
        return card;
      }));
      consent.replaceChildren(el("p", "Reseñas de Google, mostradas tal cual a través de la API oficial.", "reviews-attribution"));
    } catch {
      consent.querySelector("p").textContent = "No se han podido cargar ahora. Puedes leerlas directamente en Google.";
    }
  };

  box.querySelector("[data-reviews-load]")?.addEventListener("click", load);
  let remembered = false;
  try { remembered = localStorage.getItem("nohuska-reviews") === "1"; } catch {}
  if (remembered) load();
})();

// Autoplay videos: always muted, each with a pause button (WCAG 2.2.2); reduced-motion users start paused.
document.querySelectorAll("[data-video-box]").forEach(box => {
  const video = box.querySelector("[data-autoplay]"), toggle = box.querySelector("[data-video-toggle]"), sound = box.querySelector("[data-video-sound]");
  if (!video || !toggle) return;
  const pauseLabel = toggle.textContent;
  const set = paused => { paused ? video.pause() : video.play().catch(() => {}); toggle.setAttribute("aria-pressed", String(paused)); toggle.textContent = paused ? pauseLabel.replace("Pausar", "Reproducir") : pauseLabel; };
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) set(true);
  toggle.addEventListener("click", () => set(!video.paused));
  // Loop by hand: the loop attribute stalls on servers without byte-range support, so restart (and re-fetch if seeking fails).
  video.loop = false;
  video.addEventListener("ended", () => {
    if (toggle.getAttribute("aria-pressed") === "true") return;
    video.currentTime = 0;
    video.play().catch(() => {});
    setTimeout(() => { if (video.ended || video.currentTime === 0 && video.paused) { video.load(); video.play().catch(() => {}); } }, 600);
  });
  // Browsers only autoplay muted video, so sound is opt-in.
  sound?.addEventListener("click", () => {
    video.muted = !video.muted;
    if (!video.muted) set(false);
    sound.setAttribute("aria-pressed", String(!video.muted));
    sound.textContent = video.muted ? "Activar sonido" : "Silenciar";
  });
});
