"use strict";
/* visual/seed.js corre dentro de la pagina real en Playwright; aqui se comprueba en jsdom que deja la app como se espera
   (alumno con A1 completo, Testing TI abierto, portada de alumno activa) sin errores. */
const test = require("node:test");
const assert = require("node:assert");
const { loadApp } = require("../helpers/load-app");
const seed = require("../../visual/seed");

test("visual/seed.js prepara un alumno con progreso y las pantallas principales se abren sin errores", () => {
  const a = loadApp(); const w = a.w;
  w.eval("(" + seed.toString() + ")(\"dark\")");
  assert.strictEqual(w.document.documentElement.getAttribute("data-theme"), "dark");
  assert.ok(w.document.body.classList.contains("is-student"));
  assert.ok(w.tiUnlocked());
  ["inicio", "niveles", "habilidades", "testingti", "progreso", "bingo", "gramatica"].forEach((s) => {
    w.goto(s);
    assert.ok(!w.document.getElementById("view-" + s).hidden, s + " se muestra");
  });
  assert.strictEqual(w.document.getElementById("hd-xp").textContent, "225");
  assert.ok(w.document.querySelector(".hd-stat-xp").classList.contains("is-on"));
  assert.deepStrictEqual(a.errors, []);
  a.close();
});
