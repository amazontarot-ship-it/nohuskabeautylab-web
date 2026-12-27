// Preserve old homepage bookmarks whose content now has its own editorial page.
(() => {
  // Páginas legales y 404: solo los enlaces de regreso, sin analítica ni almacenamiento.
  if (typeof document !== 'undefined' && document.currentScript?.hasAttribute('data-retorno-sede')) {
    const links = Array.from(document.querySelectorAll('a[data-href-granollers], a[data-href-barcelona]'),
      link => ({link, original:link.href}));
    const restore = () => {
      const city = new URLSearchParams(location.search).get('sede');
      for (const {link, original} of links) {
        const data = link.dataset;
        if (data.cambioSede !== undefined) continue;
        const url = city === 'barcelona' ? data.hrefBarcelona : city === 'granollers' ? data.hrefGranollers : null;
        link.href = url || original;
      }
    };
    restore();
    addEventListener('pageshow', restore);
    addEventListener('popstate', restore);
    return;
  }
  const destinations = {
    nohuska: 'valentina.html#quien-soy',
    'higiene-seguridad': 'valentina.html#higiene',
    formacion: 'formacion.html',
    'valoracion-capilar': 'tratamientos/micropigmentacion-capilar-granollers.html',
    'capillary-title': 'tratamientos/micropigmentacion-capilar-granollers.html',
    referencias: '#resultados',
    'opinion-source-title': '#opiniones',
    'seo-paths-title': '#tratamientos',
    'quick-booking-title': 'contacto.html',
    'christmas-glow-title': 'navidad-2026.html',
    navlinks: '#main-nav'
  };
  const resolve = () => {
    const key = location.hash.slice(1);
    if (!Object.prototype.hasOwnProperty.call(destinations, key)) return;
    let target = destinations[key];
    if (location.search && !target.startsWith('#')) {
      const current = new URLSearchParams(location.search);
      const shared = /^(valentina|contacto|formacion)\.html/.test(target);
      if (current.get('sede') === 'barcelona') {
        target = target.replace('micropigmentacion-capilar-granollers.html', 'micropigmentacion-capilar-barcelona.html');
      }
      const [file, fragment] = target.split('#');
      const params = new URLSearchParams();
      for (const [name, value] of current) {
        if (/^utm_(source|medium|campaign|content|term|id)$/.test(name) ||
            (name === 'sede' && shared && /^(barcelona|granollers)$/.test(value))) params.set(name, value);
      }
      target = file + (params.toString() ? '?' + params : '') + (fragment ? '#' + fragment : '');
    }
    location.replace(target);
  };
  resolve();
  addEventListener('hashchange', resolve);
})();
