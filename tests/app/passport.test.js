"use strict";
/* Pasaporte: nombre y fecha de cada sello, portada con datos del alumno y bitacora de vuelo.
   Tambien comprueba que el pase de abordar de Inicio muestra la siguiente parada. */
const test = require("node:test");
const assert = require("node:assert");
const { loadApp } = require("../helpers/load-app");

function setup() {
  const a = loadApp(); const w = a.w;
  a.loginStudent("u1", "Ana", "G1");
  return { a, w, d: w.document };
}

test("Cada nivel tiene nombre de sello y frase; la ruta sale de Neza", () => {
  const { w } = setup();
  assert.strictEqual(w.LEVELS.length, 6);
  w.LEVELS.forEach((l) => {
    assert.ok(l.stamp && l.blurb, "falta stamp/blurb en " + l.code);
    assert.strictEqual(w.levelStamp(l.code), l.stamp);
  });
  assert.strictEqual(w.LEVELS[0].stamp, "Neza Departures");
  assert.strictEqual(new Set(w.LEVELS.map((l) => l.stamp)).size, 6, "nombres distintos");
  assert.strictEqual(w.levelStamp("ZZ"), "");
});

test("Fechas: se leen sin correr el dia y el sello toma la ultima leccion del nivel", () => {
  const { w } = setup();
  assert.strictEqual(w.fmtPassDate("2026-12-10"), "Dec 10");
  assert.strictEqual(w.fmtPassDate("2026-01-05", true), "Jan 5, 2026");
  assert.strictEqual(w.fmtPassDate("basura"), "");
  assert.strictEqual(w.fmtPassDate(null), "");
  w.state.lessonDates = { "A1-0": "2026-11-02", "A1-1": "2026-11-09", "A2-0": "2026-11-20" };
  assert.strictEqual(w.stampDate("A1"), "2026-11-09");
  assert.strictEqual(w.stampDate("B1"), "");
});

test("Progreso: sellos con nombre y fecha, portada y bitacora ordenada", () => {
  const { a, w, d } = setup();
  w.state.stamps = ["A1"]; w.state.currentLevelIndex = 1;
  w.state.completedLessons = ["A1-0", "A1-1", "A2-0"];
  w.state.lessonDates = { "A1-0": "2026-11-02", "A1-1": "2026-11-09", "A2-0": "2026-11-20", "X9-9": "2026-11-30", "A1-7": "2026-11-30" };
  w.state.activeDays = ["2026-11-09", "2026-11-02", "2026-11-20"];
  w.state.profile.name = "Ana <b>Lopez</b>";
  w.renderProgress();

  const items = [...d.querySelectorAll("#passport-stamps .pp-item")];
  assert.strictEqual(items.length, 6);
  assert.match(items[0].className, /earned/);
  assert.strictEqual(items[0].querySelector(".pp-place").textContent, "Neza Departures");
  assert.strictEqual(items[0].querySelector(".pp-date").textContent, "Nov 9");
  assert.match(items[1].className, /current/);
  assert.strictEqual(items[1].querySelector(".pp-date").textContent, w.LEVELS[1].blurb);
  assert.match(items[2].className, /locked/);
  assert.strictEqual(items[2].querySelector(".pp-date").textContent, "");

  assert.strictEqual(d.getElementById("pp-holder").textContent, "Ana <b>Lopez</b>", "el nombre va como texto, no como HTML");
  assert.strictEqual(d.getElementById("pp-holder").querySelector("b"), null);
  assert.strictEqual(d.getElementById("pp-issued").textContent, "Nov 2, 2026");
  assert.strictEqual(d.getElementById("pp-flights").textContent, "3");
  assert.strictEqual(d.getElementById("pp-days").textContent, "3");

  const log = [...d.querySelectorAll("#flight-log li")];
  assert.strictEqual(log.length, 3, "ids invalidos no se listan");
  assert.strictEqual(log[0].querySelector(".fl-day").textContent, "Nov 20");
  assert.match(log[0].textContent, /A2 · Pantitlán Transfer/);
  assert.strictEqual(log[2].querySelector(".fl-day").textContent, "Nov 2");
  assert.deepStrictEqual(a.errors, []);
});

test("Progreso: sin lecciones la bitacora invita a empezar y el certificado sigue bloqueado", () => {
  const { a, w, d } = setup();
  w.renderProgress();
  assert.strictEqual(d.querySelectorAll("#flight-log li.fl-empty").length, 1);
  assert.strictEqual(d.getElementById("certificate-btn").disabled, true);
  assert.match(d.getElementById("certificate-desc").textContent, /six gates/);
  assert.deepStrictEqual(a.errors, []);
});

test("Certificado: se dibuja con los sellos y sus fechas (lienzo falso)", () => {
  const { a, w, d } = setup();
  w.state.stamps = w.LEVELS.map((l) => l.code);
  w.state.lessonDates = { "A1-1": "2026-11-09", "C2-1": "2026-12-12" };
  const texts = [];
  const ctx = new Proxy({}, {
    get: (t, k) => k === "measureText" ? (s) => ({ width: String(s).length * 7 })
      : k === "fillText" ? (s) => texts.push(String(s)) : (t[k] !== undefined ? t[k] : () => {}),
    set: (t, k, v) => { t[k] = v; return true; }
  });
  d.getElementById("certificate-canvas").getContext = () => ctx;
  w.drawCertificate();
  const all = texts.join("|");
  assert.match(all, /Passport of Completion/);
  assert.match(all, /Neza Departures/);
  assert.match(all, /Global Arrivals/);
  assert.match(all, /Nov 9, 2026/);
  assert.match(all, /Dec 12, 2026/);
  assert.deepStrictEqual(a.errors, []);
});

test("Pase de abordar de Inicio: muestra el origen y la siguiente parada", () => {
  const { a, w, d } = setup();
  w.state.currentLevelIndex = 1;
  w.updateBoardingPass();
  assert.strictEqual(d.getElementById("bp-from").textContent, "Nezahualcóyotl · UTN");
  assert.strictEqual(d.getElementById("bp-stop").textContent, "Pantitlán Transfer");
  assert.deepStrictEqual(a.errors, []);
});
