// Casi di prova per il motore di verifica: soluzioni sbagliate che devono essere
// rifiutate (pass: false) e soluzioni alternative valide che devono essere accettate.
const APPLIED = require("./applied.js");
const step = (p, n) => APPLIED.find(x => x.id == p).steps[n - 1];
const sub = (code, a, b) => { if (!code.includes(a)) throw new Error("fixture: testo non trovato: " + a); return code.replace(a, () => b); };

module.exports = [
{ key: "ciao", pass: false, why: "nome diverso da quello richiesto (Bob)", code: `fn main() {
    let nome = "Bob";
    println!("Mi chiamo {}", nome);
    println!("Imparo Rust da {} giorno", 1);
}` },
{ key: "ciao", pass: false, why: "errore di sintassi: manca il punto e virgola", code: `fn main() {
    let nome = "Ada"
    println!("Mi chiamo {}", nome);
    println!("Imparo Rust da {} giorno", 1);
}` },
{ key: "ciao", pass: false, why: "output giusto ma scritto a mano, senza la variabile", code: `fn main() {
    let _nome = "Ada";
    println!("Mi chiamo Ada");
    println!("Imparo Rust da {} giorno", 1);
}` },
{ key: "ciao", pass: false, why: "codice giusto solo dentro un commento a blocchi", code: `fn main() {
    let nome = "Ada";
    /* println!("Mi chiamo {}", nome);
       println!("Imparo Rust da {} giorno", 1); */
}` },
{ key: "ciao", pass: true, why: "variante con {nome} nella stringa", code: `fn main() {
    let nome = "Ada";
    println!("Mi chiamo {nome}");
    println!("Imparo Rust da {} giorno", 1);
}` },
{ key: "funzioni", pass: true, why: "variante con return esplicito", code: `fn area_rettangolo(b: f64, h: f64) -> f64 {
    return b * h;
}

fn e_pari(n: i32) -> bool {
    return n % 2 == 0;
}

fn main() {
    println!("Area: {}", area_rettangolo(3.0, 4.5));
    println!("10 è pari? {}", e_pari(10));
    println!("7 è pari? {}", e_pari(7));
}` },
{ key: "funzioni", pass: false, why: "punto e virgola finale: la funzione non restituisce bool", code: `fn area_rettangolo(base: f64, altezza: f64) -> f64 {
    base * altezza
}

fn e_pari(n: i32) -> bool {
    n % 2 == 0;
}

fn main() {
    println!("Area: {}", area_rettangolo(3.0, 4.5));
    println!("10 è pari? {}", e_pari(10));
    println!("7 è pari? {}", e_pari(7));
}` },
{ key: "flusso", pass: false, why: "multiplo di 15 controllato dopo il 3", code: `fn main() {
    for n in 1..=15 {
        if n % 3 == 0 {
            println!("Fizz");
        } else if n % 5 == 0 {
            println!("Buzz");
        } else if n % 15 == 0 {
            println!("FizzBuzz");
        } else {
            println!("{n}");
        }
    }
}` },
{ key: "flusso", pass: true, why: "variante con match su una tupla", code: `fn main() {
    for n in 1..=15 {
        match (n % 3, n % 5) {
            (0, 0) => println!("FizzBuzz"),
            (0, _) => println!("Fizz"),
            (_, 0) => println!("Buzz"),
            _ => println!("{n}"),
        }
    }
}` },
{ key: "ownership", pass: false, why: "clona invece di prendere in prestito", code: `fn conta_vocali(testo: String) -> usize {
    testo.chars().filter(|c| "aeiou".contains(*c)).count()
}

fn urla(testo: &mut String) {
    testo.push_str("!!!");
}

fn main() {
    let mut frase = String::from("ownership");
    let n = conta_vocali(frase.clone());
    urla(&mut frase);
    println!("{frase}: {n} vocali");
}` },
{ key: "errori", pass: true, why: "variante con chiamate annidate e saldo < importo", code: `fn preleva(saldo: u32, importo: u32) -> Result<u32, String> {
    if saldo < importo {
        Err(format!("Saldo insufficiente: mancano {}", importo - saldo))
    } else {
        Ok(saldo - importo)
    }
}

fn due_prelievi(saldo: u32, a: u32, b: u32) -> Result<u32, String> {
    preleva(preleva(saldo, a)?, b)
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
}` },
{ key: "iteratori", pass: false, why: "cicli for al posto degli iteratori", code: `fn main() {
    let parole = vec!["rust", "è", "veloce", "e", "sicuro"];
    let mut lunghezze: Vec<usize> = vec![];
    let mut lunghe = 0;
    let mut urlate: Vec<String> = vec![];
    for p in &parole {
        lunghezze.push(p.len());
        if p.len() > 3 { lunghe += 1; }
        urlate.push(p.to_uppercase());
    }
    println!("{:?}", lunghezze);
    println!("parole lunghe: {lunghe}");
    println!("{}", urlate.join(" "));
}` },
{ key: "memoria", pass: false, why: "derive di Clone senza Copy: rosso viene spostata", code: `#[derive(Clone)]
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
}` },
{ key: "memoria", pass: true, why: "variante con to_string e derive su più righe di attributi", code: `#[derive(Debug, Clone, Copy, PartialEq)]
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
    let altro = nome.to_string();
    println!("{nome} e {altro}");
}` },
{ key: "prestiti", pass: true, why: "variante con copied()", code: `fn azzera_negativi(v: &mut Vec<i32>) {
    for x in v.iter_mut() {
        if *x < 0 { *x = 0; }
    }
}

fn main() {
    let mut temperature = vec![3, -2, 7, -5, 1];
    let piu_grande = temperature.iter().copied().max().unwrap();
    azzera_negativi(&mut temperature);
    println!("massima: {piu_grande}");
    println!("{:?}", temperature);
}` },
{ key: "prestiti", pass: false, why: "compila spostando le righe, ma non copia il valore come chiede l'esercizio", code: `fn azzera_negativi(v: &mut Vec<i32>) {
    for x in v.iter_mut() {
        if *x < 0 { *x = 0; }
    }
}

fn main() {
    let mut temperature = vec![3, -2, 7, -5, 1];
    let piu_grande = temperature.iter().max().unwrap();
    println!("massima: {piu_grande}");
    azzera_negativi(&mut temperature);
    println!("{:?}", temperature);
}` },
{ key: "generics", pass: true, why: "variante con where e risultato &T", code: `use std::fmt::Display;

fn massimo<T>(v: &[T]) -> &T
where
    T: PartialOrd,
{
    let mut max = &v[0];
    for x in v {
        if x > max { max = x; }
    }
    max
}

struct Coppia<T> {
    a: T,
    b: T,
}

impl<T: PartialOrd + Display> Coppia<T> {
    fn maggiore(&self) -> &T {
        if self.b > self.a { &self.b } else { &self.a }
    }
}

fn main() {
    println!("{}", massimo(&[4, 9, 2]));
    println!("{}", massimo(&[1.5, -3.0, 0.5]));
    println!("{}", massimo(&['r', 'u', 's', 't']));
    let c = Coppia { a: "mela", b: "pera" };
    println!("maggiore: {}", c.maggiore());
}` },
{ key: "generics", pass: false, why: "manca il bound PartialOrd", code: `use std::fmt::Display;

fn massimo<T: Copy>(v: &[T]) -> T {
    let mut max = v[0];
    for &x in v {
        if x > max { max = x; }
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
}` },
{ key: "lifetimes", pass: true, why: "variante con impl Citazione<'_> e nomi di lifetime diversi", code: `struct Citazione<'t> {
    autore: &'t str,
    testo: &'t str,
}

impl Citazione<'_> {
    fn mostra(&self) -> String {
        format!("{}: {}", self.autore, self.testo)
    }
}

fn piu_breve<'x>(x: &'x str, y: &'x str) -> &'x str {
    if x.len() <= y.len() { x } else { y }
}

fn main() {
    let romanzo = String::from("Chiamatemi Ismaele. Alcuni anni fa...");
    let frase = romanzo.split('.').next().unwrap();
    let c = Citazione { autore: "Melville", testo: frase };
    println!("{}", c.mostra());
    println!("{}", piu_breve("borrow", "lifetime"));
}` },
{ key: "lifetimes", pass: false, why: "lifetime solo sulla struct, manca in piu_breve", code: `struct Citazione<'a> {
    autore: &'a str,
    testo: &'a str,
}

impl<'a> Citazione<'a> {
    fn mostra(&self) -> String {
        format!("{}: {}", self.autore, self.testo)
    }
}

fn piu_breve(x: &str, y: &str) -> &str {
    if x.len() <= y.len() { x } else { y }
}

fn main() {
    let romanzo = String::from("Chiamatemi Ismaele. Alcuni anni fa...");
    let frase = romanzo.split('.').next().unwrap();
    let c = Citazione { autore: "Melville", testo: frase };
    println!("{}", c.mostra());
    println!("{}", piu_breve("borrow", "lifetime"));
}` },
{ key: "pratica-fattoriale", pass: false, why: "dimentica il caso limite 0", code: `fn fattoriale(n: u64) -> u64 {
    if n == 0 {
        return 0;
    }
    (1..=n).product()
}` },
{ key: "pratica-fattoriale", pass: true, why: "variante ricorsiva", code: `fn fattoriale(n: u64) -> u64 {
    if n <= 1 { 1 } else { n * fattoriale(n - 1) }
}` },
{ key: "pratica-palindroma", pass: false, why: "rovescia i byte invece dei caratteri: sbaglia con le accentate", code: `fn e_palindroma(s: &str) -> bool {
    let b: Vec<u8> = s.to_lowercase().bytes().filter(|b| *b != b' ').collect();
    b.iter().eq(b.iter().rev())
}` },
{ key: "pratica-secondo", pass: false, why: "non toglie i doppioni", code: `fn secondo_massimo(v: &[i32]) -> Option<i32> {
    let mut d = v.to_vec();
    d.sort();
    d.iter().rev().nth(1).copied()
}` },
{ key: "pratica-pila", pass: false, why: "manca il metodo cima: non compila", code: `struct Pila<T> {
    elementi: Vec<T>,
}

impl<T> Pila<T> {
    fn new() -> Self { Pila { elementi: Vec::new() } }
    fn push(&mut self, x: T) { self.elementi.push(x); }
    fn pop(&mut self) -> Option<T> { self.elementi.pop() }
    fn len(&self) -> usize { self.elementi.len() }
}` },
{ key: "ascii-3", pass: true, why: "variante con le chiamate dentro println!", code: `fn riga(c: char, n: usize) -> String {
    c.to_string().repeat(n)
}

fn triangolo(altezza: usize) {
    for i in 1..=altezza {
        println!("{}{}", riga(' ', altezza - i), riga('*', 2 * i - 1));
    }
}

fn main() {
    triangolo(4);
}` },
{ key: "ascii-3", pass: false, why: "va in panic: sottrazione usize sotto zero", code: `fn riga(c: char, n: usize) -> String {
    c.to_string().repeat(n)
}

fn triangolo(altezza: usize) {
    for i in 1..=altezza {
        let spazi = riga(' ', altezza - i - 1);
        let stelle = riga('*', 2 * i - 1);
        println!("{spazi}{stelle}");
    }
}

fn main() {
    triangolo(4);
}` },

// Rust applicato
{ key: "csv-4", pass: false, why: "incasso calcolato senza il prezzo", code: sub(step("csv", 4).solution, "voce.1 += q as u64 * v.centesimi as u64;", "voce.1 += q as u64;") },
{ key: "csv-2", pass: false, why: "quantità non numerica trattata come mancante", code: sub(step("csv", 2).solution, `Some(campi[3].parse().map_err(|_| format!("quantità non valida: {}", campi[3]))?)`, "campi[3].parse().ok()") },
{ key: "json-3", pass: false, why: "array che accetta una virgola finale", code: sub(step("json", 3).solution, `            elementi.push(self.valore()?);
            self.spazi();`, `            self.spazi();
            if self.guarda() == Some(']') {
                self.pos += 1;
                return Ok(Json::Arr(elementi));
            }
            elementi.push(self.valore()?);
            self.spazi();`) },
{ key: "log-2", pass: true, why: "variante con if e len() invece degli slice pattern", code: sub(step("log", 2).solution, step("log", 2).solution.slice(step("log", 2).solution.indexOf("fn leggi_argomenti")), `fn leggi_argomenti(args: &[&str]) -> Result<Comando, String> {
    if args.len() == 1 && args[0] == "conta" {
        return Ok(Comando::Conta);
    }
    if args.len() == 2 && args[0] == "filtra" {
        return match Livello::da_testo(args[1]) {
            Some(l) => Ok(Comando::Filtra(l)),
            None => Err(format!("livello sconosciuto: {}", args[1])),
        };
    }
    if args.len() == 2 && args[0] == "cerca" {
        return Ok(Comando::Cerca(args[1].to_lowercase()));
    }
    Err(USO.to_string())
}`) },
{ key: "log-4", pass: false, why: "codice giusto ma senza un test proprio", code: step("log", 4).solution.slice(0, step("log", 4).solution.indexOf("#[cfg(test)]")) },
{ key: "log-4", pass: false, why: "test proprio che fallisce", code: sub(step("log", 4).solution, `Ok("info: 0, warn: 1, error: 0".to_string())`, `Ok("info: 1, warn: 0, error: 0".to_string())`) },
{ key: "log-4", pass: true, why: "test proprio scritto con assert! e matches!", code: sub(step("log", 4).solution, `assert_eq!(principale(&["conta"], log), Ok("info: 0, warn: 1, error: 0".to_string()));`, `assert!(matches!(principale(&["vola"], log), Err(_)));`) },

// Obiettivi didattici (review v2, V2-05): codice dentro stringhe e commenti non conta.
{ key: "ciao", pass: false, why: "output scritto a mano e codice richiesto dentro una raw string", code: `fn main() {
    let nome = "Ada";
    println!("Mi chiamo Ada");
    println!("Imparo Rust da 1 giorno");
}
const _: &str = r#"println!("Mi chiamo {}", nome) println!("Imparo Rust da {} giorno", 1)"#;` },
{ key: "ciao", pass: false, why: "codice richiesto dentro commenti a blocchi annidati", code: `fn main() {
    let _nome = "Ada";
    /* esempio: /* annidato */ println!("Mi chiamo {}", nome); println!("Imparo Rust da {} giorno", 1); */
    println!("Mi chiamo Ada");
    println!("Imparo Rust da 1 giorno");
}` },
{ key: "ciao", pass: true, why: "un carattere '\"' prima del codice non confonde l'analisi", code: `fn main() {
    let _virgolette = '"';
    let nome = "Ada";
    println!("Mi chiamo {}", nome); // commento con "virgolette
    println!("Imparo Rust da {} giorno", 1);
}` },
{ key: "memoria", pass: false, why: "clone scritto in una stringa invece che nel codice", code: `#[derive(Clone, Copy)]
struct Colore {
    r: u8,
    g: u8,
    b: u8,
}

const _SPIEGAZIONE: &str = "let altro = nome.clone()";

fn main() {
    let rosso = Colore { r: 255, g: 0, b: 0 };
    let copia = rosso;
    println!("rosso: {} {} {}", rosso.r, rosso.g, rosso.b);
    println!("copia: {} {} {}", copia.r, copia.g, copia.b);

    let nome = String::from("Ferris");
    let altro = String::from("Ferris");
    println!("{nome} e {altro}");
}` },
{ key: "memoria", pass: true, why: "variante idiomatica con to_owned", code: `#[derive(Clone, Copy, Debug)]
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
    let altro = nome.to_owned();
    println!("{nome} e {altro}");
}` },
{ key: "log-4", pass: false, why: "test proprio scritto solo dentro una stringa", code: sub(step("log", 4).solution, "#[cfg(test)]\nmod miei_test {", "const _FINTO: &str = \"#[test] fn x() { assert!(true) }\";\n\n#[cfg(test)]\nmod miei_test {").replace("    #[test]\n    fn una_sola_voce", "    #[allow(dead_code)]\n    fn una_sola_voce") },
];
