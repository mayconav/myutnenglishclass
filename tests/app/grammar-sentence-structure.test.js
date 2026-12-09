"use strict";
/* Sentence Structure (material del profesor Aguilar, 8/12/2026): los 6 temas aparecen listos en el menu,
   abren sin errores y sus quizzes se califican bien. */
const test = require("node:test");
const assert = require("node:assert");
const { loadApp } = require("../helpers/load-app");

const TOPICS = [
  { slug: "sentencecomponents", quizzes: ["sentence-quiz-components"] },
  { slug: "clauses", quizzes: ["sentence-quiz-clauses"] },
  { slug: "simplesentence", quizzes: ["sentence-quiz-simple"] },
  { slug: "compoundsentence", quizzes: ["sentence-quiz-compound"] },
  { slug: "complexsentence", quizzes: ["sentence-quiz-complex"] },
  { slug: "compoundcomplex", quizzes: ["sentence-quiz-compoundcomplex", "sentence-quiz-mixed"] }
];

for (const t of TOPICS) {
  test("tema " + t.slug + ": listo en el menu, abre y sus quizzes se califican", () => {
    const a = loadApp(); const w = a.w, d = w.document;
    assert.deepStrictEqual(a.errors, []);

    const chip = d.querySelector('.grammar-topic[data-topic="' + t.slug + '"]');
    assert.ok(chip, "falta el tema en el menu");
    assert.ok(chip.classList.contains("has-content"));
    assert.strictEqual(chip.classList.contains("has-quiz"), t.quizzes.length > 0);

    w.openGrammarTopic(t.slug);
    const inner = d.getElementById("grammar-panel-inner");
    assert.ok(inner.querySelectorAll(".grammar-module").length >= 1);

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

test("el quiz Mixed tiene las 10 preguntas de la guia", () => {
  const a = loadApp();
  const mixed = a.w.GRAMMAR_CONTENT.compoundcomplex.practice.find((q) => q.id === "sentence-quiz-mixed");
  assert.strictEqual(mixed.questions.length, 10);
  a.close();
});
