# Acciaio nero (ex Ferro) – Specifiche funzionali

Documento di riferimento per lo sviluppo. Aggiornarlo quando si decide o si cambia qualcosa.
Ultimo aggiornamento: 23 dicembre 2026 (Fase 7, v5.1).

Dalla v5.0 l'app si chiama **Acciaio nero**. Repository, indirizzo (`/ferro/`), chiave dei dati (`ferro.v1`) e nomi tecnici restano "ferro".

## 1. Obiettivo e contesto

App personale per la palestra di Federico, da usare sul telefono **Android** durante l'allenamento.

- **Tipo**: PWA installabile da Chrome, funziona offline, senza backend.
- **Dati**: solo sul telefono, con export/import JSON come backup.
- **Lingua**: italiano. **Tema**: scuro, palette blu basata sul Soulstone Blue `#0047AB` (riempimenti con testo bianco) e la sua versione chiara `#70A9FF` (testi e icone).
- **Pubblicazione**: GitHub Pages. Ogni `git push` su `main` aggiorna l'app.
- **Riferimento**: l'app *Wellness in cloud*, usata finora. Gli screen sono in `docs/riferimento/`, solo in locale e fuori dal repository.

## 2. Stato attuale (v5.1)

Codice in moduli ES: `index.html` (solo markup), `css/app.css`, `js/` (`main`, `util`, `store`, `ui`, `train`, `timer`, `program`, `diary`, `exercise`, `progress`, `charts`, `settings`), `data/exercises.js` (libreria) e `data/exercise-info.js` (istruzioni). Ci sono anche `sw.js`, il manifest e le icone. I test Playwright sono in `tests/`. Funzioni presenti:

- **programma unico** diviso in giorni, ognuno con esercizi, obiettivo (`4x6-8`), recupero (mm:ss) e nota (F1);
- schermata Allena con barra dei giorni, tab **Libero** e **card a scorrimento** con pallini (F2). Per ora l'anteprima è l'iniziale dell'esercizio, colorata per gruppo muscolare, con i muscoli principali sotto il nome;
- serie aggiunte con **+**, precompilate dall'ultima sessione, modificabili o eliminabili con un tocco (F3);
- **✓ per esercizio**: salva da sola, passa alla card successiva e segnala i record (F4);
- timer avviato dal badge del recupero; −15/+15/Salta, suono, vibrazione, notifica (F5);
- esercizi extra aggiunti al giorno senza modificare il programma;
- **Diario** (F7) al posto dello Storico: calendario settimanale o mensile con i giorni allenati marcati; esercizi del giorno con badge "Completato" e record; modifica delle serie passate; aggiunta di un esercizio o di un intero giorno del programma a una data passata;
- record (1RM stimato con Epley) ricalcolati su tutto lo storico a ogni modifica;
- progressi: allenamenti per settimana; 1RM, carico max, volume e ripetizioni max per esercizio; elenco record;
- impostazioni e backup JSON (l'import accetta anche i backup v1);
- **libreria di 142 esercizi** in italiano con gruppo, attrezzo e muscoli principali/secondari/accessori; il selettore cerca per nome, muscolo e attrezzo;
- **scheda esercizio** (F6), da ⓘ nella card, dal Diario e da Progressi: schema muscolare fronte/retro, istruzioni in sei sezioni (scritte per 51 esercizi della libreria su 142, più 4 testi predefiniti per esercizi personali; le altre in arrivo a gruppi), storico con record, grafico del 1RM e sessioni;
- **esercizi personali** modificabili: nome, gruppo, attrezzo, muscoli (toccandoli sullo schema o nell'elenco) e testi; si possono eliminare (vengono tolti anche dal programma e dal diario, con conferma).
- **immagini delle posizioni iniziale e finale** (F6, Fase 4) per 124 esercizi su 142, nella sezione "Esecuzione" della scheda, ingrandibili con un tocco; anteprima dell'esercizio nelle card, nel Diario e nel selettore; schermata "Crediti e licenze" nelle impostazioni;
- **foto personali** (inizio e fine) per gli esercizi creati dall'utente, salvate in IndexedDB e incluse nel backup.
- **superset** a lettere (Fase 5, esteso nella Fase 6): nel programma ogni esercizio può avere una lettera A–D; quelli con la stessa lettera sono in superset anche se non consecutivi, nell'ordine della scheda; ogni esercizio del gruppo ha il suo recupero (jump set), "nessuno" se si passa subito al successivo. In allenamento le card del gruppo sono accostate, pallini raggruppati, passaggio automatico al successivo del gruppo dopo ogni serie (salta i completati); timer sempre manuale. Dal pulsante 🔗 della card (o dall'etichetta "Superset A") si cambiano i superset **solo per l'allenamento di oggi**;
- **Palestra 0** (Fase 6): esercizi in sospeso da recuperare, in una scheda speciale prima di Palestra 1, visibile solo quando serve, con il numero degli esercizi. Ci finiscono in automatico, dal giorno dopo, gli esercizi di un allenamento iniziato rimasti senza serie o non spuntati con meno serie del previsto, e a mano con "⏭ Rimanda a Palestra 0" (dalla scheda ⓘ). Escono quando vengono fatti lì (spunta o tutte le serie), quando si scartano, o quando si rifà lo stesso giorno del programma;
- **Riscaldamento** (v5.1): esercizio della libreria da sola spunta, con il circuito nella nota; niente serie, non va in Palestra 0 né nei progressi;
- **archivio delle schede** (v5.1), in Programma: la scheda ha un nome ("Gestisci scheda") e si può archiviare; una scheda archiviata si riprende, si usa come base per una nuova (copia) o si elimina. Quando se ne riprende una, quella in uso passa in archivio. Storico e Palestra 0 non cambiano;
- **foto personali anche per gli esercizi della libreria senza disegni** (v4.2), ad esempio le macchine della propria palestra.

I dati stanno in `localStorage`, chiave `ferro.v1`, con schema versionato in `S.v` (attuale: 5). Le migrazioni da v1 a v5 sono automatiche. Prima di migrare, l'app salva i dati originali in `ferro.v<versione>.backup` (`ferro.v1.backup`, `ferro.v2.backup`). Dalla v3 gli esercizi della libreria sono collegati per codice fisso (slug): gli aggiornamenti della libreria arrivano anche agli esercizi già usati. **Le versioni nuove devono migrare i dati senza perderli.**

## 3. Funzioni richieste

Priorità: **P1** essenziale · **P2** importante · **P3** extra.

### F1 – Programma diviso in giorni (P1)
- Un *programma* contiene più *giorni* (Giorno 1, Giorno 2, …). I giorni sono rinominabili, ad esempio "Giorno 1 – Petto/Spalle".
- In cima alla schermata di allenamento c'è una barra con i giorni come tab. Si apre di default il giorno successivo all'ultimo svolto.
- Ogni esercizio del giorno ha:
  - un obiettivo in formato **serie×ripetizioni** (es. `4x6-8`);
  - un recupero in **mm:ss** (es. `02:00`);
  - una **nota personale** libera (es. "panca a 15°, spalle basse e petto sempre in fuori, aria dentro in negativa").
- **Un solo programma attivo**: non serve gestirne più di uno. *(deciso il 2/12/2026)* Per cambiare scheda si modifica il programma o lo si sostituisce; lo storico resta.
- Le schede attuali diventano giorni del programma, con la migrazione dei dati v1.

### F2 – Schermata allenamento a card scorrevoli (P1)
- Una card per esercizio, scorrimento orizzontale con swipe e pallini indicatori in basso.
- Contenuto della card:
  - numero e nome dell'esercizio;
  - gruppi muscolari;
  - pulsante ⓘ che apre il dettaglio (F6);
  - **anteprima** dell'esercizio: anche il tap sull'anteprima apre il dettaglio;
  - badge con l'obiettivo (`4x6-8`);
  - badge con il recupero (`02:00`);
  - nota personale;
  - elenco delle serie fatte oggi.

### F3 – Registrazione delle serie con "+" (P1)
- Il pulsante **+** in fondo alla card aggiunge una serie: ripetizioni e kg.
- I campi sono precompilati con la serie corrispondente dell'ultima sessione. Se manca, con la serie precedente di oggi.
- Una serie salvata si può modificare o eliminare con un tap.
- Il timer **non** parte da solo: lo avvia Federico dal badge del recupero (F5). *(deciso il 2/12/2026)*
- Non c'è la spunta per singola serie: la spunta esiste solo per l'esercizio intero (F4). *(deciso il 2/12/2026)*

### F4 – Spunta "esercizio completato" (P1)
- Pulsante ✓ in alto a destra nella card. Segna l'esercizio come completato e lo registra nel **Diario** (F7) alla data di oggi.
- Ogni esercizio si chiude da solo: non serve "terminare l'allenamento" per salvare.
- Si può togliere la spunta.
- La card completata mostra uno stato visivo chiaro.

### F5 – Timer integrato (P1, in gran parte già presente)
- Il timer parte dal **badge del recupero** sulla card e usa la durata impostata per quell'esercizio.
- Sono già presenti: barra in sovrimpressione con conto alla rovescia, −15/+15/Salta, suono, vibrazione e notifica a fine recupero.

### F6 – Dettaglio esercizio (P2)
Si apre dal tap sull'anteprima o dal pulsante ⓘ. Ha tre schede (il **video 3D è escluso**):

1. **Immagini**: posizione iniziale e finale dell'esercizio.
2. **Informazioni**:
   - schema muscolare con i muscoli colorati per ruolo: **principali**, **secondari**, **accessori**, con legenda;
   - testo diviso in sezioni: *Posizione iniziale*, *Movimento*, *Scopo dell'esercizio*, *Respirazione*, *Consigli*, *Errori*.
3. **Storico**:
   - riquadro "I tuoi record": max peso e max ripetizioni, ciascuno con la sua data;
   - elenco delle sessioni per data, con le serie in formato rip × kg;
   - grafico dell'andamento, cioè lo stesso grafico di Progressi filtrato su questo esercizio.

### F7 – Diario con calendario (P2)
- In alto una striscia settimanale (lun–dom) con il mese, le frecce ‹ › e la possibilità di espandere la vista mensile.
- I giorni con allenamenti sono marcati.
- Selezionando un giorno compaiono gli esercizi completati quel giorno. Per ciascuno:
  - miniatura;
  - badge "Completato";
  - nome;
  - elenco "1ª serie: 10 rip × 20 kg";
  - freccia › che apre il dettaglio o la modifica.
- Un pulsante **+** permette di aggiungere un esercizio anche a un giorno passato, per recuperare allenamenti non registrati.

### F8 – Progressi (P2, già presente)
Restano i grafici attuali. Lo storico per esercizio (F6.3) riusa gli stessi componenti.

### Extra proposti (P3)
- registro del peso corporeo con grafico;
- superset (due esercizi alternati con un unico recupero);
- confronto rapido "oggi vs ultima volta" sulla card.

## 4. Contenuti degli esercizi (immagini, muscoli, testi)

**Vincolo di copyright.** Immagini e testi di Wellness in cloud sono © EvolutionFit e **non vanno copiati** nell'app, tanto più perché il repository su GitHub Pages è pubblico.

**Fonti scelte o da usare** (verificate il 2/12/2026):

| Contenuto | Fonte | Licenza e obblighi |
|---|---|---|
| **Immagini degli esercizi** | **Workout Guide** di Bryl Lim, github.com/bryllim/workout-guide (pacchetto npm `@bryllim/workout-guide`): 302 esercizi, 3 fotogrammi ciascuno; nel pacchetto npm 1.0.0 sono **PNG** 512×512 a tratto bianco su sfondo trasparente (adatti al tema scuro senza modifiche) | **CC BY-SA 4.0**: citare l'autore (Bryl Lim, ed Everkinetic per le pose originali) in `docs/CREDITS.md` e in una schermata "Crediti" dell'app. Le immagini modificate (es. ricolorate per il tema scuro) restano CC BY-SA 4.0. Testo di attribuzione esatto da prendere da `ATTRIBUTION.md` / `LICENSES.md` del progetto |
| Immagini alternative o aggiuntive | Everkinetic, github.com/everkinetic/data (CC BY-SA 4.0); wger.de (licenza indicata per ogni immagine, quasi sempre CC BY-SA) | Stessi obblighi di attribuzione |
| Elenco esercizi, muscoli principali e secondari, istruzioni | **Scelta della Fase 3: dati scritti per Ferro** (decisione 21). Alternativa non usata: **free-exercise-db** (github.com/yuhonas/free-exercise-db), circa 870 esercizi | Dati in pubblico dominio (Unlicense). **Le sue immagini NON vanno usate**: il curatore ne dichiara origine e licenza sconosciute |
| Schema muscolare | SVG del corpo (fronte/retro) disegnato per l'app, con le zone colorabili per ruolo | Nessun vincolo |
| Testi della scheda Informazioni | Scritti ex novo in italiano, a partire dagli esercizi del programma di Federico | Nessun vincolo |

Nota sullo stile: le illustrazioni di Wellness in cloud sono render 3D commerciali. Le alternative gratuite e legali sono disegni al tratto, meno realistici ma chiari. Le librerie 3D simili (Gym visual, WorkoutLabs) sono a pagamento.

Da scartare: le immagini di free-exercise-db (origine ignota) e quelle di Gym visual ridistribuite in dataset su GitHub (proprietarie).

Ogni esercizio deve poter avere: nome IT, gruppo, attrezzo, muscoli {principali, secondari, accessori}, immagini [inizio, fine] (facoltative), testi delle sei sezioni (facoltativi). Gli esercizi creati dall'utente hanno gli stessi campi, compilabili a mano, con possibilità di aggiungere una foto propria dal telefono.

## 5. Requisiti non funzionali
- Offline completo dopo la prima apertura. Le immagini vanno messe in cache dal service worker o in IndexedDB.
- Uso con una mano in palestra: pulsanti di almeno 44 px, input numerici con tastierino, nessun passaggio inutile.
- Nessuna perdita di dati: migrazione versionata dello schema; promemoria di backup già presente.
- Nessun framework né build obbligatoria, salvo decisione diversa (vedi §7). Moduli ES nativi.
- A ogni rilascio si incrementa la versione della cache in `sw.js`.

## 6. Piano di sviluppo

| Fase | Contenuto | Esito atteso |
|---|---|---|
| 0 ✅ | Repository GitHub, GitHub Pages, codice suddiviso in moduli, test automatico del flusso principale (Playwright, viewport Android) | App online, installata sul telefono |
| 1 ✅ | F1 + F2 + F3 + F4 + F5, con migrazione dei dati v1 | Allenamento in stile Wellness in cloud |
| 2 ✅ | F7 Diario con calendario | Calendario degli esercizi svolti |
| 3 ✅ | Database esercizi esteso + F6 (Informazioni e Storico) + schema muscolare | Dettaglio esercizio completo |
| 4 ✅ | Immagini degli esercizi (fonte decisa in §4) | Anteprime nelle card e nel diario |
| 5 ✅ | Extra P3: solo il superset | Superset nel programma e nell'allenamento |
| 6 🔄 | Superset liberi e per oggi, Palestra 0, nome "Acciaio nero" (v5.0, in prova sul telefono) | Recupero degli esercizi saltati |
| 7 🔄 | Jump set, Riscaldamento, archivio delle schede (v5.1) | Nuova scheda a 3 sedute |

Ogni fase si chiude con: test superati, deploy, prova sul telefono, aggiornamento di questo documento.

## 7. Decisioni
Prese il 2/12/2026:
1. Spunta solo per l'esercizio intero, non per la singola serie.
2. Timer di recupero solo manuale, dal badge del recupero.
3. Immagini: Workout Guide (CC BY-SA 4.0), vedi §4.
4. Un solo programma di allenamento.
5. Per ora l'app è usata solo da Federico: nessuna gestione multi-utente.

Prese il 9/12/2026 (Fase 0):
6. Versione mostrata nelle impostazioni: v1.1. Cache del service worker `ferro-v2`.
7. Test con Playwright (Chromium, profilo Pixel 7) e un server statico in Node (`tests/server.mjs`), perché sul PC non c'è Python.

Esito Fase 0 (10/12/2026): v1.1 pubblicata e provata sul telefono. Dati conservati, aggiornamento arrivato, funziona offline. Attivata la 2FA sull'account GitHub.

Prese il 10/12/2026 (Fase 1):
8. Durante l'allenamento si possono aggiungere esercizi **extra** al giorno di oggi, senza modificare il programma.
9. Le serie registrate contano nello storico e nei progressi anche se l'esercizio non è spuntato: la ✓ indica solo che l'esercizio è finito.
10. La nota personale si modifica anche dalla card, oltre che dal Programma.
11. Fino alle Fasi 3 e 4, l'anteprima è l'iniziale dell'esercizio, colorata per gruppo muscolare; ⓘ apre un pannello essenziale con le ultime sessioni.
12. Lo schermo resta acceso **solo mentre il timer di recupero è attivo**.
13. L'allenamento libero resta, come ultima tab **"Libero"** nella barra dei giorni.
14. La migrazione v1 → v2 trasforma le schede in giorni con lo stesso nome; serie e ripetizioni diventano l'obiettivo (`3` + `8-10` → `3x8-10`). Le serie già spuntate di un allenamento lasciato aperto vengono salvate.

15. Palette blu Soulstone Blue `#0047AB` al posto del verde lime, icone comprese (v2.1). I colori dei gruppi muscolari e il verde "completato" restano.

Prese il 10/12/2026 (Fase 2):
16. Il Diario sostituisce la tab Storico. L'eliminazione di un intero allenamento si fa dal Diario.
17. Nel Diario compaiono anche gli esercizi con serie ma non spuntati, senza il badge "Completato".
18. A una data passata si può aggiungere un singolo esercizio oppure tutti gli esercizi di un giorno del programma.
19. Ciò che si aggiunge a una data passata va nell'allenamento scelto: un giorno del programma oppure Libero. Le sessioni create nel passato hanno orario 12:00.
20. Un esercizio è record se il suo 1RM stimato supera il migliore delle sessioni **precedenti**. I record si ricalcolano su tutto lo storico a ogni modifica.

Prese l'11/12/2026 (Fase 3):
21. Libreria di 140 esercizi con dati (nomi, attrezzi, muscoli) e testi scritti per Ferro, senza fonti esterne (vedi `docs/CREDITS.md`).
22. Testi delle sei sezioni scritti per gli esercizi del programma e i 32 più comuni; per gli altri compare "Testo non ancora disponibile".
23. Schema dati v3: esercizi della libreria collegati per slug; quelli non riconosciuti diventano personali e modificabili. La migrazione è stata provata sul backup reale del 10/12/2026 (46 esercizi su 46 collegati, storico invariato).
24. La scheda Immagini resta nascosta fino alla Fase 4.
25. Nelle card della schermata Allena compaiono i muscoli principali.
26. Editor degli esercizi personali in questa fase, senza foto (arriva nella Fase 4).

Prese l'11/12/2026 dopo la prova della Fase 3 (v3.1):
27. Gli esercizi personali si possono eliminare. La conferma dice da quanti giorni del programma vengono tolti e quante serie del diario vengono cancellate; le sessioni rimaste vuote spariscono.
28. Schema muscolare ridisegnato con contorni più anatomici (addominali a blocchi, deltoidi divisi, polpacci a due capi).
29. Federico chiede le immagini delle posizioni iniziale e finale per ogni esercizio: è la Fase 4.

Prese l'11/12/2026 (Fase 4):
30. Immagini da Workout Guide 1.0.0 (Bryl Lim, CC BY-SA 4.0), copiate **senza modifiche** in `img/ex/` con `tools/import-images.mjs` e l'abbinamento `tools/images-map.json`, controllato a vista. 124 esercizi su 140 hanno le immagini; gli altri 16 non hanno un equivalente nel pacchetto.
31. Il pacchetto non dice quale fotogramma sia l'inizio: il fotogramma 1 è di solito la massima contrazione, il 3 la posizione opposta. Per ogni esercizio si è scelto quale mostrare come "Inizio" (elenco START1 nello script). Il fotogramma 2, di stile diverso, non si usa. Gli isometrici (plank, plank laterale, hollow hold, farmer walk) mostrano una sola posizione.
32. Mostrate affiancate e ferme, con un tocco per ingrandirle.
33. Le immagini (circa 6 MB) sono salvate tutte per l'uso offline, in una cache separata (`ferro-img-v1`) che non si riscarica a ogni rilascio.
34. Foto degli esercizi personali: ridotte a 900 px, JPEG, in IndexedDB (database `ferro`, archivio `photos`); nel backup come campo `photos`. Lo schema di `S` non cambia (resta v3).

Prese l'11/12/2026 (Fase 5):
35. Niente registro del peso corporeo: a Federico non interessa.
36. Niente confronto "oggi vs ultima volta" sulla card: la riga "Ultima volta" con carichi e ripetizioni basta già.
37. Si fa il superset.
38. Superset anche di tre o più esercizi (triset, circuiti).
39. Timer: resta manuale anche nel superset; il badge ⏱ c'è solo sull'ultimo esercizio del gruppo, sugli altri il pulsante "🔗 poi …" porta al successivo.
40. Dopo ogni serie si passa da soli alla card successiva del gruppo, in giro, saltando quelle spuntate.
41. Dato: campo facoltativo `link: true` sull'esercizio del programma ("unito al successivo"). Nessuna migrazione: lo schema resta v3 e i backup vecchi restano validi. Spostando o togliendo un esercizio i suoi collegamenti si sciolgono.

Prese l'11/12/2026 (rifiniture, v4.2):
42. Le 4 schede reali di Federico (Palestra 1–4) e il loro storico sono stati caricati con un file di backup generato a parte (non nel repository); i dati di prova sono stati sostituiti.
43. Descrizioni: prima i 13 esercizi delle schede di Federico, poi il resto della libreria a gruppi. Testi scritti da zero per Ferro.
44. Esercizi personali: i campi di testo vuoti mostrano il testo predefinito cercato con lo slug del nome in `data/exercise-info.js`; quello scritto dall'utente ha la precedenza. Nessuna modifica ai dati.
45. Foto dell'utente anche per gli esercizi della libreria che non hanno disegni; dove ci sono i disegni si usano solo quelli.

Prese il 14/12/2026 (Fase 6, v5.0):
46. Superset con lettere di gruppo (A–D) invece di "unito al successivo": anche non consecutivi, eseguiti nell'ordine della scheda. Una lettera usata da un solo esercizio non forma un superset.
47. In Allena i superset si cambiano **solo per l'allenamento di oggi** (campo `ss` della sessione); il programma non cambia. Le card del gruppo vengono accostate.
48. Palestra 0: in automatico vanno gli esercizi senza serie e anche quelli **a metà** (non spuntati e con meno serie di quelle previste dall'obiettivo: "4x8-10" → 4, "10-8-6-10" → 4; obiettivo non leggibile → 1). Un esercizio spuntato o con tutte le serie non ci va. Un giorno non allenato non genera nulla.
49. Uscita da Palestra 0: fatto lì, scartato, o rifatto lo stesso giorno del programma. Recupero: quello della scheda, o quello predefinito se nel superset era vuoto.
50. Schema v4 (migrazione da v3 con copia in `ferro.v3.backup`): `ss` sugli esercizi del programma al posto di `link`; `S.pending`; sulle sessioni `ss` e `scanned`; sulle voci `pendId` e `postponed`. Gli allenamenti già passati al momento della migrazione non generano esercizi in sospeso.
51. Nome "Acciaio nero". Icone rinominate (`-v2`) per costringere Android ad aggiornare l'icona dell'app installata.

Prese il 23/12/2026 (Fase 7, v5.1):
52. Nuova scheda di Federico: 3 sedute (A, B, C) a rotazione nelle mattine dal lunedì al venerdì, esercizi a coppie in **jump set** con 30 s dopo ogni serie, anche dopo il secondo esercizio. Superato il punto 39: il badge ⏱ compare su ogni esercizio del superset che ha un recupero. L'avvio resta manuale.
53. Riscaldamento in una sola card, da spuntare, con il circuito nella nota (campo `check` nella libreria).
54. Le vecchie schede vanno in archivio (`S.archive`), da riprendere o usare come base. La scheda attiva resta una sola. Gli esercizi già in Palestra 0 restano anche se la loro scheda è archiviata.
55. Schema v5 (migrazione da v4 con copia in `ferro.v4.backup`): `program.name` e `archive`.
56. Limiti inferiori delle ripetizioni proposti da Claude: 10 → 8-10, 12 → 10-12, 15 → 12-15.

Aperte: nessuna. Annotare qui le prossime.
