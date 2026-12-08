// Preserve old homepage bookmarks whose content now has its own editorial page.
(() => {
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
    const target = destinations[location.hash.slice(1)];
    if (target) location.replace(target);
  };
  resolve();
  addEventListener('hashchange', resolve);
})();
