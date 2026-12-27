'use strict';
// Único cambio autorizado en el controlador del menú: las dos etiquetas accesibles.
module.exports = js=>js
  .replace('  const dropdowns = [...document.querySelectorAll("[data-dropdown]")];',
    '$&\n  const menuLabels = document.documentElement.lang === "en" ? ["Open menu", "Close menu"] :\n    document.documentElement.lang === "ca" ? ["Obre el menú", "Tanca el menú"] : ["Abrir menú", "Cerrar menú"];')
  .replace('open ? "Cerrar menú" : "Abrir menú"', 'menuLabels[open ? 1 : 0]');
