# Acciaio nero (ex Ferro) – istruzioni per Claude Code

## Progetto
PWA personale per la palestra di Federico, chiamata **Acciaio nero** dalla v5.0 (repository, indirizzo, chiave dei dati e nomi tecnici restano "ferro"), usata su Android (Chrome, app installata).
Le specifiche complete, le priorità e il piano a fasi sono in **`docs/SPEC.md`**: leggilo prima di ogni lavoro e aggiornalo quando cambia qualcosa.

## Chi la usa e come lavorare con lui
- Federico è un ingegnere meccanico/meccatronico, non uno sviluppatore web: spiegagli le scelte tecniche in modo chiaro e conciso.
- Risposte dirette ed esaustive, senza prolissità. In italiano.
- Se manca un'informazione necessaria, **chiedila** invece di ipotizzarla. Le decisioni prese e quelle aperte sono in `docs/SPEC.md` §7.
- Lavora una fase alla volta (SPEC §6). A fine fase: test, commit, push, poi chiedi a Federico di provare sul telefono.

## Stack e vincoli
- HTML, CSS e JavaScript vanilla, senza framework e senza build. Moduli ES nativi (`<script type="module">`).
- Nessun backend. Dati in `localStorage`, chiave `ferro.v1` (schema v5 in `S.v`, descritto in testa a `js/store.js`; prima di ogni migrazione copia dei dati originali in `ferro.v<versione>.backup`). Se diventano pesanti (immagini) si valuta IndexedDB.
- **Mai perdere i dati dell'utente**: ogni modifica allo schema richiede una migrazione versionata (`S.v`) testata su un backup v1 reale.
- Offline obbligatorio: ogni nuovo file statico va aggiunto ad `ASSETS` in `sw.js`, e **a ogni rilascio va incrementata `CACHE`** (`ferro-v1` → `ferro-v2` …).
- UI in italiano, tema scuro, uso con una mano: pulsanti ≥ 44 px, `inputmode` numerico per kg e ripetizioni.
- Niente librerie da CDN: l'app deve funzionare offline. Un'eventuale libreria va copiata nel repository, verificandone la licenza.

## Copyright
- Gli screen in `docs/riferimento/` (Wellness in cloud, © EvolutionFit) servono **solo come riferimento di funzionalità e layout**. Non copiare immagini, illustrazioni o testi di quell'app.
- `docs/riferimento/` è in `.gitignore` e non va mai pubblicata.
- Per immagini e dati degli esercizi usare solo fonti con licenza verificata (vedi SPEC §4). Annotare fonte e licenza in `docs/CREDITS.md`.

## Struttura attuale
- `index.html`: solo markup. Carica `css/app.css` e `js/main.js` (`<script type="module">`).
- `js/`: `main` (eventi, azioni `data-a`, avvio), `util`, `store` (stato `S`, `load`/`save`, `setState`), `ui` (stato UI `ui.*`, `render`, pannello, selettore esercizi), `train` (giorni, card, serie, spunta), `timer`, `program` (giorni del programma), `diary` (calendario e giorni passati), `exercise` (scheda esercizio, schema muscolare, editor), `progress`, `charts`, `settings` (impostazioni e backup).
- Ogni modulo di schermata esporta `actions`. `main.js` le unisce: un pulsante con `data-a="nome"` chiama `actions.nome`.
- `data/exercises.js`: libreria esercizi (slug, nome, gruppo, attrezzo, muscoli). **Non cambiare gli slug**: i dati dell'utente vi fanno riferimento. `data/exercise-info.js`: testi delle sei sezioni, per slug.
- `img/ex/` e `data/images.js`: immagini degli esercizi (Workout Guide, CC BY-SA 4.0) e loro elenco. **Non modificarli a mano**: si rigenerano con `node tools/import-images.mjs <pacchetto estratto>` dall'abbinamento `tools/images-map.json`. `js/photos.js`: foto degli esercizi personali in IndexedDB.
- `sw.js`: service worker (cache + aggiornamento in background). Le immagini sono in una cache separata (`IMG_CACHE`) che non si riscarica a ogni rilascio: cambiarla solo se si sostituiscono immagini esistenti. `manifest.webmanifest`, `icons/`: installazione PWA.
- Con i moduli ES l'app non si apre più da `file://`: serve un server locale.

## Test
- Server locale: `npm run serve` (equivale a `node tests/server.mjs`, poi apri http://localhost:8000/).
- Test end-to-end: `npm test`. Usano Playwright su viewport Android (Pixel 7) e avviano da soli il server sulla porta 8123. Prima installazione: `npm install`, poi `npx playwright install chromium`.
- `tests/flusso.spec.js`: crea programma → card → serie con + → timer dal badge → spunta → extra e Libero → storico → progressi → export/cancella/import backup; modifica del programma.
- `tests/dati.spec.js`: migrazione v1 → v2 (`tests/fixtures/backup-v1.json`), anche di un allenamento lasciato aperto e da import; scadenza del timer; funzionamento offline.
- `tests/diario.spec.js`: calendario, modifica dei giorni passati e ricalcolo dei record, recupero di allenamenti (orologio fissato al 10/12/2026).
- `tests/esercizi.spec.js`: migrazione v2 → v3, scheda esercizio, ricerca nel selettore, editor ed eliminazione degli esercizi personali, immagini e visore, foto personali (anche per gli esercizi della libreria senza disegni) e backup, testi predefiniti.
- `tests/superset.spec.js`: migrazione v3 → v5, superset a lettere nel programma e solo per oggi in allenamento (card accostate, alternanza, timer manuale), Palestra 0 (esercizi in sospeso, rinvio, recupero, uscita; orologio fissato).
- `tests/scheda.spec.js`: migrazione v4 → v5, jump set, Riscaldamento da sola spunta, archivio delle schede.
- `tests/sw.spec.js`: fallisce se un file statico manca in `ASSETS`.
- Ogni test fallisce se in console compaiono errori.
- Prima di ogni commit: test verdi.

## Git e pubblicazione
- Branch `main` pubblicato su GitHub Pages (root del repository).
- Messaggi di commit in italiano, brevi e descrittivi.
- Non fare push senza che Federico l'abbia chiesto o approvato.
