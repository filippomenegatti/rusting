# Rust, scrivendo

Una web app per imparare Rust in italiano, scrivendo codice.

**Provala online: https://filippomenegatti.github.io/rusting/**

- **12 lezioni sulle basi**: variabili, tipi, funzioni, controllo di flusso, ownership e prestiti, struct, enum e `match`, collezioni, gestione degli errori, trait, iteratori e closure.
- **3 progetti guidati da 4 passi ciascuno**: un disegno ASCII, uno scontrino della spesa, un analizzatore di testo con istogramma.

Ogni esercizio ha un editor con evidenziazione della sintassi e un pulsante **Verifica**, che controlla la struttura del codice e dà suggerimenti mirati. C'è anche un link **Esegui nel Playground**, che apre il codice sul [Rust Playground](https://play.rust-lang.org) ufficiale per compilarlo davvero. I progressi restano nel `localStorage` del browser.

## Uso

Usala online su [filippomenegatti.github.io/rusting](https://filippomenegatti.github.io/rusting/), oppure apri `index.html` in un browser: è un file unico, senza dipendenze da installare.

## Struttura

| File | Contenuto |
|---|---|
| `content.js` | Lezioni e progetti: teoria, esempi, codice iniziale, soluzioni, controlli |
| `index.src.html` | Interfaccia (HTML, CSS, JS) con il segnaposto `/*DATA*/` |
| `build.js` | Genera `index.html` inserendo `content.js` e `outs.json` |
| `test.js` | Compila ogni soluzione con `rustc`, confronta l'output e controlla le regole di verifica |
| `outs.json` | Output reali delle soluzioni, generato da `test.js` |

## Sviluppo

```sh
node test.js    # richiede rustc; aggiorna outs.json
node build.js   # rigenera index.html
```
