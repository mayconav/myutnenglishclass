"use strict";
/* Passive Voice y Reported Speech (material del profesor Aguilar, 30/11/2026):
   el tema aparece listo en el menu, abre sin errores y sus quizzes se califican bien. */
const test = require("node:test");
const assert = require("node:assert");
const { loadApp } = require("../helpers/load-app");

const TOPICS = [
  { slug: "passivevoice", modules: 4, quizzes: ["passive-quiz-1", "passive-quiz-2", "passive-quiz-3"] },
  { slug: "reportedspeech", modules: 5, quizzes: ["reported-quiz-1", "reported-quiz-2", "reported-quiz-3"] }
];

for (const t of TOPICS) {
  test("tema " + t.slug + ": listo en el menu, abre y sus quizzes se califican", () => {
    const a = loadApp(); const w = a.w, d = w.document;
    assert.deepStrictEqual(a.errors, []);

    const chip = d.querySelector('.grammar-topic[data-topic="' + t.slug + '"]');
    assert.ok(chip, "falta el tema en el menu");
    assert.ok(chip.classList.contains("has-content") && chip.classList.contains("has-quiz"));

    w.openGrammarTopic(t.slug);
    const inner = d.getElementById("grammar-panel-inner");
    assert.strictEqual(inner.querySelectorAll(".grammar-module").length, t.modules);
    assert.ok(inner.querySelectorAll(".material-table").length > 5, "faltan tablas");

    for (const id of t.quizzes) {
      const quiz = w.GRAMMAR_CONTENT[t.slug].practice.find((q) => q.id === id);
      const card = inner.querySelector('.practice-quiz-card[data-quiz-id="' + id + '"]');
      assert.ok(card, "falta el quiz " + id);
      quiz.questions.forEach((q, qi) => {
        assert.ok(q.correct >= 0 && q.correct < q.options.length, id + " #" + (qi + 1) + ": indice correcto invalido");
        card.querySelector('.quiz-option[data-item="' + qi + '"][data-option="' + q.correct + '"]').click();
      });
      card.querySelector(".practice-check-btn").click();
      assert.ok(/^Perfect!/.test(card.querySelector(".practice-quiz-result").textContent), id + " no dio Perfect");
    }
    assert.deepStrictEqual(a.errors, []);
    a.close();
  });
}
