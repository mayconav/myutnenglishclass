"use strict";
/* Examen de repaso por nivel. */
const test = require("node:test");
const assert = require("node:assert");
const { loadApp } = require("../helpers/load-app");

test("cada nivel tiene al menos 10 preguntas para su examen", () => {
  const { w } = loadApp();
  w.LEVELS.forEach((l) => assert.strictEqual(w.buildReview(l.code).length, 10, l.code));
});

test("se abre desde un nivel sellado, califica y guarda la mejor nota", () => {
  const a = loadApp(); const w = a.w, d = a.d;
  w.goto("niveles");
  assert.strictEqual(d.querySelector(".path-review"), null, "sin sello no hay examen");
  w.state.stamps = ["A1"];
  w.renderGates();
  d.querySelector(".path-review").click();
  assert.strictEqual(d.getElementById("view-examen").hidden, false);
  for (let i = 0; i < 10; i++) {
    const next = d.querySelector(".review-next");
    assert.ok(next.disabled, "no avanza sin contestar");
    const q = w.review.qs[w.review.i];
    if (q.type === "fill") {
      const input = d.querySelector(".review-input");
      input.value = i === 0 ? "zzz" : q.answer[0].toUpperCase() + ".";
      input.dispatchEvent(new w.Event("input", { bubbles: true }));
    } else {
      const right = q.options.indexOf(q.right);
      const pick = i === 0 ? (right + 1) % q.options.length : right;
      d.querySelector('[data-review-opt="' + pick + '"]').click();
    }
    d.querySelector(".review-next").click();
  }
  assert.strictEqual(d.querySelector(".review-score").textContent, "9 of 10 correct");
  assert.strictEqual(d.querySelectorAll(".review-missed li").length, 1);
  assert.strictEqual(w.state.quizBest["review-A1"], 90);
  w.goto("niveles");
  assert.ok(d.querySelector(".path-review").textContent.includes("best 90%"));
  w.goto("aprender");
  assert.strictEqual(d.getElementById("view-examen").hidden, true, "Learn no vuelve al examen");
  assert.deepStrictEqual(a.errors, []);
});
