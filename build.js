// Genera index.html da index.src.html inserendo verify.js, prereq.js, logic.js, sim.js, content.js, quiz.js, practice.js, applied.js e outs.json.
//   node build.js          scrive index.html
//   node build.js --check  esce con codice 1 se index.html non è aggiornato
const fs = require("fs");
const mod = f => fs.readFileSync(f, "utf8").replace(/\nif \(typeof module[^\n]*\n?/, "\n");
const outs = fs.readFileSync("outs.json", "utf8").trim().replace(/</g, "\\u003c");
const data = mod("verify.js") + "\n" + mod("prereq.js") + "\n" + mod("logic.js") + "\n" + mod("sim.js") + "\n" + mod("content.js") + "\n" + mod("quiz.js") + "\n" + mod("practice.js") + "\n" + mod("applied.js") + "\nconst OUTS = " + outs + ";\n";
const html = fs.readFileSync("index.src.html", "utf8").replace("/*DATA*/", () => data);

if (process.argv.includes("--check")) {
  const cur = fs.existsSync("index.html") ? fs.readFileSync("index.html", "utf8") : "";
  if (cur !== html) { console.error("index.html non è aggiornato: esegui node build.js"); process.exitCode = 1; }
  else console.log("index.html è aggiornato");
} else {
  fs.writeFileSync("index.html", html);
  console.log("index.html generato");
}
