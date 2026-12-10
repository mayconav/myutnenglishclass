"use strict";
/* Skye no debe quedarse desactualizada: el prompt de api/chat.js se compara con el codigo real de la app.
   Si agregas una seccion, un juego, cambias un valor de XP o los rangos, esta prueba falla y te dice que
   actualices el bloque "APP FACTS" de SYSTEM en api/chat.js. */
const test = require("node:test");
const assert = require("node:assert");
const fs = require("node:fs");
const path = require("node:path");
const { SYSTEM } = require("../../api/chat.js");

const ROOT = path.resolve(__dirname, "..", "..");
const read = (rel) => fs.readFileSync(path.join(ROOT, rel), "utf8");
const FIX = " -> actualiza el bloque APP FACTS en api/chat.js";

function num(file, name) {
  const m = read(file).match(new RegExp("\\b" + name + "\\s*=\\s*(\\d+)"));
  assert.ok(m, `no encontre ${name} en ${file} (si lo renombraste, ajusta esta prueba)`);
  return Number(m[1]);
}
const has = (needle, why) => assert.ok(SYSTEM.includes(needle), `Skye no menciona "${needle}" (${why})${FIX}`);

test("las pestañas del menu principal estan en el prompt", () => {
  const labels = [...read("index.html").matchAll(/<span class="bn-label">([^<]+)<\/span>/g)].map((m) => m[1].trim());
  assert.ok(labels.length >= 4, "no pude leer el menu inferior de index.html");
  labels.forEach((l) => has(l, "pestaña del menu"));
});

test("todos los juegos de la pestaña Games estan en el prompt", () => {
  const games = [...read("partials/juegos.html").matchAll(/<h2>(Verb [^<]+)<\/h2>/g)].map((m) => m[1].trim());
  assert.ok(games.length >= 4, "no pude leer los juegos de partials/juegos.html");
  games.forEach((g) => has(g, "juego"));
});

test("los valores de XP del prompt coinciden con el codigo", () => {
  const xp = {
    "leccion nueva": num("js/app/rewards.js", "XP_LESSON"),
    "sello de nivel": num("js/app/rewards.js", "XP_STAMP"),
    "bono de meta diaria": num("js/app/home-dashboard.js", "DAILY_BONUS_XP"),
    "linea de bingo": num("js/app/bingo.js", "BINGO_XP_PER_WIN"),
    "memoria": num("js/app/memory.js", "MM_XP"),
    "memoria (con muchos errores)": num("js/app/memory.js", "MM_XP_LOW"),
    "crucigrama": num("js/app/puzzles.js", "CW_XP"),
    "crucigrama (con pistas)": num("js/app/puzzles.js", "CW_XP_HINTS"),
    "sopa de letras": num("js/app/puzzles.js", "WS_XP"),
    "sopa de letras (con pistas)": num("js/app/puzzles.js", "WS_XP_HINTS")
  };
  for (const [what, n] of Object.entries(xp)) has(`+${n} XP`, "XP de " + what);
});

test("meta diaria, repaso y XP por rango coinciden con el codigo", () => {
  has(`${num("js/app/home-dashboard.js", "DAILY_GOAL")} different activities`, "meta diaria");
  has(`first ${num("js/app/verb-review.js", "XP_ROUNDS_PER_DAY")} rounds`, "rondas de Verb Review con XP");
  has(`every ${num("js/app/rewards.js", "XP_PER_RANK")} XP`, "XP por rango");
});

test("todos los rangos estan en el prompt, en orden", () => {
  const m = read("js/app/rewards.js").match(/var RANKS = \[([^\]]+)\]/);
  assert.ok(m, "no encontre RANKS en js/app/rewards.js");
  const ranks = [...m[1].matchAll(/"([^"]+)"/g)].map((x) => x[1]);
  ranks.forEach((r) => has(r, "rango"));
  const at = ranks.map((r) => SYSTEM.indexOf(r));
  assert.deepStrictEqual(at, [...at].sort((a, b) => a - b), "los rangos deben ir en el mismo orden que en la app");
});

test("el prompt cubre las preguntas sugeridas del chat", () => {
  const chips = [...read("js/app/chat.js").matchAll(/\["([^\]]+)"\]\.forEach/g)];
  assert.ok(chips.length, "no encontre los botones sugeridos en chat.js");
  assert.ok(/XP/.test(SYSTEM) && /bingo/i.test(SYSTEM), "'How do I earn XP?' y 'How does bingo work?' necesitan datos en el prompt");
});
