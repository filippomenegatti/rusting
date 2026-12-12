// Scenari del simulatore di memoria: uno schema concettuale di stack e heap, passo per passo.
// Variabili: S = String o Vec (puntatore, lunghezza, capacità), R = riferimento, I = intero.
// st: moved (spostata), dropped (eliminata), uninit (senza valore), ended (prestito finito), dangling (pendente).
// Heap: H(id, celle, capacità, st) con st = freed (liberata).
const SIMS = (() => {
  const S = (n, ty, p, len, cap, st) => ({ k: "s", n, ty, to: "h-" + p, len, cap, st });
  const R = (n, ty, to, st) => ({ k: "r", n, ty, to, st });
  const I = (n, v, st) => ({ k: "i", n, ty: "i32", v, st });
  const H = (id, c, cap, st) => ({ id, c: [...c], cap: cap ?? c.length, st });
  const rust = st => H("h1", "Rust", 4, st);
  return {
    copy: {
      title: "Copy", code: ["{", "    let x = 5;", "    let y = x;", "    println!(\"{x} {y}\");", "}"],
      steps: [
        { hl: 1, vars: [I("x", 5)], heap: [], note: "x è una variabile locale di tipo i32: nello schema il suo valore sta sullo stack." },
        { hl: 2, vars: [I("x", 5), I("y", 5)], heap: [], note: "i32 implementa Copy: y riceve una copia del valore e x resta valida." },
        { hl: 3, vars: [I("x", 5), I("y", 5)], heap: [], note: "Si possono usare entrambe. Non c'è niente nello heap, quindi niente da liberare." },
        { hl: 4, vars: [I("x", 5, "dropped"), I("y", 5, "dropped")], heap: [], note: "Fine del blocco: le variabili sullo stack spariscono insieme." },
      ],
    },
    move: {
      title: "Move", code: ["{", "    let a = String::from(\"Rust\");", "    let b = a;", "    println!(\"{b}\");", "    println!(\"{a}\");", "}"],
      steps: [
        { hl: 1, vars: [S("a", "String", "h1", 4, 4)], heap: [rust()], note: "Sullo stack, a contiene tre numeri: il puntatore al testo, la lunghezza e la capacità. Il testo \"Rust\" sta nello heap." },
        { hl: 2, vars: [S("a", "String", "h1", 4, 4, "moved"), S("b", "String", "h1", 4, 4)], heap: [rust()], note: "let b = a copia solo i tre numeri: il testo non viene duplicato. La proprietà passa a b, e da qui a non è più utilizzabile." },
        { hl: 3, vars: [S("a", "String", "h1", 4, 4, "moved"), S("b", "String", "h1", 4, 4)], heap: [rust()], note: "b è l'unica proprietaria del testo e può usarlo." },
        { hl: 4, vars: [S("a", "String", "h1", 4, 4, "moved"), S("b", "String", "h1", 4, 4)], heap: [rust()], err: "error[E0382]: borrow of moved value: `a`", note: "Usare a dopo lo spostamento è un errore di compilazione: Rust lo segnala prima che il programma parta." },
        { hl: 5, vars: [S("a", "String", "h1", 4, 4, "moved"), S("b", "String", "h1", 4, 4, "dropped")], heap: [rust("freed")], note: "Fine del blocco: b viene eliminata e libera il testo. a non libera nulla: il testo che aveva è stato spostato in b, e lo libera solo chi lo possiede in quel momento. Così il testo viene liberato una volta sola." },
      ],
    },
    borrow: {
      title: "Borrow", code: ["{", "    let a = String::from(\"Rust\");", "    let b = &a;", "    println!(\"{a} {b}\");", "}"],
      steps: [
        { hl: 1, vars: [S("a", "String", "h1", 4, 4)], heap: [rust()], note: "a possiede il testo \"Rust\" nello heap." },
        { hl: 2, vars: [S("a", "String", "h1", 4, 4), R("b", "&String", "v-a")], heap: [rust()], note: "b è un riferimento: punta alla variabile a, non direttamente al testo. a resta la proprietaria." },
        { hl: 3, vars: [S("a", "String", "h1", 4, 4), R("b", "&String", "v-a")], heap: [rust()], note: "Si possono usare entrambe. Questo è anche l'ultimo uso di b: qui il prestito finisce." },
        { hl: 4, vars: [S("a", "String", "h1", 4, 4, "dropped"), R("b", "&String", "v-a", "ended")], heap: [rust("freed")], note: "Fine del blocco: il prestito non libera nulla. a, la proprietaria, libera il testo." },
      ],
    },
    clone: {
      title: "Clone", code: ["{", "    let a = String::from(\"Rust\");", "    let b = a.clone();", "    println!(\"{a} {b}\");", "}"],
      steps: [
        { hl: 1, vars: [S("a", "String", "h1", 4, 4)], heap: [rust()], note: "a possiede il testo \"Rust\" nello heap." },
        { hl: 2, vars: [S("a", "String", "h1", 4, 4), S("b", "String", "h2", 4, 4)], heap: [rust(), H("h2", "Rust", 4)], note: "clone() duplica anche il testo: due proprietarie, due buffer indipendenti. Costa di più, per questo in Rust è sempre esplicito." },
        { hl: 3, vars: [S("a", "String", "h1", 4, 4), S("b", "String", "h2", 4, 4)], heap: [rust(), H("h2", "Rust", 4)], note: "Entrambe sono valide e indipendenti: modificare b non toccherebbe a." },
        { hl: 4, vars: [S("a", "String", "h1", 4, 4, "dropped"), S("b", "String", "h2", 4, 4, "dropped")], heap: [rust("freed"), H("h2", "Rust", 4, "freed")], note: "Fine del blocco: le variabili vengono eliminate in ordine inverso, prima b e poi a, e ognuna libera il proprio testo." },
      ],
    },
    conflitto: {
      title: "Il conflitto", code: ["{", "    let mut v = vec![1, 2];", "    let primo = &v[0];", "    v.push(3);", "    println!(\"{primo}\");", "}"],
      steps: [
        { hl: 1, vars: [S("v", "Vec<i32>", "h1", 2, 2)], heap: [H("h1", ["1", "2"], 2)], note: "v possiede un buffer nello heap con due elementi. La capacità è 2: il buffer è pieno." },
        { hl: 2, vars: [S("v", "Vec<i32>", "h1", 2, 2), R("primo", "&i32", "h-h1")], heap: [H("h1", ["1", "2"], 2)], note: "primo punta al primo elemento, dentro il buffer nello heap." },
        { hl: 3, vars: [S("v", "Vec<i32>", "h2", 3, 4), R("primo", "&i32", "h-h1", "dangling")], heap: [H("h1", ["1", "2"], 2, "freed"), H("h2", ["1", "2", "3"], 4)], err: "error[E0502]: cannot borrow `v` as mutable because it is also borrowed as immutable", note: "Se fosse permesso: per aggiungere 3, v alloca un buffer più grande, ci copia i dati e libera quello vecchio. primo punterebbe a memoria liberata. Per questo Rust rifiuta il programma." },
        { hl: 4, vars: [S("v", "Vec<i32>", "h2", 3, 4), R("primo", "&i32", "h-h1", "dangling")], heap: [H("h1", ["1", "2"], 2, "freed"), H("h2", ["1", "2", "3"], 4)], err: "error[E0502]: cannot borrow `v` as mutable because it is also borrowed as immutable", note: "Il problema nasce da qui: primo viene usato dopo la modifica, quindi il prestito è ancora attivo durante push." },
      ],
    },
    nll: {
      title: "La correzione", code: ["{", "    let mut v = vec![1, 2];", "    let primo = &v[0];", "    println!(\"{primo}\");", "    v.push(3);", "}"],
      steps: [
        { hl: 1, vars: [S("v", "Vec<i32>", "h1", 2, 2)], heap: [H("h1", ["1", "2"], 2)], note: "Stesso inizio: un buffer pieno, con capacità 2." },
        { hl: 2, vars: [S("v", "Vec<i32>", "h1", 2, 2), R("primo", "&i32", "h-h1")], heap: [H("h1", ["1", "2"], 2)], note: "primo prende in prestito il primo elemento." },
        { hl: 3, vars: [S("v", "Vec<i32>", "h1", 2, 2), R("primo", "&i32", "h-h1", "ended")], heap: [H("h1", ["1", "2"], 2)], note: "Questo è l'ultimo uso di primo: il prestito finisce qui, anche se il blocco continua." },
        { hl: 4, vars: [S("v", "Vec<i32>", "h2", 3, 4), R("primo", "&i32", "h-h1", "ended")], heap: [H("h1", ["1", "2"], 2, "freed"), H("h2", ["1", "2", "3"], 4)], note: "Nessun prestito attivo: v può allocare un buffer più grande e liberare il vecchio senza pericoli." },
        { hl: 5, vars: [S("v", "Vec<i32>", "h2", 3, 4, "dropped"), R("primo", "&i32", "h-h1", "ended")], heap: [H("h1", ["1", "2"], 2, "freed"), H("h2", ["1", "2", "3"], 4, "freed")], note: "Fine del blocco: v libera il suo buffer." },
      ],
    },
    dangling: {
      title: "Riferimento pendente", code: ["{", "    let r;", "    {", "        let s = String::from(\"breve\");", "        r = &s;", "    }", "    println!(\"{r}\");", "}"],
      steps: [
        { hl: 1, vars: [R("r", "&String", "", "uninit")], heap: [], note: "r è dichiarata, ma non ha ancora un valore." },
        { hl: 3, vars: [R("r", "&String", "", "uninit"), S("s", "String", "h1", 5, 5)], heap: [H("h1", "breve", 5)], note: "s nasce nel blocco interno: la sua vita finisce alla graffa che chiude il blocco." },
        { hl: 4, vars: [R("r", "&String", "v-s"), S("s", "String", "h1", 5, 5)], heap: [H("h1", "breve", 5)], note: "r prende in prestito s. Ma r è dichiarata fuori dal blocco: vive più a lungo di s." },
        { hl: 5, vars: [R("r", "&String", "v-s", "dangling"), S("s", "String", "h1", 5, 5, "dropped")], heap: [H("h1", "breve", 5, "freed")], note: "s esce dal blocco e libera il testo: r punterebbe a una variabile che non esiste più." },
        { hl: 6, vars: [R("r", "&String", "v-s", "dangling"), S("s", "String", "h1", 5, 5, "dropped")], heap: [H("h1", "breve", 5, "freed")], err: "error[E0597]: `s` does not live long enough", note: "Usare r qui è un errore: il riferimento vivrebbe più a lungo del valore. Il borrow checker confronta proprio queste durate, le lifetime." },
      ],
    },
  };
})();

if (typeof module !== "undefined") module.exports = SIMS;
