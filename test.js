// Compila con rustc ogni soluzione, codice iniziale e caso di prova, e controlla che
// il motore di verifica (verify.js) dia l'esito giusto. Esce con codice 1 se qualcosa fallisce.
//   node test.js               verifica tutto
//   node test.js --write-outs  rigenera outs.json (solo se tutti i controlli passano)
const fs = require("fs"), cp = require("child_process"), os = require("os"), path = require("path");
const { LESSONS, PROJECTS } = require("./content.js");
const V = require("./verify.js");
const FIXTURES = require("./fixtures.js");

const APPLIED = require("./applied.js");
PROJECTS.push(...APPLIED);
const QUIZ = require("./quiz.js");
const PRACTICE = require("./practice.js");
const WRITE = process.argv.includes("--write-outs");
const savedOuts = fs.existsSync("outs.json") ? JSON.parse(fs.readFileSync("outs.json", "utf8")) : {};
const items = [
  ...LESSONS.map(l => ({ ...l, key: l.id })),
  ...PROJECTS.flatMap(p => p.steps.map((s, i) => ({ ...s, key: p.id + "-" + (i + 1) }))),
];
const byKey = Object.fromEntries(items.map(i => [i.key, i]));
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "rusting-"));
let failures = 0, n = 0;
const fail = (...a) => { failures++; console.error("FAIL", ...a); };

function run(code, tests = false) {
  const d = path.join(tmp, "p" + n++);
  fs.mkdirSync(d);
  fs.writeFileSync(path.join(d, "main.rs"), code);
  const args = ["--edition", V.EDITION, "-A", "warnings", ...(tests ? ["--test", "--crate-type", "lib"] : []), "-o", path.join(d, "main"), path.join(d, "main.rs")];
  const c = cp.spawnSync("rustc", args, { encoding: "utf8", timeout: 60000 });
  if (c.error) throw new Error("rustc non disponibile o in timeout: " + c.error.message);
  if (c.status !== 0) return { status: "compile_error", stderr: c.stderr };
  const r = cp.spawnSync(path.join(d, "main"), [], { encoding: "utf8", timeout: 5000 });
  if (r.error || r.status !== 0) return { status: "runtime_error", stdout: r.stdout || "", stderr: (r.stderr || "") + (r.error ? r.error.message : "") };
  return { status: "ok", stdout: r.stdout };
}

const outs = {};
// Passi verificati con i test: la soluzione li supera tutti, il codice iniziale no.
const testsRun = (it, code) => V.verdictTests(it, run(code + "\n\n" + it.tests, true), code);
function checkTests(key, it) {
  const hints = it.hints || [];
  if (hints.length < 2) fail(key, "servono almeno due indizi graduali");
  const vs = testsRun(it, it.solution);
  if (!vs.done) fail(key, "la soluzione non supera i test:", vs.kind, (vs.tests || []).filter(t => !t.ok).map(t => t.name + ": " + t.msg), (it.checks || []).filter((c, i) => !vs.goals[i]).map(c => c[1]));
  if (vs.tests && vs.tests.length != vs.expected) fail(key, "eseguiti", vs.tests.length, "test su", vs.expected);
  if (testsRun(it, it.starter).done) fail(key, "il codice iniziale supera già i test");
}
for (const it of items) {
  if (it.tests) { checkTests(it.key, it); continue; }
  const sol = run(it.solution);
  if (sol.status !== "ok") { fail(it.key, "la soluzione non compila o va in errore:\n" + (sol.stderr || "")); continue; }
  outs[it.key] = V.norm(sol.stdout);
  const expected = it.out || (WRITE ? outs[it.key] : savedOuts[it.key]);
  if (expected === undefined) { fail(it.key, "manca l'output atteso: esegui node test.js --write-outs"); continue; }
  if (V.norm(expected) !== outs[it.key]) fail(it.key, "l'output della soluzione non coincide con quello atteso");
  const vs = V.verdict(it, expected, it.solution, sol);
  if (!vs.done) fail(it.key, "la soluzione non supera la verifica:", vs.kind, it.checks.filter((c, i) => !vs.goals[i]).map(c => c[1]));
  const vst = V.verdict(it, expected, it.starter, run(it.starter));
  if (vst.done) fail(it.key, "il codice iniziale supera già la verifica");
}

// Domande "Prevedi": la risposta giusta deve esserlo davvero.
for (const [lid, qs] of Object.entries(QUIZ)) {
  if (!LESSONS.some(l => l.id == lid)) fail("quiz per una lezione inesistente:", lid);
  qs.forEach((q, k) => {
    const id = `${lid} domanda ${k + 1}`, r = run(q.code);
    if (!q.why) fail(id, "manca la spiegazione");
    if (q.kind == "compila") {
      if ((r.status != "compile_error") !== q.compiles) fail(id, `atteso ${q.compiles ? "compila" : "non compila"}, ottenuto ${r.status}`, r.stderr || "");
    } else if (q.kind == "output") {
      if (r.status != "ok") { fail(id, "il frammento non compila o va in errore:", r.stderr || ""); return; }
      const got = V.norm(r.stdout);
      if (V.norm(q.options[q.answer]) !== got) fail(id, "la risposta giusta non coincide con l'output reale:", JSON.stringify(got));
      q.options.forEach((o, j) => { if (j != q.answer && V.norm(o) === got) fail(id, "anche l'opzione", j + 1, "coincide con l'output"); });
    } else fail(id, "tipo di domanda sconosciuto:", q.kind);
  });
}

// Allenamento: la soluzione passa tutti i test, il codice iniziale no.
const practiceRun = testsRun;
for (const p of PRACTICE) {
  const key = "pratica-" + p.id;
  for (const u of p.uses) if (!LESSONS.some(l => l.id == u)) fail(key, "rimanda a una lezione inesistente:", u);
  checkTests(key, p);
}
const byPractice = Object.fromEntries(PRACTICE.map(p => ["pratica-" + p.id, p]));

// cleanErr deve togliere i warning e tenere l'errore.
{
  const raw = "   Compiling playground v0.0.1\nwarning: unused import: `super::*`\n --> src/lib.rs:6:9\n  |\n6 |     use super::*;\n\nerror[E0425]: cannot find function `f`\n --> src/lib.rs:9:5\n\nwarning: `playground` (lib test) generated 1 warning\nerror: could not compile `playground`";
  const c = V.cleanErr(raw);
  if (/warning/.test(c) || !/E0425/.test(c) || !/could not compile/.test(c)) fail("cleanErr: risultato inatteso:\n" + c);
}
// Logic: funzioni pure dell'app, con date fittizie.
{
  const L = require("./logic.js");
  const eq = (name, a, b) => { if (JSON.stringify(a) !== JSON.stringify(b)) fail("logic:", name, "atteso", JSON.stringify(b), "ottenuto", JSON.stringify(a)); };
  // date: fine mese, anno bisestile, ora legale europea (29 marzo e 25 ottobre 2026)
  eq("addDays fine mese", L.addDays("2026-01-31", 1), "2026-02-01");
  eq("addDays bisestile", L.addDays("2028-02-28", 1), "2028-02-29");
  eq("addDays ora legale", [L.addDays("2026-03-28", 1), L.addDays("2026-10-24", 1)], ["2026-03-29", "2026-10-25"]);
  eq("isDay", [L.isDay("2026-02-29"), L.isDay("2026-13-01"), L.isDay("2028-02-29"), L.isDay("ieri")], [false, false, true, false]);
  // calendario del ripasso
  const T = "2026-12-12";
  eq("prima risposta giusta: domani", L.review(undefined, true, T, "first"), { b: 0, due: "2026-12-13" });
  eq("prima risposta sbagliata: domani", L.review(undefined, false, T, "first"), { b: 0, due: "2026-12-13" });
  eq("ripasso dovuto giusto: scatola successiva", L.review({ b: 0, due: T }, true, T, "due"), { b: 1, due: "2026-12-14" });
  eq("ripasso dovuto sbagliato: domani", L.review({ b: 4, due: T }, false, T, "due"), { b: 0, due: "2026-12-13" });
  eq("limite a 32 giorni", L.review({ b: 5, due: T }, true, T, "due"), { b: 5, due: "2027-01-13" });
  const prev = { b: 1, due: "2026-12-14" };
  let r = prev;
  for (let k = 0; k < 6; k++) r = L.review(r, true, T, "early");
  eq("ripasso anticipato ripetuto non promuove", r, prev);
  eq("ripasso anticipato sbagliato: domani", L.review(prev, false, T, "early"), { b: 0, due: "2026-12-13" });
  let walk = L.review(undefined, true, T, "first"), days = [];
  for (let k = 0; k < 7; k++) { days.push(walk.due); walk = L.review(walk, true, walk.due, "due"); }
  eq("intervalli 1, 2, 4, 8, 16, 32, 32", days, ["2026-12-13", "2026-12-15", "2026-12-19", "2026-12-27", "2027-01-12", "2027-02-13", "2027-03-17"]);
  // ordine delle opzioni: permutazione stabile, e la risposta giusta non è sempre la prima
  const p1 = L.order(3, "tipi-1:0");
  eq("order è una permutazione", [...p1].sort(), [0, 1, 2]);
  eq("order è stabile", L.order(3, "tipi-1:0"), p1);
  const outQs = Object.entries(QUIZ).flatMap(([lid, qs]) => qs.map((q, i) => ({ ...q, qid: lid + "-" + (i + 1) }))).filter(q => q.kind == "output");
  for (const seed of [0, 1, 2]) {
    const first = outQs.filter(q => L.order(q.options.length, q.qid + ":" + seed)[0] === q.answer).length;
    if (first === outQs.length) fail("logic: con il seme", seed, "la risposta giusta è sempre la prima opzione");
  }
  for (const q of outQs) if (new Set(Array.from({ length: 6 }, (_, k) => L.order(q.options.length, q.qid + ":" + k)[0])).size < 2) fail("logic:", q.qid, "ha sempre la stessa prima opzione in 6 tentativi");
  // validazione dei progressi importati
  const ctx = { keys: new Set(["ciao", "variabili"]), options: new Map([["ciao-1", 2], ["tipi-1", 3]]), steps: new Map([["ascii", 4]]) };
  const v1 = L.validProgress({ app: "rusting", schema: 1, code: { ciao: "fn main() {}", ignoto: "x" }, done: { ciao: 1, variabili: true }, step: { ascii: 9 } }, ctx);
  eq("schema 1: tiene codice e traguardi, senza verifica", [v1.code, v1.done, v1.ok, v1.step], [{ ciao: "fn main() {}" }, { ciao: 1 }, {}, {}]);
  const v2 = L.validProgress({ app: "rusting", schema: 2, done: { ciao: 1 }, ok: { ciao: { v: 2, h: "0123abcd" } }, quiz: { "ciao-1": 2, "tipi-1": 2 }, rev: { "ciao-1": { b: 1, due: "2026-02-30" }, "tipi-1": { b: 2, due: "2026-12-20" } } }, ctx);
  eq("schema 2: niente ok, indici e date validati", [v2.ok, v2.quiz, v2.rev], [{}, { "tipi-1": 2 }, { "tipi-1": { b: 2, due: "2026-12-20" } }]);
  const v3 = L.validProgress({ app: "rusting", schema: 3, done: { ciao: 1 }, ok: { ciao: { v: 2, h: "0123abcd" }, variabili: { v: 2, h: "0123abcd" } }, qt: { "tipi-1": 3, "ciao-1": -1 } }, ctx);
  eq("schema 3: ok solo per i traguardi presenti", [v3.ok, v3.qt], [{ ciao: { v: 2, h: "0123abcd" } }, { "tipi-1": 3 }]);
  for (const bad of [null, { app: "altro", schema: 1 }, { app: "rusting", schema: 9 }]) {
    let threw = false; try { L.validProgress(bad, ctx); } catch (e) { threw = true; }
    if (!threw) fail("logic: validProgress accetta un file non valido:", JSON.stringify(bad));
  }
  eq("hash stabile e diverso", [L.hash("abc") === L.hash("abc"), L.hash("abc") === L.hash("abd"), /^[0-9a-f]{8}$/.test(L.hash(""))], [true, false, true]);
}
const seen = new Set();
for (const f of FIXTURES) {
  const it = byKey[f.key] || byPractice[f.key];
  if (!it) { fail("caso di prova con chiave sconosciuta:", f.key); continue; }
  const v = it.tests ? testsRun(it, f.code) : V.verdict(it, it.out || outs[f.key], f.code, run(f.code));
  seen.add(v.kind);
  if (v.done !== f.pass) fail(f.key, `caso "${f.why}": atteso ${f.pass ? "accettato" : "rifiutato"}, ottenuto ${v.kind}`);
}

// Coerenza del simulatore: scenari esistenti, righe evidenziate valide, frecce verso elementi presenti.
const SIMS = require("./sim.js");
for (const l of LESSONS) for (const id of l.sim || []) if (!SIMS[id]) fail(l.id, "scenario del simulatore inesistente:", id);
for (const [id, sc] of Object.entries(SIMS)) sc.steps.forEach((st, k) => {
  if (!(st.hl >= 0 && st.hl < sc.code.length)) fail("simulatore", id, "passo", k + 1, "evidenzia una riga inesistente");
  const ids = new Set([...st.vars.map(v => "v-" + v.n), ...st.heap.map(h => "h-" + h.id)]);
  for (const v of st.vars) if (v.k != "i" && (!v.st || v.st == "dangling") && !ids.has(v.to)) fail("simulatore", id, "passo", k + 1, v.n, "punta a", v.to, "che non c'è");
  if (!st.note) fail("simulatore", id, "passo", k + 1, "senza spiegazione");
});

const shapes = ["compile", "runtime", "output", "goals", "ok", "tests"];
for (const s of shapes) if (!seen.has(s)) fail("nessun caso di prova copre l'esito", s);

if (WRITE) {
  if (failures) console.error("outs.json non aggiornato perché ci sono errori");
  else fs.writeFileSync("outs.json", JSON.stringify(outs, null, 1) + "\n");
}
fs.rmSync(tmp, { recursive: true, force: true });
const nq = Object.values(QUIZ).reduce((a, q) => a + q.length, 0);
console.log(failures ? `${failures} errori` : `OK: ${items.length - APPLIED.reduce((a, p) => a + p.steps.length, 0)} esercizi guidati, ${APPLIED.reduce((a, p) => a + p.steps.length, 0)} passi applicati, ${PRACTICE.length} di allenamento, ${nq} domande e ${FIXTURES.length} casi di prova`);
process.exitCode = failures ? 1 : 0;
