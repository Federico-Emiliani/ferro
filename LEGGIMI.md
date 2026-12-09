# Ferro – Gym Log

Web app installabile (PWA) per la palestra: schede, log di serie/kg/ripetizioni, timer di recupero, storico e grafici dei progressi. Funziona offline; i dati restano salvati sul telefono.

## Contenuto
- `index.html` – struttura della pagina
- `css/`, `js/`, `data/` – stile, codice (moduli ES) e libreria esercizi
- `manifest.webmanifest` – nome, icone e colori per l'installazione
- `sw.js` – service worker (funzionamento offline e aggiornamenti)
- `icons/` – icone dell'app
- `tests/`, `package.json`, `playwright.config.js` – test automatici, non servono all'app

## Provarla sul PC
Serve Node.js. Dalla cartella del progetto lancia `npm run serve` e apri http://localhost:8000/. Il doppio clic su `index.html` non funziona più: i moduli ES richiedono un server.
Test automatici: `npm install`, `npx playwright install chromium` (solo la prima volta), poi `npm test`.

## Pubblicarla su GitHub Pages (gratis, ~5 minuti)
1. Accedi a github.com (o crea un account gratuito).
2. In alto a destra: **+ → New repository**. Nome, ad esempio, `ferro`, visibilità **Public**, poi **Create repository**.
3. Nella pagina del repository vuoto clicca **uploading an existing file**. Trascina **tutto il contenuto** della cartella `ferro` (compresa la cartella `icons`), poi **Commit changes**.
4. **Settings → Pages**. In "Build and deployment" scegli **Deploy from a branch**, branch **main**, cartella **/ (root)**, poi **Save**.
5. Dopo uno o due minuti l'app è online su `https://<tuo-utente>.github.io/ferro/`.

## Installarla su Android
1. Apri l'indirizzo con **Chrome** sul telefono.
2. Menu ⋮ → **Installa app** (o "Aggiungi a schermata Home"). In alternativa: ⚙︎ dentro l'app → "Installa sul telefono".
3. L'icona Ferro compare tra le app e si apre a schermo intero, anche senza connessione.

## Aggiornare l'app
Fai il push su `main`. Prima, in `sw.js`, incrementa `CACHE` (es. `ferro-v2` → `ferro-v3`) e aggiungi ad `ASSETS` gli eventuali file nuovi. Il telefono scarica la nuova versione al primo avvio con rete e la usa da quello successivo. I dati non vengono toccati.

## Note
- **Backup**: i dati stanno solo nel telefono. Se disinstalli l'app o cancelli i dati di Chrome, vanno persi. Usa ⚙︎ → *Esporta backup* ogni tanto e salva il file su Drive. *Importa backup* li ripristina, anche su un telefono nuovo.
- **Timer**: con "Schermo sempre acceso" attivo, il timer suona e vibra in modo affidabile. Se blocchi lo schermo, Android può ritardarlo. In quel caso attiva anche la notifica a fine recupero.
- **1RM stimato**: formula di Epley, kg × (1 + rip/30).
