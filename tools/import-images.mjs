// Importa le immagini degli esercizi da Workout Guide (Bryl Lim, CC BY-SA 4.0, vedi docs/CREDITS.md).
// Uso: node tools/import-images.mjs <cartella del pacchetto @bryllim/workout-guide estratto>
// Legge tools/images-map.json (slug Ferro → slug Workout Guide), copia i fotogrammi in img/ex/
// e genera data/images.js. I file sono copiati senza modifiche.
import fs from 'node:fs';
const PKG = process.argv[2];
if (!PKG || !fs.existsSync(`${PKG}/manifest.json`)) { console.error('Cartella del pacchetto non valida'); process.exit(1); }
const map = JSON.parse(fs.readFileSync('tools/images-map.json', 'utf8'));
// Nei disegni il fotogramma 1 è di solito la posizione di massima contrazione e il 3 quella opposta.
// Per questi esercizi la posizione iniziale è il fotogramma 1 (es. panca: si parte a braccia tese).
const START1 = new Set(['bench-press','incline-bench-press','decline-bench-press','dumbbell-bench-press','incline-dumbbell-press','decline-dumbbell-press',
  'smith-machine-bench-press','machine-chest-press','dumbbell-fly','pec-deck','chest-dip','assisted-dip','sumo-deadlift','squat','front-squat','smith-machine-squat',
  'leg-press','walking-lunge','step-up','romanian-deadlift','hip-adduction-machine','reverse-curl','wrist-curl','wrist-extension','skull-crusher','dumbbell-skull-crusher',
  'dumbbell-overhead-tricep-extension','close-grip-bench-press','bench-dip','dead-bug','mountain-climber','weighted-russian-twist','pallof-press','burpee']);
// Esercizi isometrici: una sola posizione.
const ISO = new Set(['plank','side-plank','hollow-body-hold','farmer-carry']);
const IMG = {}, used = new Set();
for (const [ours, wg] of Object.entries(map)) {
  const frames = ISO.has(wg) ? [1] : START1.has(wg) ? [1, 3] : [3, 1];
  IMG[ours] = frames.map(f => `img/ex/${wg}-${f}.png`);
  frames.forEach(f => used.add([wg, f]));
}
fs.rmSync('img/ex', { recursive: true, force: true }); fs.mkdirSync('img/ex', { recursive: true });
let bytes = 0;
for (const [wg, f] of used) { const src = `${PKG}/assets/${wg}/frame-${f}.png`; fs.copyFileSync(src, `img/ex/${wg}-${f}.png`); bytes += fs.statSync(src).size; }
const files = [...new Set(Object.values(IMG).flat())].sort();
fs.writeFileSync('data/images.js', `// GENERATO da tools/import-images.mjs: non modificare a mano.
// Immagini degli esercizi: Workout Guide di Bryl Lim (https://bryllim.com), pose originali in parte di Everkinetic,
// licenza CC BY-SA 4.0 (https://creativecommons.org/licenses/by-sa/4.0/). Vedi docs/CREDITS.md.
// Script classico (non modulo): lo usano sia l'app (import) sia il service worker (importScripts).
// FERRO_IMG[slug] = [posizione iniziale, posizione finale] (una sola immagine per gli esercizi isometrici).
self.FERRO_IMG = ${JSON.stringify(IMG, null, 0).replace(/\],/g, '],\n  ')};
self.FERRO_IMG_FILES = ${JSON.stringify(files).replace(/","/g, '",\n  "')};
`);
console.log(`esercizi con immagini: ${Object.keys(IMG).length}, file: ${files.length}, ${(bytes / 1048576).toFixed(1)} MB`);
