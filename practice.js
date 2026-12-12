// Allenamento: esercizi senza codice guidato, verificati con test su input diversi e casi limite.
// Il codice dello studente viene unito a `tests` e compilato con cargo test (libreria).
const PRACTICE = [
{
id: "fattoriale", title: "Fattoriale", uses: ["funzioni", "flusso"],
task: `Scrivi da zero <code>fn fattoriale(n: u64) -&gt; u64</code>: il prodotto dei numeri interi da 1 a <code>n</code>. Per definizione il fattoriale di 0 è 1.`,
starter: `// Scrivi qui la funzione fattoriale.
`,
hints: [
  "Parti da un accumulatore che vale 1 e moltiplicalo per ogni numero in 1..=n.",
  "Con n = 0 il ciclo for i in 1..=0 non gira mai: l'accumulatore resta 1, che è proprio il risultato giusto.",
  "Gli iteratori lo fanno in una riga: (1..=n).product()",
],
solution: `fn fattoriale(n: u64) -> u64 {
    (1..=n).product()
}
`,
tests: `#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn zero_vale_uno() {
        assert_eq!(fattoriale(0), 1);
    }

    #[test]
    fn uno_vale_uno() {
        assert_eq!(fattoriale(1), 1);
    }

    #[test]
    fn cinque_vale_120() {
        assert_eq!(fattoriale(5), 120);
    }

    #[test]
    fn venti_sta_in_un_u64() {
        assert_eq!(fattoriale(20), 2432902008176640000);
    }
}`
},
{
id: "palindroma", title: "Palindromi", uses: ["collezioni", "iteratori"],
task: `Scrivi <code>fn e_palindroma(s: &amp;str) -&gt; bool</code>: vero se il testo si legge uguale nei due sensi, ignorando spazi e maiuscole. Il testo vuoto conta come palindromo.`,
starter: `// Scrivi qui la funzione e_palindroma.
`,
hints: [
  "Lavora sui caratteri con chars(), non sui byte: le lettere accentate occupano più di un byte.",
  "Raccogli in un Vec<char> i caratteri che non sono spazi (is_whitespace), già convertiti in minuscolo.",
  "Un Vec si può confrontare con la sua versione rovesciata: v.iter().eq(v.iter().rev())",
],
solution: `fn e_palindroma(s: &str) -> bool {
    let c: Vec<char> = s
        .chars()
        .filter(|c| !c.is_whitespace())
        .flat_map(|c| c.to_lowercase())
        .collect();
    c.iter().eq(c.iter().rev())
}
`,
tests: `#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn parola_semplice() {
        assert!(e_palindroma("anna"));
    }

    #[test]
    fn ignora_le_maiuscole() {
        assert!(e_palindroma("Anna"));
    }

    #[test]
    fn ignora_gli_spazi() {
        assert!(e_palindroma("I topi non avevano nipoti"));
    }

    #[test]
    fn parola_non_palindroma() {
        assert!(!e_palindroma("rust"));
    }

    #[test]
    fn testo_vuoto() {
        assert!(e_palindroma(""));
    }

    #[test]
    fn lettere_accentate() {
        assert!(e_palindroma("àbà"));
    }
}`
},
{
id: "media", title: "Media sicura", uses: ["enum", "errori"],
task: `Scrivi <code>fn media(v: &amp;[f64]) -&gt; Option&lt;f64&gt;</code>. Se la slice è vuota restituisci <code>None</code>: la media di zero numeri non esiste, e dividere per zero darebbe <code>NaN</code>.`,
starter: `// Scrivi qui la funzione media.
`,
hints: [
  "Controlla per primo il caso limite: v.is_empty().",
  "La somma di una slice di f64: v.iter().sum::<f64>()",
  "La lunghezza è un usize: per dividere convertila con v.len() as f64.",
],
solution: `fn media(v: &[f64]) -> Option<f64> {
    if v.is_empty() {
        None
    } else {
        Some(v.iter().sum::<f64>() / v.len() as f64)
    }
}
`,
tests: `#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn slice_vuota() {
        assert_eq!(media(&[]), None);
    }

    #[test]
    fn un_solo_numero() {
        assert_eq!(media(&[4.0]), Some(4.0));
    }

    #[test]
    fn tre_numeri() {
        assert_eq!(media(&[1.0, 2.0, 3.0]), Some(2.0));
    }

    #[test]
    fn numeri_negativi() {
        assert_eq!(media(&[-2.0, 2.0]), Some(0.0));
    }
}`
},
{
id: "secondo", title: "Il secondo più grande", uses: ["collezioni", "enum"],
task: `Scrivi <code>fn secondo_massimo(v: &amp;[i32]) -&gt; Option&lt;i32&gt;</code>: il secondo valore più grande tra quelli <em>distinti</em>. Se non esiste, restituisci <code>None</code>.`,
starter: `// Scrivi qui la funzione secondo_massimo.
`,
hints: [
  "Pensa ai casi limite: slice vuota, un solo elemento, tutti gli elementi uguali.",
  "Attenzione ai doppioni: in [7, 7, 2] il secondo valore distinto è 2, non 7.",
  "Una strada: copia in un Vec con to_vec(), ordina con sort(), togli i doppioni con dedup(), poi prendi il penultimo con iter().rev().nth(1).",
],
solution: `fn secondo_massimo(v: &[i32]) -> Option<i32> {
    let mut d = v.to_vec();
    d.sort();
    d.dedup();
    d.iter().rev().nth(1).copied()
}
`,
tests: `#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn caso_normale() {
        assert_eq!(secondo_massimo(&[3, 9, 5]), Some(5));
    }

    #[test]
    fn massimo_ripetuto() {
        assert_eq!(secondo_massimo(&[7, 7, 2]), Some(2));
    }

    #[test]
    fn un_solo_elemento() {
        assert_eq!(secondo_massimo(&[4]), None);
    }

    #[test]
    fn slice_vuota() {
        assert_eq!(secondo_massimo(&[]), None);
    }

    #[test]
    fn tutti_uguali() {
        assert_eq!(secondo_massimo(&[1, 1, 1]), None);
    }

    #[test]
    fn numeri_negativi() {
        assert_eq!(secondo_massimo(&[-5, -1, -3]), Some(-3));
    }
}`
},
{
id: "parole", title: "Parole al contrario", uses: ["collezioni", "iteratori"],
task: `Scrivi <code>fn inverti_parole(s: &amp;str) -&gt; String</code>: restituisce le parole del testo in ordine inverso, separate da un solo spazio, anche se nell'originale ce n'erano di più.`,
starter: `// Scrivi qui la funzione inverti_parole.
`,
hints: [
  "split_whitespace() divide sugli spazi e ignora quelli ripetuti o ai bordi.",
  "Gli iteratori di split_whitespace si possono rovesciare con rev().",
  "Raccogli in un Vec<&str> e unisci con join(\" \").",
],
solution: `fn inverti_parole(s: &str) -> String {
    s.split_whitespace().rev().collect::<Vec<_>>().join(" ")
}
`,
tests: `#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn due_parole() {
        assert_eq!(inverti_parole("ciao mondo"), "mondo ciao");
    }

    #[test]
    fn spazi_ripetuti_e_ai_bordi() {
        assert_eq!(inverti_parole("  uno   due tre "), "tre due uno");
    }

    #[test]
    fn testo_vuoto() {
        assert_eq!(inverti_parole(""), "");
    }

    #[test]
    fn una_sola_parola() {
        assert_eq!(inverti_parole("solo"), "solo");
    }
}`
},
{
id: "coppia", title: "Leggere una coppia", uses: ["errori", "collezioni"],
task: `Scrivi <code>fn leggi_coppia(s: &amp;str) -&gt; Result&lt;(i32, i32), String&gt;</code>: legge due interi separati da una virgola, come <code>"3,4"</code> o <code>" -1 , 7 "</code>. Se il formato non va bene restituisci un <code>Err</code> con un messaggio che spieghi il problema.`,
starter: `// Scrivi qui la funzione leggi_coppia.
`,
hints: [
  "Dividi con split(',') e raccogli i pezzi in un Vec<&str>: devono essere esattamente due.",
  "Togli gli spazi da ogni pezzo con trim() prima di chiamare parse::<i32>().",
  "parse restituisce Result<i32, ParseIntError>: per usare ? con il tuo Result<_, String>, converti l'errore con .map_err(|e| e.to_string()).",
],
solution: `fn leggi_coppia(s: &str) -> Result<(i32, i32), String> {
    let parti: Vec<&str> = s.split(',').collect();
    if parti.len() != 2 {
        return Err(format!("servono due numeri separati da una virgola, non '{s}'"));
    }
    let a = parti[0].trim().parse::<i32>().map_err(|e| e.to_string())?;
    let b = parti[1].trim().parse::<i32>().map_err(|e| e.to_string())?;
    Ok((a, b))
}
`,
tests: `#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn coppia_semplice() {
        assert_eq!(leggi_coppia("3,4"), Ok((3, 4)));
    }

    #[test]
    fn spazi_e_negativi() {
        assert_eq!(leggi_coppia(" -1 , 7 "), Ok((-1, 7)));
    }

    #[test]
    fn manca_la_virgola() {
        assert!(leggi_coppia("3").is_err());
    }

    #[test]
    fn lettere_al_posto_dei_numeri() {
        assert!(leggi_coppia("a,4").is_err());
    }

    #[test]
    fn troppi_numeri() {
        assert!(leggi_coppia("1,2,3").is_err());
    }

    #[test]
    fn testo_vuoto() {
        assert!(leggi_coppia("").is_err());
    }
}`
},
{
id: "pila", title: "Una pila generica", uses: ["generics", "struct", "enum"],
task: `Implementa una pila generica <code>Pila&lt;T&gt;</code>: l'ultimo elemento inserito è il primo a uscire. Servono <code>new()</code>, <code>push(x)</code>, <code>pop()</code> che restituisce <code>Option&lt;T&gt;</code>, <code>cima()</code> che restituisce <code>Option&lt;&amp;T&gt;</code> senza togliere l'elemento, e <code>len()</code>.`,
starter: `// Scrivi qui la struct Pila<T> e il suo blocco impl.
`,
hints: [
  "Un Vec<T> fa già quasi tutto: struct Pila<T> { elementi: Vec<T> }",
  "I metodi vanno in impl<T> Pila<T> { … }. push e pop modificano la pila: prendono &mut self.",
  "Vec ha pop() che restituisce Option<T> e last() che restituisce Option<&T>.",
],
solution: `struct Pila<T> {
    elementi: Vec<T>,
}

impl<T> Pila<T> {
    fn new() -> Self {
        Pila { elementi: Vec::new() }
    }

    fn push(&mut self, x: T) {
        self.elementi.push(x);
    }

    fn pop(&mut self) -> Option<T> {
        self.elementi.pop()
    }

    fn cima(&self) -> Option<&T> {
        self.elementi.last()
    }

    fn len(&self) -> usize {
        self.elementi.len()
    }
}
`,
tests: `#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn nuova_pila_vuota() {
        let mut p: Pila<i32> = Pila::new();
        assert_eq!(p.len(), 0);
        assert_eq!(p.pop(), None);
        assert_eq!(p.cima(), None);
    }

    #[test]
    fn cima_non_toglie() {
        let mut p = Pila::new();
        p.push(1);
        p.push(2);
        assert_eq!(p.cima(), Some(&2));
        assert_eq!(p.len(), 2);
    }

    #[test]
    fn ultimo_inserito_esce_per_primo() {
        let mut p = Pila::new();
        p.push('a');
        p.push('b');
        p.push('c');
        assert_eq!(p.pop(), Some('c'));
        assert_eq!(p.pop(), Some('b'));
        assert_eq!(p.len(), 1);
    }

    #[test]
    fn funziona_con_le_string() {
        let mut p = Pila::new();
        p.push(String::from("rust"));
        assert_eq!(p.pop(), Some(String::from("rust")));
        assert_eq!(p.pop(), None);
    }
}`
},
{
id: "correggi", title: "Correggi il programma", uses: ["ownership", "prestiti", "collezioni"],
task: `Questo codice non compila e contiene anche un errore di logica. Leggi gli errori del compilatore, correggili, poi usa i test per trovare il bug: <code>riepilogo</code> deve contare le <em>lettere</em>, non i byte. Puoi cambiare i tipi dei parametri, ma non i nomi delle funzioni.`,
starter: `fn aggiungi_nome(nomi: &mut Vec<String>, nome: &str) {
    nomi.push(nome);
}

fn iniziali(nomi: &Vec<String>) -> String {
    let mut risultato = String::new();
    for n in nomi {
        risultato.push(n.chars().next().unwrap());
    }
    risultato
}

fn lunghezza_totale(nomi: Vec<String>) -> usize {
    nomi.iter().map(|n| n.len()).sum()
}

fn riepilogo(nomi: &Vec<String>) -> String {
    let tot = lunghezza_totale(nomi);
    format!("{} nomi, {} lettere, iniziali {}", nomi.len(), tot, iniziali(nomi))
}
`,
hints: [
  "Primo errore: push vuole una String, ma nome è un &str. Convertilo con nome.to_string().",
  "Secondo errore: lunghezza_totale prende possesso del Vec, ma riepilogo ha solo un prestito. Fai ricevere a lunghezza_totale un &[String].",
  "Il bug di logica: len() conta i byte, e ò ne occupa 2. Per contare le lettere usa n.chars().count().",
],
solution: `fn aggiungi_nome(nomi: &mut Vec<String>, nome: &str) {
    nomi.push(nome.to_string());
}

fn iniziali(nomi: &Vec<String>) -> String {
    let mut risultato = String::new();
    for n in nomi {
        risultato.push(n.chars().next().unwrap());
    }
    risultato
}

fn lunghezza_totale(nomi: &[String]) -> usize {
    nomi.iter().map(|n| n.chars().count()).sum()
}

fn riepilogo(nomi: &Vec<String>) -> String {
    let tot = lunghezza_totale(nomi);
    format!("{} nomi, {} lettere, iniziali {}", nomi.len(), tot, iniziali(nomi))
}
`,
tests: `#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn aggiunge_un_nome() {
        let mut v = Vec::new();
        aggiungi_nome(&mut v, "Ada");
        assert_eq!(v, vec![String::from("Ada")]);
    }

    #[test]
    fn calcola_le_iniziali() {
        let v = vec![String::from("Ada"), String::from("Linus")];
        assert_eq!(iniziali(&v), "AL");
    }

    #[test]
    fn riepilogo_di_due_nomi() {
        let v = vec![String::from("Ada"), String::from("Bo")];
        assert_eq!(riepilogo(&v), "2 nomi, 5 lettere, iniziali AB");
    }

    #[test]
    fn conta_lettere_non_byte() {
        let v = vec![String::from("Nicolò")];
        assert_eq!(riepilogo(&v), "1 nomi, 6 lettere, iniziali N");
    }
}`
},
];

if (typeof module !== "undefined") module.exports = PRACTICE;
