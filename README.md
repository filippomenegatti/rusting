# Rust in pratica

Una web app per imparare Rust in italiano, scrivendo codice.

**Provala online: https://filippomenegatti.github.io/rusting/**

- **17 lezioni sulle basi**: variabili, tipi, funzioni, controllo di flusso, stack e heap con `Copy` e `Clone`, ownership, prestiti mutabili e borrow checker, struct, enum e `match`, collezioni, gestione degli errori, trait, generics, lifetimes, iteratori e closure, e infine Cargo, moduli e test (`#[test]`, `cargo test`, come leggere la firma di una funzione nella documentazione). Ogni lezione spiega il *perché* con frammenti di codice brevi, gli errori del compilatore che incontrerai (`E0384`, `E0382`, `E0502`…) e, dove serve, il confronto con Python.
- **Struttura di ogni lezione**: obiettivi, lezioni da sapere prima, indice delle sezioni, esempi svolti riga per riga, approfondimenti facoltativi chiusi di default e un riepilogo finale. I termini tecnici si aprono con un clic e sono raccolti nel **glossario** italiano/inglese.
- **Esito di ogni frammento**: sotto ogni esempio della teoria c'è l'output atteso, oppure l'errore del compilatore (`E0382`…) spiegato in italiano con il link alla documentazione ufficiale, e il link per aprirlo nel Playground. L'esito è già scritto nella pagina: aprirla non contatta il Playground.
- **Prove a piccoli passi**: prima dell'esercizio finale di ogni lezione, 1–3 prove brevi su un solo concetto alla volta, ciascuna verificata e salvata a parte. Se un esercizio usa una sintassi non ancora spiegata, un riquadro «Da sapere per questo esercizio» la spiega lì.
- **Simulatore di memoria**: nelle lezioni su memoria, ownership, prestiti e lifetimes uno schema passo passo mostra stack, heap e riferimenti per move, borrow, clone, `Copy`, conflitti tra prestiti e riferimenti pendenti.
- **3 progetti guidati da 4 passi ciascuno**: un disegno ASCII, uno scontrino della spesa, un analizzatore di testo con istogramma.
- **Domande «Prevedi»** in ogni lezione (52 in tutto): prima di scrivere codice, indovini se un frammento compila, cosa stampa o *perché* il compilatore lo rifiuta, e leggi la spiegazione.
- **8 esercizi di allenamento** senza codice guidato: scrivi la funzione da zero e una serie di test la controlla su input diversi e casi limite. Uno degli esercizi è un programma da correggere, con errori di compilazione e un bug di logica.
- **3 progetti di Rust applicato**, pensati per chi viene da Python e dall'analisi dati:
  - *Analizzatore CSV*: righe incomplete, valori mancanti con `Option`, errori con `Result`, aggregazione per regione con `BTreeMap`;
  - *Lettore JSON*: un enum ricorsivo, un parser scritto da zero e la conversione verso una struct con errori tipizzati;
  - *Riga di comando per i log*: argomenti con gli slice pattern, comandi, funzioni testabili e un test scritto da te.

  Ogni progetto si apre con una panoramica (obiettivo, cosa è supportato e cosa no, flusso dei dati, funzioni da scrivere) e finisce con l'equivalente «in un progetto vero» (Cargo, `csv`, `serde`, `std::env::args`, `std::fs`).
- **Ripasso a intervalli crescenti**: la prima risposta a una domanda la fa tornare il giorno dopo; poi, a ogni risposta giusta nel ripasso, l'intervallo passa a 2, 4, 8, 16 e 32 giorni, e una risposta sbagliata la riporta a domani. Il «ripasso in anticipo» è solo pratica: le risposte giuste non spostano il calendario. Le opzioni delle domande di output sono mescolate a ogni tentativo.
- **Indizi graduali** in ogni esercizio, uno alla volta, prima di arrivare alla soluzione completa.

## Come funziona la verifica

Il pulsante **Verifica** invia il codice al [Rust Playground](https://play.rust-lang.org) ufficiale (Rust stabile, edizione 2024), che lo compila e lo esegue. Un esercizio risulta superato solo se:

1. il codice **compila** ed **esegue** senza errori;
2. l'**output** coincide con quello atteso (a meno degli spazi a fine riga);
3. rispetta gli **obiettivi didattici** dell'esercizio, per esempio "usa la variabile `nome`" o "usa `map` e `collect`".

Gli obiettivi didattici sono un controllo indicativo sul testo del codice, separato dalla verifica del comportamento: ignorano commenti e contenuto delle stringhe (anche raw), ma non riconoscono il codice morto. Servono a guidare, non a impedire di imbrogliare: le soluzioni sono comunque pubbliche.

Negli esercizi di allenamento e in alcuni passi dei progetti applicati il codice viene compilato insieme ai test (come con `cargo test`): l'esercizio è superato quando il processo termina con successo e sono stati eseguiti, e superati, esattamente i test previsti, compresi quelli che scrivi tu; un test mancante o ignorato non vale. Il link «Apri nel Playground con i test» aggiunge i test in fondo al tuo codice. Per ogni test fallito l'app mostra il messaggio dell'asserzione, dove `left` è il valore del tuo codice e `right` quello atteso.

Gli errori del compilatore vengono mostrati come li restituisce `rustc`, senza i warning, così l'errore vero è il primo che leggi. Se l'output è sbagliato, l'app mette a confronto il tuo output e quello atteso.

L'esito vale solo per il codice verificato: se modifichi il codice durante la verifica, la richiesta viene annullata; se lo modifichi dopo, l'esito sparisce e serve una nuova verifica. Un esercizio superato resta un traguardo, ma l'app mostra se il codice attuale è proprio quello che lo ha superato.

Il codice viene inviato al Playground, un servizio esterno gestito dal progetto Rust.

Se il Playground non è raggiungibile (sei offline, va in timeout o risponde con un errore), l'app lo dice esplicitamente. In quel caso mostra solo un *controllo preliminare* della struttura del codice e non segna l'esercizio come completato.

Il Playground è un servizio pubblico del progetto Rust, usato anche da mdBook per eseguire il codice da siti esterni. Non è però un'API con garanzie di disponibilità, quindi l'app gestisce il caso in cui non risponde.

## Progressi

I progressi (codice scritto, esercizi completati, passo raggiunto nei progetti, risposte alle domande e calendario del ripasso) restano nel `localStorage` del browser.

### Sincronizzare più dispositivi

Dalla pagina **Sincronizza i dispositivi**, in fondo all'indice, puoi collegare l'app a un Gist segreto sul tuo account GitHub, senza altri servizi:

1. crea un [token GitHub con il solo permesso `gist`](https://github.com/settings/tokens/new?scopes=gist&description=Rust%20in%20pratica);
2. incollalo nella pagina e premi **Collega**: se il Gist `rust-in-pratica.json` non esiste, l'app lo crea;
3. ripeti sugli altri dispositivi con lo stesso token.

La sincronizzazione parte all'apertura, quando torni sulla pagina, pochi secondi dopo ogni modifica e con **Sincronizza ora**. Ogni dato ha il momento della sua ultima modifica: se lo stesso esercizio cambia su due dispositivi vince la modifica più recente, e gli esercizi superati non si perdono mai. Il token resta solo nel browser, in una chiave separata che non finisce nelle esportazioni; **Scollega** lo toglie. Un Gist segreto non compare nel profilo, ma chi ne conosce l'indirizzo può leggerlo.

### Esportare e importare

Con **Esporta** e **Importa**, in fondo all'indice, puoi salvarli in un file JSON e spostarli su un altro dispositivo. L'importazione accetta solo file esportati dall'app, anche dalle versioni precedenti, scarta i dati che non riconosce e chiede conferma prima di sostituire i progressi presenti.

Ogni esercizio superato registra la versione del verificatore e un'impronta del codice. Gli esercizi segnati come completati da una versione precedente dell'app, che controllava solo la struttura del codice senza compilarlo, restano visibili con il segno ↻ «da riverificare»: il codice salvato non si perde, e basta premere Verifica per confermarli.

## Struttura

| File | Contenuto |
|---|---|
| `content.js` | Lezioni e progetti: teoria, esempi, codice iniziale, soluzioni, obiettivi didattici |
| `prereq.js` | Mappa dei prerequisiti: per ogni costrutto, la lezione che lo introduce |
| `verify.js` | Logica di verifica condivisa tra app e test |
| `logic.js` | Funzioni pure dell'app: calendario del ripasso, ordine delle opzioni, validazione dei progressi |
| `sim.js` | Scenari del simulatore di memoria |
| `quiz.js` | Domande «Prevedi» di ogni lezione: compila o no, quale output |
| `practice.js` | Esercizi di allenamento: consegna, indizi, soluzione e test |
| `applied.js` | Progetti di Rust applicato (CSV, JSON, riga di comando), con passi verificati dall'output o dai test |
| `index.src.html` | Interfaccia (HTML, CSS, JS) con il segnaposto `/*DATA*/` |
| `build.js` | Genera `index.html` inserendo `verify.js`, `prereq.js`, `logic.js`, `sim.js`, `content.js`, `quiz.js`, `practice.js`, `applied.js` e `outs.json` |
| `test.js` | Compila con `rustc` soluzioni, codici iniziali e casi di prova, e controlla gli esiti della verifica |
| `smoke.js` | Prova manuale del contratto con il Playground vero (CORS, programma, test) |
| `ui-test.js` | Test dell'interfaccia nel browser con il Playground simulato |
| `fixtures.js` | Casi di prova: soluzioni sbagliate da rifiutare e alternative valide da accettare |
| `outs.json` | Output atteso di ogni esercizio, generato dalle soluzioni di riferimento |
| `index.html` | Pagina pubblicata su GitHub Pages (generata, non modificarla a mano) |

## Limiti

- Il Playground non legge file, non ha un terminale e non accede alla rete: nei progetti applicati i dati sono costanti nel codice e gli argomenti sono passati a una funzione. Il codice «in un progetto vero» mostra come collegarli a file e argomenti reali.
- Il lettore JSON del progetto è un sottoinsieme dichiarato: niente escape nelle stringhe né esponenti, e accetta numeri come `01` che lo standard rifiuta.
- Gli esercizi usano solo la libreria standard, perché `test.js` li verifica con `rustc` senza scaricare crate. I crate `csv` e `serde` compaiono solo negli esempi.
- La mappa dei prerequisiti riconosce i costrutti con espressioni regolari: è un controllo euristico, non un'analisi del codice.
- La sincronizzazione legge, unisce e riscrive il Gist senza blocchi: se due dispositivi sincronizzano nello stesso istante, una delle due scritture può andare persa sul Gist, ma resta sul dispositivo e torna alla sincronizzazione successiva.
- Il simulatore di memoria invita a prevedere il passo successivo, ma non raccoglie la previsione.
- Niente benchmark Python/Rust: tempi misurati su un server condiviso come il Playground non sarebbero riproducibili.

## Sviluppo

Servono Node.js e una toolchain Rust stabile.

```sh
node test.js                # verifica tutto; esce con codice 1 se qualcosa non va
node test.js --write-outs   # rigenera outs.json dopo aver cambiato una soluzione
node build.js               # rigenera index.html
node build.js --check       # controlla che index.html sia aggiornato
node ui-test.js             # test dell'interfaccia (serve Playwright: npm install --no-save playwright)
node smoke.js               # prova manuale con il Playground vero (serve la rete)
```

`test.js` controlla che:

- ogni soluzione di riferimento compili, stampi l'output atteso e superi la verifica;
- nessun codice iniziale superi già la verifica;
- ogni soluzione di allenamento o di un passo con test superi i test, e nessun codice iniziale li superi;
- ogni domanda «Prevedi» abbia la risposta giusta: il codice viene compilato ed eseguito con `rustc`;
- ogni frammento di codice nella teoria delle lezioni compili e stampi l'output indicato, oppure fallisca con l'errore dichiarato (per esempio `E0384`), che deve avere una spiegazione in italiano; i frammenti senza `fn main` vengono racchiusi con la stessa regola usata dal link al Playground;
- ogni domanda «perché» usi codice che fallisce davvero con l'errore indicato;
- nessun esempio, frammento, prova o esercizio usi una sintassi introdotta in una lezione successiva, a meno che la lezione non la anticipi o la spieghi nel riquadro «Da sapere»;
- ogni lezione abbia obiettivi, prerequisiti (solo lezioni precedenti) e riepilogo, e ogni prova abbia consegna e verifica;
- ogni caso in `fixtures.js` venga accettato o rifiutato come previsto;
- gli scenari del simulatore siano coerenti (righe evidenziate valide, frecce verso elementi presenti);
- le funzioni di `logic.js` diano i risultati attesi con date fittizie (fine mese, anni bisestili, ora legale), e che l'unione dei progressi della sincronizzazione scelga la modifica più recente, rispetti le cancellazioni e non perda i traguardi.

`ui-test.js` apre l'app in Chromium con il Playground simulato, risposte trattenute e orologio fisso, e controlla: modifiche, Ricomincia e cambio di pagina durante una verifica; completamenti delle versioni precedenti; esportazione e importazione; opzioni mescolate; calendario del ripasso; esiti dei frammenti e link al Playground (senza richieste al caricamento); prove a piccoli passi salvate con la propria chiave; riquadro «Da sapere», indice, glossario, domande «perché» e panoramiche dei progetti; sincronizzazione tra due dispositivi con un GitHub simulato (token rifiutato, Gist segreto creato e ritrovato, codice che passa da un dispositivo all'altro, token mai salvato nei progressi né nel Gist, nessuna richiesta senza collegamento); su mobile, in ogni pagina, nessun elemento che esce dalla colonna. Non contatta il Playground vero né GitHub, quindi la CI non dipende da un servizio pubblico.

La CI su GitHub Actions (`.github/workflows/ci.yml`) esegue `node test.js`, `node build.js --check` e `node ui-test.js` a ogni push e pull request. Una CI verde non prova che il Playground vero risponda: per quello c'è `node smoke.js`, da lanciare a mano.

## Licenza
[MIT](LICENSE)
