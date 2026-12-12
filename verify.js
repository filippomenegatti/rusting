// Logica di verifica condivisa tra l'app (index.html) e i test (test.js).
// Un esercizio è superato solo se il codice compila, l'output coincide con quello
// atteso e gli obiettivi didattici (le regex in content.js) sono rispettati.
const Verify = (() => {
  const EDITION = "2024";
  // Versione del verificatore: 1 era il controllo con sole regex, 2 compila ed esegue.
  // Un completamento vale come verificato solo se registrato con la versione attuale.
  const VERSION = 2;

  // Analisi lessicale minima del Rust: commenti (anche a blocchi annidati), stringhe
  // (normali, byte, C e raw) e caratteri. Non è un parser: serve solo a non scambiare
  // per codice ciò che sta in un commento o dentro una stringa. Restituisce due viste:
  //   lit:  senza commenti, con ogni stringa riscritta in forma normale con gli escape,
  //         così il codice scritto dentro una raw string non sembra più codice;
  //   code: senza commenti e con le stringhe svuotate, per controllare solo il codice
  //         (i caratteri come ',' restano: non possono nascondere codice).
  function lex(src) {
    src = String(src ?? "");
    const n = src.length, word = k => /\w/.test(src[k - 1] || "");
    let lit = "", code = "", i = 0;
    while (i < n) {
      const c = src[i], d = src[i + 1];
      if (c == "/" && d == "/") { while (i < n && src[i] != "\n") i++; continue; }
      if (c == "/" && d == "*") {
        let depth = 1; i += 2;
        while (i < n && depth) {
          if (src[i] == "/" && src[i + 1] == "*") { depth++; i += 2; }
          else if (src[i] == "*" && src[i + 1] == "/") { depth--; i += 2; }
          else i++;
        }
        lit += " "; code += " "; continue;
      }
      const raw = !word(i) && /^[bc]?r(#*)"/.exec(src.slice(i, i + 260));
      if (raw) {
        const close = '"' + raw[1], start = i + raw[0].length;
        let end = src.indexOf(close, start); if (end < 0) end = n;
        lit += '"' + src.slice(start, end).replace(/\\/g, "\\\\").replace(/"/g, '\\"') + '"'; code += '""';
        i = end + close.length; continue;
      }
      if (c == '"' || ((c == "b" || c == "c") && d == '"' && !word(i))) {
        let j = c == '"' ? i + 1 : i + 2, body = "";
        while (j < n && src[j] != '"') { if (src[j] == "\\") { body += src.slice(j, j + 2); j += 2; } else body += src[j++]; }
        lit += '"' + body + '"'; code += '""'; i = j + 1; continue;
      }
      if (c == "'") {
        const ch = /^'(?:\\(?:x[0-9a-fA-F]{2}|u\{[0-9a-fA-F]{1,6}\}|.)|[^\\'\n])'/u.exec(src.slice(i, i + 14));
        if (ch) { lit += ch[0]; code += ch[0]; i += ch[0].length; continue; }
      }
      lit += c; code += c; i++;
    }
    return { lit, code };
  }
  const strip = c => lex(c).lit;

  // Normalizza l'output: fine riga Unix, niente spazi a fine riga né righe vuote finali.
  const norm = s => String(s ?? "").replace(/\r\n/g, "\n").split("\n").map(l => l.replace(/\s+$/, "")).join("\n").replace(/\n+$/, "");

  // Toglie le righe di Cargo e i warning: a chi impara serve vedere prima l'errore vero.
  // Divide l'output in messaggi a partire dalle loro intestazioni ("warning:", "error[E…]:"),
  // così un errore che segue un warning senza riga vuota resta intero.
  function cleanErr(s) {
    const lines = String(s ?? "").split("\n").filter(l => !/^\s*(Compiling|Finished|Running) /.test(l));
    const blocks = [];
    for (const l of lines) {
      if (/^(warning|error)(\[\w+\])?:/.test(l) || !blocks.length) blocks.push([l]);
      else blocks[blocks.length - 1].push(l);
    }
    return blocks.filter(b => !/^warning\b/.test(b[0])).map(b => b.join("\n").trim()).filter(Boolean).join("\n\n").trim();
  }

  // Obiettivi didattici: controlli euristici sul testo del codice, separati dai test
  // sul comportamento. Una regex che parla di stringhe o di formati (contiene " o {:)
  // guarda la vista "lit", le altre guardano solo il codice, senza commenti né stringhe.
  // Non riconoscono il codice morto: sono un aiuto didattico, non un controllo anti-imbroglio.
  const goals = (it, code) => { const v = lex(code); return it.checks.map(ch => ch[0].test(/"|\\\{:/.test(ch[0].source) ? v.lit : v.code)); };

  // Converte la risposta di play.rust-lang.org/execute in un esito di esecuzione.
  function fromPlayground(r) {
    if (r.success) return { status: "ok", stdout: r.stdout };
    if (/error: could not compile/.test(r.stderr)) return { status: "compile_error", stderr: cleanErr(r.stderr) };
    return { status: "runtime_error", stdout: r.stdout, stderr: cleanErr(r.stderr), detail: r.exitDetail };
  }

  // run: { status: "ok", stdout } | { status: "compile_error", stderr }
  //    | { status: "runtime_error", stdout, stderr } | { status: "unavailable", reason } | null
  function verdict(it, expected, code, run) {
    const g = goals(it, code), goalsOk = g.every(Boolean);
    const base = { goals: g, goalsOk, done: false };
    if (!run || run.status == "unavailable") return { ...base, kind: "preliminare" };
    if (run.status == "compile_error") return { ...base, kind: "compile" };
    if (run.status == "runtime_error") return { ...base, kind: "runtime" };
    const outputOk = norm(run.stdout) == norm(expected);
    if (!outputOk) return { ...base, kind: "output" };
    return { ...base, kind: goalsOk ? "ok" : "goals", done: goalsOk };
  }

  // Legge l'output di cargo test: esito di ogni test e messaggio di chi fallisce.
  function parseTests(stdout) {
    const out = String(stdout ?? ""), results = [];
    for (const m of out.matchAll(/^test (\S+) \.\.\. (ok|FAILED)$/gm)) {
      const name = m[1], ok = m[2] == "ok";
      let msg = "";
      if (!ok) {
        const i = out.indexOf("---- " + name + " stdout ----");
        if (i >= 0) {
          const lines = out.slice(i).split("\n").slice(1);
          const k = lines.findIndex(l => /panicked at/.test(l));
          if (k >= 0) msg = lines.slice(k + 1).filter((l, j, a) => !/^note:/.test(l) && !a.slice(0, j + 1).some(x => /^note:|^\s*$/.test(x))).join("\n").trim();
        }
      }
      results.push({ name, ok, msg });
    }
    const sum = out.match(/test result: (ok|FAILED)\. (\d+) passed; (\d+) failed(?:; (\d+) ignored)?/);
    return { results, summary: !!sum, allOk: !!sum && sum[1] == "ok", passed: sum ? +sum[2] : 0, failed: sum ? +sum[3] : 0, ignored: sum && sum[4] ? +sum[4] : 0 };
  }

  // Nomi delle funzioni #[test] nel codice vero (non nei commenti né nelle stringhe).
  const testNames = c => [...lex(c).code.matchAll(/#\s*\[\s*test\s*\]\s*(?:#\s*\[[^\]]*\]\s*)*fn\s+(\w+)/g)].map(m => m[1]);

  // Esercizi con test: superato solo se il processo termina con successo, sono stati
  // eseguiti esattamente i test previsti (quelli dell'esercizio nel modulo tests, più
  // quelli scritti da chi impara), tutti passano, il riepilogo è coerente e gli obiettivi
  // didattici sono rispettati. Con test falliti il Playground risponde con un errore:
  // il dettaglio dei test resta comunque leggibile.
  function verdictTests(it, run, code = "") {
    const own = testNames(it.tests), mine = testNames(code), expected = own.length + mine.length;
    const g = it.checks ? goals(it, code) : [], goalsOk = g.every(Boolean);
    const base = { goals: g, goalsOk, expected, done: false };
    if (!run || run.status == "unavailable") return { ...base, kind: "preliminare" };
    if (run.status == "compile_error") return { ...base, kind: "compile" };
    if (run.status != "ok" && run.status != "runtime_error") return { ...base, kind: "runtime" };
    const t = parseTests(run.stdout);
    if (!t.summary) return { ...base, kind: "runtime" }; // panic fuori dai test, timeout, output troncato
    const names = t.results.map(r => r.name);
    const missing = [
      ...own.filter(n => !names.includes("tests::" + n)),
      ...mine.filter(n => !names.some(k => !k.startsWith("tests::") && (k == n || k.endsWith("::" + n)))),
    ];
    const failedTests = t.results.filter(r => !r.ok);
    const consistent = !missing.length && !t.ignored && t.results.length == expected
      && t.passed + t.failed == t.results.length && t.failed == failedTests.length;
    const testsOk = consistent && !failedTests.length && t.allOk && run.status == "ok";
    const more = { tests: t.results, missing, ignored: t.ignored };
    if (testsOk) return { ...base, ...more, kind: goalsOk ? "ok" : "goals", done: goalsOk };
    if (failedTests.length || !consistent) return { ...base, ...more, kind: "tests" };
    return { ...base, ...more, kind: "runtime" }; // test tutti superati ma processo terminato con errore
  }

  // Un frammento della teoria senza fn main viene eseguito dentro un fn main.
  // La stessa regola vale per test.js e per il link al Playground sotto ogni frammento.
  const snipProgram = src => /\bfn\s+main\s*\(/.test(src) ? src
    : "fn main() {\n" + src.split("\n").map(l => l ? "    " + l : l).join("\n") + "\n}\n";

  return { EDITION, VERSION, lex, strip, snipProgram, norm, cleanErr, goals, fromPlayground, verdict, parseTests, verdictTests };
})();

if (typeof module !== "undefined") module.exports = Verify;
