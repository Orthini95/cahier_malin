// Copie les bibliothèques JavaScript depuis node_modules vers les dossiers publics.
// Lancer : npm run vendor   (les fichiers copiés sont déjà dans le dépôt : inutile sauf mise à jour)
import { copyFileSync, mkdirSync } from 'node:fs';
const nm = 'node_modules/';
const files = [
  [nm + 'canvas-confetti/dist/confetti.browser.js', 'app/vendor/confetti.browser.js'],
  [nm + 'html-to-image/dist/html-to-image.js', 'app/vendor/html-to-image.js'],
  [nm + 'gsap/dist/gsap.min.js', 'vendor/gsap.min.js'],
  [nm + 'gsap/dist/ScrollTrigger.min.js', 'vendor/ScrollTrigger.min.js'],
  [nm + 'lenis/dist/lenis.min.js', 'vendor/lenis.min.js'],
  [nm + 'lenis/dist/lenis.css', 'vendor/lenis.css'],
  [nm + 'vanilla-tilt/dist/vanilla-tilt.min.js', 'vendor/vanilla-tilt.min.js'],
];
mkdirSync('app/vendor', { recursive: true }); mkdirSync('vendor', { recursive: true });
for (const [a, b] of files) { copyFileSync(a, b); console.log('✔', b); }
