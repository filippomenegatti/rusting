// Frammenti di codice nella teoria. test.js li compila tutti:
//   snip(codice, output?)   deve compilare ed eseguire, e se indicato stampare esattamente output;
//   snipErr(errore, codice) deve fallire: con un codice come "E0384", con "compile" per un
//                           errore di compilazione qualsiasi, con "panic" durante l'esecuzione.
// Un frammento senza fn main viene eseguito dentro un fn main.
const _html = s => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const snip = (src, out) => `<pre class="code snip"${out !== undefined ? ` data-out="${_html(out)}"` : ""}>${_html(src)}</pre>`;
const snipErr = (err, src) => `<pre class="code snip" data-err="${err}">${_html(src)}</pre>`;
const R = String.raw;

const LESSONS = [
{
id: "ciao", title: "Ciao, mondo", short: "main, println! e commenti",
theory: `<h3>Il programma più piccolo</h3>
<p>Ogni programma Rust parte dalla funzione <code>main</code>: è il punto da cui il sistema operativo comincia a eseguire. <code>fn</code> dichiara una funzione, le parentesi tonde contengono i parametri (qui nessuno) e le graffe racchiudono il corpo. Ogni istruzione termina con <code>;</code>. Per convenzione si indenta con quattro spazi, e il comando <code>cargo fmt</code> sistema la formattazione da solo.</p>
<h3>Compilare prima di eseguire</h3>
<p>Rust è un linguaggio <strong>compilato</strong>: il compilatore <code>rustc</code> legge tutto il programma, lo controlla e lo traduce in un eseguibile. Solo dopo il programma gira. Molti errori che in altri linguaggi scopri durante l'esecuzione, magari dopo ore, qui li scopri prima ancora di partire, con un messaggio che indica la riga e spesso la correzione.</p>
<p>Sul tuo computer crei un progetto con <code>cargo new mio_progetto</code> e lo compili ed esegui con <code>cargo run</code>. In questa app il pulsante Verifica fa la stessa cosa sul Rust Playground.</p>
<p class="py"><b>Se vieni da Python</b>Python legge ed esegue il codice riga per riga, e un errore di battitura in un ramo raro emerge solo quando quel ramo viene eseguito. In Rust un programma con un errore non parte proprio.</p>
<h3>println! e i segnaposto</h3>
<p><code>println!</code> stampa una riga di testo. Il punto esclamativo indica che è una <strong>macro</strong>: non una funzione, ma un pezzo di codice che il compilatore espande prima di compilare. Il vantaggio è che il compilatore controlla la stringa di formato: se i segnaposto e gli argomenti non tornano, il programma non compila.</p>
<p>Dentro la stringa, ogni <code>{}</code> viene sostituito dal prossimo argomento, nell'ordine. Puoi anche indicare la posizione, <code>{0}</code>, <code>{1}</code>, oppure scrivere tra le graffe il nome di una variabile, come nelle f-string di Python. Per stampare una graffa vera si raddoppia: <code>{{</code>.</p>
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
<p>Tra le graffe va solo il nome di una variabile, non un'espressione: <code>{anni + 1}</code> non compila, e si scrive <code>println!("{}", anni + 1)</code>. Anche un argomento in meno non compila:</p>
${snipErr("compile", R`let anni = 36;
println!("{} ha {} anni", anni); // due segnaposto, un argomento`)}
<h3>Commenti</h3>
<p>Un commento comincia con <code>//</code> e arriva a fine riga; <code>/* … */</code> può occupare più righe. I commenti con tre barre, <code>///</code>, documentano la funzione che segue: <code>cargo doc</code> li trasforma in una pagina di documentazione.</p>`,
example: `fn main() {
    println!("Ciao, mondo!");
    let nome = "Ferris";
    println!("Ciao, {}!", nome);
    println!("{nome} ha {} zampe", 8);
}`,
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
theory: `<h3>let: dare un nome a un valore</h3>
<p><code>let x = 5;</code> crea una variabile: lega il nome <code>x</code> al valore <code>5</code>. In Rust questo legame è <strong>immutabile</strong> per default: una volta assegnato, il valore non cambia. Se provi a riassegnarlo, il programma non compila.</p>
${snipErr("E0384", R`let x = 5;
x = 6; // error[E0384]: cannot assign twice to immutable variable`)}
<p>Può sembrare una scomodità, ma è una garanzia: quando leggi <code>let totale = …</code> sai che <code>totale</code> varrà quello fino alla fine del blocco, senza dover cercare se qualche riga più sotto lo cambia. La maggior parte delle variabili, in un programma, non ha bisogno di cambiare.</p>
<h3>mut: una variabile che cambia</h3>
<p>Quando un valore deve cambiare, come un contatore o un totale, lo dichiari con <code>let mut</code>. Da lì puoi riassegnarlo con <code>=</code> o con gli operatori composti <code>+=</code>, <code>-=</code>, <code>*=</code>. La variabile resta la stessa, cambia solo il valore che contiene, e quindi il <strong>tipo non può cambiare</strong>:</p>
${snip(R`let mut punti = 10;
punti += 5;
punti = punti * 2;
println!("{punti}");`, R`30`)}
${snipErr("E0308", R`let mut punti = 10;
punti = "tanti"; // error[E0308]: mismatched types: punti è un intero`)}
<p>Se scrivi <code>mut</code> ma non modifichi mai la variabile, il compilatore ti avvisa con un warning: <code>mut</code> è un'informazione per chi legge, e deve essere vera.</p>
<h3>Shadowing: un nuovo let con lo stesso nome</h3>
<p>Puoi scrivere di nuovo <code>let</code> con un nome già usato. Non stai modificando la vecchia variabile: ne crei una <strong>nuova</strong>, che da quel punto nasconde la precedente (in inglese <em>shadowing</em>, mettere in ombra). La nuova variabile può avere un tipo diverso, ed è di nuovo immutabile.</p>
${snip(R`let eta = "42";             // &str: testo, per esempio letto da un file
let eta: u32 = eta.parse().unwrap(); // u32: lo stesso dato, ora come numero
let eta = eta + 1;
println!("{eta}");`, R`43`)}
<p>È l'uso tipico dello shadowing: trasformare un valore passo per passo tenendo lo stesso nome, invece di inventare <code>eta_testo</code>, <code>eta_numero</code> e così via. Ogni passaggio è una variabile immutabile, quindi nessuno può cambiarla per sbaglio dopo.</p>
<h3>mut e shadowing a confronto</h3>
<table><tr><th></th><th><code>let mut x</code> e poi <code>x = …</code></th><th><code>let x</code> e poi <code>let x = …</code></th></tr>
<tr><td>Cosa succede</td><td>cambia il valore della stessa variabile</td><td>nasce una variabile nuova che nasconde la vecchia</td></tr>
<tr><td>Tipo</td><td>resta sempre lo stesso</td><td>può cambiare</td></tr>
<tr><td>Dopo</td><td>si può modificare ancora</td><td>è immutabile, salvo <code>let mut</code></td></tr>
<tr><td>Nei blocchi</td><td>la modifica resta dopo la <code>}</code></td><td>la nuova variabile sparisce alla <code>}</code></td></tr></table>
<p>L'ultima riga è la differenza che sorprende di più. Una variabile vive fino alla graffa che chiude il suo blocco. Se fai shadowing dentro un blocco, fuori dal blocco torni a vedere la variabile originale; con <code>mut</code>, invece, la modifica resta:</p>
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
<p>Per lo stesso motivo, uno shadowing dentro un ciclo è un errore classico: sembra un accumulo, ma ogni giro crea una variabile nuova che sparisce alla fine del giro.</p>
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
<p><code>const MAX_PUNTI: u32 = 100;</code> definisce una costante. A differenza di <code>let</code>: il tipo va sempre scritto, il valore deve essere calcolabile durante la compilazione (non può venire, per esempio, da un input), non può mai essere <code>mut</code>, e può stare anche fuori da ogni funzione, visibile a tutto il file. Per convenzione si scrive in MAIUSCOLO con i trattini bassi.</p>
<p class="py"><b>Se vieni da Python</b>In Python ogni assegnazione può cambiare valore e tipo di un nome, e le costanti sono solo una convenzione di stile. In Rust lo shadowing somiglia a riassegnare un nome in Python; <code>mut</code> serve quando vuoi davvero aggiornare lo stesso valore; <code>const</code> è controllato dal compilatore.</p>`,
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
task: `Questo programma non compila. Rendi <code>punti</code> mutabile e usa lo shadowing per trasformare la stringa <code>testo</code> in un numero <code>i32</code>.`,
starter: `fn main() {
    let punti = 10;
    // TODO: fai in modo che punti possa cambiare
    punti += 5;
    println!("Punti: {punti}");

    let testo = "42";
    // TODO: usa lo shadowing per trasformare testo in un numero
    // suggerimento: let testo: i32 = testo.parse().unwrap();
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
theory: `<h3>Tipi statici, ma dedotti</h3>
<p>Ogni valore in Rust ha un tipo, deciso durante la compilazione e mai cambiato dopo. Quasi sempre non devi scriverlo: il compilatore lo deduce da come usi il valore. Lo scrivi quando la deduzione non basta, per esempio con <code>parse()</code>, che può produrre molti tipi diversi e deve sapere quale vuoi:</p>
${snip(R`let a = 5;                         // i32, il default per gli interi
let b = 2.5;                       // f64, il default per i decimali
let c: u8 = 200;                   // tipo scritto: annotazione
let d = "42".parse::<i64>().unwrap(); // tipo indicato al metodo
let e = 1_000_000u32;              // suffisso e trattini bassi per leggere meglio
println!("{a} {b} {c} {d} {e}");`, R`5 2.5 200 42 1000000`)}
<h3>Interi: dimensione e segno</h3>
<p>Gli interi hanno una dimensione fissa in bit e possono avere segno (<code>i</code>) o no (<code>u</code>). Più bit vuol dire valori più grandi, e più memoria.</p>
<table><tr><th>Tipo</th><th>Valori</th><th>Quando usarlo</th></tr>
<tr><td><code>u8</code></td><td>da 0 a 255</td><td>byte, piccoli valori</td></tr>
<tr><td><code>i32</code></td><td>circa ±2,1 miliardi</td><td>il default per i numeri interi</td></tr>
<tr><td><code>i64</code>, <code>u64</code></td><td>circa ±9,2 miliardi di miliardi</td><td>valori grandi, importi in centesimi</td></tr>
<tr><td><code>usize</code></td><td>da 0 alla dimensione della memoria</td><td>indici e lunghezze: <code>len()</code> restituisce un <code>usize</code></td></tr></table>
<p>Cosa succede se un calcolo supera il massimo? In modalità debug, quella del Playground e di <code>cargo run</code>, il programma si ferma con un <em>panic</em> invece di produrre in silenzio un numero sbagliato. Quando un superamento è possibile, i metodi <code>checked_add</code>, <code>saturating_add</code> e simili dicono esplicitamente cosa fare.</p>
${snipErr("panic", R`let x: u8 = "255".parse().unwrap();
let y = x + 1; // panic: attempt to add with overflow
println!("{y}");`)}
${snip(R`let x: u8 = 250;
println!("{:?}", x.checked_add(10));    // None: non ci sta
println!("{}", x.saturating_add(10));   // 255: si ferma al massimo`, R`None
255`)}
<h3>Decimali e divisioni</h3>
<p>I decimali sono <code>f64</code> (il default) e <code>f32</code>. Sono approssimati in binario, come in quasi tutti i linguaggi: <code>0.1 + 0.2</code> non vale esattamente <code>0.3</code>. Per i soldi si usano gli interi in centesimi, come vedrai nei progetti.</p>
<p>La divisione tra interi tronca verso lo zero, e <code>%</code> dà il resto. Tra decimali la divisione è quella che ti aspetti.</p>
${snip(R`println!("{}", 7 / 2);      // 3: divisione intera
println!("{}", 7 % 2);      // 1: resto
println!("{}", -7 / 2);     // -3: tronca verso lo zero
println!("{}", 7.0 / 2.0);  // 3.5
println!("{}", 0.1 + 0.2);`, R`3
1
-3
3.5
0.30000000000000004`)}
<h3>Nessuna conversione automatica</h3>
<p>Rust non mescola mai tipi numerici diversi da solo: <code>1 + 2.0</code> non compila, e nemmeno un <code>i32</code> più un <code>i64</code>. La conversione la scrivi tu con <code>as</code>. Attenzione a cosa fa <code>as</code> quando il valore non ci sta: da decimale a intero tronca e si ferma ai limiti, tra interi riparte da capo. Se vuoi sapere se la conversione è riuscita, c'è <code>try_from</code>.</p>
${snipErr("E0277", R`let x = 1 + 2.0; // error[E0277]: cannot add a float to an integer`)}
${snip(R`let n = 7;
let media = n as f64 / 2.0;     // 3.5
let troncato = 3.99_f64 as i32; // 3: tronca
let grande = 300_i32;
println!("{media} {troncato} {}", grande as u8); // 44: 300 - 256
println!("{:?}", u8::try_from(grande).is_ok());  // false: non ci sta`, R`3.5 3 44
false`)}
<h3>bool e char</h3>
<p><code>bool</code> vale <code>true</code> o <code>false</code>. <code>char</code> è un singolo carattere Unicode tra apici singoli: <code>'a'</code>, <code>'è'</code>, perfino <code>'🦀'</code>. Occupa sempre 4 byte. Non confonderlo con il testo tra virgolette doppie, <code>"a"</code>, che è una stringa.</p>
<h3>Tuple e array</h3>
<p>Una <strong>tupla</strong> raggruppa un numero fisso di valori, anche di tipi diversi: <code>(i32, f64, char)</code>. Si legge per posizione, <code>t.0</code>, oppure si scompone con <code>let (a, b, c) = t;</code>. La tupla vuota <code>()</code> si chiama <em>unit</em> e significa «nessun valore»: è ciò che restituisce una funzione che non restituisce niente.</p>
<p>Un <strong>array</strong> contiene un numero fisso di valori dello stesso tipo, e la lunghezza fa parte del tipo: <code>[i32; 4]</code> è diverso da <code>[i32; 5]</code>. <code>[0; 5]</code> crea cinque zeri. Un indice fuori dai limiti ferma il programma con un panic invece di leggere memoria a caso; <code>get</code> restituisce invece un valore facoltativo che puoi controllare.</p>
${snip(R`let voti = [7, 8, 6, 9];
let i = 10;
println!("{} voti, il primo è {}", voti.len(), voti[0]);
println!("{:?}", voti.get(i)); // None: niente panic`, R`4 voti, il primo è 7
None`)}
<p class="py"><b>Se vieni da Python</b>In Python un <code>int</code> non ha limiti e <code>7 / 2</code> fa <code>3.5</code>. In Rust ogni intero ha una dimensione, <code>7 / 2</code> fa <code>3</code>, e una lista che cresce non è un array ma un <code>Vec</code>, che vedrai più avanti.</p>`,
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
task: `Somma i quattro voti usando gli indici, calcola la media come <code>f64</code> e stampa <code>Luca (classe 2): media 7.5</code> leggendo nome e classe dalla tupla.`,
starter: `fn main() {
    let voti: [i32; 4] = [7, 8, 6, 9];
    // TODO: somma i quattro voti usando gli indici (voti[0] + ...)
    let somma = 0;
    // TODO: calcola la media come f64 (usa "as f64" e dividi per 4.0)
    let media = 0.0;
    let studente: (&str, u32) = ("Luca", 2);
    // TODO: stampa "Luca (classe 2): media 7.5" usando studente.0 e studente.1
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
theory: `<h3>La firma è un contratto</h3>
<p>Una funzione si dichiara con <code>fn nome(parametro: Tipo) -&gt; TipoRestituito</code>. I tipi dei parametri e del risultato vanno sempre scritti: dentro il corpo Rust deduce i tipi, ma la firma è il contratto tra chi scrive la funzione e chi la usa, e non viene mai dedotta. Se manca <code>-&gt;</code>, la funzione restituisce <code>()</code>, cioè niente.</p>
<p>I nomi si scrivono in <code>snake_case</code> (il compilatore avvisa se non lo fai), e l'ordine nel file non conta: puoi chiamare una funzione definita più sotto.</p>
<h3>Espressioni e istruzioni</h3>
<p>In Rust quasi tutto è un'<strong>espressione</strong>, cioè produce un valore: <code>2 + 3</code>, una chiamata di funzione, un <code>if</code>, perfino un blocco tra graffe, che vale quanto la sua ultima espressione. Un'<strong>istruzione</strong> invece fa qualcosa e non produce valore: <code>let</code>, oppure un'espressione seguita da <code>;</code>, che ne scarta il risultato.</p>
${snip(R`let area = {
    let base = 3;
    let altezza = 4;
    base * altezza   // nessun ;: è il valore del blocco
};
println!("{area}");`, R`12`)}
<h3>Il valore restituito, e il punto e virgola</h3>
<p>Il corpo di una funzione è un blocco: la sua ultima espressione, <strong>senza</strong> punto e virgola, è il valore restituito. Con il <code>;</code> diventa un'istruzione, il blocco non vale più niente, e il compilatore protesta perché avevi promesso un risultato. È l'errore più comune all'inizio, e il messaggio suggerisce proprio di togliere il punto e virgola.</p>
${snipErr("E0308", R`fn doppio(n: i32) -> i32 {
    n * 2; // il ; scarta il valore: la funzione restituirebbe ()
}

fn main() {
    println!("{}", doppio(4));
}`)}
<p><code>return valore;</code> esiste e si usa soprattutto per uscire in anticipo, per esempio quando un caso particolare ha già la sua risposta:</p>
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
${snip(R`fn min_max(a: i32, b: i32) -> (i32, i32) {
    if a < b { (a, b) } else { (b, a) }
}

fn main() {
    let (piccolo, grande) = min_max(9, 4);
    println!("{piccolo} {grande}");
}`, R`4 9`)}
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
task: `Scrivi <code>area_rettangolo</code>, che riceve base e altezza <code>f64</code> e restituisce l'area, ed <code>e_pari</code>, che riceve un <code>i32</code> e restituisce un <code>bool</code>.`,
starter: `// TODO: scrivi area_rettangolo(base: f64, altezza: f64) -> f64

// TODO: scrivi e_pari(n: i32) -> bool  (suggerimento: n % 2 == 0)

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
theory: `<h3>if vuole un bool</h3>
<p><code>if</code> non vuole parentesi attorno alla condizione, ma vuole sempre le graffe attorno al corpo, anche per una sola riga. La condizione deve essere un <code>bool</code>: Rust non considera «vero» un numero diverso da zero o una lista non vuota.</p>
${snipErr("E0308", R`let n = 3;
if n {               // error[E0308]: expected bool, found integer
    println!("non zero");
}`)}
<p>Si scrive la condizione per esteso: <code>if n != 0</code>, <code>if !lista.is_empty()</code>. Gli operatori sono quelli consueti: <code>==</code>, <code>!=</code>, <code>&lt;</code>, <code>&lt;=</code>, e per combinare <code>&amp;&amp;</code> (e), <code>||</code> (o), <code>!</code> (non). <code>&amp;&amp;</code> e <code>||</code> valutano la seconda parte solo se serve.</p>
<h3>if è un'espressione</h3>
<p>Come un blocco, un <code>if</code> produce un valore: quello del ramo eseguito. Puoi assegnarlo direttamente, al posto dell'operatore ternario di altri linguaggi. Due regole ne discendono: i rami devono produrre lo <strong>stesso tipo</strong>, e se usi il valore serve l'<code>else</code>, altrimenti nel caso falso non ci sarebbe niente da assegnare.</p>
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
theory: `<h3>Perché parlare di memoria</h3>
<p>In Python o in Java la memoria la gestisce un garbage collector: crei oggetti, e ogni tanto un componente del runtime libera quelli che nessuno usa più. In C la gestisci a mano, e sbagliare vuol dire crash o falle di sicurezza. Rust fa una terza cosa: decide durante la compilazione quando ogni dato va liberato. Per capire come, serve un'idea di dove stanno i dati.</p>
<h3>Lo stack</h3>
<p>Lo <strong>stack</strong> è una pila veloce e ordinata. Quando una funzione parte, le sue variabili locali vengono impilate; quando finisce, spariscono tutte insieme. Per funzionare così, ogni valore sullo stack deve avere una dimensione nota già durante la compilazione: un <code>i32</code> occupa 4 byte, un <code>bool</code> 1, una tupla <code>(i32, i32)</code> 8.</p>
<h3>Lo heap</h3>
<p>Lo <strong>heap</strong> serve per i dati la cui dimensione si conosce solo durante l'esecuzione o che possono crescere: il testo di una <code>String</code>, gli elementi di un <code>Vec</code>. Il programma chiede al sistema un'area di memoria, e prima o poi deve restituirla.</p>
<p>Una <code>String</code> è fatta di due parti. Sullo stack ci sono tre numeri di dimensione fissa: un puntatore all'inizio del testo, la lunghezza e la capacità (lo spazio già riservato). Nello heap ci sono i byte del testo. Un <code>Vec</code> è fatto allo stesso modo.</p>
${snip(R`let mut s = String::with_capacity(10);
s.push_str("Rust");
println!("lunghezza {}, capacità {}", s.len(), s.capacity());`, R`lunghezza 4, capacità 10`)}
<h3>Chi libera lo heap: il proprietario</h3>
<p>In Rust ogni dato nello heap ha un <strong>proprietario</strong>: la variabile che lo possiede. Quando il proprietario esce dal suo blocco, alla <code>}</code>, Rust libera automaticamente anche i dati nello heap. Non c'è garbage collector e non c'è <code>free</code> da scrivere: il compilatore inserisce la liberazione nel punto giusto.</p>
<p>Ma se due variabili possedessero lo stesso testo, alla fine del blocco verrebbe liberato due volte. Per questo assegnare una <code>String</code> a un'altra variabile non copia il testo e non lo condivide: copia solo i tre numeri sullo stack e <strong>sposta</strong> la proprietà. È il <em>move</em>, che vedrai nella prossima lezione.</p>
<h3>Copy: i valori che si copiano da soli</h3>
<p>Per i numeri, <code>bool</code> e <code>char</code> il problema non esiste: copiare qualche byte costa niente e non c'è nulla nello heap da liberare. Questi tipi implementano il trait <code>Copy</code>: assegnarli copia il valore, e l'originale resta valido.</p>
<p>Attenzione a non confondere le due cose: <code>Copy</code> non dipende da dove sta un valore, ma da una scelta del tipo. Una struct fatta di soli interi non è <code>Copy</code> finché non lo dichiari con <code>#[derive(Clone, Copy)]</code>, e lo puoi fare solo se tutti i campi sono <code>Copy</code>: una struct con una <code>String</code> non può esserlo. Un <code>Box&lt;i32&gt;</code> ha una dimensione fissa ma non è <code>Copy</code>, perché possiede un intero nello heap.</p>
<h3>Clone: la copia esplicita</h3>
<p>Quando vuoi davvero due copie indipendenti di un dato che non è <code>Copy</code>, chiami <code>.clone()</code>. Per <code>String</code> e <code>Vec</code> duplica anche i dati nello heap, quindi costa tempo e memoria in proporzione alla dimensione: per questo Rust non lo fa mai da solo, e quando lo vedi nel codice sai che lì avviene una copia. Ogni tipo decide cosa vuol dire clonarlo: <code>Rc::clone</code>, per esempio, non copia i dati ma aggiunge un proprietario che li condivide.</p>
${snip(R`let a = String::from("ciao");
let mut b = a.clone(); // due testi indipendenti nello heap
b.push('!');
println!("{a} {b}");`, R`ciao ciao!`)}
<p>Stack e heap, qui e nel simulatore, sono un modello per ragionare su ownership e prestiti, non una descrizione esatta: il compilatore può tenere un valore in un registro o eliminarlo del tutto.</p>`,
example: `#[derive(Debug, Clone, Copy)]
struct Punto {
    x: i32,
    y: i32,
}

fn main() {
    let a = 5;
    let b = a; // i32 è Copy: a resta valida
    println!("{a} {b}");

    let p = Punto { x: 1, y: 2 };
    let q = p; // Punto è Copy grazie al derive
    println!("{:?} {:?}", p, q);

    let s = String::from("heap");
    let t = s.clone(); // copia esplicita, anche del testo
    println!("{s} {t} ({} byte)", s.len());
}`,
task: `Il programma non compila: <code>rosso</code> e <code>nome</code> vengono spostati e poi riusati. Rendi <code>Colore</code> copiabile con un <code>derive</code>, e usa <code>.clone()</code> per la <code>String</code>.`,
starter: `// TODO: aggiungi #[derive(Clone, Copy)] subito sopra la struct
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
    // TODO: fai in modo che nome resti utilizzabile (usa .clone())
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
theory: `<h3>Tre regole</h3>
<p>L'ownership è l'idea che permette a Rust di gestire la memoria senza garbage collector e senza <code>free</code> manuale. Si riassume in tre regole:</p>
<ul><li>ogni valore ha un solo <strong>proprietario</strong>;</li><li>il proprietario può cambiare, ma ce n'è sempre uno solo alla volta;</li><li>quando il proprietario esce dal suo blocco, il valore viene liberato.</li></ul>
<h3>Il move</h3>
<p>Con <code>let b = a;</code>, se <code>a</code> è una <code>String</code>, la proprietà passa a <code>b</code>: <code>a</code> è stata <strong>spostata</strong> e da lì in poi non si può più usare. Non è un errore durante l'esecuzione, è un errore di compilazione: il compilatore segue ogni valore e sa che <code>a</code> non possiede più niente.</p>
${snipErr("E0382", R`let a = String::from("ciao");
let b = a;          // move: ora il testo è di b
println!("{a}");    // error[E0382]: borrow of moved value: a`)}
<p>Il messaggio <em>value used here after move</em> indica tre punti: dove il valore è nato, dove è stato spostato e dove hai provato a usarlo. Spesso suggerisce anche la correzione, per esempio un <code>.clone()</code>.</p>
<h3>Passare valori alle funzioni</h3>
<p>Passare una <code>String</code> a una funzione la sposta, esattamente come un'assegnazione: la funzione diventa proprietaria e, quando finisce, il testo viene liberato. Restituire un valore sposta la proprietà verso chi chiama. I tipi <code>Copy</code> come gli interi, invece, vengono copiati e restano utilizzabili.</p>
${snip(R`fn consuma(s: String) -> usize {
    s.len()
} // qui s viene liberata

fn main() {
    let testo = String::from("Rust");
    let n = consuma(testo);
    // println!("{testo}"); // errore: testo è stato spostato in consuma
    let k = 5;
    let doppio = k * 2;      // k è Copy: resta valida
    println!("{n} {k} {doppio}");
}`, R`4 5 10`)}
<p>Spostare un valore in una funzione e farselo restituire funzionerebbe, ma è scomodo. Quasi sempre si fa un'altra cosa: si presta.</p>
<h3>Prestare: &amp; e &amp;mut</h3>
<p>Un <strong>riferimento</strong> permette di usare un valore senza possederlo. <code>&amp;s</code> è un prestito in sola lettura: puoi averne quanti vuoi insieme. <code>&amp;mut s</code> è un prestito che permette di modificare: ne puoi avere uno solo alla volta, e la variabile stessa deve essere <code>mut</code>. Il prestito si scrive sia nella firma della funzione sia nella chiamata: guardando <code>aggiungi(&amp;mut lista)</code> sai già che <code>lista</code> verrà modificata.</p>
${snip(R`fn conta(s: &String) -> usize {
    s.len()           // legge senza possedere
}

fn esclama(s: &mut String) {
    s.push('!');      // modifica il valore di chi chiama
}

fn main() {
    let mut saluto = String::from("ciao");
    let n = conta(&saluto);
    esclama(&mut saluto);
    println!("{saluto} {n}"); // saluto è ancora nostra
}`, R`ciao! 4`)}
<p>Il componente del compilatore che controlla queste regole si chiama <em>borrow checker</em>. La prossima lezione è dedicata a lui.</p>
<h3>&amp;str invece di &amp;String</h3>
<p>Quando una funzione deve solo leggere un testo, il parametro migliore è <code>&amp;str</code> e non <code>&amp;String</code>: accetta sia una <code>String</code> prestata, come <code>&amp;d</code>, sia un letterale come <code>"ciao"</code>, che è già un <code>&amp;str</code>. L'esempio e l'esercizio usano questa forma.</p>
<p>Attenzione: <code>len()</code> conta i <strong>byte</strong>, non i caratteri. «è» occupa due byte. Per contare i caratteri c'è <code>s.chars().count()</code>, che conta i valori Unicode: di solito corrispondono alle lettere che vedi, ma non sempre (un'emoji composta può valerne diversi).</p>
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
task: `Il programma non compila perché <code>frase</code> viene spostata nella prima funzione. Fai in modo che <code>conta_vocali</code> prenda in prestito il testo e che <code>urla</code> riceva un riferimento mutabile.`,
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
theory: `<h3>La regola in una frase</h3>
<p>In ogni momento puoi avere <strong>molti riferimenti in lettura</strong> (<code>&amp;T</code>) <strong>oppure un solo riferimento mutabile</strong> (<code>&amp;mut T</code>), mai entrambi insieme. Molti lettori o un solo scrittore.</p>
<h3>Perché esiste</h3>
<p>Il motivo è concreto. Un <code>Vec</code> tiene i suoi elementi in un'area dello heap. Se tieni un riferimento al primo elemento e intanto aggiungi elementi, il vettore può dover traslocare in un'area più grande e liberare quella vecchia: il tuo riferimento punterebbe a memoria già liberata. In C questo è un bug silenzioso che si manifesta a caso; in Rust è un errore di compilazione.</p>
${snipErr("E0502", R`let mut v = vec![1, 2, 3];
let primo = &v[0];   // prestito in lettura
v.push(4);           // error[E0502]: serve un prestito mutabile mentre primo è in uso
println!("{primo}");`)}
<p>Lo stesso vale se modifichi una lista mentre la scorri: il ciclo tiene un prestito in lettura per tutta la sua durata.</p>
${snipErr("E0502", R`let mut v = vec![1, 2, 3];
for x in &v {
    if *x == 2 {
        v.push(20); // modificare la lista mentre la scorri
    }
}`)}
<p>Due prestiti mutabili insieme sono vietati per una ragione simile: due parti del codice che modificano lo stesso dato senza coordinarsi sono l'origine delle <em>data race</em>.</p>
${snipErr("E0499", R`let mut s = String::from("a");
let r1 = &mut s;
let r2 = &mut s;   // error[E0499]: due prestiti mutabili insieme
r1.push('b');
r2.push('c');`)}
<h3>Quanto dura un prestito</h3>
<p>Un prestito dura dal momento in cui lo crei fino al suo <strong>ultimo utilizzo</strong>, non per forza fino alla fine del blocco. Il compilatore guarda dove usi davvero il riferimento. Per questo un errore come quello sopra si risolve spesso spostando una riga: se l'ultimo uso di <code>primo</code> viene prima del <code>push</code>, non c'è più conflitto.</p>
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
<h3>Arrivare al valore: *</h3>
<p>Un riferimento è un indirizzo. Per leggere o modificare il valore a cui punta si usa <code>*</code>, la <em>dereferenziazione</em>: <code>*x += 1</code> modifica il numero, non il riferimento. Con i metodi e con <code>println!</code> non serve: <code>r.len()</code> funziona anche se <code>r</code> è un <code>&amp;String</code>, perché Rust dereferenzia da solo quando chiami un metodo.</p>
${snip(R`fn incrementa(n: &mut i32) {
    *n += 1; // modifica il valore puntato
}

fn main() {
    let mut contatore = 0;
    incrementa(&mut contatore);
    incrementa(&mut contatore);
    let r = &contatore;
    println!("{contatore} {}", *r + 10);
}`, R`2 12`)}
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
task: `Il programma non compila (E0502): <code>piu_grande</code> è un riferimento dentro il vettore, ancora in uso quando lo modifichi. Trasformalo in una copia del valore e completa <code>azzera_negativi</code>.`,
starter: `fn azzera_negativi(v: &mut Vec<i32>) {
    // TODO: con v.iter_mut() porta a 0 ogni elemento negativo
    //       suggerimento: if *x < 0 { *x = 0; }
}

fn main() {
    let mut temperature = vec![3, -2, 7, -5, 1];
    // TODO: questo è un riferimento (&i32) che resta in uso fino al println!
    //       trasformalo in una copia: let piu_grande = *temperature.iter().max().unwrap();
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
    println!("{} ha {} anni", u.nome, u.eta);
}`, R`Ada ha 36 anni`)}
<h3>mut vale per tutta la struct</h3>
<p>Non esistono campi mutabili e campi immutabili: la mutabilità è della variabile. Con <code>let u</code> nessun campo si può cambiare; con <code>let mut u</code> tutti.</p>
${snipErr("E0594", R`struct Contatore { valore: u32 }

fn main() {
    let c = Contatore { valore: 0 };
    c.valore += 1; // error[E0594]: c non è mut
}`)}
<p>Per creare una variante di un valore esistente c'è la sintassi <code>..altro</code>, che prende i campi mancanti da un'altra struct. Attenzione: i campi che non sono <code>Copy</code>, come una <code>String</code>, vengono spostati.</p>
<h3>Metodi e impl</h3>
<p>Le funzioni che lavorano su una struct vanno in un blocco <code>impl</code>. Il primo parametro di un metodo dice come usa l'istanza, con le stesse regole dell'ownership:</p>
<table><tr><th>Primo parametro</th><th>Significato</th><th>Esempio</th></tr>
<tr><td><code>&amp;self</code></td><td>legge l'istanza</td><td><code>area</code>, <code>descrizione</code></td></tr>
<tr><td><code>&amp;mut self</code></td><td>modifica l'istanza, che deve essere <code>mut</code></td><td><code>deposita</code>, <code>raddoppia</code></td></tr>
<tr><td><code>self</code></td><td>prende possesso dell'istanza, che dopo non si può più usare</td><td>conversioni come <code>into_string</code></td></tr></table>
<p>Quando scrivi <code>r.area()</code>, Rust presta <code>r</code> da solo nel modo richiesto: è come scrivere <code>Rettangolo::area(&amp;r)</code>. Dentro il metodo, <code>self.base</code> è il campo dell'istanza.</p>
<h3>Funzioni associate e new</h3>
<p>Una funzione nel blocco <code>impl</code> senza <code>self</code> è una <strong>funzione associata</strong>: appartiene al tipo, non a un'istanza, e si chiama con <code>Tipo::funzione()</code>. Rust non ha costruttori speciali: per convenzione il costruttore è una funzione associata chiamata <code>new</code> che restituisce <code>Self</code>, un altro nome del tipo che stai implementando.</p>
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
<p>Una struct non si stampa con <code>{}</code>: Rust non può indovinare come mostrarla all'utente (lo deciderai implementando <code>Display</code>, nella lezione sui trait). Per il debug basta scrivere <code>#[derive(Debug)]</code> sopra la struct e usare <code>{:?}</code>, o <code>{:#?}</code> per una stampa su più righe.</p>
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
task: `Crea la struct <code>ContoBancario</code> con un costruttore, un metodo per depositare e uno che restituisce una descrizione formattata con due decimali.`,
starter: `// TODO: definisci la struct ContoBancario con i campi titolare: String e saldo: f64

impl ContoBancario {
    // TODO: fn new(titolare: &str) -> Self   (saldo iniziale 0.0)

    // TODO: fn deposita(&mut self, importo: f64)

    // TODO: fn descrizione(&self) -> String
    //       usa format!("{}: {:.2} €", self.titolare, self.saldo)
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
theory: `<h3>Un tipo che è una cosa tra tante</h3>
<p>Una struct mette insieme dei dati: un punto ha una x <strong>e</strong> una y. Un <strong>enum</strong> descrive alternative: una forma è un cerchio <strong>oppure</strong> un rettangolo <strong>oppure</strong> un punto. Ogni variante può portare i suoi dati, in forma di tupla o con campi con nome.</p>
${snip(R`enum Messaggio {
    Esci,                       // nessun dato
    Scrivi(String),             // un dato
    Sposta { x: i32, y: i32 },  // campi con nome
}

fn main() {
    let m = Messaggio::Sposta { x: 3, y: 4 };
    if let Messaggio::Sposta { x, y } = m {
        println!("sposto di {x}, {y}");
    }
}`, R`sposto di 3, 4`)}
<h3>match</h3>
<p><code>match</code> confronta un valore con una serie di <em>pattern</em> ed esegue il ramo del primo che corrisponde. Un pattern può estrarre i dati della variante in nuove variabili. Come <code>if</code>, <code>match</code> è un'espressione: tutti i rami devono produrre lo stesso tipo.</p>
<p>La sua proprietà più importante è che deve essere <strong>esaustivo</strong>: ogni valore possibile deve finire in un ramo. Se aggiungi una variante a un enum, il compilatore ti indica tutti i <code>match</code> da aggiornare.</p>
${snipErr("E0004", R`enum Semaforo { Rosso, Giallo, Verde }

fn main() {
    let s = Semaforo::Giallo;
    let azione = match s {
        Semaforo::Rosso => "fermati",
        Semaforo::Verde => "vai",
    }; // error[E0004]: manca Semaforo::Giallo
    println!("{azione}");
}`)}
<p>Oltre alle varianti, i pattern possono essere valori, intervalli e alternative con <code>|</code>; una <em>guardia</em> <code>if</code> aggiunge una condizione; <code>_</code> corrisponde a tutto il resto.</p>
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
<p>Rust non ha <code>null</code>. Un valore che può mancare ha tipo <code>Option&lt;T&gt;</code>, un enum della libreria standard con due varianti: <code>Some(valore)</code> e <code>None</code>. Un <code>Option&lt;i32&gt;</code> non è un <code>i32</code>: per usare il numero devi prima dire cosa fare se non c'è, e così l'errore «valore assente» non può sfuggirti.</p>
${snip(R`fn primo_pari(numeri: &[i32]) -> Option<i32> {
    for &n in numeri {
        if n % 2 == 0 {
            return Some(n);
        }
    }
    None
}

fn main() {
    match primo_pari(&[3, 8, 5]) {
        Some(n) => println!("trovato {n}"),
        None => println!("nessun pari"),
    }
    // Metodi comodi per i casi semplici:
    println!("{}", primo_pari(&[1, 3]).unwrap_or(0));
    println!("{:?}", primo_pari(&[4]).map(|n| n * 10));
}`, R`trovato 8
0
Some(40)`)}
<p>Quando ti interessa un solo caso, <code>if let Some(x) = valore { … }</code> è più breve di un <code>match</code> completo. Molte funzioni della libreria standard restituiscono un <code>Option</code>: <code>v.get(i)</code>, <code>s.find('a')</code>, <code>v.iter().max()</code>.</p>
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
task: `Crea l'enum <code>Semaforo</code>, scrivi <code>durata</code> con un <code>match</code> e completa <code>dividi</code>, che restituisce <code>None</code> quando si divide per zero.`,
starter: `// TODO: crea enum Semaforo con le varianti Rosso, Giallo, Verde

fn durata(s: &Semaforo) -> u32 {
    // TODO: usa match: Rosso -> 60, Giallo -> 5, Verde -> 45
    0
}

fn dividi(a: i32, b: i32) -> Option<i32> {
    // TODO: se b è 0 restituisci None, altrimenti Some(a / b)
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
theory: `<h3>Vec: una lista che cresce</h3>
<p><code>Vec&lt;T&gt;</code> è una sequenza di elementi dello stesso tipo, nello heap, che può crescere e accorciarsi. Si crea con <code>vec![1, 2, 3]</code> o <code>Vec::new()</code>, e per modificarla deve essere <code>mut</code>. I metodi più usati: <code>push</code> e <code>pop</code>, <code>len</code> e <code>is_empty</code>, <code>contains</code>, <code>sort</code>, <code>insert</code> e <code>remove</code>.</p>
<p>Per leggere un elemento hai due strade. <code>v[i]</code> restituisce l'elemento, ma con un indice fuori dai limiti il programma va in panic. <code>v.get(i)</code> restituisce un <code>Option</code>, che ti obbliga a gestire il caso mancante.</p>
${snip(R`let mut v = vec![5, 3, 8];
v.push(1);
v.sort();
println!("{:?} ({} elementi)", v, v.len());
println!("{:?} {:?}", v.get(0), v.get(10));
println!("{:?}", v.pop()); // toglie l'ultimo`, R`[1, 3, 5, 8] (4 elementi)
Some(1) None
Some(8)`)}
<h3>Scorrere un Vec: tre modi</h3>
<p>Le regole dell'ownership valgono anche qui, e si vedono nel <code>for</code>:</p>
<ul><li><code>for x in &amp;v</code> presta gli elementi in lettura: dopo il ciclo <code>v</code> è ancora tua;</li>
<li><code>for x in &amp;mut v</code> li presta in modo mutabile: <code>*x += 1</code> modifica la lista;</li>
<li><code>for x in v</code> consuma la lista: ogni elemento viene spostato in <code>x</code>, e dopo <code>v</code> non esiste più.</li></ul>
<p>Aggiungere una <code>String</code> a un <code>Vec&lt;String&gt;</code> la sposta dentro la lista: da quel momento è la lista a possederla.</p>
<h3>String e &amp;str</h3>
<p>Ci sono due tipi di testo. <code>String</code> possiede il suo testo nello heap e si può modificare: <code>push</code> aggiunge un carattere, <code>push_str</code> un testo, <code>format!</code> ne costruisce una nuova come <code>println!</code>. <code>&amp;str</code> è una vista in sola lettura su un testo che sta da qualche altra parte: i letterali tra virgolette sono <code>&amp;str</code>, e <code>&amp;s</code> su una <code>String</code> si può usare come <code>&amp;str</code>.</p>
<p>Il testo in Rust è sempre UTF-8, e i caratteri occupano da 1 a 4 byte. Per questo <code>len()</code> conta i byte e non si può prendere un carattere con un indice: <code>s[0]</code> non compila, perché il primo byte potrebbe essere metà di una «è».</p>
${snipErr("E0277", R`let s = String::from("èra");
let c = s[0]; // error[E0277]: String non si indicizza con un numero`)}
${snip(R`let s = String::from("èra");
println!("{} byte, {} caratteri", s.len(), s.chars().count());
println!("{:?}", s.chars().next());   // primo carattere
let saluto = format!("{s}, {}!", "ciao");
println!("{saluto}");`, R`4 byte, 3 caratteri
Some('è')
èra, ciao!`)}
<h3>HashMap: chiavi e valori</h3>
<p><code>HashMap&lt;K, V&gt;</code> associa a ogni chiave un valore, come un dizionario. Va importata con <code>use std::collections::HashMap;</code>. <code>insert</code> aggiunge o sostituisce, <code>get(&amp;k)</code> restituisce un <code>Option&lt;&amp;V&gt;</code>, <code>contains_key</code> controlla. Per aggiornare un valore, creandolo se manca, c'è <code>entry(k).or_insert(iniziale)</code>, che restituisce un riferimento mutabile al valore: è il modo standard per contare.</p>
${snip(R`use std::collections::HashMap;

fn main() {
    let mut conteggi: HashMap<&str, u32> = HashMap::new();
    for parola in ["a", "b", "a", "c", "a"] {
        *conteggi.entry(parola).or_insert(0) += 1;
    }
    println!("{:?} {:?}", conteggi.get("a"), conteggi.get("z"));
    let mut coppie: Vec<_> = conteggi.into_iter().collect();
    coppie.sort();
    println!("{:?}", coppie);
}`, R`Some(3) None
[("a", 3), ("b", 1), ("c", 1)]`)}
<p>L'ordine in cui una <code>HashMap</code> restituisce le chiavi non è definito e cambia tra un'esecuzione e l'altra: per un risultato ordinato si ordinano le coppie, come sopra, oppure si usa <code>BTreeMap</code>, che tiene le chiavi in ordine. Per un insieme di valori senza ripetizioni c'è <code>HashSet</code>.</p>
<p class="py"><b>Se vieni da Python</b><code>Vec</code> è la <code>list</code>, <code>HashMap</code> il <code>dict</code> e <code>HashSet</code> il <code>set</code>, ma tutti gli elementi hanno lo stesso tipo. Un <code>dict</code> di Python ricorda l'ordine di inserimento; una <code>HashMap</code> no.</p>`,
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
task: `Conta quante volte compare ogni frutto nel cesto usando una <code>HashMap</code>, poi stampa quanti frutti diversi ci sono.`,
starter: `use std::collections::HashMap;

fn main() {
    let cesto = vec!["mela", "pera", "mela", "kiwi", "mela", "pera"];
    // TODO: crea una HashMap mutabile chiamata conteggi

    // TODO: per ogni frutto nel cesto, incrementa il suo conteggio
    //       suggerimento: *conteggi.entry(frutto).or_insert(0) += 1;

    for frutto in ["mela", "pera", "kiwi"] {
        println!("{frutto}: {}", conteggi[frutto]);
    }
    // TODO: stampa "Frutti diversi: 3" usando conteggi.len()
}`,
solution: `use std::collections::HashMap;

fn main() {
    let cesto = vec!["mela", "pera", "mela", "kiwi", "mela", "pera"];
    let mut conteggi = HashMap::new();

    for frutto in &cesto {
        *conteggi.entry(*frutto).or_insert(0) += 1;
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
theory: `<h3>Due tipi di errore</h3>
<p>Rust distingue due situazioni. Un errore <strong>irrecuperabile</strong>, come un bug o un'ipotesi violata che rende inutile continuare, ferma il programma con <code>panic!</code>. Un errore <strong>recuperabile</strong>, come un file che non c'è o un testo che non è un numero, è un risultato normale che il programma deve gestire. Per questi c'è <code>Result&lt;T, E&gt;</code>: un enum con <code>Ok(valore)</code> in caso di successo ed <code>Err(errore)</code> in caso di fallimento.</p>
<p>Il tipo dell'errore fa parte della firma: guardando <code>fn leggi(…) -&gt; Result&lt;Config, String&gt;</code> sai già che la funzione può fallire, e il compilatore non ti lascia usare il risultato senza aver guardato anche il caso <code>Err</code>.</p>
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
<h3>unwrap, expect e le alternative</h3>
<p><code>.unwrap()</code> estrae il valore da un <code>Ok</code> o da un <code>Some</code>, e va in panic se trova un errore. <code>.expect("messaggio")</code> fa lo stesso con un messaggio tuo. Sono comodi negli esempi e quando l'errore è davvero impossibile, ma in un programma vero trasformano un problema gestibile in un crash. Per i casi semplici ci sono metodi più gentili:</p>
${snip(R`let ok: Result<i32, String> = "42".parse::<i32>().map_err(|e| e.to_string());
let ko = "ciao".parse::<i32>();
println!("{}", ko.clone().unwrap_or(0));          // valore di riserva
println!("{}", ok.is_ok());
println!("{:?}", ko.ok());                        // da Result a Option
println!("{:?}", "7".parse::<i32>().map(|n| n * 2)); // trasforma il successo`, R`0
true
None
Ok(14)`)}
<h3>L'operatore ?</h3>
<p>Spesso una funzione che incontra un errore non sa come gestirlo, e vuole solo passarlo a chi l'ha chiamata. L'operatore <code>?</code> fa esattamente questo: messo dopo un <code>Result</code>, se è <code>Ok</code> prende il valore e continua, se è <code>Err</code> fa restituire subito quell'errore alla funzione. Funziona anche con <code>Option</code>: un <code>None</code> fa restituire <code>None</code>.</p>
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
<p><code>?</code> si può usare solo in una funzione che restituisce <code>Result</code> (o <code>Option</code>): deve avere qualcosa in cui restituire l'errore. In un <code>main</code> normale non compila; puoi però dichiarare <code>fn main() -&gt; Result&lt;(), Box&lt;dyn std::error::Error&gt;&gt;</code>, e un errore che arriva fino a lì viene stampato.</p>
${snipErr("E0277", R`fn main() {
    let n: i32 = "5".parse()?; // error[E0277]: main restituisce (), non Result
    println!("{n}");
}`)}
<h3>Che tipo dare all'errore</h3>
<p>Per iniziare, <code>String</code> va benissimo: un messaggio leggibile. Nei programmi più grandi si definisce un enum degli errori possibili, così chi chiama può distinguerli con un <code>match</code>, come nel progetto del lettore JSON. Quando l'errore della funzione e quello restituito da <code>?</code> hanno tipi diversi, si converte con <code>map_err</code>.</p>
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
task: `Completa <code>preleva</code>, che fallisce se l'importo supera il saldo, e <code>due_prelievi</code>, che usa <code>?</code> per concatenare due prelievi.`,
starter: `fn preleva(saldo: u32, importo: u32) -> Result<u32, String> {
    // TODO: se importo > saldo restituisci
    //   Err(format!("Saldo insufficiente: mancano {}", importo - saldo))
    // altrimenti Ok(saldo - importo)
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
theory: `<h3>Un comportamento con un nome</h3>
<p>Un <strong>trait</strong> descrive un comportamento che tipi diversi possono avere: un elenco di metodi, con la loro firma. Un tipo dichiara di avere quel comportamento con <code>impl NomeTrait for Tipo</code>, e deve implementare tutti i metodi richiesti. Un trait può anche fornire metodi già pronti, con un'implementazione di default che usa gli altri metodi; chi implementa il trait può tenerla o sostituirla.</p>
${snip(R`trait Descrivibile {
    fn nome(&self) -> String;              // richiesto
    fn descrivi(&self) -> String {         // di default
        format!("Questo è {}", self.nome())
    }
}

struct Libro { titolo: String }
struct Numero(i32);

impl Descrivibile for Libro {
    fn nome(&self) -> String { format!("il libro «{}»", self.titolo) }
}

impl Descrivibile for Numero {
    fn nome(&self) -> String { format!("il numero {}", self.0) }
    fn descrivi(&self) -> String { format!("{} (sostituito)", self.nome()) }
}

fn main() {
    println!("{}", Libro { titolo: String::from("Dune") }.descrivi());
    println!("{}", Numero(7).descrivi());
}`, R`Questo è il libro «Dune»
il numero 7 (sostituito)`)}
<h3>Funzioni che accettano un trait</h3>
<p>Il vantaggio arriva quando scrivi funzioni che accettano «qualsiasi tipo con questo comportamento». <code>fn annuncia(x: &amp;impl Descrivibile)</code> accetta un <code>Libro</code>, un <code>Numero</code> o qualsiasi altro tipo che implementi il trait, e dentro puoi chiamare solo i metodi del trait. È un'abbreviazione della forma generica <code>fn annuncia&lt;T: Descrivibile&gt;(x: &amp;T)</code>, che vedrai nella prossima lezione. Il compilatore genera una versione della funzione per ogni tipo usato, quindi la chiamata costa quanto una chiamata diretta.</p>
<h3>Tipi diversi nella stessa lista: dyn</h3>
<p>Un <code>Vec</code> contiene elementi tutti dello stesso tipo e della stessa dimensione. Per tenere insieme un <code>Libro</code> e un <code>Numero</code> si usa un <strong>trait object</strong>: <code>Box&lt;dyn Descrivibile&gt;</code>. <code>Box</code> mette il valore nello heap, così ogni elemento della lista è un puntatore di dimensione fissa; <code>dyn</code> dice che il metodo da chiamare si sceglie durante l'esecuzione, in base al tipo vero. Costa un passaggio in più, ed è il prezzo della flessibilità.</p>
<h3>I trait della libreria standard</h3>
<p>Molto di ciò che hai già usato è fatto di trait. <code>Debug</code> permette <code>{:?}</code>, <code>Display</code> permette <code>{}</code>, <code>Clone</code> dà <code>.clone()</code>, <code>PartialEq</code> permette <code>==</code>, <code>PartialOrd</code> permette <code>&lt;</code>. Molti si ottengono gratis con <code>#[derive(...)]</code>; <code>Display</code> no, perché decidere come un valore si presenta all'utente è una scelta tua.</p>
${snip(R`use std::fmt;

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
}`, R`(3, -1) Punto { x: 3, y: -1 } true`)}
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
task: `Implementa <code>Display</code> per <code>Punto</code> in modo che stampi <code>(3, -1)</code>, poi implementa il trait <code>Area</code> per <code>Quadrato</code> e <code>Cerchio</code>.`,
starter: `use std::fmt;

struct Punto {
    x: i32,
    y: i32,
}

// TODO: implementa fmt::Display per Punto così che stampi "(x, y)"
// impl fmt::Display for Punto {
//     fn fmt(&self, f: &mut fmt::Formatter) -> fmt::Result {
//         write!(f, "...", ...)
//     }
// }

trait Area {
    fn area(&self) -> f64;
}

struct Quadrato { lato: f64 }
struct Cerchio { raggio: f64 }

// TODO: implementa Area per Quadrato (lato * lato)
// TODO: implementa Area per Cerchio (3.14 * raggio * raggio)

fn main() {
    let p = Punto { x: 3, y: -1 };
    println!("Il punto è {p}");
    let forme: Vec<Box<dyn Area>> = vec![
        Box::new(Quadrato { lato: 2.0 }),
        Box::new(Cerchio { raggio: 1.0 }),
    ];
    for f in &forme {
        println!("area = {}", f.area());
    }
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

fn main() {
    let p = Punto { x: 3, y: -1 };
    println!("Il punto è {p}");
    let forme: Vec<Box<dyn Area>> = vec![
        Box::new(Quadrato { lato: 2.0 }),
        Box::new(Cerchio { raggio: 1.0 }),
    ];
    for f in &forme {
        println!("area = {}", f.area());
    }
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
theory: `<h3>Scrivere una volta, per molti tipi</h3>
<p>Una funzione che trova il primo elemento di una lista è uguale per numeri, testi o punti. I <strong>generics</strong> permettono di scriverla una volta sola: <code>fn primo&lt;T&gt;(v: &amp;[T]) -&gt; &amp;T</code>. <code>T</code> è un parametro di tipo, un segnaposto che verrà sostituito dal tipo concreto a ogni chiamata. Il nome è libero, ma per convenzione è una lettera maiuscola.</p>
<p><code>&amp;[T]</code> è una <strong>slice</strong>: una vista su una sequenza di elementi consecutivi. Accetta sia un <code>&amp;Vec&lt;T&gt;</code> sia un array, per questo è il tipo preferito per i parametri che devono solo leggere una lista.</p>
${snip(R`fn primo<T>(v: &[T]) -> &T {
    &v[0]
}

fn main() {
    println!("{}", primo(&[3, 1, 2]));
    println!("{}", primo(&vec!["a", "b"]));
    println!("{}", primo(&['x', 'y']));
}`, R`3
a
x`)}
<p>Li usi già da tempo: <code>Vec&lt;T&gt;</code>, <code>Option&lt;T&gt;</code>, <code>Result&lt;T, E&gt;</code> e <code>HashMap&lt;K, V&gt;</code> sono tipi generici.</p>
<h3>Trait bound: cosa deve saper fare T</h3>
<p>Dentro una funzione generica puoi fare con <code>T</code> solo ciò che vale per <strong>tutti</strong> i tipi possibili, cioè quasi niente. Per confrontare due valori con <code>&gt;</code>, <code>T</code> deve implementare <code>PartialOrd</code>; per stamparli, <code>Display</code>; per copiarli, <code>Copy</code>. Questi requisiti si chiamano <em>trait bound</em>. Senza, il compilatore rifiuta il codice:</p>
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
<h3>Struct generiche</h3>
<p>Anche una struct può avere parametri di tipo: <code>struct Coppia&lt;T&gt; { a: T, b: T }</code>. I metodi vanno in <code>impl&lt;T&gt; Coppia&lt;T&gt;</code>, e un blocco <code>impl</code> può avere i suoi bound: <code>impl&lt;T: PartialOrd&gt; Coppia&lt;T&gt;</code> aggiunge metodi solo alle coppie di valori confrontabili.</p>
<p>Quando il compilatore non riesce a dedurre <code>T</code>, glielo dici con la sintassi chiamata <em>turbofish</em>: <code>"5".parse::&lt;i32&gt;()</code>, <code>Vec::&lt;u8&gt;::new()</code>.</p>
<h3>Quanto costano</h3>
<p>Niente durante l'esecuzione. Il compilatore genera una versione specializzata della funzione per ogni tipo con cui la usi davvero (si chiama <em>monomorfizzazione</em>): <code>maggiore(3, 7)</code> e <code>maggiore("mela", "pera")</code> diventano due funzioni distinte, veloci come se le avessi scritte a mano. Il prezzo è pagato in tempo di compilazione e dimensione dell'eseguibile.</p>
<p class="py"><b>Se vieni da Python</b>In Python una funzione accetta qualsiasi cosa, e i type hint come <code>list[T]</code> sono solo indicazioni per gli strumenti. In Rust i generics sono controllati: la funzione dichiara cosa le serve da <code>T</code>, e ogni chiamata viene verificata.</p>`,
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
task: `Scrivi <code>massimo</code>, una funzione generica che trova il valore più grande in una slice di qualunque tipo confrontabile, e il metodo <code>maggiore</code> della struct generica <code>Coppia</code>.`,
starter: `use std::fmt::Display;

// TODO: fn massimo<T: PartialOrd + Copy>(v: &[T]) -> T
//       parti da let mut max = v[0]; e scorri gli elementi con for &x in v

struct Coppia<T> {
    a: T,
    b: T,
}

impl<T: PartialOrd + Display> Coppia<T> {
    // TODO: fn maggiore(&self) -> &T
    //       restituisci &self.a se a >= b, altrimenti &self.b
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
theory: `<h3>Il problema: riferimenti pendenti</h3>
<p>Un riferimento è valido solo finché esiste il valore a cui punta. Se il valore viene liberato prima, il riferimento diventa <em>pendente</em> (dangling): punta a memoria che non contiene più quel dato. Rust lo impedisce durante la compilazione:</p>
${snipErr("E0597", R`let r;
{
    let x = 5;
    r = &x;       // error[E0597]: x non vive abbastanza
}                 // qui x viene liberata
println!("{r}");  // ma r la userebbe ancora`)}
<p>Ogni riferimento ha una <strong>lifetime</strong>: il tratto di programma in cui è valido. Il borrow checker confronta le lifetime e rifiuta il codice in cui un riferimento potrebbe vivere più a lungo del suo valore.</p>
<h3>Quando servono le annotazioni</h3>
<p>Dentro una funzione il compilatore vede tutto e non ha bisogno di aiuto. Il problema nasce ai confini: quando una funzione riceve dei riferimenti e ne restituisce uno, chi la chiama deve sapere da quale dipende il risultato, ma la firma non lo dice.</p>
${snipErr("E0106", R`fn piu_lunga(x: &str, y: &str) -> &str { // error[E0106]: il risultato viene da x o da y?
    if x.len() >= y.len() { x } else { y }
}

fn main() {
    println!("{}", piu_lunga("ab", "c"));
}`)}
<p>Lo dici con un parametro di lifetime, un nome che comincia con l'apostrofo, dichiarato tra le parentesi angolari come un generic: <code>fn piu_lunga&lt;'a&gt;(x: &amp;'a str, y: &amp;'a str) -&gt; &amp;'a str</code>. Si legge: «esiste un tratto <code>'a</code> in cui sia <code>x</code> sia <code>y</code> sono validi, e il risultato è valido per quel tratto». In pratica il risultato vive quanto il più breve dei due argomenti.</p>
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
<p>Le annotazioni non cambiano quanto vivono i valori: descrivono le relazioni tra i riferimenti, e il compilatore controlla che il codice le rispetti, sia dentro la funzione sia in ogni chiamata.</p>
<h3>Le regole di elisione</h3>
<p>Nella maggior parte delle firme le lifetime non si scrivono perché il compilatore applica tre regole fisse. Ogni parametro riferimento riceve una sua lifetime. Se c'è un solo parametro riferimento, il risultato prende la sua. Se uno dei parametri è <code>&amp;self</code> o <code>&amp;mut self</code>, il risultato prende quella di <code>self</code>. Solo quando le regole non bastano, come in <code>piu_lunga</code>, devi scriverle tu.</p>
${snip(R`fn prima_parola(s: &str) -> &str { // un solo riferimento: nessuna annotazione
    s.split(' ').next().unwrap_or("")
}

fn main() {
    println!("{}", prima_parola("ciao mondo"));
}`, R`ciao`)}
<h3>Struct con riferimenti</h3>
<p>Una struct che contiene un riferimento deve dichiararne la lifetime: <code>struct Estratto&lt;'a&gt; { testo: &amp;'a str }</code> dice che un <code>Estratto</code> non può sopravvivere al testo da cui è preso. Spesso è più semplice far possedere i dati alla struct, con una <code>String</code> invece di un <code>&amp;str</code>: la regola pratica è usare riferimenti nelle struct solo quando servono davvero.</p>
<h3>'static</h3>
<p><code>'static</code> è la lifetime dei dati che durano per tutto il programma, come i letterali stringa, scritti direttamente nell'eseguibile. Quando un errore suggerisce di aggiungere <code>'static</code>, di solito non è la correzione giusta: il problema vero è che un riferimento vive troppo a lungo, e conviene restituire un valore posseduto.</p>
<p class="py"><b>Se vieni da Python</b>Python tiene in vita un oggetto finché qualcuno lo riferisce, contando i riferimenti durante l'esecuzione. Rust non conta niente durante l'esecuzione: dimostra in compilazione che nessun riferimento sopravvive al suo valore. Le lifetime sono il linguaggio di quella dimostrazione.</p>`,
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
task: `Aggiungi le lifetime che mancano: la struct <code>Citazione</code> contiene due riferimenti, e <code>piu_breve</code> riceve due riferimenti e ne restituisce uno.`,
starter: `// TODO: aggiungi una lifetime: struct Citazione<'a> { autore: &'a str, testo: &'a str }
struct Citazione {
    autore: &str,
    testo: &str,
}

// TODO: anche il blocco impl ne ha bisogno: impl<'a> Citazione<'a>
impl Citazione {
    fn mostra(&self) -> String {
        format!("{}: {}", self.autore, self.testo)
    }
}

// TODO: serve <'a> su entrambi i parametri e sul risultato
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
theory: `<h3>Closure: funzioni scritte al volo</h3>
<p>Una <strong>closure</strong> è una funzione anonima, scritta dove serve: <code>|x| x * 2</code>. Tra le barre ci sono i parametri, poi il corpo; se il corpo ha più istruzioni va tra graffe. I tipi di solito si deducono. A differenza delle funzioni con <code>fn</code>, una closure può usare le variabili intorno a sé: le <em>cattura</em>, prestandole o, con <code>move</code>, prendendone possesso.</p>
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
<h3>Iteratori: sequenze a richiesta</h3>
<p>Un <strong>iteratore</strong> produce valori uno alla volta: ha un metodo <code>next()</code> che restituisce <code>Some(valore)</code> finché ce ne sono, poi <code>None</code>. Il ciclo <code>for</code> funziona proprio così. Da una collezione se ne ottiene uno in tre modi, con le stesse regole di ownership del <code>for</code>: <code>.iter()</code> presta gli elementi (<code>&amp;T</code>), <code>.iter_mut()</code> li presta in modo mutabile (<code>&amp;mut T</code>), <code>.into_iter()</code> consuma la collezione e restituisce gli elementi per valore.</p>
<h3>Adattatori e consumatori</h3>
<p>I metodi degli iteratori si concatenano. Gli <strong>adattatori</strong> trasformano un iteratore in un altro: <code>map</code> trasforma ogni elemento, <code>filter</code> tiene quelli che rispettano una condizione, <code>enumerate</code> aggiunge l'indice, <code>zip</code> accoppia due sequenze, <code>take</code> e <code>skip</code> ne prendono o saltano un certo numero, <code>rev</code> inverte. I <strong>consumatori</strong> percorrono l'iteratore e producono un risultato: <code>sum</code>, <code>count</code>, <code>min</code> e <code>max</code>, <code>any</code> e <code>all</code>, <code>find</code>, <code>fold</code>, e <code>collect</code>, che costruisce una collezione.</p>
${snip(R`let voti = vec![7, 4, 9, 6, 10];
let promossi: Vec<i32> = voti.iter().filter(|v| **v >= 6).copied().collect();
let somma: i32 = voti.iter().sum();
let massimo = voti.iter().max();
let tutti_positivi = voti.iter().all(|v| *v > 0);
println!("{:?} {somma} {:?} {tutti_positivi}", promossi, massimo);

let nomi = ["Ada", "Bob"];
for (nome, voto) in nomi.iter().zip(voti.iter()) {
    println!("{nome}: {voto}");
}`, R`[7, 9, 6, 10] 36 Some(10) true
Ada: 7
Bob: 4`)}
<p><code>collect</code> può costruire tipi diversi (un <code>Vec</code>, una <code>String</code>, una <code>HashMap</code>…), quindi devi dirgli quale, con un'annotazione sulla variabile o con <code>collect::&lt;Vec&lt;_&gt;&gt;()</code>.</p>
<h3>Perché a volte servono * e **</h3>
<p><code>voti.iter()</code> produce riferimenti, <code>&amp;i32</code>. <code>filter</code> passa alla closure un riferimento all'elemento, quindi lì arriva un <code>&amp;&amp;i32</code>: per confrontarlo con un numero si dereferenzia due volte, <code>**v</code>, oppure si scrive il pattern nei parametri, <code>|&amp;&amp;v| v &gt;= 6</code>. <code>map</code> invece riceve l'elemento così com'è, un <code>&amp;i32</code>, e per l'aritmetica Rust dereferenzia da solo. <code>.copied()</code> trasforma i riferimenti in copie, quando il tipo è <code>Copy</code>.</p>
<h3>Gli iteratori sono pigri</h3>
<p>Un adattatore da solo non fa niente: costruisce la descrizione del lavoro, che parte solo quando un consumatore chiede i valori. Per questo una catena lunga non crea liste intermedie, e il compilatore la ottimizza fino a renderla veloce quanto un ciclo scritto a mano.</p>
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
<p class="py"><b>Se vieni da Python</b>Gli iteratori somigliano ai generatori e alle espressioni generatrici: <code>[n * n for n in voti if n &gt;= 6]</code> si scrive <code>voti.iter().filter(…).map(…).collect()</code>. Come i generatori sono pigri; a differenza loro, il compilatore li trasforma in cicli senza costi aggiuntivi.</p>`,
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
task: `Usa gli iteratori per ottenere le lunghezze delle parole, contare quelle più lunghe di 3 e trasformarle in maiuscolo. Nota: <code>len()</code> conta i <em>byte</em>, e <code>è</code> ne occupa 2.`,
starter: `fn main() {
    let parole = vec!["rust", "è", "veloce", "e", "sicuro"];
    // TODO: con map + collect crea un Vec<usize> con la lunghezza di ogni parola
    let lunghezze: Vec<usize> = vec![];
    // TODO: con filter + count conta le parole più lunghe di 3
    let lunghe = 0;
    // TODO: con map + collect crea un Vec<String> in MAIUSCOLO (to_uppercase)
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
theory: `<p>Ogni articolo ha un nome, un prezzo unitario e una quantità. Usiamo <code>String</code> per il nome (lo possediamo), <code>f64</code> per il prezzo e <code>u32</code> per la quantità, che non può essere negativa.</p>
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

if (typeof module !== "undefined") module.exports = { LESSONS, PROJECTS };
