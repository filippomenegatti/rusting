const LESSONS = [
{
id: "ciao", title: "Ciao, mondo", short: "main, println! e commenti",
theory: `<p>Ogni programma Rust parte dalla funzione <code>main</code>. Il corpo della funzione sta tra parentesi graffe e ogni istruzione termina con <code>;</code>.</p>
<p><code>println!</code> stampa una riga. Il punto esclamativo indica che è una <em>macro</em>, non una funzione normale: genera codice al momento della compilazione. Dentro la stringa, <code>{}</code> è un segnaposto che viene sostituito dagli argomenti successivi, nell'ordine. Puoi anche scrivere il nome di una variabile direttamente tra le graffe: <code>{nome}</code>.</p>
<p>I commenti iniziano con <code>//</code>. Sul tuo computer creerai un progetto con <code>cargo new mio_progetto</code> e lo eseguirai con <code>cargo run</code>.</p>`,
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
theory: `<p>In Rust le variabili sono <strong>immutabili</strong> per default: dopo <code>let x = 5;</code> non puoi scrivere <code>x = 6;</code>. Il compilatore te lo impedisce, e questo elimina un'intera classe di bug.</p>
<p>Per una variabile che cambia, aggiungi <code>mut</code>: <code>let mut contatore = 0;</code>. Le costanti usano <code>const</code>, richiedono sempre il tipo e si scrivono in MAIUSCOLO.</p>
<p>Lo <strong>shadowing</strong> ti permette di dichiarare una nuova variabile con lo stesso nome: <code>let testo = testo.len();</code>. Non è una modifica: è una variabile nuova, che può anche avere un tipo diverso.</p>`,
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
theory: `<p>Rust è a tipizzazione statica, ma quasi sempre <em>deduce</em> i tipi da solo. I tipi scalari sono:</p>
<ul><li><strong>Interi</strong>: con segno <code>i8 i16 i32 i64 i128</code>, senza segno <code>u8 … u128</code>, più <code>usize</code> per indici e lunghezze. Il default è <code>i32</code>.</li>
<li><strong>Decimali</strong>: <code>f64</code> (default) e <code>f32</code>.</li>
<li><code>bool</code> (<code>true</code>/<code>false</code>) e <code>char</code>, un carattere Unicode tra apici singoli: <code>'R'</code>.</li></ul>
<p>I tipi composti: la <strong>tupla</strong> <code>(i32, f64)</code> raggruppa valori di tipi diversi, si legge con <code>t.0</code> o si scompone con <code>let (a, b) = t;</code>. L'<strong>array</strong> <code>[i32; 4]</code> ha lunghezza fissa e si indicizza con <code>a[0]</code>.</p>
<p>Rust non converte mai i numeri in automatico: per passare da intero a decimale scrivi <code>x as f64</code>.</p>`,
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
theory: `<p>Una funzione si dichiara con <code>fn nome(param: Tipo) -&gt; TipoRitorno</code>. I tipi dei parametri sono <strong>obbligatori</strong>. I nomi si scrivono in <code>snake_case</code>.</p>
<p>In Rust quasi tutto è un'<em>espressione</em> che produce un valore. L'ultima espressione del corpo, <strong>senza punto e virgola</strong>, è il valore restituito. Se aggiungi il <code>;</code> diventa un'istruzione e la funzione non restituisce più niente: è uno degli errori più comuni all'inizio.</p>
<p><code>return</code> esiste, ma si usa soprattutto per uscire in anticipo.</p>`,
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
theory: `<p><code>if</code> non vuole parentesi attorno alla condizione, e la condizione deve essere un <code>bool</code>: niente <code>if 1</code>. Siccome <code>if</code> è un'espressione, puoi assegnarne il risultato: <code>let tipo = if n &gt; 0 { "positivo" } else { "no" };</code></p>
<p>Ci sono tre cicli: <code>loop</code> ripete per sempre finché non incontra <code>break</code> (che può anche restituire un valore), <code>while condizione</code>, e <code>for x in …</code>, il più usato. <code>1..5</code> va da 1 a 4, <code>1..=5</code> include il 5, e <code>(1..=5).rev()</code> conta all'indietro.</p>`,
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
theory: `<p>Un programma usa due zone di memoria. Lo <strong>stack</strong> è veloce e ordinato: ci finiscono le variabili locali delle funzioni, che devono avere una dimensione nota già durante la compilazione, come un <code>i32</code>, un <code>bool</code>, un <code>char</code> o una tupla di numeri. Quando una funzione termina, le sue variabili sullo stack spariscono tutte insieme.</p>
<p>Lo <strong>heap</strong> serve per i dati che possono crescere, o la cui dimensione si conosce solo durante l'esecuzione: il testo di una <code>String</code>, gli elementi di un <code>Vec</code>. Una <code>String</code> è fatta di due parti: sullo stack tre numeri (un puntatore al testo, la lunghezza e la capacità), nello heap i byte del testo.</p>
<p>Per questo assegnare una <code>String</code> non la copia: si copiano i tre numeri, e la proprietà del testo passa alla nuova variabile. È il <em>move</em>, che vedrai meglio nella prossima lezione. I numeri, <code>bool</code> e <code>char</code> implementano invece il trait <code>Copy</code>: assegnarli copia il valore, e l'originale resta valido.</p>
<p>Attenzione a non confondere le due cose: <code>Copy</code> non dipende da dove sta un valore, ma da una scelta del tipo. Una struct fatta di soli interi non è <code>Copy</code> finché non lo dichiari, e un <code>Box&lt;i32&gt;</code> ha una dimensione fissa ma non è <code>Copy</code>, perché possiede un intero nello heap.</p>
<p>Puoi rendere <code>Copy</code> anche una tua struct con <code>#[derive(Clone, Copy)]</code>, purché tutti i suoi campi siano <code>Copy</code>: una struct che contiene una <code>String</code> non può esserlo. Per tutto il resto c'è <code>.clone()</code>, una copia esplicita: per <code>String</code> e <code>Vec</code> duplica anche i dati nello heap, ma ogni tipo decide cosa vuol dire clonarlo. <code>Rc::clone</code>, per esempio, non copia i dati: aggiunge un proprietario che li condivide.</p>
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
theory: `<p>L'ownership è l'idea che rende Rust unico: gestisce la memoria senza garbage collector e senza <code>free</code> manuale. Tre regole:</p>
<ul><li>ogni valore ha un solo <strong>proprietario</strong>;</li><li>il proprietario può cambiare, ma ce n'è sempre uno solo alla volta;</li><li>quando il proprietario esce dal suo blocco, il valore viene liberato.</li></ul>
<p>Con <code>let b = a;</code> una <code>String</code> viene <strong>spostata</strong> (move): da lì in poi <code>a</code> non è più utilizzabile. Lo stesso succede quando la passi a una funzione. I tipi semplici come gli interi vengono invece copiati. Per una copia esplicita c'è <code>.clone()</code>.</p>
<p>Spesso vuoi solo <strong>prestare</strong> un valore: <code>&amp;s</code> è un riferimento in sola lettura (puoi averne quanti vuoi), <code>&amp;mut s</code> permette di modificarlo (uno alla volta, e il valore stesso deve essere <code>mut</code>). Il compilatore che controlla queste regole si chiama <em>borrow checker</em>.</p>
<p>Quando una funzione deve solo leggere un testo, come <code>lunghezza</code> nell'esempio, il parametro migliore è <code>&amp;str</code> e non <code>&amp;String</code>: accetta sia una <code>String</code> prestata, come <code>&amp;d</code>, sia un letterale come <code>"ciao"</code>. Nell'esercizio userai questa forma.</p>
<p>Attenzione: <code>len()</code> conta i <strong>byte</strong>, non i caratteri. «è» occupa due byte. Per contare i caratteri c'è <code>s.chars().count()</code>, che conta i valori Unicode: di solito corrispondono alle lettere che vedi, ma non sempre (un'emoji composta può valerne diversi).</p>`,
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
theory: `<p>Le regole dei prestiti si riassumono in una frase: in ogni momento puoi avere <strong>molti riferimenti in lettura</strong> (<code>&amp;T</code>) <strong>oppure un solo riferimento mutabile</strong> (<code>&amp;mut T</code>), mai entrambi insieme.</p>
<p>Il motivo è concreto. Se tieni un riferimento al primo elemento di un <code>Vec</code> e intanto aggiungi elementi, il vettore potrebbe dover spostare i suoi dati in un buffer più grande: il riferimento punterebbe a memoria già liberata. In C questo è un bug silenzioso, in Rust è un errore di compilazione (E0502).</p>
<p>Un prestito dura dal momento in cui lo crei fino al suo <strong>ultimo utilizzo</strong>, non per forza fino alla fine del blocco. Spesso basta spostare una riga, oppure copiare il valore che ti serve (con un <code>i32</code>, <code>*riferimento</code> ne fa una copia), per far finire il prestito prima della modifica.</p>
<p>Una funzione che deve modificare un dato senza prenderne possesso riceve <code>&amp;mut</code>. Per arrivare al valore attraverso il riferimento si usa <code>*</code>: <code>*x = 0</code>.</p>`,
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
theory: `<p>Una <code>struct</code> raggruppa dati con un nome: <code>struct Punto { x: i32, y: i32 }</code>. Si crea con <code>Punto { x: 1, y: 2 }</code> e si legge con <code>p.x</code>. Se una variabile ha lo stesso nome del campo puoi scrivere solo <code>Punto { x, y }</code>.</p>
<p>I metodi vanno in un blocco <code>impl</code>. Il primo parametro dice come il metodo usa l'istanza: <code>&amp;self</code> per leggere, <code>&amp;mut self</code> per modificare. Le funzioni senza <code>self</code> sono <em>associate</em> e si chiamano con <code>Tipo::funzione()</code>: per convenzione il costruttore si chiama <code>new</code> e restituisce <code>Self</code>.</p>
<p>Con <code>#[derive(Debug)]</code> sopra la struct puoi stamparla per intero con <code>{:?}</code>.</p>`,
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
theory: `<p>Un <code>enum</code> elenca le varianti possibili di un tipo, e ogni variante può contenere dati: <code>Cerchio(f64)</code>, <code>Rettangolo { base: f64, altezza: f64 }</code>.</p>
<p><code>match</code> confronta un valore con dei pattern ed esegue il ramo corrispondente. Deve essere <strong>esaustivo</strong>: se dimentichi una variante il programma non compila. Il pattern <code>_</code> cattura tutto il resto.</p>
<p>Rust non ha <code>null</code>. Al suo posto c'è <code>Option&lt;T&gt;</code>, un enum con due varianti: <code>Some(valore)</code> e <code>None</code>. Il compilatore ti obbliga a gestire il caso vuoto. Se ti interessa un solo caso usa <code>if let Some(x) = opzione { … }</code>.</p>`,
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
theory: `<p><code>Vec&lt;T&gt;</code> è una lista che cresce: si crea con <code>vec![1, 2, 3]</code> o <code>Vec::new()</code>, si allunga con <code>push</code>, e <code>v.get(i)</code> restituisce un <code>Option</code> invece di andare in crash. Per scorrerla senza consumarla: <code>for x in &amp;v</code>.</p>
<p>Esistono due tipi di testo: <code>String</code>, che possiedi e puoi modificare (<code>push_str</code>), e <code>&amp;str</code>, una vista in sola lettura su un testo. I letterali tra virgolette sono <code>&amp;str</code>. Su entrambi <code>len()</code> restituisce la lunghezza in <em>byte</em>, non in caratteri: <code>"è".len()</code> vale 2.</p>
<p><code>HashMap&lt;K, V&gt;</code> associa chiavi a valori; va importata con <code>use std::collections::HashMap;</code>. Il metodo <code>entry(k).or_insert(0)</code> restituisce un riferimento al valore, creandolo se manca: perfetto per contare.</p>`,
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
theory: `<p>Gli errori irrecuperabili usano <code>panic!</code>, che ferma il programma. Per tutto il resto c'è <code>Result&lt;T, E&gt;</code>, con due varianti: <code>Ok(valore)</code> ed <code>Err(errore)</code>. Come per <code>Option</code>, il compilatore ti obbliga a guardare entrambi i casi.</p>
<p><code>.unwrap()</code> estrae il valore o va in panic: comodo negli esempi, da evitare nel codice vero. <code>.expect("messaggio")</code> fa lo stesso con un messaggio tuo. Usali solo quando l'errore è davvero impossibile; se l'errore è recuperabile, gestiscilo con <code>match</code> o propagalo con <code>?</code>.</p>
<p>Dentro una funzione che restituisce <code>Result</code>, l'operatore <code>?</code> dopo un'espressione significa: se è <code>Err</code>, restituisci subito quell'errore; se è <code>Ok</code>, prendi il valore e continua. Rende la propagazione degli errori di una riga.</p>`,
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
theory: `<p>Un <code>trait</code> descrive un comportamento che più tipi possono avere, come un'interfaccia in altri linguaggi. Si implementa con <code>impl NomeTrait for Tipo</code>. Un trait può anche fornire metodi con un'implementazione di default.</p>
<p>Puoi scrivere funzioni che accettano qualunque tipo con un certo trait: <code>fn annuncia(a: &amp;impl Verso)</code>. Per tenere tipi diversi nella stessa lista si usa <code>Vec&lt;Box&lt;dyn Trait&gt;&gt;</code>.</p>
<p>La libreria standard è piena di trait: <code>Debug</code> (<code>{:?}</code>), <code>Clone</code>, e <code>Display</code>, che decide come un tipo si stampa con <code>{}</code>.</p>`,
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
theory: `<p>I <strong>generics</strong> ti permettono di scrivere una funzione o una struct una volta sola per molti tipi. <code>fn primo&lt;T&gt;(v: &amp;[T]) -&gt; &amp;T</code> funziona con numeri, stringhe o qualunque altra cosa: <code>T</code> è un segnaposto per un tipo.</p>
<p><code>&amp;[T]</code> è una <em>slice</em>: una vista su una sequenza di elementi, che accetta sia un <code>&amp;Vec&lt;T&gt;</code> sia un array.</p>
<p>Spesso serve sapere qualcosa di <code>T</code>: per confrontare due valori deve implementare <code>PartialOrd</code>, per stamparli <code>Display</code>, per copiarli <code>Copy</code>. Questi requisiti si chiamano <strong>trait bound</strong> e si scrivono <code>&lt;T: PartialOrd + Display&gt;</code>. Quando sono lunghi si spostano in una clausola <code>where</code> dopo la firma. Senza il bound giusto il compilatore rifiuta il codice: non può sapere che due <code>T</code> qualunque si possano confrontare.</p>
<p>Anche le struct possono essere generiche: <code>struct Coppia&lt;T&gt; { a: T, b: T }</code>, con i metodi in <code>impl&lt;T&gt; Coppia&lt;T&gt;</code>. Rust genera una versione specializzata per ogni tipo che usi davvero (si chiama monomorfizzazione), quindi i generics non rallentano il programma.</p>`,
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
theory: `<p>Ogni riferimento ha una <strong>lifetime</strong>: il tratto di programma in cui è valido. Il borrow checker garantisce che un riferimento non viva più a lungo del valore a cui punta, così non esistono puntatori pendenti (<em>dangling</em>).</p>
<p>Quasi sempre Rust deduce le lifetime da solo. Te le chiede quando una funzione riceve più riferimenti e ne restituisce uno: da quale dipende il risultato? Lo dici con un parametro di lifetime, scritto con un apostrofo. <code>fn piu_lunga&lt;'a&gt;(x: &amp;'a str, y: &amp;'a str) -&gt; &amp;'a str</code> significa: il risultato resta valido finché lo sono sia <code>x</code> sia <code>y</code>.</p>
<p>Le annotazioni non cambiano quanto vivono i valori. Descrivono le relazioni tra i riferimenti, e il compilatore controlla che il codice le rispetti.</p>
<p>Anche una struct che contiene un riferimento ha bisogno di una lifetime: <code>struct Estratto&lt;'a&gt; { testo: &amp;'a str }</code> dice che un <code>Estratto</code> non può sopravvivere al testo da cui è preso. La lifetime speciale <code>'static</code> indica dati che durano per tutto il programma, come i letterali stringa.</p>`,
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
theory: `<p>Una <strong>closure</strong> è una funzione anonima scritta in linea: <code>|x| x * 2</code>. Può usare le variabili intorno a sé.</p>
<p>Gli iteratori trasformano sequenze passo dopo passo: <code>.iter()</code> crea un iteratore che presta gli elementi, <code>.map(f)</code> trasforma ognuno, <code>.filter(f)</code> tiene quelli che soddisfano una condizione, <code>.enumerate()</code> aggiunge l'indice. Alla fine un metodo <em>consumatore</em> produce il risultato: <code>.sum()</code>, <code>.count()</code>, o <code>.collect()</code> per costruire un <code>Vec</code>.</p>
<p>Ci sono tre modi per iterare una collezione: <code>.iter()</code> presta gli elementi (<code>&amp;T</code>), <code>.iter_mut()</code> li presta in modo mutabile (<code>&amp;mut T</code>), <code>.into_iter()</code> consuma la collezione e restituisce gli elementi per valore.</p>
<p>Gli iteratori sono <em>lazy</em>: senza un consumatore finale non fanno nulla. E il compilatore li ottimizza fino a renderli veloci quanto un ciclo scritto a mano.</p>`,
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
