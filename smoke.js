// Prova manuale del contratto con il Rust Playground vero (non fa parte della CI,
// che non deve dipendere da un servizio pubblico). Controlla CORS, payload,
// modalità programma e modalità test, e la classificazione di verify.js.
//   node smoke.js
const V = require("./verify.js");
const { LESSONS } = require("./content.js");
const PRACTICE = require("./practice.js");
const API = "https://play.rust-lang.org/execute";
let failures = 0;
const check = (cond, ...msg) => { console.log(cond ? "ok  " : "FAIL", ...msg); if (!cond) failures++; };

async function play(code, tests) {
  const r = await fetch(API, {
    method: "POST",
    headers: { "Content-Type": "application/json", Origin: "https://filippomenegatti.github.io" },
    body: JSON.stringify({ channel: "stable", mode: "debug", edition: V.EDITION, crateType: tests ? "lib" : "bin", tests, backtrace: false, code }),
  });
  return { http: r.status, cors: r.headers.get("access-control-allow-origin"), json: await r.json() };
}

(async () => {
  const ciao = LESSONS.find(l => l.id == "ciao");
  const a = await play(ciao.solution, false);
  check(a.http == 200, "risposta HTTP", a.http);
  check(a.cors == "*" || a.cors == "https://filippomenegatti.github.io", "CORS consente il sito", a.cors);
  check(typeof a.json.success == "boolean" && "stdout" in a.json && "stderr" in a.json, "forma della risposta", Object.keys(a.json).join(", "));
  check(V.verdict(ciao, ciao.out, ciao.solution, V.fromPlayground(a.json)).done, "programma: soluzione accettata");

  const b = await play('fn main() { let x: u8 = "a"; }', false);
  check(V.fromPlayground(b.json).status == "compile_error", "programma: errore di compilazione riconosciuto");

  const p = PRACTICE.find(x => x.id == "secondo");
  const c = await play(p.solution + "\n\n" + p.tests, true);
  check(V.verdictTests(p, V.fromPlayground(c.json), p.solution).done, "test: soluzione accettata");
  const d = await play(p.solution + "\n\n" + p.tests.replace("assert_eq!(", "assert_ne!("), true);
  const vd = V.verdictTests(p, V.fromPlayground(d.json), p.solution);
  check(vd.kind == "tests" && vd.tests.some(t => !t.ok), "test: fallimento riconosciuto con il dettaglio", vd.kind);

  console.log(failures ? `${failures} errori` : "OK: contratto con il Playground");
  process.exitCode = failures ? 1 : 0;
})().catch(e => { console.error("Playground non raggiungibile:", e.message); process.exitCode = 1; });
