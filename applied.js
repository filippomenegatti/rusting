// Rust applicato: tre progetti su problemi reali (CSV, JSON, riga di comando).
// Hanno la stessa forma dei progetti guidati di content.js. Un passo con il campo
// `tests` si verifica eseguendo i test (come cargo test) invece di confrontare l'output.
// Il codice Rust è scritto con String.raw, così i backslash restano quelli di Rust.
const APPLIED = (() => {
const R = String.raw;

/* ---------- Analizzatore CSV ---------- */
const CSV_DATI = R`const DATI: &str = "data,regione,prodotto,quantita,prezzo
2026-01-03,Nord,caffè,12,3.50
2026-01-03,Sud,tè,8,2.80
2026-01-04,Centro,caffè,,3.50
2026-01-04,Nord,biscotti,5,4.20
2026-01-05,Sud,caffè,20,3.40
2026-01-05,Centro,tè,3
2026-01-06,Nord,tè,7,2.80
2026-01-06,Sud,biscotti,dieci,4.20
2026-01-07,Centro,biscotti,9,4.10";`;

const CSV_TIPI = R`#[derive(Debug, PartialEq)]
struct Vendita {
    regione: String,
    prodotto: String,
    quantita: Option<u32>, // None se il campo è vuoto
    centesimi: u32,        // prezzo unitario in centesimi: niente errori di arrotondamento
}

// "3.50" -> 350, "2.8" -> 280, "4" -> 400
fn centesimi(testo: &str) -> Result<u32, String> {
    let errore = || format!("prezzo non valido: {testo}");
    let (euro, cent) = testo.split_once('.').unwrap_or((testo, "0"));
    if cent.is_empty() || cent.len() > 2 {
        return Err(errore());
    }
    let euro: u32 = euro.parse().map_err(|_| errore())?;
    let cent: u32 = format!("{cent:0<2}").parse().map_err(|_| errore())?;
    Ok(euro * 100 + cent)
}`;

const CSV_LEGGI = R`fn leggi_riga(riga: &str) -> Result<Vendita, String> {
    let campi: Vec<&str> = riga.split(',').map(|c| c.trim()).collect();
    if campi.len() != 5 {
        return Err(format!("attesi 5 campi, trovati {}", campi.len()));
    }
    let quantita = if campi[3].is_empty() {
        None
    } else {
        Some(campi[3].parse().map_err(|_| format!("quantità non valida: {}", campi[3]))?)
    };
    Ok(Vendita {
        regione: campi[1].to_string(),
        prodotto: campi[2].to_string(),
        quantita,
        centesimi: centesimi(campi[4])?,
    })
}`;

const CSV_MAIN3 = R`fn main() {
    let mut valide = Vec::new();
    let mut scartate = 0;
    for (i, riga) in DATI.lines().enumerate().skip(1) {
        match leggi_riga(riga) {
            Ok(v) => valide.push(v),
            Err(e) => {
                scartate += 1;
                println!("Riga {} scartata: {}", i + 1, e);
            }
        }
    }
    let senza_quantita = valide.iter().filter(|v| v.quantita.is_none()).count();
    let caffe: u32 = valide
        .iter()
        .filter(|v| v.prodotto == "caffè")
        .filter_map(|v| v.quantita)
        .sum();
    println!("Righe valide: {}, scartate: {}", valide.len(), scartate);
    println!("Senza quantità: {}", senza_quantita);
    println!("Caffè venduti: {}", caffe);
}`;

/* ---------- Lettore JSON ---------- */
const JSON_ENUM = R`#[derive(Debug, PartialEq)]
enum Json {
    Null,
    Bool(bool),
    Num(f64),
    Str(String),
    Arr(Vec<Json>),
    Obj(Vec<(String, Json)>),
}`;

const JSON_BASE = R`struct Parser {
    car: Vec<char>,
    pos: usize,
}

impl Parser {
    fn nuovo(testo: &str) -> Parser {
        Parser { car: testo.chars().collect(), pos: 0 }
    }

    // Il carattere corrente, senza consumarlo.
    fn guarda(&self) -> Option<char> {
        self.car.get(self.pos).copied()
    }

    fn spazi(&mut self) {
        while self.guarda().is_some_and(|c| c.is_whitespace()) {
            self.pos += 1;
        }
    }

    // Consuma esattamente la parola p (per null, true, false).
    fn parola(&mut self, p: &str, valore: Json) -> Result<Json, String> {
        for atteso in p.chars() {
            if self.guarda() != Some(atteso) {
                return Err(format!("atteso '{p}' alla posizione {}", self.pos));
            }
            self.pos += 1;
        }
        Ok(valore)
    }`;

const JSON_NUMERO = R`
    fn numero(&mut self) -> Result<Json, String> {
        let inizio = self.pos;
        while self.guarda().is_some_and(|c| c.is_ascii_digit() || c == '-' || c == '.') {
            self.pos += 1;
        }
        let testo: String = self.car[inizio..self.pos].iter().collect();
        testo
            .parse::<f64>()
            .map(Json::Num)
            .map_err(|_| format!("numero non valido: {testo}"))
    }`;

const JSON_STRINGA = R`
    fn stringa(&mut self) -> Result<String, String> {
        self.pos += 1; // salta la virgoletta di apertura
        let mut s = String::new();
        loop {
            match self.guarda() {
                Some('"') => {
                    self.pos += 1;
                    return Ok(s);
                }
                Some(c) => {
                    s.push(c);
                    self.pos += 1;
                }
                None => return Err("stringa non chiusa".to_string()),
            }
        }
    }

    fn atteso(&mut self, c: char) -> Result<(), String> {
        self.spazi();
        if self.guarda() == Some(c) {
            self.pos += 1;
            Ok(())
        } else {
            Err(format!("atteso '{c}' alla posizione {}", self.pos))
        }
    }

    fn oggetto(&mut self) -> Result<Json, String> {
        self.pos += 1; // salta {
        let mut campi = Vec::new();
        self.spazi();
        if self.guarda() == Some('}') {
            self.pos += 1;
            return Ok(Json::Obj(campi));
        }
        loop {
            self.spazi();
            if self.guarda() != Some('"') {
                return Err(format!("attesa una chiave tra virgolette alla posizione {}", self.pos));
            }
            let chiave = self.stringa()?;
            self.atteso(':')?;
            let valore = self.valore()?;
            campi.push((chiave, valore));
            self.spazi();
            match self.guarda() {
                Some(',') => self.pos += 1,
                Some('}') => {
                    self.pos += 1;
                    return Ok(Json::Obj(campi));
                }
                _ => return Err(format!("attesa ',' o '}}' alla posizione {}", self.pos)),
            }
        }
    }`;

const JSON_ARRAY = R`
    fn array(&mut self) -> Result<Json, String> {
        self.pos += 1; // salta [
        let mut elementi = Vec::new();
        self.spazi();
        if self.guarda() == Some(']') {
            self.pos += 1;
            return Ok(Json::Arr(elementi));
        }
        loop {
            elementi.push(self.valore()?);
            self.spazi();
            match self.guarda() {
                Some(',') => self.pos += 1,
                Some(']') => {
                    self.pos += 1;
                    return Ok(Json::Arr(elementi));
                }
                _ => return Err(format!("attesa ',' o ']' alla posizione {}", self.pos)),
            }
        }
    }`;

const JSON_VALORE2 = R`
    fn valore(&mut self) -> Result<Json, String> {
        self.spazi();
        match self.guarda() {
            Some('n') => self.parola("null", Json::Null),
            Some('t') => self.parola("true", Json::Bool(true)),
            Some('f') => self.parola("false", Json::Bool(false)),
            Some(c) if c == '-' || c.is_ascii_digit() => self.numero(),
            Some(c) => Err(format!("carattere inatteso '{c}' alla posizione {}", self.pos)),
            None => Err("il testo finisce troppo presto".to_string()),
        }
    }`;

const JSON_VALORE3 = R`
    fn valore(&mut self) -> Result<Json, String> {
        self.spazi();
        match self.guarda() {
            Some('n') => self.parola("null", Json::Null),
            Some('t') => self.parola("true", Json::Bool(true)),
            Some('f') => self.parola("false", Json::Bool(false)),
            Some('"') => self.stringa().map(Json::Str),
            Some('[') => self.array(),
            Some('{') => self.oggetto(),
            Some(c) if c == '-' || c.is_ascii_digit() => self.numero(),
            Some(c) => Err(format!("carattere inatteso '{c}' alla posizione {}", self.pos)),
            None => Err("il testo finisce troppo presto".to_string()),
        }
    }`;

const JSON_LEGGI = R`// Legge un intero documento: dopo il valore può esserci solo spazio.
fn leggi(testo: &str) -> Result<Json, String> {
    let mut p = Parser::nuovo(testo);
    let v = p.valore()?;
    p.spazi();
    if p.pos < p.car.len() {
        return Err(format!("testo in più alla posizione {}", p.pos));
    }
    Ok(v)
}`;

const JSON_PARSER = JSON_ENUM + "\n\n" + JSON_BASE + JSON_NUMERO + JSON_STRINGA + JSON_ARRAY + JSON_VALORE3 + "\n}\n\n" + JSON_LEGGI;

const JSON_UTENTE_TIPI = R`struct Utente {
    nome: String,
    eta: u32,
    linguaggi: Vec<String>,
}

enum ErroreUtente {
    Sintassi(String),
    Manca(&'static str),
    TipoSbagliato(&'static str),
}

impl std::fmt::Display for ErroreUtente {
    fn fmt(&self, f: &mut std::fmt::Formatter) -> std::fmt::Result {
        match self {
            ErroreUtente::Sintassi(m) => write!(f, "JSON non valido: {m}"),
            ErroreUtente::Manca(c) => write!(f, "manca il campo \"{c}\""),
            ErroreUtente::TipoSbagliato(c) => write!(f, "il campo \"{c}\" ha il tipo sbagliato"),
        }
    }
}

fn campo<'a>(campi: &'a [(String, Json)], nome: &str) -> Option<&'a Json> {
    campi.iter().find(|(k, _)| k == nome).map(|(_, v)| v)
}`;

const JSON_UTENTE_INIZIO = R`fn utente(testo: &str) -> Result<Utente, ErroreUtente> {
    let json = leggi(testo).map_err(ErroreUtente::Sintassi)?;
    let Json::Obj(campi) = json else {
        return Err(ErroreUtente::TipoSbagliato("utente"));
    };
    let nome = match campo(&campi, "nome") {
        Some(Json::Str(s)) => s.clone(),
        Some(_) => return Err(ErroreUtente::TipoSbagliato("nome")),
        None => return Err(ErroreUtente::Manca("nome")),
    };`;

const JSON_MAIN4 = R`fn main() {
    let ingressi = [
        r#"{"nome": "Ada", "eta": 36, "linguaggi": ["Rust", "Python"]}"#,
        r#"{"nome": "Bob", "eta": 41}"#,
        r#"{"nome": "Cleo", "eta": "trenta"}"#,
        r#"{"nome": "Dario", "eta": 28, "linguaggi": ["Go", 3]}"#,
        r#"{"eta": 25}"#,
        r#"{"nome": "Elsa", "eta": 30,}"#,
    ];
    for testo in ingressi {
        match utente(testo) {
            Ok(u) if u.linguaggi.is_empty() => println!("OK  {} ({} anni)", u.nome, u.eta),
            Ok(u) => println!("OK  {} ({} anni): {}", u.nome, u.eta, u.linguaggi.join(", ")),
            Err(e) => println!("ERR {e}"),
        }
    }
}`;

/* ---------- CLI per i log ---------- */
const LOG_DATI = R`const LOG: &str = "2026-03-01 08:00:01 INFO avvio del servizio
2026-03-01 08:00:05 WARN disco pieno all'85%
2026-03-01 08:01:10 ERROR connessione al database fallita
2026-03-01 08:01:12 INFO nuovo tentativo di connessione
riga senza formato
2026-03-01 08:01:15 ERROR database non raggiungibile
2026-03-01 08:02:00 INFO servizio pronto
2026-03-01 08:05:30 DEBUG cache svuotata";`;

const LOG_TIPI = R`#[derive(Debug, Clone, Copy, PartialEq)]
enum Livello {
    Info,
    Warn,
    Error,
}

impl Livello {
    fn da_testo(t: &str) -> Option<Livello> {
        match t.to_lowercase().as_str() {
            "info" => Some(Livello::Info),
            "warn" => Some(Livello::Warn),
            "error" => Some(Livello::Error),
            _ => None,
        }
    }

    fn nome(&self) -> &'static str {
        match self {
            Livello::Info => "INFO",
            Livello::Warn => "WARN",
            Livello::Error => "ERROR",
        }
    }
}

struct Voce {
    ora: String,
    livello: Livello,
    messaggio: String,
}`;

const LOG_LEGGI = R`// "2026-03-01 08:01:10 ERROR connessione fallita" -> Voce
// Le righe senza formato o con un livello sconosciuto danno None.
fn leggi_voce(riga: &str) -> Option<Voce> {
    let mut parti = riga.splitn(4, ' ');
    let _data = parti.next()?;
    let ora = parti.next()?;
    let livello = Livello::da_testo(parti.next()?)?;
    let messaggio = parti.next()?;
    Some(Voce { ora: ora.to_string(), livello, messaggio: messaggio.to_string() })
}`;

const LOG_CMD = R`#[derive(Debug, PartialEq)]
enum Comando {
    Conta,
    Filtra(Livello),
    Cerca(String),
}

const USO: &str = "uso: log conta | log filtra LIVELLO | log cerca PAROLA";`;

const LOG_ARGS = R`fn leggi_argomenti(args: &[&str]) -> Result<Comando, String> {
    match args {
        ["conta"] => Ok(Comando::Conta),
        ["filtra", livello] => Livello::da_testo(livello)
            .map(Comando::Filtra)
            .ok_or(format!("livello sconosciuto: {livello} (usa info, warn o error)")),
        ["cerca", parola] => Ok(Comando::Cerca(parola.to_lowercase())),
        _ => Err(USO.to_string()),
    }
}`;

const LOG_RIGA = R`fn riga(v: &Voce) -> String {
    format!("{} [{}] {}", v.ora, v.livello.nome(), v.messaggio)
}`;

const LOG_ESEGUI = R`fn esegui(cmd: &Comando, voci: &[Voce]) -> String {
    match cmd {
        Comando::Conta => {
            let n = |l: Livello| voci.iter().filter(|v| v.livello == l).count();
            format!("info: {}, warn: {}, error: {}", n(Livello::Info), n(Livello::Warn), n(Livello::Error))
        }
        Comando::Filtra(l) => {
            let righe: Vec<String> = voci.iter().filter(|v| v.livello == *l).map(riga).collect();
            if righe.is_empty() {
                format!("nessuna voce di livello {}", l.nome())
            } else {
                righe.join("\n")
            }
        }
        Comando::Cerca(p) => {
            let righe: Vec<String> = voci
                .iter()
                .filter(|v| v.messaggio.to_lowercase().contains(p.as_str()))
                .map(riga)
                .collect();
            if righe.is_empty() {
                format!("nessuna voce contiene \"{p}\"")
            } else {
                righe.join("\n")
            }
        }
    }
}`;

const LOG_MAIN3 = R`fn main() {
    let voci: Vec<Voce> = LOG.lines().filter_map(leggi_voce).collect();
    let prove = [
        vec!["conta"],
        vec!["filtra", "warn"],
        vec!["cerca", "Database"],
        vec!["cerca", "rete"],
        vec!["filtra"],
    ];
    for args in prove {
        println!("$ log {}", args.join(" "));
        match leggi_argomenti(&args) {
            Ok(cmd) => println!("{}", esegui(&cmd, &voci)),
            Err(e) => println!("errore: {e}"),
        }
    }
}`;

const LOG_PRINCIPALE = R`// Tutto il programma, senza toccare terminale e file: per questo si può testare.
fn principale(args: &[&str], testo: &str) -> Result<String, String> {
    let cmd = leggi_argomenti(args)?;
    let voci: Vec<Voce> = testo.lines().filter_map(leggi_voce).collect();
    if voci.is_empty() {
        return Err("il log non contiene voci valide".to_string());
    }
    Ok(esegui(&cmd, &voci))
}`;

const LOG_TUTTO = [LOG_TIPI, LOG_LEGGI, LOG_CMD, LOG_ARGS, LOG_RIGA, LOG_ESEGUI].join("\n\n");

return [
{
id: "csv", title: "Analizzatore CSV", short: "Leggere, pulire e aggregare dati tabellari",
uses: "lines, split, Result, Option, BTreeMap, iteratori",
overview: `<div class="ovg"><div><h4>Obiettivo</h4><p>Dalle vendite di un negozio, un riepilogo per regione: pezzi venduti e incasso, più l'elenco delle righe scartate e del perché.</p>
<h4>In ingresso</h4><p>Un testo CSV con un'intestazione (<code>data,regione,prodotto,quantita,prezzo</code>) e nove righe, alcune sporche: una quantità vuota, un campo mancante, una quantità scritta in lettere.</p>
<h4>Cosa supporta, e cosa no</h4><p>Campi separati da virgole, senza virgolette: un campo come <code>"Rossi, Mario"</code> non viene gestito. Prezzi con al massimo due decimali. Per un CSV vero si usa il crate <code>csv</code>, che vedrai alla fine.</p></div>
<div><h4>Il flusso</h4><ol class="flow"><li><b>testo</b> → <code>lines()</code> → una riga alla volta</li><li><b>riga</b> → <code>split(',')</code> → i campi (passo 1)</li><li><b>campi</b> → <code>leggi_riga</code> → <code>Result&lt;Vendita, String&gt;</code> (passo 2)</li><li><code>Ok</code>: una <code>Vendita</code>, con la quantità come <code>Option&lt;u32&gt;</code>, perché può mancare; <code>Err</code>: la riga viene scartata con il suo motivo (passo 3)</li><li><b>vendite</b> → <code>BTreeMap</code> regione → totali → tabella (passo 4)</li></ol>
<h4>Le funzioni che scriverai</h4><ul><li><code>centesimi(&amp;str) -&gt; Result&lt;u32, String&gt;</code>: un prezzo come <code>"3.50"</code> in centesimi;</li><li><code>leggi_riga(&amp;str) -&gt; Result&lt;Vendita, String&gt;</code>: una riga in una struct, o il motivo per cui non si può;</li><li>il <code>main</code> che conta, scarta e aggrega.</li></ul></div></div>`,
intro: "Prendi un file di vendite con righe incomplete e valori sbagliati, trasforma ogni riga in una struct, decidi cosa fare dei dati mancanti e calcola un riepilogo per regione: quello che faresti con pandas, scritto in Rust con la sola libreria standard.",
steps: [
{
title: "Righe e campi",
theory: `<p>In Python useresti <code>csv.reader</code> o <code>pandas.read_csv</code>. Qui fai tutto a mano per vedere cosa succede davvero: un CSV è testo, <code>lines()</code> lo divide in righe e <code>split(',')</code> divide ogni riga nei suoi campi.</p>
<p>Attenzione: <code>split(',')</code> basta per questi dati, scritti apposta, ma non è un lettore CSV completo. Un CSV vero può avere campi tra virgolette che contengono virgole o a capo, come <code>"Rossi, Mario"</code>: per quelli si usa il crate <code>csv</code>, che vedrai alla fine del progetto.</p>
<p>Il Playground non può leggere file, quindi i dati sono nella costante <code>DATI</code>. In un programma vero scriveresti <code>let dati = std::fs::read_to_string("vendite.csv")?;</code> e il resto resterebbe uguale.</p>
<p><code>lines()</code> restituisce un iteratore: la prima chiamata a <code>next()</code> consuma l'intestazione, quindi un <code>for</code> sullo stesso iteratore parte dalla seconda riga.</p>`,
task: `Conta le righe di dati e segnala quelle che non hanno tanti campi quante sono le colonne, con il loro numero di riga nel file (l'intestazione è la riga 1).`,
starter: CSV_DATI + R`

fn main() {
    let mut righe = DATI.lines();
    let intestazione: Vec<&str> = righe.next().unwrap().split(',').collect();
    println!("Colonne: {}", intestazione.join(" | "));

    let mut n = 0;
    // TODO: per ogni riga rimasta
    //   - dividila con split(',') e raccogli i campi in un Vec<&str>
    //   - aumenta n di 1
    //   - se i campi non sono quanti le colonne, stampa
    //     "Riga {numero}: {campi} campi invece di {colonne}"
    //     (la prima riga di dati è la riga 2 del file)

    println!("Righe di dati: {}", n);
}`,
solution: CSV_DATI + R`

fn main() {
    let mut righe = DATI.lines();
    let intestazione: Vec<&str> = righe.next().unwrap().split(',').collect();
    println!("Colonne: {}", intestazione.join(" | "));

    let mut n = 0;
    for riga in righe {
        let campi: Vec<&str> = riga.split(',').collect();
        n += 1;
        if campi.len() != intestazione.len() {
            println!("Riga {}: {} campi invece di {}", n + 1, campi.len(), intestazione.len());
        }
    }

    println!("Righe di dati: {}", n);
}`,
checks: [
 [/split\s*\(\s*','\s*\)[\s\S]*split\s*\(\s*','\s*\)/, "Divide anche le righe di dati con split(',')", "Dentro il ciclo: let campi: Vec<&str> = riga.split(',').collect();"],
],
hints: [
 "Dopo next(), l'iteratore righe parte dalla seconda riga: for riga in righe { … }.",
 "let campi: Vec<&str> = riga.split(',').collect(); poi confronta campi.len() con intestazione.len().",
 "La prima riga di dati è la riga 2 del file: se incrementi n prima di stampare, il numero di riga è n + 1.",
],
},
{
title: "Una struct per ogni riga",
theory: `<p>Con pandas un valore mancante diventa <code>NaN</code> e un numero scritto male fa fallire tutta la lettura, oppure diventa una stringa senza che te ne accorga. In Rust lo dici nei tipi: <code>Option&lt;u32&gt;</code> per un campo che può mancare, <code>Result</code> per una riga che può essere sbagliata.</p>
<p><code>parse()</code> restituisce un <code>Result</code> con un errore generico. <code>map_err</code> lo sostituisce con un messaggio tuo, e <code>?</code> lo restituisce subito al chiamante. I prezzi diventano centesimi interi, come nel progetto dello scontrino: la funzione <code>centesimi</code> è già pronta.</p>`,
task: `Scrivi <code>leggi_riga</code>: deve restituire una <code>Vendita</code> oppure un errore che spiega cosa non va. Togli gli spazi intorno ai campi; una quantità vuota diventa <code>None</code>, una quantità non numerica è un errore che cita il valore sbagliato.`,
starter: CSV_TIPI + R`

fn leggi_riga(riga: &str) -> Result<Vendita, String> {
    // TODO:
    // 1. dividi la riga con split(',') e togli gli spazi con trim()
    // 2. se i campi non sono 5, restituisci un Err
    // 3. quantità: campo vuoto -> None, altrimenti parse() (errore se non è un numero)
    // 4. prezzo: usa centesimi(...)?
    todo!()
}`,
solution: CSV_TIPI + "\n\n" + CSV_LEGGI,
checks: [],
hints: [
 "let campi: Vec<&str> = riga.split(',').map(|c| c.trim()).collect(); e se campi.len() != 5 restituisci Err(format!(…)).",
 "Per la quantità: if campi[3].is_empty() { None } else { Some(campi[3].parse().map_err(|_| format!(\"quantità non valida: {}\", campi[3]))?) }.",
 "Alla fine costruisci Ok(Vendita { regione: campi[1].to_string(), prodotto: campi[2].to_string(), quantita, centesimi: centesimi(campi[4])? }).",
],
tests: R`#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn riga_completa() {
        let attesa = Vendita {
            regione: "Nord".to_string(),
            prodotto: "caffè".to_string(),
            quantita: Some(12),
            centesimi: 350,
        };
        assert_eq!(leggi_riga("2026-01-03,Nord,caffè,12,3.50"), Ok(attesa));
    }

    #[test]
    fn quantita_vuota_diventa_none() {
        assert_eq!(leggi_riga("2026-01-04,Centro,caffè,,3.50").map(|v| v.quantita), Ok(None));
    }

    #[test]
    fn spazi_intorno_ai_campi() {
        let v = leggi_riga("2026-01-04, Nord , biscotti , 5 , 4.20").map(|v| (v.regione, v.quantita));
        assert_eq!(v, Ok(("Nord".to_string(), Some(5))));
    }

    #[test]
    fn campo_mancante_da_errore() {
        assert!(leggi_riga("2026-01-05,Centro,tè,3").is_err());
    }

    #[test]
    fn quantita_non_numerica_da_errore() {
        let e = leggi_riga("2026-01-06,Sud,biscotti,dieci,4.20").unwrap_err();
        assert!(e.contains("dieci"), "il messaggio dovrebbe citare il valore sbagliato, invece è: {e}");
    }

    #[test]
    fn prezzo_non_valido_da_errore() {
        assert!(leggi_riga("2026-01-06,Sud,tè,2,gratis").is_err());
    }
}`,
},
{
title: "Righe scartate e valori mancanti",
theory: `<p>Ora decidi cosa fare dei dati sporchi. Le righe sbagliate si scartano ma si segnalano, con il numero di riga: <code>enumerate()</code> numera le righe da 0, <code>skip(1)</code> salta l'intestazione e il <code>match</code> su <code>leggi_riga</code> separa i due casi.</p>
<p>Le quantità mancanti restano nei dati, ma non puoi sommarle per sbaglio: per il compilatore un <code>Option&lt;u32&gt;</code> non è un numero. <code>filter_map(|v| v.quantita)</code> tiene solo i valori presenti, come <code>dropna()</code> su una colonna, ma qui la scelta è scritta nel codice.</p>`,
task: `Scrivi <code>main</code>: stampa una riga per ogni riga scartata, poi quante righe sono valide e quante scartate, quante non hanno la quantità e quanti caffè sono stati venduti in tutto.`,
starter: CSV_DATI + "\n\n" + CSV_TIPI + "\n\n" + CSV_LEGGI + R`

fn main() {
    let mut valide: Vec<Vendita> = Vec::new();
    let mut scartate = 0;
    // TODO: scorri DATI.lines().enumerate().skip(1) e chiama leggi_riga su ogni riga:
    //   Ok(v)  -> aggiungi v a valide
    //   Err(e) -> aumenta scartate e stampa "Riga {numero} scartata: {e}"

    // TODO: conta le vendite senza quantità e somma le quantità dei caffè
    let senza_quantita = 0;
    let caffe = 0;

    println!("Righe valide: {}, scartate: {}", valide.len(), scartate);
    println!("Senza quantità: {}", senza_quantita);
    println!("Caffè venduti: {}", caffe);
}`,
solution: CSV_DATI + "\n\n" + CSV_TIPI + "\n\n" + CSV_LEGGI + "\n\n" + CSV_MAIN3,
checks: [
 [/match\s+leggi_riga|if\s+let\s+(Ok|Err)\s*\([^)]*\)\s*=\s*leggi_riga/, "Distingue righe valide e sbagliate", "match leggi_riga(riga) { Ok(v) => …, Err(e) => … }"],
],
hints: [
 "for (i, riga) in DATI.lines().enumerate().skip(1) { … }: i parte da 0, quindi il numero di riga nel file è i + 1.",
 "match leggi_riga(riga) { Ok(v) => valide.push(v), Err(e) => { scartate += 1; println!(…); } }",
 "valide.iter().filter(|v| v.quantita.is_none()).count() e, per i caffè, .filter(|v| v.prodotto == \"caffè\").filter_map(|v| v.quantita).sum::<u32>().",
],
},
{
title: "Aggregazioni per regione",
theory: `<p>Il <code>df.groupby("regione").agg(...)</code> di pandas, in Rust, è una mappa: per ogni regione accumuli pezzi e incasso. <code>BTreeMap</code> tiene le chiavi in ordine alfabetico, così la tabella esce sempre uguale; <code>entry(chiave).or_insert(valore)</code> restituisce un riferimento mutabile alla voce, creandola se non c'era.</p>
<p>L'incasso di una vendita è quantità per prezzo unitario. Fai i conti in <code>u64</code>, con le conversioni <code>as u64</code>, e passa agli euro solo per stampare. Le vendite senza quantità non entrano nel conto: <code>if let Some(q) = v.quantita</code>.</p>
<p>Nella formattazione, <code>{:&lt;8}</code> allinea a sinistra in 8 caratteri e <code>{:&gt;12}</code> a destra in 12.</p>`,
task: `Riempi la mappa <code>per_regione</code> con pezzi venduti e incasso in centesimi, poi stampa la tabella e il totale.`,
starter: CSV_DATI + "\n\n" + CSV_TIPI + "\n\n" + CSV_LEGGI + R`

use std::collections::BTreeMap;

fn euro(c: u64) -> String {
    format!("{},{:02} €", c / 100, c % 100)
}

fn main() {
    let valide: Vec<Vendita> = DATI.lines().skip(1).filter_map(|r| leggi_riga(r).ok()).collect();

    // regione -> (pezzi, incasso in centesimi)
    let mut per_regione: BTreeMap<String, (u32, u64)> = BTreeMap::new();
    // TODO: per ogni vendita con quantità, aggiorna la voce della sua regione
    //       con entry(...).or_insert((0, 0))

    println!("{:<8}{:>6}{:>12}", "Regione", "Pezzi", "Incasso");
    let mut totale: u64 = 0;
    // TODO: stampa una riga per regione e accumula il totale

    println!("{:<8}{:>6}{:>12}", "Totale", "", euro(totale));
}`,
solution: CSV_DATI + "\n\n" + CSV_TIPI + "\n\n" + CSV_LEGGI + R`

use std::collections::BTreeMap;

fn euro(c: u64) -> String {
    format!("{},{:02} €", c / 100, c % 100)
}

fn main() {
    let valide: Vec<Vendita> = DATI.lines().skip(1).filter_map(|r| leggi_riga(r).ok()).collect();

    // regione -> (pezzi, incasso in centesimi)
    let mut per_regione: BTreeMap<String, (u32, u64)> = BTreeMap::new();
    for v in &valide {
        if let Some(q) = v.quantita {
            let voce = per_regione.entry(v.regione.clone()).or_insert((0, 0));
            voce.0 += q;
            voce.1 += q as u64 * v.centesimi as u64;
        }
    }

    println!("{:<8}{:>6}{:>12}", "Regione", "Pezzi", "Incasso");
    let mut totale: u64 = 0;
    for (regione, (pezzi, incasso)) in &per_regione {
        println!("{:<8}{:>6}{:>12}", regione, pezzi, euro(*incasso));
        totale += incasso;
    }

    println!("{:<8}{:>6}{:>12}", "Totale", "", euro(totale));
}`,
checks: [
 [/\.entry\s*\(/, "Usa entry per aggiornare la mappa", "let voce = per_regione.entry(v.regione.clone()).or_insert((0, 0));"],
],
hints: [
 "for v in &valide { if let Some(q) = v.quantita { … } }",
 "let voce = per_regione.entry(v.regione.clone()).or_insert((0, 0)); poi voce.0 += q; voce.1 += q as u64 * v.centesimi as u64;",
 "for (regione, (pezzi, incasso)) in &per_regione { println!(\"{:<8}{:>6}{:>12}\", regione, pezzi, euro(*incasso)); totale += incasso; }",
],
example: R`// In un progetto vero, con Cargo:
//   cargo new vendite && cd vendite
//   cargo add csv serde --features serde/derive
// Il crate csv gestisce virgolette, separatori dentro i campi e intestazioni,
// e serde converte ogni riga direttamente nella struct.
use serde::Deserialize;

#[derive(Deserialize)]
struct Vendita {
    regione: String,
    prodotto: String,
    quantita: Option<u32>,
    prezzo: String,
}

fn main() -> Result<(), Box<dyn std::error::Error>> {
    let mut lettore = csv::Reader::from_path("vendite.csv")?;
    for riga in lettore.deserialize() {
        let v: Vendita = riga?;
        println!("{} {} {:?}", v.regione, v.prodotto, v.quantita);
    }
    Ok(())
}`,
exampleTitle: "In un progetto vero",
},
],
},
{
id: "json", title: "Lettore JSON", short: "Un parser ricorsivo e dati con tipi espliciti",
uses: "enum, match, ricorsione, Result, Vec<char>, Display",
overview: `<div class="ovg"><div><h4>Obiettivo</h4><p>Leggere un testo JSON in un valore Rust, e poi convertirlo in una struct con tipi precisi e messaggi d'errore chiari.</p>
<h4>Cosa supporta, e cosa no</h4><p>Un sottoinsieme di JSON, scelto per restare breve:</p><ul><li><code>null</code>, <code>true</code>, <code>false</code>;</li><li>numeri semplici, come <code>-12</code> o <code>3.5</code> (niente esponenti come <code>1e3</code>, e qualche forma che il JSON vero rifiuta, come <code>01</code>, viene accettata);</li><li>stringhe senza sequenze di escape come <code>\\"</code> o <code>\\n</code>;</li><li>array e oggetti, anche annidati.</li></ul><p>Per JSON vero si usa il crate <code>serde_json</code>, che vedrai alla fine.</p></div>
<div><h4>Il flusso</h4><ol class="flow"><li><b>testo</b> → <code>Parser</code>: i caratteri in un <code>Vec&lt;char&gt;</code> e una posizione</li><li><code>valore()</code> guarda il primo carattere e sceglie: <code>n</code> → null, cifra → numero, <code>"</code> → stringa, <code>[</code> → array, <code>{</code> → oggetto</li><li>il risultato è un <code>Json</code>, l'enum del passo 1</li><li><code>Json</code> → struct <code>Utente</code>, con un errore per ogni campo mancante o del tipo sbagliato (passo 4)</li></ol>
<h4>La ricorsione, su <code>[1, [2]]</code></h4><ol class="flow"><li><code>valore()</code> vede <code>[</code> e chiama <code>array()</code></li><li><code>array()</code> chiama <code>valore()</code>: legge <code>1</code>, poi trova una virgola</li><li><code>array()</code> chiama di nuovo <code>valore()</code>, che vede <code>[</code> e chiama un <em>secondo</em> <code>array()</code></li><li>il secondo <code>array()</code> legge <code>2</code>, trova <code>]</code> e restituisce <code>Arr([Num(2)])</code></li><li>il primo <code>array()</code> lo aggiunge, trova <code>]</code> e restituisce <code>Arr([Num(1), Arr([Num(2)])])</code></li></ol>
<h4>Le funzioni che scriverai</h4><ul><li><code>a_testo</code> (passo 1), <code>numero</code> e <code>valore</code> (passo 2), <code>array</code> (passo 3), la conversione in <code>Utente</code> (passo 4).</li></ul></div></div>`,
intro: "Scrivi da zero un lettore di JSON: un enum per rappresentare qualsiasi valore, un parser ricorsivo che trasforma il testo in quell'enum, poi la conversione verso una struct con tipi precisi e messaggi d'errore chiari. È una versione semplificata di quello che json.loads fa per te in Python, e che serde fa in Rust: legge un sottoinsieme di JSON, dichiarato passo per passo.",
steps: [
{
title: "Un enum per ogni valore",
theory: `<p>In Python <code>json.loads</code> restituisce dizionari, liste, stringhe, numeri, <code>True</code> o <code>None</code>, mescolati. In Rust un valore che può essere «una cosa tra queste» è un <code>enum</code>: ogni variante porta i suoi dati, e <code>Arr</code> e <code>Obj</code> contengono altri <code>Json</code>, cioè l'enum è <strong>ricorsivo</strong>. Funziona perché <code>Vec</code> tiene gli elementi nell'heap.</p>
<p>Per riscrivere un valore come testo serve una funzione ricorsiva: per un array la chiami su ogni elemento e unisci i pezzi con <code>join</code>. Nelle stringhe di formato le graffe si raddoppiano: <code>format!("{{{}}}", x)</code> stampa <code>{</code>, il valore di <code>x</code> e <code>}</code>.</p>`,
task: `Completa <code>a_testo</code> per stringhe, array e oggetti. Le stringhe vanno tra virgolette, gli elementi separati da <code>", "</code>, e le coppie di un oggetto scritte come <code>"chiave": valore</code>.`,
starter: JSON_ENUM + R`

impl Json {
    fn a_testo(&self) -> String {
        match self {
            Json::Null => "null".to_string(),
            Json::Bool(b) => b.to_string(),
            Json::Num(n) => n.to_string(),
            // TODO: la stringa tra virgolette: format!("\"{s}\"")
            Json::Str(s) => String::new(),
            // TODO: a_testo su ogni elemento, uniti con ", " e racchiusi tra [ ]
            Json::Arr(v) => String::new(),
            // TODO: ogni coppia come "chiave": valore, unite con ", " e racchiuse tra { }
            Json::Obj(campi) => String::new(),
        }
    }
}

fn main() {
    let utente = Json::Obj(vec![
        ("nome".to_string(), Json::Str("Ada".to_string())),
        ("eta".to_string(), Json::Num(36.0)),
        ("linguaggi".to_string(), Json::Arr(vec![Json::Str("Rust".to_string()), Json::Str("Python".to_string())])),
        ("attiva".to_string(), Json::Bool(true)),
        ("capo".to_string(), Json::Null),
    ]);
    println!("{}", utente.a_testo());
    println!("{}", Json::Arr(vec![]).a_testo());
}`,
solution: JSON_ENUM + R`

impl Json {
    fn a_testo(&self) -> String {
        match self {
            Json::Null => "null".to_string(),
            Json::Bool(b) => b.to_string(),
            Json::Num(n) => n.to_string(),
            Json::Str(s) => format!("\"{s}\""),
            Json::Arr(v) => {
                let parti: Vec<String> = v.iter().map(|x| x.a_testo()).collect();
                format!("[{}]", parti.join(", "))
            }
            Json::Obj(campi) => {
                let parti: Vec<String> = campi.iter().map(|(k, x)| format!("\"{k}\": {}", x.a_testo())).collect();
                format!("{{{}}}", parti.join(", "))
            }
        }
    }
}

fn main() {
    let utente = Json::Obj(vec![
        ("nome".to_string(), Json::Str("Ada".to_string())),
        ("eta".to_string(), Json::Num(36.0)),
        ("linguaggi".to_string(), Json::Arr(vec![Json::Str("Rust".to_string()), Json::Str("Python".to_string())])),
        ("attiva".to_string(), Json::Bool(true)),
        ("capo".to_string(), Json::Null),
    ]);
    println!("{}", utente.a_testo());
    println!("{}", Json::Arr(vec![]).a_testo());
}`,
checks: [],
hints: [
 "Per Str: format!(\"\\\"{s}\\\"\"), cioè virgolette escapate prima e dopo.",
 "Per Arr: let parti: Vec<String> = v.iter().map(|x| x.a_testo()).collect(); format!(\"[{}]\", parti.join(\", \"))",
 "Per Obj: campi.iter().map(|(k, x)| format!(\"\\\"{k}\\\": {}\", x.a_testo())), poi format!(\"{{{}}}\", parti.join(\", \")).",
],
},
{
title: "Leggere i valori semplici",
theory: `<p>Un parser legge il testo un carattere alla volta. Qui i caratteri stanno in un <code>Vec&lt;char&gt;</code> e <code>pos</code> dice dove sei arrivato: <code>guarda()</code> restituisce il carattere corrente senza consumarlo, <code>parola</code> consuma una parola fissa come <code>null</code>.</p>
<p>Il cuore è <code>valore()</code>: guarda il primo carattere e decide cosa sta per arrivare. Una <code>n</code> annuncia <code>null</code>, una cifra o un <code>-</code> annunciano un numero. Se il carattere non va bene, o il testo è finito, non c'è panic: restituisci un <code>Err</code> con la posizione, così chi usa il parser sa dove guardare.</p>
<p>La guardia <code>Some(c) if c == '-' || c.is_ascii_digit() =&gt;</code> fa scattare un ramo del <code>match</code> solo se la condizione è vera.</p>
<p>Il nostro <code>numero</code> è volutamente semplice: raccoglie cifre, <code>-</code> e <code>.</code> e lascia decidere a <code>parse::&lt;f64&gt;()</code>. Così rifiuta <code>1.2.3</code> ma accetta <code>01</code> e <code>1.</code>, che il JSON vero non ammette, e non legge gli esponenti come <code>1e3</code>. Un lettore completo seguirebbe la grammatica dello standard (RFC 8259).</p>`,
task: `Scrivi <code>numero</code> e completa <code>valore</code>: un numero comincia con <code>-</code> o con una cifra, qualsiasi altro carattere è un errore, e lo è anche un testo che finisce prima del valore.`,
starter: JSON_ENUM + "\n\n" + JSON_BASE + R`

    fn numero(&mut self) -> Result<Json, String> {
        // TODO: ricorda dove comincia il numero, avanza finché trovi cifre, '-' o '.',
        //       poi raccogli i caratteri in una String e convertila con parse::<f64>()
        todo!()
    }

    fn valore(&mut self) -> Result<Json, String> {
        self.spazi();
        match self.guarda() {
            Some('n') => self.parola("null", Json::Null),
            Some('t') => self.parola("true", Json::Bool(true)),
            Some('f') => self.parola("false", Json::Bool(false)),
            // TODO: '-' o una cifra -> self.numero()
            // TODO: un altro carattere -> Err con il carattere e la posizione
            // TODO: None -> Err, il testo è finito troppo presto
            _ => todo!(),
        }
    }
}

` + JSON_LEGGI,
solution: JSON_ENUM + "\n\n" + JSON_BASE + JSON_NUMERO + "\n" + JSON_VALORE2 + "\n}\n\n" + JSON_LEGGI,
checks: [],
hints: [
 "In numero: let inizio = self.pos; while self.guarda().is_some_and(|c| c.is_ascii_digit() || c == '-' || c == '.') { self.pos += 1; }",
 "Poi: let testo: String = self.car[inizio..self.pos].iter().collect(); e testo.parse::<f64>().map(Json::Num).map_err(|_| format!(…)).",
 "In valore aggiungi tre rami: Some(c) if c == '-' || c.is_ascii_digit() => self.numero(), Some(c) => Err(…), None => Err(…).",
],
tests: R`#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn null_true_false() {
        assert_eq!(leggi("null"), Ok(Json::Null));
        assert_eq!(leggi("true"), Ok(Json::Bool(true)));
        assert_eq!(leggi("false"), Ok(Json::Bool(false)));
    }

    #[test]
    fn numeri_interi_e_decimali() {
        assert_eq!(leggi("42"), Ok(Json::Num(42.0)));
        assert_eq!(leggi("-3.5"), Ok(Json::Num(-3.5)));
    }

    #[test]
    fn spazi_prima_e_dopo() {
        assert_eq!(leggi("  7 "), Ok(Json::Num(7.0)));
    }

    #[test]
    fn numero_malformato_da_errore() {
        assert!(leggi("1.2.3").is_err());
        assert!(leggi("-").is_err());
    }

    #[test]
    fn carattere_inatteso_da_errore() {
        assert!(leggi("@").is_err());
    }

    #[test]
    fn testo_vuoto_da_errore() {
        assert!(leggi("   ").is_err());
    }

    #[test]
    fn esponenti_non_supportati() {
        // Sottoinsieme dichiarato: 1e3 è JSON valido, ma questo lettore non lo legge.
        assert!(leggi("1e3").is_err());
    }

    #[test]
    fn parola_sbagliata_da_errore() {
        assert!(leggi("tru").is_err());
        assert!(leggi("nulla").is_err());
    }
}`,
},
{
title: "Stringhe, array e oggetti",
theory: `<p>Qui il parser diventa <strong>ricorsivo</strong>: un array contiene valori, e per leggere ogni valore <code>array</code> chiama <code>valore</code>, che a sua volta può chiamare <code>array</code> se trova un altro <code>[</code>. Così <code>[[1], [true]]</code> si legge senza scrivere niente di speciale.</p>
<p><code>oggetto</code> è già scritto e ti fa da modello: salta la parentesi, gestisce il caso vuoto, poi in un <code>loop</code> legge un elemento e guarda cosa viene dopo. Una virgola vuol dire «continua», la parentesi di chiusura vuol dire «fine», qualsiasi altra cosa è un errore. Con <code>?</code> un errore in un valore annidato risale fino a <code>leggi</code>.</p>
<p>Semplificazioni: le stringhe non rifiutano i caratteri di controllo, come un a capo scritto direttamente, e non gestiscono le sequenze come <code>\\"</code> o <code>\\n</code>, che un parser completo dovrebbe trasformare.</p>`,
task: `Scrivi <code>array</code>, sul modello di <code>oggetto</code>. Deve accettare array vuoti e annidati, e rifiutare una virgola mancante, una virgola finale e un array non chiuso.`,
starter: JSON_ENUM + "\n\n" + JSON_BASE + JSON_NUMERO + JSON_STRINGA + R`

    fn array(&mut self) -> Result<Json, String> {
        // TODO: salta '[', gestisci l'array vuoto, poi in un loop:
        //   leggi un valore con self.valore()? e aggiungilo agli elementi
        //   dopo il valore: ',' -> continua, ']' -> fine, altro -> Err
        todo!()
    }
` + JSON_VALORE3 + "\n}\n\n" + JSON_LEGGI,
solution: JSON_PARSER,
checks: [],
hints: [
 "Copia la struttura di oggetto: self.pos += 1; let mut elementi = Vec::new(); self.spazi(); e se guarda() è Some(']') restituisci subito Ok(Json::Arr(elementi)).",
 "Nel loop: elementi.push(self.valore()?); self.spazi(); poi match self.guarda() { … }.",
 "I tre rami: Some(',') => self.pos += 1, Some(']') => { self.pos += 1; return Ok(Json::Arr(elementi)); }, _ => return Err(…).",
],
tests: R`#[cfg(test)]
mod tests {
    use super::*;

    fn s(t: &str) -> Json {
        Json::Str(t.to_string())
    }

    #[test]
    fn una_stringa() {
        assert_eq!(leggi(r#""ciao""#), Ok(s("ciao")));
    }

    #[test]
    fn array_di_numeri() {
        assert_eq!(leggi("[1, 2, 3]"), Ok(Json::Arr(vec![Json::Num(1.0), Json::Num(2.0), Json::Num(3.0)])));
    }

    #[test]
    fn array_vuoto() {
        assert_eq!(leggi("[ ]"), Ok(Json::Arr(vec![])));
    }

    #[test]
    fn array_annidati() {
        let atteso = Json::Arr(vec![
            Json::Arr(vec![Json::Num(1.0)]),
            Json::Arr(vec![]),
            Json::Arr(vec![Json::Bool(true), Json::Null]),
        ]);
        assert_eq!(leggi("[[1], [], [true, null]]"), Ok(atteso));
    }

    #[test]
    fn oggetto_con_un_array() {
        let atteso = Json::Obj(vec![("nomi".to_string(), Json::Arr(vec![s("Ada"), s("Bob")]))]);
        assert_eq!(leggi(r#"{"nomi": ["Ada", "Bob"]}"#), Ok(atteso));
    }

    #[test]
    fn virgola_mancante_da_errore() {
        assert!(leggi("[1 2]").is_err());
    }

    #[test]
    fn virgola_finale_da_errore() {
        assert!(leggi("[1, 2,]").is_err());
    }

    #[test]
    fn array_non_chiuso_da_errore() {
        assert!(leggi("[1, 2").is_err());
    }
}`,
},
{
title: "Dai dati generici ai tipi",
theory: `<p>Un <code>Json</code> può essere qualsiasi cosa. Il resto del programma vuole invece una <code>Utente</code> con un nome <code>String</code> e un'età <code>u32</code>: convertire significa controllare <strong>una volta sola, all'ingresso</strong>, che i dati abbiano la forma giusta. In Python l'errore arriverebbe dopo, come <code>KeyError</code> o <code>TypeError</code>, nel punto in cui usi il campo.</p>
<p>Gli errori sono un enum, <code>ErroreUtente</code>, che distingue JSON illeggibile, campo mancante e tipo sbagliato; implementando <code>Display</code> ogni variante ha il suo messaggio. <code>let Json::Obj(campi) = json else { … }</code> estrae i campi oppure esce subito.</p>
<p>Il match su <code>campo(&amp;campi, "nome")</code> ha tre casi: c'è e ha il tipo giusto, c'è ma è di un altro tipo, non c'è. Un campo facoltativo usa un valore predefinito al posto dell'errore.</p>`,
task: `Completa <code>utente</code> per <code>eta</code> (un numero intero non negativo, convertito in <code>u32</code>) e <code>linguaggi</code> (facoltativo: se manca è un <code>Vec</code> vuoto, altrimenti deve essere un array di sole stringhe).`,
starter: JSON_PARSER + "\n\n" + JSON_UTENTE_TIPI + "\n\n" + JSON_UTENTE_INIZIO + R`
    // TODO: "eta" deve essere un Json::Num intero e non negativo (n.fract() == 0.0):
    //       convertilo con n as u32. Se manca -> Manca("eta"), altro tipo -> TipoSbagliato("eta")
    let eta = 0;
    // TODO: "linguaggi" è facoltativo: se manca vale Vec::new(); se c'è deve essere
    //       un Json::Arr di sole Json::Str, altrimenti TipoSbagliato("linguaggi")
    let linguaggi = Vec::new();
    Ok(Utente { nome, eta, linguaggi })
}

` + JSON_MAIN4,
solution: JSON_PARSER + "\n\n" + JSON_UTENTE_TIPI + "\n\n" + JSON_UTENTE_INIZIO + R`
    let eta = match campo(&campi, "eta") {
        Some(Json::Num(n)) if *n >= 0.0 && n.fract() == 0.0 => *n as u32,
        Some(_) => return Err(ErroreUtente::TipoSbagliato("eta")),
        None => return Err(ErroreUtente::Manca("eta")),
    };
    let linguaggi = match campo(&campi, "linguaggi") {
        None => Vec::new(),
        Some(Json::Arr(valori)) => {
            let mut nomi = Vec::new();
            for v in valori {
                match v {
                    Json::Str(s) => nomi.push(s.clone()),
                    _ => return Err(ErroreUtente::TipoSbagliato("linguaggi")),
                }
            }
            nomi
        }
        Some(_) => return Err(ErroreUtente::TipoSbagliato("linguaggi")),
    };
    Ok(Utente { nome, eta, linguaggi })
}

` + JSON_MAIN4,
checks: [
 [/TipoSbagliato\s*\(\s*"eta"\s*\)/, "Segnala un'età del tipo sbagliato", "Some(_) => return Err(ErroreUtente::TipoSbagliato(\"eta\"))"],
],
hints: [
 "Copia il match di nome: Some(Json::Num(n)) if *n >= 0.0 && n.fract() == 0.0 => *n as u32, poi i rami Some(_) e None.",
 "Per linguaggi il ramo None non è un errore: None => Vec::new().",
 "Some(Json::Arr(valori)) => { let mut nomi = Vec::new(); for v in valori { match v { Json::Str(s) => nomi.push(s.clone()), _ => return Err(…) } } nomi }",
],
example: R`// In un progetto vero: cargo add serde --features derive && cargo add serde_json
// serde genera il parser e la conversione a partire dalla struct.
use serde::Deserialize;

#[derive(Deserialize, Debug)]
struct Utente {
    nome: String,
    eta: u32,
    #[serde(default)] // campo facoltativo: se manca, Vec vuoto
    linguaggi: Vec<String>,
}

fn main() {
    let testo = r#"{"nome": "Ada", "eta": 36, "linguaggi": ["Rust", "Python"]}"#;
    match serde_json::from_str::<Utente>(testo) {
        Ok(u) => println!("{u:?}"),
        Err(e) => println!("errore: {e}"), // dice anche riga e colonna
    }
}`,
exampleTitle: "In un progetto vero",
},
],
},
{
id: "log", title: "Riga di comando per i log", short: "Argomenti, comandi e test di un piccolo programma",
uses: "splitn, Option e ?, enum, slice pattern, closure, test",
overview: `<div class="ovg"><div><h4>Obiettivo</h4><p>Un programma da terminale che legge un file di log e risponde a tre comandi: <code>conta</code>, <code>filtra LIVELLO</code>, <code>cerca PAROLA</code>.</p>
<h4>In ingresso</h4><p>Gli argomenti del programma e il testo del log: righe come <code>2026-03-01 08:01:10 ERROR connessione fallita</code>, più qualche riga rotta da ignorare.</p>
<h4>Quattro parti separate</h4><ul><li><b>lettura</b>: dal testo ai dati, <code>leggi_voce</code> e <code>leggi_argomenti</code>;</li><li><b>comandi</b>: un enum <code>Comando</code>, una variante per comando;</li><li><b>logica</b>: <code>esegui</code> e <code>principale</code> ricevono dati e restituiscono testo, senza leggere file né stampare: sono <em>funzioni pure</em>, e per questo si provano con i test;</li><li><b>ingresso e uscita</b>: solo nel <code>main</code> del programma vero, che legge argomenti e file e stampa il risultato (lo vedi alla fine, nel riquadro «In un progetto vero»).</li></ul></div>
<div><h4>Il flusso</h4><ol class="flow"><li><b>argomenti</b> → <code>leggi_argomenti</code> → <code>Result&lt;Comando, String&gt;</code> (passo 2)</li><li><b>testo</b> → <code>lines()</code> → <code>leggi_voce</code> → <code>Option&lt;Voce&gt;</code>: le righe rotte diventano <code>None</code> e si scartano (passo 1)</li><li><code>esegui(&amp;Comando, &amp;[Voce])</code> → il testo da stampare (passo 3)</li><li><code>principale</code> mette insieme tutto e restituisce <code>Result&lt;String, String&gt;</code>; i test lo provano (passo 4)</li></ol>
<h4>Prima di cominciare</h4><p>Nell'ultimo passo scriverai un test tuo: se non l'hai ancora fatto, guarda la sezione sui test di <a href="#lezione-cargo">Cargo, moduli e test</a>.</p></div></div>`,
intro: "Costruisci un programma da terminale che legge un file di log e risponde a tre comandi: conta le voci per livello, filtra per livello, cerca una parola. Lo dividi in funzioni che non toccano terminale e file, così puoi provarlo con i test, come faresti con pytest.",
steps: [
{
title: "Leggere una voce di log",
theory: `<p>Ogni riga del log ha quattro parti separate da spazi: data, ora, livello e messaggio. Il messaggio però contiene altri spazi: <code>splitn(4, ' ')</code> divide al massimo in quattro pezzi, e l'ultimo si tiene tutto il resto.</p>
<p>Una riga può essere malformata. Invece di riempire il codice di <code>if</code>, la funzione restituisce <code>Option&lt;Voce&gt;</code> e usa <code>?</code>: su un <code>Option</code>, <code>?</code> restituisce subito <code>None</code> se il valore manca. <code>parti.next()?</code> vuol dire «il prossimo pezzo, oppure lascia perdere questa riga».</p>
<p>Con <code>filter_map(leggi_voce)</code> passi la funzione stessa all'iteratore: tiene le voci lette e scarta i <code>None</code>.</p>`,
task: `Scrivi <code>leggi_voce</code>: deve restituire <code>None</code> per le righe senza quattro parti e per i livelli sconosciuti.`,
starter: LOG_DATI + "\n\n" + LOG_TIPI + R`

fn leggi_voce(riga: &str) -> Option<Voce> {
    // TODO: dividi la riga con splitn(4, ' ') e prendi i pezzi con next()?
    //   data (non serve), ora, livello (con Livello::da_testo(...)?) e messaggio
    None
}

fn main() {
    let voci: Vec<Voce> = LOG.lines().filter_map(leggi_voce).collect();
    let ignorate = LOG.lines().count() - voci.len();
    println!("Voci lette: {}, righe ignorate: {}", voci.len(), ignorate);
    for v in &voci {
        if v.livello == Livello::Error {
            println!("{} {}", v.ora, v.messaggio);
        }
    }
}`,
solution: LOG_DATI + "\n\n" + LOG_TIPI + "\n\n" + LOG_LEGGI + R`

fn main() {
    let voci: Vec<Voce> = LOG.lines().filter_map(leggi_voce).collect();
    let ignorate = LOG.lines().count() - voci.len();
    println!("Voci lette: {}, righe ignorate: {}", voci.len(), ignorate);
    for v in &voci {
        if v.livello == Livello::Error {
            println!("{} {}", v.ora, v.messaggio);
        }
    }
}`,
checks: [],
hints: [
 "let mut parti = riga.splitn(4, ' ');",
 "let _data = parti.next()?; let ora = parti.next()?; e così via: ogni ? esce con None se il pezzo manca.",
 "Il livello: let livello = Livello::da_testo(parti.next()?)?; poi Some(Voce { ora: ora.to_string(), livello, messaggio: messaggio.to_string() }).",
],
},
{
title: "Gli argomenti del programma",
theory: `<p>In un programma vero gli argomenti arrivano da <code>std::env::args()</code>, come <code>sys.argv</code> in Python. Qui li riceve una funzione come slice di <code>&amp;str</code>, così puoi provarla senza un terminale.</p>
<p>Il <code>match</code> funziona anche sulle slice: <code>["conta"]</code> corrisponde a un solo argomento uguale a «conta», <code>["filtra", livello]</code> a due argomenti di cui il secondo finisce nella variabile <code>livello</code>. <code>_</code> raccoglie tutto il resto: nessun argomento, argomenti in più, comandi sconosciuti.</p>
<p><code>Option::ok_or(errore)</code> trasforma un <code>Option</code> in un <code>Result</code>: <code>Some(x)</code> diventa <code>Ok(x)</code>, <code>None</code> diventa <code>Err(errore)</code>.</p>`,
task: `Scrivi <code>leggi_argomenti</code>. Il livello si riconosce senza badare a maiuscole e minuscole; un livello sconosciuto dà un errore che lo cita; la parola da cercare va salvata in minuscolo; in tutti gli altri casi l'errore è il messaggio <code>USO</code>.`,
starter: LOG_TIPI + "\n\n" + LOG_CMD + R`

fn leggi_argomenti(args: &[&str]) -> Result<Comando, String> {
    // TODO: match args { ["conta"] => …, ["filtra", livello] => …, ["cerca", parola] => …, _ => … }
    todo!()
}`,
solution: LOG_TIPI + "\n\n" + LOG_CMD + "\n\n" + LOG_ARGS,
checks: [],
hints: [
 "match args { [\"conta\"] => Ok(Comando::Conta), … , _ => Err(USO.to_string()) }",
 "[\"filtra\", livello] => Livello::da_testo(livello).map(Comando::Filtra).ok_or(format!(\"livello sconosciuto: {livello}\"))",
 "[\"cerca\", parola] => Ok(Comando::Cerca(parola.to_lowercase()))",
],
tests: R`#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn conta() {
        assert_eq!(leggi_argomenti(&["conta"]), Ok(Comando::Conta));
    }

    #[test]
    fn filtra_senza_badare_alle_maiuscole() {
        assert_eq!(leggi_argomenti(&["filtra", "ERROR"]), Ok(Comando::Filtra(Livello::Error)));
        assert_eq!(leggi_argomenti(&["filtra", "warn"]), Ok(Comando::Filtra(Livello::Warn)));
    }

    #[test]
    fn cerca_salva_la_parola_in_minuscolo() {
        assert_eq!(leggi_argomenti(&["cerca", "Database"]), Ok(Comando::Cerca("database".to_string())));
    }

    #[test]
    fn nessun_argomento_mostra_l_uso() {
        assert_eq!(leggi_argomenti(&[]), Err(USO.to_string()));
    }

    #[test]
    fn filtra_senza_livello_mostra_l_uso() {
        assert_eq!(leggi_argomenti(&["filtra"]), Err(USO.to_string()));
    }

    #[test]
    fn argomenti_in_piu_mostrano_l_uso() {
        assert_eq!(leggi_argomenti(&["conta", "subito"]), Err(USO.to_string()));
    }

    #[test]
    fn comando_sconosciuto_mostra_l_uso() {
        assert_eq!(leggi_argomenti(&["vola"]), Err(USO.to_string()));
    }

    #[test]
    fn livello_sconosciuto_viene_citato() {
        let e = leggi_argomenti(&["filtra", "debug"]).unwrap_err();
        assert!(e.contains("debug"), "il messaggio dovrebbe citare il livello, invece è: {e}");
    }
}`,
},
{
title: "Eseguire i comandi",
theory: `<p>Ogni comando diventa un ramo di <code>match</code> che produce una <code>String</code>: la funzione non stampa niente, restituisce il risultato. È questo che la rende facile da provare.</p>
<p>Una closure può catturare variabili dall'ambiente: <code>let n = |l: Livello| voci.iter().filter(|v| v.livello == l).count();</code> conta le voci di un livello usando <code>voci</code> senza riceverla come parametro.</p>
<p>Nella ricerca confronta testi in minuscolo, con <code>to_lowercase()</code> e <code>contains</code>. Se non trovi niente, dillo con un messaggio: un output vuoto non si distingue da un errore.</p>`,
task: `Scrivi <code>esegui</code>. <code>conta</code> riporta quante voci ci sono per livello; <code>filtra</code> e <code>cerca</code> elencano le voci con la funzione <code>riga</code>, una per riga, oppure un messaggio se non ce n'è nessuna. Guarda l'output atteso per i testi esatti.`,
starter: LOG_DATI + "\n\n" + LOG_TUTTO.replace(LOG_ESEGUI, R`fn esegui(cmd: &Comando, voci: &[Voce]) -> String {
    // TODO: un ramo per Comando::Conta, Comando::Filtra(l) e Comando::Cerca(p)
    String::new()
}`) + "\n\n" + LOG_MAIN3,
solution: LOG_DATI + "\n\n" + LOG_TUTTO + "\n\n" + LOG_MAIN3,
checks: [],
hints: [
 "Conta: let n = |l: Livello| voci.iter().filter(|v| v.livello == l).count(); format!(\"info: {}, warn: {}, error: {}\", n(Livello::Info), …)",
 "Filtra: let righe: Vec<String> = voci.iter().filter(|v| v.livello == *l).map(riga).collect(); se è vuota, format!(\"nessuna voce di livello {}\", l.nome()), altrimenti righe.join(\"\\n\").",
 "Cerca: filtra con v.messaggio.to_lowercase().contains(p.as_str()); se non trovi niente, format!(\"nessuna voce contiene \\\"{p}\\\"\").",
],
},
{
title: "Un programma vero, con i test",
theory: `<p>Manca l'ultimo pezzo: <code>principale</code> mette insieme argomenti, lettura e comandi. Con <code>?</code> un errore negli argomenti esce subito, già pronto da mostrare. Un log senza nessuna voce valida è un errore, non un risultato vuoto.</p>
<p>Ora scrivi anche <strong>un test tuo</strong>. In Rust i test stanno accanto al codice, in un modulo marcato <code>#[cfg(test)]</code> che viene compilato solo con <code>cargo test</code>: ogni funzione <code>#[test]</code> è un test, e <code>assert_eq!(a, b)</code> lo fa fallire se i due valori sono diversi, come <code>assert a == b</code> in pytest. I test già pronti stanno nel modulo <code>tests</code>; il tuo modulo deve avere un altro nome, per esempio <code>miei_test</code>.</p>
<p>Sotto vedi il <code>main</code> del programma vero: legge gli argomenti e il file, chiama <code>principale</code> e in caso di errore scrive su stderr ed esce con un codice diverso da zero, come si aspetta il terminale.</p>`,
task: `Scrivi <code>principale</code>, poi aggiungi un modulo <code>#[cfg(test)] mod miei_test</code> con almeno un test tuo che usi <code>assert</code> o <code>assert_eq!</code>, per esempio su un log con una sola voce. Anche il tuo test deve passare.`,
starter: LOG_TUTTO + R`

fn principale(args: &[&str], testo: &str) -> Result<String, String> {
    // TODO: leggi gli argomenti con leggi_argomenti(args)?, poi le voci del testo;
    //       se non c'è nessuna voce valida restituisci un Err, altrimenti esegui il comando
    todo!()
}

// TODO: aggiungi qui il tuo modulo di test
// #[cfg(test)]
// mod miei_test {
//     use super::*;
//
//     #[test]
//     fn ...() {
//         assert_eq!(...);
//     }
// }`,
solution: LOG_TUTTO + "\n\n" + LOG_PRINCIPALE + R`

#[cfg(test)]
mod miei_test {
    use super::*;

    #[test]
    fn una_sola_voce() {
        let log = "2026-03-02 10:00:00 WARN memoria quasi piena";
        assert_eq!(principale(&["conta"], log), Ok("info: 0, warn: 1, error: 0".to_string()));
    }
}`,
checks: [
 [/#\s*\[\s*test\s*\]/, "Contiene almeno un test tuo (#[test])", "Aggiungi un modulo #[cfg(test)] mod miei_test { use super::*; #[test] fn … () { … } }"],
 [/assert(_eq|_ne)?!\s*\(/, "Il tuo test controlla qualcosa con assert", "Dentro il test: assert_eq!(principale(&[\"conta\"], log), Ok(…));"],
],
hints: [
 "let cmd = leggi_argomenti(args)?; let voci: Vec<Voce> = testo.lines().filter_map(leggi_voce).collect();",
 "if voci.is_empty() { return Err(\"il log non contiene voci valide\".to_string()); } e alla fine Ok(esegui(&cmd, &voci)).",
 "Un test: #[cfg(test)] mod miei_test { use super::*; #[test] fn una_voce() { let log = \"2026-03-02 10:00:00 WARN memoria quasi piena\"; assert_eq!(principale(&[\"conta\"], log), Ok(\"info: 0, warn: 1, error: 0\".to_string())); } }",
],
tests: R`#[cfg(test)]
mod tests {
    use super::*;

    const LOG: &str = "2026-03-01 08:00:01 INFO avvio
2026-03-01 08:01:10 ERROR connessione al database fallita
riga rotta
2026-03-01 08:01:15 ERROR database non raggiungibile";

    #[test]
    fn conta_ignora_le_righe_rotte() {
        assert_eq!(principale(&["conta"], LOG), Ok("info: 1, warn: 0, error: 2".to_string()));
    }

    #[test]
    fn filtra_gli_errori() {
        let atteso = "08:01:10 [ERROR] connessione al database fallita\n08:01:15 [ERROR] database non raggiungibile";
        assert_eq!(principale(&["filtra", "error"], LOG), Ok(atteso.to_string()));
    }

    #[test]
    fn cerca_senza_risultati() {
        assert_eq!(principale(&["cerca", "rete"], LOG), Ok("nessuna voce contiene \"rete\"".to_string()));
    }

    #[test]
    fn argomenti_sbagliati_danno_l_uso() {
        assert_eq!(principale(&[], LOG), Err(USO.to_string()));
    }

    #[test]
    fn log_vuoto_da_errore() {
        assert!(principale(&["conta"], "").is_err());
        assert!(principale(&["conta"], "solo righe\nsenza formato").is_err());
    }
}`,
example: R`// Il main del programma vero (cargo run -- filtra error):
// legge argomenti e file, poi lascia il lavoro a principale.
use std::{env, fs, process};

fn main() {
    let args: Vec<String> = env::args().skip(1).collect();
    let args: Vec<&str> = args.iter().map(String::as_str).collect();

    let testo = match fs::read_to_string("server.log") {
        Ok(t) => t,
        Err(e) => {
            eprintln!("non riesco a leggere server.log: {e}");
            process::exit(1);
        }
    };

    match principale(&args, &testo) {
        Ok(risultato) => println!("{risultato}"),
        Err(e) => {
            eprintln!("{e}");
            process::exit(2);
        }
    }
}`,
exampleTitle: "In un progetto vero",
},
],
},
];
})();

if (typeof module !== "undefined") module.exports = APPLIED;
