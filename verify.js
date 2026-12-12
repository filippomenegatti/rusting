// Logica di verifica condivisa tra l'app (index.html) e i test (test.js).
// Un esercizio è superato solo se il codice compila, l'output coincide con quello
// atteso e gli obiettivi didattici (le regex in content.js) sono rispettati.
const Verify = (() => {
  const EDITION = "2024";

  // Toglie i commenti // e /* */ lasciando intatte le stringhe.
  const strip = c => c.replace(/"(?:\\.|[^"\\])*"|\/\*[\s\S]*?\*\/|\/\/[^\n]*/g, m => m[0] == '"' ? m : "");

  // Normalizza l'output: fine riga Unix, niente spazi a fine riga né righe vuote finali.
  const norm = s => String(s ?? "").replace(/\r\n/g, "\n").split("\n").map(l => l.replace(/\s+$/, "")).join("\n").replace(/\n+$/, "");

  // Toglie dalle diagnostiche le righe di avanzamento di Cargo.
  const cleanErr = s => String(s ?? "").split("\n").filter(l => !/^\s*(Compiling|Finished|Running) /.test(l)).join("\n").trim();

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

  return { EDITION, strip, norm, cleanErr, goals, fromPlayground, verdict };
})();

if (typeof module !== "undefined") module.exports = Verify;
