import { isLensSupported, liquidGlass } from './lens.js';

const transparency = window.matchMedia('(prefers-reduced-transparency: reduce)');
const surfaces = document.querySelectorAll('.header-inner, .cta, .watch, .film-glass');
let lenses = [];

function updateRefraction() {
  lenses.forEach((lens) => lens.destroy());
  lenses = transparency.matches
    ? []
    : Array.from(surfaces, (surface) => liquidGlass(surface, {
        rim: 20,
        edge: 1.2,
        power: 2.6,
        dispersion: 0.16,
      }));
}

if (isLensSupported()) {
  updateRefraction();
  transparency.addEventListener('change', updateRefraction);
}
