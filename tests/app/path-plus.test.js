"use strict";
/* Ruta de aprendizaje de la portada: ruta A1-C2 con paradas, niveles etiquetados y sin errores. */
const test = require("node:test");
const assert = require("node:assert");
const { loadApp } = require("../helpers/load-app");

test("learning path: se crea la ruta con seis paradas y los niveles quedan etiquetados", () => {
  const a = loadApp(); const w = a.w;
  w.pathPlus.init(); // en jsdom el documento sigue "loading": se arranca a mano
  const sec = w.document.querySelector(".cefr");
  assert.ok(sec, "existe la seccion .cefr");
  assert.strictEqual(sec.querySelectorAll(".pp-route .pp-stop").length, 6);
  assert.strictEqual(sec.querySelector(".pp-route").getAttribute("aria-hidden"), "true");
  assert.strictEqual(sec.querySelectorAll(".path-band li[data-code]").length, 6);
  assert.ok(sec.querySelector(".pp-route + .path-grid"), "la ruta va justo antes de las tarjetas");
  w.pathPlus.init(); // idempotente (segunda vez)
  assert.strictEqual(sec.querySelectorAll(".pp-route").length, 1);
  assert.deepStrictEqual(a.errors, []);
});

test("learning path: al pasar por un nivel se enciende su parada", () => {
  const a = loadApp(); const w = a.w;
  w.pathPlus.init();
  const li = w.document.querySelector('.path-band li[data-code="B2"]');
  li.dispatchEvent(new w.MouseEvent("pointerover", { bubbles: true }));
  assert.ok(w.document.querySelector('.pp-stop[data-code="B2"]').classList.contains("is-hot"));
  li.dispatchEvent(new w.MouseEvent("pointerout", { bubbles: true }));
  assert.strictEqual(w.document.querySelectorAll(".pp-stop.is-hot").length, 0);
  assert.deepStrictEqual(a.errors, []);
});
