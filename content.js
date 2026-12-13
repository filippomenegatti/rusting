// Frammenti di codice nella teoria. test.js li compila tutti:
//   snip(codice, output?)   deve compilare ed eseguire, e se indicato stampare esattamente output;
//   snipErr(errore, codice) deve fallire: con un codice come "E0384", con "compile" per un
//                           errore di compilazione qualsiasi, con "panic" durante l'esecuzione.
// Un frammento senza fn main viene eseguito dentro un fn main.
const _html = s => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const snip = (src, out) => `<pre class="code snip"${out !== undefined ? ` data-out="${_html(out)}"` : ""}>${_html(src)}</pre>`;
const snipErr = (err, src) => `<pre class="code snip" data-err="${err}">${_html(src)}</pre>`;
const R = String.raw;
// Approfondimento facoltativo: chiuso finché non lo apri. La teoria essenziale resta fuori.
const deep = (title, html) => `<details class="deep"><summary>Approfondimento: ${title}</summary>${html}</details>`;
// Esempio svolto: il programma intero (verificato come gli altri frammenti) e poi il ragionamento
// riga per riga. Ogni nota cita un pezzo del codice, che deve comparire davvero nel programma.
const walk = (src, out, notes) => {
  for (const [frag] of notes) if (!src.includes(frag)) throw new Error("walk: «" + frag + "» non compare nel codice");
  return `<div class="walk"><p class="walkh">Esempio svolto</p>${snip(src, out)}<ol>${notes.map(([frag, why]) => `<li><code>${_html(frag)}</code><span>${why}</span></li>`).join("")}</ol></div>`;
};
// Termine del glossario: la prima volta che compare, toccandolo si legge la definizione.
const gl = (k, text) => {
  const g = GLOSSARY[k];
  if (!g) throw new Error("glossario: manca " + k);
  return `<span class="gl"><button type="button" class="glt" aria-expanded="false">${text || g[0]}</button><span class="gld" hidden>${g[1]}</span></span>`;
};

// Codici d'errore usati nei frammenti con snipErr: cosa significano, in breve.
const ERRS = {
  E0004: "il match non copre tutti i valori possibili: manca almeno un caso.",
  E0106: "un riferimento nella firma non dice da quale dato proviene: serve un'annotazione di lifetime.",
  E0277: "il tipo non ha la capacità richiesta (non implementa il trait che serve): per esempio non si può indicizzare, confrontare o usare con ?.",
  E0282: "il compilatore non riesce a dedurre un tipo: va scritto.",
  E0283: "il compilatore non sa quale tipo scegliere tra più possibili: va indicato con un'annotazione.",
  E0308: "tipi diversi: il compilatore si aspettava un tipo e ha trovato un altro.",
  E0317: "un if senza else produce () quando la condizione è falsa, ma qui serve un valore.",
  E0369: "l'operatore non è definito per questo tipo: a un generico manca il trait bound che lo permette.",
  E0373: "la closure potrebbe vivere più a lungo della variabile che prende in prestito: serve move.",
  E0382: "uso di un valore dopo che è stato spostato (move): la variabile non ne è più proprietaria.",
  E0384: "assegnazione a una variabile immutabile: va dichiarata con let mut.",
  E0425: "nome non trovato: la variabile o la funzione non esiste in questo punto.",
  E0499: "due prestiti mutabili (&mut) dello stesso valore attivi nello stesso momento.",
  E0502: "un prestito mutabile mentre un prestito condiviso dello stesso valore è ancora in uso (o viceversa).",
  E0505: "il valore viene spostato mentre un riferimento a esso è ancora in uso.",
  E0507: "non si può spostare un valore fuori da un riferimento: si può prendere in prestito o clonare.",
  E0596: "prestito mutabile di qualcosa che non è dichiarato mut.",
  E0594: "assegnazione a un campo di un valore non dichiarato mut.",
  E0597: "il valore viene distrutto mentre un riferimento a esso è ancora in uso.",
  E0599: "il metodo non esiste per questo tipo, oppure il tipo non soddisfa i requisiti del metodo.",
  E0614: "dereferenziazione di qualcosa che non è un riferimento.",
};

// Glossario: [termine italiano (inglese), definizione]. Usato da gl() e dalla pagina Glossario.
const GLOSSARY = {
  binding: ["legame (binding)", "L'associazione tra un nome e un valore, creata da <code>let</code>. Per default non si può riassegnare."],
  scope: ["ambito (scope)", "La zona di codice in cui un nome esiste: di solito il blocco <code>{ … }</code> in cui è dichiarato, dalla dichiarazione alla graffa che chiude."],
  tipo: ["tipo (type)", "Che genere di valore è, e quindi che operazioni permette: <code>i32</code>, <code>bool</code>, <code>String</code>… In Rust ogni valore ha un tipo noto durante la compilazione."],
  metodo: ["metodo (method)", "Una funzione legata a un tipo, chiamata con il punto: <code>testo.len()</code>. Il valore prima del punto è il primo argomento."],
  macro: ["macro", "Codice che genera codice durante la compilazione. Si riconosce dal <code>!</code>: <code>println!</code>, <code>vec!</code>, <code>format!</code>."],
  espressione: ["espressione (expression)", "Un pezzo di codice che produce un valore: <code>2 + 3</code>, una chiamata, un blocco, un <code>if</code> con <code>else</code>."],
  istruzione: ["istruzione (statement)", "Un pezzo di codice che esegue un'azione e non produce un valore utilizzabile, come <code>let x = 5;</code> o un'espressione seguita da <code>;</code>."],
  shadowing: ["shadowing", "Dichiarare con <code>let</code> una nuova variabile con lo stesso nome di una esistente, che resta nascosta fino alla fine dello scope della nuova."],
  panic: ["panic", "L'arresto del programma (o del thread) per un errore che il codice non gestisce, come un indice fuori dai limiti o un <code>unwrap</code> su <code>None</code>."],
  stack: ["stack (pila)", "Area di memoria gestita tipicamente a pila per le chiamate di funzione. Il compilatore può anche conservare i valori nei registri o eliminarli tramite ottimizzazioni."],
  heap: ["heap", "Memoria allocata dinamicamente durante l'esecuzione, raggiungibile indirettamente. Può contenere dati sia di dimensione fissa sia variabile."],
  ownership: ["proprietà (ownership)", "Le regole che determinano chi possiede un valore, quando la proprietà viene trasferita e quando le risorse vengono distrutte. Il proprietario può essere anche un campo o un elemento di una collezione."],
  move: ["spostamento (move)", "Il passaggio della proprietà di un valore a un'altra variabile o funzione. La variabile di partenza non può più usarlo, finché non le assegni un valore nuovo."],
  copy: ["Copy", "Un trait che autorizza la copia implicita del valore invece del move. Interi, bool, char e riferimenti condivisi lo implementano; la dimensione non è il criterio decisivo."],
  clone: ["Clone", "Un trait che permette di creare un duplicato esplicito di un valore con <code>.clone()</code>, anche se richiede di copiare dati sullo heap."],
  drop: ["drop", "La distruzione di un valore quando il suo proprietario esce dallo scope: Rust libera le risorse (per esempio la memoria sullo heap) in quel punto."],
  riferimento: ["riferimento (reference)", "Un valore che punta a un altro valore senza possederlo: <code>&amp;x</code> (condiviso, sola lettura) o <code>&amp;mut x</code> (esclusivo, permette di modificare)."],
  borrow: ["prestito (borrow)", "Creare un riferimento a un valore. Il compilatore determina per quanto tempo il prestito deve restare valido; spesso termina dopo l'ultimo uso del riferimento."],
  deref: ["dereferenziazione (dereference)", "Passare da un riferimento al valore a cui punta, con <code>*</code>: se <code>r</code> è <code>&amp;mut i32</code>, <code>*r += 1</code> modifica l'intero."],
  slice: ["slice (fetta)", "Una vista su una sequenza contigua di elementi che appartiene a qualcun altro: <code>&amp;[i32]</code> per una parte di array o Vec, <code>&amp;str</code> per una parte di testo UTF-8."],
  lifetime: ["lifetime (durata)", "La porzione di programma in cui un riferimento deve restare valido. Le annotazioni come <code>'a</code> descrivono relazioni tra riferimenti, non allungano la vita dei dati."],
  trait: ["trait", "Un contratto che un tipo può implementare; può definire metodi, tipi e costanti associati, oppure fungere da marcatore. Esempi: <code>Display</code>, <code>Clone</code>, <code>Iterator</code>…"],
  bound: ["vincolo (trait bound)", "La condizione che un tipo generico deve rispettare, come <code>T: PartialOrd</code>: permette di usare su <code>T</code> le operazioni di quel trait."],
  generics: ["generics", "Funzioni e tipi scritti una volta per molti tipi, con un parametro di tipo come <code>&lt;T&gt;</code>."],
  pattern: ["pattern", "La forma con cui confronti e scomponi un valore, in <code>match</code>, <code>if let</code>, <code>let</code> e nei parametri: <code>Some(x)</code>, <code>(a, b)</code>, <code>&amp;x</code>."],
  closure: ["closure", "Una funzione anonima scritta sul posto, <code>|x| x * 2</code>, che può usare le variabili intorno a sé."],
  iteratore: ["iteratore (iterator)", "Un valore che produce elementi uno alla volta con <code>next()</code>, che restituisce <code>Some(elemento)</code> e alla fine <code>None</code>."],
  crate: ["crate", "L'unità di compilazione di Rust: un programma o una libreria. I crate pubblicati si scaricano da crates.io con Cargo."],
  modulo: ["modulo (module)", "Un contenitore di nomi dentro un crate, dichiarato con <code>mod</code>. Con <code>::</code> si raggiunge un nome dentro un modulo: <code>std::collections::HashMap</code>."],
  attributo: ["attributo (attribute)", "Un'indicazione per il compilatore scritta come <code>#[…]</code> sopra un elemento: <code>#[derive(Debug)]</code>, <code>#[test]</code>."],
};

const LESSONS = [
{
id: "ciao", title: "Ciao, mondo", short: "main, println! e commenti",
goals: ["scrivere ed eseguire un programma Rust minimo", "stampare testo e valori con <code>println!</code> e i segnaposto <code>{}</code>", "riconoscere un errore di compilazione e leggerne il messaggio"],
needs: [],
recap: ["Un programma eseguibile comincia da <code>fn main()</code>.", "<code>println!</code> è una macro: il compilatore controlla che segnaposto e argomenti tornino.", "<code>{}</code> prende il prossimo argomento; <code>{nome}</code> stampa una variabile; <code>{{</code> stampa una graffa.", "Gli errori di compilazione impediscono di ottenere un nuovo eseguibile; gli errori logici e molti errori di esecuzione restano possibili."],
theory: `<h3>Il programma più piccolo</h3>
<p>Un programma Rust eseguibile comincia dalla funzione <code>main</code>: quando lanci il programma, dopo una breve preparazione fatta dalla libreria standard, viene chiamata <code>main</code>, e il programma finisce quando <code>main</code> finisce. È il punto d'ingresso del <em>tuo</em> codice. Una libreria, cioè codice pensato per essere usato da altri programmi, non ha <code>main</code>.</p>
<p><code>fn</code> dichiara una funzione, le parentesi tonde contengono i parametri (qui nessuno) e le graffe racchiudono il corpo. Dentro il corpo, ogni istruzione di questa lezione (un <code>let</code>, una chiamata a <code>println!</code>) termina con <code>;</code>. Non tutte le istruzioni richiedono il punto e virgola: per ora osserva che non serve dopo la graffa finale di <code>main</code>. Nella lezione <a href="#lezione-funzioni">Funzioni</a> vedrai che togliere il <code>;</code> all'ultima riga di un blocco ha un significato preciso.</p>
<p>Per convenzione si indenta con quattro spazi. Sul tuo computer il comando <code>cargo fmt</code> sistema la formattazione da solo: lo vedrai nella lezione <a href="#lezione-cargo">Cargo e test</a>.</p>
<h3>Compilare prima di eseguire</h3>
<p>Rust è un linguaggio <strong>compilato</strong>: il compilatore <code>rustc</code> legge tutto il programma, lo controlla e lo traduce in un eseguibile. Solo dopo il programma gira. Molti errori che in altri linguaggi scopri durante l'esecuzione, magari dopo ore, qui li scopri prima ancora di partire, con un messaggio che indica la riga e spesso la correzione.</p>
<p>Sul tuo computer crei un progetto con <code>cargo new mio_progetto</code> e lo compili ed esegui con <code>cargo run</code>. In questa app il pulsante Verifica fa la stessa cosa sul Rust Playground.</p>
<p class="py"><b>Se vieni da Python</b>Anche Python controlla qualcosa prima di eseguire: un errore di sintassi viene segnalato subito, prima che parta qualunque riga. Ma un nome scritto male o un tipo sbagliato in un ramo raro emergono solo quando quel ramo viene eseguito. Il compilatore Rust controlla nomi e tipi in tutto il programma, rami rari compresi.</p>
<h3>Una variabile, in anticipo</h3>
<p>Negli esempi di questa lezione compare già <code>let nome = "Ada";</code>. Per ora basta sapere che dà il nome <code>nome</code> al testo <code>"Ada"</code>, così puoi usarlo dopo: è una variabile, e la prossima lezione la spiega per bene.</p>
<h3>println! e i segnaposto</h3>
<p><code>println!</code> stampa una riga di testo. Il punto esclamativo indica che è una ${gl("macro")}: non una funzione, ma un pezzo di codice che il compilatore espande prima di compilare. Il vantaggio è che il compilatore controlla la stringa di formato: se i segnaposto e gli argomenti non tornano, il programma non compila.</p>
<p>Dentro la stringa, ogni <code>{}</code> viene sostituito dal prossimo argomento, nell'ordine. Puoi anche indicare la posizione, <code>{0}</code>, <code>{1}</code>, oppure scrivere tra le graffe il nome di una variabile, come nelle f-string di Python. Per stampare una graffa vera si raddoppia: <code>{{</code>. Prima di aprire l'output atteso, prova a prevederlo.</p>
${snip(R`let nome = "Ada";
let anni = 36;
println!("{} ha {} anni", nome, anni);  // in ordine
println!("{1} prima di {0}", "a", "b"); // per posizione
println!("{nome} ha {anni} anni");       // per nome
println!("{{nome}} stampa le graffe");
print!("print! non va a capo... ");
println!("fine");`, R`Ada ha 36 anni
b prima di a
Ada ha 36 anni
{nome} stampa le graffe
print! non va a capo... fine`)}
<p>Tra le graffe va solo il nome di una variabile, non un'espressione: <code>{anni + 1}</code> non compila, e si scrive <code>println!("{}", anni + 1)</code>. Anche un argomento in meno non compila: il messaggio dice quanti segnaposto ha trovato e quanti argomenti.</p>
${snipErr("compile", R`let anni = 36;
println!("{} ha {} anni", anni); // due segnaposto, un argomento`)}
<h3>Commenti</h3>
<p>Un commento comincia con <code>//</code> e arriva a fine riga; <code>/* … */</code> può occupare più righe. I commenti con tre barre, <code>///</code>, documentano la funzione che segue: <code>cargo doc</code> li trasforma in una pagina di documentazione. Negli esercizi, le righe <code>// TODO</code> indicano cosa devi scrivere.</p>`,
example: `fn main() {
    println!("Ciao, mondo!");
    let nome = "Ferris";
    println!("Ciao, {}!", nome);
    println!("{nome} ha {} zampe", 8);
}`,
drills: [
  { id: "formato", title: "Correggi la stringa di formato",
    task: `Questo programma non compila: la stringa ha due segnaposto ma riceve un solo argomento. Leggi l'errore con Verifica, poi aggiungi l'argomento che manca perché stampi <code>Ada ha 36 anni</code>.`,
    starter: `fn main() {
    let nome = "Ada";
    let anni = 36;
    println!("{} ha {} anni", nome);
}`,
    solution: `fn main() {
    let nome = "Ada";
    let anni = 36;
    println!("{} ha {} anni", nome, anni);
}`,
    checks: [[/println!\s*\(\s*"\{\} ha \{\} anni"\s*,\s*nome\s*,\s*anni\s*\)/, "Due segnaposto, due argomenti", "Gli argomenti vanno nello stesso ordine dei segnaposto: prima nome, poi anni."]],
    out: `Ada ha 36 anni` },
],
task: `Stampa due righe: <code>Mi chiamo Ada</code> usando la variabile <code>nome</code>, e <code>Imparo Rust da 1 giorno</code> passando il numero 1 come argomento di <code>{}</code>.`,
starter: `fn main() {
    let nome = "Ada";
    // TODO: stampa "Mi chiamo Ada" mettendo la variabile nome dentro {}

    // TODO: stampa "Imparo Rust da 1 giorno" passando 1 come argomento
}`,
solution: `fn main() {
    let nome = "Ada";
    println!("Mi chiamo {}", nome);
    println!("Imparo Rust da {} giorno", 1);
}`,
checks: [
 [/println!\s*\(\s*"Mi chiamo \{\}"\s*,\s*nome\s*\)|println!\s*\(\s*"Mi chiamo \{nome\}"\s*\)/, "Stampa \"Mi chiamo …\" con la variabile", "Usa println!(\"Mi chiamo {}\", nome) oppure println!(\"Mi chiamo {nome}\")."],
 [/println!\s*\(\s*"Imparo Rust da \{\} giorno"\s*,\s*1\s*\)/, "Stampa il numero di giorni con {}", "Scrivi println!(\"Imparo Rust da {} giorno\", 1)."]
],
out: `Mi chiamo Ada
Imparo Rust da 1 giorno`
},
{
id: "variabili", title: "Variabili e mutabilità", short: "let, mut, const, shadowing",
goals: ["creare variabili con <code>let</code> e capire perché sono immutabili per default", "usare <code>mut</code> quando un valore deve cambiare, sapendo che il tipo resta lo stesso", "usare lo shadowing per trasformare un valore, anche cambiandone il tipo", "prevedere cosa succede a <code>mut</code> e shadowing dentro un blocco", "distinguere <code>const</code> da <code>let</code>"],
needs: ["ciao"],
preview: ["array", "ciclo", "parse"],
recap: ["<code>let</code> crea un legame immutabile: riassegnarlo è l'errore E0384.", "<code>let mut</code> permette di cambiare il valore, non il tipo (E0308).", "Lo shadowing (<code>let</code> di nuovo con lo stesso nome) crea una variabile nuova: può cambiare tipo, e sparisce alla fine del blocco in cui è dichiarata.", "Dentro un blocco o un ciclo, per accumulare serve <code>mut</code>, non lo shadowing.", "<code>const</code>: tipo obbligatorio, valore noto durante la compilazione, mai <code>mut</code>."],
theory: `<h3>let: dare un nome a un valore</h3>
<p><code>let x = 5;</code> crea una variabile: lega il nome <code>x</code> al valore <code>5</code>. Questo legame, in inglese ${gl("binding")}, in Rust è <strong>immutabile</strong> per default: una volta assegnato, il valore non cambia. Se provi a riassegnarlo, il programma non compila.</p>
${snipErr("E0384", R`let x = 5;
x = 6; // error[E0384]: cannot assign twice to immutable variable`)}
<p>Può sembrare una scomodità, ma è una garanzia: quando leggi <code>let totale = …</code> sai che <code>totale</code> varrà quello fino alla fine del blocco, senza dover cercare se qualche riga più sotto lo cambia. La maggior parte delle variabili, in un programma, non ha bisogno di cambiare.</p>
<h3>Dichiarazione, inizializzazione e assegnazione</h3>
<p>Dichiarare significa introdurre un binding; inizializzare significa fornirgli il primo valore; assegnare significa scrivere un valore in una posizione già dichiarata. <code>let x = 5;</code> dichiara e inizializza insieme. Puoi anche separare le due operazioni: il compilatore verifica che il valore sia inizializzato prima di essere letto.</p>
${snip(R`let x: i32;
x = 5; // prima inizializzazione: non serve mut
println!("{x}");`, R`5`)}
<p>Una seconda assegnazione a <code>x</code> richiederebbe <code>mut</code>. Scrivere <code>y = 5;</code> senza avere prima dichiarato <code>y</code> è invece un errore di risoluzione del nome, non un errore di sintassi: la forma dell'assegnazione è valida, ma il nome non esiste.</p>
${snipErr("E0425", R`y = 5;`)}
<h3>Il tipo: di solito lo deduce Rust</h3>
<p>Ogni variabile ha un ${gl("tipo")}: <code>5</code> è un intero, <code>"Ada"</code> è un testo. Di solito non lo scrivi, perché il compilatore lo deduce dal valore. Quando serve, lo indichi dopo il nome con i due punti: <code>let punti: i32 = 10;</code> dice che <code>punti</code> è un <code>i32</code>, un intero con segno. I tipi sono l'argomento della prossima lezione; qui basta sapere leggere questa forma.</p>
<h3>mut: una variabile che cambia</h3>
<p>Quando un valore deve cambiare, come un contatore o un totale, lo dichiari con <code>let mut</code>. Da lì puoi riassegnarlo con <code>=</code> o con gli operatori composti <code>+=</code>, <code>-=</code>, <code>*=</code> (<code>punti += 5</code> vuol dire <code>punti = punti + 5</code>). La variabile resta la stessa, cambia solo il valore che contiene, e quindi il <strong>tipo non può cambiare</strong>:</p>
${snip(R`let mut punti = 10;
punti += 5;
punti = punti * 2;
println!("{punti}");`, R`30`)}
${snipErr("E0308", R`let mut punti = 10;
punti = "tanti"; // error[E0308]: mismatched types: punti è un intero`)}
<p>Se scrivi <code>mut</code> ma non modifichi mai la variabile, il compilatore ti avvisa con un warning: <code>mut</code> è un'informazione per chi legge, e deve essere vera.</p>
<h3>Shadowing: un nuovo let con lo stesso nome</h3>
<p>Puoi scrivere di nuovo <code>let</code> con un nome già usato. Non stai modificando la vecchia variabile: ne crei una <strong>nuova</strong>, che da quel punto nasconde la precedente (in inglese ${gl("shadowing")}, mettere in ombra). La nuova variabile può avere un tipo diverso, ed è di nuovo immutabile.</p>
<p>Nell'esempio qui sotto compare <code>testo.len()</code>: è un ${gl("metodo")}, una funzione legata a un valore che si chiama con il punto. <code>len()</code> restituisce la lunghezza in byte, non necessariamente il numero di lettere. Per il testo ASCII di questo esempio le due quantità coincidono.</p>
${walk(R`let testo = "ferris";
let testo = testo.len();
let testo = testo * 10;
println!("{testo}");`, R`60`, [
 [`let testo = "ferris";`, "Prima variabile: un testo."],
 [`let testo = testo.len();`, "A destra dell'<code>=</code> c'è ancora il binding <code>testo</code> precedente, il testo: la sua lunghezza è 6. A sinistra nasce una seconda variabile <code>testo</code>, un numero, che da qui in poi nasconde la prima."],
 [`let testo = testo * 10;`, "Terza variabile, ancora un numero: 6 per 10. Nessuna delle tre è stata modificata: ognuna è immutabile, e il nome passa alla più recente."],
])}
<p>È l'uso tipico dello shadowing: trasformare un valore passo per passo tenendo lo stesso nome, invece di inventare <code>testo_lunghezza</code>, <code>testo_per_dieci</code> e così via. Ogni passaggio è una variabile immutabile, quindi nessuno può cambiarla per sbaglio dopo.</p>
<p>Un caso frequente è il testo letto da un file o da un input che diventa un numero. Si fa con <code>parse()</code>, che vedrai bene in <a href="#lezione-errori">Gestione degli errori</a>; per ora leggila così:</p>
${snip(R`let eta = "42";
let eta: u32 = eta.parse().unwrap();
let eta = eta + 1;
println!("{eta}");`, R`43`)}
<ul><li><code>: u32</code> dice in che tipo convertire (un intero senza segno): <code>parse</code> sa produrre tipi diversi e ha bisogno di saperlo.</li>
<li><code>parse()</code> non restituisce direttamente il numero, perché il testo potrebbe non essere un numero (<code>"ciao"</code>): restituisce un risultato che può contenere il numero oppure un errore.</li>
<li><code>.unwrap()</code> apre quel risultato: se c'è il numero lo dà, se c'è un errore ferma il programma con un ${gl("panic")}. Va bene negli esempi; nei programmi veri si gestisce l'errore.</li></ul>
<h3>mut e shadowing a confronto</h3>
<table><tr><th></th><th><code>let mut x</code> e poi <code>x = …</code></th><th><code>let x</code> e poi <code>let x = …</code></th></tr>
<tr><td>Cosa succede</td><td>cambia il valore della stessa variabile</td><td>nasce una variabile nuova che nasconde la vecchia</td></tr>
<tr><td>Tipo</td><td>resta sempre lo stesso</td><td>può cambiare</td></tr>
<tr><td>Dopo</td><td>si può modificare ancora</td><td>è immutabile, salvo <code>let mut</code></td></tr>
<tr><td>Nei blocchi</td><td>la modifica resta dopo la <code>}</code></td><td>la nuova variabile sparisce alla <code>}</code></td></tr></table>
<h3>Blocchi e scope</h3>
<p>L'ultima riga della tabella è la differenza che sorprende di più. Una variabile esiste dalla sua dichiarazione fino alla graffa che chiude il blocco in cui è dichiarata: è il suo ${gl("scope")}. Se fai shadowing dentro un blocco, fuori dal blocco torni a vedere la variabile originale; con <code>mut</code>, invece, la modifica resta. Prevedi le tre righe prima di aprire l'output:</p>
${snip(R`let x = 5;
{
    let x = x * 2;            // shadowing: una x nuova, solo qui dentro
    println!("dentro: {x}");
}
println!("fuori: {x}");      // la x originale non è mai cambiata
let mut y = 5;
{
    y = y * 2;                // modifica la y di fuori
}
println!("y: {y}");`, R`dentro: 10
fuori: 5
y: 10`)}
<p>Per lo stesso motivo, uno shadowing dentro un ciclo è un errore classico: sembra un accumulo, ma ogni giro crea una variabile nuova che sparisce alla fine del giro. Nell'esempio, <code>[1, 2, 3]</code> è un array, una sequenza di valori, e <code>for n in numeri { … }</code> ripete il blocco una volta per ogni elemento: li vedrai in <a href="#lezione-tipi">Tipi di dati</a> e <a href="#lezione-flusso">Controllo di flusso</a>.</p>
${snip(R`let numeri = [1, 2, 3];
let totale = 0;
for n in numeri {
    let totale = totale + n; // sbagliato: nasconde totale solo dentro il giro
}
println!("totale: {totale}");  // ancora 0
let mut somma = 0;
for n in numeri {
    somma += n;               // giusto: modifica la stessa variabile
}
println!("somma: {somma}");`, R`totale: 0
somma: 6`)}
<p>Il compilatore qui ti aiuta: segnala con un warning che il <code>totale</code> interno non viene mai usato. Leggere i warning, non solo gli errori, è una buona abitudine.</p>
<h3>Costanti</h3>
<p><code>const MAX_PUNTI: u32 = 100;</code> definisce una costante. A differenza di <code>let</code>: il tipo va sempre scritto, il valore deve essere calcolabile durante la compilazione (non può venire, per esempio, da un input), non può mai essere <code>mut</code>, e può stare anche fuori da ogni funzione, per essere usata anche da più funzioni (le regole di visibilità saranno spiegate nella lezione <a href="#lezione-cargo">Cargo, moduli e test</a>). Per convenzione si scrive in MAIUSCOLO con i trattini bassi.</p>
<p class="py"><b>Se vieni da Python</b>In Python ogni assegnazione può cambiare valore e tipo di un nome, e le costanti sono solo una convenzione di stile. In Rust lo shadowing somiglia a riassegnare un nome in Python; <code>mut</code> serve quando vuoi davvero aggiornare lo stesso valore; <code>const</code> è controllato dal compilatore. Attenzione ai blocchi: in Python un <code>if</code> o un <code>for</code> non crea un nuovo scope, in Rust un blocco di codice introduce un nuovo ambito. Non tutte le graffe che incontrerai nel linguaggio delimitano un blocco di codice.</p>`,
example: `fn main() {
    let x = 5;
    // x = 6; // errore: x non è mutabile
    let mut contatore = 0;
    contatore += 1;
    let spazi = "   ";
    let spazi = spazi.len(); // shadowing: ora è un numero
    const MAX_PUNTI: u32 = 100;
    println!("{x} {contatore} {spazi} {MAX_PUNTI}");
}`,
drills: [
  { id: "mut", title: "Una variabile che cambia",
    task: `Il programma non compila: <code>livello</code> viene aumentato, ma non è mutabile. Leggi l'errore E0384 con Verifica, poi correggi la dichiarazione. Deve stampare <code>Livello 2</code>.`,
    starter: `fn main() {
    let livello = 1;
    livello += 1;
    println!("Livello {livello}");
}`,
    solution: `fn main() {
    let mut livello = 1;
    livello += 1;
    println!("Livello {livello}");
}`,
    checks: [[/let\s+mut\s+livello/, "livello è dichiarato mut", "Il problema è nella prima riga: una variabile che cambia si dichiara con let mut."]],
    out: `Livello 2` },
  { id: "shadowing", title: "Trasformare con lo shadowing",
    task: `Con lo shadowing, fai diventare <code>parola</code> la sua lunghezza: una nuova variabile con lo stesso nome, ottenuta da <code>parola.len()</code>. Non serve <code>mut</code>. Deve stampare <code>6 lettere</code>.`,
    starter: `fn main() {
    let parola = "ferris";
    // TODO: una nuova let parola, uguale alla lunghezza della parola di prima
    println!("{parola} lettere");
}`,
    solution: `fn main() {
    let parola = "ferris";
    let parola = parola.len();
    println!("{parola} lettere");
}`,
    checks: [[/let\s+parola\s*=\s*parola\s*\.\s*len\s*\(\s*\)/, "parola viene ridichiarata con la sua lunghezza", "Scrivi una seconda let con lo stesso nome; a destra dell'uguale usi ancora la parola di prima."],
             [/^(?![\s\S]*\bmut\b)/, "Nessun mut", "Lo shadowing non ha bisogno di mut: crei una variabile nuova invece di modificarne una."]],
    out: `6 lettere` },
  { id: "blocco", title: "Dentro un blocco",
    task: `Il credito parte da 10 e dentro il blocco si spendono 4, ma il programma stampa ancora <code>credito: 10</code>. Perché? Correggi la riga dentro il blocco in modo che modifichi la variabile di fuori: deve stampare <code>credito: 6</code>.`,
    starter: `fn main() {
    let mut credito = 10;
    {
        let credito = credito - 4;
    }
    println!("credito: {credito}");
}`,
    solution: `fn main() {
    let mut credito = 10;
    {
        credito -= 4;
    }
    println!("credito: {credito}");
}`,
    checks: [[/credito\s*(-=\s*4|=\s*credito\s*-\s*4)/, "Il blocco modifica credito", "Togli il let: con let crei una variabile nuova che sparisce alla graffa; senza, assegni a quella di fuori."],
             [/^(?![\s\S]*\blet\s+credito\s*=)/, "Nessuno shadowing di credito", "La riga let credito = … dentro il blocco nasconde la variabile esterna: è lei il problema."]],
    out: `credito: 6` },
],
local: { parse: `<code>testo.parse()</code> prova a convertire il testo in un numero e restituisce un risultato che contiene il numero oppure un errore; <code>.unwrap()</code> estrae il numero, o ferma il programma se il testo non è un numero. Il tipo in cui convertire lo dici con un'annotazione sulla nuova variabile, come nel frammento <code>eta</code> della teoria.` },
task: `Questo programma non compila. Rendi <code>punti</code> mutabile e usa lo shadowing per trasformare la stringa <code>testo</code> in un numero <code>i32</code>.`,
starter: `fn main() {
    let punti = 10;
    // TODO: fai in modo che punti possa cambiare
    punti += 5;
    println!("Punti: {punti}");

    let testo = "42";
    // TODO: usa lo shadowing per trasformare testo in un numero i32
    println!("Doppio: {}", testo * 2);
}`,
solution: `fn main() {
    let mut punti = 10;
    punti += 5;
    println!("Punti: {punti}");

    let testo = "42";
    let testo: i32 = testo.parse().unwrap();
    println!("Doppio: {}", testo * 2);
}`,
checks: [
 [/let\s+mut\s+punti/, "punti è mutabile", "Aggiungi mut: let mut punti = 10;"],
 [/let\s+testo\s*(:\s*i32\s*)?=\s*testo\s*\.\s*parse\s*(::\s*<\s*i32\s*>\s*)?\(\s*\)/, "testo viene ridichiarato con parse()", "Scrivi let testo: i32 = testo.parse().unwrap();"],
 [/let\s+testo\s*:\s*i32|parse\s*::\s*<\s*i32\s*>/, "Il tipo i32 è indicato", "parse() deve sapere in che tipo convertire: aggiungi : i32 dopo il nome."]
],
out: `Punti: 15
Doppio: 84`
},
{
id: "tipi", title: "Tipi di dati", short: "interi, float, bool, char, tuple, array",
goals: ["scegliere il tipo numerico adatto e sapere cosa succede ai limiti", "prevedere il risultato di divisioni e conversioni con <code>as</code>", "distinguere <code>char</code> da testo", "usare tuple e array, e sapere perché un indice sbagliato ferma il programma"],
needs: ["variabili"],
preview: ["parse", "debug"],
recap: ["Ogni valore ha un tipo fisso, quasi sempre dedotto: lo scrivi quando la deduzione non basta.", "Gli interi hanno dimensione e segno (<code>u8</code>, <code>i32</code>, <code>u64</code>, <code>usize</code>…); superare il limite in debug è un panic.", "<code>7 / 2</code> fa <code>3</code>: la divisione tra interi tronca verso lo zero.", "Niente conversioni automatiche: si scrive <code>as</code>, sapendo che può troncare.", "Tupla: valori di tipi diversi, letti con <code>.0</code>, <code>.1</code>. Array: lunghezza fissa, stesso tipo, indici da 0."],
theory: `<h3>Tipi statici, ma dedotti</h3>
<p>Ogni valore in Rust ha un ${gl("tipo")}, deciso durante la compilazione e mai cambiato dopo. Quasi sempre non devi scriverlo: il compilatore lo deduce da come usi il valore. Lo scrivi quando la deduzione non basta, come hai visto con <code>parse()</code> nella lezione precedente, che può produrre molti tipi diversi e deve sapere quale vuoi.</p>
${snip(R`let a = 5;            // i32, il default per gli interi
let b = 2.5;          // f64, il default per i decimali
let c: u8 = 200;      // tipo scritto: annotazione
let d = 1_000_000u32; // suffisso del tipo, e trattini bassi per leggere meglio
println!("{a} {b} {c} {d}");`, R`5 2.5 200 1000000`)}
<h3>Bit, byte e rappresentazione binaria</h3>
<p>Un bit può valere 0 o 1; un byte contiene 8 bit. Nel sistema binario ogni posizione, da destra verso sinistra, vale una potenza di due: 1, 2, 4, 8, 16, 32, 64, 128. Otto bit permettono 2<sup>8</sup> = 256 combinazioni: per un intero senza segno si va da 0 a 255. Un intero con segno usa la rappresentazione in complemento a due: per esempio <code>i8</code> va da −128 a 127.</p>
<p>Un tipo numerico descrive sia la dimensione sia il modo in cui interpretare i bit. Lo stesso schema binario <code>11111111</code> rappresenta 255 come <code>u8</code> e −1 come <code>i8</code>.</p>
<h3>Interi: dimensione e segno</h3>
<p>Gli interi hanno una dimensione fissa in bit e possono avere segno (<code>i</code>, come <em>integer</em>) o no (<code>u</code>, come <em>unsigned</em>). Più bit vuol dire valori più grandi, e più memoria.</p>
<table><tr><th>Tipo</th><th>Valori</th><th>Quando usarlo</th></tr>
<tr><td><code>u8</code></td><td>da 0 a 255</td><td>byte, piccoli valori</td></tr>
<tr><td><code>i32</code></td><td>circa ±2,1 miliardi</td><td>il default per i numeri interi</td></tr>
<tr><td><code>i64</code></td><td>circa ±9,2 miliardi di miliardi</td><td>valori grandi con segno, importi in centesimi</td></tr>
<tr><td><code>u64</code></td><td>da 0 a circa 18,4 miliardi di miliardi</td><td>contatori grandi che non vanno sotto zero</td></tr>
<tr><td><code>usize</code></td><td>da 0 in su, con tanti bit quanti ne ha un indirizzo di memoria sulla macchina per cui compili (di solito 64 o 32, a seconda del target)</td><td>indici e lunghezze: <code>len()</code> restituisce un <code>usize</code></td></tr></table>
<p>Cosa succede se un calcolo supera il massimo, cioè va in <em>overflow</em>? Nella modalità debug, quella del Playground e di <code>cargo run</code>, il programma si ferma con un ${gl("panic")} invece di produrre in silenzio un numero sbagliato. Nella modalità release (<code>cargo build --release</code>), con le impostazioni predefinite, il controllo è spento e il valore riparte da capo. Quindi non contare su nessuno dei due comportamenti: se un superamento è possibile, scegli tu cosa fare con i metodi espliciti (vedi l'approfondimento).</p>
<p>Nel frammento il valore arriva da <code>parse()</code> perché il compilatore, se vede <code>255 + 1</code> scritto direttamente su un <code>u8</code>, rifiuta il programma già in compilazione.</p>
${snipErr("panic", R`let x: u8 = "255".parse().unwrap();
let y = x + 1; // panic: attempt to add with overflow
println!("{y}");`)}
${deep("decidere cosa succede ai limiti", `<p>Ogni tipo intero ha metodi che rendono esplicito il comportamento: <code>checked_add</code> restituisce un valore che può mancare (un <code>Option</code>, che vedrai in <a href="#lezione-enum">Enum, match e Option</a>): <code>Some(risultato)</code> se ci sta, <code>None</code> se no. <code>saturating_add</code> si ferma al massimo, <code>wrapping_add</code> riparte da capo. Esistono le stesse varianti per sottrazione e moltiplicazione. Il segnaposto <code>{:?}</code> stampa un valore nella forma pensata per chi programma: serve qui perché un <code>Option</code> non ha una forma «per l'utente».</p>
${snip(R`let x: u8 = 250;
println!("{:?}", x.checked_add(10));  // None: non ci sta
println!("{:?}", x.checked_add(5));   // Some(255)
println!("{}", x.saturating_add(10)); // 255: si ferma al massimo
println!("{}", x.wrapping_add(10));   // 4: riparte da 0`, R`None
Some(255)
255
4`)}`)}
<h3>Decimali e divisioni</h3>
<p>I decimali sono <code>f64</code> (il default) e <code>f32</code>. Sono approssimati in binario, come in quasi tutti i linguaggi: <code>0.1 + 0.2</code> non vale esattamente <code>0.3</code>. Per importi monetari esatti, gli interi in unità minime (per esempio centesimi di euro) o tipi decimali sono generalmente preferibili. Il progetto dello scontrino usa <code>f64</code> per semplicità didattica, non come modello contabile.</p>
<p>La divisione tra interi tronca verso lo zero, e <code>%</code> dà il resto. Tra decimali la divisione è quella che ti aspetti. Prevedi le cinque righe:</p>
${snip(R`println!("{}", 7 / 2);      // divisione intera
println!("{}", 7 % 2);      // resto
println!("{}", -7 / 2);     // tronca verso lo zero
println!("{}", 7.0 / 2.0);
println!("{}", 0.1 + 0.2);`, R`3
1
-3
3.5
0.30000000000000004`)}
<h3>Conversioni numeriche esplicite</h3>
<p>Rust non mescola mai tipi numerici diversi da solo: <code>1 + 2.0</code> non compila, e nemmeno un <code>i32</code> più un <code>i64</code>. La conversione la scrivi tu con <code>as</code>. Attenzione a cosa fa <code>as</code> quando il valore non ci sta: da decimale a intero tronca la parte decimale e si ferma ai limiti, quando restringe un intero a un tipo con meno bit, conserva quelli meno significativi. Se invece allarga il tipo, non applica questo troncamento.</p>
${snipErr("E0277", R`let x = 1 + 2.0; // error[E0277]: cannot add a float to an integer`)}
${snip(R`let n = 7;
let media = n as f64 / 2.0;     // 3.5
let troncato = 3.99_f64 as i32; // 3: tronca
let grande = 300_i32;
println!("{media} {troncato} {}", grande as u8); // 300 - 256`, R`3.5 3 44`)}
<h3>Perché 300 diventa 44?</h3>
<p><code>300_i32</code> è rappresentato su 32 bit. Convertendolo in <code>u8</code>, Rust conserva solo gli ultimi 8 bit:</p>
<pre>00000000 00000000 00000001 00101100  (300)
                           00101100  (44)</pre>
<p>I bit rimasti valgono 32 + 8 + 4 = 44. In generale una conversione verso <code>u8</code> di un intero produce il resto non negativo modulo 256: 256 diventa 0, 257 diventa 1, −1 diventa 255. Questo comportamento è definito anche in debug: non è lo stesso caso dell'overflow aritmetico. Il cast produce un nuovo valore e non modifica il binding originale.</p>
${snip(R`let grande = 300_i32;
println!("{:032b}", grande);
println!("{:08b}", grande as u8);
println!("{}", grande);
println!("{}", -1_i32 as u8);`, R`00000000000000000000000100101100
00101100
300
255`)}
<p>Con <code>:032b</code> chiediamo la rappresentazione binaria su almeno 32 cifre, riempita con zeri; <code>:08b</code> fa lo stesso su 8 cifre. Se invece vuoi rilevare una conversione che perde informazioni, trovi un'alternativa nell'approfondimento seguente.</p>
${deep("conversioni che possono fallire", `<p>Quando una conversione può non riuscire e vuoi saperlo, invece di <code>as</code> si usa <code>try_from</code>, che restituisce un risultato da controllare (un <code>Result</code>, che vedrai in <a href="#lezione-errori">Gestione degli errori</a>). <code>is_ok()</code> dice se è riuscita.</p>
${snip(R`let grande = 300_i32;
println!("{}", u8::try_from(grande).is_ok()); // false: non ci sta
println!("{}", u8::try_from(200).is_ok());    // true`, R`false
true`)}`)}
<h3>bool e char</h3>
<p><code>bool</code> vale <code>true</code> o <code>false</code>. <code>char</code> è un valore scalare Unicode tra apici singoli: <code>'a'</code>, <code>'è'</code>, perfino <code>'🦀'</code>. Occupa sempre 4 byte. Un <code>char</code> non è sempre un carattere come lo percepisce chi legge: certe emoji e certe lettere con accento si scrivono con più valori Unicode, quindi con più <code>char</code>. Non confonderlo con il testo tra virgolette doppie, <code>"a"</code>, che è una stringa.</p>
<h3>Tuple e array</h3>
<p>Una <strong>tupla</strong> raggruppa un numero fisso di valori, anche di tipi diversi: <code>(i32, f64, char)</code>. Si legge per posizione, <code>t.0</code>, oppure si scompone con <code>let (a, b, c) = t;</code>. La tupla vuota <code>()</code> si chiama <em>unit</em> ed è un tipo con un unico valore, <code>()</code>: rappresenta l'assenza di un risultato significativo.</p>
<p>Un <strong>array</strong> contiene un numero fisso di valori dello stesso tipo, e la lunghezza fa parte del tipo: <code>[i32; 4]</code> è diverso da <code>[i32; 5]</code>. <code>[0; 5]</code> crea cinque zeri. Gli indici partono da 0, quindi l'ultimo elemento di un array di 4 è <code>voti[3]</code>. Un indice fuori dai limiti ferma il programma con un panic invece di leggere memoria a caso.</p>
${snip(R`let voti = [7, 8, 6, 9];
let (nome, classe) = ("Luca", 2);
println!("{} voti, il primo è {}", voti.len(), voti[0]);
println!("{nome} è in classe {classe}");`, R`4 voti, il primo è 7
Luca è in classe 2`)}
${snipErr("panic", R`let voti = [7, 8, 6, 9];
let i: usize = "4".parse().unwrap();
println!("{}", voti[i]); // panic: index out of bounds: the len is 4 but the index is 4`)}
<p class="py"><b>Se vieni da Python</b>In Python un <code>int</code> ha precisione arbitraria, limitata dalle risorse disponibili e <code>7 / 2</code> fa <code>3.5</code>. In Rust ogni intero ha una dimensione, <code>7 / 2</code> fa <code>3</code>, un indice negativo come <code>voti[-1]</code> non esiste, e una lista che cresce non è un array ma un <code>Vec</code>, che vedrai più avanti.</p>`,
example: `fn main() {
    let eta: u8 = 30;
    let prezzo: f64 = 9.99;
    let attivo: bool = true;
    let iniziale: char = 'R';
    let punto: (i32, i32) = (3, -2);
    let (x, _y) = punto;
    let giorni = ["lun", "mar", "mer"];
    println!("{eta} {prezzo} {attivo} {iniziale}");
    println!("x={x}, y={} primo={}", punto.1, giorni[0]);
    let media = (7 + 8) as f64 / 2.0;
    println!("media = {media}");
}`,
drills: [
  { id: "divisione", title: "Una media con i decimali",
    task: `Sette pizze per due persone: il programma stampa <code>3</code>, perché divide due interi. Converti con <code>as f64</code> in modo che stampi <code>3.5</code>. Ricorda che anche il divisore deve essere un <code>f64</code>.`,
    starter: `fn main() {
    let pizze = 7;
    let persone = 2;
    let a_testa = pizze / persone;
    println!("{a_testa}");
}`,
    solution: `fn main() {
    let pizze = 7;
    let persone = 2;
    let a_testa = pizze as f64 / persone as f64;
    println!("{a_testa}");
}`,
    checks: [[/as\s+f64/, "Conversione con as f64", "Converti entrambi i numeri: pizze as f64 / persone as f64."]],
    out: `3.5` },
  { id: "indice", title: "L'ultimo elemento",
    task: `Il programma vuole stampare l'ultimo giorno dell'array, ma va in panic. Leggi il messaggio con Verifica (che lunghezza ha l'array, che indice hai chiesto?) e correggi l'indice. Deve stampare <code>mer</code>.`,
    starter: `fn main() {
    let giorni = ["lun", "mar", "mer"];
    let ultimo = giorni.len();
    println!("{}", giorni[ultimo]);
}`,
    solution: `fn main() {
    let giorni = ["lun", "mar", "mer"];
    let ultimo = giorni.len() - 1;
    println!("{}", giorni[ultimo]);
}`,
    checks: [[/len\s*\(\s*\)\s*-\s*1|giorni\s*\[\s*2\s*\]/, "Usa l'indice dell'ultimo elemento", "Gli indici vanno da 0 a len() - 1."]],
    out: `mer` },
],
local: { ref: `<code>&amp;str</code> è il tipo dei testi scritti tra virgolette, come <code>"Luca"</code>: per ora leggilo come «testo». Cosa significa la <code>&amp;</code> lo spiega la lezione <a href="#lezione-ownership">Ownership e prestiti</a>.` },
task: `Somma i quattro voti usando gli indici, calcola la media come <code>f64</code> e stampa <code>Luca (classe 2): media 7.5</code> leggendo nome e classe dalla tupla.`,
starter: `fn main() {
    let voti: [i32; 4] = [7, 8, 6, 9];
    // TODO: somma i quattro voti usando gli indici
    let somma = 0;
    // TODO: calcola la media come f64
    let media = 0.0;
    let studente: (&str, u32) = ("Luca", 2);
    // TODO: stampa "Luca (classe 2): media 7.5" leggendo nome e classe dalla tupla
}`,
solution: `fn main() {
    let voti: [i32; 4] = [7, 8, 6, 9];
    let somma = voti[0] + voti[1] + voti[2] + voti[3];
    let media = somma as f64 / 4.0;
    let studente: (&str, u32) = ("Luca", 2);
    println!("{} (classe {}): media {}", studente.0, studente.1, media);
}`,
checks: [
 [/voti\s*\[\s*0\s*\][\s\S]*voti\s*\[\s*3\s*\]/, "Somma con gli indici da 0 a 3", "Gli indici partono da 0: voti[0] + voti[1] + voti[2] + voti[3]."],
 [/as\s+f64/, "Conversione con as f64", "Scrivi somma as f64 / 4.0: Rust non mescola interi e decimali."],
 [/studente\s*\.\s*0[\s\S]*studente\s*\.\s*1/, "Legge i campi della tupla", "Usa studente.0 per il nome e studente.1 per la classe."],
 [/println!/, "Stampa il risultato", "Manca il println! finale."]
],
out: `Luca (classe 2): media 7.5`
},
{
id: "funzioni", title: "Funzioni", short: "parametri, ritorno, espressioni",
goals: ["scrivere funzioni con parametri e valore restituito", "distinguere espressioni e istruzioni, e capire il ruolo del punto e virgola", "uscire in anticipo con <code>return</code> e restituire più valori con una tupla"],
needs: ["variabili", "tipi"],
preview: ["ref", "if"],
recap: ["<code>fn nome(p: Tipo) -&gt; Tipo</code>: i tipi della firma si scrivono sempre.", "Un blocco vale quanto la sua ultima espressione senza <code>;</code>: così una funzione restituisce un valore.", "Un <code>;</code> di troppo alla fine trasforma il valore in <code>()</code>: errore E0308.", "<code>return</code> serve soprattutto per uscire in anticipo.", "Per più risultati si restituisce una tupla."],
theory: `<h3>La firma è un contratto</h3>
<p>Una funzione si dichiara con <code>fn nome(parametro: Tipo) -&gt; TipoRestituito</code>. I tipi dei parametri e del risultato vanno sempre scritti: dentro il corpo Rust deduce i tipi, ma la firma è il contratto tra chi scrive la funzione e chi la usa, e non viene mai dedotta. Se manca <code>-&gt;</code>, la funzione restituisce <code>()</code>, cioè niente.</p>
<p>I nomi si scrivono in <code>snake_case</code> (il compilatore avvisa se non lo fai), e l'ordine nel file non conta: puoi chiamare una funzione definita più sotto. Negli esempi di questa pagina compare il tipo <code>&amp;str</code>: è il tipo dei testi tra virgolette, e per ora basta leggerlo come «testo»; la <code>&amp;</code> la spiega la lezione sull'ownership.</p>
<h3>Espressioni e istruzioni</h3>
<p>In Rust quasi tutto è un'${gl("espressione")}, cioè produce un valore: <code>2 + 3</code>, una chiamata di funzione, perfino un blocco tra graffe, che vale quanto la sua ultima espressione. Un'${gl("istruzione")} invece fa qualcosa e non produce un valore utilizzabile: <code>let</code>, oppure un'espressione seguita da <code>;</code>, che ne scarta il risultato.</p>
${walk(R`let area = {
    let base = 3;
    let altezza = 4;
    base * altezza
};
println!("{area}");`, R`12`, [
 ["let area = {", "Il valore di <code>area</code> sarà quello del blocco che si apre qui."],
 ["let base = 3;", "Istruzioni: creano variabili che esistono solo dentro il blocco."],
 ["base * altezza", "Ultima riga senza <code>;</code>: è un'espressione, e il suo valore, 12, diventa il valore del blocco."],
 ["};", "Il <code>;</code> qui chiude l'istruzione <code>let area = …</code>, non il blocco."],
])}
<h3>Il valore restituito, e il punto e virgola</h3>
<p>Il corpo di una funzione è un blocco: se l'esecuzione raggiunge la sua espressione finale senza punto e virgola, il suo valore è restituito. Con il <code>;</code> il risultato dell'espressione viene scartato e, in questo esempio, il blocco produce il valore unit <code>()</code>, e il compilatore protesta perché avevi promesso un risultato. È l'errore più comune all'inizio, e il messaggio suggerisce proprio di togliere il punto e virgola.</p>
${snipErr("E0308", R`fn doppio(n: i32) -> i32 {
    n * 2; // il ; scarta il valore: la funzione restituirebbe ()
}

fn main() {
    println!("{}", doppio(4));
}`)}
<p><code>return valore;</code> esiste e si usa soprattutto per uscire in anticipo, quando un caso particolare ha già la sua risposta. Qui serve un <code>if</code>, che vedrai nella prossima lezione: esegue il blocco solo se la condizione è vera.</p>
${snip(R`fn sconto(totale: u32) -> u32 {
    if totale < 50 {
        return 0; // uscita anticipata
    }
    totale / 10
}

fn main() {
    println!("{} {}", sconto(30), sconto(120));
}`, R`0 12`)}
<h3>Più risultati con una tupla</h3>
<p>Una funzione restituisce un solo valore, ma quel valore può essere una tupla, che chi chiama scompone subito:</p>
${snip(R`fn dividi(a: i32, b: i32) -> (i32, i32) {
    (a / b, a % b)
}

fn main() {
    let (quoziente, resto) = dividi(17, 5);
    println!("{quoziente} resto {resto}");
}`, R`3 resto 2`)}
<h3>Cosa riceve una funzione</h3>
<p>Un parametro riceve un valore. Per i numeri è una copia: modificarla dentro la funzione non tocca la variabile di chi chiama. Con i dati più grandi, come le stringhe, il passaggio ha regole precise (spostamento o prestito), che sono il cuore di Rust: le vedrai nella lezione sull'ownership.</p>
<p class="py"><b>Se vieni da Python</b>Niente valori di default per i parametri, niente argomenti per nome e niente sovraccarico: ogni funzione ha una sola firma, chiamata sempre con tutti gli argomenti in ordine. Al loro posto si usano <code>Option</code>, struct di configurazione o funzioni con nomi diversi.</p>`,
example: `fn somma(a: i32, b: i32) -> i32 {
    a + b // niente punto e virgola: è il valore restituito
}

fn saluta(nome: &str) {
    println!("Ciao {nome}!");
}

fn main() {
    let r = somma(2, 3);
    saluta("Ferris");
    println!("2 + 3 = {r}");
}`,
drills: [
  { id: "puntoevirgola", title: "Il punto e virgola di troppo",
    task: `<code>triplo</code> promette un <code>i32</code> ma non compila. Premi Verifica e leggi il suggerimento del compilatore, poi correggi il corpo. Deve stampare <code>15</code>.`,
    starter: `fn triplo(n: i32) -> i32 {
    n * 3;
}

fn main() {
    println!("{}", triplo(5));
}`,
    solution: `fn triplo(n: i32) -> i32 {
    n * 3
}

fn main() {
    println!("{}", triplo(5));
}`,
    checks: [[/n\s*\*\s*3\s*\}|return\s+n\s*\*\s*3/, "triplo restituisce n * 3", "Togli il ; dopo n * 3: senza, è il valore del blocco."]],
    out: `15` },
],
task: `Scrivi <code>area_rettangolo</code>, che riceve base e altezza <code>f64</code> e restituisce l'area, ed <code>e_pari</code>, che riceve un <code>i32</code> e restituisce un <code>bool</code>. Per <code>e_pari</code> ti servono due operatori: <code>%</code> dà il resto della divisione, e <code>==</code> confronta due valori producendo <code>true</code> o <code>false</code>.`,
starter: `// TODO: scrivi area_rettangolo(base: f64, altezza: f64) -> f64

// TODO: scrivi e_pari(n: i32) -> bool

fn main() {
    println!("Area: {}", area_rettangolo(3.0, 4.5));
    println!("10 è pari? {}", e_pari(10));
    println!("7 è pari? {}", e_pari(7));
}`,
solution: `fn area_rettangolo(base: f64, altezza: f64) -> f64 {
    base * altezza
}

fn e_pari(n: i32) -> bool {
    n % 2 == 0
}

fn main() {
    println!("Area: {}", area_rettangolo(3.0, 4.5));
    println!("10 è pari? {}", e_pari(10));
    println!("7 è pari? {}", e_pari(7));
}`,
checks: [
 [/fn\s+area_rettangolo\s*\(\s*\w+\s*:\s*f64\s*,\s*\w+\s*:\s*f64\s*\)\s*->\s*f64/, "Firma di area_rettangolo", "Scrivi fn area_rettangolo(base: f64, altezza: f64) -> f64 { … }"],
 [/fn\s+e_pari\s*\(\s*\w+\s*:\s*i32\s*\)\s*->\s*bool/, "Firma di e_pari", "Scrivi fn e_pari(n: i32) -> bool { … }"],
 [/%\s*2\s*==\s*0|%\s*2\s*!=\s*0|%\s*2\s*==\s*1/, "Usa il resto della divisione", "Un numero è pari se n % 2 == 0."]
],
out: `Area: 13.5
10 è pari? true
7 è pari? false`
},
{
id: "flusso", title: "Controllo di flusso", short: "if, loop, while, for",
goals: ["scrivere condizioni con <code>if</code>, <code>else if</code> ed <code>else</code>, sapendo che vogliono un <code>bool</code>", "usare <code>if</code> come espressione per scegliere un valore", "scegliere tra <code>loop</code>, <code>while</code> e <code>for</code>", "scorrere intervalli e uscire da cicli annidati"],
needs: ["variabili", "funzioni"],
preview: ["adattatori"],
recap: ["La condizione di un <code>if</code> è sempre un <code>bool</code>: niente «vero» implicito per numeri o liste.", "<code>if</code> è un'espressione: i rami devono avere lo stesso tipo, e per usarne il valore serve l'<code>else</code>.", "<code>loop</code> finché c'è <code>break</code> (che può restituire un valore); <code>while</code> finché la condizione è vera; <code>for</code> per scorrere.", "<code>0..5</code> esclude il 5, <code>0..=5</code> lo include; <code>5..1</code> è vuoto.", "Le etichette <code>'nome:</code> permettono di uscire da un ciclo esterno."],
theory: `<h3>if vuole un bool</h3>
<p><code>if</code> non richiede parentesi attorno alla condizione, ma vuole sempre le graffe attorno al corpo, anche per una sola riga. La condizione deve essere un <code>bool</code>: Rust non considera «vero» un numero diverso da zero o una lista non vuota.</p>
${snipErr("E0308", R`let n = 3;
if n {               // error[E0308]: expected bool, found integer
    println!("non zero");
}`)}
<p>Si scrive la condizione per esteso: <code>if n != 0</code>, <code>if !lista.is_empty()</code>. Gli operatori sono quelli consueti: <code>==</code>, <code>!=</code>, <code>&lt;</code>, <code>&lt;=</code>, e per combinare <code>&amp;&amp;</code> (e), <code>||</code> (o), <code>!</code> (non). <code>&amp;&amp;</code> e <code>||</code> valutano la seconda parte solo se serve.</p>
<h3>if è un'espressione</h3>
<p>Come un blocco, un <code>if</code> produce un valore: quello del ramo eseguito. Puoi assegnarlo direttamente, al posto dell'operatore ternario di altri linguaggi. Due regole ne discendono: i rami devono produrre lo <strong>stesso tipo</strong>, e senza <code>else</code>, il ramo falso produce <code>()</code>; quindi per ottenere un numero o un altro valore non-unit serve un ramo alternativo compatibile.</p>
${snip(R`let temperatura = 28;
let consiglio = if temperatura > 25 {
    "maglietta"
} else if temperatura > 15 {
    "felpa"
} else {
    "cappotto"
};
println!("{consiglio}");`, R`maglietta`)}
${snipErr("E0308", R`let n = 4;
let x = if n > 0 { 1 } else { "zero" }; // rami di tipi diversi`)}
<h3>Tre cicli</h3>
<p><code>loop</code> ripete per sempre, finché un <code>break</code> non lo interrompe; <code>break</code> può anche restituire un valore, che diventa il valore del <code>loop</code>. <code>while condizione</code> ripete finché la condizione è vera. <code>continue</code>, in ogni ciclo, salta al giro successivo.</p>
${snip(R`let mut tentativi = 0;
let risultato = loop {
    tentativi += 1;
    if tentativi % 2 == 1 {
        continue; // salta i dispari
    }
    if tentativi >= 6 {
        break tentativi * 10; // esce e restituisce un valore
    }
};
println!("{risultato}");

let mut n = 3;
while n > 0 {
    print!("{n}... ");
    n -= 1;
}
println!("via!");`, R`60
3... 2... 1... via!`)}
<h3>for e gli intervalli</h3>
<p><code>for</code> è il ciclo più usato: scorre gli elementi di qualcosa, uno alla volta. Con gli intervalli: <code>0..5</code> va da 0 a 4 (la fine è esclusa, come <code>range(5)</code> in Python), <code>1..=5</code> include il 5. <code>.rev()</code> li percorre al contrario e <code>.step_by(2)</code> salta. Un intervallo con l'inizio dopo la fine, come <code>5..1</code>, è vuoto: per contare all'indietro si usa <code>(1..5).rev()</code>.</p>
${snip(R`for i in 0..3 { print!("{i} "); }
println!();
for i in (1..=3).rev() { print!("{i} "); }
println!();
for i in (0..10).step_by(4) { print!("{i} "); }
println!();
for i in 5..1 { print!("{i} "); } // vuoto: non stampa niente
for frutto in ["mela", "pera"] { print!("{frutto} "); }
println!();`, R`0 1 2
3 2 1
0 4 8
mela pera`)}
<p>Per scorrere una lista, <code>for x in lista</code> è più sicuro di un <code>while</code> con un indice: non può uscire dai limiti, e non devi ricordarti di incrementare niente.</p>
<h3>Cicli annidati ed etichette</h3>
<p><code>break</code> e <code>continue</code> agiscono sul ciclo più interno. Per uscire da un ciclo esterno gli dai un'etichetta, un nome che comincia con l'apostrofo:</p>
${snip(R`'ricerca: for riga in 1..=3 {
    for colonna in 1..=3 {
        if riga * colonna == 6 {
            println!("trovato: {riga} x {colonna}");
            break 'ricerca; // esce da entrambi i cicli
        }
    }
}`, R`trovato: 2 x 3`)}
<p class="py"><b>Se vieni da Python</b><code>if lista:</code> e <code>while n:</code> non esistono: la condizione è sempre un <code>bool</code> scritto per esteso. Al posto di <code>x if c else y</code> si usa <code>if c { x } else { y }</code>. Per scegliere tra molti valori c'è <code>match</code>, che vedrai con gli enum.</p>`,
example: `fn main() {
    let n = 7;
    let tipo = if n % 2 == 0 { "pari" } else { "dispari" };
    println!("{n} è {tipo}");

    for i in 1..=3 {
        println!("giro {i}");
    }

    let mut c = 0;
    let risultato = loop {
        c += 1;
        if c == 5 {
            break c * 10;
        }
    };
    println!("risultato = {risultato}");
}`,
drills: [
  { id: "ifvalore", title: "if come espressione",
    task: `Fai valere <code>esito</code> <code>"promosso"</code> se il voto è almeno 6, altrimenti <code>"rimandato"</code>, con un solo <code>let esito = if … { … } else { … };</code>. Deve stampare <code>promosso</code>.`,
    starter: `fn main() {
    let voto = 7;
    // TODO: assegna a esito il valore di un if
    let esito = "";
    println!("{esito}");
}`,
    solution: `fn main() {
    let voto = 7;
    let esito = if voto >= 6 { "promosso" } else { "rimandato" };
    println!("{esito}");
}`,
    checks: [[/let\s+esito\s*=\s*if\b/, "esito vale quanto un if", "Scrivi let esito = if voto >= 6 { … } else { … };"],
             [/\belse\b/, "C'è il ramo else", "Se usi il valore di un if serve l'else: altrimenti nel caso falso non ci sarebbe niente da assegnare."]],
    out: `promosso` },
  { id: "somma", title: "Un ciclo for che accumula",
    task: `Somma i numeri da 1 a 10, estremi compresi, con un ciclo <code>for</code> su un intervallo e una variabile mutabile. Deve stampare <code>55</code>.`,
    starter: `fn main() {
    let mut somma = 0;
    // TODO: un for da 1 a 10 compreso che aggiunge ogni numero a somma
    println!("{somma}");
}`,
    solution: `fn main() {
    let mut somma = 0;
    for n in 1..=10 {
        somma += n;
    }
    println!("{somma}");
}`,
    checks: [[/for\s+\w+\s+in\s+\(?\s*1\s*\.\.(=\s*10|\s*11)/, "for da 1 a 10 compreso", "1..10 si ferma a 9: per includere il 10 scrivi 1..=10."],
             [/somma\s*(\+=|=\s*somma\s*\+)/, "Il ciclo aggiorna somma", "Dentro il ciclo: somma += n;"]],
    out: `55` },
],
task: `Il classico FizzBuzz: per ogni numero da 1 a 15 stampa <code>FizzBuzz</code> se è multiplo di 15, <code>Fizz</code> se di 3, <code>Buzz</code> se di 5, altrimenti il numero.`,
starter: `fn main() {
    // TODO: per ogni numero da 1 a 15 (incluso):
    //  - multiplo di 15 -> "FizzBuzz"
    //  - multiplo di 3  -> "Fizz"
    //  - multiplo di 5  -> "Buzz"
    //  - altrimenti stampa il numero
}`,
solution: `fn main() {
    for n in 1..=15 {
        if n % 15 == 0 {
            println!("FizzBuzz");
        } else if n % 3 == 0 {
            println!("Fizz");
        } else if n % 5 == 0 {
            println!("Buzz");
        } else {
            println!("{n}");
        }
    }
}`,
checks: [
 [/for\s+\w+\s+in\s+\(?\s*1\s*\.\.(=\s*15|\s*16)/, "Ciclo for da 1 a 15", "Usa for n in 1..=15 (il = include l'ultimo numero)."],
 [/(?=[\s\S]*"FizzBuzz")(?=[\s\S]*"Fizz")(?=[\s\S]*"Buzz")/, "Stampa le tre parole", "Servono le stringhe \"FizzBuzz\", \"Fizz\" e \"Buzz\". Attenzione all'ordine: controlla il multiplo di 15 prima di 3 e 5."]
],
out: `1
2
Fizz
4
Buzz
Fizz
7
8
Fizz
Buzz
11
Fizz
13
14
FizzBuzz`
},
{
id: "memoria", title: "Stack, heap e copie", short: "dove vivono i dati, Copy e Clone",
sim: ["copy", "move", "clone"],
goals: ["descrivere un valore come byte in memoria, con una durata legata allo scope", "distinguere stack e heap come modello, e cosa contiene una <code>String</code>", "spiegare chi libera la memoria e quando (proprietario e drop)", "prevedere quando un assegnamento copia (<code>Copy</code>) e quando serve <code>.clone()</code>"],
needs: ["variabili", "tipi", "funzioni"],
recap: ["Un valore occupa byte in memoria; una variabile esiste fino alla fine del suo blocco.", "Stack: valori di dimensione nota, liberati quando la funzione finisce. Heap: dati di dimensione variabile, raggiunti con un puntatore.", "Una <code>String</code> sullo stack è puntatore, lunghezza e capacità; il testo sta nello heap.", "Ogni valore ha un proprietario; quando esce dallo scope il valore viene distrutto (drop) e la sua memoria nello heap liberata.", "I tipi <code>Copy</code> (numeri, <code>bool</code>, <code>char</code>) si copiano assegnandoli; per gli altri, <code>.clone()</code> è una copia esplicita che può costare."],
theory: `<h3>Perché parlare di memoria</h3>
<p>In Python o in Java la memoria la gestisce un garbage collector: crei oggetti, e ogni tanto un componente del runtime libera quelli che nessuno usa più. In C la gestisci a mano, e sbagliare vuol dire crash o falle di sicurezza. Rust fa una terza cosa: stabilisce durante la compilazione in quale punto del programma ogni dato va liberato, e lo libera quando l'esecuzione arriva lì. Per capire come, serve un'idea di dove stanno i dati.</p>
<h3>Valori, byte e indirizzi</h3>
<p>La memoria è una lunga fila di byte, e ogni byte ha un numero, il suo <strong>indirizzo</strong>. Un valore occupa un certo numero di byte consecutivi: un <code>i32</code> ne occupa 4, un <code>bool</code> 1, un <code>char</code> 4, una tupla <code>(i32, i32)</code> 8. Un binding permette di usare un valore attraverso un nome. Per visualizzare gli esempi di memoria, immagineremo che le variabili locali occupino uno spazio sullo stack.</p>
<p>Una variabile ha anche una <strong>durata</strong>: esiste dal suo <code>let</code> fino alla graffa che chiude il blocco, il suo ${gl("scope")}, come hai visto con lo shadowing. Dopo quella graffa il nome non esiste più, e lo spazio che usava può servire ad altro.</p>
<h3>Lo stack</h3>
<p>Lo ${gl("stack")} è il modello per le variabili locali: una pila ordinata. Quando una funzione viene chiamata, le si riserva in cima alla pila uno spazio, il suo <em>frame</em>, con le sue variabili; quando finisce, il frame viene tolto tutto insieme. Per funzionare così, ogni valore sullo stack deve avere una dimensione nota già durante la compilazione.</p>
<h3>Lo heap</h3>
<p>Lo ${gl("heap")} serve per i dati la cui dimensione si conosce solo durante l'esecuzione o che possono crescere, come un testo letto da un file. Il programma chiede al sistema un'area di memoria (alloca), ci scrive i dati, e prima o poi deve restituirla. Nel nostro modello, sullo stack conserviamo un <strong>puntatore</strong>, cioè un valore che permette di raggiungere quell'area, ed eventualmente altre informazioni.</p>
<p>Il primo tipo di questo genere che incontri è <code>String</code>: un testo che possiede i suoi byte e può crescere. Si crea con <code>String::from("ciao")</code> o <code>String::new()</code> (vuota), e si allunga con <code>push_str</code> (aggiunge un testo) e <code>push</code> (aggiunge un <code>char</code>). Una <code>String</code> è fatta di due parti: nel nostro modello, sullo stack tre informazioni di dimensione fissa, cioè il puntatore all'inizio del testo, la <strong>lunghezza</strong> (i byte usati) e la <strong>capacità</strong> (i byte già riservati); nello heap i byte del testo.</p>
${walk(R`let mut s = String::with_capacity(10);
s.push_str("Rust");
println!("lunghezza {}", s.len());
println!("capacità almeno 10: {}", s.capacity() >= 10);
s.push_str(" è veloce");
println!("lunghezza {}", s.len());`, R`lunghezza 4
capacità almeno 10: true
lunghezza 14`, [
 ["String::with_capacity(10)", "Riserva nello heap spazio per almeno 10 byte. La stringa è vuota: lunghezza 0."],
 [`s.push_str("Rust");`, "Scrive 4 byte nello spazio riservato: lunghezza 4. Non serve una nuova allocazione."],
 ["s.capacity() >= 10", "La capacità è <em>almeno</em> quella chiesta: la libreria può riservare di più, quindi non contare su un numero esatto."],
 [`s.push_str(" è veloce");`, "Ora servono 14 byte (la è ne occupa 2): se non ci stanno, la String chiede un'area più grande, ci copia il testo e libera quella vecchia. Il puntatore sullo stack cambia, la variabile no."],
])}
<h3>Chi libera lo heap: il proprietario</h3>
<p>L'${gl("ownership")} stabilisce chi possiede un valore e chi è responsabile delle sue risorse. In questi esempi il proprietario è una variabile locale; più avanti vedrai come altri valori possono possedere dati. Quando il proprietario esce dal suo scope, alla <code>}</code>, il valore viene distrutto, cioè subisce il ${gl("drop")}: per una <code>String</code> vuol dire liberare i suoi byte nello heap. Non c'è garbage collector e non c'è <code>free</code> da scrivere: il compilatore inserisce la liberazione nel punto giusto, e la liberazione avviene durante l'esecuzione, quando il programma arriva in quel punto.</p>
<p>Ma se due variabili possedessero lo stesso testo, alla fine del blocco verrebbe liberato due volte. Per questo assegnare una <code>String</code> a un'altra variabile non copia il testo e non lo condivide: copia solo i tre numeri sullo stack e <strong>sposta</strong> la proprietà. È lo ${gl("move")}, che vedrai nella prossima lezione, e che puoi già guardare nello scenario «Move» del simulatore più sotto.</p>
<p>Un solo proprietario è la regola di base e quella che userai quasi sempre. Per i casi in cui un dato deve davvero avere più proprietari, la libreria standard offre tipi come <code>Rc</code> e <code>Arc</code>, che contano i proprietari durante l'esecuzione: sono un argomento più avanzato.</p>
<h3>Copy: i valori che si copiano da soli</h3>
<p>Per i numeri, <code>bool</code> e <code>char</code> il problema non esiste: duplicare il valore non duplica la responsabilità di liberare una risorsa, e per questi tipi la copia è generalmente economica. Rust consente quindi la copia implicita. La dimensione, da sola, non determina se un tipo è <code>Copy</code>. Questi tipi sono ${gl("copy")}: assegnarli copia il valore, e l'originale resta valido (scenario «Copy» del simulatore).</p>
${snip(R`let a = 5;
let b = a; // copia: a resta valida
let s = String::from("ciao");
let t = s; // move: da qui s non si può più usare
println!("{a} {b} {t}");`, R`5 5 ciao`)}
<h3>Clone: la copia esplicita</h3>
<p>Quando vuoi davvero due copie indipendenti di un dato che non è <code>Copy</code>, chiami <code>.clone()</code> (il trait si chiama ${gl("clone", "Clone")}). Per <code>String</code> duplica anche i dati nello heap, quindi costa tempo e memoria in proporzione alla dimensione: per questo Rust non lo fa mai da solo, e quando lo vedi nel codice sai che lì avviene una copia (scenario «Clone»). Ogni tipo decide cosa vuol dire clonarlo: una lista, che vedrai, clona ogni elemento con il <code>clone</code> del tipo degli elementi.</p>
${snip(R`let a = String::from("ciao");
let mut b = a.clone(); // due testi indipendenti nello heap
b.push('!');
println!("{a} {b}");`, R`ciao ciao!`)}
${deep("Copy non dipende da dove sta un valore", `<p><code>Copy</code> non dipende dallo stack o dallo heap, ma da una scelta del tipo. Un tipo definito da te, come le struct che vedrai in <a href="#lezione-struct">Struct e metodi</a>, non è <code>Copy</code> finché non lo dichiari con <code>#[derive(Clone, Copy)]</code>, e lo puoi fare solo se tutti i suoi campi sono <code>Copy</code>: una struct con una <code>String</code> dentro non può esserlo. Al contrario, un tipo che possiede qualcosa nello heap non è mai <code>Copy</code>, anche se sullo stack occupa pochi byte.</p>`)}
<p>Stack e heap, qui e nel simulatore, sono un modello per ragionare su ownership e prestiti, non una descrizione esatta.</p>
${deep("dove si trova davvero un valore?", `<p>Il puntatore, la lunghezza e la capacità di una <code>String</code> non devono necessariamente stare sullo stack: per esempio una <code>String</code> può essere contenuta in un vettore allocato nello heap. Il compilatore può anche conservare dati nei registri o eliminare valori che non servono. Le regole di ownership restano le stesse indipendentemente da queste scelte.</p>`)}`,
example: `fn main() {
    let a = 5;
    let b = a; // i32 è Copy: a resta valida
    println!("{a} {b}");

    let s = String::from("heap");
    let t = s.clone(); // copia esplicita, anche del testo
    println!("{s} {t} ({} byte)", s.len());

    let u = s; // move: la proprietà passa a u
    println!("{u}");
}`,
drills: [
  { id: "clone", title: "Una copia esplicita",
    task: `Il programma non compila: dopo <code>let copia = originale;</code> la <code>String</code> appartiene a <code>copia</code>, e <code>originale</code> non si può più usare. Leggi l'errore E0382, poi fai in modo che le due variabili abbiano ciascuna il proprio testo. Deve stampare <code>Ferris Ferris</code>.`,
    starter: `fn main() {
    let originale = String::from("Ferris");
    let copia = originale;
    println!("{originale} {copia}");
}`,
    solution: `fn main() {
    let originale = String::from("Ferris");
    let copia = originale.clone();
    println!("{originale} {copia}");
}`,
    checks: [[/let\s+copia\s*=\s*originale\s*\.\s*clone\s*\(\s*\)/, "copia è un clone", "let copia = originale.clone(); duplica il testo nello heap."]],
    out: `Ferris Ferris` },
  { id: "intero", title: "Copy o move?",
    task: `Qui ci sono un intero e una <code>String</code>, ma il programma non compila. Quale delle due variabili è il problema? Correggi solo quella riga: l'intero va bene così. Deve stampare <code>3 3 ciao ciao</code>.`,
    starter: `fn main() {
    let a = 3;
    let b = a;
    let s = String::from("ciao");
    let t = s;
    println!("{a} {b} {s} {t}");
}`,
    solution: `fn main() {
    let a = 3;
    let b = a;
    let s = String::from("ciao");
    let t = s.clone();
    println!("{a} {b} {s} {t}");
}`,
    checks: [[/let\s+t\s*=\s*s\s*\.\s*clone\s*\(\s*\)/, "La String viene clonata", "i32 è Copy, String no: il problema è let t = s;"],
             [/let\s+b\s*=\s*a\s*;/, "L'intero resta com'è", "a è un i32: assegnarlo lo copia già, non serve clone."]],
    out: `3 3 ciao ciao` },
],
local: { struct: `Una struct raggruppa più valori, ciascuno con il suo nome: <code>Colore { r: 255, g: 0, b: 0 }</code> crea un valore, <code>rosso.r</code> legge un campo. La vedrai per bene in <a href="#lezione-struct">Struct e metodi</a>.`,
  derive: `<code>#[derive(Clone, Copy)]</code>, scritto subito sopra la struct, chiede al compilatore di renderla copiabile: da lì assegnare un <code>Colore</code> lo copia invece di spostarlo. Si può fare solo se tutti i campi sono <code>Copy</code>, come qui i tre <code>u8</code>. <code>Copy</code> richiede anche <code>Clone</code>, per questo si scrivono entrambi.` },
task: `Ultimo passo: lo stesso problema con un tipo tuo. <code>rosso</code> e <code>nome</code> vengono spostati e poi riusati, e il programma non compila. Rendi <code>Colore</code> copiabile con un <code>derive</code> (leggi il riquadro qui sotto), e usa <code>.clone()</code> per la <code>String</code>.`,
starter: `// TODO: rendi Colore copiabile
struct Colore {
    r: u8,
    g: u8,
    b: u8,
}

fn main() {
    let rosso = Colore { r: 255, g: 0, b: 0 };
    let copia = rosso;
    println!("rosso: {} {} {}", rosso.r, rosso.g, rosso.b);
    println!("copia: {} {} {}", copia.r, copia.g, copia.b);

    let nome = String::from("Ferris");
    // TODO: fai in modo che nome resti utilizzabile
    let altro = nome;
    println!("{nome} e {altro}");
}`,
solution: `#[derive(Clone, Copy)]
struct Colore {
    r: u8,
    g: u8,
    b: u8,
}

fn main() {
    let rosso = Colore { r: 255, g: 0, b: 0 };
    let copia = rosso;
    println!("rosso: {} {} {}", rosso.r, rosso.g, rosso.b);
    println!("copia: {} {} {}", copia.r, copia.g, copia.b);

    let nome = String::from("Ferris");
    let altro = nome.clone();
    println!("{nome} e {altro}");
}`,
checks: [
 [/#\[derive\([^)]*\bCopy\b[^)]*\)\]\s*struct\s+Colore/, "Colore è Copy", "Scrivi #[derive(Clone, Copy)] subito sopra struct Colore: Copy richiede anche Clone."],
 [/let\s+altro\s*=\s*nome\s*\.\s*(clone|to_string|to_owned)\s*\(\s*\)/, "nome viene copiato in modo esplicito", "let altro = nome.clone(); duplica anche il testo nello heap."]
],
out: `rosso: 255 0 0
copia: 255 0 0
Ferris e Ferris`
},
{
id: "ownership", title: "Ownership e prestiti", short: "move, clone, & e &mut",
sim: ["move", "borrow"],
goals: ["applicare le tre regole dell'ownership e prevedere quando un valore viene spostato", "leggere un errore E0382 e scegliere tra prestito e clone", "passare a una funzione un riferimento condiviso <code>&amp;</code> o esclusivo <code>&amp;mut</code>", "capire perché per leggere un testo si usa <code>&amp;str</code>"],
needs: ["memoria", "funzioni"],
recap: ["Ogni valore ha un solo proprietario; quando il proprietario esce dallo scope, il valore viene distrutto.", "Assegnare o passare a una funzione una <code>String</code> la sposta: la variabile di partenza non è più utilizzabile, finché non le assegni un valore nuovo.", "<code>&amp;x</code> presta in lettura (quanti vuoi insieme); <code>&amp;mut x</code> presta in modo esclusivo e permette di modificare.", "Il prestito si scrive sia nella firma sia nella chiamata.", "Per leggere un testo il parametro migliore è <code>&amp;str</code>: accetta sia <code>&amp;String</code> sia i letterali."],
preview: ["iterbase", "adattatori", "option"],
theory: `<h3>Tre regole</h3>
<p>L'${gl("ownership")} è l'idea che permette a Rust di gestire la memoria senza garbage collector e senza <code>free</code> manuale. Si riassume in tre regole:</p>
<ul><li>ogni valore ha un solo <strong>proprietario</strong>;</li><li>il proprietario può cambiare, ma ce n'è sempre uno solo alla volta;</li><li>quando il proprietario esce dal suo scope, il valore viene distrutto (drop) e le sue risorse liberate.</li></ul>
<h3>Il move</h3>
<p>Con <code>let b = a;</code>, se <code>a</code> è una <code>String</code>, la proprietà del testo passa a <code>b</code>: il valore è stato <strong>spostato</strong>, e <code>a</code> da lì in poi non si può più usare. Non è un errore durante l'esecuzione, è un errore di compilazione: il compilatore segue ogni valore e sa che quello di <code>a</code> ora appartiene a <code>b</code>. I byte del testo, in memoria, non si sono mossi: è cambiato chi ne è responsabile.</p>
${snipErr("E0382", R`let a = String::from("ciao");
let b = a;          // move: ora il testo è di b
println!("{a}");    // error[E0382]: borrow of moved value: a`)}
<p>Il messaggio <em>value used here after move</em> indica tre punti: dove il valore è nato, dove è stato spostato e dove hai provato a usarlo. Spesso suggerisce anche la correzione, per esempio un <code>.clone()</code>.</p>
<p>Dopo un move non puoi più usare il valore originale attraverso quel binding. Se il binding è stato dichiarato con <code>mut</code>, puoi assegnargli un nuovo valore e tornare a usarlo. Un binding immutabile già inizializzato non può essere riassegnato, neppure dopo un move.</p>
${snipErr("E0384", R`let s = String::from("a");
let t = s;
println!("{t}");
s = String::from("b"); // s è immutabile
println!("{s}");`)}
${snip(R`let mut a = String::from("primo");
let b = a;                  // il valore "primo" passa a b
a = String::from("secondo"); // a riceve un valore nuovo
println!("{a} {b}");`, R`secondo primo`)}
<h3>Passare valori alle funzioni</h3>
<p>Passare una <code>String</code> a una funzione la sposta, esattamente come un'assegnazione: la funzione diventa proprietaria. Da lì il valore segue le stesse regole: se la funzione lo restituisce, la proprietà torna a chi chiama; se no, alla fine della funzione viene distrutto. I tipi <code>Copy</code> come gli interi, invece, vengono copiati e restano utilizzabili.</p>
${snip(R`fn consuma(s: String) -> usize {
    s.len()
} // s non viene restituita: qui il testo viene liberato

fn rimanda(s: String) -> String {
    s // restituita: la proprietà torna a chi chiama
}

fn main() {
    let testo = String::from("Rust");
    let n = consuma(testo);
    // println!("{testo}"); // errore: testo è stato spostato in consuma
    let altro = rimanda(String::from("ok"));
    let k = 5;
    let doppio = k * 2;      // k è Copy: resta valida
    println!("{n} {altro} {k} {doppio}");
}`, R`4 ok 5 10`)}
<p>Spostare un valore in una funzione e farselo restituire funzionerebbe, ma è scomodo. Quasi sempre si fa un'altra cosa: si presta.</p>
<h3>Prestare: &amp; e &amp;mut</h3>
<p>Un ${gl("riferimento")} permette di usare un valore senza possederlo; crearlo si dice prendere in prestito, ${gl("borrow")}. Ce ne sono due tipi:</p>
<ul><li><code>&amp;s</code>, riferimento <strong>condiviso</strong>: permette di leggere. Puoi averne quanti vuoi insieme.</li>
<li><code>&amp;mut s</code>, riferimento <strong>esclusivo</strong>: permette di modificare (non obbliga a farlo). Ne puoi avere uno solo alla volta, e la variabile stessa deve essere <code>mut</code>.</li></ul>
<p>Il prestito si scrive sia nella firma della funzione sia nella chiamata: guardando <code>esclama(&amp;mut saluto)</code> sai già che <code>saluto</code> potrà essere modificata. Quando il prestito finisce, il proprietario torna a usare il valore come prima. Lo scenario «Borrow» del simulatore mostra i due prestiti in memoria.</p>
${walk(R`fn conta(s: &String) -> usize {
    s.len()
}

fn esclama(s: &mut String) {
    s.push('!');
}

fn main() {
    let mut saluto = String::from("ciao");
    let n = conta(&saluto);
    esclama(&mut saluto);
    println!("{saluto} {n}");
}`, R`ciao! 4`, [
 ["let mut saluto", "<code>saluto</code> possiede il testo, ed è <code>mut</code> perché più avanti lo presteremo per modificarlo."],
 ["conta(&saluto)", "Prestito condiviso: <code>conta</code> legge la lunghezza, 4. Il prestito finisce quando <code>conta</code> restituisce."],
 ["esclama(&mut saluto)", "Prestito esclusivo: <code>esclama</code> aggiunge un punto esclamativo al testo di <code>saluto</code>, senza diventarne proprietaria."],
 [`println!("{saluto} {n}");`, "<code>saluto</code> è ancora la proprietaria e vede la modifica."],
])}
<p>Il componente del compilatore che controlla queste regole si chiama <em>borrow checker</em>. La prossima lezione è dedicata a lui.</p>
<h3>&amp;str: una vista su un testo</h3>
<p><code>String</code> e <code>&amp;str</code> sono due tipi diversi. Una <code>String</code> possiede i suoi byte nello heap e può crescere. Un <code>&amp;str</code> è un riferimento a una sequenza di byte UTF-8 che appartiene a qualcun altro: una ${gl("slice")} di testo, cioè l'intero testo di una <code>String</code>, una sua parte, oppure un letterale come <code>"ciao"</code>, i cui byte stanno nel programma stesso.</p>
<p>Quando una funzione deve solo leggere un testo, il parametro migliore è quindi <code>&amp;str</code> e non <code>&amp;String</code>: accetta un letterale, e accetta anche <code>&amp;nome</code> se <code>nome</code> è una <code>String</code>, perché Rust converte da solo un <code>&amp;String</code> in <code>&amp;str</code>. L'esempio e l'esercizio usano questa forma.</p>
${snip(R`fn iniziale(s: &str) -> char {
    s.chars().next().unwrap_or('?')
}

fn main() {
    let nome = String::from("Ferris");
    println!("{} {}", iniziale(&nome), iniziale("Ada")); // &String e &str
}`, R`F A`)}
<p>In questo frammento <code>chars().next()</code> prende il primo carattere; lo rivedrai con gli iteratori. Attenzione: <code>len()</code> conta i <strong>byte</strong>, non i caratteri. «è» occupa due byte. Per contare i caratteri c'è <code>s.chars().count()</code>, che conta i valori Unicode: di solito corrispondono alle lettere che vedi, ma non sempre.</p>
<h3>Quando clonare</h3>
<p><code>.clone()</code> risolve molti errori di move, ma ha un costo: duplica i dati. Va bene per valori piccoli o quando ti servono davvero due copie indipendenti; se una funzione deve solo leggere, un prestito è la scelta giusta. All'inizio clonare per far compilare il codice non è un peccato: è un punto da cui migliorare.</p>
<p class="py"><b>Se vieni da Python</b>In Python <code>b = a</code> fa puntare due nomi allo stesso oggetto, e una modifica tramite <code>b</code> si vede anche da <code>a</code>. In Rust una <code>String</code> ha sempre un solo proprietario, e la condivisione è esplicita: un prestito con <code>&amp;</code>, oppure una copia con <code>.clone()</code>.</p>`,
example: `fn lunghezza(s: &str) -> usize {
    s.len()
}

fn aggiungi_punto(s: &mut String) {
    s.push('!');
}

fn main() {
    let a = String::from("ciao");
    let b = a;            // a è stata spostata in b
    // println!("{a}");  // errore: borrow of moved value
    let c = b.clone();    // copia esplicita
    let mut d = c;
    aggiungi_punto(&mut d);
    println!("{b} {d} ({} byte)", lunghezza(&d));
}`,
drills: [
  { id: "prestito", title: "Prendere in prestito",
    task: `<code>lunghezza</code> riceve la <code>String</code> per valore, quindi se ne prende la proprietà e <code>nome</code> non si può più stampare. Cambia il parametro in <code>&amp;str</code> e passa un prestito nella chiamata. Deve stampare <code>Ferris ha 6 byte</code>.`,
    starter: `fn lunghezza(s: String) -> usize {
    s.len()
}

fn main() {
    let nome = String::from("Ferris");
    let n = lunghezza(nome);
    println!("{nome} ha {n} byte");
}`,
    solution: `fn lunghezza(s: &str) -> usize {
    s.len()
}

fn main() {
    let nome = String::from("Ferris");
    let n = lunghezza(&nome);
    println!("{nome} ha {n} byte");
}`,
    checks: [[/fn\s+lunghezza\s*\(\s*s\s*:\s*&\s*(str|String)\s*\)/, "lunghezza prende in prestito", "Il parametro diventa s: &str."],
             [/lunghezza\s*\(\s*&\s*nome\s*\)/, "La chiamata passa &nome", "Anche la chiamata deve dire che è un prestito: lunghezza(&nome)."]],
    out: `Ferris ha 6 byte` },
  { id: "esclusivo", title: "Un prestito che modifica",
    task: `<code>aggiungi_punto</code> deve modificare il testo di chi la chiama, senza prenderne la proprietà. Serve un riferimento esclusivo: cambia il parametro, la chiamata e la dichiarazione di <code>frase</code>. Deve stampare <code>ciao.</code>.`,
    starter: `fn aggiungi_punto(s: String) {
    s.push('.');
}

fn main() {
    let frase = String::from("ciao");
    aggiungi_punto(frase);
    println!("{frase}");
}`,
    solution: `fn aggiungi_punto(s: &mut String) {
    s.push('.');
}

fn main() {
    let mut frase = String::from("ciao");
    aggiungi_punto(&mut frase);
    println!("{frase}");
}`,
    checks: [[/fn\s+aggiungi_punto\s*\(\s*s\s*:\s*&\s*mut\s+String\s*\)/, "Il parametro è &mut String", "Per modificare senza possedere: s: &mut String."],
             [/aggiungi_punto\s*\(\s*&\s*mut\s+frase\s*\)/, "La chiamata passa &mut frase", "Nella chiamata: aggiungi_punto(&mut frase)."],
             [/let\s+mut\s+frase/, "frase è mut", "Si può prestare in modo esclusivo solo una variabile dichiarata mut."]],
    out: `ciao.` },
],
local: { iterbase: `La riga dentro <code>conta_vocali</code> è già scritta e non va cambiata: scorre i caratteri del testo (<code>chars()</code>), tiene solo quelli che sono vocali (<code>filter</code>, con una piccola funzione scritta sul posto tra barre verticali) e li conta (<code>count()</code>). Come funziona lo vedrai in <a href="#lezione-iteratori">Iteratori e closure</a>: qui il compito riguarda solo i parametri e le chiamate.`,
  closure: "", adattatori: "", deref: "" },
task: `Ora le due cose insieme. Il programma non compila perché <code>frase</code> viene spostata nella prima funzione. Fai in modo che <code>conta_vocali</code> prenda in prestito il testo e che <code>urla</code> riceva un riferimento mutabile.`,
starter: `fn conta_vocali(testo: String) -> usize {
    testo.chars().filter(|c| "aeiou".contains(*c)).count()
}

fn urla(testo: String) {
    testo.push_str("!!!");
}

fn main() {
    let frase = String::from("ownership");
    // Questo programma NON compila. Correggilo:
    // 1. conta_vocali deve prendere in prestito (&str o &String)
    // 2. urla deve ricevere un riferimento mutabile (&mut String)
    let n = conta_vocali(frase);
    urla(frase);
    println!("{frase}: {n} vocali");
}`,
solution: `fn conta_vocali(testo: &str) -> usize {
    testo.chars().filter(|c| "aeiou".contains(*c)).count()
}

fn urla(testo: &mut String) {
    testo.push_str("!!!");
}

fn main() {
    let mut frase = String::from("ownership");
    let n = conta_vocali(&frase);
    urla(&mut frase);
    println!("{frase}: {n} vocali");
}`,
checks: [
 [/fn\s+conta_vocali\s*\(\s*testo\s*:\s*&\s*(str|String)\s*\)/, "conta_vocali prende in prestito", "Cambia il parametro in testo: &str."],
 [/conta_vocali\s*\(\s*&\s*frase\s*\)/, "Passi &frase", "Chiama conta_vocali(&frase): la & crea il prestito."],
 [/fn\s+urla\s*\(\s*testo\s*:\s*&\s*mut\s+String\s*\)/, "urla riceve &mut String", "Il parametro deve essere testo: &mut String."],
 [/let\s+mut\s+frase/, "frase è mutabile", "Per prestarla in modo mutabile, la variabile deve essere let mut frase."],
 [/urla\s*\(\s*&\s*mut\s+frase\s*\)/, "Passi &mut frase", "Chiama urla(&mut frase)."]
],
out: `ownership!!!: 3 vocali`
},
{
id: "prestiti", title: "Prestiti mutabili e borrow checker", short: "& contro &mut, durata dei prestiti",
sim: ["conflitto", "nll"],
goals: ["enunciare la regola «molti lettori oppure un solo scrittore» e spiegare quale bug previene", "modificare un valore attraverso un <code>&amp;mut</code> con la dereferenziazione <code>*</code>", "capire fin dove dura un prestito", "risolvere un conflitto: accorciare il prestito, copiare, clonare o usare un indice"],
needs: ["ownership"],
preview: ["vec", "debug", "iterbase"],
recap: ["Sullo stesso dato: molti <code>&amp;</code> oppure un solo <code>&amp;mut</code>, mai insieme.", "La regola impedisce di tenere un riferimento a memoria che una modifica potrebbe spostare o liberare.", "<code>*r</code> è il valore a cui punta <code>r</code>: <code>*r += 1</code> modifica quel valore.", "Un prestito di solito dura fino al suo ultimo uso, non fino alla fine del blocco.", "Parti diverse dello stesso dato, come due campi di una tupla, si possono prestare in modo esclusivo insieme."],
theory: `<h3>La regola in una frase</h3>
<p>Sullo stesso dato, in ogni momento, puoi avere <strong>molti riferimenti in lettura</strong> (<code>&amp;T</code>) <strong>oppure un solo riferimento mutabile</strong> (<code>&amp;mut T</code>), mai entrambi insieme. Molti lettori o un solo scrittore.</p>
<h3>Arrivare al valore: *</h3>
<p>Prima di vedere perché esiste la regola, serve un'operazione. Un riferimento permette di raggiungere un valore senza prenderne la proprietà. Nel nostro schema di memoria lo rappresentiamo con una freccia verso il dato. Per leggere o modificare il valore a cui punta si usa <code>*</code>, la ${gl("deref")}: se <code>n</code> è un <code>&amp;mut i32</code>, <code>*n += 1</code> modifica l'intero, non il riferimento. Senza <code>*</code>, <code>n += 1</code> non compila: staresti cercando di sommare 1 al riferimento anziché all'intero a cui punta.</p>
${walk(R`fn incrementa(n: &mut i32) {
    *n += 1;
}

fn main() {
    let mut contatore = 0;
    incrementa(&mut contatore);
    incrementa(&mut contatore);
    let r = &contatore;
    println!("{contatore} {}", *r + 10);
}`, R`2 12`, [
 ["n: &mut i32", "<code>n</code> non è un intero: è un riferimento esclusivo a un intero di qualcun altro."],
 ["*n += 1;", "<code>*n</code> è l'intero a cui <code>n</code> punta, cioè <code>contatore</code> di <code>main</code>: aumenta di 1."],
 ["let r = &contatore;", "Un riferimento condiviso: permette di leggere."],
 ["*r + 10", "Per leggere il valore e sommarci 10 si dereferenzia: 2 + 10."],
])}
<p>Con i metodi e con <code>println!</code> l'asterisco di solito non serve: <code>r.len()</code> funziona anche se <code>r</code> è un <code>&amp;String</code>, perché quando chiami un metodo Rust dereferenzia da solo.</p>
<h3>Perché esiste la regola</h3>
<p>Il motivo è concreto. Negli esempi che seguono compare un <code>Vec</code>, la lista che può crescere che vedrai in <a href="#lezione-collezioni">Vec, String e HashMap</a>: <code>vec![1, 2, 3]</code> la crea, <code>v.push(4)</code> aggiunge un elemento in fondo, <code>v[0]</code> legge il primo, e <code>{:?}</code> la stampa tutta. Come una <code>String</code>, un <code>Vec</code> tiene i suoi elementi in un'area dello heap. Se tieni un riferimento al primo elemento e intanto aggiungi elementi, il vettore può dover traslocare in un'area più grande e liberare quella vecchia: il tuo riferimento punterebbe a memoria già liberata. In C questo è un bug silenzioso che si manifesta a caso; in Rust è un errore di compilazione.</p>
${snipErr("E0502", R`let mut v = vec![1, 2, 3];
let primo = &v[0];   // prestito in lettura
v.push(4);           // error[E0502]: serve un prestito mutabile mentre primo è in uso
println!("{primo}");`)}
<p>Lo stesso vale se modifichi una lista mentre la scorri: il ciclo <code>for x in &amp;v</code> tiene un prestito in lettura per tutta la sua durata.</p>
${snipErr("E0502", R`let mut v = vec![1, 2, 3];
for x in &v {
    if *x == 2 {
        v.push(20); // modificare la lista mentre la scorri
    }
}`)}
<p>Due prestiti mutabili insieme sono vietati anche in un programma che fa una cosa alla volta: se due riferimenti possono modificare lo stesso dato, uno può invalidare ciò che l'altro sta usando, come nel caso del <code>Vec</code>. Con più thread il problema si aggrava e prende il nome di <em>data race</em>: accessi contemporanei allo stesso dato, almeno uno in scrittura, senza coordinamento. Le stesse regole la escludono.</p>
${snipErr("E0499", R`let mut s = String::from("a");
let r1 = &mut s;
let r2 = &mut s;   // error[E0499]: due prestiti mutabili insieme
r1.push('b');
r2.push('c');`)}
<p>La regola riguarda lo <strong>stesso dato</strong>. Parti diverse, come i due campi di una tupla, non si sovrappongono, e il compilatore permette di prestarle in modo esclusivo nello stesso momento:</p>
${snip(R`let mut coppia = (1, 2);
let a = &mut coppia.0;
let b = &mut coppia.1; // un altro campo: nessun conflitto
*a += 10;
*b += 20;
println!("{} {}", coppia.0, coppia.1);`, R`11 22`)}
<h3>Quanto dura un prestito</h3>
<p>In molti esempi semplici il prestito può terminare dopo il suo <strong>ultimo utilizzo</strong>, senza aspettare la fine del blocco. Il compilatore analizza dove il riferimento è ancora necessario: questa analisi si chiama <em>non-lexical lifetimes</em> (NLL). Nei casi più complessi considera anche i diversi percorsi di esecuzione e i riferimenti derivati. Per questo un errore come quello sopra si risolve spesso spostando una riga: se l'ultimo uso di <code>primo</code> viene prima del <code>push</code>, non c'è più conflitto. Gli scenari «Conflitto» e «NLL» del simulatore mostrano i due casi.</p>
${snip(R`let mut v = vec![1, 2, 3];
let primo = &v[0];
println!("primo: {primo}"); // ultimo uso: il prestito finisce qui
v.push(4);                  // ora si può modificare
println!("{:?}", v);`, R`primo: 1
[1, 2, 3, 4]`)}
<h3>Come uscire da un conflitto</h3>
<p>Quando il borrow checker protesta, le soluzioni tipiche sono poche:</p>
<ul><li><strong>accorciare il prestito</strong>: usa il riferimento prima della modifica, come sopra;</li>
<li><strong>copiare il valore</strong>: per un <code>i32</code>, <code>let primo = v[0];</code> fa una copia, e non c'è più nessun prestito;</li>
<li><strong>clonare</strong> un dato più grande, se ti serve davvero una copia indipendente;</li>
<li><strong>ricordare un indice</strong> invece di un riferimento, e rileggere l'elemento quando serve.</li></ul>
<h3>Modificare gli elementi di una lista</h3>
<p>Per modificare ogni elemento si scorre la lista con un riferimento esclusivo: <code>for x in &amp;mut v</code> dà, a ogni giro, un <code>&amp;mut</code> all'elemento, e con <code>*x</code> lo modifichi. Il metodo <code>v.iter_mut()</code> fa la stessa cosa.</p>
${snip(R`let mut prezzi = vec![10, 20, 30];
for p in &mut prezzi {
    *p += 1; // modifica l'elemento, non una copia
}
println!("{:?}", prezzi);`, R`[11, 21, 31]`)}
<p class="py"><b>Se vieni da Python</b>Modificare una lista mentre la scorri, in Python, non dà errore ma salta elementi o non termina mai. Rust rifiuta questo codice prima di eseguirlo: il prezzo è qualche errore di compilazione in più, il guadagno è un'intera famiglia di bug che non può esistere.</p>`,
example: `fn raddoppia_tutti(v: &mut Vec<i32>) {
    for x in v.iter_mut() {
        *x *= 2;
    }
}

fn main() {
    let mut numeri = vec![1, 2, 3];

    let primo = &numeri[0];
    println!("primo: {primo}"); // ultimo uso di primo: il prestito finisce qui

    numeri.push(4); // ora si può modificare
    raddoppia_tutti(&mut numeri);
    println!("{:?}", numeri);
}`,
drills: [
  { id: "deref", title: "Modificare attraverso &mut",
    task: `Completa <code>raddoppia</code>: riceve un riferimento esclusivo a un intero e deve raddoppiare il valore a cui punta. Ti serve la dereferenziazione. Deve stampare <code>42</code>.`,
    starter: `fn raddoppia(n: &mut i32) {
    // TODO: raddoppia il valore a cui punta n
}

fn main() {
    let mut x = 21;
    raddoppia(&mut x);
    println!("{x}");
}`,
    solution: `fn raddoppia(n: &mut i32) {
    *n *= 2;
}

fn main() {
    let mut x = 21;
    raddoppia(&mut x);
    println!("{x}");
}`,
    checks: [[/\*\s*n\s*(\*=\s*2|=\s*\*\s*n\s*\*\s*2|\+=\s*\*\s*n)/, "Il valore puntato viene raddoppiato", "*n è l'intero: *n *= 2;"]],
    out: `42` },
  { id: "ciclo", title: "Ogni elemento di una lista",
    task: `Aggiungi 1 a ogni punteggio scorrendo la lista con un riferimento esclusivo (<code>for p in &amp;mut punteggi</code>). Deve stampare <code>[4, 8, 6]</code>.`,
    starter: `fn main() {
    let mut punteggi = vec![3, 7, 5];
    // TODO: un for che aggiunge 1 a ogni elemento
    println!("{:?}", punteggi);
}`,
    solution: `fn main() {
    let mut punteggi = vec![3, 7, 5];
    for p in &mut punteggi {
        *p += 1;
    }
    println!("{:?}", punteggi);
}`,
    checks: [[/for\s+\w+\s+in\s+(&\s*mut\s+punteggi|punteggi\s*\.\s*iter_mut\s*\(\s*\))/, "Scorre con un riferimento esclusivo", "for p in &mut punteggi { … }"],
             [/\*\s*\w+\s*\+=\s*1/, "Modifica attraverso il riferimento", "p è un &mut i32: *p += 1;"]],
    local: { vec: `<code>vec![3, 7, 5]</code> crea un <code>Vec</code>, una lista di interi che può crescere, e <code>{:?}</code> la stampa tutta tra parentesi quadre: li hai visti nella teoria di questa lezione, e li vedrai per bene in <a href="#lezione-collezioni">Vec, String e HashMap</a>.`, debug: "" },
    out: `[4, 8, 6]` },
  { id: "conflitto", title: "Accorciare un prestito",
    task: `Il programma non compila (E0502): <code>primo</code> è un prestito di <code>v</code> ancora in uso quando aggiungi un elemento. Senza cambiare cosa stampa, sposta una riga in modo che il prestito finisca prima del <code>push</code>. Deve stampare <code>primo: 1</code> e poi <code>[1, 2, 3, 4]</code>.`,
    starter: `fn main() {
    let mut v = vec![1, 2, 3];
    let primo = &v[0];
    v.push(4);
    println!("primo: {primo}");
    println!("{:?}", v);
}`,
    solution: `fn main() {
    let mut v = vec![1, 2, 3];
    let primo = &v[0];
    println!("primo: {primo}");
    v.push(4);
    println!("{:?}", v);
}`,
    checks: [[/println!\s*\(\s*"primo[^;]*;\s*v\s*\.\s*push/, "L'ultimo uso di primo viene prima del push", "Sposta println!(\"primo: {primo}\") prima di v.push(4)."]],
    local: { vec: `<code>v.push(4)</code> aggiunge 4 in fondo al <code>Vec</code> e ha bisogno di un prestito esclusivo di <code>v</code>; <code>&amp;v[0]</code> è un prestito condiviso del primo elemento.`, debug: "" },
    out: `primo: 1
[1, 2, 3, 4]` },
],
local: { iterbase: `<code>temperature.iter().max()</code> cerca l'elemento più grande e restituisce un <em>riferimento</em> a quell'elemento dentro il vettore (un <code>&amp;i32</code>), avvolto in un valore che può mancare se la lista è vuota; <code>.unwrap()</code> lo estrae. Siccome è un riferimento, il prestito di <code>temperature</code> dura finché usi <code>piu_grande</code>. <code>v.iter_mut()</code> scorre gli elementi con un <code>&amp;mut</code>, come <code>for x in &amp;mut v</code>.`,
  adattatori: "", parse: "", option: "", vec: "", debug: "" },
task: `Ora tutto insieme. Il programma non compila (E0502): <code>piu_grande</code> è un riferimento dentro il vettore, ancora in uso quando lo modifichi. Trasformalo in una copia del valore (ti basta un carattere) e completa <code>azzera_negativi</code>, che porta a 0 ogni temperatura negativa.`,
starter: `fn azzera_negativi(v: &mut Vec<i32>) {
    // TODO: porta a 0 ogni elemento negativo
}

fn main() {
    let mut temperature = vec![3, -2, 7, -5, 1];
    // TODO: piu_grande è un riferimento (&i32) che resta in uso fino al println!
    let piu_grande = temperature.iter().max().unwrap();
    azzera_negativi(&mut temperature);
    println!("massima: {piu_grande}");
    println!("{:?}", temperature);
}`,
solution: `fn azzera_negativi(v: &mut Vec<i32>) {
    for x in v.iter_mut() {
        if *x < 0 {
            *x = 0;
        }
    }
}

fn main() {
    let mut temperature = vec![3, -2, 7, -5, 1];
    let piu_grande = *temperature.iter().max().unwrap();
    azzera_negativi(&mut temperature);
    println!("massima: {piu_grande}");
    println!("{:?}", temperature);
}`,
checks: [
 [/let\s+piu_grande\s*(:\s*i32\s*)?=\s*(\*\s*temperature\s*\.\s*iter\s*\(\s*\)\s*\.\s*max\s*\(\s*\)\s*\.\s*unwrap\s*\(\s*\)|temperature\s*\.\s*iter\s*\(\s*\)\s*\.\s*(copied|cloned)\s*\(\s*\)\s*\.\s*max\s*\(\s*\)\s*\.\s*unwrap\s*\(\s*\)|\*\s*temperature\s*\.\s*iter\s*\(\s*\)\s*\.\s*max\s*\(\s*\)\s*\.\s*expect\s*\()/, "piu_grande è una copia, non un prestito", "Aggiungi * davanti: let piu_grande = *temperature.iter().max().unwrap();"],
 [/\.\s*iter_mut\s*\(\s*\)/, "Usa iter_mut", "for x in v.iter_mut() { … }"],
 [/\*\s*\w+\s*=\s*0/, "Modifica attraverso il riferimento", "*x = 0 cambia l'elemento a cui x punta."]
],
out: `massima: 7
[3, 0, 7, 0, 1]`
},
{
id: "struct", title: "Struct e metodi", short: "struct, impl, self",
goals: ["definire una struct e crearne valori", "sapere che la mutabilità riguarda tutta la variabile, non i singoli campi", "scrivere metodi con <code>&amp;self</code>, <code>&amp;mut self</code> e <code>self</code>, e funzioni associate come <code>new</code>", "stampare una struct per il debug con <code>#[derive(Debug)]</code>"],
needs: ["ownership", "prestiti"],
recap: ["Una struct raggruppa valori con un nome ciascuno; si legge un campo con il punto.", "<code>let mut</code> rende modificabili tutti i campi; senza, nessuno (E0594).", "In <code>impl</code>: <code>&amp;self</code> legge, <code>&amp;mut self</code> modifica, <code>self</code> prende possesso.", "Senza <code>self</code> è una funzione associata, chiamata con <code>Tipo::nome()</code>; <code>new</code> è il costruttore per convenzione.", "<code>#[derive(Debug)]</code> e <code>{:?}</code> per stampare una struct mentre sviluppi."],
theory: `<h3>Dare un nome a un gruppo di dati</h3>
<p>Una tupla raggruppa valori per posizione; una <strong>struct</strong> li raggruppa per nome. <code>struct Punto { x: i32, y: i32 }</code> definisce un nuovo tipo con due campi. Si crea un valore indicando tutti i campi, in qualsiasi ordine, e si legge un campo con il punto. Se una variabile si chiama come il campo, basta scriverne il nome una volta.</p>
${snip(R`struct Utente {
    nome: String,
    eta: u32,
    attivo: bool,
}

fn main() {
    let nome = String::from("Ada");
    let u = Utente { eta: 36, nome, attivo: true }; // nome: abbreviazione di nome: nome
    println!("{} ha {} anni, attivo: {}", u.nome, u.eta, u.attivo);
}`, R`Ada ha 36 anni, attivo: true`)}
<p>La struct possiede i suoi campi: la <code>String</code> <code>nome</code> è stata spostata dentro <code>u</code>, e quando <code>u</code> esce dallo scope viene distrutta insieme ai suoi campi.</p>
<h3>mut vale per tutta la struct</h3>
<p>Non si dichiara un singolo campo con <code>mut</code>. Per assegnare direttamente un campo di una struct posseduta serve normalmente un binding mutabile, oppure accesso tramite un riferimento mutabile. Alcuni tipi della libreria standard consentono anche mutabilità interna, argomento avanzato.</p>
${snipErr("E0594", R`struct Contatore { valore: u32 }

fn main() {
    let c = Contatore { valore: 0 };
    c.valore += 1; // error[E0594]: c non è mut
}`)}
<p>Per creare una variante di un valore esistente c'è la sintassi <code>..altro</code>, che prende i campi mancanti da un'altra struct. Attenzione: i campi che non sono <code>Copy</code>, come una <code>String</code>, vengono spostati.</p>
<h3>Metodi e impl</h3>
<p>Le funzioni che lavorano su una struct vanno in un blocco <code>impl</code>. Il primo parametro di un metodo dice come usa l'istanza, con le stesse regole dell'ownership e dei prestiti:</p>
<table><tr><th>Primo parametro</th><th>Significato</th><th>Esempio</th></tr>
<tr><td><code>&amp;self</code></td><td>presta l'istanza in lettura</td><td><code>area</code>, <code>descrizione</code></td></tr>
<tr><td><code>&amp;mut self</code></td><td>presta l'istanza in modo esclusivo, per modificarla: la variabile deve essere <code>mut</code></td><td><code>deposita</code>, <code>raddoppia</code></td></tr>
<tr><td><code>self</code></td><td>prende possesso dell'istanza, che dopo non si può più usare</td><td>conversioni come <code>into_string</code></td></tr></table>
<p>Quando scrivi <code>r.area()</code>, Rust presta <code>r</code> da solo nel modo richiesto: è come scrivere <code>Rettangolo::area(&amp;r)</code>. Dentro il metodo, <code>self.base</code> è il campo dell'istanza.</p>
<h3>Funzioni associate e new</h3>
<p>Una funzione nel blocco <code>impl</code> senza <code>self</code> è una <strong>funzione associata</strong>: appartiene al tipo, non a un'istanza, e si chiama con <code>Tipo::funzione()</code>, come già facevi con <code>String::from</code>. Rust non ha costruttori speciali: per convenzione il costruttore è una funzione associata chiamata <code>new</code> che restituisce <code>Self</code>, un altro nome del tipo che stai implementando.</p>
<p>Nel frammento compare <code>format!</code>: funziona come <code>println!</code>, ma invece di stampare restituisce la <code>String</code> composta. <code>{:02}</code> scrive un numero con almeno due cifre, aggiungendo uno zero davanti.</p>
${snip(R`struct Conto {
    titolare: String,
    saldo: i64, // in centesimi
}

impl Conto {
    fn new(titolare: &str) -> Self {
        Self { titolare: titolare.to_string(), saldo: 0 }
    }
    fn deposita(&mut self, centesimi: i64) {
        self.saldo += centesimi;
    }
    fn saldo_euro(&self) -> String {
        format!("{},{:02} €", self.saldo / 100, self.saldo % 100)
    }
}

fn main() {
    let mut c = Conto::new("Ada");
    c.deposita(1250);
    println!("{}: {}", c.titolare, c.saldo_euro());
}`, R`Ada: 12,50 €`)}
<h3>Stampare una struct</h3>
<p>Una struct non si stampa con <code>{}</code>: Rust non può indovinare come mostrarla all'utente (lo deciderai implementando <code>Display</code>, nella lezione sui trait). Per il debug basta scrivere <code>#[derive(Debug)]</code> sopra la struct e usare <code>{:?}</code>, o <code>{:#?}</code> per una stampa su più righe. <code>#[…]</code> è un ${gl("attributo")}: un'indicazione per il compilatore; <code>derive</code> gli chiede di scrivere per te il codice che serve.</p>
${snip(R`#[derive(Debug)]
struct Punto { x: i32, y: i32 }

fn main() {
    let p = Punto { x: 3, y: -1 };
    println!("{:?}", p);
}`, R`Punto { x: 3, y: -1 }`)}
<h3>Struct tupla</h3>
<p>Una struct può anche avere campi senza nome: <code>struct Metri(f64);</code>. Si usa per dare un tipo diverso a un valore semplice. <code>Metri</code> e <code>Secondi</code> contengono entrambi un <code>f64</code>, ma il compilatore non ti lascerà sommarli per sbaglio.</p>
<p class="py"><b>Se vieni da Python</b>Una struct con un blocco <code>impl</code> somiglia a una classe, o a una <code>dataclass</code>, ma senza ereditarietà: il comportamento comune tra tipi diversi si esprime con i trait. E <code>self</code> va sempre scritto, sia nei parametri sia per accedere ai campi.</p>`,
example: `#[derive(Debug)]
struct Rettangolo {
    base: u32,
    altezza: u32,
}

impl Rettangolo {
    fn new(base: u32, altezza: u32) -> Self {
        Rettangolo { base, altezza }
    }
    fn area(&self) -> u32 {
        self.base * self.altezza
    }
    fn raddoppia(&mut self) {
        self.base *= 2;
        self.altezza *= 2;
    }
}

fn main() {
    let mut r = Rettangolo::new(3, 4);
    println!("area: {}", r.area());
    r.raddoppia();
    println!("{:?}", r);
}`,
drills: [
  { id: "metodo", title: "Il primo metodo",
    task: `Aggiungi a <code>Rettangolo</code> il metodo <code>area</code>, che legge l'istanza (<code>&amp;self</code>) e restituisce base per altezza come <code>u32</code>. Deve stampare <code>area: 12</code>.`,
    starter: `struct Rettangolo {
    base: u32,
    altezza: u32,
}

impl Rettangolo {
    // TODO: fn area che legge self e restituisce un u32
}

fn main() {
    let r = Rettangolo { base: 3, altezza: 4 };
    println!("area: {}", r.area());
}`,
    solution: `struct Rettangolo {
    base: u32,
    altezza: u32,
}

impl Rettangolo {
    fn area(&self) -> u32 {
        self.base * self.altezza
    }
}

fn main() {
    let r = Rettangolo { base: 3, altezza: 4 };
    println!("area: {}", r.area());
}`,
    checks: [[/fn\s+area\s*\(\s*&\s*self\s*\)\s*->\s*u32/, "area prende &self", "fn area(&self) -> u32 { … }"],
             [/self\s*\.\s*base[\s\S]*self\s*\.\s*altezza|self\s*\.\s*altezza[\s\S]*self\s*\.\s*base/, "Usa i campi di self", "Dentro il metodo i campi si leggono con self.base e self.altezza."]],
    out: `area: 12` },
  { id: "mutself", title: "Un metodo che modifica",
    task: `Completa <code>incrementa</code>, che aumenta di 1 il valore del contatore: che primo parametro serve? Poi sistema <code>main</code> perché compili. Deve stampare <code>2</code>.`,
    starter: `struct Contatore {
    valore: u32,
}

impl Contatore {
    // TODO: fn incrementa, che aumenta valore di 1
}

fn main() {
    let c = Contatore { valore: 0 };
    c.incrementa();
    c.incrementa();
    println!("{}", c.valore);
}`,
    solution: `struct Contatore {
    valore: u32,
}

impl Contatore {
    fn incrementa(&mut self) {
        self.valore += 1;
    }
}

fn main() {
    let mut c = Contatore { valore: 0 };
    c.incrementa();
    c.incrementa();
    println!("{}", c.valore);
}`,
    checks: [[/fn\s+incrementa\s*\(\s*&\s*mut\s+self\s*\)/, "incrementa prende &mut self", "Per modificare l'istanza serve fn incrementa(&mut self)."],
             [/let\s+mut\s+c\b/, "c è mut", "Un metodo con &mut self si può chiamare solo su una variabile mut."]],
    out: `2` },
],
task: `Ora una struct completa: crea <code>ContoBancario</code> con un costruttore, un metodo per depositare e uno che restituisce una descrizione come <code>Giulia: 125.50 €</code>. Per comporre la <code>String</code> usa <code>format!</code>; il segnaposto <code>{:.2}</code> scrive un decimale con due cifre dopo il punto.`,
starter: `// TODO: definisci la struct ContoBancario con i campi titolare: String e saldo: f64

impl ContoBancario {
    // TODO: fn new(titolare: &str) -> Self   (saldo iniziale 0.0)

    // TODO: fn deposita(&mut self, importo: f64)

    // TODO: fn descrizione(&self) -> String
}

fn main() {
    let mut conto = ContoBancario::new("Giulia");
    conto.deposita(100.0);
    conto.deposita(25.5);
    println!("{}", conto.descrizione());
}`,
solution: `struct ContoBancario {
    titolare: String,
    saldo: f64,
}

impl ContoBancario {
    fn new(titolare: &str) -> Self {
        ContoBancario { titolare: String::from(titolare), saldo: 0.0 }
    }

    fn deposita(&mut self, importo: f64) {
        self.saldo += importo;
    }

    fn descrizione(&self) -> String {
        format!("{}: {:.2} €", self.titolare, self.saldo)
    }
}

fn main() {
    let mut conto = ContoBancario::new("Giulia");
    conto.deposita(100.0);
    conto.deposita(25.5);
    println!("{}", conto.descrizione());
}`,
checks: [
 [/struct\s+ContoBancario\s*\{(?=[^}]*titolare\s*:\s*String)(?=[^}]*saldo\s*:\s*f64)/, "Struct con titolare e saldo", "struct ContoBancario { titolare: String, saldo: f64 }"],
 [/fn\s+new\s*\(\s*\w+\s*:\s*&\s*str\s*\)\s*->\s*(Self|ContoBancario)/, "Costruttore new", "fn new(titolare: &str) -> Self { … }"],
 [/String::from\s*\(|\.to_string\s*\(\s*\)|\.to_owned\s*\(\s*\)|\.into\s*\(\s*\)/, "Converte &str in String", "Il campo è String ma ricevi &str: usa String::from(titolare)."],
 [/fn\s+deposita\s*\(\s*&\s*mut\s+self/, "deposita usa &mut self", "Per modificare il saldo serve &mut self."],
 [/self\s*\.\s*saldo\s*(\+=|=\s*self\s*\.\s*saldo\s*\+)/, "Aumenta il saldo", "self.saldo += importo;"],
 [/fn\s+descrizione\s*\(\s*&\s*self\s*\)\s*->\s*String/, "descrizione restituisce String", "fn descrizione(&self) -> String"],
 [/format!\s*\(/, "Usa format!", "format! funziona come println! ma restituisce la String."]
],
out: `Giulia: 125.50 €`
},
{
id: "enum", title: "Enum, match e Option", short: "varianti, match, Some/None",
goals: ["descrivere alternative con un enum, anche con dati dentro le varianti", "scrivere un <code>match</code> esaustivo, con pattern, alternative e guardie", "usare <code>Option</code> al posto di null, con <code>match</code>, <code>if let</code> e <code>unwrap_or</code>"],
needs: ["struct", "flusso"],
preview: ["lifetime"],
recap: ["Un enum è una scelta tra varianti; ogni variante può portare dati.", "<code>match</code> deve coprire ogni caso (E0004); <code>_</code> prende tutto il resto.", "Un pattern può estrarre i dati: <code>Some(n) =&gt; …</code> crea <code>n</code>.", "<code>Option&lt;T&gt;</code> è <code>Some(valore)</code> oppure <code>None</code>: per usare il valore devi decidere cosa fare se manca.", "<code>if let</code> quando ti interessa un solo caso; <code>unwrap_or</code> per un valore di riserva."],
theory: `<h3>Un tipo che è una cosa tra tante</h3>
<p>Una struct mette insieme dei dati: un punto ha una x <strong>e</strong> una y. Un <strong>enum</strong> descrive alternative: una forma è un cerchio <strong>oppure</strong> un rettangolo <strong>oppure</strong> un punto. Ogni variante può portare i suoi dati, in forma di tupla o con campi con nome. Si scrive <code>Tipo::Variante</code>.</p>
${snip(R`enum Messaggio {
    Esci,                       // nessun dato
    Scrivi(String),             // un dato
    Sposta { x: i32, y: i32 },  // campi con nome
}

fn main() {
    let m = Messaggio::Sposta { x: 3, y: 4 };
    match m {
        Messaggio::Esci => println!("esco"),
        Messaggio::Scrivi(testo) => println!("scrivo {testo}"),
        Messaggio::Sposta { x, y } => println!("sposto di {x}, {y}"),
    }
}`, R`sposto di 3, 4`)}
<h3>match</h3>
<p><code>match</code> confronta un valore con una serie di ${gl("pattern")} ed esegue il ramo del primo che corrisponde. Ogni ramo ha la forma <code>pattern =&gt; espressione</code>. Un pattern può estrarre i dati della variante in nuove variabili: nel frammento sopra, <code>Messaggio::Scrivi(testo)</code> crea <code>testo</code> con la <code>String</code> della variante. Come <code>if</code>, <code>match</code> è un'espressione: tutti i rami devono produrre lo stesso tipo.</p>
<p>La sua proprietà più importante è che deve essere <strong>esaustivo</strong>: ogni valore possibile deve finire in un ramo. Se aggiungi una variante a un enum, il compilatore segnala i <code>match</code> che non sono più esaustivi. Un ramo jolly <code>_</code> può già coprire la nuova variante.</p>
${snipErr("E0004", R`enum Semaforo { Rosso, Giallo, Verde }

fn main() {
    let s = Semaforo::Giallo;
    let azione = match s {
        Semaforo::Rosso => "fermati",
        Semaforo::Verde => "vai",
    }; // error[E0004]: manca Semaforo::Giallo
    println!("{azione}");
}`)}
<p>Oltre alle varianti, i pattern possono essere valori, intervalli e alternative con <code>|</code>; una <em>guardia</em> <code>if</code> aggiunge una condizione; <code>_</code> corrisponde a tutto il resto. Il tipo restituito, <code>&amp;'static str</code>, è un testo scritto nel programma, che esiste per tutta l'esecuzione: lo spiega la lezione sui lifetimes.</p>
${snip(R`fn descrivi(n: i32) -> &'static str {
    match n {
        0 => "zero",
        1 | 2 | 3 => "pochi",
        4..=9 => "qualcuno",
        x if x < 0 => "negativo",
        _ => "tanti",
    }
}

fn main() {
    for n in [0, 2, 7, -5, 40] {
        print!("{} ", descrivi(n));
    }
    println!();
}`, R`zero pochi qualcuno negativo tanti`)}
<h3>Option al posto di null</h3>
<p>I riferimenti di Rust non possono essere nulli; per rappresentare un valore opzionale si usa <code>Option</code>. I puntatori grezzi, argomento avanzato, possono invece essere nulli. Un valore che può mancare ha tipo <code>Option&lt;T&gt;</code>, un enum della libreria standard con due varianti: <code>Some(valore)</code> e <code>None</code>. <code>T</code> sta per «un tipo qualsiasi»: <code>Option&lt;u32&gt;</code> è un <code>Option</code> che, se c'è, contiene un <code>u32</code> (come si scrivono tipi così lo vedrai in <a href="#lezione-generics">Generics</a>). Un <code>Option&lt;u32&gt;</code> non è un <code>u32</code>: per usare il numero devi prima dire cosa fare se non c'è, e così l'errore «valore assente» non può sfuggirti.</p>
${snip(R`fn eta(nome: &str) -> Option<u32> {
    match nome {
        "Ada" => Some(36),
        "Bob" => Some(25),
        _ => None,
    }
}

fn main() {
    match eta("Ada") {
        Some(anni) => println!("Ada ha {anni} anni"),
        None => println!("non la conosco"),
    }
    if let Some(anni) = eta("Bob") {
        println!("Bob ha {anni} anni");
    }
    println!("{}", eta("Carla").unwrap_or(0));
}`, R`Ada ha 36 anni
Bob ha 25 anni
0`)}
<p>I modi più comuni di aprire un <code>Option</code>:</p>
<table><tr><th>Scrivi</th><th>Se c'è un valore</th><th>Se è <code>None</code></th></tr>
<tr><td><code>match</code></td><td>esegui un ramo</td><td>esegui l'altro</td></tr>
<tr><td><code>if let Some(x) = …</code></td><td>esegui il blocco</td><td>salti il blocco (o vai nell'<code>else</code>)</td></tr>
<tr><td><code>.unwrap_or(riserva)</code></td><td>il valore</td><td>la riserva</td></tr>
<tr><td><code>.unwrap()</code></td><td>il valore</td><td>panic</td></tr>
<tr><td><code>.is_some()</code>, <code>.is_none()</code></td><td colspan="2">un <code>bool</code>, senza estrarre il valore</td></tr></table>
<p>Molte funzioni della libreria standard restituiscono un <code>Option</code>: <code>array.get(i)</code> (l'elemento, se l'indice esiste), <code>testo.find('a')</code> (la posizione, se c'è).</p>
${deep("trasformare un Option senza aprirlo", `<p><code>map</code> applica una funzione al valore, se c'è, e lascia <code>None</code> com'è. La funzione si scrive sul posto tra barre verticali, <code>|n| n * 10</code>: è una closure, e la vedrai in <a href="#lezione-iteratori">Iteratori e closure</a>.</p>
${snip(R`let a: Option<u32> = Some(4);
let b: Option<u32> = None;
println!("{:?} {:?}", a.map(|n| n * 10), b.map(|n| n * 10));`, R`Some(40) None`)}`)}
<p class="py"><b>Se vieni da Python</b>In Python qualsiasi variabile può valere <code>None</code>, e lo scopri con un <code>AttributeError</code> durante l'esecuzione. Il <code>match</code> di Python 3.10 somiglia a quello di Rust, ma non controlla di aver coperto tutti i casi.</p>`,
example: `enum Forma {
    Cerchio(f64),
    Rettangolo { base: f64, altezza: f64 },
    Punto,
}

fn area(f: &Forma) -> f64 {
    match f {
        Forma::Cerchio(r) => 3.14 * r * r,
        Forma::Rettangolo { base, altezza } => base * altezza,
        Forma::Punto => 0.0,
    }
}

fn main() {
    let forme = [
        Forma::Cerchio(1.0),
        Forma::Rettangolo { base: 2.0, altezza: 3.0 },
        Forma::Punto,
    ];
    for f in &forme {
        println!("{}", area(f));
    }
    let trovato: Option<i32> = Some(4);
    if let Some(n) = trovato {
        println!("trovato {n}");
    }
}`,
drills: [
  { id: "esaustivo", title: "Il caso che manca",
    task: `Il <code>match</code> non compila (E0004): leggi quale variante manca e aggiungi il suo ramo. Un <code>DueEuro</code> vale 200 centesimi. Deve stampare <code>301</code>.`,
    starter: `enum Moneta {
    Cent,
    Euro,
    DueEuro,
}

fn centesimi(m: &Moneta) -> u32 {
    match m {
        Moneta::Cent => 1,
        Moneta::Euro => 100,
    }
}

fn main() {
    let totale = centesimi(&Moneta::Cent) + centesimi(&Moneta::Euro) + centesimi(&Moneta::DueEuro);
    println!("{totale}");
}`,
    solution: `enum Moneta {
    Cent,
    Euro,
    DueEuro,
}

fn centesimi(m: &Moneta) -> u32 {
    match m {
        Moneta::Cent => 1,
        Moneta::Euro => 100,
        Moneta::DueEuro => 200,
    }
}

fn main() {
    let totale = centesimi(&Moneta::Cent) + centesimi(&Moneta::Euro) + centesimi(&Moneta::DueEuro);
    println!("{totale}");
}`,
    checks: [[/Moneta\s*::\s*DueEuro\s*=>\s*200/, "Ramo per DueEuro", "Aggiungi Moneta::DueEuro => 200,"]],
    out: `301` },
  { id: "iflet", title: "Aprire un Option con if let",
    task: `<code>prezzo</code> restituisce un <code>Option</code>. Con un <code>if let</code>, stampa <code>la mela costa 50</code> se il prezzo c'è; con <code>unwrap_or(0)</code> stampa il prezzo del kiwi, che non c'è. Deve stampare <code>la mela costa 50</code> e poi <code>0</code>.`,
    starter: `fn prezzo(frutto: &str) -> Option<u32> {
    match frutto {
        "mela" => Some(50),
        "pera" => Some(70),
        _ => None,
    }
}

fn main() {
    // TODO: if let sul prezzo della mela
    // TODO: il prezzo del kiwi, oppure 0
}`,
    solution: `fn prezzo(frutto: &str) -> Option<u32> {
    match frutto {
        "mela" => Some(50),
        "pera" => Some(70),
        _ => None,
    }
}

fn main() {
    if let Some(p) = prezzo("mela") {
        println!("la mela costa {p}");
    }
    println!("{}", prezzo("kiwi").unwrap_or(0));
}`,
    checks: [[/if\s+let\s+Some\s*\(\s*\w+\s*\)\s*=\s*prezzo\s*\(/, "if let Some(…) = prezzo(…)", "if let Some(p) = prezzo(\"mela\") { … }"],
             [/\.\s*unwrap_or\s*\(\s*0\s*\)/, "unwrap_or(0) per il kiwi", "prezzo(\"kiwi\").unwrap_or(0) dà 0 se il prezzo manca."]],
    out: `la mela costa 50
0` },
],
task: `Crea l'enum <code>Semaforo</code>, scrivi <code>durata</code> con un <code>match</code> e completa <code>dividi</code>, che restituisce <code>None</code> quando si divide per zero.`,
starter: `// TODO: crea enum Semaforo con le varianti Rosso, Giallo, Verde

fn durata(s: &Semaforo) -> u32 {
    // TODO: un match: Rosso dura 60 secondi, Giallo 5, Verde 45
    0
}

fn dividi(a: i32, b: i32) -> Option<i32> {
    // TODO: niente risultato se b è 0, altrimenti il quoziente
    None
}

fn main() {
    println!("Rosso dura {} secondi", durata(&Semaforo::Rosso));
    println!("Verde dura {} secondi", durata(&Semaforo::Verde));
    match dividi(10, 2) {
        Some(r) => println!("10 / 2 = {r}"),
        None => println!("10 / 2: impossibile"),
    }
    match dividi(1, 0) {
        Some(r) => println!("1 / 0 = {r}"),
        None => println!("1 / 0: impossibile"),
    }
}`,
solution: `enum Semaforo {
    Rosso,
    Giallo,
    Verde,
}

fn durata(s: &Semaforo) -> u32 {
    match s {
        Semaforo::Rosso => 60,
        Semaforo::Giallo => 5,
        Semaforo::Verde => 45,
    }
}

fn dividi(a: i32, b: i32) -> Option<i32> {
    if b == 0 {
        None
    } else {
        Some(a / b)
    }
}

fn main() {
    println!("Rosso dura {} secondi", durata(&Semaforo::Rosso));
    println!("Verde dura {} secondi", durata(&Semaforo::Verde));
    match dividi(10, 2) {
        Some(r) => println!("10 / 2 = {r}"),
        None => println!("10 / 2: impossibile"),
    }
    match dividi(1, 0) {
        Some(r) => println!("1 / 0 = {r}"),
        None => println!("1 / 0: impossibile"),
    }
}`,
checks: [
 [/enum\s+Semaforo\s*\{(?=[^}]*Rosso)(?=[^}]*Giallo)(?=[^}]*Verde)/, "Enum con tre varianti", "enum Semaforo { Rosso, Giallo, Verde }"],
 [/match\s+\*?s\s*\{/, "durata usa match", "Scrivi match s { … } dentro durata."],
 [/Semaforo::Rosso\s*=>\s*60[\s\S]*Semaforo::Verde\s*=>\s*45|Semaforo::Verde\s*=>\s*45[\s\S]*Semaforo::Rosso\s*=>\s*60/, "Rami per rosso e verde", "Ogni ramo: Semaforo::Rosso => 60, Semaforo::Verde => 45."],
 [/Semaforo::Giallo\s*=>\s*5\b/, "Il giallo dura 5", "Non dimenticare Semaforo::Giallo => 5: match deve coprire tutte le varianti."],
 [/b\s*==\s*0/, "Controlla la divisione per zero", "if b == 0 { None } else { … }"],
 [/Some\s*\(\s*a\s*\/\s*b\s*\)/, "Restituisce Some(a / b)", "Il caso valido è Some(a / b)."]
],
out: `Rosso dura 60 secondi
Verde dura 45 secondi
10 / 2 = 5
1 / 0: impossibile`
},
{
id: "collezioni", title: "Vec, String e HashMap", short: "le collezioni principali",
goals: ["usare un <code>Vec</code>: aggiungere, leggere in sicurezza con <code>get</code>, scorrerlo nei tre modi", "capire perché un testo non si indicizza con un numero", "contare e raggruppare con una <code>HashMap</code> ed <code>entry</code>", "ottenere un risultato ordinato"],
needs: ["prestiti", "enum"],
preview: ["adattatori"],
recap: ["<code>v[i]</code> va in panic fuori dai limiti; <code>v.get(i)</code> restituisce un <code>Option</code>.", "<code>for x in &amp;v</code> legge, <code>for x in &amp;mut v</code> modifica, <code>for x in v</code> consuma la lista.", "Il testo è UTF-8: <code>len()</code> conta i byte, <code>s[0]</code> non compila, <code>chars()</code> scorre i caratteri.", "<code>*mappa.entry(k).or_insert(0) += 1</code>: trova o crea il valore, poi lo modifica attraverso un riferimento.", "L'ordine di una <code>HashMap</code> non è definito; <code>BTreeMap</code> tiene le chiavi in ordine."],
theory: `<h3>Vec: una lista che cresce</h3>
<p><code>Vec&lt;T&gt;</code> è una sequenza di elementi dello stesso tipo <code>T</code>, nello heap, che può crescere e accorciarsi: <code>Vec&lt;i32&gt;</code> è una lista di interi. Si crea con <code>vec![1, 2, 3]</code> o <code>Vec::new()</code>, e per modificarla deve essere <code>mut</code>. I metodi più usati: <code>push</code> e <code>pop</code>, <code>len</code> e <code>is_empty</code>, <code>contains</code>, <code>sort</code>, <code>insert</code> e <code>remove</code>. Come una <code>String</code>, sullo stack ha puntatore, lunghezza e capacità.</p>
<p>Per leggere un elemento hai due strade. <code>v[i]</code> restituisce l'elemento, ma con un indice fuori dai limiti il programma va in panic. <code>v.get(i)</code> restituisce un <code>Option</code>: <code>Some</code> con un riferimento all'elemento, oppure <code>None</code>, e ti obbliga a gestire il caso mancante.</p>
${snip(R`let mut v = vec![5, 3, 8];
v.push(1);
v.sort();
println!("{:?} ({} elementi)", v, v.len());
println!("{:?} {:?}", v.get(0), v.get(10));
println!("{:?}", v.pop()); // toglie l'ultimo, se c'è`, R`[1, 3, 5, 8] (4 elementi)
Some(1) None
Some(8)`)}
<h3>Scorrere un Vec: tre modi</h3>
<p>Le regole dell'ownership valgono anche qui, e si vedono nel <code>for</code>:</p>
<table><tr><th>Scrivi</th><th><code>x</code> è</th><th>Dopo il ciclo</th></tr>
<tr><td><code>for x in &amp;v</code></td><td>un <code>&amp;T</code>: un prestito in lettura</td><td><code>v</code> è ancora tua</td></tr>
<tr><td><code>for x in &amp;mut v</code></td><td>un <code>&amp;mut T</code>: <code>*x += 1</code> modifica la lista</td><td><code>v</code> è ancora tua, modificata</td></tr>
<tr><td><code>for x in v</code></td><td>un <code>T</code>: l'elemento viene spostato in <code>x</code></td><td><code>v</code> non si può più usare</td></tr></table>
<p><code>v.iter()</code> e <code>v.iter_mut()</code> sono metodi equivalenti ai primi due. Aggiungere una <code>String</code> a un <code>Vec&lt;String&gt;</code> la sposta dentro la lista: da quel momento è la lista a possederla.</p>
${snipErr("E0382", R`let nomi = vec![String::from("Ada"), String::from("Bob")];
for n in nomi {          // consuma la lista
    println!("{n}");
}
println!("{}", nomi.len()); // error[E0382]: nomi è stata spostata nel for`)}
<h3>String e &amp;str</h3>
<p>Ci sono due tipi di testo. <code>String</code> possiede il suo testo nello heap e si può modificare: <code>push</code> aggiunge un carattere, <code>push_str</code> un testo, <code>format!</code> ne costruisce una nuova come <code>println!</code>. <code>&amp;str</code> è una vista in sola lettura su un testo che sta da qualche altra parte: i letterali tra virgolette sono <code>&amp;str</code>, e <code>&amp;s</code> su una <code>String</code> si può usare come <code>&amp;str</code>.</p>
<p><code>String</code> e <code>str</code> contengono sempre UTF-8 valido; un valore scalare Unicode richiede da 1 a 4 byte in questa codifica. Un carattere percepito dall'utente può comprendere più valori scalari. Per questo <code>len()</code> conta i byte e non si può prendere un carattere con un indice: <code>s[0]</code> non compila, perché l'indice di byte non coincide necessariamente con un confine UTF-8, e accedere al carattere di posizione n non sarebbe in generale un'operazione a costo costante.</p>
${snipErr("E0277", R`let s = String::from("èra");
let c = s[0]; // error[E0277]: String non si indicizza con un numero`)}
<p>Per i caratteri c'è <code>s.chars()</code>, che li produce uno alla volta: puoi scorrerli con un <code>for</code>, prendere il primo con <code>.next()</code> (un <code>Option</code>, perché il testo potrebbe essere vuoto) o contarli con <code>.count()</code>.</p>
${snip(R`let s = String::from("èra");
println!("{} byte, {} caratteri", s.len(), s.chars().count());
println!("{:?}", s.chars().next());   // primo carattere
for c in s.chars() {
    print!("[{c}]");
}
println!();
let saluto = format!("{s}, {}!", "ciao");
println!("{saluto}");`, R`4 byte, 3 caratteri
Some('è')
[è][r][a]
èra, ciao!`)}
<h3>HashMap: chiavi e valori</h3>
<p><code>HashMap&lt;K, V&gt;</code> associa a ogni chiave di tipo <code>K</code> un valore di tipo <code>V</code>, come un dizionario. Va importata con <code>use std::collections::HashMap;</code>: <code>use</code> rende disponibile con il nome breve qualcosa che sta in un ${gl("modulo")} della libreria standard. <code>insert</code> aggiunge o sostituisce, <code>get(&amp;k)</code> restituisce un <code>Option&lt;&amp;V&gt;</code>, <code>contains_key</code> controlla.</p>
<p>Per aggiornare un valore, creandolo se manca, c'è <code>entry</code>: è il modo standard per contare. Di solito si scrive su una riga, ma conviene vederla spezzata, con il tipo di ogni passaggio:</p>
${walk(R`use std::collections::HashMap;

fn main() {
    let mut conteggi: HashMap<&str, u32> = HashMap::new();
    for parola in ["a", "b", "a"] {
        let voce = conteggi.entry(parola);
        let n: &mut u32 = voce.or_insert(0);
        *n += 1;
    }
    println!("{:?} {:?}", conteggi.get("a"), conteggi.get("z"));
}`, R`Some(2) None`, [
 ["HashMap<&str, u32>", "Chiavi di testo, valori interi senza segno."],
 ["conteggi.entry(parola)", "Il «posto» della chiave nella mappa, che ci sia già o no."],
 ["voce.or_insert(0)", "Se la chiave manca la inserisce con 0; in ogni caso restituisce un <code>&amp;mut u32</code>, un riferimento esclusivo al valore dentro la mappa."],
 ["*n += 1;", "Modifica il valore attraverso il riferimento, come nella lezione sui prestiti."],
 [`conteggi.get("z")`, "Una chiave che non c'è: <code>None</code>."],
])}
<p>In forma compatta le tre righe diventano <code>*conteggi.entry(parola).or_insert(0) += 1;</code>.</p>
<p>L'ordine in cui una <code>HashMap</code> restituisce le chiavi non è garantito e può cambiare tra un'esecuzione e l'altra. Per un risultato ordinato per chiave puoi usare <code>BTreeMap</code>: molte operazioni sono simili, ma le chiavi richiedono <code>Ord</code> anziché <code>Hash</code> ed <code>Eq</code>. Scorrere una mappa con <code>for (chiave, valore) in &amp;mappa</code> dà le coppie. Per un insieme di valori senza ripetizioni c'è <code>HashSet</code>.</p>
${snip(R`use std::collections::BTreeMap;

fn main() {
    let mut conteggi = BTreeMap::new();
    for parola in ["pera", "mela", "pera", "kiwi"] {
        *conteggi.entry(parola).or_insert(0) += 1;
    }
    for (frutto, n) in &conteggi {
        println!("{frutto}: {n}");
    }
}`, R`kiwi: 1
mela: 1
pera: 2`)}
<p class="py"><b>Se vieni da Python</b><code>Vec</code> è la <code>list</code>, <code>HashMap</code> il <code>dict</code> e <code>HashSet</code> il <code>set</code>, ma tutti gli elementi hanno lo stesso tipo. Un <code>dict</code> di Python ricorda l'ordine di inserimento; una <code>HashMap</code> no. E <code>for x in lista</code>, che in Python lascia la lista com'è, in Rust con un <code>Vec</code> lo consuma: scrivi <code>&amp;lista</code>.</p>`,
example: `use std::collections::HashMap;

fn main() {
    let mut numeri = vec![3, 1, 4];
    numeri.push(1);
    println!("{:?} ha {} elementi", numeri, numeri.len());

    let mut s = String::from("Ru");
    s.push_str("st");
    let saluto: &str = "ciao";
    println!("{s} {saluto}");

    let mut eta = HashMap::new();
    eta.insert("Anna", 31);
    eta.insert("Bruno", 27);
    if let Some(e) = eta.get("Anna") {
        println!("Anna ha {e} anni");
    }
}`,
drills: [
  { id: "get", title: "Leggere senza rischiare il panic",
    task: `Aggiungi <code>"kiwi"</code> in fondo alla lista, poi stampa l'elemento in posizione 1 e quello in posizione 9 con <code>get</code> e <code>{:?}</code>. Deve stampare <code>3</code>, poi <code>Some("pera") None</code>.`,
    starter: `fn main() {
    let mut frutti = vec!["mela", "pera"];
    // TODO: aggiungi "kiwi"
    println!("{}", frutti.len());
    // TODO: stampa frutti.get(1) e frutti.get(9) con {:?}
}`,
    solution: `fn main() {
    let mut frutti = vec!["mela", "pera"];
    frutti.push("kiwi");
    println!("{}", frutti.len());
    println!("{:?} {:?}", frutti.get(1), frutti.get(9));
}`,
    checks: [[/frutti\s*\.\s*push\s*\(\s*"kiwi"\s*\)/, "push di \"kiwi\"", "frutti.push(\"kiwi\");"],
             [/frutti\s*\.\s*get\s*\(\s*9\s*\)/, "get(9) invece di [9]", "frutti[9] andrebbe in panic; frutti.get(9) restituisce None."]],
    out: `3
Some("pera") None` },
  { id: "prestare", title: "Scorrere senza consumare",
    task: `Il programma non compila (E0382): il primo <code>for</code> consuma la lista, e dopo <code>nomi.len()</code> non si può più chiamare. Cambia il ciclo in modo che prenda la lista in prestito. Deve stampare i due nomi e poi <code>2 nomi</code>.`,
    starter: `fn main() {
    let nomi = vec![String::from("Ada"), String::from("Bob")];
    for n in nomi {
        println!("{n}");
    }
    println!("{} nomi", nomi.len());
}`,
    solution: `fn main() {
    let nomi = vec![String::from("Ada"), String::from("Bob")];
    for n in &nomi {
        println!("{n}");
    }
    println!("{} nomi", nomi.len());
}`,
    checks: [[/for\s+\w+\s+in\s+(&\s*nomi|nomi\s*\.\s*iter\s*\(\s*\))/, "Il for prende in prestito", "for n in &nomi: la lista resta di main."]],
    out: `Ada
Bob
2 nomi` },
],
task: `Conta quante volte compare ogni frutto nel cesto usando una <code>HashMap</code>, poi stampa quanti frutti diversi ci sono.`,
starter: `use std::collections::HashMap;

fn main() {
    let cesto = vec!["mela", "pera", "mela", "kiwi", "mela", "pera"];
    // TODO: crea una HashMap mutabile chiamata conteggi

    // TODO: per ogni frutto nel cesto, incrementa il suo conteggio

    for frutto in ["mela", "pera", "kiwi"] {
        println!("{frutto}: {}", conteggi[frutto]);
    }
    // TODO: stampa "Frutti diversi: 3" usando la lunghezza della mappa
}`,
solution: `use std::collections::HashMap;

fn main() {
    let cesto = vec!["mela", "pera", "mela", "kiwi", "mela", "pera"];
    let mut conteggi = HashMap::new();

    for frutto in cesto {
        *conteggi.entry(frutto).or_insert(0) += 1;
    }

    for frutto in ["mela", "pera", "kiwi"] {
        println!("{frutto}: {}", conteggi[frutto]);
    }
    println!("Frutti diversi: {}", conteggi.len());
}`,
checks: [
 [/let\s+mut\s+conteggi\s*(:\s*HashMap\s*<[^>]*>\s*)?=\s*HashMap::new\s*\(\s*\)/, "HashMap mutabile creata", "let mut conteggi = HashMap::new();"],
 [/for\s+\w+\s+in\s+&?\s*cesto/, "Scorre il cesto", "for frutto in &cesto { … }"],
 [/\.entry\s*\([\s\S]*\.or_insert\s*\(\s*0\s*\)/, "Usa entry().or_insert(0)", "*conteggi.entry(frutto).or_insert(0) += 1;  (con for frutto in &cesto scrivi entry(*frutto))"],
 [/conteggi\s*\.\s*len\s*\(\s*\)/, "Stampa il numero di chiavi", "println!(\"Frutti diversi: {}\", conteggi.len());"]
],
out: `mela: 3
pera: 2
kiwi: 1
Frutti diversi: 3`
},
{
id: "errori", title: "Gestione degli errori", short: "Result, match e l'operatore ?",
goals: ["distinguere errori irrecuperabili (panic) da errori recuperabili (<code>Result</code>)", "scrivere funzioni che restituiscono <code>Ok</code> o <code>Err</code> e gestirne il risultato", "sapere quando <code>unwrap</code> va bene e quali alternative usare", "propagare un errore con <code>?</code>"],
needs: ["enum", "struct"],
recap: ["<code>panic!</code> ferma il programma per un errore che non ha senso gestire; <code>Result&lt;T, E&gt;</code> è per gli errori previsti.", "Il possibile errore è scritto nella firma; ignorare un <code>Result</code> produce un warning.", "<code>unwrap</code> ed <code>expect</code> vanno in panic sull'errore: bene negli esempi, con cautela nei programmi veri.", "<code>?</code>: se <code>Ok</code> prende il valore, se <code>Err</code> restituisce subito l'errore a chi chiama.", "<code>?</code> funziona in funzioni che restituiscono un <code>Result</code> (o un <code>Option</code>), non in un <code>main</code> normale."],
preview: ["turbofish"],
theory: `<h3>Due tipi di errore</h3>
<p>Rust distingue due situazioni. Un errore <strong>irrecuperabile</strong>, come un bug o un'ipotesi violata che rende inutile continuare, ferma il programma con un ${gl("panic")}: <code>panic!("messaggio")</code>, oppure un indice fuori dai limiti. Con le impostazioni predefinite il panic stampa il messaggio, distrugge in ordine i valori ancora vivi e termina il thread (in un programma semplice, il programma).</p>
<p>Un errore <strong>recuperabile</strong>, come un file che non c'è o un testo che non è un numero, è un risultato normale che il programma deve gestire. Per questi c'è <code>Result&lt;T, E&gt;</code>: un enum con <code>Ok(valore)</code> in caso di successo, dove il valore ha tipo <code>T</code>, ed <code>Err(errore)</code> in caso di fallimento, dove l'errore ha tipo <code>E</code>.</p>
<p>Il tipo dell'errore fa parte della firma: guardando <code>fn leggi(…) -&gt; Result&lt;Config, String&gt;</code> sai già che la funzione può fallire. Per usare il valore devi passare dal caso <code>Err</code>; e se ignori del tutto un <code>Result</code>, il compilatore ti avvisa con un warning (lo puoi scartare apposta con <code>let _ = …</code>).</p>
${snip(R`fn dividi(a: i32, b: i32) -> Result<i32, String> {
    if b == 0 {
        return Err(String::from("divisione per zero"));
    }
    Ok(a / b)
}

fn main() {
    for b in [2, 0] {
        match dividi(10, b) {
            Ok(q) => println!("risultato: {q}"),
            Err(e) => println!("errore: {e}"),
        }
    }
}`, R`risultato: 5
errore: divisione per zero`)}
<h3>parse, finalmente per intero</h3>
<p>Da <a href="#lezione-variabili">Variabili</a> usi <code>"42".parse().unwrap()</code>. Ora puoi leggerlo tutto: <code>parse</code> restituisce un <code>Result</code>, <code>Ok(numero)</code> oppure <code>Err</code> con un errore che spiega cosa non va, e <code>unwrap</code> lo apre.</p>
${snip(R`let buono: Result<i32, _> = "42".parse();
let cattivo: Result<i32, _> = "ciao".parse();
println!("{:?}", buono);
match cattivo {
    Ok(n) => println!("numero {n}"),
    Err(e) => println!("non è un numero: {e}"),
}`, R`Ok(42)
non è un numero: invalid digit found in string`)}
<p>Il <code>_</code> nel tipo dice al compilatore «il tipo dell'errore deducilo tu».</p>
<h3>unwrap, expect e le alternative</h3>
<p><code>.unwrap()</code> estrae il valore da un <code>Ok</code> o da un <code>Some</code>, e va in panic se trova un errore. <code>.expect("messaggio")</code> fa lo stesso con un messaggio tuo, che spiega perché ti aspettavi un successo. Sono comodi negli esempi e quando l'errore è davvero impossibile, ma in un programma vero trasformano un problema gestibile in un crash. Per i casi semplici ci sono metodi più gentili:</p>
${snip(R`let ok: Result<i32, _> = "42".parse::<i32>();
let ko: Result<i32, _> = "ciao".parse::<i32>();
println!("{}", ko.clone().unwrap_or(0)); // valore di riserva
println!("{}", ok.is_ok());
println!("{:?}", ko.ok());               // da Result a Option: l'errore diventa None`, R`0
true
None`)}
<p>Qui <code>parse::&lt;i32&gt;()</code> indica il tipo direttamente al metodo invece che alla variabile: è il <em>turbofish</em>, che rivedrai con i generics.</p>
<h3>L'operatore ?</h3>
<p>Spesso una funzione che incontra un errore non sa come gestirlo, e vuole solo passarlo a chi l'ha chiamata. L'operatore <code>?</code> fa esattamente questo: messo dopo un <code>Result</code>, se è <code>Ok</code> prende il valore e continua, se è <code>Err</code> fa restituire subito quell'errore alla funzione. Funziona anche con <code>Option</code>: un <code>None</code> fa restituire <code>None</code>. <code>let x = a.parse()?;</code> equivale a:</p>
${snip(R`fn leggi(a: &str) -> Result<i32, std::num::ParseIntError> {
    let x: i32 = match a.parse() {
        Ok(v) => v,
        Err(e) => return Err(e), // con ? è automatico
    };
    Ok(x)
}

fn main() {
    println!("{:?}", leggi("7"));
}`, R`Ok(7)`)}
${snip(R`use std::num::ParseIntError;

fn somma(a: &str, b: &str) -> Result<i32, ParseIntError> {
    let x: i32 = a.trim().parse()?; // se fallisce, esce qui con l'errore
    let y: i32 = b.trim().parse()?;
    Ok(x + y)
}

fn main() {
    println!("{:?}", somma("4", " 5 "));
    println!("{}", somma("4", "cinque").is_err());
}`, R`Ok(9)
true`)}
<p><code>ParseIntError</code> è il tipo d'errore di <code>parse</code> verso un intero, e <code>trim()</code> toglie gli spazi all'inizio e alla fine. Nei casi che studiamo, <code>?</code> si usa in una funzione che restituisce <code>Result</code> (o <code>Option</code>): deve avere qualcosa in cui restituire l'errore. In un <code>main</code> normale non compila; puoi però dichiarare <code>fn main() -&gt; Result&lt;(), Box&lt;dyn std::error::Error&gt;&gt;</code>, e un errore che arriva fino a lì viene stampato.</p>
${snipErr("E0277", R`fn main() {
    let n: i32 = "5".parse()?; // error[E0277]: main restituisce (), non Result
    println!("{n}");
}`)}
<h3>Che tipo dare all'errore</h3>
<p>Per iniziare, <code>String</code> va benissimo: un messaggio leggibile. Nei programmi più grandi si definisce un enum degli errori possibili, così chi chiama può distinguerli con un <code>match</code>, come nel progetto del lettore JSON. Quando l'errore ricevuto e quello da restituire hanno tipi diversi, <code>?</code> prova a convertirlo da solo (se tra i due tipi esiste una conversione, il trait <code>From</code>); altrimenti lo converti tu con <code>map_err</code>.</p>
${deep("trasformare un Result con map e map_err", `<p><code>map</code> trasforma il valore di un <code>Ok</code> e lascia stare l'errore; <code>map_err</code> fa il contrario. Ricevono una closure, una funzione scritta sul posto come <code>|n| n * 2</code>, che vedrai in <a href="#lezione-iteratori">Iteratori e closure</a>.</p>
${snip(R`let doppio = "7".parse::<i32>().map(|n| n * 2);
let messaggio = "x".parse::<i32>().map_err(|e| format!("errore: {e}"));
println!("{:?} {:?}", doppio, messaggio);`, R`Ok(14) Err("errore: invalid digit found in string")`)}`)}
<p class="py"><b>Se vieni da Python</b>Non ci sono eccezioni né <code>try/except</code>. Un errore è un valore restituito come gli altri, e la possibilità di fallire è scritta nella firma: non può saltare fuori da tre funzioni più in basso senza che il codice lo dica. <code>?</code> è il modo esplicito e breve per lasciarlo risalire.</p>`,
example: `use std::num::ParseIntError;

fn somma_testi(a: &str, b: &str) -> Result<i32, ParseIntError> {
    let x: i32 = a.trim().parse()?;
    let y: i32 = b.trim().parse()?;
    Ok(x + y)
}

fn main() {
    match somma_testi("4", " 5 ") {
        Ok(n) => println!("somma: {n}"),
        Err(e) => println!("errore: {e}"),
    }
    match somma_testi("4", "cinque") {
        Ok(n) => println!("somma: {n}"),
        Err(e) => println!("errore: {e}"),
    }
}`,
drills: [
  { id: "result", title: "Restituire Ok o Err",
    task: `Completa <code>valida</code>: un'età negativa è un errore con il messaggio <code>età negativa</code>, altrimenti restituisce l'età convertita in <code>u32</code>. Deve stampare <code>Ok(30)</code> e poi <code>Err("età negativa")</code>.`,
    starter: `fn valida(eta: i32) -> Result<u32, String> {
    // TODO: Err con un messaggio se eta < 0, altrimenti Ok con l'età come u32
    Ok(0)
}

fn main() {
    println!("{:?}", valida(30));
    println!("{:?}", valida(-1));
}`,
    solution: `fn valida(eta: i32) -> Result<u32, String> {
    if eta < 0 {
        return Err(String::from("età negativa"));
    }
    Ok(eta as u32)
}

fn main() {
    println!("{:?}", valida(30));
    println!("{:?}", valida(-1));
}`,
    checks: [[/Err\s*\(/, "Restituisce un Err", "Per il caso sbagliato: Err(String::from(\"età negativa\"))."],
             [/Ok\s*\(\s*eta\s+as\s+u32\s*\)/, "Restituisce Ok(eta as u32)", "Nel caso buono converti con as: Ok(eta as u32)."]],
    out: `Ok(30)
Err("età negativa")` },
  { id: "punto", title: "Dal match al punto interrogativo",
    task: `<code>doppio</code> gestisce l'errore di <code>parse</code> con un <code>match</code> che lo restituisce subito. È esattamente ciò che fa <code>?</code>: sostituisci tutto il <code>match</code> con <code>testo.parse()?</code>. Il risultato non cambia: <code>Ok(42)</code> e poi <code>true</code>.`,
    starter: `use std::num::ParseIntError;

fn doppio(testo: &str) -> Result<i32, ParseIntError> {
    let n: i32 = match testo.parse() {
        Ok(v) => v,
        Err(e) => return Err(e),
    };
    Ok(n * 2)
}

fn main() {
    println!("{:?}", doppio("21"));
    println!("{}", doppio("ventuno").is_err());
}`,
    solution: `use std::num::ParseIntError;

fn doppio(testo: &str) -> Result<i32, ParseIntError> {
    let n: i32 = testo.parse()?;
    Ok(n * 2)
}

fn main() {
    println!("{:?}", doppio("21"));
    println!("{}", doppio("ventuno").is_err());
}`,
    checks: [[/parse\s*\(\s*\)\s*\?/, "Usa ?", "let n: i32 = testo.parse()?;"],
             [/^(?![\s\S]*\bmatch\b)/, "Niente match", "Con ? il match non serve più."]],
    out: `Ok(42)
true` },
],
task: `Ora un caso completo. Completa <code>preleva</code>, che fallisce se l'importo supera il saldo con il messaggio <code>Saldo insufficiente: mancano 20</code> (il numero è quanto manca, da comporre con <code>format!</code>), e <code>due_prelievi</code>, che usa <code>?</code> per fare due prelievi di fila.`,
starter: `fn preleva(saldo: u32, importo: u32) -> Result<u32, String> {
    // TODO: un Err con il messaggio se l'importo supera il saldo,
    //       altrimenti Ok con il saldo che resta
    Ok(saldo)
}

fn due_prelievi(saldo: u32, a: u32, b: u32) -> Result<u32, String> {
    // TODO: usa l'operatore ? per fare due prelievi di fila
    Ok(saldo)
}

fn main() {
    match due_prelievi(100, 30, 50) {
        Ok(s) => println!("Restano {s}"),
        Err(e) => println!("Errore: {e}"),
    }
    match due_prelievi(100, 30, 90) {
        Ok(s) => println!("Restano {s}"),
        Err(e) => println!("Errore: {e}"),
    }
}`,
solution: `fn preleva(saldo: u32, importo: u32) -> Result<u32, String> {
    if importo > saldo {
        return Err(format!("Saldo insufficiente: mancano {}", importo - saldo));
    }
    Ok(saldo - importo)
}

fn due_prelievi(saldo: u32, a: u32, b: u32) -> Result<u32, String> {
    let dopo_primo = preleva(saldo, a)?;
    let dopo_secondo = preleva(dopo_primo, b)?;
    Ok(dopo_secondo)
}

fn main() {
    match due_prelievi(100, 30, 50) {
        Ok(s) => println!("Restano {s}"),
        Err(e) => println!("Errore: {e}"),
    }
    match due_prelievi(100, 30, 90) {
        Ok(s) => println!("Restano {s}"),
        Err(e) => println!("Errore: {e}"),
    }
}`,
checks: [
 [/if\s+(importo\s*>\s*saldo|saldo\s*<\s*importo)/, "Controlla se il saldo basta", "if importo > saldo { … }"],
 [/Err\s*\(\s*format!/, "Restituisce Err con un messaggio", "Err(format!(\"Saldo insufficiente: mancano {}\", importo - saldo))"],
 [/Ok\s*\(\s*saldo\s*-\s*importo\s*\)/, "Restituisce Ok(saldo - importo)", "Nel caso valido: Ok(saldo - importo)."],
 [/preleva\s*\([^()]*\)\s*\?/, "Usa ? nel primo prelievo", "let dopo_primo = preleva(saldo, a)?; poi il secondo prelievo."]
],
out: `Restano 20
Errore: Saldo insufficiente: mancano 20`
},
{
id: "trait", title: "Trait", short: "comportamenti condivisi",
goals: ["definire un trait e implementarlo per tipi diversi", "scrivere una funzione che accetta qualunque tipo con un certo comportamento", "usare metodi di default", "implementare <code>Display</code>, leggendone la firma pezzo per pezzo"],
needs: ["struct", "enum"],
recap: ["Un trait è un elenco di metodi; <code>impl Trait for Tipo</code> li implementa per un tipo.", "Un metodo con un corpo nel trait è di default: si può tenere o sostituire.", "<code>fn f(x: &amp;impl Trait)</code> accetta ogni tipo che implementa il trait, e dentro puoi usare solo i suoi metodi.", "<code>Debug</code>, <code>Clone</code>, <code>PartialEq</code>… si ottengono con <code>derive</code>; <code>Display</code> lo scrivi tu.", "Puoi implementare un trait per un tipo solo se almeno uno dei due è tuo."],
theory: `<h3>Due tipi, lo stesso comportamento</h3>
<p>Immagina un libro e un film. Sono tipi diversi, con campi diversi, ma per entrambi vuoi poter ottenere una descrizione. Potresti scrivere un metodo <code>descrivi</code> in ciascuno, ma una funzione che voglia accettare «qualcosa che si sa descrivere» non avrebbe modo di dirlo. Un ${gl("trait")} dà un nome a quel comportamento: definisce un contratto che un tipo può implementare. In questa lezione ci concentriamo sui metodi, ma un trait può anche definire tipi e costanti associati, oppure non avere metodi, come <code>Copy</code>.</p>
${walk(R`trait Descrivibile {
    fn descrivi(&self) -> String;
}

struct Libro { titolo: String }
struct Film { titolo: String, anno: u32 }

impl Descrivibile for Libro {
    fn descrivi(&self) -> String {
        format!("il libro «{}»", self.titolo)
    }
}

impl Descrivibile for Film {
    fn descrivi(&self) -> String {
        format!("il film «{}» del {}", self.titolo, self.anno)
    }
}

fn main() {
    let l = Libro { titolo: String::from("Dune") };
    let f = Film { titolo: String::from("Alien"), anno: 1979 };
    println!("{}", l.descrivi());
    println!("{}", f.descrivi());
}`, R`il libro «Dune»
il film «Alien» del 1979`, [
 ["trait Descrivibile {", "Il trait elenca i metodi richiesti, con la firma e senza corpo."],
 ["impl Descrivibile for Libro {", "Un tipo dichiara di avere il comportamento, e deve implementare tutti i metodi richiesti."],
 ["impl Descrivibile for Film {", "Lo stesso metodo, con un corpo diverso: ogni tipo decide come descriversi."],
 ["l.descrivi()", "Si chiama come un metodo qualsiasi."],
])}
<h3>Funzioni che accettano un trait</h3>
<p>Il vantaggio arriva quando scrivi funzioni che accettano «qualsiasi tipo con questo comportamento». <code>fn annuncia(x: &amp;impl Descrivibile)</code> accetta un <code>&amp;Libro</code>, un <code>&amp;Film</code> o un riferimento a qualsiasi altro tipo che implementi il trait. Dentro puoi usare le operazioni garantite dal trait e dagli altri vincoli del tipo; non puoi fare affidamento sui metodi specifici di <code>Libro</code> o <code>Film</code>.</p>
${snip(R`trait Descrivibile {
    fn descrivi(&self) -> String;
}

struct Numero(i32);
struct Parola(String);

impl Descrivibile for Numero {
    fn descrivi(&self) -> String { format!("il numero {}", self.0) }
}
impl Descrivibile for Parola {
    fn descrivi(&self) -> String { format!("la parola {}", self.0) }
}

fn annuncia(x: &impl Descrivibile) {
    println!("Ecco {}", x.descrivi());
}

fn main() {
    annuncia(&Numero(7));
    annuncia(&Parola(String::from("ciao")));
}`, R`Ecco il numero 7
Ecco la parola ciao`)}
<p>Se passi un tipo che non implementa il trait, il programma non compila (errore E0277): il controllo avviene prima dell'esecuzione. <code>&amp;impl Descrivibile</code> è un'abbreviazione della forma generica che vedrai nella prossima lezione, e lì vedrai anche come tenere tipi diversi nella stessa lista.</p>
<h3>Metodi di default</h3>
<p>Un trait può anche fornire metodi già pronti, con un'implementazione di default che usa gli altri metodi. Chi implementa il trait può tenerla o sostituirla.</p>
${snip(R`trait Saluto {
    fn nome(&self) -> String;              // richiesto
    fn saluta(&self) -> String {           // di default
        format!("Ciao, sono {}", self.nome())
    }
}

struct Ada;
struct Bob;

impl Saluto for Ada {
    fn nome(&self) -> String { String::from("Ada") }
}
impl Saluto for Bob {
    fn nome(&self) -> String { String::from("Bob") }
    fn saluta(&self) -> String { String::from("Ehi!") } // sostituito
}

fn main() {
    println!("{} / {}", Ada.saluta(), Bob.saluta());
}`, R`Ciao, sono Ada / Ehi!`)}
<h3>I trait della libreria standard</h3>
<p>Molto di ciò che hai già usato è fatto di trait. <code>Debug</code> permette <code>{:?}</code>, <code>Display</code> permette <code>{}</code>, <code>Clone</code> dà <code>.clone()</code>, <code>PartialEq</code> permette <code>==</code>, <code>PartialOrd</code> permette <code>&lt;</code>. Molti si ottengono gratis con <code>#[derive(...)]</code>; <code>Display</code> no, perché decidere come un valore si presenta all'utente è una scelta tua. La firma da scrivere sembra complicata, ma è sempre la stessa:</p>
${walk(R`use std::fmt;

#[derive(Debug, Clone, PartialEq)]
struct Punto { x: i32, y: i32 }

impl fmt::Display for Punto {
    fn fmt(&self, f: &mut fmt::Formatter) -> fmt::Result {
        write!(f, "({}, {})", self.x, self.y)
    }
}

fn main() {
    let p = Punto { x: 3, y: -1 };
    let q = p.clone();
    println!("{p} {:?} {}", q, p == q);
}`, R`(3, -1) Punto { x: 3, y: -1 } true`, [
 ["use std::fmt;", "Il modulo della libreria standard che contiene tutto ciò che serve alla formattazione."],
 ["impl fmt::Display for Punto", "Implementiamo il trait <code>Display</code>, che sta nel modulo <code>fmt</code>."],
 ["fn fmt(&self, f: &mut fmt::Formatter)", "L'unico metodo richiesto. Legge il punto (<code>&amp;self</code>) e riceve <code>f</code>, la destinazione in cui scrivere il testo: un prestito esclusivo, perché ci si scrive dentro."],
 ["-> fmt::Result", "Scrivere può fallire (se la destinazione non accetta testo), quindi restituisce un risultato: successo o errore."],
 [`write!(f, "({}, {})", self.x, self.y)`, "Come <code>format!</code>, ma scrive dentro <code>f</code> e restituisce proprio quel risultato. Senza <code>;</code>: è il valore restituito."],
])}
<p>Senza l'<code>impl Display</code>, <code>println!("{p}")</code> non compilerebbe: il compilatore direbbe che <code>Punto</code> non implementa <code>Display</code> (errore E0277), e ti suggerirebbe <code>{:?}</code>.</p>
<p>Una regola limita cosa puoi implementare: puoi scrivere <code>impl Trait for Tipo</code> solo se il trait o il tipo sono definiti nel tuo codice. Puoi implementare <code>Display</code> per il tuo <code>Punto</code>, o un tuo trait per <code>i32</code>, ma non <code>Display</code> per <code>Vec</code>.</p>
<p class="py"><b>Se vieni da Python</b>Python usa il <em>duck typing</em>: se un oggetto ha il metodo giusto, funziona, e se non ce l'ha lo scopri durante l'esecuzione. Un trait è più simile a un <code>Protocol</code> o a una classe astratta, ma controllato dal compilatore: non puoi passare a una funzione un tipo che non implementa il trait richiesto. E <code>Display</code> corrisponde a <code>__str__</code>, <code>Debug</code> a <code>__repr__</code>.</p>`,
example: `trait Verso {
    fn nome(&self) -> String;
    fn verso(&self) -> String;
    fn presentati(&self) -> String {
        format!("{} fa {}", self.nome(), self.verso())
    }
}

struct Cane;
struct Gatto {
    nome: String,
}

impl Verso for Cane {
    fn nome(&self) -> String { String::from("Il cane") }
    fn verso(&self) -> String { String::from("bau") }
}

impl Verso for Gatto {
    fn nome(&self) -> String { self.nome.clone() }
    fn verso(&self) -> String { String::from("miao") }
}

fn annuncia(a: &impl Verso) {
    println!("{}", a.presentati());
}

fn main() {
    annuncia(&Cane);
    annuncia(&Gatto { nome: String::from("Micio") });
}`,
drills: [
  { id: "impl", title: "Implementare un trait",
    task: `Implementa <code>Verso</code> per <code>Cane</code> (fa <code>bau</code>) e per <code>Gatto</code> (fa <code>miao</code>). Deve stampare <code>bau</code> e poi <code>miao</code>.`,
    starter: `trait Verso {
    fn verso(&self) -> String;
}

struct Cane;
struct Gatto;

// TODO: impl Verso for Cane
// TODO: impl Verso for Gatto

fn main() {
    println!("{}", Cane.verso());
    println!("{}", Gatto.verso());
}`,
    solution: `trait Verso {
    fn verso(&self) -> String;
}

struct Cane;
struct Gatto;

impl Verso for Cane {
    fn verso(&self) -> String {
        String::from("bau")
    }
}

impl Verso for Gatto {
    fn verso(&self) -> String {
        String::from("miao")
    }
}

fn main() {
    println!("{}", Cane.verso());
    println!("{}", Gatto.verso());
}`,
    checks: [[/impl\s+Verso\s+for\s+Cane/, "Verso per Cane", "impl Verso for Cane { fn verso(&self) -> String { … } }"],
             [/impl\s+Verso\s+for\s+Gatto/, "Verso per Gatto", "Un secondo blocco impl, per Gatto."]],
    out: `bau
miao` },
  { id: "parametro", title: "Una funzione per tutti",
    task: `Scrivi <code>fai_parlare</code>, che accetta un riferimento a qualunque tipo che implementi <code>Verso</code> e stampa <code>Sento: …</code> con il suo verso. Deve stampare <code>Sento: bau</code> e poi <code>Sento: miao</code>.`,
    starter: `trait Verso {
    fn verso(&self) -> String;
}

struct Cane;
struct Gatto;

impl Verso for Cane {
    fn verso(&self) -> String { String::from("bau") }
}
impl Verso for Gatto {
    fn verso(&self) -> String { String::from("miao") }
}

// TODO: fn fai_parlare, che accetta qualunque tipo con il trait Verso

fn main() {
    fai_parlare(&Cane);
    fai_parlare(&Gatto);
}`,
    solution: `trait Verso {
    fn verso(&self) -> String;
}

struct Cane;
struct Gatto;

impl Verso for Cane {
    fn verso(&self) -> String { String::from("bau") }
}
impl Verso for Gatto {
    fn verso(&self) -> String { String::from("miao") }
}

fn fai_parlare(a: &impl Verso) {
    println!("Sento: {}", a.verso());
}

fn main() {
    fai_parlare(&Cane);
    fai_parlare(&Gatto);
}`,
    checks: [[/fn\s+fai_parlare\s*(<\s*\w+\s*:\s*Verso\s*>)?\s*\(\s*\w+\s*:\s*&\s*(impl\s+Verso|\w+)\s*\)/, "fai_parlare accetta &impl Verso", "fn fai_parlare(a: &impl Verso) { … }"]],
    out: `Sento: bau
Sento: miao` },
],
task: `Ora tutto insieme: implementa <code>Display</code> per <code>Punto</code> in modo che stampi <code>(3, -1)</code>, poi implementa il trait <code>Area</code> per <code>Quadrato</code> (lato per lato) e <code>Cerchio</code> (3.14 per raggio per raggio).`,
starter: `use std::fmt;

struct Punto {
    x: i32,
    y: i32,
}

// TODO: implementa fmt::Display per Punto così che stampi "(x, y)"
// impl fmt::Display for Punto {
//     fn fmt(&self, f: &mut fmt::Formatter) -> fmt::Result {
//         ...
//     }
// }

trait Area {
    fn area(&self) -> f64;
}

struct Quadrato { lato: f64 }
struct Cerchio { raggio: f64 }

// TODO: implementa Area per Quadrato
// TODO: implementa Area per Cerchio

fn stampa_area(f: &impl Area) {
    println!("area = {}", f.area());
}

fn main() {
    let p = Punto { x: 3, y: -1 };
    println!("Il punto è {p}");
    stampa_area(&Quadrato { lato: 2.0 });
    stampa_area(&Cerchio { raggio: 1.0 });
}`,
solution: `use std::fmt;

struct Punto {
    x: i32,
    y: i32,
}

impl fmt::Display for Punto {
    fn fmt(&self, f: &mut fmt::Formatter) -> fmt::Result {
        write!(f, "({}, {})", self.x, self.y)
    }
}

trait Area {
    fn area(&self) -> f64;
}

struct Quadrato { lato: f64 }
struct Cerchio { raggio: f64 }

impl Area for Quadrato {
    fn area(&self) -> f64 {
        self.lato * self.lato
    }
}

impl Area for Cerchio {
    fn area(&self) -> f64 {
        3.14 * self.raggio * self.raggio
    }
}

fn stampa_area(f: &impl Area) {
    println!("area = {}", f.area());
}

fn main() {
    let p = Punto { x: 3, y: -1 };
    println!("Il punto è {p}");
    stampa_area(&Quadrato { lato: 2.0 });
    stampa_area(&Cerchio { raggio: 1.0 });
}`,
checks: [
 [/impl\s+(fmt::|std::fmt::)?Display\s+for\s+Punto/, "Display implementato per Punto", "Togli i // dal blocco impl fmt::Display for Punto e completalo."],
 [/write!\s*\(\s*f\s*,\s*"\(\{\}, \{\}\)"|write!\s*\(\s*f\s*,\s*"\(\{\s*self/, "write! con il formato (x, y)", "write!(f, \"({}, {})\", self.x, self.y)"],
 [/impl\s+Area\s+for\s+Quadrato/, "Area per Quadrato", "impl Area for Quadrato { fn area(&self) -> f64 { … } }"],
 [/impl\s+Area\s+for\s+Cerchio/, "Area per Cerchio", "impl Area for Cerchio { fn area(&self) -> f64 { … } }"],
 [/self\s*\.\s*lato[\s\S]*self\s*\.\s*raggio|self\s*\.\s*raggio[\s\S]*self\s*\.\s*lato/, "Usa i campi con self", "Dentro i metodi leggi i campi con self.lato e self.raggio."]
],
out: `Il punto è (3, -1)
area = 4
area = 3.14`
},
{
id: "generics", title: "Generics", short: "tipi parametrici e trait bound",
goals: ["passare da una funzione concreta a una generica", "capire cosa si può fare con <code>T</code> senza bound e come i bound lo estendono", "leggere <code>impl&lt;T: Trait&gt; Tipo&lt;T&gt;</code> e il pattern <code>&amp;x</code>", "scegliere tra <code>impl Trait</code> (statico) e <code>dyn Trait</code> (dinamico)"],
needs: ["trait", "collezioni"],
recap: ["<code>fn f&lt;T&gt;(…)</code>: <code>T</code> è un tipo da scegliere a ogni chiamata.", "Senza bound, con un <code>T</code> puoi solo spostarlo, prestarlo, restituirlo o metterlo in una struttura; ogni altra operazione richiede un trait bound (E0369 se manca).", "<code>&amp;[T]</code> è una slice: accetta array e <code>Vec</code>.", "<code>for &amp;x in v</code> scompone il riferimento: <code>x</code> è una copia del valore.", "<code>impl Trait</code> e generics: il compilatore genera una versione per tipo. <code>dyn Trait</code>: un tipo solo, il metodo si sceglie durante l'esecuzione."],
theory: `<h3>Dal concreto al generico</h3>
<p>Ecco una funzione che restituisce l'ultimo elemento di una lista di interi. Il parametro <code>&amp;[i32]</code> è una ${gl("slice")}: una vista su una sequenza di elementi consecutivi, che accetta sia un array sia un <code>Vec</code> prestati.</p>
${snip(R`fn ultimo_i32(v: &[i32]) -> &i32 {
    &v[v.len() - 1]
}

fn main() {
    println!("{}", ultimo_i32(&[3, 1, 2]));
    println!("{}", ultimo_i32(&vec![7, 8]));
}`, R`2
8`)}
<p>Per una lista di testi o di caratteri il corpo potrebbe essere identico: cambierebbe solo il tipo. I ${gl("generics")} permettono di scriverla una volta sola, sostituendo <code>i32</code> con un parametro di tipo, <code>T</code>, dichiarato tra parentesi angolari dopo il nome. A ogni chiamata il compilatore deduce che cosa è <code>T</code>.</p>
${snip(R`fn ultimo<T>(v: &[T]) -> &T {
    &v[v.len() - 1]
}

fn main() {
    println!("{}", ultimo(&[3, 1, 2]));     // T = i32
    println!("{}", ultimo(&vec!["a", "b"])); // T = &str
    println!("{}", ultimo(&['x', 'y']));    // T = char
}`, R`2
b
y`)}
<p>Li usi già da tempo: <code>Vec&lt;T&gt;</code>, <code>Option&lt;T&gt;</code>, <code>Result&lt;T, E&gt;</code> e <code>HashMap&lt;K, V&gt;</code> sono tipi generici. (Attenzione: con una lista vuota <code>ultimo</code> va in panic; una versione sicura restituirebbe un <code>Option&lt;&amp;T&gt;</code>.)</p>
<h3>Trait bound: cosa deve saper fare T</h3>
<p>Dentro una funzione generica puoi fare con <code>T</code> solo ciò che vale per <strong>tutti</strong> i tipi possibili: spostarlo, prestarlo, restituirlo, metterlo in una struttura. Confrontare, sommare, stampare o copiare un valore sono capacità che non tutti i tipi hanno, e vanno chieste con un ${gl("bound")}: per confrontare con <code>&gt;</code>, <code>T</code> deve implementare <code>PartialOrd</code>; per stampare con <code>{}</code>, <code>Display</code>; per copiare, <code>Copy</code>. Senza, il compilatore rifiuta il codice:</p>
${snipErr("E0369", R`fn maggiore<T>(a: T, b: T) -> T {
    if a > b { a } else { b } // error[E0369]: T potrebbe non essere confrontabile
}

fn main() {
    println!("{}", maggiore(3, 7));
}`)}
<p>Si aggiungono dopo il nome del parametro, <code>&lt;T: PartialOrd&gt;</code>, e si combinano con <code>+</code>. Quando diventano lunghi si spostano in una clausola <code>where</code> dopo la firma, più leggibile.</p>
${snip(R`use std::fmt::Display;

fn maggiore<T: PartialOrd>(a: T, b: T) -> T {
    if a > b { a } else { b }
}

fn stampa_maggiore<T>(a: T, b: T)
where
    T: PartialOrd + Display + Copy,
{
    println!("tra {a} e {b} vince {}", maggiore(a, b));
}

fn main() {
    println!("{}", maggiore(3, 7));
    println!("{}", maggiore("mela", "pera")); // le stringhe si confrontano in ordine alfabetico
    stampa_maggiore(2.5, 1.5);
}`, R`7
pera
tra 2.5 e 1.5 vince 2.5`)}
<h3>Il pattern &amp;x</h3>
<p>Scorrendo una slice con <code>for x in v</code>, <code>x</code> è un riferimento, <code>&amp;T</code>. Se scrivi <code>for &amp;x in v</code>, la <code>&amp;</code> non crea un prestito: è un ${gl("pattern")} che scompone il riferimento, e <code>x</code> diventa il valore stesso, copiato. Si può fare solo se <code>T</code> è <code>Copy</code>, per questo serve il bound.</p>
${snip(R`fn somma<T: Copy + std::ops::Add<Output = T>>(v: &[T], zero: T) -> T {
    let mut totale = zero;
    for &x in v {        // x: T, non &T
        totale = totale + x;
    }
    totale
}

fn main() {
    println!("{} {}", somma(&[1, 2, 3], 0), somma(&[0.5, 0.25], 0.0));
}`, R`6 0.75`)}
<p>Il bound <code>std::ops::Add&lt;Output = T&gt;</code> chiede che due <code>T</code> si possano sommare dando un <code>T</code>: è il trait che sta dietro all'operatore <code>+</code>.</p>
<h3>Struct generiche e impl</h3>
<p>Anche una struct può avere parametri di tipo: <code>struct Coppia&lt;T&gt; { a: T, b: T }</code>. I metodi vanno in un blocco che va letto in due parti: <code>impl&lt;T: PartialOrd&gt; Coppia&lt;T&gt;</code>. La prima, <code>impl&lt;T: PartialOrd&gt;</code>, dichiara un parametro <code>T</code> con il suo bound; la seconda, <code>Coppia&lt;T&gt;</code>, dice per quale tipo stai scrivendo i metodi. Insieme: «questi metodi valgono per ogni <code>Coppia&lt;T&gt;</code> in cui <code>T</code> è confrontabile». Una coppia di valori non confrontabili semplicemente non li ha.</p>
${snip(R`struct Coppia<T> {
    a: T,
    b: T,
}

impl<T: PartialOrd> Coppia<T> {
    fn minore(&self) -> &T {
        if self.a <= self.b { &self.a } else { &self.b }
    }
}

fn main() {
    let c = Coppia { a: 4, b: 9 };
    println!("{}", c.minore());
}`, R`4`)}
<p>Quando il compilatore non riesce a dedurre <code>T</code>, glielo dici con la sintassi chiamata <em>turbofish</em>: <code>"5".parse::&lt;i32&gt;()</code>, <code>Vec::&lt;u8&gt;::new()</code>.</p>
<h3>Statico o dinamico: impl Trait e dyn Trait</h3>
<p>Per una funzione generica, o con un parametro <code>&amp;impl Trait</code>, il compilatore genera una versione specializzata per ogni tipo con cui la usi davvero (si chiama <em>monomorfizzazione</em>): <code>maggiore(3, 7)</code> e <code>maggiore("mela", "pera")</code> diventano due funzioni distinte. Quale funzione chiamare è deciso durante la compilazione, quindi non c'è un costo obbligatorio in più durante l'esecuzione, e il compilatore può ottimizzarle come codice scritto a mano. Il prezzo è pagato in tempo di compilazione e dimensione dell'eseguibile.</p>
<p>Questo però richiede che il tipo sia noto in ogni punto. Un <code>Vec</code> contiene elementi tutti dello stesso tipo e della stessa dimensione: per tenere insieme un quadrato e un cerchio serve un solo tipo che li rappresenti entrambi. È il <strong>trait object</strong>, <code>Box&lt;dyn Area&gt;</code>:</p>
<ul><li><code>Box</code> mette il valore nello heap e ne possiede la memoria; sullo stack resta un puntatore.</li>
<li><code>dyn Area</code> dice che il tipo vero è sconosciuto al compilatore, salvo che implementa <code>Area</code>. Per questo il puntatore è «largo»: due indirizzi, uno ai dati e uno a una tabella con i metodi di quel tipo, la <em>vtable</em>.</li>
<li>Chiamando <code>f.area()</code>, il programma cerca il metodo nella vtable durante l'esecuzione: un passaggio in più, e meno possibilità di ottimizzare, in cambio della flessibilità.</li></ul>
<table><tr><th>Sullo stack, per ogni elemento</th><th>Nello heap</th></tr>
<tr><td>puntatore ai dati → </td><td>il <code>Quadrato</code> o il <code>Cerchio</code></td></tr>
<tr><td>puntatore alla vtable → </td><td>tabella con <code>area</code> di quel tipo (sta nel programma, non nello heap)</td></tr></table>
${snip(R`trait Area {
    fn area(&self) -> f64;
}

struct Quadrato { lato: f64 }
struct Cerchio { raggio: f64 }

impl Area for Quadrato {
    fn area(&self) -> f64 { self.lato * self.lato }
}
impl Area for Cerchio {
    fn area(&self) -> f64 { 3.14 * self.raggio * self.raggio }
}

fn main() {
    let forme: Vec<Box<dyn Area>> = vec![
        Box::new(Quadrato { lato: 2.0 }),
        Box::new(Cerchio { raggio: 1.0 }),
    ];
    for f in &forme {
        println!("{}", f.area()); // il metodo si sceglie durante l'esecuzione
    }
}`, R`4
3.14`)}
<p>Non tutti i trait si possono usare con <code>dyn</code>: servono trait i cui metodi si possano chiamare senza conoscere il tipo vero (per esempio, niente metodi che restituiscono <code>Self</code>). Il compilatore te lo dice se non è così.</p>
<p class="py"><b>Se vieni da Python</b>In Python una funzione accetta qualsiasi cosa, e i type hint come <code>list[T]</code> sono solo indicazioni per gli strumenti. In Rust i generics sono controllati: la funzione dichiara cosa le serve da <code>T</code>, e ogni chiamata viene verificata. Una lista Python di oggetti diversi somiglia a un <code>Vec&lt;Box&lt;dyn Trait&gt;&gt;</code>, ma qui il trait comune va dichiarato.</p>`,
example: `use std::fmt::Display;

fn primo<T>(v: &[T]) -> &T {
    &v[0]
}

fn stampa_tutti<T: Display>(v: &[T]) {
    for x in v {
        print!("[{x}] ");
    }
    println!();
}

struct Scatola<T> {
    contenuto: T,
}

impl<T: Display> Scatola<T> {
    fn descrivi(&self) -> String {
        format!("una scatola con {}", self.contenuto)
    }
}

fn main() {
    println!("{}", primo(&[3, 1, 2]));
    println!("{}", primo(&vec!["a", "b"]));
    stampa_tutti(&[1.5, 2.5]);
    let s = Scatola { contenuto: 42 };
    println!("{}", s.descrivi());
}`,
drills: [
  { id: "generica", title: "Da i32 a T",
    task: `<code>primo_i32</code> funziona solo con gli interi, ma <code>main</code> la usa anche con dei caratteri e non compila. Rendila generica: chiamala <code>primo</code>, con un parametro di tipo <code>T</code> al posto di <code>i32</code>. Deve stampare <code>3</code> e poi <code>x</code>.`,
    starter: `fn primo_i32(v: &[i32]) -> &i32 {
    &v[0]
}

fn main() {
    println!("{}", primo_i32(&[3, 1, 2]));
    println!("{}", primo_i32(&['x', 'y']));
}`,
    solution: `fn primo<T>(v: &[T]) -> &T {
    &v[0]
}

fn main() {
    println!("{}", primo(&[3, 1, 2]));
    println!("{}", primo(&['x', 'y']));
}`,
    checks: [[/fn\s+primo\s*<\s*T\s*>\s*\(\s*v\s*:\s*&\s*\[\s*T\s*\]\s*\)\s*->\s*&\s*T/, "primo è generica", "fn primo<T>(v: &[T]) -> &T, e nelle chiamate usa primo."]],
    out: `3
x` },
  { id: "bound", title: "Il bound che manca",
    task: `<code>minore</code> non compila (E0369): con un <code>T</code> qualsiasi non si può usare <code>&lt;</code>. Aggiungi il trait bound che permette il confronto. Deve stampare <code>2</code> e poi <code>mela</code>.`,
    starter: `fn minore<T>(a: T, b: T) -> T {
    if a < b { a } else { b }
}

fn main() {
    println!("{}", minore(5, 2));
    println!("{}", minore("pera", "mela"));
}`,
    solution: `fn minore<T: PartialOrd>(a: T, b: T) -> T {
    if a < b { a } else { b }
}

fn main() {
    println!("{}", minore(5, 2));
    println!("{}", minore("pera", "mela"));
}`,
    checks: [[/fn\s+minore\s*<\s*T\s*:\s*PartialOrd\s*>|where[\s\S]*T\s*:\s*PartialOrd/, "T: PartialOrd", "Il trait che permette < e > è PartialOrd: fn minore<T: PartialOrd>(…)."]],
    out: `2
mela` },
],
task: `Ora una funzione generica completa: scrivi <code>massimo</code>, che trova il valore più grande in una slice di qualunque tipo confrontabile e copiabile (puoi supporre che la slice non sia vuota), e il metodo <code>maggiore</code> della struct generica <code>Coppia</code>, che restituisce un riferimento al maggiore dei due valori.`,
starter: `use std::fmt::Display;

// TODO: fn massimo, generica su T, che riceve una slice &[T] e restituisce un T

struct Coppia<T> {
    a: T,
    b: T,
}

impl<T: PartialOrd + Display> Coppia<T> {
    // TODO: fn maggiore(&self) -> &T
}

fn main() {
    println!("{}", massimo(&[4, 9, 2]));
    println!("{}", massimo(&[1.5, -3.0, 0.5]));
    println!("{}", massimo(&['r', 'u', 's', 't']));
    let c = Coppia { a: "mela", b: "pera" };
    println!("maggiore: {}", c.maggiore());
}`,
solution: `use std::fmt::Display;

fn massimo<T: PartialOrd + Copy>(v: &[T]) -> T {
    let mut max = v[0];
    for &x in v {
        if x > max {
            max = x;
        }
    }
    max
}

struct Coppia<T> {
    a: T,
    b: T,
}

impl<T: PartialOrd + Display> Coppia<T> {
    fn maggiore(&self) -> &T {
        if self.a >= self.b { &self.a } else { &self.b }
    }
}

fn main() {
    println!("{}", massimo(&[4, 9, 2]));
    println!("{}", massimo(&[1.5, -3.0, 0.5]));
    println!("{}", massimo(&['r', 'u', 's', 't']));
    let c = Coppia { a: "mela", b: "pera" };
    println!("maggiore: {}", c.maggiore());
}`,
checks: [
 [/fn\s+massimo\s*<\s*T\b[^>]*>\s*\(\s*\w+\s*:\s*&\s*\[\s*T\s*\]\s*\)\s*->\s*&?\s*T\b/, "massimo è generica su T", "fn massimo<T: PartialOrd + Copy>(v: &[T]) -> T"],
 [/fn\s+massimo\s*<\s*T\s*:[^>]*PartialOrd|fn\s+massimo[^{]*\bwhere\b[^{]*PartialOrd/, "T ha il bound PartialOrd", "Per usare > su due T serve il bound: <T: PartialOrd + Copy>."],
 [/fn\s+maggiore\s*\(\s*&\s*self\s*\)\s*->\s*&\s*T\b/, "maggiore restituisce &T", "fn maggiore(&self) -> &T { … }"]
],
out: `9
1.5
u
maggiore: pera`
},
{
id: "lifetimes", title: "Lifetimes", short: "quanto vive un riferimento",
sim: ["dangling"],
goals: ["spiegare cos'è un riferimento pendente e perché Rust lo rifiuta", "annotare una firma quando il risultato dipende da più riferimenti", "capire che le annotazioni descrivono relazioni e non allungano la vita dei dati", "scrivere una struct che contiene riferimenti, e il suo blocco <code>impl</code>"],
needs: ["prestiti", "generics"],
recap: ["Un riferimento non può essere usato dopo che il suo valore è stato distrutto (E0597).", "Quando una funzione restituisce un riferimento e ne riceve più d'uno, la firma deve dire da quali dipende (E0106).", "<code>&lt;'a&gt;</code> lega riferimenti: il risultato si può usare solo dove sono validi tutti quelli con <code>'a</code>.", "Le annotazioni non cambiano quanto vivono i dati: le controlla il compilatore.", "Una struct con riferimenti ha bisogno di <code>&lt;'a&gt;</code>, e così il suo <code>impl&lt;'a&gt;</code>."],
theory: `<h3>Il problema: riferimenti pendenti</h3>
<p>Un riferimento è valido solo finché esiste il valore a cui punta. Se il valore viene distrutto prima, il riferimento diventa <em>pendente</em> (dangling): punta a memoria che non contiene più quel dato. Rust lo impedisce durante la compilazione (lo scenario «Dangling» del simulatore lo mostra passo per passo):</p>
${snipErr("E0597", R`let r;
{
    let x = 5;
    r = &x;       // error[E0597]: x non vive abbastanza
}                 // qui x viene distrutta
println!("{r}");  // ma r la userebbe ancora`)}
<p>Ogni riferimento ha una ${gl("lifetime")}: una relazione di validità analizzata dal compilatore. Negli esempi semplici puoi immaginarla come la regione in cui il riferimento è necessario, spesso fino all'ultimo uso. Il borrow checker controlla che quel tratto stia tutto dentro la vita del valore a cui punta.</p>
<h3>Quando servono le annotazioni</h3>
<p>Dentro una funzione il compilatore vede tutto e non ha bisogno di aiuto. Il problema nasce ai confini: quando una funzione riceve dei riferimenti e ne restituisce uno, chi la chiama deve sapere da quale dipende il risultato, perché è quello che deve restare vivo. La firma deve dirlo.</p>
${snipErr("E0106", R`fn piu_lunga(x: &str, y: &str) -> &str { // error[E0106]: il risultato viene da x o da y?
    if x.len() >= y.len() { x } else { y }
}

fn main() {
    println!("{}", piu_lunga("ab", "c"));
}`)}
<p>Lo dici con un parametro di lifetime, un nome che comincia con l'apostrofo, dichiarato tra le parentesi angolari come un generic. Confronta due funzioni che ricevono due testi:</p>
${snip(R`// Restituisce sempre il primo: il risultato dipende solo da x.
fn primo<'a>(x: &'a str, y: &str) -> &'a str {
    println!("ignoro {y}");
    x
}

// Può restituire l'uno o l'altro: il risultato dipende da entrambi.
fn piu_lunga<'a>(x: &'a str, y: &'a str) -> &'a str {
    if x.len() >= y.len() { x } else { y }
}

fn main() {
    let a = String::from("ownership");
    let risultato;
    {
        let b = String::from("borrow");
        risultato = primo(&a, &b); // va bene: il risultato dipende solo da a
        println!("{}", piu_lunga(&a, &b)); // va bene: usato mentre a e b sono vivi
    }
    println!("{risultato}"); // a è ancora viva
}`, R`ignoro borrow
ownership
ownership`)}
<p>In <code>primo</code>, <code>'a</code> lega solo <code>x</code> e il risultato: chi chiama sa che il risultato resta valido finché è valido il primo argomento, e il secondo può sparire prima. In <code>piu_lunga</code>, <code>'a</code> lega tutti e tre: il compilatore cerca un tratto di programma in cui <em>entrambi</em> gli argomenti siano validi, e il risultato si può usare solo lì dentro. Se lo usi dopo che uno dei due è stato distrutto, rifiuta il codice:</p>
${snipErr("E0597", R`fn piu_lunga<'a>(x: &'a str, y: &'a str) -> &'a str {
    if x.len() >= y.len() { x } else { y }
}

fn main() {
    let a = String::from("ownership");
    let risultato;
    {
        let b = String::from("borrow");
        risultato = piu_lunga(&a, &b); // error[E0597]: b non vive abbastanza
    }
    println!("{risultato}"); // b qui non esiste più
}`)}
<p>Nota che in questa esecuzione il risultato sarebbe <code>a</code>, che è ancora viva: ma il compilatore non esegue il programma, controlla la firma, e la firma dice che il risultato può venire da <code>b</code>. Le annotazioni non cambiano quanto vivono i valori e non sono un timer: descrivono le relazioni tra i riferimenti, e il compilatore controlla che il codice le rispetti, sia dentro la funzione sia in ogni chiamata.</p>
<h3>Le regole di elisione</h3>
<p>Nella maggior parte delle firme le lifetime non si scrivono perché il compilatore applica tre regole fisse. Ogni parametro riferimento riceve una sua lifetime. Se c'è un solo parametro riferimento, il risultato prende la sua. Se uno dei parametri è <code>&amp;self</code> o <code>&amp;mut self</code>, il risultato prende quella di <code>self</code>. Solo quando le regole non bastano, come in <code>piu_lunga</code>, devi scriverle tu.</p>
${snip(R`fn prima_parola(s: &str) -> &str { // un solo riferimento: nessuna annotazione
    s.split(' ').next().unwrap_or("")
}

fn main() {
    println!("{}", prima_parola("ciao mondo"));
}`, R`ciao`)}
<h3>Struct con riferimenti</h3>
<p>Una struct che contiene un riferimento deve dichiararne la lifetime: <code>struct Estratto&lt;'a&gt; { testo: &amp;'a str }</code> dice che un <code>Estratto</code> non può sopravvivere al testo da cui è preso. Il blocco <code>impl</code> si legge come quello delle struct generiche: <code>impl&lt;'a&gt; Estratto&lt;'a&gt;</code> dichiara la lifetime <code>'a</code> e poi dice per quale tipo sono i metodi.</p>
${snip(R`struct Estratto<'a> {
    testo: &'a str,
}

impl<'a> Estratto<'a> {
    fn lunghezza(&self) -> usize {
        self.testo.len()
    }
}

fn main() {
    let libro = String::from("C'era una volta");
    let e = Estratto { testo: &libro[0..5] }; // i primi 5 byte
    println!("{} ({})", e.testo, e.lunghezza());
}`, R`C'era (5)`)}
<p><code>&amp;libro[0..5]</code> è una slice di testo: i byte dalla posizione 0 alla 5 esclusa (gli indici devono essere confini validi di valori scalari UTF-8). Spesso è più semplice far possedere i dati alla struct, con una <code>String</code> invece di un <code>&amp;str</code>: la regola pratica è usare riferimenti nelle struct solo quando servono davvero.</p>
<h3>'static</h3>
<p><code>&amp;'static str</code> è un riferimento valido per tutto il programma, come i letterali stringa, scritti direttamente nell'eseguibile. Quando un errore suggerisce di aggiungere <code>'static</code>, di solito non è la correzione giusta: il problema vero è che un riferimento vive troppo a lungo, e conviene restituire un valore posseduto. (Incontrerai anche <code>T: 'static</code> come bound di un generico: è un'altra cosa, e significa che <code>T</code> non contiene riferimenti a dati di durata limitata, per esempio perché possiede tutto ciò che contiene.)</p>
<p class="py"><b>Se vieni da Python</b>CPython, l'interprete più diffuso, tiene in vita un oggetto finché qualcuno lo riferisce, contando i riferimenti durante l'esecuzione. Il borrow checker di Rust non conta niente: dimostra in compilazione che nessun riferimento sopravvive al suo valore, e le lifetime sono il linguaggio di quella dimostrazione. Il conteggio dei riferimenti in Rust esiste, ma solo se lo chiedi, con <code>Rc</code> e <code>Arc</code>.</p>`,
example: `fn piu_lunga<'a>(x: &'a str, y: &'a str) -> &'a str {
    if x.len() >= y.len() { x } else { y }
}

fn main() {
    let a = String::from("ownership");
    {
        let b = String::from("borrow");
        let risultato = piu_lunga(&a, &b);
        println!("la più lunga è {risultato}"); // a e b sono vive: ok
    }
    let saluto: &'static str = "dura quanto il programma";
    println!("{saluto}");
}`,
drills: [
  { id: "pendente", title: "Un riferimento che sopravvive",
    task: `Il programma non compila (E0597): <code>x</code> viene distrutta alla fine del blocco, ma <code>r</code> la userebbe dopo. Sposta la dichiarazione di <code>x</code> in modo che viva abbastanza, lasciando <code>r</code> un riferimento. Deve stampare <code>5</code>.`,
    starter: `fn main() {
    let r;
    {
        let x = 5;
        r = &x;
    }
    println!("{r}");
}`,
    solution: `fn main() {
    let x = 5;
    let r;
    {
        r = &x;
    }
    println!("{r}");
}`,
    checks: [[/r\s*=\s*&\s*x/, "r resta un riferimento a x", "Non copiare il valore: il punto è far vivere x più a lungo di r."],
             [/let\s+x\s*=\s*5\s*;[^{}]*\{/, "x è dichiarata fuori dal blocco", "Porta let x = 5; prima del blocco interno."]],
    out: `5` },
  { id: "dipendenza", title: "Da quale riferimento dipende?",
    task: `<code>primo</code> non compila (E0106): la firma non dice da quale parametro viene il risultato. Annotala con <code>'a</code>, ma attenzione: in <code>main</code> il secondo argomento sparisce prima che il risultato venga usato. Lega a <code>'a</code> solo ciò che serve. Deve stampare <code>ignoro sparisce</code> e poi <code>resta</code>.`,
    starter: `fn primo(x: &str, y: &str) -> &str {
    println!("ignoro {y}");
    x
}

fn main() {
    let a = String::from("resta");
    let risultato;
    {
        let b = String::from("sparisce");
        risultato = primo(&a, &b);
    }
    println!("{risultato}");
}`,
    solution: `fn primo<'a>(x: &'a str, y: &str) -> &'a str {
    println!("ignoro {y}");
    x
}

fn main() {
    let a = String::from("resta");
    let risultato;
    {
        let b = String::from("sparisce");
        risultato = primo(&a, &b);
    }
    println!("{risultato}");
}`,
    checks: [[/fn\s+primo\s*<\s*'(\w+)\s*>\s*\(\s*x\s*:\s*&\s*'\1\s+str\s*,\s*y\s*:\s*&\s*str\s*\)\s*->\s*&\s*'\1\s+str/, "'a lega solo x e il risultato", "Il risultato viene sempre da x: fn primo<'a>(x: &'a str, y: &str) -> &'a str. Se leghi anche y, b dovrebbe vivere fino al println!."]],
    out: `ignoro sparisce
resta` },
],
task: `Ora una struct e una funzione insieme. Aggiungi le lifetime che mancano: la struct <code>Citazione</code> contiene due riferimenti (e il suo blocco <code>impl</code> deve dichiarare la stessa lifetime), e <code>piu_breve</code> riceve due riferimenti e può restituire l'uno o l'altro.`,
starter: `// TODO: Citazione contiene riferimenti: dichiara una lifetime
struct Citazione {
    autore: &str,
    testo: &str,
}

// TODO: anche il blocco impl ne ha bisogno
impl Citazione {
    fn mostra(&self) -> String {
        format!("{}: {}", self.autore, self.testo)
    }
}

// TODO: il risultato può venire da x o da y
fn piu_breve(x: &str, y: &str) -> &str {
    if x.len() <= y.len() { x } else { y }
}

fn main() {
    let romanzo = String::from("Chiamatemi Ismaele. Alcuni anni fa...");
    let frase = romanzo.split('.').next().unwrap();
    let c = Citazione { autore: "Melville", testo: frase };
    println!("{}", c.mostra());
    println!("{}", piu_breve("borrow", "lifetime"));
}`,
solution: `struct Citazione<'a> {
    autore: &'a str,
    testo: &'a str,
}

impl<'a> Citazione<'a> {
    fn mostra(&self) -> String {
        format!("{}: {}", self.autore, self.testo)
    }
}

fn piu_breve<'a>(x: &'a str, y: &'a str) -> &'a str {
    if x.len() <= y.len() { x } else { y }
}

fn main() {
    let romanzo = String::from("Chiamatemi Ismaele. Alcuni anni fa...");
    let frase = romanzo.split('.').next().unwrap();
    let c = Citazione { autore: "Melville", testo: frase };
    println!("{}", c.mostra());
    println!("{}", piu_breve("borrow", "lifetime"));
}`,
checks: [
 [/struct\s+Citazione\s*<\s*'(\w+)\s*>\s*\{(?=[^}]*autore\s*:\s*&\s*'\w+\s+str)(?=[^}]*testo\s*:\s*&\s*'\w+\s+str)/, "Citazione ha una lifetime", "struct Citazione<'a> { autore: &'a str, testo: &'a str }"],
 [/impl\s*(<\s*'\w+\s*>\s*Citazione\s*<\s*'\w+\s*>|Citazione\s*<\s*'_\s*>)/, "Il blocco impl dichiara la lifetime", "impl<'a> Citazione<'a> { … }"],
 [/fn\s+piu_breve\s*<\s*'(\w+)\s*>\s*\(\s*\w+\s*:\s*&\s*'\1\s+str\s*,\s*\w+\s*:\s*&\s*'\1\s+str\s*\)\s*->\s*&\s*'\1\s+str/, "piu_breve lega parametri e risultato", "fn piu_breve<'a>(x: &'a str, y: &'a str) -> &'a str"]
],
out: `Melville: Chiamatemi Ismaele
borrow`
},
{
id: "iteratori", title: "Iteratori e closure", short: "map, filter, collect",
goals: ["scrivere closure e capire cosa catturano", "capire un iteratore a partire da <code>next()</code>", "comporre <code>map</code>, <code>filter</code> e <code>collect</code>, sapendo il tipo che passa in ogni punto della catena", "spiegare <code>*</code> e <code>**</code> nelle closure e perché gli iteratori sono pigri"],
needs: ["collezioni", "generics"],
recap: ["Una closure <code>|x| …</code> è una funzione anonima che può usare le variabili intorno.", "Un iteratore ha <code>next()</code>: <code>Some(elemento)</code> finché ce ne sono, poi <code>None</code>. Il <code>for</code> lo usa.", "<code>iter()</code> dà <code>&amp;T</code>, <code>iter_mut()</code> <code>&amp;mut T</code>, <code>into_iter()</code> <code>T</code>.", "Adattatori (<code>map</code>, <code>filter</code>…) costruiscono; consumatori (<code>sum</code>, <code>count</code>, <code>collect</code>…) eseguono.", "<code>filter</code> passa alla closure un riferimento all'elemento: con <code>iter()</code> sugli interi arriva un <code>&amp;&amp;i32</code>."],
theory: `<h3>Dal for all'iteratore</h3>
<p>Un ${gl("iteratore")} è un valore che produce elementi uno alla volta. Ha un solo metodo indispensabile, <code>next()</code>, che restituisce <code>Some(elemento)</code> finché ce ne sono, e poi <code>None</code>. Il ciclo <code>for</code> converte prima la sequenza in un iteratore tramite <code>IntoIterator</code>, poi chiama <code>next()</code> fino al primo <code>None</code>.</p>
${snip(R`let voti = [7, 4, 9];
let mut it = voti.iter(); // un iteratore sugli elementi, prestati
println!("{:?}", it.next());
println!("{:?}", it.next());
println!("{:?}", it.next());
println!("{:?}", it.next());`, R`Some(7)
Some(4)
Some(9)
None`)}
<p>Da una collezione se ne ottiene uno in tre modi, con le stesse regole di ownership del <code>for</code>: <code>.iter()</code> presta gli elementi (<code>&amp;T</code>), <code>.iter_mut()</code> li presta in modo esclusivo (<code>&amp;mut T</code>), <code>.into_iter()</code> consuma la collezione e restituisce gli elementi per valore (<code>T</code>). Per questo, sopra, <code>next()</code> stampa <code>Some(7)</code>: dentro c'è un <code>&amp;i32</code>, che <code>{:?}</code> stampa come il numero.</p>
<h3>Closure: funzioni scritte al volo</h3>
<p>Molti metodi degli iteratori ricevono una funzione che dice cosa fare con ogni elemento. Di solito la si scrive sul posto, come ${gl("closure")}: <code>|x| x * 2</code>. Tra le barre ci sono i parametri, poi il corpo; se il corpo ha più istruzioni va tra graffe. I tipi di solito si deducono. A differenza delle funzioni con <code>fn</code>, una closure può usare le variabili intorno a sé: le <em>cattura</em>, prestandole o, con <code>move</code>, prendendone possesso.</p>
${snip(R`let soglia = 10;
let sopra = |n: i32| n > soglia; // usa soglia, catturata dall'ambiente
let doppio = |n| n * 2;
println!("{} {} {}", sopra(12), sopra(3), doppio(21));

let mut chiamate = 0;
let mut conta = || chiamate += 1;  // cattura chiamate in modo mutabile
conta();
conta();
println!("{chiamate}");`, R`true false 42
2`)}
<h3>map, filter, collect</h3>
<p>I metodi degli iteratori si concatenano. Gli <strong>adattatori</strong> trasformano un iteratore in un altro: <code>map</code> trasforma ogni elemento, <code>filter</code> tiene quelli che rispettano una condizione. I <strong>consumatori</strong> percorrono l'iteratore e producono un risultato: <code>collect</code> costruisce una collezione, <code>sum</code> somma, <code>count</code> conta. Una catena alla volta:</p>
${snip(R`let numeri = vec![1, 2, 3, 4];
let doppi: Vec<i32> = numeri.iter().map(|n| n * 2).collect();
let pari: Vec<&i32> = numeri.iter().filter(|n| *n % 2 == 0).collect();
let somma: i32 = numeri.iter().sum();
println!("{:?} {:?} {somma}", doppi, pari);`, R`[2, 4, 6, 8] [2, 4] 10`)}
<p><code>collect</code> può costruire tipi diversi (un <code>Vec</code>, una <code>String</code>, una <code>HashMap</code>…), quindi devi dirgli quale, con un'annotazione sulla variabile o con <code>collect::&lt;Vec&lt;_&gt;&gt;()</code>.</p>
<h3>Che tipo passa nella catena</h3>
<p>Il punto in cui ci si confonde sono i riferimenti. Segui il tipo stadio per stadio in questa catena, che tiene i voti sufficienti:</p>
<table><tr><th>Stadio</th><th>Produce</th><th>La closure riceve</th></tr>
<tr><td><code>voti</code></td><td><code>Vec&lt;i32&gt;</code></td><td></td></tr>
<tr><td><code>.iter()</code></td><td>elementi <code>&amp;i32</code></td><td></td></tr>
<tr><td><code>.filter(|v| **v &gt;= 6)</code></td><td>ancora <code>&amp;i32</code>, solo quelli che passano</td><td><code>&amp;&amp;i32</code>: un riferimento all'elemento, che è già un riferimento</td></tr>
<tr><td><code>.copied()</code></td><td><code>i32</code>: copie dei valori</td><td></td></tr>
<tr><td><code>.collect()</code></td><td><code>Vec&lt;i32&gt;</code></td><td></td></tr></table>
<p><code>filter</code> passa sempre alla closure un riferimento all'elemento, perché deve solo guardarlo e poi restituirlo intatto. Con <code>iter()</code> l'elemento è un <code>&amp;i32</code>, quindi arriva un <code>&amp;&amp;i32</code>: per confrontarlo con un numero si dereferenzia due volte, <code>**v</code>, oppure si scompone nel pattern dei parametri, <code>|&amp;&amp;v| v &gt;= 6</code>. <code>map</code> invece riceve l'elemento così com'è, un <code>&amp;i32</code>; e per l'aritmetica, come <code>n * 2</code>, Rust accetta un <code>&amp;i32</code> direttamente. Il confronto è definito dai trait <code>PartialEq</code> e <code>PartialOrd</code>, che possono anche supportare tipi diversi. In questo esempio non esiste il confronto richiesto tra un riferimento e un intero: per questo serve dereferenziare.</p>
${snip(R`let voti = vec![7, 4, 9, 6, 10];
let promossi: Vec<i32> = voti.iter().filter(|v| **v >= 6).copied().collect();
let anche_cosi: Vec<i32> = voti.iter().copied().filter(|&v| v >= 6).collect();
println!("{:?} {}", promossi, promossi == anche_cosi);`, R`[7, 9, 6, 10] true`)}
<p>Nella seconda riga <code>.copied()</code> viene prima: <code>filter</code> riceve allora un <code>&amp;i32</code>, e il pattern <code>|&amp;v|</code> lo scompone in un <code>i32</code>.</p>
<h3>Altri adattatori e consumatori</h3>
<p>Adattatori: <code>enumerate</code> aggiunge l'indice, <code>zip</code> accoppia due sequenze, <code>take</code> e <code>skip</code> ne prendono o saltano un certo numero, <code>rev</code> inverte. Consumatori: <code>min</code> e <code>max</code> (un <code>Option</code>, perché la sequenza può essere vuota), <code>any</code> e <code>all</code>, <code>find</code>, <code>fold</code>.</p>
${snip(R`let voti = vec![7, 4, 9];
let nomi = ["Ada", "Bob", "Cy"];
for (nome, voto) in nomi.iter().zip(voti.iter()) {
    println!("{nome}: {voto}");
}
println!("{:?} {}", voti.iter().max(), voti.iter().all(|v| *v > 0));`, R`Ada: 7
Bob: 4
Cy: 9
Some(9) true`)}
<h3>Gli iteratori sono pigri</h3>
<p>Un adattatore da solo non fa niente: costruisce la descrizione del lavoro, che parte solo quando un consumatore chiede i valori. Per questo una catena lunga non crea liste intermedie, e di solito il compilatore la ottimizza fino a ottenere un codice paragonabile a quello di un ciclo scritto a mano.</p>
${snip(R`let pigro = (1..=3).map(|n| {
    println!("calcolo {n}");
    n * n
});
println!("niente ancora");
let quadrati: Vec<i32> = pigro.collect();
println!("{:?}", quadrati);`, R`niente ancora
calcolo 1
calcolo 2
calcolo 3
[1, 4, 9]`)}
<p class="py"><b>Se vieni da Python</b>Gli iteratori somigliano ai generatori e alle espressioni generatrici: <code>[n * n for n in voti if n &gt;= 6]</code> si scrive <code>voti.iter().filter(…).map(…).collect()</code>. Come i generatori sono pigri; a differenza loro, sono tipi controllati dal compilatore, che di solito li riduce a semplici cicli.</p>`,
example: `fn main() {
    let numeri = vec![1, 2, 3, 4, 5, 6];
    let quadrati: Vec<i32> = numeri.iter().map(|n| n * n).collect();
    let somma_pari: i32 = numeri.iter().filter(|n| *n % 2 == 0).sum();
    println!("{:?}", quadrati);
    println!("somma dei pari: {somma_pari}");
    for (i, n) in numeri.iter().enumerate().take(2) {
        println!("{i}: {n}");
    }
}`,
drills: [
  { id: "closure", title: "Una closure che cattura",
    task: `Scrivi una closure <code>applica_sconto</code> che riceve un prezzo e gli toglie <code>sconto</code>, la variabile che sta fuori dalla closure. Deve stampare <code>80 40</code>.`,
    starter: `fn main() {
    let sconto = 20;
    // TODO: let applica_sconto = una closure che toglie sconto al prezzo
    println!("{} {}", applica_sconto(100), applica_sconto(60));
}`,
    solution: `fn main() {
    let sconto = 20;
    let applica_sconto = |prezzo| prezzo - sconto;
    println!("{} {}", applica_sconto(100), applica_sconto(60));
}`,
    checks: [[/let\s+applica_sconto\s*=\s*\|/, "applica_sconto è una closure", "let applica_sconto = |prezzo| …;"],
             [/\|[^|]*\|[^;]*\bsconto\b/, "La closure usa sconto", "Nel corpo usa la variabile sconto: la closure la cattura."]],
    out: `80 40` },
  { id: "mapcollect", title: "map e collect",
    task: `Con <code>iter()</code>, <code>map</code> e <code>collect</code> costruisci <code>quadrati</code>, un <code>Vec&lt;i32&gt;</code> con il quadrato di ogni numero. Deve stampare <code>[1, 4, 9, 16]</code>.`,
    starter: `fn main() {
    let numeri = vec![1, 2, 3, 4];
    // TODO: con map e collect
    let quadrati: Vec<i32> = Vec::new();
    println!("{:?}", quadrati);
}`,
    solution: `fn main() {
    let numeri = vec![1, 2, 3, 4];
    let quadrati: Vec<i32> = numeri.iter().map(|n| n * n).collect();
    println!("{:?}", quadrati);
}`,
    checks: [[/\.\s*map\s*\([\s\S]*\.\s*collect\s*\(/, "map e poi collect", "numeri.iter().map(|n| n * n).collect()"]],
    out: `[1, 4, 9, 16]` },
],
task: `Ora tutto insieme. Usa gli iteratori per ottenere le lunghezze delle parole, contare quelle più lunghe di 3 e trasformarle in maiuscolo con <code>to_uppercase()</code>. Nota: <code>len()</code> conta i <em>byte</em>, e <code>è</code> ne occupa 2.`,
starter: `fn main() {
    let parole = vec!["rust", "è", "veloce", "e", "sicuro"];
    // TODO: un Vec<usize> con la lunghezza di ogni parola
    let lunghezze: Vec<usize> = vec![];
    // TODO: quante parole sono più lunghe di 3
    let lunghe = 0;
    // TODO: un Vec<String> con le parole in MAIUSCOLO
    let urlate: Vec<String> = vec![];
    println!("{:?}", lunghezze);
    println!("parole lunghe: {lunghe}");
    println!("{}", urlate.join(" "));
}`,
solution: `fn main() {
    let parole = vec!["rust", "è", "veloce", "e", "sicuro"];
    let lunghezze: Vec<usize> = parole.iter().map(|p| p.len()).collect();
    let lunghe = parole.iter().filter(|p| p.len() > 3).count();
    let urlate: Vec<String> = parole.iter().map(|p| p.to_uppercase()).collect();
    println!("{:?}", lunghezze);
    println!("parole lunghe: {lunghe}");
    println!("{}", urlate.join(" "));
}`,
checks: [
 [/\.map\s*\(\s*\|[^|]*\|[^)]*\.len\s*\(\s*\)\s*\)\s*\.collect/, "Lunghezze con map e collect", "parole.iter().map(|p| p.len()).collect()"],
 [/\.filter\s*\([\s\S]*?\.count\s*\(\s*\)/, "Conta con filter e count", "parole.iter().filter(|p| p.len() > 3).count()"],
 [/to_uppercase\s*\(\s*\)[\s\S]*?\.collect/, "Maiuscolo con map e collect", "parole.iter().map(|p| p.to_uppercase()).collect()"]
],
out: `[4, 2, 6, 1, 6]
parole lunghe: 3
RUST È VELOCE E SICURO`
},
{
id: "cargo", title: "Cargo, moduli e test", short: "cargo, mod e use, #[test]",
goals: ["usare Cargo per creare, controllare, eseguire e testare un progetto sul tuo computer", "distinguere crate, modulo e percorso con <code>::</code>, e usare <code>mod</code>, <code>pub</code> e <code>use</code>", "leggere la firma di una funzione nella documentazione", "scrivere un test con <code>#[test]</code> e <code>assert_eq!</code>"],
needs: ["funzioni", "struct", "errori"],
recap: ["<code>cargo new</code> crea il progetto; <code>cargo check</code>, <code>run</code>, <code>test</code>, <code>fmt</code> e <code>clippy</code> sono i comandi di ogni giorno.", "Le dipendenze si scrivono in <code>Cargo.toml</code> e arrivano da crates.io.", "<code>mod</code> crea un modulo, <code>pub</code> rende visibile un elemento fuori dal modulo, <code>use</code> accorcia un percorso con <code>::</code>.", "Una firma dice tutto: come usa <code>self</code>, cosa riceve, cosa restituisce e se può fallire.", "Un test è una funzione con <code>#[test]</code> che va in panic se qualcosa non torna; <code>assert_eq!</code> confronta due valori."],
theory: `<h3>Gli strumenti sul tuo computer</h3>
<p>Questa lezione è per quando vorrai scrivere Rust fuori dall'app. Si installa con <strong>rustup</strong>, dal sito rust-lang.org: rustup installa e aggiorna il compilatore <code>rustc</code> e <strong>Cargo</strong>, lo strumento che userai davvero. <code>rustc</code> compila un file; Cargo gestisce un intero progetto: crea la struttura, scarica le dipendenze, chiama <code>rustc</code> con le opzioni giuste, esegue i test.</p>
<p><code>cargo new conti</code> crea una cartella con due file:</p>
<ul><li><code>Cargo.toml</code>, la descrizione del progetto: nome, versione, edizione di Rust e, nella sezione <code>[dependencies]</code>, le librerie da usare;</li>
<li><code>src/main.rs</code>, il codice, con un <code>fn main</code> che stampa «Hello, world!».</li></ul>
<table><tr><th>Comando</th><th>Cosa fa</th></tr>
<tr><td><code>cargo check</code></td><td>controlla che il codice compili, senza produrre l'eseguibile: il più veloce, da usare spesso</td></tr>
<tr><td><code>cargo run</code></td><td>compila in modalità debug ed esegue</td></tr>
<tr><td><code>cargo build --release</code></td><td>compila con le ottimizzazioni, per il programma finale (più lento da compilare, più veloce da eseguire; in release l'overflow degli interi non va in panic, come hai visto in <a href="#lezione-tipi">Tipi di dati</a>)</td></tr>
<tr><td><code>cargo test</code></td><td>compila ed esegue i test</td></tr>
<tr><td><code>cargo fmt</code></td><td>formatta il codice nello stile standard</td></tr>
<tr><td><code>cargo clippy</code></td><td>segnala codice che funziona ma si può scrivere meglio</td></tr></table>
<h3>Crate, dipendenze e moduli</h3>
<p>Un ${gl("crate")} è ciò che il compilatore compila in un colpo: un programma (con <code>main.rs</code>) o una libreria (con <code>lib.rs</code>). Un progetto Cargo, il <em>package</em>, contiene uno o più crate. Le librerie pubblicate si trovano su crates.io: per usarne una aggiungi una riga a <code>Cargo.toml</code>, come <code>serde = "1"</code>, oppure lanci <code>cargo add serde</code>, e Cargo la scarica alla compilazione successiva. È ciò che fanno i progetti di Rust applicato nella parte «in un progetto vero».</p>
<p>Dentro un crate il codice si organizza in moduli. Un ${gl("modulo")} si dichiara con <code>mod nome { … }</code> (oppure in un file <code>nome.rs</code>) e raggruppa funzioni, struct e altri moduli. Molti elementi sono privati per impostazione predefinita: sono accessibili nel modulo che li definisce e nei suoi discendenti. Per renderli accessibili altrove si può usare <code>pub</code> o una visibilità più ristretta come <code>pub(crate)</code>. Si raggiunge con un percorso fatto di <code>::</code>, come hai già fatto con <code>String::from</code> e <code>std::collections::HashMap</code>; <code>use</code> importa un percorso una volta, così poi basta il nome breve.</p>
${snip(R`mod geometria {
    pub fn area_quadrato(lato: f64) -> f64 {
        lato * lato
    }

    pub mod cerchio {
        pub fn area(raggio: f64) -> f64 {
            3.14 * raggio * raggio
        }
    }
}

use geometria::cerchio;

fn main() {
    println!("{}", geometria::area_quadrato(3.0)); // percorso completo
    println!("{}", cerchio::area(1.0));            // grazie allo use
}`, R`9
3.14`)}
<h3>Leggere una firma nella documentazione</h3>
<p>La documentazione della libreria standard, su doc.rust-lang.org/std, ha una pagina per ogni tipo, con i suoi metodi. All'inizio la parte più utile è la firma, che contiene già quasi tutto ciò che serve sapere. Per esempio, nella pagina di <code>Vec</code>:</p>
${walk(R`fn main() {
    let v = vec![10, 20, 30];
    // pub fn get(&self, index: usize) -> Option<&T>
    let secondo: Option<&i32> = v.get(1);
    // pub fn push(&mut self, value: T)
    let mut w = v.clone();
    w.push(40);
    println!("{:?} {:?}", secondo, w);
}`, R`Some(20) [10, 20, 30, 40]`, [
 ["pub fn get(&self, index: usize) -> Option<&T>", "<code>&amp;self</code>: legge il vettore senza modificarlo. Riceve un indice <code>usize</code>. Restituisce un <code>Option</code>: può non esserci niente. Dentro c'è un <code>&amp;T</code>, un riferimento a un elemento, dove <code>T</code> è il tipo degli elementi (qui <code>i32</code>)."],
 ["pub fn push(&mut self, value: T)", "<code>&amp;mut self</code>: modifica il vettore, che quindi deve essere <code>mut</code>. Riceve un <code>T</code> per valore: l'elemento viene spostato dentro. Non restituisce niente."],
])}
<p>Nella pagina trovi anche esempi eseguibili e, nella colonna a sinistra, i trait che il tipo implementa: se c'è <code>Display</code> lo puoi stampare con <code>{}</code>, se c'è <code>Clone</code> lo puoi clonare.</p>
<h3>Test</h3>
<p>Un test è una funzione senza parametri preceduta dall'${gl("attributo")} <code>#[test]</code>: <code>cargo test</code> le trova tutte, le esegue e riporta quali sono passate. Un test fallisce se va in panic, e le macro <code>assert!</code> servono proprio a questo:</p>
<ul><li><code>assert!(condizione)</code> va in panic se la condizione è falsa;</li>
<li><code>assert_eq!(a, b)</code> va in panic se <code>a</code> e <code>b</code> sono diversi, e stampa entrambi i valori: è il più usato;</li>
<li><code>assert_ne!(a, b)</code> il contrario.</li></ul>
<p>Per convenzione i test stanno in fondo al file, in un modulo <code>tests</code> preceduto da <code>#[cfg(test)]</code>, che lo fa compilare solo quando esegui i test. <code>use super::*;</code> porta in scope i nomi accessibili del modulo padre, così i test possono chiamare anche le funzioni private. <code>super</code> indica il modulo padre, non necessariamente il file.</p>
${snip(R`fn sconto(prezzo: u32, percentuale: u32) -> u32 {
    prezzo - prezzo * percentuale / 100
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn dieci_per_cento() {
        assert_eq!(sconto(200, 10), 180);
    }

    #[test]
    fn nessuno_sconto() {
        assert_eq!(sconto(50, 0), 50);
    }
}

fn main() {
    println!("{}", sconto(200, 10));
}`, R`180`)}
<p>Questa è la convenzione per gli unit test: mettili in fondo al modulo che contiene il codice da verificare, anche se quel modulo si trova in un file diverso da <code>main.rs</code>. Per un progetto con una libreria, i test di integrazione nella cartella <code>tests/</code> sono crate separati e verificano l'API pubblica. Un test non deve essere richiamato da <code>main</code>: Cargo genera il programma che esegue i test. Organizza i test vicino al codice quando aiutano a comprenderlo; separali quando verificano l'interazione tra componenti.</p>
<p>Con <code>cargo run</code> il modulo dei test non viene nemmeno compilato; con <code>cargo test</code> l'output è simile a <code>test tests::dieci_per_cento ... ok</code>, una riga per test, e un riepilogo finale. È lo stesso output che vedi negli esercizi di allenamento e nei progetti applicati, dove il pulsante Verifica esegue i test sul Playground.</p>
<p class="py"><b>Se vieni da Python</b>Cargo fa il lavoro di <code>pip</code>, <code>venv</code>, <code>pyproject.toml</code> e <code>pytest</code> insieme, e <code>Cargo.toml</code> somiglia a <code>pyproject.toml</code>. <code>assert_eq!</code> è l'equivalente di <code>assert a == b</code> in pytest. I moduli somigliano ai moduli Python, ma tutto è privato finché non scrivi <code>pub</code>.</p>`,
example: `mod conti {
    pub fn media(voti: &[u32]) -> f64 {
        let somma: u32 = voti.iter().sum();
        somma as f64 / voti.len() as f64
    }
}

use conti::media;

fn main() {
    println!("{}", media(&[6, 7, 8]));
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn media_di_tre_voti() {
        assert_eq!(media(&[6, 7, 8]), 7.0);
    }
}`,
drills: [
  { id: "pub", title: "Rendere visibile una funzione",
    task: `Il programma non compila: <code>saluto</code> sta nel modulo <code>messaggi</code> ed è privata. Rendila visibile fuori dal modulo, poi importa il modulo con <code>use</code> in modo che <code>main</code> possa scrivere solo <code>messaggi::saluto()</code>. Deve stampare <code>Ciao da un modulo</code>.`,
    starter: `mod app {
    pub mod messaggi {
        fn saluto() -> String {
            String::from("Ciao da un modulo")
        }
    }
}

// TODO: importa app::messaggi

fn main() {
    println!("{}", messaggi::saluto());
}`,
    solution: `mod app {
    pub mod messaggi {
        pub fn saluto() -> String {
            String::from("Ciao da un modulo")
        }
    }
}

use app::messaggi;

fn main() {
    println!("{}", messaggi::saluto());
}`,
    checks: [[/pub\s+fn\s+saluto/, "saluto è pub", "Le funzioni di un modulo sono private: pub fn saluto()."],
             [/use\s+(crate\s*::\s*)?app\s*::\s*messaggi\s*;/, "use app::messaggi", "use app::messaggi; rende disponibile il nome messaggi."]],
    out: `Ciao da un modulo` },
  { id: "test", title: "Il tuo primo test",
    task: `<code>triplo</code> è già scritta. Aggiungi in fondo un modulo <code>#[cfg(test)] mod miei_test</code> con un test tuo che controlli con <code>assert_eq!</code> che <code>triplo(4)</code> vale 12. Verifica esegue anche un test dell'esercizio su <code>triplo(0)</code>: devono passare entrambi.`,
    starter: `fn triplo(n: i32) -> i32 {
    n * 3
}

// TODO: un modulo di test con un #[test] che usa assert_eq!`,
    solution: `fn triplo(n: i32) -> i32 {
    n * 3
}

#[cfg(test)]
mod miei_test {
    use super::*;

    #[test]
    fn triplo_di_quattro() {
        assert_eq!(triplo(4), 12);
    }
}`,
    checks: [[/#\s*\[\s*test\s*\]/, "Contiene un tuo #[test]", "Prima della funzione di test scrivi #[test]."],
             [/assert_eq!\s*\(\s*triplo\s*\(\s*4\s*\)\s*,\s*12\s*\)|assert_eq!\s*\(\s*12\s*,\s*triplo\s*\(\s*4\s*\)\s*\)/, "assert_eq!(triplo(4), 12)", "Dentro il test: assert_eq!(triplo(4), 12);"]],
    hints: ["Il modulo comincia con #[cfg(test)] e mod miei_test { use super::*; … }.", "Dentro: #[test] fn triplo_di_quattro() { assert_eq!(triplo(4), 12); }"],
    tests: R`#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn triplo_di_zero() {
        assert_eq!(triplo(0), 0);
    }
}` },
],
task: `Ora una funzione e i suoi test. Scrivi <code>media</code>, che riceve una slice di voti e restituisce la media come <code>f64</code>, oppure <code>None</code> se la slice è vuota. Poi aggiungi un modulo <code>#[cfg(test)] mod miei_test</code> con almeno un test tuo che usi <code>assert_eq!</code>. Verifica esegue i test dell'esercizio e il tuo.`,
starter: `fn media(voti: &[u32]) -> Option<f64> {
    // TODO: None se voti è vuota, altrimenti Some(somma / numero di voti)
    None
}

// TODO: il tuo modulo di test`,
solution: `fn media(voti: &[u32]) -> Option<f64> {
    if voti.is_empty() {
        return None;
    }
    let somma: u32 = voti.iter().sum();
    Some(somma as f64 / voti.len() as f64)
}

#[cfg(test)]
mod miei_test {
    use super::*;

    #[test]
    fn media_di_due_voti() {
        assert_eq!(media(&[6, 8]), Some(7.0));
    }
}`,
checks: [
 [/#\s*\[\s*test\s*\]/, "Contiene almeno un test tuo (#[test])", "Aggiungi #[cfg(test)] mod miei_test { use super::*; #[test] fn … () { … } }"],
 [/assert_eq!\s*\(/, "Il tuo test usa assert_eq!", "Dentro il test: assert_eq!(media(&[6, 8]), Some(7.0));"],
 [/is_empty\s*\(\s*\)|len\s*\(\s*\)\s*==\s*0/, "Gestisce la slice vuota", "Prima di dividere controlla voti.is_empty(): con zero voti la media non esiste."],
],
hints: [
 "if voti.is_empty() { return None; } poi let somma: u32 = voti.iter().sum();",
 "Some(somma as f64 / voti.len() as f64): entrambi i numeri vanno convertiti in f64.",
 "Un test: #[cfg(test)] mod miei_test { use super::*; #[test] fn due_voti() { assert_eq!(media(&[6, 8]), Some(7.0)); } }",
],
tests: R`#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn media_di_tre_voti() {
        assert_eq!(media(&[6, 7, 8]), Some(7.0));
    }

    #[test]
    fn media_con_decimali() {
        assert_eq!(media(&[7, 8]), Some(7.5));
    }

    #[test]
    fn nessun_voto() {
        assert_eq!(media(&[]), None);
    }
}`
}
];

const PROJECTS = [
{
id: "ascii", title: "Disegna in ASCII", short: "Funzioni e cicli che disegnano un rombo",
uses: "funzioni, for, range, String",
intro: "Costruisci passo passo un piccolo motore di disegno a caratteri: prima una riga, poi un rettangolo, un triangolo e infine un rombo.",
steps: [
{
title: "Una riga di caratteri",
theory: `<p>Tutto parte da un mattoncino: una funzione che crea una <code>String</code> con un carattere ripetuto. <code>c.to_string()</code> trasforma il <code>char</code> in <code>String</code>, e <code>.repeat(n)</code> la ripete. Il parametro <code>n</code> è <code>usize</code>, il tipo usato per quantità e lunghezze.</p>`,
task: `Completa <code>riga</code> in modo che restituisca il carattere <code>c</code> ripetuto <code>n</code> volte.`,
starter: `fn riga(c: char, n: usize) -> String {
    // TODO: restituisci una String con il carattere c ripetuto n volte
    // suggerimento: c.to_string().repeat(n)
    String::new()
}

fn main() {
    println!("{}", riga('*', 10));
    println!("{}", riga('-', 4));
}`,
solution: `fn riga(c: char, n: usize) -> String {
    c.to_string().repeat(n)
}

fn main() {
    println!("{}", riga('*', 10));
    println!("{}", riga('-', 4));
}`,
checks: [
 [/repeat\s*\(\s*n\s*\)|push\s*\(\s*c\s*\)/, "Ripete il carattere n volte", "c.to_string().repeat(n), senza punto e virgola finale."],
],
out: `**********
----`
},
{
title: "Un rettangolo",
theory: `<p>Un rettangolo è solo una riga ripetuta più volte. Quando il contatore del ciclo non ti serve, chiamalo <code>_</code>: <code>for _ in 0..altezza</code> ripete il corpo <code>altezza</code> volte e dice al compilatore che non userai l'indice.</p>`,
task: `Scrivi il corpo di <code>rettangolo</code>: stampa <code>altezza</code> righe fatte di <code>larghezza</code> caratteri <code>#</code>.`,
starter: `fn riga(c: char, n: usize) -> String {
    c.to_string().repeat(n)
}

fn rettangolo(larghezza: usize, altezza: usize) {
    // TODO: stampa altezza righe, ognuna di larghezza caratteri '#'
}

fn main() {
    rettangolo(6, 3);
}`,
solution: `fn riga(c: char, n: usize) -> String {
    c.to_string().repeat(n)
}

fn rettangolo(larghezza: usize, altezza: usize) {
    for _ in 0..altezza {
        println!("{}", riga('#', larghezza));
    }
}

fn main() {
    rettangolo(6, 3);
}`,
checks: [
 [/for\s+\w+\s+in\s+(0\s*\.\.\s*altezza|1\s*\.\.=\s*altezza)/, "Ciclo ripetuto altezza volte", "for _ in 0..altezza { … }"],
 [/riga\s*\(\s*'#'\s*,\s*larghezza\s*\)/, "Usa riga('#', larghezza)", "Dentro il ciclo: println!(\"{}\", riga('#', larghezza));"]
],
out: `######
######
######`
},
{
title: "Un triangolo",
theory: `<p>Per centrare un triangolo, ogni strato <code>i</code> (da 1 ad <code>altezza</code>) ha <code>altezza - i</code> spazi davanti e <code>2 * i - 1</code> stelle. Con altezza 4: 3 spazi e 1 stella, poi 2 e 3, 1 e 5, 0 e 7.</p>
<p>Attenzione: con <code>usize</code> una sottrazione che va sotto zero manda il programma in panic in modalità debug. Qui <code>i</code> non supera mai <code>altezza</code>, quindi siamo al sicuro.</p>`,
task: `Completa <code>triangolo</code> usando due chiamate a <code>riga</code> per ogni strato.`,
starter: `fn riga(c: char, n: usize) -> String {
    c.to_string().repeat(n)
}

fn triangolo(altezza: usize) {
    // TODO: per i da 1 ad altezza (incluso):
    //   spazi = riga(' ', altezza - i)
    //   stelle = riga('*', 2 * i - 1)
    //   stampa spazi e stelle sulla stessa riga
}

fn main() {
    triangolo(4);
}`,
solution: `fn riga(c: char, n: usize) -> String {
    c.to_string().repeat(n)
}

fn triangolo(altezza: usize) {
    for i in 1..=altezza {
        let spazi = riga(' ', altezza - i);
        let stelle = riga('*', 2 * i - 1);
        println!("{spazi}{stelle}");
    }
}

fn main() {
    triangolo(4);
}`,
checks: [
 [/for\s+\w+\s+in\s+1\s*\.\.=\s*altezza/, "Ciclo da 1 ad altezza", "for i in 1..=altezza { … }"],
 [/riga\s*\(\s*' '\s*,\s*altezza\s*-\s*\w+\s*\)/, "Spazi: altezza - i", "riga(' ', altezza - i)"],
 [/riga\s*\(\s*'\*'\s*,\s*2\s*\*\s*\w+\s*-\s*1\s*\)/, "Stelle: 2 * i - 1", "riga('*', 2 * i - 1)"]
],
out: `   *
  ***
 *****
*******`
},
{
title: "Il rombo finale",
theory: `<p>Un rombo è un triangolo seguito dallo stesso triangolo capovolto, senza ripetere la riga centrale. Conviene estrarre la stampa di uno strato in una funzione <code>strato(i, altezza)</code> e chiamarla da due cicli: uno in salita <code>1..=altezza</code> e uno in discesa <code>(1..altezza).rev()</code>.</p>
<p>Questo è il refactoring: lo stesso comportamento, ma codice più riutilizzabile.</p>`,
task: `Scrivi <code>strato</code> e <code>rombo</code>. Il risultato è il disegno qui sotto.`,
starter: `fn riga(c: char, n: usize) -> String {
    c.to_string().repeat(n)
}

// TODO: fn strato(i: usize, altezza: usize)
//       stampa altezza - i spazi e 2 * i - 1 stelle

// TODO: fn rombo(altezza: usize)
//       1. per i in 1..=altezza chiama strato
//       2. per i in (1..altezza).rev() chiama strato

fn main() {
    rombo(4);
}`,
solution: `fn riga(c: char, n: usize) -> String {
    c.to_string().repeat(n)
}

fn strato(i: usize, altezza: usize) {
    println!("{}{}", riga(' ', altezza - i), riga('*', 2 * i - 1));
}

fn rombo(altezza: usize) {
    for i in 1..=altezza {
        strato(i, altezza);
    }
    for i in (1..altezza).rev() {
        strato(i, altezza);
    }
}

fn main() {
    rombo(4);
}`,
checks: [
 [/fn\s+strato\s*\(\s*\w+\s*:\s*usize\s*,\s*\w+\s*:\s*usize\s*\)/, "Funzione strato", "fn strato(i: usize, altezza: usize) { … }"],
 [/fn\s+rombo\s*\(\s*\w+\s*:\s*usize\s*\)/, "Funzione rombo", "fn rombo(altezza: usize) { … }"],
 [/for\s+\w+\s+in\s+1\s*\.\.=\s*altezza/, "Metà superiore", "for i in 1..=altezza { strato(i, altezza); }"],
 [/\(\s*1\s*\.\.\s*altezza\s*\)\s*\.\s*rev\s*\(\s*\)/, "Metà inferiore con rev()", "for i in (1..altezza).rev() { strato(i, altezza); }"]
],
out: `   *
  ***
 *****
*******
 *****
  ***
   *`
}
]
},
{
id: "spesa", title: "Scontrino della spesa", short: "Struct, Vec e iteratori per uno scontrino vero",
uses: "struct, impl, Vec, Option, iteratori, formattazione",
intro: "Modella una lista della spesa con le struct, calcola il totale con gli iteratori e stampa uno scontrino perfettamente allineato.",
steps: [
{
title: "L'articolo",
theory: `<p>Ogni articolo ha un nome, un prezzo unitario e una quantità. Usiamo <code>String</code> per il nome (lo possediamo), <code>f64</code> per il prezzo (semplificazione didattica: per contabilità reale preferire centesimi interi o un tipo decimale) e <code>u32</code> per la quantità, che non può essere negativa.</p>
<p>Per moltiplicare prezzo e quantità bisogna convertire: <code>self.quantita as f64</code>.</p>
<p>Una nota da tenere a mente: <code>f64</code> va bene per questo esercizio, ma non rappresenta esattamente i decimali (<code>0.1 + 0.2</code> non fa esattamente <code>0.3</code>). Nei programmi veri gli importi si salvano come interi in centesimi (<code>u64</code>) o con un tipo decimale apposito.</p>`,
task: `Dichiara i campi di <code>Articolo</code> e completa il metodo <code>totale</code>.`,
starter: `struct Articolo {
    // TODO: campi nome: String, prezzo: f64, quantita: u32
}

impl Articolo {
    fn totale(&self) -> f64 {
        // TODO: prezzo per quantità (converti quantita con "as f64")
        0.0
    }
}

fn main() {
    let latte = Articolo { nome: String::from("Latte"), prezzo: 1.20, quantita: 3 };
    println!("{} x{} = {:.2} €", latte.nome, latte.quantita, latte.totale());
}`,
solution: `struct Articolo {
    nome: String,
    prezzo: f64,
    quantita: u32,
}

impl Articolo {
    fn totale(&self) -> f64 {
        self.prezzo * self.quantita as f64
    }
}

fn main() {
    let latte = Articolo { nome: String::from("Latte"), prezzo: 1.20, quantita: 3 };
    println!("{} x{} = {:.2} €", latte.nome, latte.quantita, latte.totale());
}`,
checks: [
 [/struct\s+Articolo\s*\{(?=[^}]*nome\s*:\s*String)(?=[^}]*prezzo\s*:\s*f64)(?=[^}]*quantita\s*:\s*u32)/, "Tre campi con i tipi giusti", "nome: String, prezzo: f64, quantita: u32"],
 [/self\s*\.\s*prezzo\s*\*\s*\(?\s*self\s*\.\s*quantita\s+as\s+f64|self\s*\.\s*quantita\s+as\s+f64\s*\)?\s*\*\s*self\s*\.\s*prezzo/, "prezzo × quantità as f64", "self.prezzo * self.quantita as f64"]
],
out: `Latte x3 = 3.60 €`
},
{
title: "La lista",
theory: `<p>La lista contiene un <code>Vec&lt;Articolo&gt;</code>. Il costruttore <code>new</code> crea un vettore vuoto; il metodo <code>aggiungi</code> prende <code>&amp;mut self</code> perché modifica la lista, riceve il nome come <code>&amp;str</code> (più comodo per chi chiama) e lo converte in <code>String</code> con <code>nome.to_string()</code>.</p>`,
task: `Completa <code>new</code> e <code>aggiungi</code>.`,
starter: `struct Articolo {
    nome: String,
    prezzo: f64,
    quantita: u32,
}

impl Articolo {
    fn totale(&self) -> f64 {
        self.prezzo * self.quantita as f64
    }
}

struct Lista {
    articoli: Vec<Articolo>,
}

impl Lista {
    fn new() -> Self {
        // TODO: restituisci una Lista con un Vec vuoto
    }

    fn aggiungi(&mut self, nome: &str, prezzo: f64, quantita: u32) {
        // TODO: crea un Articolo e mettilo in self.articoli con push
    }
}

fn main() {
    let mut lista = Lista::new();
    lista.aggiungi("Latte", 1.20, 3);
    lista.aggiungi("Pane", 2.50, 1);
    lista.aggiungi("Mele", 0.40, 6);
    println!("Articoli in lista: {}", lista.articoli.len());
}`,
solution: `struct Articolo {
    nome: String,
    prezzo: f64,
    quantita: u32,
}

impl Articolo {
    fn totale(&self) -> f64 {
        self.prezzo * self.quantita as f64
    }
}

struct Lista {
    articoli: Vec<Articolo>,
}

impl Lista {
    fn new() -> Self {
        Lista { articoli: Vec::new() }
    }

    fn aggiungi(&mut self, nome: &str, prezzo: f64, quantita: u32) {
        self.articoli.push(Articolo { nome: nome.to_string(), prezzo, quantita });
    }
}

fn main() {
    let mut lista = Lista::new();
    lista.aggiungi("Latte", 1.20, 3);
    lista.aggiungi("Pane", 2.50, 1);
    lista.aggiungi("Mele", 0.40, 6);
    println!("Articoli in lista: {}", lista.articoli.len());
}`,
checks: [
 [/(Lista|Self)\s*\{\s*articoli\s*:\s*(Vec::new\s*\(\s*\)|vec!\s*\[\s*\])\s*\}/, "new crea un Vec vuoto", "Lista { articoli: Vec::new() }"],
 [/self\s*\.\s*articoli\s*\.\s*push\s*\(/, "push nel vettore", "self.articoli.push(Articolo { … });"],
 [/nome\s*:\s*(nome\s*\.\s*to_string\s*\(\s*\)|String::from\s*\(\s*nome\s*\)|nome\s*\.\s*to_owned\s*\(\s*\)|nome\s*\.\s*into\s*\(\s*\))/, "Converte il nome in String", "nome: nome.to_string()"]
],
out: `Articoli in lista: 3`
},
{
title: "Totale e ricerca",
theory: `<p>Qui gli iteratori brillano. Il totale della lista è la somma dei totali: <code>self.articoli.iter().map(|a| a.totale()).sum()</code>.</p>
<p>Per cercare un articolo, <code>.find(|a| a.nome == nome)</code> restituisce un <code>Option&lt;&amp;Articolo&gt;</code>: un riferimento all'articolo se c'è, <code>None</code> altrimenti. Nessun valore magico come -1 o null.</p>`,
task: `Completa <code>totale</code> e <code>cerca</code>.`,
starter: `struct Articolo {
    nome: String,
    prezzo: f64,
    quantita: u32,
}

impl Articolo {
    fn totale(&self) -> f64 {
        self.prezzo * self.quantita as f64
    }
}

struct Lista {
    articoli: Vec<Articolo>,
}

impl Lista {
    fn new() -> Self {
        Lista { articoli: Vec::new() }
    }

    fn aggiungi(&mut self, nome: &str, prezzo: f64, quantita: u32) {
        self.articoli.push(Articolo { nome: nome.to_string(), prezzo, quantita });
    }

    fn totale(&self) -> f64 {
        // TODO: somma i totali con iter().map(...).sum()
        0.0
    }

    fn cerca(&self, nome: &str) -> Option<&Articolo> {
        // TODO: usa iter().find(...)
        None
    }
}

fn main() {
    let mut lista = Lista::new();
    lista.aggiungi("Latte", 1.20, 3);
    lista.aggiungi("Pane", 2.50, 1);
    lista.aggiungi("Mele", 0.40, 6);
    println!("Totale: {:.2} €", lista.totale());
    match lista.cerca("Pane") {
        Some(a) => println!("Trovato: {} a {:.2} €", a.nome, a.prezzo),
        None => println!("Pane non in lista"),
    }
    if lista.cerca("Caffè").is_none() {
        println!("Caffè non in lista");
    }
}`,
solution: `struct Articolo {
    nome: String,
    prezzo: f64,
    quantita: u32,
}

impl Articolo {
    fn totale(&self) -> f64 {
        self.prezzo * self.quantita as f64
    }
}

struct Lista {
    articoli: Vec<Articolo>,
}

impl Lista {
    fn new() -> Self {
        Lista { articoli: Vec::new() }
    }

    fn aggiungi(&mut self, nome: &str, prezzo: f64, quantita: u32) {
        self.articoli.push(Articolo { nome: nome.to_string(), prezzo, quantita });
    }

    fn totale(&self) -> f64 {
        self.articoli.iter().map(|a| a.totale()).sum()
    }

    fn cerca(&self, nome: &str) -> Option<&Articolo> {
        self.articoli.iter().find(|a| a.nome == nome)
    }
}

fn main() {
    let mut lista = Lista::new();
    lista.aggiungi("Latte", 1.20, 3);
    lista.aggiungi("Pane", 2.50, 1);
    lista.aggiungi("Mele", 0.40, 6);
    println!("Totale: {:.2} €", lista.totale());
    match lista.cerca("Pane") {
        Some(a) => println!("Trovato: {} a {:.2} €", a.nome, a.prezzo),
        None => println!("Pane non in lista"),
    }
    if lista.cerca("Caffè").is_none() {
        println!("Caffè non in lista");
    }
}`,
checks: [
 [/self\s*\.\s*articoli\s*\.\s*iter\s*\(\s*\)\s*\.\s*map\s*\([\s\S]*?\.\s*sum\s*(::\s*<\s*f64\s*>)?\s*\(\s*\)/, "Totale con map e sum", "self.articoli.iter().map(|a| a.totale()).sum()"],
 [/\.\s*find\s*\(/, "Ricerca con find", "self.articoli.iter().find(|a| a.nome == nome)"],
 [/\.nome\s*==\s*nome|nome\s*==\s*\w+\s*\.nome/, "Confronta i nomi", "Dentro find: |a| a.nome == nome"]
],
out: `Totale: 8.50 €
Trovato: Pane a 2.50 €
Caffè non in lista`
},
{
title: "Lo scontrino",
theory: `<p>La formattazione di Rust allinea il testo in colonne: <code>{:&lt;8}</code> allinea a sinistra su 8 caratteri, <code>{:&gt;3}</code> a destra su 3, <code>{:&gt;6.2}</code> a destra su 6 con 2 decimali. Con queste tre regole costruisci uno scontrino in cui ogni numero cade nella sua colonna.</p>`,
task: `Scrivi il metodo <code>scontrino</code>: una riga per articolo, una riga di 28 trattini e il totale.`,
starter: `struct Articolo {
    nome: String,
    prezzo: f64,
    quantita: u32,
}

impl Articolo {
    fn totale(&self) -> f64 {
        self.prezzo * self.quantita as f64
    }
}

struct Lista {
    articoli: Vec<Articolo>,
}

impl Lista {
    fn new() -> Self {
        Lista { articoli: Vec::new() }
    }

    fn aggiungi(&mut self, nome: &str, prezzo: f64, quantita: u32) {
        self.articoli.push(Articolo { nome: nome.to_string(), prezzo, quantita });
    }

    fn totale(&self) -> f64 {
        self.articoli.iter().map(|a| a.totale()).sum()
    }

    fn scontrino(&self) {
        // TODO: per ogni articolo a in &self.articoli stampa:
        //   println!("{:<8}{:>3} x {:>5.2} = {:>6.2}", a.nome, a.quantita, a.prezzo, a.totale());
        // TODO: poi stampa "-".repeat(28)
        // TODO: infine println!("{:<22}{:>6.2}", "TOTALE", self.totale());
    }
}

fn main() {
    let mut lista = Lista::new();
    lista.aggiungi("Latte", 1.20, 3);
    lista.aggiungi("Pane", 2.50, 1);
    lista.aggiungi("Mele", 0.40, 6);
    lista.aggiungi("Caffè", 3.90, 2);
    lista.scontrino();
}`,
solution: `struct Articolo {
    nome: String,
    prezzo: f64,
    quantita: u32,
}

impl Articolo {
    fn totale(&self) -> f64 {
        self.prezzo * self.quantita as f64
    }
}

struct Lista {
    articoli: Vec<Articolo>,
}

impl Lista {
    fn new() -> Self {
        Lista { articoli: Vec::new() }
    }

    fn aggiungi(&mut self, nome: &str, prezzo: f64, quantita: u32) {
        self.articoli.push(Articolo { nome: nome.to_string(), prezzo, quantita });
    }

    fn totale(&self) -> f64 {
        self.articoli.iter().map(|a| a.totale()).sum()
    }

    fn scontrino(&self) {
        for a in &self.articoli {
            println!("{:<8}{:>3} x {:>5.2} = {:>6.2}", a.nome, a.quantita, a.prezzo, a.totale());
        }
        println!("{}", "-".repeat(28));
        println!("{:<22}{:>6.2}", "TOTALE", self.totale());
    }
}

fn main() {
    let mut lista = Lista::new();
    lista.aggiungi("Latte", 1.20, 3);
    lista.aggiungi("Pane", 2.50, 1);
    lista.aggiungi("Mele", 0.40, 6);
    lista.aggiungi("Caffè", 3.90, 2);
    lista.scontrino();
}`,
checks: [
 [/for\s+\w+\s+in\s+&\s*self\s*\.\s*articoli|self\s*\.\s*articoli\s*\.\s*iter\s*\(\s*\)\s*\.\s*for_each/, "Scorre gli articoli", "for a in &self.articoli { … }"],
 [/\{:<8\}\{:>3\} x \{:>5\.2\} = \{:>6\.2\}/, "Riga allineata in colonne", "Copia il formato {:<8}{:>3} x {:>5.2} = {:>6.2}"],
 [/"-"\s*\.\s*repeat\s*\(\s*28\s*\)/, "Riga di 28 trattini", "println!(\"{}\", \"-\".repeat(28));"],
 [/"TOTALE"/, "Riga del totale", "println!(\"{:<22}{:>6.2}\", \"TOTALE\", self.totale());"]
],
out: ""
}
]
},
{
id: "testo", title: "Analizzatore di testo", short: "HashMap e ordinamenti per un istogramma di parole",
uses: "String, &str, HashMap, sort_by, closure",
intro: "Prendi un testo, spezzalo in parole pulite, conta le frequenze e disegna un istogramma delle parole più usate.",
steps: [
{
title: "Parole pulite",
theory: `<p><code>split_whitespace()</code> divide un testo sugli spazi. Ogni pezzo può però portarsi dietro punteggiatura: <code>trim_matches(|c: char| !c.is_alphanumeric())</code> toglie dai bordi tutto ciò che non è lettera o cifra. Poi <code>to_lowercase()</code> rende "Il" e "il" la stessa parola, e <code>filter</code> scarta i pezzi rimasti vuoti.</p>`,
task: `Completa <code>parole</code> con una catena di iteratori che restituisce un <code>Vec&lt;String&gt;</code>.`,
starter: `fn parole(testo: &str) -> Vec<String> {
    // TODO: testo.split_whitespace()
    //   .map(|p| p.trim_matches(|c: char| !c.is_alphanumeric()).to_lowercase())
    //   .filter(|p| !p.is_empty())
    //   .collect()
    Vec::new()
}

fn main() {
    let testo = "Il gatto dorme. Il cane abbaia al gatto, e il gatto scappa!";
    let p = parole(testo);
    println!("{} parole", p.len());
    println!("{:?}", &p[..4]);
}`,
solution: `fn parole(testo: &str) -> Vec<String> {
    testo
        .split_whitespace()
        .map(|p| p.trim_matches(|c: char| !c.is_alphanumeric()).to_lowercase())
        .filter(|p| !p.is_empty())
        .collect()
}

fn main() {
    let testo = "Il gatto dorme. Il cane abbaia al gatto, e il gatto scappa!";
    let p = parole(testo);
    println!("{} parole", p.len());
    println!("{:?}", &p[..4]);
}`,
checks: [
 [/split_whitespace\s*\(\s*\)/, "Divide sugli spazi", "testo.split_whitespace()"],
 [/trim_matches\s*\(/, "Toglie la punteggiatura", ".map(|p| p.trim_matches(|c: char| !c.is_alphanumeric()).to_lowercase())"],
 [/to_lowercase\s*\(\s*\)/, "Tutto minuscolo", "Aggiungi .to_lowercase() dentro il map."],
 [/\.collect\s*\(\s*\)/, "Raccoglie in un Vec", "Chiudi la catena con .collect()"]
],
out: ""
},
{
title: "Contare le frequenze",
theory: `<p>Ora contiamo con una <code>HashMap&lt;String, usize&gt;</code>. Scorrendo <code>parole</code> per valore (<code>for p in parole</code>) ogni <code>String</code> viene spostata dentro la mappa come chiave: non serve clonare. Il vettore non si potrà più usare, ma non ci serve.</p>`,
task: `Completa <code>frequenze</code>.`,
starter: `use std::collections::HashMap;

fn parole(testo: &str) -> Vec<String> {
    testo
        .split_whitespace()
        .map(|p| p.trim_matches(|c: char| !c.is_alphanumeric()).to_lowercase())
        .filter(|p| !p.is_empty())
        .collect()
}

fn frequenze(parole: Vec<String>) -> HashMap<String, usize> {
    // TODO: crea una HashMap mutabile
    // TODO: per ogni parola: *mappa.entry(p).or_insert(0) += 1;
    // TODO: restituisci la mappa
    HashMap::new()
}

fn main() {
    let testo = "Il gatto dorme. Il cane abbaia al gatto, e il gatto scappa!";
    let f = frequenze(parole(testo));
    println!("il: {}", f["il"]);
    println!("gatto: {}", f["gatto"]);
    println!("cane: {}", f["cane"]);
    println!("parole diverse: {}", f.len());
}`,
solution: `use std::collections::HashMap;

fn parole(testo: &str) -> Vec<String> {
    testo
        .split_whitespace()
        .map(|p| p.trim_matches(|c: char| !c.is_alphanumeric()).to_lowercase())
        .filter(|p| !p.is_empty())
        .collect()
}

fn frequenze(parole: Vec<String>) -> HashMap<String, usize> {
    let mut mappa = HashMap::new();
    for p in parole {
        *mappa.entry(p).or_insert(0) += 1;
    }
    mappa
}

fn main() {
    let testo = "Il gatto dorme. Il cane abbaia al gatto, e il gatto scappa!";
    let f = frequenze(parole(testo));
    println!("il: {}", f["il"]);
    println!("gatto: {}", f["gatto"]);
    println!("cane: {}", f["cane"]);
    println!("parole diverse: {}", f.len());
}`,
checks: [
 [/let\s+mut\s+\w+\s*(:\s*HashMap[^=]*)?=\s*HashMap::new\s*\(\s*\)/, "HashMap mutabile", "let mut mappa = HashMap::new();"],
 [/for\s+\w+\s+in\s+&?\s*parole/, "Scorre le parole", "for p in parole { … }"],
 [/\.entry\s*\([\s\S]*?\.or_insert\s*\(\s*0\s*\)\s*\+=\s*1/, "Incrementa con entry", "*mappa.entry(p).or_insert(0) += 1;"],
 [/fn\s+frequenze[\s\S]*?\n\s*mappa\s*\n\}|fn\s+frequenze[\s\S]*?return\s+\w+\s*;/, "Restituisce la mappa", "L'ultima riga della funzione deve essere il nome della mappa, senza ;"]
],
out: ""
},
{
title: "Le più frequenti",
theory: `<p>Una <code>HashMap</code> non ha un ordine. Per una classifica la trasformiamo in un <code>Vec</code> di coppie <code>(parola, conteggio)</code> con <code>into_iter().collect()</code>, poi la ordiniamo con <code>sort_by</code> e una closure che confronta due elementi.</p>
<p><code>b.1.cmp(&amp;a.1)</code> ordina per conteggio decrescente (nota: <code>b</code> prima di <code>a</code>), e <code>.then(a.0.cmp(&amp;b.0))</code> spezza i pareggi in ordine alfabetico, così il risultato è sempre lo stesso.</p>`,
task: `Completa <code>classifica</code> e stampa le prime 4 parole.`,
starter: `use std::collections::HashMap;

fn parole(testo: &str) -> Vec<String> {
    testo
        .split_whitespace()
        .map(|p| p.trim_matches(|c: char| !c.is_alphanumeric()).to_lowercase())
        .filter(|p| !p.is_empty())
        .collect()
}

fn frequenze(parole: Vec<String>) -> HashMap<String, usize> {
    let mut mappa = HashMap::new();
    for p in parole {
        *mappa.entry(p).or_insert(0) += 1;
    }
    mappa
}

fn classifica(f: HashMap<String, usize>) -> Vec<(String, usize)> {
    // TODO: let mut v: Vec<(String, usize)> = f.into_iter().collect();
    // TODO: v.sort_by(|a, b| b.1.cmp(&a.1).then(a.0.cmp(&b.0)));
    // TODO: restituisci v
    Vec::new()
}

fn main() {
    let testo = "Il gatto dorme. Il cane abbaia al gatto, e il gatto scappa! Il cane è contento.";
    let top = classifica(frequenze(parole(testo)));
    for (parola, n) in top.iter().take(4) {
        println!("{parola}: {n}");
    }
}`,
solution: `use std::collections::HashMap;

fn parole(testo: &str) -> Vec<String> {
    testo
        .split_whitespace()
        .map(|p| p.trim_matches(|c: char| !c.is_alphanumeric()).to_lowercase())
        .filter(|p| !p.is_empty())
        .collect()
}

fn frequenze(parole: Vec<String>) -> HashMap<String, usize> {
    let mut mappa = HashMap::new();
    for p in parole {
        *mappa.entry(p).or_insert(0) += 1;
    }
    mappa
}

fn classifica(f: HashMap<String, usize>) -> Vec<(String, usize)> {
    let mut v: Vec<(String, usize)> = f.into_iter().collect();
    v.sort_by(|a, b| b.1.cmp(&a.1).then(a.0.cmp(&b.0)));
    v
}

fn main() {
    let testo = "Il gatto dorme. Il cane abbaia al gatto, e il gatto scappa! Il cane è contento.";
    let top = classifica(frequenze(parole(testo)));
    for (parola, n) in top.iter().take(4) {
        println!("{parola}: {n}");
    }
}`,
checks: [
 [/into_iter\s*\(\s*\)\s*\.\s*collect/, "Mappa trasformata in Vec", "let mut v: Vec<(String, usize)> = f.into_iter().collect();"],
 [/sort_by\s*\(\s*\|\s*a\s*,\s*b\s*\|\s*b\s*\.\s*1\s*\.\s*cmp\s*\(\s*&\s*a\s*\.\s*1\s*\)/, "Ordina per conteggio decrescente", "v.sort_by(|a, b| b.1.cmp(&a.1) …)"],
 [/\.then\s*\(\s*a\s*\.\s*0\s*\.\s*cmp\s*\(\s*&\s*b\s*\.\s*0\s*\)\s*\)/, "Pareggi in ordine alfabetico", ".then(a.0.cmp(&b.0))"]
],
out: ""
},
{
title: "L'istogramma",
theory: `<p>Ultimo tocco: trasformiamo i numeri in barre. Per ogni parola stampiamo il nome allineato su 8 caratteri, una barra di <code>█</code> ripetuta <code>n</code> volte e il conteggio. <code>"█".repeat(n)</code> funziona con qualunque stringa, anche con caratteri Unicode.</p>`,
task: `Completa <code>istogramma</code>, che stampa le prime <code>quante</code> parole della classifica.`,
starter: `use std::collections::HashMap;

fn parole(testo: &str) -> Vec<String> {
    testo
        .split_whitespace()
        .map(|p| p.trim_matches(|c: char| !c.is_alphanumeric()).to_lowercase())
        .filter(|p| !p.is_empty())
        .collect()
}

fn frequenze(parole: Vec<String>) -> HashMap<String, usize> {
    let mut mappa = HashMap::new();
    for p in parole {
        *mappa.entry(p).or_insert(0) += 1;
    }
    mappa
}

fn classifica(f: HashMap<String, usize>) -> Vec<(String, usize)> {
    let mut v: Vec<(String, usize)> = f.into_iter().collect();
    v.sort_by(|a, b| b.1.cmp(&a.1).then(a.0.cmp(&b.0)));
    v
}

fn istogramma(top: &[(String, usize)], quante: usize) {
    // TODO: per ogni (parola, n) in top.iter().take(quante):
    //   println!("{:<8} {} {}", parola, "█".repeat(*n), n);
}

fn main() {
    let testo = "Il gatto dorme. Il cane abbaia al gatto, e il gatto scappa! \\
                 Il cane è contento, il gatto no. Il gatto torna a dormire.";
    let top = classifica(frequenze(parole(testo)));
    istogramma(&top, 5);
}`,
solution: `use std::collections::HashMap;

fn parole(testo: &str) -> Vec<String> {
    testo
        .split_whitespace()
        .map(|p| p.trim_matches(|c: char| !c.is_alphanumeric()).to_lowercase())
        .filter(|p| !p.is_empty())
        .collect()
}

fn frequenze(parole: Vec<String>) -> HashMap<String, usize> {
    let mut mappa = HashMap::new();
    for p in parole {
        *mappa.entry(p).or_insert(0) += 1;
    }
    mappa
}

fn classifica(f: HashMap<String, usize>) -> Vec<(String, usize)> {
    let mut v: Vec<(String, usize)> = f.into_iter().collect();
    v.sort_by(|a, b| b.1.cmp(&a.1).then(a.0.cmp(&b.0)));
    v
}

fn istogramma(top: &[(String, usize)], quante: usize) {
    for (parola, n) in top.iter().take(quante) {
        println!("{:<8} {} {}", parola, "█".repeat(*n), n);
    }
}

fn main() {
    let testo = "Il gatto dorme. Il cane abbaia al gatto, e il gatto scappa! \\
                 Il cane è contento, il gatto no. Il gatto torna a dormire.";
    let top = classifica(frequenze(parole(testo)));
    istogramma(&top, 5);
}`,
checks: [
 [/for\s+\(\s*\w+\s*,\s*\w+\s*\)\s+in\s+top\s*\.\s*iter\s*\(\s*\)\s*\.\s*take\s*\(\s*quante\s*\)/, "Prende le prime parole", "for (parola, n) in top.iter().take(quante) { … }"],
 [/"█"\s*\.\s*repeat\s*\(\s*\*\s*\w+\s*\)/, "Barra di █ lunga n", "\"█\".repeat(*n): n è un riferimento, quindi serve *"],
 [/\{:<8\}/, "Nome allineato su 8 caratteri", "println!(\"{:<8} {} {}\", parola, \"█\".repeat(*n), n);"]
],
out: ""
}
]
}
];

if (typeof module !== "undefined") module.exports = { LESSONS, PROJECTS, ERRS, GLOSSARY };
