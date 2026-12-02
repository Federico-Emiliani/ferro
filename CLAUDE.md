# Ferro – istruzioni per Claude Code

## Progetto
PWA personale per la palestra di Federico, usata su Android (Chrome, app installata).
Le specifiche complete, le priorità e il piano a fasi sono in **`docs/SPEC.md`**: leggilo prima di ogni lavoro e aggiornalo quando cambia qualcosa.

## Chi la usa e come lavorare con lui
- Federico è un ingegnere meccanico/meccatronico, non uno sviluppatore web: spiegagli le scelte tecniche in modo chiaro e conciso.
- Risposte dirette ed esaustive, senza prolissità. In italiano.
- Se manca un'informazione necessaria, **chiedila** invece di ipotizzarla. Le decisioni prese e quelle aperte sono in `docs/SPEC.md` §7.
- Lavora una fase alla volta (SPEC §6). A fine fase: test, commit, push, poi chiedi a Federico di provare sul telefono.

## Stack e vincoli
- HTML, CSS e JavaScript vanilla, senza framework e senza build. Moduli ES nativi (`<script type="module">`).
- Nessun backend. Dati in `localStorage`, chiave attuale `ferro.v1`. Se diventano pesanti (immagini) si valuta IndexedDB.
- **Mai perdere i dati dell'utente**: ogni modifica allo schema richiede una migrazione versionata (`S.v`) testata su un backup v1 reale.
- Offline obbligatorio: ogni nuovo file statico va aggiunto ad `ASSETS` in `sw.js`, e **a ogni rilascio va incrementata `CACHE`** (`ferro-v1` → `ferro-v2` …).
- UI in italiano, tema scuro, uso con una mano: pulsanti ≥ 44 px, `inputmode` numerico per kg e ripetizioni.
- Niente librerie da CDN: l'app deve funzionare offline. Un'eventuale libreria va copiata nel repository, verificandone la licenza.

## Copyright
- Gli screen in `docs/riferimento/` (Wellness in cloud, © EvolutionFit) servono **solo come riferimento di funzionalità e layout**. Non copiare immagini, illustrazioni o testi di quell'app.
- `docs/riferimento/` è in `.gitignore` e non va mai pubblicata.
- Per immagini e dati degli esercizi usare solo fonti con licenza verificata (vedi SPEC §4). Annotare fonte e licenza in `docs/CREDITS.md`.

## Struttura attuale
- `index.html`: tutta l'app v1.0 (CSS + JS inline). La Fase 0 prevede di dividerla in `css/`, `js/` (moduli: `store`, `ui`, `train`, `plans`, `history`, `progress`, `timer`, `charts`) e `data/` (libreria esercizi).
- `sw.js`: service worker (cache + aggiornamento in background).
- `manifest.webmanifest`, `icons/`: installazione PWA.

## Test
- Server locale: `python -m http.server 8000`, oppure `npx serve`.
- Test end-to-end con Playwright su viewport Android (Pixel 7). Flusso minimo: crea programma → allenamento → serie → timer → completa esercizio → diario/storico → progressi → export/import backup.
- Prima di ogni commit: nessun errore in console e test verdi.

## Git e pubblicazione
- Branch `main` pubblicato su GitHub Pages (root del repository).
- Messaggi di commit in italiano, brevi e descrittivi.
- Non fare push senza che Federico l'abbia chiesto o approvato.
