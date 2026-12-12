// Domande "Prevedi" di ogni lezione. Due tipi:
//   compila: compiles = true/false, si risponde Compila / Non compila
//   output:  options = possibili output, answer = indice di quello giusto
// test.js compila ogni frammento con rustc e controlla che la risposta giusta sia davvero giusta.
const QUIZ = {
ciao: [
 { kind: "output", code: `fn main() {
    let x = 3;
    println!("{} + {x} = {}", 2, 2 + x);
}`, options: ["2 + 3 = 5", "{} + 3 = 5", "2 + x = 5"], answer: 0,
   why: "Le {} vuote prendono gli argomenti in ordine: prima 2, poi 2 + x. {x} legge la variabile per nome." },
],
variabili: [
 { kind: "compila", code: `fn main() {
    let x = 5;
    x = x + 1;
    println!("{x}");
}`, compiles: false,
   why: "x non è mut, quindi non si può riassegnare (errore E0384). Con let x = x + 1; cioè con lo shadowing, compilerebbe." },
 { kind: "output", code: `fn main() {
    let x = 2;
    let x = x * 10;
    {
        let x = x + 1;
        println!("{x}");
    }
    println!("{x}");
}`, options: ["21\n20", "21\n21", "3\n20"], answer: 0,
   why: "Lo shadowing nel blocco interno vale solo fino alla graffa di chiusura: fuori dal blocco x torna a valere 20." },
{ kind: "output", code: `fn main() {
    let mut somma = 0;
    for n in [1, 2, 3] {
        let somma = somma + n;
        print!("{somma} ");
    }
    println!("| {somma}");
}`, options: ["1 2 3 | 0", "1 3 6 | 6", "1 3 6 | 0"], answer: 0,
  why: "let dentro il ciclo crea a ogni giro una somma nuova, che parte dalla somma esterna (sempre 0) e sparisce a fine giro. La somma esterna non cambia mai." },
{ kind: "compila", code: `fn main() {
    let mut eta = 30;
    eta = "trenta";
    println!("{eta}");
}`, compiles: false,
  why: "mut permette di cambiare il valore, non il tipo: eta è un intero (E0308). Per cambiare tipo serve lo shadowing: let eta = \"trenta\";" },
{ kind: "compila", code: `fn main() {
    let testo = "12";
    let testo: i32 = testo.parse().unwrap();
    println!("{}", testo + 1);
}`, compiles: true,
  why: "Il secondo let crea una variabile nuova, di tipo i32, che nasconde la prima: lo shadowing può cambiare il tipo." }
],
tipi: [
 { kind: "compila", code: `fn main() {
    let a: i32 = 7;
    let b: f64 = 2.0;
    println!("{}", a / b);
}`, compiles: false,
   why: "Rust non mescola i32 e f64 in automatico: serve una conversione esplicita, a as f64 / b." },
 { kind: "output", code: `fn main() {
    let t = (1, "due", 3.0);
    println!("{} {}", t.1, t.0 + 1);
}`, options: ["due 2", "1 due", "due 1"], answer: 0,
   why: "Gli indici delle tuple partono da 0: t.1 è \"due\", t.0 è 1." },
{ kind: "output", code: `fn main() {
    println!("{} {} {}", 7 / 2, -7 / 2, 300_i32 as u8);
}`, options: ["3 -3 44", "3.5 -3.5 255", "3 -4 44"], answer: 0,
  why: "La divisione tra interi tronca verso lo zero (3 e -3). as tra interi non controlla: 300 non sta in un u8 e riparte da capo, 300 - 256 = 44." }
],
funzioni: [
 { kind: "compila", code: `fn doppio(x: i32) -> i32 {
    x * 2;
}

fn main() {
    println!("{}", doppio(4));
}`, compiles: false,
   why: "Il punto e virgola trasforma l'ultima espressione in un'istruzione: la funzione restituirebbe () invece di i32 (errore E0308)." },
 { kind: "output", code: `fn f(n: i32) -> i32 {
    if n > 10 {
        return n;
    }
    n * 3
}

fn main() {
    println!("{} {}", f(20), f(2));
}`, options: ["20 6", "60 6", "20 2"], answer: 0,
   why: "Con 20 il return esce subito; con 2 si arriva all'ultima espressione, 2 * 3." },
],
flusso: [
 { kind: "output", code: `fn main() {
    let mut c = 0;
    let r = loop {
        c += 3;
        if c > 10 {
            break c;
        }
    };
    println!("{r}");
}`, options: ["12", "10", "9"], answer: 0,
   why: "c vale 3, 6, 9, 12: il primo valore oltre 10 è 12, e break lo restituisce dal loop." },
 { kind: "output", code: `fn main() {
    for i in (1..4).rev() {
        print!("{i} ");
    }
    println!();
}`, options: ["3 2 1", "4 3 2 1", "3 2 1 0"], answer: 0,
   why: "1..4 esclude il 4, quindi contiene 1, 2, 3; rev() li percorre al contrario." },
{ kind: "compila", code: `fn main() {
    let n = 5;
    let segno = if n > 0 { "positivo" };
    println!("{segno}");
}`, compiles: false,
  why: "Senza else, quando la condizione è falsa l'if non produce niente: non c'è un valore da assegnare a segno (E0317)." },
{ kind: "output", code: `fn main() {
    for i in 5..1 {
        print!("{i} ");
    }
    println!("fine");
}`, options: ["fine", "5 4 3 2 fine", "5 4 3 2 1 fine"], answer: 0,
  why: "Un intervallo con l'inizio dopo la fine è vuoto. Per contare all'indietro si scrive (1..5).rev()." }
],
memoria: [
 { kind: "compila", code: `#[derive(Clone, Copy)]
struct Nome {
    testo: String,
}

fn main() {}`, compiles: false,
   why: "Copy richiede che tutti i campi siano Copy. String non lo è, perché possiede dati nello heap (errore E0204)." },
 { kind: "output", code: `fn main() {
    let a = 10;
    let mut b = a;
    b += 1;
    println!("{a} {b}");
}`, options: ["10 11", "11 11", "10 10"], answer: 0,
   why: "i32 è Copy: b è una copia indipendente, e modificarla non tocca a." },
],
ownership: [
 { kind: "compila", code: `fn stampa(s: String) {
    println!("{s}");
}

fn main() {
    let s = String::from("ciao");
    stampa(s);
    stampa(s);
}`, compiles: false,
   why: "La prima chiamata sposta s dentro la funzione, quindi la seconda usa un valore già spostato (errore E0382). La soluzione è un parametro &str." },
 { kind: "compila", code: `fn main() {
    let s = String::from("ciao");
    let r1 = &s;
    let r2 = &s;
    println!("{r1} {r2} {s}");
}`, compiles: true,
   why: "I prestiti in lettura possono essere quanti vuoi, e la proprietaria resta leggibile." },
],
prestiti: [
 { kind: "compila", code: `fn main() {
    let mut s = String::from("ciao");
    let r = &s;
    s.push('!');
    println!("{r}");
}`, compiles: false,
   why: "r è ancora in uso dopo push: un prestito in lettura e una modifica si sovrappongono (errore E0502)." },
 { kind: "compila", code: `fn main() {
    let mut s = String::from("ciao");
    let r = &s;
    println!("{r}");
    s.push('!');
    println!("{s}");
}`, compiles: true,
   why: "L'ultimo uso di r viene prima di push: il prestito è già finito quando s viene modificata." },
],
struct: [
 { kind: "compila", code: `struct Contatore {
    n: u32,
}

impl Contatore {
    fn incrementa(&self) {
        self.n += 1;
    }
}

fn main() {
    let mut c = Contatore { n: 0 };
    c.incrementa();
    println!("{}", c.n);
}`, compiles: false,
   why: "&self permette solo di leggere: per modificare un campo il metodo deve prendere &mut self (errore E0594)." },
{ kind: "compila", code: `struct Punto { x: i32, y: i32 }

fn main() {
    let p = Punto { x: 1, y: 2 };
    p.x = 10;
    println!("{} {}", p.x, p.y);
}`, compiles: false,
  why: "La mutabilità è della variabile, non del campo: p non è mut, quindi nessun campo si può modificare (E0594)." }
],
enum: [
 { kind: "compila", code: `enum Direzione {
    Su,
    Giu,
    Sinistra,
}

fn nome(d: Direzione) -> &'static str {
    match d {
        Direzione::Su => "su",
        Direzione::Giu => "giù",
    }
}

fn main() {
    println!("{}", nome(Direzione::Sinistra));
}`, compiles: false,
   why: "match deve coprire tutte le varianti: manca Sinistra (errore E0004)." },
 { kind: "output", code: `fn main() {
    let v: Option<i32> = None;
    match v {
        Some(n) if n > 0 => println!("positivo"),
        Some(_) => println!("altro"),
        None => println!("vuoto"),
    }
}`, options: ["vuoto", "altro", "positivo"], answer: 0,
   why: "v è None, quindi i rami con Some non corrispondono, nemmeno quello generico Some(_)." },
],
collezioni: [
 { kind: "output", code: `fn main() {
    let v = vec![10, 20, 30];
    println!("{:?} {:?}", v.get(1), v.get(5));
}`, options: ["Some(20) None", "20 None", "Some(10) Some(30)"], answer: 0,
   why: "get restituisce un Option: l'indice 1 è il secondo elemento, e l'indice 5 non esiste." },
 { kind: "output", code: `fn main() {
    let s = String::from("però");
    println!("{} {}", s.len(), s.chars().count());
}`, options: ["5 4", "4 4", "4 5"], answer: 0,
   why: "len() conta i byte, e ò ne occupa 2; chars().count() conta i valori Unicode, che qui coincidono con le lettere." },
{ kind: "compila", code: `fn main() {
    let s = String::from("ciao");
    let c = s[0];
    println!("{c}");
}`, compiles: false,
  why: "Una String non si indicizza con un numero (E0277): il testo è UTF-8 e un byte può essere metà di un carattere. Si usa s.chars().next()." }
],
errori: [
 { kind: "compila", code: `fn leggi() -> i32 {
    let n: i32 = "5".parse()?;
    n
}

fn main() {
    println!("{}", leggi());
}`, compiles: false,
   why: "? si può usare solo in una funzione che restituisce Result o Option, perché deve poter restituire l'errore (errore E0277)." },
 { kind: "output", code: `fn main() {
    let r: Result<i32, String> = Err(String::from("no"));
    println!("{}", r.unwrap_or(0));
}`, options: ["0", "no", "Il programma va in panic"], answer: 0,
   why: "unwrap_or restituisce il valore dentro Ok, oppure il valore di riserva se c'è un Err: niente panic." },
{ kind: "output", code: `fn main() {
    let a = "8".parse::<i32>().unwrap_or(0);
    let b = "otto".parse::<i32>().unwrap_or(0);
    println!("{a} {b}");
}`, options: ["8 0", "8 otto", "Il programma va in panic"], answer: 0,
  why: "unwrap_or restituisce il valore se il parse riesce, altrimenti il valore di riserva: niente panic." }
],
trait: [
 { kind: "compila", code: `trait Saluto {
    fn ciao(&self) -> String;
}

struct Robot;

impl Saluto for Robot {}

fn main() {}`, compiles: false,
   why: "ciao non ha un'implementazione di default, quindi ogni tipo che implementa Saluto deve scriverla (errore E0046)." },
],
generics: [
 { kind: "compila", code: `fn maggiore<T>(a: T, b: T) -> T {
    if a > b { a } else { b }
}

fn main() {
    println!("{}", maggiore(1, 2));
}`, compiles: false,
   why: "Senza il bound PartialOrd il compilatore non sa se due T si possono confrontare con > (errore E0369)." },
{ kind: "output", code: `fn maggiore<T: PartialOrd>(a: T, b: T) -> T {
    if a > b { a } else { b }
}

fn main() {
    println!("{} {}", maggiore(3, 9), maggiore("mela", "kiwi"));
}`, options: ["9 mela", "9 kiwi", "3 mela"], answer: 0,
  why: "Le stringhe si confrontano in ordine alfabetico: «mela» viene dopo «kiwi», quindi è la maggiore." }
],
lifetimes: [
 { kind: "compila", code: `fn prima(x: &str, y: &str) -> &str {
    x
}

fn main() {
    println!("{}", prima("a", "b"));
}`, compiles: false,
   why: "Con due riferimenti in ingresso il compilatore non sa da quale dipenda il risultato: serve una lifetime (errore E0106)." },
 { kind: "compila", code: `fn iniziale(x: &str) -> &str {
    &x[..1]
}

fn main() {
    println!("{}", iniziale("rust"));
}`, compiles: true,
   why: "Con un solo riferimento in ingresso Rust deduce da solo che il risultato dipende da quello: le lifetime si possono omettere." },
],
iteratori: [
 { kind: "output", code: `fn main() {
    let v = vec![1, 2, 3, 4];
    let r: Vec<i32> = v.iter().filter(|n| *n % 2 == 1).map(|n| n * 10).collect();
    println!("{:?}", r);
}`, options: ["[10, 30]", "[20, 40]", "[10, 20, 30, 40]"], answer: 0,
   why: "filter tiene i dispari (1 e 3), poi map li moltiplica per 10." },
 { kind: "output", code: `fn main() {
    let v = vec![1, 2, 3];
    let _doppi = v.iter().map(|n| {
        println!("visito {n}");
        n * 2
    });
    println!("fine");
}`, options: ["fine", "visito 1\nvisito 2\nvisito 3\nfine", "fine\nvisito 1\nvisito 2\nvisito 3"], answer: 0,
   why: "Gli iteratori sono lazy: senza un consumatore come collect() la closure di map non viene mai eseguita." },
],
};

if (typeof module !== "undefined") module.exports = QUIZ;
