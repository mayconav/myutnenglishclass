"use strict";
/* Portada del alumno, "tu proximo vuelo": agrega fila de vuelo y ruta con escalas sin cambiar ningun texto ni id original. */
const test = require("node:test");
const assert = require("node:assert");
const { loadApp } = require("../helpers/load-app");

test("hero flight: textos e ids originales intactos; fila de vuelo y ruta una sola vez", () => {
  const a = loadApp(); const w = a.w; const d = w.document;
  w.renderHomeDash();
  const ids = ["hd-greeting", "hd-title", "hd-sub", "hd-level-fill", "hd-level-label", "hd-continue", "hd-resume-grammar"];
  const before = ids.map((i) => d.getElementById(i).textContent);
  w.heroFlight.init();
  w.heroFlight.init(); // idempotente
  assert.deepStrictEqual(ids.map((i) => d.getElementById(i).textContent), before);
  assert.strictEqual(d.querySelectorAll(".hs-flight").length, 1);
  assert.strictEqual(d.querySelectorAll(".hs-route").length, 1);
  const sub = d.getElementById("hd-sub").textContent;
  const m = /^([A-C][12]) .*Lesson (\d+) of (\d+)/.exec(sub);
  assert.ok(m, "subtitulo con formato esperado: " + sub);
  assert.strictEqual(d.querySelector(".hs-code").getAttribute("data-v"), m[1] + "-" + (+m[2] < 10 ? "0" : "") + m[2]);
  assert.strictEqual(d.querySelectorAll(".hs-stop").length, +m[3] + 1);
  assert.deepStrictEqual(a.errors, []);
});

test("hero flight: lee el subtitulo y la etiqueta; sin formato (programa terminado) se oculta", () => {
  const a = loadApp(); const w = a.w;
  assert.strictEqual(JSON.stringify(w.heroFlight.parseSub("A2 · Elementary — Lesson 3 of 6")), JSON.stringify({ code: "A2", n: 3, of: 6 }));
  assert.strictEqual(JSON.stringify(w.heroFlight.parseLabel("2 of 6 lessons in A2")), JSON.stringify({ done: 2, of: 6, code: "A2" }));
  assert.strictEqual(w.heroFlight.parseSub("Go back to any level or keep your skills sharp."), null);
});
