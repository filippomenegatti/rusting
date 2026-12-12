# Rust, scrivendo

Una web app per imparare Rust in italiano, scrivendo codice.

**Provala online: https://filippomenegatti.github.io/rusting/**

- **16 lezioni sulle basi**: variabili, tipi, funzioni, controllo di flusso, stack e heap con `Copy` e `Clone`, ownership, prestiti mutabili e borrow checker, struct, enum e `match`, collezioni, gestione degli errori, trait, generics, lifetimes, iteratori e closure.
- **Simulatore di memoria**: nelle lezioni su memoria, ownership, prestiti e lifetimes uno schema passo passo mostra stack, heap e riferimenti per move, borrow, clone, `Copy`, conflitti tra prestiti e riferimenti pendenti.
- **3 progetti guidati da 4 passi ciascuno**: un disegno ASCII, uno scontrino della spesa, un analizzatore di testo con istogramma.

## Come funziona la verifica

Il pulsante **Verifica** invia il codice al [Rust Playground](https://play.rust-lang.org) ufficiale (Rust stabile, edizione 2024), che lo compila e lo esegue. Un esercizio risulta superato solo se:

1. il codice **compila** ed **esegue** senza errori;
2. l'**output** coincide con quello atteso (a meno degli spazi a fine riga);
3. rispetta gli **obiettivi didattici** dell'esercizio, per esempio "usa la variabile `nome`" o "usa `map` e `collect`".

Gli errori del compilatore vengono mostrati così come li restituisce `rustc`. Se l'output è sbagliato, l'app mette a confronto il tuo output e quello atteso.

Se il Playground non è raggiungibile (sei offline, va in timeout o risponde con un errore), l'app lo dice esplicitamente. In quel caso mostra solo un *controllo preliminare* della struttura del codice e non segna l'esercizio come completato.

Il Playground è un servizio pubblico del progetto Rust, usato anche da mdBook per eseguire il codice da siti esterni. Non è però un'API con garanzie di disponibilità, quindi l'app gestisce il caso in cui non risponde.

## Progressi

I progressi (codice scritto, esercizi completati, passo raggiunto nei progetti) restano nel `localStorage` del browser. Con **Esporta** e **Importa**, in fondo all'indice, puoi salvarli in un file JSON e spostarli su un altro dispositivo. L'importazione accetta solo file esportati dall'app e scarta i dati che non riconosce.

## Struttura

| File | Contenuto |
|---|---|
| `content.js` | Lezioni e progetti: teoria, esempi, codice iniziale, soluzioni, obiettivi didattici |
| `verify.js` | Logica di verifica condivisa tra app e test |
| `sim.js` | Scenari del simulatore di memoria |
| `index.src.html` | Interfaccia (HTML, CSS, JS) con il segnaposto `/*DATA*/` |
| `build.js` | Genera `index.html` inserendo `verify.js`, `sim.js`, `content.js` e `outs.json` |
| `test.js` | Compila con `rustc` soluzioni, codici iniziali e casi di prova, e controlla gli esiti della verifica |
| `fixtures.js` | Casi di prova: soluzioni sbagliate da rifiutare e alternative valide da accettare |
| `outs.json` | Output atteso di ogni esercizio, generato dalle soluzioni di riferimento |
| `index.html` | Pagina pubblicata su GitHub Pages (generata, non modificarla a mano) |

## Sviluppo

Servono Node.js e una toolchain Rust stabile.

```sh
node test.js                # verifica tutto; esce con codice 1 se qualcosa non va
node test.js --write-outs   # rigenera outs.json dopo aver cambiato una soluzione
node build.js               # rigenera index.html
node build.js --check       # controlla che index.html sia aggiornato
```

`test.js` controlla che:

- ogni soluzione di riferimento compili, stampi l'output atteso e superi la verifica;
- nessun codice iniziale superi già la verifica;
- ogni caso in `fixtures.js` venga accettato o rifiutato come previsto;
- gli scenari del simulatore siano coerenti (righe evidenziate valide, frecce verso elementi presenti).

La CI su GitHub Actions (`.github/workflows/ci.yml`) esegue `node test.js` e `node build.js --check` a ogni push e pull request.
