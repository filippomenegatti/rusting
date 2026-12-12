// Mappa dei prerequisiti: per ogni elemento di sintassi, la lezione che lo spiega.
// test.js la usa per controllare che esempi, frammenti della teoria ed esercizi di una lezione
// non usino sintassi spiegata solo in una lezione successiva, a meno che non sia dichiarata:
//   lezione.preview = ["id", ...]         anticipata e spiegata nel testo della teoria;
//   esercizio.local = { id: "spiegazione" } spiegata nel riquadro «Da sapere» dell'esercizio,
//                                           oppure fornita già scritta e non oggetto del compito.
// Le regex lavorano sul codice senza commenti e con le stringhe svuotate (Verify.lex().code);
// quelle con lit: true sul codice con il contenuto delle stringhe (per i segnaposto di formato).
const PREREQ = [
  { id: "macro", what: "macro come println!", at: "ciao", rx: /\b[a-z_]+!\s*[(\[{]/ },
  { id: "let", what: "let", at: "ciao", rx: /\blet\b/ },
  { id: "mut", what: "let mut", at: "variabili", rx: /\bmut\b/ },
  { id: "metodo", what: "chiamata di un metodo con il punto", at: "variabili", rx: /[\w)\]"]\s*\.\s*[a-z_]\w*\s*(::\s*<[^>]*>\s*)?\(/ },
  { id: "annotazione", what: "annotazione di tipo let x: T", at: "variabili", rx: /\blet\s+(mut\s+)?\w+\s*:\s*[\w&\[(]/ },
  { id: "const", what: "const", at: "variabili", rx: /\bconst\s+[A-Z]/ },
  { id: "parse", what: "parse(), unwrap() ed expect()", at: "errori", rx: /\.\s*(parse|unwrap|expect)\b/ },
  { id: "array", what: "array [a, b, c]", at: "tipi", rx: /(=|\(|,|\bin)\s*&?\[\s*[^\]\s]/ },
  { id: "indice", what: "accesso per indice x[i]", at: "tipi", rx: /[\w)\]]\[/ },
  { id: "tupla", what: "tuple (a, b) e .0", at: "tipi", rx: /[\w)]\.\d\b|let\s+\(/ },
  { id: "as", what: "conversione con as", at: "tipi", rx: /\bas\s+(i|u|f)(8|16|32|64|128|size)\b|\bas\s+char\b/ },
  { id: "fn", what: "funzioni con parametri e ritorno", at: "funzioni", rx: /\bfn\s+(?!main\b)\w+/ },
  { id: "return", what: "return", at: "funzioni", rx: /\breturn\b/ },
  { id: "if", what: "if ed else", at: "flusso", rx: /\bif\b/ },
  { id: "ciclo", what: "for, while e loop", at: "flusso", rx: /\b(for|while|loop)\b/ },
  { id: "range", what: "intervalli a..b", at: "flusso", rx: /\w\s*\.\.=?\s*\w|\(\s*\.\.|\.\.=?\s*\)/ },
  { id: "string", what: "String::from e to_string()", at: "memoria", rx: /\bString\s*::|\.\s*to_string\s*\(/ },
  { id: "clone", what: "clone()", at: "memoria", rx: /\.\s*clone\s*\(/ },
  { id: "ref", what: "riferimenti &", at: "ownership", rx: /(?<![&\w)\]])&(?!&)\s*(mut\b|'?[a-zA-Z_\[("*])/ },
  { id: "refmut", what: "riferimenti mutabili &mut", at: "ownership", rx: /&\s*mut\b/ },
  { id: "deref", what: "dereferenziazione *", at: "prestiti", rx: /(^|[\s(\[=,{;!])\*[a-z_(]/m },
  { id: "struct", what: "struct", at: "struct", rx: /\bstruct\b/ },
  { id: "impl", what: "impl e metodi", at: "struct", rx: /\bimpl\b/ },
  { id: "derive", what: "#[derive(...)]", at: "struct", rx: /#\s*\[\s*derive\b/ },
  { id: "debug", what: "il segnaposto {:?}", at: "struct", rx: /\{[^{}"]*:#?\?\}/, lit: true },
  { id: "enum", what: "enum", at: "enum", rx: /\benum\b/ },
  { id: "match", what: "match", at: "enum", rx: /\bmatch\b/ },
  { id: "iflet", what: "if let e while let", at: "enum", rx: /\b(if|while)\s+let\b/ },
  { id: "option", what: "Option, Some e None", at: "enum", rx: /\b(Option|Some|None)\b/ },
  { id: "vec", what: "Vec e vec!", at: "collezioni", rx: /\bVec\b|\bvec!/ },
  { id: "mappa", what: "HashMap e BTreeMap", at: "collezioni", rx: /\b(HashMap|BTreeMap)\b/ },
  { id: "use", what: "use", at: "collezioni", rx: /\buse\s+\w/ },
  { id: "iterbase", what: "iter(), chars() e gli altri modi di scorrere una collezione", at: "collezioni", rx: /\.\s*(iter|iter_mut|into_iter|chars|lines|split_whitespace|split|bytes)\s*\(/ },
  { id: "result", what: "Result, Ok ed Err", at: "errori", rx: /\b(Result|Ok|Err)\b/ },
  { id: "qmark", what: "l'operatore ?", at: "errori", rx: /[\w)\]]\?/ },
  { id: "trait", what: "trait", at: "trait", rx: /\btrait\b/ },
  { id: "impltrait", what: "impl Trait nei parametri e nel ritorno", at: "trait", rx: /(->|[(:,&])\s*impl\s+[A-Z]/ },
  { id: "dyn", what: "dyn Trait e Box", at: "generics", rx: /\bdyn\b|\bBox\b/ },
  { id: "generic", what: "generics <T>", at: "generics", rx: /\b(fn\s+\w+|struct\s+\w+|enum\s+\w+|impl)\s*<\s*[A-Z]/ },
  { id: "where", what: "where", at: "generics", rx: /\bwhere\b/ },
  { id: "turbofish", what: "il turbofish ::<T>", at: "generics", rx: /::\s*</ },
  { id: "lifetime", what: "lifetime 'a", at: "lifetimes", rx: /(?<!(break|continue)\s*)'[a-z_]\w*\b(?![':])/ },
  { id: "closure", what: "closure |x| …", at: "iteratori", rx: /(^|[(,=\s])(move\s+)?\|\s*&?\(?\s*&{0,2}(mut\s+)?[a-z_]\w*(\s*:\s*[^|]+)?(\s*,\s*&?(mut\s+)?[a-z_]\w*(\s*:\s*[^|]+)?)*\s*\)?\s*\|/m },
  { id: "adattatori", what: "map, filter, collect, sum e gli altri metodi degli iteratori", at: "iteratori", rx: /\.\s*(map|filter|filter_map|collect|sum|product|count|fold|enumerate|zip|rev|copied|cloned|any|all|find|position|max|min|max_by_key|min_by_key|take|skip|flat_map)\s*\(/ },
  { id: "test", what: "#[test], #[cfg(test)] e assert!", at: "cargo", rx: /#\s*\[\s*(test|cfg)\b|\bassert(_eq|_ne)?!/ },
  { id: "mod", what: "moduli mod", at: "cargo", rx: /\bmod\s+\w+/ },
];

if (typeof module !== "undefined") module.exports = PREREQ;
