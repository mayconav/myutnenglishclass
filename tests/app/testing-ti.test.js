"use strict";
/* Testing TI: pestana bloqueada hasta completar A1; niveles A1-C2 en orden. */
const test = require("node:test");
const assert = require("node:assert");
const { loadApp } = require("../helpers/load-app");

function answerAll(w, correct) {
  for (let i = 0; i < 6; i++) {
    const q = w.tiRun.qs[i], btns = [...w.document.querySelectorAll("#ti-panel-inner .quiz-option")];
    const pick = btns.find((b) => (b.textContent === q.a) === correct);
    pick.click(); w.document.getElementById("ti-next").click();
  }
}

test("Testing TI esta bloqueada sin el sello de A1 y se abre con el", () => {
  const a = loadApp(); const w = a.w;
  assert.strictEqual(w.tiUnlocked(), false);
  w.goto("testingti");
  assert.ok(w.document.getElementById("view-testingti").hidden, "no navega");
  assert.ok(w.document.querySelector('.main-nav [data-nav="testingti"]').classList.contains("ti-locked"));
  w.state.stamps.push("A1"); w.saveProgress(w.state);
  w.goto("testingti");
  assert.ok(!w.document.getElementById("view-testingti").hidden);
  assert.ok(!w.document.querySelector('.main-nav [data-nav="testingti"]').classList.contains("ti-locked"));
  const cards = [...w.document.querySelectorAll("#ti-levels .gate-card")];
  assert.strictEqual(cards.length, 6);
  assert.ok(!cards[0].classList.contains("locked") && cards.slice(1).every((c) => c.classList.contains("locked")));
  assert.deepStrictEqual(a.errors, []);
  a.close();
});

test("aprobar A1 desbloquea A2; reprobar no", () => {
  const a = loadApp(); const w = a.w;
  w.state.stamps.push("A1"); w.goto("testingti");
  w.openTiLevel("A1"); w.document.getElementById("ti-start").click();
  answerAll(w, false);
  assert.strictEqual(w.tiPassed("A1"), false);
  w.openTiLevel("A1"); w.document.getElementById("ti-start").click();
  answerAll(w, true);
  assert.strictEqual(w.tiPassed("A1"), true);
  assert.strictEqual(w.state.tiTests.A1, 6);
  w.renderTestingTI();
  assert.ok(!w.document.querySelectorAll("#ti-levels .gate-card")[1].classList.contains("locked"));
  a.close();
});

test("cada nivel tiene 6 preguntas y 6 terminos", () => {
  const a = loadApp(); const w = a.w;
  w.TI_CODES.forEach((c) => { assert.strictEqual(w.TI_TESTS[c].qs.length, 6, c); assert.strictEqual(w.TI_TESTS[c].terms.length, 6, c); });
  a.close();
});
