// Compila con rustc ogni soluzione, codice iniziale e caso di prova, e controlla che
// il motore di verifica (verify.js) dia l'esito giusto. Esce con codice 1 se qualcosa fallisce.
//   node test.js               verifica tutto
//   node test.js --write-outs  rigenera outs.json (solo se tutti i controlli passano)
const fs = require("fs"), cp = require("child_process"), os = require("os"), path = require("path");
const { LESSONS, PROJECTS } = require("./content.js");
const V = require("./verify.js");
const FIXTURES = require("./fixtures.js");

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

function run(code) {
  const d = path.join(tmp, "p" + n++);
  fs.mkdirSync(d);
  fs.writeFileSync(path.join(d, "main.rs"), code);
  const c = cp.spawnSync("rustc", ["--edition", V.EDITION, "-A", "warnings", "-o", path.join(d, "main"), path.join(d, "main.rs")], { encoding: "utf8", timeout: 60000 });
  if (c.error) throw new Error("rustc non disponibile o in timeout: " + c.error.message);
  if (c.status !== 0) return { status: "compile_error", stderr: c.stderr };
  const r = cp.spawnSync(path.join(d, "main"), [], { encoding: "utf8", timeout: 5000 });
  if (r.error || r.status !== 0) return { status: "runtime_error", stdout: r.stdout || "", stderr: (r.stderr || "") + (r.error ? r.error.message : "") };
  return { status: "ok", stdout: r.stdout };
}

const outs = {};
for (const it of items) {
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

const seen = new Set();
for (const f of FIXTURES) {
  const it = byKey[f.key];
  if (!it) { fail("caso di prova con chiave sconosciuta:", f.key); continue; }
  const v = V.verdict(it, it.out || outs[f.key], f.code, run(f.code));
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

const shapes = ["compile", "runtime", "output", "goals", "ok"];
for (const s of shapes) if (!seen.has(s)) fail("nessun caso di prova copre l'esito", s);

if (WRITE) {
  if (failures) console.error("outs.json non aggiornato perché ci sono errori");
  else fs.writeFileSync("outs.json", JSON.stringify(outs, null, 1) + "\n");
}
fs.rmSync(tmp, { recursive: true, force: true });
console.log(failures ? `${failures} errori` : `OK: ${items.length} esercizi e ${FIXTURES.length} casi di prova`);
process.exitCode = failures ? 1 : 0;
