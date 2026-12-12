"use strict";
/* Puertas de abordar: estado de cada nivel y animacion solo al abrirse una puerta nueva. */
const test = require("node:test");
const assert = require("node:assert");
const { loadApp } = require("../helpers/load-app");

test("Learn: rotulo por nivel y animacion solo cuando se abre una puerta nueva", () => {
  const a = loadApp(); const w = a.w;
  a.loginStudent("u1", "Ana", "G1");
  w.goto("niveles");
  const units = () => [...w.document.querySelectorAll("#gates-grid .path-unit")];
  assert.match(units()[0].querySelector(".gate-strip").textContent, /Gate A1Now boarding/);
  assert.match(units()[1].querySelector(".gate-strip").textContent, /Gate closed/);
  assert.strictEqual(w.document.querySelectorAll(".gate-opening").length, 0, "primera visita: sin animacion");
  w.state.stamps.push("A1"); w.state.currentLevelIndex = 1;
  w.renderGates();
  assert.ok(units()[1].classList.contains("gate-opening"));
  assert.ok(units()[0].querySelector(".gate-strip.is-landed"));
  w.renderGates();
  assert.strictEqual(w.document.querySelectorAll(".gate-opening").length, 0, "solo una vez");
  assert.deepStrictEqual(a.errors, []);
});
