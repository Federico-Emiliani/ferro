// Istruzioni degli esercizi più comuni, scritte per Ferro (vedi docs/CREDITS.md).
// Chiave: slug dell'esercizio in data/exercises.js. Campi: start (posizione iniziale), move (movimento),
// goal (scopo), breath (respirazione), tips (consigli), errors (errori comuni).
export const INFO_FIELDS = [['start','Posizione iniziale'],['move','Movimento'],['goal','Scopo'],['breath','Respirazione'],['tips','Consigli'],['errors','Errori comuni']];

export const INFO = {
  'chest-press': {
    start: 'Regola il sedile in modo che le maniglie siano all\'altezza del centro del petto. Schiena appoggiata, piedi a terra, scapole addotte e spalle lontane dalle orecchie.',
    move: 'Spingi le maniglie in avanti fino a braccia quasi tese, senza bloccare i gomiti. Torna indietro lentamente finché senti un buon allungamento del petto.',
    goal: 'Sviluppare forza e massa dei pettorali con un movimento guidato, adatto anche a serie vicine al cedimento.',
    breath: 'Espira durante la spinta, inspira durante il ritorno.',
    tips: 'Tieni i gomiti a circa 45-60° dal busto. Controlla il ritorno in 2-3 secondi.',
    errors: 'Sedile troppo alto o basso; spalle che si sollevano in avanti a fine spinta; ritorno veloce che sbatte il pacco pesi.'
  },
  'rematore-bilanciere': {
    start: 'In piedi, piedi alla larghezza delle anche, bilanciere in presa prona poco più larga delle spalle. Ginocchia leggermente piegate, busto inclinato in avanti di circa 45° con schiena neutra.',
    move: 'Tira il bilanciere verso l\'ombelico portando i gomiti indietro e stringendo le scapole. Scendi in controllo fino a braccia distese, mantenendo l\'inclinazione del busto.',
    goal: 'Rinforzare dorsali, romboidi e deltoidi posteriori; migliora la postura e la stabilità della schiena.',
    breath: 'Inspira e contrai l\'addome prima della tirata, espira a fine movimento o in discesa.',
    tips: 'Pensa a portare i gomiti verso le tasche posteriori. Tieni il collo in linea con la schiena.',
    errors: 'Raddrizzare il busto per slanciare il peso; schiena arrotondata; tirare solo con le braccia senza muovere le scapole.'
  },
  'panca-piana-bilanciere': {
    start: 'Sdraiato sulla panca, occhi sotto il bilanciere, piedi saldi a terra. Scapole addotte e depresse, leggero arco lombare, presa poco più larga delle spalle.',
    move: 'Stacca il bilanciere, abbassalo in controllo fino a sfiorare la parte bassa del petto, poi spingi verso l\'alto e leggermente indietro fino a braccia tese.',
    goal: 'Esercizio fondamentale per la forza della spinta orizzontale: pettorali, deltoidi anteriori e tricipiti.',
    breath: 'Inspira e trattieni in discesa, espira dopo il punto più difficile della spinta.',
    tips: 'Gomiti a circa 45-70° dal busto, polsi dritti sopra i gomiti. Con carichi alti usa un compagno o le sicure.',
    errors: 'Rimbalzare sul petto; glutei che si staccano dalla panca; gomiti aperti a 90°; scapole che perdono la posizione.'
  },
  'panca-piana-manubri': {
    start: 'Sdraiato sulla panca con un manubrio per mano, appoggiati sulle cosce e portati su con l\'aiuto delle ginocchia. Scapole addotte, piedi a terra.',
    move: 'Abbassa i manubri ai lati del petto con i gomiti a circa 45°, poi spingi in alto avvicinandoli senza farli sbattere.',
    goal: 'Lavorare i pettorali con un\'ampiezza maggiore rispetto al bilanciere e con ciascun lato indipendente.',
    breath: 'Inspira in discesa, espira in spinta.',
    tips: 'Scendi fino a sentire l\'allungamento del petto senza perdere la posizione delle spalle. A fine serie appoggia i manubri sulle cosce prima di alzarti.',
    errors: 'Lasciar cadere i manubri a terra dalla posizione distesa; discesa incontrollata; polsi piegati all\'indietro.'
  },
  'panca-inclinata-manubri': {
    start: 'Panca inclinata a 30-45°, schiena e testa appoggiate, manubri all\'altezza della parte alta del petto, scapole addotte.',
    move: 'Spingi i manubri in alto sopra le spalle, poi scendi lentamente fino a un buon allungamento del petto.',
    goal: 'Enfatizzare la parte alta dei pettorali e i deltoidi anteriori.',
    breath: 'Inspira in discesa, espira in spinta.',
    tips: 'Un\'inclinazione di circa 30° lavora meglio il petto; più in alto lavorano soprattutto le spalle.',
    errors: 'Panca troppo inclinata; inarcare troppo la schiena trasformando il movimento in una panca piana; gomiti troppo aperti.'
  },
  'croci-ai-cavi': {
    start: 'In piedi al centro dei cavi, carrucole in alto o all\'altezza delle spalle, un passo avanti e busto leggermente inclinato. Braccia aperte con gomiti appena flessi.',
    move: 'Porta le mani una verso l\'altra davanti al petto descrivendo un arco, come per abbracciare un albero. Torna aperto in controllo.',
    goal: 'Isolare i pettorali con tensione costante lungo tutto il movimento.',
    breath: 'Espira mentre chiudi, inspira mentre apri.',
    tips: 'Mantieni fisso l\'angolo dei gomiti per tutto il movimento. Cambiando l\'altezza delle carrucole cambia la zona del petto più coinvolta.',
    errors: 'Piegare e distendere i gomiti trasformando il movimento in una spinta; aprire troppo e sovraccaricare la spalla; usare lo slancio del busto.'
  },
  'pectoral-machine': {
    start: 'Seduto con la schiena appoggiata, sedile regolato in modo che le maniglie siano all\'altezza del petto. Braccia aperte, gomiti leggermente flessi.',
    move: 'Chiudi le braccia davanti al petto, mantieni un istante la contrazione e riapri lentamente.',
    goal: 'Isolare i pettorali in modo guidato, utile a fine allenamento.',
    breath: 'Espira chiudendo, inspira aprendo.',
    tips: 'Tieni le spalle basse e indietro. Non serve far toccare le maniglie se perdi tensione.',
    errors: 'Spalle che si portano in avanti; apertura eccessiva oltre la linea del corpo; ritmo troppo veloce.'
  },
  'dip-alle-parallele': {
    start: 'In sospensione sulle parallele a braccia tese, spalle basse, busto leggermente inclinato in avanti, gambe incrociate o unite.',
    move: 'Scendi piegando i gomiti finché le spalle arrivano circa all\'altezza dei gomiti, poi spingi fino a braccia tese.',
    goal: 'Esercizio a corpo libero per petto basso e tricipiti; più busto in avanti = più petto, busto verticale = più tricipiti.',
    breath: 'Inspira in discesa, espira in spinta.',
    tips: 'Scendi solo fin dove le spalle restano comode. Se è troppo difficile usa la macchina assistita.',
    errors: 'Scendere troppo in basso con le spalle che vanno in avanti; spalle sollevate verso le orecchie; dondolare.'
  },
  'piegamenti': {
    start: 'Mani a terra poco più larghe delle spalle, corpo in linea dalla testa ai talloni, addome e glutei contratti.',
    move: 'Abbassa il corpo piegando i gomiti fino a sfiorare il pavimento con il petto, poi spingi fino a braccia tese.',
    goal: 'Rinforzare petto, spalle e tricipiti senza attrezzi, lavorando anche la stabilità del core.',
    breath: 'Inspira in discesa, espira in spinta.',
    tips: 'Gomiti a circa 45° dal busto. Per renderli più facili appoggia le mani su una panca, per renderli più difficili rialza i piedi.',
    errors: 'Bacino che cede verso il basso o sale troppo; testa che anticipa il movimento; ampiezza ridotta.'
  },
  'stacco-da-terra': {
    start: 'Piedi alla larghezza delle anche sotto il bilanciere (che passa sopra metà piede). Afferra il bilanciere appena fuori dalle gambe, tibie vicine alla sbarra, schiena neutra, petto alto, spalle sopra o poco davanti al bilanciere.',
    move: 'Spingi il pavimento con le gambe e porta avanti le anche, facendo salire il bilanciere a contatto con le gambe fino alla posizione eretta. Scendi rifacendo il percorso al contrario.',
    goal: 'Esercizio fondamentale per la catena posteriore: glutei, femorali e muscoli della schiena; sviluppa forza generale e presa.',
    breath: 'Inspira profondamente e contrai l\'addome prima di staccare (manovra di Valsalva); espira in alto o tra una ripetizione e l\'altra.',
    tips: 'Prima di tirare "togli il gioco" alla sbarra mettendo in tensione braccia e dorsali. Il bilanciere deve salire in verticale.',
    errors: 'Schiena arrotondata; bilanciere lontano dalle gambe; anche che salgono prima delle spalle; iperestendere la schiena in chiusura.'
  },
  'trazioni-alla-sbarra': {
    start: 'Appeso alla sbarra con presa prona poco più larga delle spalle, braccia tese, spalle attive (non abbandonate) e addome contratto.',
    move: 'Tira il corpo verso l\'alto portando i gomiti verso i fianchi finché il mento supera la sbarra. Scendi in controllo fino a braccia tese.',
    goal: 'Esercizio a corpo libero per dorsali e bicipiti; uno dei migliori indicatori di forza relativa.',
    breath: 'Espira mentre sali, inspira mentre scendi.',
    tips: 'Inizia ogni ripetizione abbassando le scapole. Se non riesci a farne almeno 5, usa la macchina assistita o un elastico.',
    errors: 'Dondolare o calciare con le gambe; mezze ripetizioni senza distendere le braccia; spingere la testa in avanti per superare la sbarra.'
  },
  'lat-machine': {
    start: 'Seduto con le ginocchia bloccate sotto i cuscinetti, presa prona larga sulla barra, busto appena inclinato indietro.',
    move: 'Tira la barra verso la parte alta del petto portando i gomiti in basso e indietro. Risali in controllo fino a braccia distese.',
    goal: 'Sviluppare i dorsali con un movimento simile alle trazioni ma a carico regolabile.',
    breath: 'Espira tirando, inspira in risalita.',
    tips: 'Pensa a tirare con i gomiti e non con le mani. Mantieni il petto alto.',
    errors: 'Tirare la barra dietro la nuca; inclinarsi troppo indietro usando lo slancio; non distendere le braccia in alto.'
  },
  'pulley-basso': {
    start: 'Seduto alla macchina con i piedi sulla pedana e ginocchia leggermente flesse, maniglia stretta in mano, busto eretto e braccia distese.',
    move: 'Tira la maniglia verso l\'addome portando i gomiti indietro vicino al corpo e stringendo le scapole. Torna avanti in controllo.',
    goal: 'Rinforzare dorsali e muscoli centrali della schiena con un rematore guidato e stabile.',
    breath: 'Espira tirando, inspira tornando avanti.',
    tips: 'Lascia che le scapole si allunghino in avanti nel ritorno, mantenendo la schiena neutra.',
    errors: 'Dondolare con il busto avanti e indietro; spalle che salgono verso le orecchie; gomiti larghi.'
  },
  'rematore-manubrio': {
    start: 'Un ginocchio e una mano appoggiati sulla panca, l\'altro piede a terra. Schiena piatta e parallela al pavimento, manubrio nella mano libera a braccio disteso.',
    move: 'Tira il manubrio verso il fianco portando il gomito in alto e indietro, poi scendi lentamente.',
    goal: 'Lavorare dorsali e romboidi un lato alla volta, correggendo eventuali squilibri.',
    breath: 'Espira tirando, inspira scendendo.',
    tips: 'Pensa a portare il gomito verso l\'anca. Il busto resta fermo e non ruota.',
    errors: 'Ruotare il busto per sollevare di più; tirare verso la spalla invece che verso il fianco; schiena arrotondata.'
  },
  'squat-bilanciere': {
    start: 'Bilanciere appoggiato sui trapezi, presa salda, piedi poco più larghi delle anche e punte leggermente extraruotate. Petto alto, addome contratto.',
    move: 'Scendi piegando insieme anche e ginocchia, con le ginocchia che seguono la direzione delle punte, almeno fino a cosce parallele al pavimento. Risali spingendo con tutto il piede.',
    goal: 'Esercizio fondamentale per quadricipiti e glutei; sviluppa forza generale e stabilità del tronco.',
    breath: 'Inspira profondamente e contrai l\'addome prima di scendere; espira dopo aver superato il punto più difficile della salita.',
    tips: 'Usa il rack con le sicure regolate appena sotto la profondità del tuo squat. Il peso resta distribuito su tutto il piede.',
    errors: 'Ginocchia che cedono verso l\'interno; talloni che si staccano; schiena che si arrotonda in basso; busto che cade in avanti in salita.'
  },
  'leg-press': {
    start: 'Seduto con schiena e bacino ben appoggiati, piedi sulla pedana alla larghezza delle anche, a metà altezza. Sblocca le sicure.',
    move: 'Abbassa la pedana piegando le ginocchia verso il petto finché il bacino resta appoggiato, poi spingi fino a gambe quasi distese.',
    goal: 'Allenare quadricipiti e glutei con carichi elevati e la schiena sostenuta.',
    breath: 'Inspira in discesa, espira in spinta.',
    tips: 'Piedi più alti = più glutei e femorali; piedi più bassi = più quadricipiti. Spingi con tutto il piede.',
    errors: 'Bacino che si solleva dallo schienale in basso; bloccare di scatto le ginocchia in alto; ginocchia che collassano verso l\'interno.'
  },
  'leg-extension': {
    start: 'Seduto con la schiena appoggiata, ginocchia allineate al perno della macchina, cuscinetto appoggiato sopra le caviglie.',
    move: 'Distendi le gambe fino quasi in completa estensione, mantieni un istante e torna giù lentamente.',
    goal: 'Isolare i quadricipiti.',
    breath: 'Espira distendendo, inspira tornando giù.',
    tips: 'Tieni le maniglie laterali per non staccare il bacino. Controlla soprattutto la fase di discesa.',
    errors: 'Ginocchio non allineato al perno; slanciare il peso; staccare i glutei dal sedile.'
  },
  'leg-curl': {
    start: 'Sdraiato prono sulla macchina, ginocchia appena oltre il bordo e allineate al perno, cuscinetto sopra i talloni.',
    move: 'Piega le ginocchia portando i talloni verso i glutei, poi torna giù in controllo fino a gambe quasi distese.',
    goal: 'Isolare i femorali (muscoli posteriori della coscia).',
    breath: 'Espira piegando, inspira distendendo.',
    tips: 'Tieni il bacino premuto contro la panca. Scendi lentamente: la fase di ritorno è molto allenante.',
    errors: 'Sollevare il bacino per aiutarsi; movimenti a scatti; ampiezza ridotta.'
  },
  'stacco-rumeno': {
    start: 'In piedi con il bilanciere in mano davanti alle cosce, presa poco più larga delle anche, ginocchia leggermente flesse, schiena neutra.',
    move: 'Porta indietro le anche facendo scendere il bilanciere lungo le cosce fino a sotto le ginocchia, mantenendo la schiena dritta. Torna su spingendo le anche in avanti.',
    goal: 'Allenare femorali e glutei con un movimento di cerniera dell\'anca.',
    breath: 'Inspira e contrai l\'addome in discesa, espira tornando su.',
    tips: 'Scendi solo finché la schiena resta neutra e senti tirare i femorali. Il bilanciere sfiora sempre le gambe.',
    errors: 'Arrotondare la schiena per scendere di più; piegare troppo le ginocchia trasformandolo in uno stacco classico; bilanciere lontano dal corpo.'
  },
  'affondi-manubri': {
    start: 'In piedi con un manubrio per mano lungo i fianchi, piedi alla larghezza delle anche, busto eretto.',
    move: 'Fai un passo avanti e scendi finché entrambe le ginocchia sono piegate a circa 90° e quello dietro sfiora il pavimento. Spingi con la gamba davanti per tornare in posizione.',
    goal: 'Allenare quadricipiti e glutei una gamba alla volta, migliorando equilibrio e stabilità.',
    breath: 'Inspira in discesa, espira in risalita.',
    tips: 'Il passo deve essere abbastanza lungo da mantenere il ginocchio davanti sopra la caviglia. Busto dritto.',
    errors: 'Passo troppo corto; ginocchio che cede verso l\'interno; busto che cade in avanti.'
  },
  'bulgarian-split-squat': {
    start: 'Di schiena a una panca, a circa un passo e mezzo di distanza; il dorso del piede posteriore appoggiato sulla panca, manubri in mano.',
    move: 'Scendi piegando la gamba davanti finché la coscia è circa parallela al pavimento, poi risali spingendo con il tallone anteriore.',
    goal: 'Esercizio unilaterale molto efficace per quadricipiti e glutei.',
    breath: 'Inspira in discesa, espira in salita.',
    tips: 'Busto leggermente inclinato in avanti = più glutei; busto verticale = più quadricipiti. Trova la distanza dalla panca con qualche prova a vuoto.',
    errors: 'Piede davanti troppo vicino alla panca; spingere con la gamba dietro; perdere l\'equilibrio ruotando il bacino.'
  },
  'hip-thrust': {
    start: 'Seduto a terra con la parte alta della schiena appoggiata al bordo di una panca, bilanciere imbottito sopra le anche, piedi a terra alla larghezza delle anche.',
    move: 'Spingi con i talloni e solleva il bacino fino ad avere il busto parallelo al pavimento e le ginocchia a 90°. Contrai i glutei in alto e scendi in controllo.',
    goal: 'Isolare e rinforzare i glutei con carichi elevati.',
    breath: 'Espira salendo, inspira scendendo.',
    tips: 'Tieni il mento leggermente verso il petto e le costole basse. In alto il movimento viene dalle anche, non dalla schiena.',
    errors: 'Inarcare la schiena in alto; piedi troppo lontani (lavorano i femorali) o troppo vicini (lavorano i quadricipiti); spingere sulle punte.'
  },
  'calf-raise-in-piedi': {
    start: 'In piedi sulla macchina con le spalle sotto i cuscinetti, avampiedi sul bordo della pedana e talloni liberi, gambe tese ma non bloccate.',
    move: 'Sali sulle punte il più in alto possibile, mantieni un istante, poi scendi lentamente sotto la linea della pedana.',
    goal: 'Allenare i polpacci, soprattutto il gastrocnemio.',
    breath: 'Espira salendo, inspira scendendo.',
    tips: 'Fai una breve pausa in basso per eliminare il rimbalzo. Ampiezza completa più che carico elevato.',
    errors: 'Rimbalzare velocemente; piegare le ginocchia per aiutarsi; ampiezza ridotta.'
  },
  'military-press': {
    start: 'In piedi, bilanciere appoggiato sulla parte alta del petto, presa poco più larga delle spalle, gomiti leggermente avanti. Glutei e addome contratti.',
    move: 'Spingi il bilanciere in verticale sopra la testa, spostando la testa indietro per farlo passare e poi riportandola sotto la sbarra. Scendi in controllo fino al petto.',
    goal: 'Esercizio fondamentale per la forza delle spalle e dei tricipiti, con forte lavoro di stabilità del tronco.',
    breath: 'Inspira e contrai l\'addome prima della spinta, espira in alto.',
    tips: 'A braccia distese il bilanciere deve trovarsi sopra il centro del piede. Stringi forte i glutei per non inarcare la schiena.',
    errors: 'Inarcare la schiena all\'indietro; spingere il bilanciere in avanti invece che in verticale; usare le gambe senza volerlo.'
  },
  'lento-avanti-manubri': {
    start: 'Seduto su una panca con schienale verticale, manubri all\'altezza delle spalle, palmi in avanti, gomiti appena davanti al busto.',
    move: 'Spingi i manubri sopra la testa fino a braccia quasi tese, poi scendi in controllo all\'altezza delle orecchie.',
    goal: 'Allenare i deltoidi anteriori e laterali e i tricipiti, ciascun braccio in modo indipendente.',
    breath: 'Espira in spinta, inspira in discesa.',
    tips: 'Tieni la schiena appoggiata allo schienale e i piedi saldi a terra.',
    errors: 'Inarcare la schiena; far sbattere i manubri in alto; scendere troppo poco.'
  },
  'alzate-laterali': {
    start: 'In piedi con un manubrio per mano lungo i fianchi, busto appena inclinato in avanti, gomiti leggermente flessi.',
    move: 'Solleva le braccia di lato fino all\'altezza delle spalle, guidando il movimento con i gomiti. Scendi lentamente.',
    goal: 'Isolare i deltoidi laterali per allargare le spalle.',
    breath: 'Espira salendo, inspira scendendo.',
    tips: 'Usa carichi leggeri e movimenti controllati. Immagina di spingere i manubri verso le pareti, non verso il soffitto.',
    errors: 'Slanciare con il busto; alzare le spalle verso le orecchie (lavora il trapezio); salire molto oltre la linea delle spalle.'
  },
  'face-pull': {
    start: 'Al cavo con la carrucola all\'altezza del viso e la corda impugnata con i pollici verso di te. Un passo indietro, braccia distese.',
    move: 'Tira la corda verso il viso separando le estremità e portando i gomiti in alto e indietro, fino ad avere le mani ai lati delle orecchie. Torna in controllo.',
    goal: 'Rinforzare deltoidi posteriori e muscoli tra le scapole, a vantaggio della salute e della postura delle spalle.',
    breath: 'Espira tirando, inspira tornando.',
    tips: 'Carico moderato e ripetizioni alte. Mantieni una breve pausa nella posizione finale.',
    errors: 'Carico eccessivo che costringe a inclinarsi indietro; gomiti che scendono; tirare verso il petto invece che verso il viso.'
  },
  'curl-bilanciere': {
    start: 'In piedi, bilanciere in presa supina alla larghezza delle spalle, braccia distese lungo il corpo, gomiti vicini ai fianchi.',
    move: 'Piega i gomiti portando il bilanciere verso le spalle senza spostare i gomiti, poi scendi lentamente fino a braccia distese.',
    goal: 'Esercizio base per i bicipiti.',
    breath: 'Espira salendo, inspira scendendo.',
    tips: 'Se i polsi danno fastidio usa il bilanciere EZ. Controlla la discesa.',
    errors: 'Dondolare con il busto; gomiti che avanzano; non distendere del tutto le braccia in basso.'
  },
  'curl-manubri': {
    start: 'In piedi o seduto, un manubrio per mano lungo i fianchi, palmi rivolti verso il corpo.',
    move: 'Piega il gomito ruotando il palmo verso l\'alto mentre sali, fino all\'altezza della spalla. Scendi lentamente. Puoi alternare le braccia o muoverle insieme.',
    goal: 'Allenare i bicipiti con la rotazione del polso, che ne aumenta la contrazione.',
    breath: 'Espira salendo, inspira scendendo.',
    tips: 'Tieni i gomiti fermi ai lati del busto. Meglio meno carico e un movimento pulito.',
    errors: 'Slanciare con il corpo; spalle che si portano in avanti; discesa troppo veloce.'
  },
  'curl-a-martello': {
    start: 'In piedi con un manubrio per mano lungo i fianchi, palmi rivolti verso il corpo (presa neutra).',
    move: 'Piega i gomiti portando i manubri verso le spalle senza ruotare i polsi, poi scendi in controllo.',
    goal: 'Allenare brachiale, brachioradiale (avambraccio) e bicipiti.',
    breath: 'Espira salendo, inspira scendendo.',
    tips: 'Mantieni i polsi dritti e i gomiti fermi.',
    errors: 'Dondolare; gomiti che si allontanano dal busto; ampiezza ridotta.'
  },
  'push-down-ai-cavi': {
    start: 'In piedi davanti al cavo alto, barra impugnata con presa prona, gomiti piegati a 90° e vicini ai fianchi, busto appena inclinato in avanti.',
    move: 'Distendi i gomiti spingendo la barra verso il basso fino a braccia tese, poi torna su in controllo fino a 90°.',
    goal: 'Isolare i tricipiti.',
    breath: 'Espira spingendo, inspira tornando su.',
    tips: 'Solo gli avambracci si muovono: gomiti e spalle restano fermi.',
    errors: 'Gomiti che si aprono o si spostano in avanti; usare il peso del corpo per spingere; risalire oltre i 90°.'
  },
  'french-press': {
    start: 'Sdraiato sulla panca con il bilanciere (meglio EZ) a braccia tese sopra il petto, presa stretta.',
    move: 'Piega i gomiti facendo scendere il bilanciere verso la fronte o appena dietro la testa, poi distendi le braccia tornando su.',
    goal: 'Allenare i tricipiti, in particolare il capo lungo.',
    breath: 'Inspira scendendo, espira distendendo.',
    tips: 'Tieni i gomiti rivolti verso il soffitto e fermi. Inclinare leggermente le braccia verso la testa mantiene la tensione in alto.',
    errors: 'Gomiti che si aprono; muovere le spalle trasformandolo in una spinta; discesa veloce vicino al viso.'
  },
  'plank-secondi': {
    start: 'Appoggiato sugli avambracci e sulle punte dei piedi, gomiti sotto le spalle, corpo in linea dalla testa ai talloni.',
    move: 'Mantieni la posizione per il tempo stabilito contraendo addome e glutei. Registra i secondi nel campo "Rip".',
    goal: 'Rinforzare la muscolatura profonda dell\'addome e la stabilità del tronco.',
    breath: 'Respira in modo regolare senza trattenere il fiato.',
    tips: 'Spingi il pavimento con gli avambracci e porta il bacino leggermente in retroversione. Meglio più serie brevi e pulite che una lunga e scomposta.',
    errors: 'Bacino che cede verso il basso; glutei troppo alti; trattenere il respiro.'
  },
  'crunch-ai-cavi': {
    start: 'In ginocchio davanti al cavo alto, corda impugnata ai lati della testa, anche ferme e busto leggermente inclinato in avanti.',
    move: 'Fletti il busto arrotolando la colonna e portando i gomiti verso le ginocchia, poi torna su in controllo.',
    goal: 'Allenare gli addominali con un carico regolabile.',
    breath: 'Espira mentre ti fletti, inspira tornando su.',
    tips: 'Il movimento viene dalla flessione della colonna, non dalle anche. Le mani restano ferme vicino alla testa.',
    errors: 'Sedersi sui talloni muovendo le anche; tirare con le braccia; carico eccessivo.'
  },
  'croci-manubri-su-panca-piana': {
    start: 'Sdraiato sulla panca piana, piedi a terra, scapole addotte e petto alto. Manubri sopra il petto con i palmi che si guardano e gomiti leggermente piegati.',
    move: 'Apri le braccia ad arco verso l\'esterno mantenendo fisso l\'angolo dei gomiti, fino a sentire un buon allungamento del petto (manubri circa all\'altezza delle spalle). Richiudi con lo stesso arco come per abbracciare un albero.',
    goal: 'Isolare i pettorali lavorando sull\'allungamento, con poco intervento dei tricipiti.',
    breath: 'Inspira mentre apri, espira mentre richiudi.',
    tips: 'Carico moderato e discesa lenta. Fermati in alto prima che i manubri si tocchino, per non perdere tensione.',
    errors: 'Piegare e stendere i gomiti trasformando il movimento in una spinta; scendere troppo in basso stressando le spalle; spalle che si staccano dalla panca.'
  },
  'lat-machine-presa-inversa': {
    start: 'Seduto alla lat machine, cosce bloccate sotto i rulli. Afferra la barra con i palmi verso di te, mani alla larghezza delle spalle, braccia tese e busto appena inclinato indietro.',
    move: 'Tira la barra verso la parte alta del petto portando i gomiti in basso e vicino ai fianchi. Risali in controllo fino a braccia distese, lasciando salire le scapole.',
    goal: 'Allenare i dorsali con un maggior contributo dei bicipiti rispetto alla presa prona.',
    breath: 'Espira mentre tiri, inspira mentre risali.',
    tips: 'Avvia ogni ripetizione abbassando le scapole, poi piega i gomiti. Petto in fuori verso la barra.',
    errors: 'Dondolare con il busto per aiutarsi; fermarsi a metà in alto senza distendere le braccia; tirare solo con le braccia.'
  },
  'rematore-su-panca-inclinata': {
    start: 'Petto appoggiato sullo schienale della panca inclinata (o della dorsy-bench), piedi ben piantati. Afferra le maniglie o i manubri con le braccia tese verso il basso.',
    move: 'Tira verso i fianchi portando i gomiti indietro e stringendo le scapole. Torna giù lentamente fino a braccia distese, lasciando le scapole allungarsi.',
    goal: 'Allenare dorsali, romboidi e deltoidi posteriori senza caricare la zona lombare, grazie all\'appoggio del petto.',
    breath: 'Espira durante la tirata, inspira in discesa.',
    tips: 'Tieni il petto sempre a contatto con l\'appoggio. Una breve pausa in alto aumenta il lavoro sulla schiena.',
    errors: 'Staccare il petto dall\'appoggio per slanciare il peso; alzare le spalle verso le orecchie; ripetizioni incomplete.'
  },
  'crunch-alla-macchina': {
    start: 'Seduto alla macchina con il petto o le spalle contro i cuscinetti (o le mani sulle maniglie), piedi bloccati. Regola il sedile in modo che il perno sia all\'altezza dell\'ombelico.',
    move: 'Arrotonda la schiena portando il petto verso il bacino, contraendo gli addominali. Torna indietro lentamente fino alla posizione di partenza senza appoggiare il peso.',
    goal: 'Allenare il retto addominale con un carico regolabile, come un qualsiasi altro muscolo.',
    breath: 'Espira mentre ti chiudi, inspira tornando indietro.',
    tips: 'Pensa ad avvicinare le costole al bacino. Meglio un carico che permetta un movimento controllato.',
    errors: 'Tirare con le braccia; muovere solo le anche senza flettere la colonna; ritorno veloce che sbatte il pacco pesi.'
  },
  'croci-ai-cavi-dall-alto': {
    start: 'In piedi al centro dei cavi, con le carrucole in alto. Un passo avanti, busto leggermente inclinato, maniglie in mano con le braccia aperte e i gomiti appena piegati.',
    move: 'Porta le mani in basso e in avanti con un ampio arco, fino a farle incontrare davanti al bacino. Ritorna lentamente aprendo le braccia fino a sentire l\'allungamento del petto.',
    goal: 'Isolare i pettorali, soprattutto la parte bassa, con una tensione costante per tutto il movimento.',
    breath: 'Espira mentre chiudi, inspira mentre apri.',
    tips: 'L\'angolo dei gomiti resta fisso. Contrai il petto per un istante quando le mani si incontrano.',
    errors: 'Piegare i gomiti trasformando le croci in una spinta; inclinarsi troppo in avanti; aprire oltre la linea delle spalle.'
  },
  'sit-up-su-panca-declinata': {
    start: 'Seduto sulla panca declinata con i piedi bloccati sotto i rulli. Mani vicino alle tempie o incrociate sul petto (con un disco, tenuto contro il petto).',
    move: 'Scendi indietro in controllo fino a quando la parte bassa della schiena sfiora la panca. Risali arrotondando la schiena fino a portare il busto quasi verticale.',
    goal: 'Rinforzare addominali e flessori dell\'anca; con la panca più inclinata o un disco aumenta la difficoltà.',
    breath: 'Inspira in discesa, espira in salita.',
    tips: 'Sali "arrotolando" la colonna, prima la testa e le spalle. Controlla la discesa, senza lasciarti cadere.',
    errors: 'Tirare la testa con le mani; slanciarsi con le braccia; scendere troppo in fretta inarcando la schiena.'
  },
  'iperestensioni': {
    start: 'Sulla panca per iperestensioni, il bordo del cuscino appena sotto le creste iliache e i talloni bloccati. Busto disteso in linea con le gambe, mani al petto (con un disco, tenuto contro il petto).',
    move: 'Scendi piegandoti in avanti dalle anche con la schiena neutra, fino a sentire l\'allungamento dei femorali. Risali contraendo glutei e lombari fino a riportare il busto in linea con le gambe.',
    goal: 'Rinforzare lombari, glutei e femorali; utile come complemento a stacchi e squat.',
    breath: 'Inspira in discesa, espira in salita.',
    tips: 'Movimento lento e controllato. Fermati quando il corpo è in linea retta, senza andare oltre.',
    errors: 'Iperestendere la schiena in alto; usare lo slancio; cuscino troppo alto che blocca il movimento delle anche.'
  },
  'stacco-a-gambe-tese': {
    start: 'In piedi, piedi alla larghezza delle anche, bilanciere in presa prona davanti alle cosce. Ginocchia appena sbloccate (quasi tese), schiena neutra, scapole addotte.',
    move: 'Spingi le anche indietro e scendi con il bilanciere lungo le gambe, mantenendo le ginocchia quasi tese, fino a sentire un forte allungamento dei femorali. Risali spingendo le anche in avanti.',
    goal: 'Allenare femorali, glutei e lombari, con un grande lavoro in allungamento sui femorali.',
    breath: 'Inspira e contrai l\'addome prima di scendere, espira in risalita.',
    tips: 'Il bilanciere resta a contatto con le gambe. Scendi solo finché la schiena resta neutra: la profondità dipende dalla flessibilità.',
    errors: 'Schiena arrotondata; bilanciere che si allontana dalle gambe; piegare le ginocchia trasformandolo in uno stacco classico.'
  },
  'hack-squat': {
    start: 'Sulla macchina hack squat, schiena e spalle contro gli appoggi, piedi sulla pedana alla larghezza delle spalle con le punte leggermente aperte. Sblocca le sicure.',
    move: 'Scendi piegando le ginocchia fino a cosce almeno parallele alla pedana. Spingi con tutta la pianta del piede per risalire, senza bloccare le ginocchia in alto.',
    goal: 'Allenare i quadricipiti con un movimento guidato e la schiena sostenuta; coinvolge anche i glutei.',
    breath: 'Inspira in discesa, espira in spinta.',
    tips: 'Piedi più in basso sulla pedana = più quadricipiti; più in alto = più glutei. Ginocchia nella direzione delle punte.',
    errors: 'Talloni che si sollevano; ginocchia che cedono verso l\'interno; schiena che si stacca dall\'appoggio; discesa a metà.'
  },
  'croci-ai-cavi-dal-basso': {
    start: 'In piedi al centro dei cavi con le carrucole in basso, una maniglia per mano, un piede leggermente avanti. Braccia aperte verso il basso, gomiti leggermente piegati, petto in fuori.',
    move: 'Porta le mani in avanti e verso l\'alto con un arco, fino a farle incontrare all\'altezza del petto o poco sopra. Torna lentamente fino a sentire l\'allungamento del petto.',
    goal: 'Isolare i pettorali, soprattutto la parte alta, con una tensione continua per tutto il movimento.',
    breath: 'Espira mentre chiudi, inspira mentre apri.',
    tips: 'L\'angolo dei gomiti resta fisso. Stringi il petto per un secondo nel punto più alto.',
    errors: 'Carico eccessivo che trasforma il gesto in una spinta; spalle che salgono verso le orecchie; busto che oscilla.'
  },
  'chest-press-inclinata': {
    start: 'Regola il sedile in modo che le maniglie siano all\'altezza della parte alta del petto. Schiena appoggiata, piedi a terra, scapole addotte e basse.',
    move: 'Spingi le maniglie in avanti e verso l\'alto fino a braccia quasi tese. Torna lentamente finché senti il petto allungarsi.',
    goal: 'Allenare la parte alta dei pettorali e i deltoidi anteriori con una traiettoria guidata.',
    breath: 'Espira durante la spinta, inspira durante il ritorno.',
    tips: 'Gomiti a circa 45-60° dal busto. Mantieni il petto alto per tutta la serie.',
    errors: 'Sedile troppo basso, che sposta il lavoro sulle spalle; schiena che si stacca; bloccare di scatto i gomiti.'
  },
  'dip-alla-panca': {
    start: 'Mani sul bordo della panca alla larghezza delle spalle, dita in avanti, glutei appena davanti alla panca. Gambe distese, oppure piegate per facilitare.',
    move: 'Scendi piegando i gomiti all\'indietro fino a circa 90°, tenendo la schiena vicina alla panca. Spingi con i palmi fino a braccia tese.',
    goal: 'Allenare i tricipiti a corpo libero, con l\'aiuto di petto e deltoidi anteriori.',
    breath: 'Inspira in discesa, espira in spinta.',
    tips: 'Regola la difficoltà con le gambe: piegate è più facile, distese o con i piedi rialzati più difficile. Nelle serie al massimo fermati quando la tecnica peggiora.',
    errors: 'Scendere troppo, con stress sulle spalle; gomiti che si aprono di lato; allontanare i glutei dalla panca; spalle verso le orecchie.'
  },
  'leg-curl-seduto': {
    start: 'Seduto con la schiena appoggiata, ginocchia in linea con il perno della macchina. Rullo appena sopra i talloni e blocco ben fermo sulle cosce.',
    move: 'Porta i talloni verso il basso e indietro piegando le ginocchia il più possibile. Torna lentamente fino a gambe quasi distese.',
    goal: 'Isolare i femorali in posizione allungata, perché l\'anca è flessa.',
    breath: 'Espira mentre pieghi le ginocchia, inspira nel ritorno.',
    tips: 'Controlla il ritorno in 2-3 secondi e tieni la schiena contro lo schienale.',
    errors: 'Ginocchia non allineate al perno; bacino che scivola in avanti; ritorno veloce; movimento incompleto.'
  },
  'hip-thrust-alla-macchina': {
    start: 'Schiena contro l\'appoggio, cuscinetto o cintura sulle anche. Piedi alla larghezza delle anche, posizionati in modo che in alto le tibie siano verticali.',
    move: 'Spingi con i talloni e solleva il bacino finché busto e cosce sono in linea. Stringi i glutei per un secondo e scendi in controllo.',
    goal: 'Allenare i glutei con carichi alti e una traiettoria stabile; lavorano anche i femorali.',
    breath: 'Inspira in discesa, espira mentre sali.',
    tips: 'Mento leggermente verso il petto e costole basse: il movimento viene dalle anche, non dalla schiena.',
    errors: 'Inarcare la schiena in alto; spingere sulle punte; fermarsi prima dell\'estensione completa; ginocchia che cedono verso l\'interno.'
  },
  'shoulder-press-alla-macchina': {
    start: 'Regola il sedile in modo che le maniglie siano all\'altezza delle spalle. Schiena appoggiata, piedi a terra, addome contratto.',
    move: 'Spingi le maniglie verso l\'alto fino a braccia quasi tese. Scendi lentamente fino all\'altezza delle spalle.',
    goal: 'Sviluppare i deltoidi, soprattutto anteriori, e i tricipiti con un movimento guidato.',
    breath: 'Espira durante la spinta, inspira in discesa.',
    tips: 'Gomiti leggermente davanti al busto e polsi dritti sopra i gomiti.',
    errors: 'Inarcare la schiena per spingere di più; sollevare le spalle verso le orecchie; bloccare di scatto i gomiti; discesa a metà.'
  },
  'high-row': {
    start: 'Seduto con il petto contro l\'appoggio, se c\'è, e le cosce bloccate. Afferra le maniglie in alto davanti a te con le braccia distese.',
    move: 'Tira le maniglie verso il basso e indietro portando i gomiti verso i fianchi e avvicinando le scapole. Torna lentamente fino a braccia distese.',
    goal: 'Allenare i dorsali con una tirata dall\'alto in diagonale; lavorano anche romboidi, deltoidi posteriori e bicipiti.',
    breath: 'Espira durante la tirata, inspira nel ritorno.',
    tips: 'Inizia abbassando le scapole, poi tira con i gomiti. Tieni la contrazione per un secondo.',
    errors: 'Slanciarsi indietro con il busto; tirare solo con le braccia; spalle verso le orecchie; ritorno senza controllo.'
  },
  'riscaldamento': {
    start: 'Qualche minuto di attività leggera, poi il circuito di mobilità sul tappetino. L\'elenco degli esercizi e delle ripetizioni è nella nota della card.',
    move: 'Cat cow: a quattro zampe, alterna schiena inarcata e schiena arrotondata. Circonduzione delle spalle: cerchi ampi e lenti. 90/90 shin box: seduto con le gambe piegate a 90°, ruota le ginocchia da un lato all\'altro. Ankle rocker: in affondo, porta il ginocchio oltre la punta del piede tenendo il tallone a terra.',
    goal: 'Alzare la temperatura e preparare colonna, spalle, anche e caviglie agli esercizi.',
    breath: 'Lenta e regolare, senza trattenere il fiato.',
    tips: 'Movimenti lenti e controllati, aumentando l\'ampiezza un po\' alla volta. Poi fai una serie leggera del primo esercizio con i pesi.',
    errors: 'Saltarlo per guadagnare tempo; rimbalzare a fine movimento; forzare fino al dolore.'
  },
  // Testi predefiniti per esercizi personali, cercati con lo slug del nome (vedi resolveEx in js/store.js)
  'leg-raise-su-panca-inclinata': {
    start: 'Sdraiato sulla panca inclinata con la testa in alto, mani aggrappate alla panca dietro la testa. Gambe distese o con le ginocchia leggermente piegate.',
    move: 'Solleva le gambe fino a quando sono verticali, poi stacca leggermente il bacino dalla panca portando le ginocchia verso il petto. Scendi lentamente senza appoggiare i piedi.',
    goal: 'Allenare gli addominali, in particolare la parte bassa, insieme ai flessori dell\'anca; più inclinata è la panca, più è difficile.',
    breath: 'Espira mentre sali, inspira mentre scendi.',
    tips: 'Il lavoro vero è il sollevamento del bacino alla fine. Tieni la parte bassa della schiena aderente alla panca durante la discesa.',
    errors: 'Slanciare le gambe; inarcare la schiena in discesa; muovere solo le gambe senza arrotolare il bacino.'
  },
  'alzate-laterali-1-braccio-su-panca-inclinata': {
    start: 'Sdraiato su un fianco sulla panca inclinata (circa 30-45°), il braccio libero sopra. Manubrio in mano con il braccio verso il basso davanti al corpo e gomito leggermente piegato.',
    move: 'Solleva il manubrio di lato con un arco fino a poco oltre la linea della spalla. Scendi lentamente fino al punto di partenza, senza appoggiare il peso.',
    goal: 'Isolare il deltoide laterale con una tensione alta anche all\'inizio del movimento, dove le alzate in piedi sono più facili.',
    breath: 'Espira mentre sollevi, inspira mentre scendi.',
    tips: 'Carico leggero e movimento lento. Guida con il gomito, la mano non deve superarlo.',
    errors: 'Ruotare il busto per aiutarsi; alzare la spalla verso l\'orecchio; braccio completamente teso che sovraccarica il gomito.'
  },
  'lat-machine-presa-neutra-trazibar': {
    start: 'Seduto alla lat machine con le cosce bloccate. Afferra le maniglie parallele della trazibar con i palmi che si guardano, braccia tese e busto appena inclinato indietro.',
    move: 'Tira la barra verso la parte alta del petto portando i gomiti in basso lungo i fianchi. Risali in controllo fino a braccia distese.',
    goal: 'Allenare i dorsali in una posizione comoda per spalle e polsi, con un buon contributo di bicipiti e brachioradiale.',
    breath: 'Espira mentre tiri, inspira mentre risali.',
    tips: 'Prima abbassa le scapole, poi piega i gomiti. Porta il petto verso la barra, non la barra verso il collo.',
    errors: 'Dondolare con il busto; tirare dietro la nuca; risalita veloce senza controllo.'
  },
  'pullover-su-panca-traversa-con-manubrio': {
    start: 'Spalle appoggiate di traverso sulla panca, piedi a terra e bacino un po\' più basso delle spalle. Manubrio tenuto a due mani sopra il petto, braccia quasi tese.',
    move: 'Porta il manubrio dietro la testa con un arco, mantenendo i gomiti leggermente piegati, fino a sentire l\'allungamento di dorsali e petto. Riportalo sopra il petto con lo stesso arco.',
    goal: 'Allenare dorsali e pettorali in allungamento e lavorare sulla mobilità delle spalle.',
    breath: 'Inspira profondamente mentre scendi dietro la testa, espira mentre risali.',
    tips: 'L\'angolo dei gomiti resta fisso. Scendi solo fin dove le spalle lo permettono senza dolore.',
    errors: 'Piegare molto i gomiti trasformandolo in un\'estensione dei tricipiti; bacino che sale; scendere troppo con un carico eccessivo.'
  }
};
