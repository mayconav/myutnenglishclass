"use strict";
/* Recorrido de bienvenida con Skye: solo cuentas nuevas, una vez, se puede saltar, repetir y ver en espanol. */
const test = require("node:test");
const assert = require("node:assert");
const fs = require("fs");
const path = require("path");
const { loadApp, ROOT } = require("../helpers/load-app");
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const read = (p) => fs.readFileSync(path.join(ROOT, p), "utf8");

function boot(tour, before) {
  const a = loadApp({ native: false, beforeScripts: before }); const w = a.w;
  if (tour !== undefined) w.localStorage.setItem("myutn_progress_v2_u1", JSON.stringify({ tour: tour }));
  a.loginStudent("u1", "Ana Perez", "G1");
  return a;
}
const card = (w) => w.document.querySelector(".tour-card");
const next = (w) => w.document.querySelector(".tour-next").click();
const saved = (w) => JSON.parse(w.localStorage.getItem("myutn_progress_v2_u1"));

test("cuenta nueva (tour pending): Skye abre el recorrido sola, en ingles, con Skip a la vista", async () => {
  const a = boot("pending"), w = a.w;
  assert.strictEqual(card(w), null, "no tapa la pantalla al instante");
  await sleep(900);
  assert.ok(card(w));
  assert.match(card(w).textContent, /Welcome aboard/);
  assert.match(card(w).textContent, /1 \/ 6/);
  assert.ok(w.document.querySelector(".tour-skip"));
  assert.strictEqual(card(w).getAttribute("role"), "dialog");
  assert.ok(w.UTNTour.isRunning());
  assert.deepStrictEqual(a.errors, []);
});

test("cuenta anterior (sin marca) y visitantes: no se abre sola; el estado queda vacio", async () => {
  const a = boot(), w = a.w;
  await sleep(900);
  assert.strictEqual(card(w), null);
  assert.strictEqual(w.state.tour, "");
  const g = loadApp({ native: false }); await sleep(900);
  assert.strictEqual(g.w.document.querySelector(".tour-card"), null, "un visitante sin cuenta no lo ve");
});

test("Skip: queda como hecho, sin XP, se guarda y no vuelve a salir", async () => {
  const a = boot("pending"), w = a.w;
  await sleep(900);
  const xp = w.state.skillsXP;
  w.document.querySelector(".tour-skip").click();
  assert.strictEqual(card(w), null);
  assert.strictEqual(w.state.tour, "done"); assert.strictEqual(saved(w).tour, "done");
  assert.strictEqual(w.state.skillsXP, xp, "saltarlo no da XP");
  w.__UTN_APP_RELOAD__(); await sleep(900);
  assert.strictEqual(card(w), null, "no vuelve a salir");
});

test("Esc tambien lo salta", async () => {
  const a = boot("pending"), w = a.w;
  await sleep(900);
  w.document.dispatchEvent(new w.KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
  assert.strictEqual(card(w), null); assert.strictEqual(w.state.tour, "done");
});

test("recorrido completo: 6 pasos, Back funciona, +10 XP una sola vez y la ultima accion abre la primera leccion", async () => {
  const a = boot("pending"), w = a.w;
  await sleep(900);
  const xp = w.state.skillsXP;
  const titles = [];
  for (let i = 0; i < 5; i++) { titles.push(card(w).querySelector(".tour-title").textContent); next(w); }
  assert.deepStrictEqual(titles, ["Welcome aboard!", "Learn", "Games", "Progress", "I'm always here"]);
  assert.match(card(w).textContent, /Ready for takeoff/);
  assert.strictEqual(card(w).querySelector(".tour-back"), null, "en el ultimo paso no hay Back, solo despegar o mas tarde");
  next(w); // Start your first lesson
  assert.strictEqual(card(w), null);
  assert.strictEqual(w.state.skillsXP, xp + 10);
  assert.strictEqual(w.state.tour, "done"); assert.strictEqual(saved(w).tour, "done");
  assert.strictEqual(w.document.querySelector(".view:not([hidden])").dataset.view, "leccion");
  assert.deepStrictEqual(a.errors, []);
});

test("Back regresa un paso", async () => {
  const a = boot("pending"), w = a.w;
  await sleep(900);
  next(w); next(w);
  assert.match(card(w).textContent, /Games/);
  w.document.querySelector(".tour-back").click();
  assert.match(card(w).textContent, /Learn/);
  w.document.querySelector(".tour-skip").click();
});

test("'Ver en español' traduce el paso, se recuerda y se puede volver al ingles", async () => {
  const a = boot("pending"), w = a.w;
  await sleep(900);
  w.document.querySelector(".tour-lang").click();
  assert.match(card(w).textContent, /Bienvenido a bordo/);
  assert.match(card(w).textContent, /Saltar/); assert.match(card(w).textContent, /Siguiente/);
  next(w);
  assert.match(card(w).textContent, /Seis niveles/, "el siguiente paso sigue en espanol");
  w.document.querySelector(".tour-lang").click();
  assert.match(card(w).textContent, /Six levels/);
  w.document.querySelector(".tour-skip").click();
});

test("repetirlo desde el perfil: funciona para cuentas anteriores y no regala XP", async () => {
  const a = boot(), w = a.w;
  await sleep(300);
  const btn = w.document.getElementById("profile-tour"); assert.ok(btn);
  w.document.getElementById("profile-modal").hidden = false;
  btn.click();
  assert.ok(card(w)); assert.strictEqual(w.document.getElementById("profile-modal").hidden, true);
  const xp = w.state.skillsXP;
  for (let i = 0; i < 6; i++) next(w);
  assert.strictEqual(card(w), null);
  assert.strictEqual(w.state.skillsXP, xp, "repetirlo no da XP");
  assert.strictEqual(w.state.tour, "", "no cambia la marca de una cuenta que no la tenia");
});

test("estructura: el registro marca la cuenta como nueva, y los destinos del recorrido existen", () => {
  assert.match(read("js/auth.js"), /tour:\s*"pending"/);
  const html = read("index.html"), chat = read("js/app/chat.js"), tour = read("js/app/tour.js");
  const targets = []; tour.replace(/target:\s*(?:'([^']+)'|"([^"]+)")/g, (_, a, b) => targets.push(a || b));
  assert.ok(targets.length >= 4);
  for (const t of targets) {
    if (t === ".chat-fab") assert.ok(chat.includes('"chat-fab"'), "chat.js crea el boton Help");
    else { const m = /\[data-nav="([a-z]+)"\]/.exec(t); assert.ok(m && html.includes('data-nav="' + m[1] + '"'), "no existe " + t); }
  }
});

/* Skye 3D: copiloto falso que anota lo que le piden */
function fake3D(calls, fail) {
  return (w) => {
    w.WebGLRenderingContext = function () {};
    w.THREE = {};
    w.UTNCopilot3D = { mount: (host) => {
      if (fail) return null;
      const c = (n) => (...a) => calls.push([n, ...a]);
      return { setMood: c("mood"), react: c("react"), talk: c("talk"), glance: c("glance"), setActive: c("active"), setCompact: c("compact"), reading() {}, scroll() {}, poke() {} };
    } };
  };
}

test("con WebGL: Skye 3D se monta en la tarjeta, saluda, hace un gesto distinto por paso y se apaga al cerrar", async () => {
  const calls = [];
  const a = boot("pending", fake3D(calls)), w = a.w;
  await sleep(1000);
  const stage = w.document.querySelector(".tour-stage");
  assert.ok(stage.classList.contains("has-avatar"), "el escenario muestra a Skye 3D");
  assert.ok(calls.some((c) => c[0] === "active" && c[1] === true));
  assert.deepStrictEqual(calls.filter((c) => c[0] === "react").map((c) => c[1]), ["wave"]);
  await sleep(1000);
  assert.ok(calls.some((c) => c[0] === "talk" && c[1] >= 1000), "habla mientras se lee el texto");
  next(w); next(w);
  assert.deepStrictEqual(calls.filter((c) => c[0] === "react").map((c) => c[1]), ["wave", "nod", "happy"]);
  assert.ok(w.document.querySelector(".tour-stage"), "el escenario no se vuelve a crear en cada paso");
  w.document.querySelector(".tour-skip").click();
  assert.deepStrictEqual(calls[calls.length - 1], ["active", false], "al cerrar se apaga el dibujo para no gastar bateria");
  assert.strictEqual(card(w), null);
  assert.deepStrictEqual(a.errors, []);
});

test("sin WebGL o si el 3D falla: no queda un hueco vacio, se usa la carita de Skye", async () => {
  const none = boot("pending"), w1 = none.w;
  await sleep(900);
  assert.ok(!w1.document.querySelector(".tour-stage").classList.contains("loading"));
  assert.ok(w1.document.querySelector(".tour-skye"), "carita 2D");
  const calls = [];
  const bad = boot("pending", fake3D(calls, true)), w2 = bad.w;
  await sleep(1000);
  const st = w2.document.querySelector(".tour-stage");
  assert.ok(!st.classList.contains("has-avatar") && !st.classList.contains("loading"));
  assert.ok(w2.document.querySelector(".tour-skye"));
  assert.match(card(w2).textContent, /Welcome aboard/, "el recorrido sigue igual");
  w2.document.querySelector(".tour-skip").click();
});

test("si lo saltan antes de que cargue el 3D, no queda nada corriendo", async () => {
  const calls = [];
  const a = boot("pending", fake3D(calls)), w = a.w;
  await sleep(760);                       // aparece el recorrido; el 3D aun se esta montando
  w.document.querySelector(".tour-skip").click();
  await sleep(300);
  const on = calls.filter((c) => c[0] === "active");
  assert.ok(!on.length || on[on.length - 1][1] === false, "lo que se haya montado queda apagado");
});
