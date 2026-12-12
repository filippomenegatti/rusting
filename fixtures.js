// Casi di prova per il motore di verifica: soluzioni sbagliate che devono essere
// rifiutate (pass: false) e soluzioni alternative valide che devono essere accettate.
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
}` }
];
