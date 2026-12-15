"use strict";
/* Pase de abordar: estado del vuelo, ruta A1 -> C2 con avion, insignia de nivel y codigo de barras propio. */
const test = require("node:test");
const assert = require("node:assert");
const { loadApp } = require("../helpers/load-app");
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
/* El despegue usa dos cuadros de animacion: espera a que el avion llegue (hasta 4 s) en vez de un tiempo fijo */
async function planeAt(d, expected) {
  for (let i = 0; i < 80; i++) {
    const v = parseFloat(d.getElementById("bp-plane").style.left);
    if (expected === undefined ? v > 0 : Math.abs(v - expected) < 0.5) return v;
    await sleep(50);
  }
  return parseFloat(d.getElementById("bp-plane").style.left);
}

function boot() {
  const a = loadApp({ native: false });
  a.loginStudent("u1", "Erick Maycon", "901V");
  return a;
}
const txt = (d, id) => d.getElementById(id).textContent;

test("pase: estado, fecha, insignia y ruta con una parada por nivel", async () => {
  const a = boot(), w = a.w, d = w.document;
  w.state.currentLevelIndex = 1; w.state.stamps = ["A1"]; w.state.completedLessons = [];
  w.updateBoardingPass();
  await planeAt(d, 20);
  assert.strictEqual(txt(d, "bp-status-text"), "Now boarding");
  assert.match(d.getElementById("bp-status").className, /is-boarding/);
  assert.match(txt(d, "bp-date"), /^\d{2} [A-Z]{3} \d{4}$/);
  assert.strictEqual(txt(d, "bp-rank"), "A2");
  const stops = [...d.querySelectorAll("#bp-route li")];
  assert.deepStrictEqual(stops.map((l) => l.querySelector(".code").textContent), ["A1", "A2", "B1", "B2", "C1", "C2"]);
  assert.ok(stops[0].classList.contains("done"), "A1 ya tiene sello");
  assert.ok(stops[1].classList.contains("current"), "A2 es la parada actual");
  assert.match(stops[0].title, /stamped/);
  assert.ok(!stops[2].classList.contains("done") && !stops[2].classList.contains("current"));
  assert.strictEqual(parseFloat(d.getElementById("bp-plane").style.left), 20, "el avion esta sobre A2 (1 de 5 tramos)");
  assert.strictEqual(parseFloat(d.getElementById("bp-progress-fill").style.width), 20);
  a.close();
});

test("pase: el avion avanza con las lecciones y el estado cambia a 'In flight' y 'Final approach'", async () => {
  const a = boot(), w = a.w, d = w.document;
  w.state.currentLevelIndex = 1; w.state.stamps = ["A1"];
  const n = w.LESSONS.A2.length;
  w.state.completedLessons = [w.lessonId("A2", 0)];
  w.updateBoardingPass(); await planeAt(d);
  assert.strictEqual(txt(d, "bp-status-text"), n > 1 ? "In flight" : "Final approach");
  const mid = parseFloat(d.getElementById("bp-plane").style.left);
  assert.ok(mid > 20 && mid < 40, "entre A2 y B1: " + mid);
  w.state.completedLessons = w.LESSONS.A2.map((_, i) => w.lessonId("A2", i));
  w.updateBoardingPass(); await sleep(150);
  assert.strictEqual(txt(d, "bp-status-text"), "Final approach");
  assert.ok(parseFloat(d.getElementById("bp-plane").style.left) < 40, "no llega a B1 hasta tener el sello");
  a.close();
});

test("pase: con todos los sellos el vuelo 'aterriza' y el avion llega a C2", async () => {
  const a = boot(), w = a.w, d = w.document;
  w.state.currentLevelIndex = 5; w.state.stamps = w.LEVELS.map((l) => l.code);
  w.state.completedLessons = [];
  w.LEVELS.forEach((l) => w.LESSONS[l.code].forEach((_, i) => w.state.completedLessons.push(w.lessonId(l.code, i))));
  w.updateBoardingPass(); await planeAt(d, 100);
  assert.strictEqual(txt(d, "bp-status-text"), "Landed");
  assert.match(d.getElementById("bp-status").className, /is-landed/);
  assert.strictEqual(d.querySelectorAll("#bp-route li.done").length, 6);
  assert.strictEqual(d.querySelectorAll("#bp-route li.current").length, 0);
  assert.strictEqual(parseFloat(d.getElementById("bp-plane").style.left), 100);
  a.close();
});

test("pase: codigo de barras propio por pasajero y puerta, y no se repinta si nada cambia", async () => {
  const a = boot(), w = a.w, d = w.document;
  w.state.currentLevelIndex = 0; w.state.stamps = []; w.state.completedLessons = [];
  w.state.profile.name = "Erick Maycon";
  w.updateBoardingPass(); await sleep(20);
  const bc = d.getElementById("bp-barcode");
  const first = bc.innerHTML;
  assert.match(first, /<svg[^>]*viewBox/);
  assert.ok(bc.querySelectorAll("rect").length >= 15);
  const node = bc.firstElementChild;
  w.updateBoardingPass(); await sleep(20);
  assert.strictEqual(bc.firstElementChild, node, "mismo nodo si no cambia nada");
  w.state.profile.name = "Ana Paz";
  w.updateBoardingPass(); await sleep(20);
  assert.notStrictEqual(bc.innerHTML, first, "otro pasajero, otro codigo");
  const route = d.getElementById("bp-route"); const rn = route.firstElementChild;
  w.updateBoardingPass();
  assert.strictEqual(route.firstElementChild, rn, "la ruta tampoco se reconstruye sin cambios");
  assert.ok(d.getElementById("boarding-pass").classList.contains("bp-in"), "marca la entrada animada una sola vez");
  assert.deepStrictEqual(a.errors.filter((e) => !/scrollIntoView/.test(e)), []);
  a.close();
});

test("pase: cielo segun la hora, bitacora, asiento propio y arco del avion", async () => {
  const a = boot(), w = a.w, d = w.document;
  const pass = d.getElementById("boarding-pass");
  w.state.currentLevelIndex = 1; w.state.stamps = ["A1"]; w.state.profile.name = "Erick Maycon";
  w.state.completedLessons = [w.lessonId("A1", 0), w.lessonId("A1", 1), w.lessonId("A2", 0)];
  w.updateBoardingPass(); await sleep(30);
  assert.match(pass.getAttribute("data-tod"), /^(dawn|day|dusk|night)$/);
  assert.deepStrictEqual([5, 7, 8, 16, 17, 19, 20, 4].map(w.bpTod), ["dawn", "dawn", "day", "day", "dusk", "dusk", "night", "night"]);
  assert.strictEqual(txt(d, "bp-log-stamps"), "1/6");
  assert.strictEqual(txt(d, "bp-log-lessons"), "3");
  assert.strictEqual(txt(d, "bp-log-miles"), "360");
  assert.match(txt(d, "bp-seat"), /^Seat \d{1,2}[A-F]$/);
  const seat = txt(d, "bp-seat");
  w.state.profile.name = "Ana Paz"; w.updateBoardingPass();
  assert.strictEqual(w.bpSeat("Erick Maycon"), seat.replace("Seat ", ""), "el asiento depende solo del nombre");
  /* el avion va sobre el arco: extremos abajo, cima a mitad de ruta */
  assert.strictEqual(w.bpArcY(0), 56); assert.strictEqual(w.bpArcY(1), 56); assert.strictEqual(w.bpArcY(0.5), 24);
  assert.ok(w.bpArcAngle(0.1, 300) < 0 && w.bpArcAngle(0.9, 300) > 0 && Math.abs(w.bpArcAngle(0.5, 300)) < 1e-9);
  const stops = [...d.querySelectorAll("#bp-route li")];
  assert.strictEqual(stops.length, 6);
  assert.ok(stops.every((li) => li.querySelector(".nm").textContent.length > 0), "cada parada lleva el nombre de su sello");
  assert.strictEqual(parseFloat(stops[5].style.left), 100);
  assert.strictEqual(parseFloat(stops[5].style.top), 56 - 14);
  assert.strictEqual(parseFloat(d.getElementById("bp-plane").style.top).toFixed(1), w.bpArcY(0.2 + 0.2 * (1 / w.LESSONS.A2.length)).toFixed(1));
  assert.deepStrictEqual(a.errors.filter((e) => !/scrollIntoView/.test(e)), []);
  a.close();
});
