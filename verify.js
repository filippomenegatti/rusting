// Logica di verifica condivisa tra l'app (index.html) e i test (test.js).
// Un esercizio è superato solo se il codice compila, l'output coincide con quello
// atteso e gli obiettivi didattici (le regex in content.js) sono rispettati.
const Verify = (() => {
  const EDITION = "2024";
  // Versione del verificatore: 1 era il controllo con sole regex, 2 compila ed esegue.
  // Un completamento vale come verificato solo se registrato con la versione attuale.
  const VERSION = 2;

  // Toglie i commenti // e /* */ lasciando intatte le stringhe.
  const strip = c => c.replace(/"(?:\\.|[^"\\])*"|\/\*[\s\S]*?\*\/|\/\/[^\n]*/g, m => m[0] == '"' ? m : "");

  // Normalizza l'output: fine riga Unix, niente spazi a fine riga né righe vuote finali.
  const norm = s => String(s ?? "").replace(/\r\n/g, "\n").split("\n").map(l => l.replace(/\s+$/, "")).join("\n").replace(/\n+$/, "");

  // Toglie le righe di Cargo e i blocchi di warning: a chi impara serve vedere prima l'errore vero.
  const cleanErr = s => String(s ?? "").split("\n").filter(l => !/^\s*(Compiling|Finished|Running) /.test(l)).join("\n")
    .split(/\n\s*\n/).map(b => /^\s*warning\b/.test(b) ? b.split("\n").filter(l => /^error\b/.test(l)).join("\n") : b)
    .filter(b => b.trim()).join("\n\n").trim();

  const goals = (it, code) => { const c = strip(code); return it.checks.map(ch => ch[0].test(c)); };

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
    const sum = out.match(/test result: (ok|FAILED)\. (\d+) passed; (\d+) failed/);
    return { results, summary: !!sum, allOk: !!sum && sum[1] == "ok" };
  }

  // Esercizi con test: superato solo se compila, passano tutti i test previsti
  // (quelli dell'esercizio più quelli scritti da chi impara) e gli obiettivi sono rispettati.
  const countTests = c => (strip(c).match(/#\s*\[\s*test\s*\]/g) || []).length;
  function verdictTests(it, run, code = "") {
    const expected = countTests(it.tests) + countTests(code);
    const g = it.checks ? goals(it, code) : [], goalsOk = g.every(Boolean);
    const base = { goals: g, goalsOk, expected, done: false };
    if (!run || run.status == "unavailable") return { ...base, kind: "preliminare" };
    if (run.status == "compile_error") return { ...base, kind: "compile" };
    const t = parseTests(run.stdout);
    if (!t.summary) return { ...base, kind: "runtime" };
    const testsOk = t.allOk && t.results.length == expected && t.results.every(r => r.ok);
    const done = testsOk && goalsOk;
    return { ...base, kind: done ? "ok" : testsOk ? "goals" : "tests", tests: t.results, done };
  }

  return { EDITION, VERSION, strip, norm, cleanErr, goals, fromPlayground, verdict, parseTests, verdictTests };
})();

if (typeof module !== "undefined") module.exports = Verify;
