// Funzioni pure dell'app, condivise con test.js: niente DOM, niente orologio di sistema.
// Le date sono stringhe "AAAA-MM-GG" del calendario locale; "oggi" arriva sempre come parametro.
const Logic = (() => {
  // Intervalli del ripasso in giorni, una scatola per intervallo.
  const INTERVALS = [1, 2, 4, 8, 16, 32];

  // Hash FNV-1a a 32 bit, in esadecimale: identifica un codice senza salvarlo due volte.
  function hash(s) {
    let h = 0x811c9dc5;
    for (const ch of String(s)) {
      h ^= ch.codePointAt(0);
      h = Math.imul(h, 0x01000193) >>> 0;
    }
    return h.toString(16).padStart(8, "0");
  }

  // Permutazione di 0..n-1 decisa dal seme: stesso seme, stesso ordine.
  function order(n, seed) {
    let a = parseInt(hash(seed), 16) || 1;
    const rnd = () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
    const p = [...Array(n).keys()];
    for (let i = n - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [p[i], p[j]] = [p[j], p[i]]; }
    return p;
  }

  // Aritmetica sulle date del calendario, indipendente da fuso orario e ora legale.
  const isDay = s => typeof s == "string" && /^\d{4}-\d{2}-\d{2}$/.test(s) && addDays(s, 0) === s;
  function addDays(day, n) {
    const [y, m, d] = day.split("-").map(Number), t = new Date(Date.UTC(y, m - 1, d + n));
    return t.toISOString().slice(0, 10);
  }

  // Calendario di una domanda dopo una risposta.
  //   "first": prima risposta in assoluto -> si rivede domani, giusta o sbagliata.
  //   "due":   ripasso arrivato a scadenza -> giusta: scatola successiva; sbagliata: domani.
  //   "early": ripasso in anticipo -> è solo pratica: una risposta giusta non sposta niente,
  //            una sbagliata riporta la domanda a domani.
  function review(prev, correct, today, mode) {
    const at = b => ({ b, due: addDays(today, INTERVALS[b]) });
    if (mode == "first" || !prev) return at(0);
    if (!correct) return at(0);
    if (mode == "early") return prev;
    return at(Math.min(prev.b + 1, INTERVALS.length - 1));
  }

  // Valida un file di progressi esportato. ctx descrive i contenuti attuali:
  //   keys: Set delle chiavi degli esercizi, options: Map domanda -> numero di opzioni,
  //   steps: Map progetto -> numero di passi.
  // Scarta ciò che non riconosce. I file degli schemi 1 e 2 non hanno "ok": i loro
  // completamenti restano traguardi, ma non risultano verificati dal verificatore attuale.
  function validProgress(j, ctx) {
    if (!j || typeof j != "object" || j.app !== "rusting") throw new Error("Il file non è un'esportazione di questa app.");
    if (![1, 2, 3].includes(j.schema)) throw new Error("Versione del file non supportata.");
    const out = { code: {}, done: {}, step: {}, quiz: {}, rev: {}, ok: {}, qt: {} };
    const obj = x => x && typeof x == "object" ? Object.entries(x) : [];
    const int = (v, lo, hi) => Number.isInteger(v) && v >= lo && v < hi;
    for (const [k, v] of obj(j.code)) if (ctx.keys.has(k) && typeof v == "string" && v.length < 200000) out.code[k] = v;
    for (const [k, v] of obj(j.done)) if (ctx.keys.has(k) && v === 1) out.done[k] = 1;
    for (const [k, v] of obj(j.step)) if (ctx.steps.has(k) && int(v, 0, ctx.steps.get(k))) out.step[k] = v;
    for (const [k, v] of obj(j.quiz)) if (ctx.options.has(k) && int(v, 0, ctx.options.get(k))) out.quiz[k] = v;
    for (const [k, v] of obj(j.rev)) if (ctx.options.has(k) && v && int(v.b, 0, INTERVALS.length) && isDay(v.due)) out.rev[k] = { b: v.b, due: v.due };
    if (j.schema >= 3) {
      for (const [k, v] of obj(j.ok)) if (out.done[k] && v && int(v.v, 1, 1000) && /^[0-9a-f]{8}$/.test(v.h)) out.ok[k] = { v: v.v, h: v.h };
      for (const [k, v] of obj(j.qt)) if (ctx.options.has(k) && int(v, 1, 1e6)) out.qt[k] = v;
    }
    return out;
  }

  return { INTERVALS, hash, order, isDay, addDays, review, validProgress };
})();

if (typeof module !== "undefined") module.exports = Logic;
