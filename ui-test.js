// Test dell'interfaccia nel browser, con il Rust Playground simulato: niente rete,
// risposte trattenute a comando e orologio fisso. Esce con codice 1 se qualcosa fallisce.
//   node ui-test.js            (serve Playwright con Chromium: npm install --no-save playwright)
const path = require("path");
const { chromium } = require("playwright");
const { LESSONS } = require("./content.js");
const QUIZ = require("./quiz.js");
const OUTS = require("./outs.json");

const URL = "file://" + path.resolve(__dirname, "index.html");
const KEY = "rust-scrivendo-v1";
const ciao = LESSONS.find(l => l.id == "ciao");
let failures = 0;
const check = (cond, ...msg) => { if (!cond) { failures++; console.error("FAIL", ...msg); } };

// Playground simulato. Ogni richiesta resta in sospeso finché il test non la rilascia.
function playground(page) {
  const pending = [];
  page.route("https://play.rust-lang.org/execute", route => { pending.push(route); });
  const answer = (route, body) => route.fulfill({ status: 200, contentType: "application/json", headers: { "access-control-allow-origin": "*" }, body: JSON.stringify(body) }).catch(() => {});
  return {
    count: () => pending.length,
    async wait(n = 1) { for (let i = 0; i < 100 && pending.length < n; i++) await page.waitForTimeout(20); if (pending.length < n) throw new Error("nessuna richiesta al Playground"); },
    ok: (stdout, i = pending.length - 1) => answer(pending[i], { success: true, stdout, stderr: "", exitDetail: "" }),
  };
}

async function fresh(browser, state, opts = {}) {
  const page = await browser.newPage(opts);
  page.setDefaultTimeout(5000);
  const errors = [];
  page.on("pageerror", e => errors.push(e.message));
  page.on("dialog", d => d.accept());
  await page.clock.setFixedTime(new Date("2026-12-12T10:00:00"));
  await page.goto(URL + "#ripasso");
  await page.evaluate(([k, s]) => { localStorage.clear(); if (s) localStorage.setItem(k, JSON.stringify(s)); }, [KEY, state]);
  const pg = playground(page);
  page.errors = errors;
  return { page, pg };
}
const stored = page => page.evaluate(k => JSON.parse(localStorage.getItem(k) || "{}"), KEY);
const open = async (page, hash) => { await page.goto(URL + "#" + hash); await page.reload(); await page.waitForSelector("#main h1"); };
const panel = page => page.locator("#panel").innerText();

(async () => {
  const browser = await chromium.launch();
  const block = async (name, fn) => { try { await fn(); } catch (e) { failures++; console.error("FAIL", name + ":", e.message.split("\n")[0]); } };

  // V2-01: un esito arrivato dopo una modifica non vale per il codice nuovo.
  await block("V2-01", async () => {
    const { page, pg } = await fresh(browser, null);
    await open(page, "lezione-ciao");
    // Senza progressi la lezione si apre sulla prima prova; l'esercizio è l'ultima scheda.
    check(await page.locator('[data-act="0"][aria-selected="true"]').count() == 1, "prove: la lezione non si apre sulla prima prova");
    await page.click(`[data-act="${ciao.drills.length}"]`);
    await page.fill("#code", ciao.solution);
    await page.click("#verify"); await pg.wait();
    await page.locator("#code").press("End"); await page.keyboard.type(" // ritocco");
    check(await page.locator("#verify").isEnabled(), "V2-01: Verifica resta bloccato dopo una modifica durante la richiesta");
    check(/durante la verifica/.test(await panel(page)), "V2-01: manca l'avviso di modifica durante la verifica");
    await pg.ok(ciao.out); await page.waitForTimeout(150);
    check(!(await stored(page)).done?.ciao, "V2-01: esercizio segnato completato con un esito vecchio");
    check(!(await page.locator("#next").count()), "V2-01: pulsante avanti mostrato per codice non verificato");

    // Verifica riuscita, poi modifica: il traguardo resta, l'esito no.
    await page.click("#verify"); await pg.wait(2); await pg.ok(ciao.out); await page.waitForSelector("#panel .win");
    const s1 = await stored(page);
    check(s1.done?.ciao === 1 && s1.ok?.ciao?.v === 2, "V2-01: completamento verificato non registrato", JSON.stringify(s1.ok));
    await page.locator("#code").press("End"); await page.keyboard.type("\n");
    const t = await panel(page);
    check(/cambiato dopo l'ultima verifica/.test(t) && !(await page.locator("#next").count()), "V2-01: dopo una modifica il pannello resta verde", t);
    await page.click("#reset"); await page.click("#reset");
    check(/è cambiato da allora/.test(await panel(page)), "V2-01: dopo Ricomincia manca la distinzione tra traguardo e codice attuale");

    // Ricomincia e navigazione durante una richiesta: nessun esito, nessun pulsante bloccato.
    await page.fill("#code", ciao.solution);
    await page.click("#verify"); await pg.wait(3);
    await page.click("#reset"); await page.click("#reset");
    check(await page.locator("#verify").isEnabled(), "V2-01: Verifica bloccato dopo Ricomincia durante la richiesta");
    await page.fill("#code", ciao.solution);
    await page.evaluate(k => { const s = JSON.parse(localStorage.getItem(k)); delete s.done.ciao; delete s.ok.ciao; localStorage.setItem(k, JSON.stringify(s)); }, KEY);
    await page.reload(); await page.waitForSelector("#code");
    await page.click("#verify"); await pg.wait(4);
    await page.goto(URL + "#ripasso"); await page.waitForTimeout(50);
    await pg.ok(ciao.out); await page.waitForTimeout(150);
    check(!(await stored(page)).done?.ciao, "V2-01: esito accettato dopo aver cambiato pagina");
    check(!page.errors.length, "errori JavaScript:", page.errors);
    await page.close();
  });

  // V2-02: i completamenti della versione precedente non risultano verificati.
  await block("V2-02", async () => {
    const bob = ciao.solution.replace('"Ada"', '"Bob"');
    const { page, pg } = await fresh(browser, { code: { ciao: bob }, done: { ciao: 1 }, step: {} });
    await open(page, "lezione-ciao");
    const prog = await page.locator("#progtxt").innerText();
    check(/^0 di \d+ esercizi completati · 1 da riverificare$/.test(prog), "V2-02: contatore", prog);
    check(await page.locator('nav a[href="#lezione-ciao"] .dot.old').count() == 1, "V2-02: manca il segno da riverificare nell'indice");
    check(/versione precedente/.test(await panel(page)), "V2-02: il pannello non segnala il completamento precedente");
    check((await page.inputValue("#code")) == bob, "V2-02: codice salvato perso");
    // Riverificato con il codice giusto, diventa verificato.
    await page.fill("#code", ciao.solution);
    await page.click("#verify"); await pg.wait(); await pg.ok(ciao.out); await page.waitForSelector("#panel .win");
    check(/^1 di \d+ esercizi completati$/.test(await page.locator("#progtxt").innerText()), "V2-02: dopo la riverifica il contatore non sale");

    // Esporta (schema 3) e reimporta: nessuna perdita, il completamento resta verificato.
    const [dl] = await Promise.all([page.waitForEvent("download"), page.click("#exp")]);
    const file = await dl.path(), data = JSON.parse(require("fs").readFileSync(file, "utf8"));
    check(data.schema == 3 && data.ok?.ciao?.v == 2, "V2-02: esportazione senza verifica", JSON.stringify(data.ok));
    await page.evaluate(k => localStorage.removeItem(k), KEY); await page.reload();
    await page.setInputFiles("#impf", file); await page.waitForTimeout(200);
    check(/^1 di \d+ esercizi completati$/.test(await page.locator("#progtxt").innerText()), "V2-02: reimportando un file recente si perde la verifica");
    // Un file dello schema 2 porta i traguardi, ma da riverificare.
    const old = { app: "rusting", schema: 2, code: { ciao: bob }, done: { ciao: 1, variabili: 1 }, step: {}, quiz: {}, rev: {} };
    require("fs").writeFileSync(file, JSON.stringify(old));
    await page.setInputFiles("#impf", file); await page.waitForTimeout(200);
    check(/· 2 da riverificare$/.test(await page.locator("#progtxt").innerText()), "V2-02: import schema 2", await page.locator("#progtxt").innerText());
    check(!page.errors.length, "errori JavaScript:", page.errors);
    await page.close();
  });

  // V2-03 e V2-04: opzioni mescolate per tentativo e calendario del ripasso.
  await block("V2-03/V2-04", async () => {
    const { page } = await fresh(browser, null);
    const lid = Object.keys(QUIZ).find(k => QUIZ[k].some(q => q.kind == "output"));
    const k = QUIZ[lid].findIndex(q => q.kind == "output"), q = QUIZ[lid][k], qid = lid + "-" + (k + 1);
    await open(page, "lezione-" + lid);
    const card = page.locator(`.qz[data-q="${qid}"]`);
    const orders = new Set();
    let firstOrder = await card.locator(".qo").evaluateAll(b => b.map(x => x.dataset.o).join());
    orders.add(firstOrder);
    // Risposta giusta: marcata giusta anche con l'ordine mescolato.
    await card.locator(`.qo[data-o="${q.answer}"]`).click();
    check(/Giusto/.test(await card.innerText()), "V2-03: risposta giusta non riconosciuta dopo il mescolamento");
    let s = await stored(page);
    check(JSON.stringify(s.rev[qid]) == JSON.stringify({ b: 0, due: "2026-12-13" }), "V2-04: prima risposta giusta non fissata a domani", JSON.stringify(s.rev[qid]));
    await page.reload(); await page.waitForSelector(`.qz[data-q="${qid}"]`);
    check((await card.locator(".qo").evaluateAll(b => b.map(x => x.dataset.o).join())) == firstOrder, "V2-03: l'ordine cambia ricaricando una risposta già data");
    for (let t = 0; t < 5; t++) {
      await card.locator(".qretry").click();
      orders.add(await card.locator(".qo").evaluateAll(b => b.map(x => x.dataset.o).join()));
      await card.locator(".qo").first().click();
    }
    check(orders.size > 1, "V2-03: l'ordine delle opzioni non cambia tra un tentativo e l'altro");
    s = await stored(page);
    check(JSON.stringify(s.rev[qid]) == JSON.stringify({ b: 0, due: "2026-12-13" }), "V2-04: i nuovi tentativi in lezione hanno cambiato il calendario");

    // Ripasso anticipato: una risposta giusta non sposta il calendario.
    await open(page, "ripasso");
    await page.click("#early");
    await page.locator(`#rev .qo[data-o="${q.answer}"]`).click();
    s = await stored(page);
    check(JSON.stringify(s.rev[qid]) == JSON.stringify({ b: 0, due: "2026-12-13" }), "V2-04: il ripasso anticipato ha promosso la domanda", JSON.stringify(s.rev[qid]));
    // Ripasso dovuto: il giorno dopo una risposta giusta va a +2 giorni.
    await page.clock.setFixedTime(new Date("2026-12-13T10:00:00"));
    await open(page, "ripasso");
    await page.locator(`#rev .qo[data-o="${q.answer}"]`).click();
    s = await stored(page);
    check(JSON.stringify(s.rev[qid]) == JSON.stringify({ b: 1, due: "2026-12-15" }), "V2-04: ripasso dovuto giusto", JSON.stringify(s.rev[qid]));
    // Import durante una sessione di ripasso: la sessione riparte dai dati importati.
    await page.evaluate(([k, id]) => { const s = JSON.parse(localStorage.getItem(k)); s.rev[id].due = "2026-12-13"; localStorage.setItem(k, JSON.stringify(s)); }, [KEY, qid]);
    await open(page, "ripasso");
    check(await page.locator("#rev .qz").count() == 1, "V2-04: domanda dovuta non proposta");
    const file = path.join(require("os").tmpdir(), "rusting-vuoto.json");
    require("fs").writeFileSync(file, JSON.stringify({ app: "rusting", schema: 3, done: {}, code: {}, quiz: {}, rev: {} }));
    await page.setInputFiles("#impf", file); await page.waitForTimeout(200);
    check(await page.locator("#rev .qz").count() == 0, "V2-04: dopo l'import il ripasso mostra ancora la vecchia sessione");
    check(!page.errors.length, "errori JavaScript:", page.errors);
    await page.close();
  });

  // V2-08 e V2-09: link al Playground con i test, avviso del servizio esterno, annullare un import.
  await block("V2-08/V2-09", async () => {
    const PRACTICE = require("./practice.js"), p = PRACTICE.find(x => x.id == "secondo");
    const { page, pg } = await fresh(browser, { code: { ciao: ciao.solution }, done: {}, step: {} });
    await open(page, "allenamento-secondo");
    const href = decodeURIComponent(await page.getAttribute("#playlink", "href"));
    check(href.includes("mod tests") && /con i test/.test(await page.locator("#playlink").innerText()), "V2-08: il link al Playground non include i test");
    check(/play\.rust-lang\.org/.test(await page.locator(".ext").innerText()), "V2-08: manca l'avviso del servizio esterno");
    // Un test rinominato non viene eseguito: l'esercizio non passa e il pannello lo dice.
    await page.fill("#code", p.solution);
    await page.click("#verify"); await pg.wait();
    const names = [...p.tests.matchAll(/fn (\w+)\(/g)].map(m => m[1]).slice(1);
    const lines = names.map(n => `test tests::${n} ... ok`).join("\n");
    await pg.ok("\nrunning " + names.length + " tests\n" + lines + "\n\ntest result: ok. " + names.length + " passed; 0 failed; 0 ignored; 0 measured; 0 filtered out\n");
    await page.waitForFunction(() => !document.querySelector("#panel h3.wait"));
    check(/Test non eseguiti/.test(await panel(page)) && !(await stored(page)).done?.["pratica-secondo"], "V2-06: un test mancante non viene segnalato o l'esercizio passa");
    // Import e annullamento: si torna esattamente ai progressi di prima.
    const before = await stored(page);
    const file = path.join(require("os").tmpdir(), "rusting-altro.json");
    require("fs").writeFileSync(file, JSON.stringify({ app: "rusting", schema: 3, code: {}, done: { variabili: 1 }, step: {}, quiz: {}, rev: {} }));
    await page.setInputFiles("#impf", file); await page.waitForSelector("#undoimp");
    check(!(await stored(page)).code?.ciao, "V2-09: l'import non ha sostituito i progressi");
    await page.click("#undoimp"); await page.waitForTimeout(100);
    check(JSON.stringify((await stored(page)).code) == JSON.stringify(before.code) && !(await page.locator("#undoimp").count()), "V2-09: annullare l'import non ripristina i progressi");
    check(!page.errors.length, "errori JavaScript:", page.errors);
    await page.close();
  });

  // Frammenti della teoria: output atteso, errore spiegato, link al Playground; nessuna richiesta al caricamento.
  await block("frammenti", async () => {
    const { page, pg } = await fresh(browser, null);
    await open(page, "lezione-variabili");
    const nsnip = await page.locator(".theory pre.snip").count();
    check(nsnip > 3 && await page.locator(".theory .snipfoot").count() == nsnip, "frammenti: manca il riquadro sotto qualche frammento");
    const err = page.locator(".theory .snipres.err").first();
    check(/errore E0384/.test(await err.innerText()) && /immutabile/.test(await err.innerText()), "frammenti: errore atteso senza codice o spiegazione", await err.innerText());
    check(/error_codes\/E0384\.html$/.test(await err.locator("a").getAttribute("href")), "frammenti: manca il link alla scheda dell'errore");
    // Output su più righe, visibile solo aprendo il riquadro.
    const blocco = page.locator(".theory pre.snip", { hasText: "dentro:" }).locator("xpath=following-sibling::div[1]");
    const term = blocco.locator(".term");
    check(!(await term.isVisible()), "frammenti: l'output atteso è visibile prima di aprirlo");
    await blocco.locator("summary").click();
    check((await term.innerText()).includes("dentro: 10\nfuori: 5\ny: 10"), "frammenti: output su più righe", await term.innerText());
    // Link al Playground: il frammento senza main viene messo dentro fn main, come in test.js.
    const href = new (require("url").URL)(await page.locator(".theory .snipplay").first().getAttribute("href"));
    const prog = href.searchParams.get("code");
    check(prog.startsWith("fn main() {\n    let x = 5;") && prog.trim().endsWith("}") && href.searchParams.get("edition") == "2024", "frammenti: programma del Playground", prog);
    // Escaping: un output con virgolette e < resta testo.
    await open(page, "lezione-errori");
    await page.locator(".theory details.deep summary").first().click();
    const deep = page.locator(".theory details.deep").first();
    await deep.locator("details.snipres summary").click();
    check((await deep.locator(".term").innerText()).includes('Err("errore: invalid digit found in string")'), "frammenti: output con virgolette", await deep.locator(".term").innerText());
    await open(page, "lezione-generics");
    check(pg.count() == 0, "frammenti: richieste al Playground al caricamento della pagina");
    check(!page.errors.length, "errori JavaScript:", page.errors);
    await page.close();
  });

  // Prove a piccoli passi: chiavi proprie, contatore, passaggio alla prova successiva.
  await block("prove", async () => {
    const v = LESSONS.find(l => l.id == "variabili"), d = v.drills[0];
    const { page, pg } = await fresh(browser, null);
    await open(page, "lezione-variabili");
    const tot = +(await page.locator("#progtxt").innerText()).match(/di (\d+)/)[1];
    check(tot == LESSONS.reduce((a, l) => a + 1 + (l.drills || []).length, 0) + 32, "prove: il totale degli esercizi non conta le prove", tot);
    check((await page.inputValue("#code")) == d.starter && /Una variabile che cambia/.test(await page.locator(".acth").innerText()), "prove: la prima prova non è aperta");
    await page.fill("#code", d.solution);
    await page.click("#verify"); await pg.wait(); await pg.ok(d.out); await page.waitForSelector("#panel .win");
    const st = await stored(page);
    check(st.done["variabili.mut"] === 1 && st.ok["variabili.mut"]?.v == 2 && !st.done.variabili, "prove: completamento registrato sulla chiave sbagliata", JSON.stringify(st.done));
    check(/fatto/.test(await page.locator('[data-act="0"]').innerText()), "prove: la scheda non segna la prova fatta");
    await page.click("#next");
    check((await page.inputValue("#code")) == v.drills[1].starter && await page.locator('[data-act="1"][aria-selected="true"]').count() == 1, "prove: il pulsante avanti non apre la prova successiva");
    // Riquadro «Da sapere» nell'esercizio con sintassi anticipata.
    await page.click(`[data-act="${v.drills.length}"]`);
    check(/Da sapere/.test(await page.locator(".local").innerText()) && /parse/.test(await page.locator(".local").innerText()), "prove: manca il riquadro Da sapere");
    // Indice della lezione: scorre alla sezione senza cambiare pagina.
    await page.locator("#toc button").nth(2).click();
    check(page.url().endsWith("#lezione-variabili"), "indice: il pulsante ha cambiato l'indirizzo");
    // Glossario: il termine si apre e si chiude.
    const g = page.locator(".theory .glt").first();
    check(!(await page.locator(".theory .gld").first().isVisible()), "glossario: definizione aperta all'inizio");
    await g.click();
    check(await page.locator(".theory .gld").first().isVisible() && (await g.getAttribute("aria-expanded")) == "true", "glossario: la definizione non si apre");
    await open(page, "glossario");
    check(await page.locator(".glos dt").count() > 20, "glossario: pagina vuota");
    // Domanda «perché» e panoramica di un progetto.
    await open(page, "lezione-funzioni");
    check(await page.locator(".qq", { hasText: "Perché?" }).count() >= 1, "perché: domanda non mostrata");
    await open(page, "progetto-json");
    check(await page.locator("details.overview[open]").count() == 1, "panoramica: non aperta al primo passo");
    check(!page.errors.length, "errori JavaScript:", page.errors);
    await page.close();
  });

  // Sincronizzazione: due dispositivi e un GitHub simulato in memoria.
  await block("sincronizzazione", async () => {
    const TOKEN = "ghp_prova123";
    const gists = new Map(), log = [];
    const fake = async page => page.route("https://api.github.com/**", async route => {
      const req = route.request(), u = new (require("url").URL)(req.url()), m = req.method();
      log.push(m + " " + u.pathname);
      const send = (status, body, headers = {}) => route.fulfill({ status, contentType: "application/json", headers: { "access-control-allow-origin": "*", ...headers }, body: JSON.stringify(body) });
      if (req.headers()["authorization"] != "Bearer " + TOKEN) return send(401, { message: "Bad credentials" });
      if (u.pathname == "/user") return send(200, { login: "studente" }, { "x-oauth-scopes": "gist" });
      if (u.pathname == "/gists" && m == "GET") return send(200, [...gists.values()].map(g => ({ id: g.id, files: { [Object.keys(g.files)[0]]: { filename: Object.keys(g.files)[0] } } })));
      if (u.pathname == "/gists" && m == "POST") { const b = JSON.parse(req.postData()); const g = { id: "g" + (gists.size + 1), public: b.public, files: b.files }; gists.set(g.id, g); return send(201, g); }
      const g = gists.get(u.pathname.split("/")[2]);
      if (!g) return send(404, { message: "Not Found" });
      if (m == "PATCH") { Object.assign(g.files, JSON.parse(req.postData()).files); return send(200, g); }
      return send(200, g);
    });
    const content = () => JSON.parse([...gists.values()][0].files["rust-in-pratica.json"].content);
    const waitFor = async (page, fn, what) => { for (let i = 0; i < 150; i++) { if (await fn()) return; await page.waitForTimeout(40); } throw new Error("attesa scaduta: " + what); };

    // Dispositivo A, con un esercizio superato: senza collegamento non parla con GitHub.
    const A = (await fresh(browser, { done: { ciao: 1 }, ok: { ciao: { v: 2, h: "0123abcd" } }, code: { ciao: "// A" } })).page;
    await fake(A);
    await open(A, "sincronizza");
    check(log.length == 0, "sync: richieste a GitHub senza collegamento", log);
    await A.fill("#synctok", "sbagliato"); await A.click("#syncgo");
    await waitFor(A, async () => /non accetta il token/.test(await A.locator("#syncst").innerText()), "messaggio token rifiutato");
    await A.fill("#synctok", TOKEN); await A.click("#syncgo");
    await waitFor(A, () => gists.size == 1, "creazione del Gist");
    await waitFor(A, async () => /Sincronizzato/.test(await A.locator("#syncst").innerText()), "esito su A");
    const g = [...gists.values()][0];
    check(g.public === false, "sync: il Gist non è segreto");
    check(content().done.ciao === 1 && content().code.ciao == "// A", "sync: il Gist non contiene i progressi di A");
    check(!JSON.stringify(g).includes(TOKEN), "sync: il token è finito nel Gist");
    check(!JSON.stringify(await stored(A)).includes(TOKEN), "sync: il token è finito nei progressi esportabili");

    // Dispositivo B, vuoto: collegandosi trova il Gist e riceve i progressi.
    const B = (await fresh(browser, null)).page;
    await fake(B);
    await open(B, "sincronizza");
    await B.fill("#synctok", TOKEN); await B.click("#syncgo");
    await waitFor(B, async () => (await stored(B)).done && (await stored(B)).done.ciao === 1, "progressi arrivati su B");
    check(gists.size == 1, "sync: B ha creato un secondo Gist");
    check(/1 di \d+ esercizi/.test(await B.locator("#progtxt").innerText()), "sync: la barra di B non conta l'esercizio di A");

    // B scrive codice: dopo pochi secondi finisce nel Gist; A lo riceve con «Sincronizza ora».
    await open(B, "lezione-variabili");
    await B.locator("#code").fill("// scritto su B");
    await waitFor(B, () => Object.values(content().code).includes("// scritto su B"), "codice di B nel Gist");
    await open(A, "sincronizza");
    await waitFor(A, async () => await A.locator("#syncnow").isEnabled(), "pagina collegata");
    await A.click("#syncnow");
    await waitFor(A, async () => Object.values((await stored(A)).code || {}).includes("// scritto su B"), "codice di B arrivato su A");
    check((await stored(A)).code.ciao == "// A", "sync: A ha perso il suo codice");

    // Scollegare toglie il token e lascia i progressi.
    await A.click("#syncoff");
    check(await A.evaluate(k => localStorage.getItem(k + "-sync"), KEY) === null, "sync: il token resta dopo Scollega");
    check((await stored(A)).done.ciao === 1, "sync: Scollega ha cancellato i progressi");
    check(!A.errors.length && !B.errors.length, "errori JavaScript:", A.errors, B.errors);
    await A.close(); await B.close();
  });

  // Mobile: niente sporge dalla colonna, in nessuna pagina. La pagina taglia ciò
  // che esce (overflow-x: clip), quindi non basta guardare scrollWidth: si cercano
  // gli elementi che escono dallo schermo senza un contenitore che scorre.
  await block("mobile", async () => {
    const { page } = await fresh(browser, null, { viewport: { width: 390, height: 844 } });
    await open(page, "lezione-ciao");
    const hashes = [...new Set(await page.$$eval('a[href^="#"]', as => as.map(a => a.getAttribute("href").slice(1)).filter(h => h)))];
    check(hashes.length > 30, "mobile: poche pagine trovate", hashes.length);
    for (const h of hashes) {
      await open(page, h);
      await page.$$eval("#main details", ds => ds.forEach(d => d.open = true));
      const out = await page.evaluate(() => {
        const W = document.documentElement.clientWidth, bad = [];
        const scrolls = el => { for (let p = el.parentElement; p && p != document.body; p = p.parentElement) { const o = getComputedStyle(p).overflowX; if (o == "auto" || o == "scroll" || o == "hidden") return true; } return false; };
        for (const el of document.querySelectorAll("#main *")) {
          const r = el.getBoundingClientRect();
          if (r.width && r.right > W + 1 && !scrolls(el)) bad.push(el.tagName.toLowerCase() + "." + el.className + " → " + Math.round(r.right));
        }
        return { w: document.documentElement.scrollWidth, bad: bad.slice(0, 3) };
      });
      check(out.w <= 390 && !out.bad.length, "mobile:", h, "sporge", out.w, out.bad);
    }
    await page.close();
  });

  await browser.close();
  console.log(failures ? `${failures} errori` : "OK: interfaccia");
  process.exitCode = failures ? 1 : 0;
})().catch(e => { console.error(e); process.exitCode = 1; });
