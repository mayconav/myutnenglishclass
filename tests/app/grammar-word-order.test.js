"use strict";
/* Word Order (categoria XI): 10 temas listos en el menu, abren y todos sus quizzes se califican. */
const test = require("node:test");
const assert = require("node:assert");
const { loadApp } = require("../helpers/load-app");

const TOPICS = [
  ["wordorderstandard", ["wordorder-quiz-standard", "wordorder-quiz-guide"]],
  ["wordorderfrequency", ["wordorder-quiz-frequency"]],
  ["wordordertime", ["wordorder-quiz-time"]],
  ["wordorderplace", ["wordorder-quiz-place"]],
  ["wordorderquestions", ["wordorder-quiz-questions"]],
  ["wordordernegatives", ["wordorder-quiz-negatives"]],
  ["wordorderverbs", ["wordorder-quiz-verbs"]],
  ["wordorderphrasal", ["wordorder-quiz-phrasal"]],
  ["wordorderinversion", ["wordorder-quiz-inversion"]],
  ["wordorderspanish", ["wordorder-quiz-spanish"]]
];

for (const [slug, ids] of TOPICS) {
  test("Word Order " + slug + ": listo en el menu, abre y sus quizzes se califican", () => {
    const a = loadApp(); const w = a.w, d = w.document;
    assert.deepStrictEqual(a.errors, []);
    const chip = d.querySelector('.grammar-topic[data-topic="' + slug + '"]');
    assert.ok(chip && chip.classList.contains("has-content") && chip.classList.contains("has-quiz"));

    w.openGrammarTopic(slug);
    const inner = d.getElementById("grammar-panel-inner");
    assert.ok(inner.querySelectorAll(".grammar-module").length >= 1);

    for (const id of ids) {
      const quiz = w.GRAMMAR_CONTENT[slug].practice.find((q) => q.id === id);
      assert.ok(quiz, "falta el quiz " + id);
      const card = inner.querySelector('.practice-quiz-card[data-quiz-id="' + id + '"]');
      assert.ok(card, "no se dibujo el quiz " + id);
      quiz.questions.forEach((q, qi) => {
        assert.strictEqual(q.options.length, 3);
        assert.ok(q.correct >= 0 && q.correct < q.options.length);
        card.querySelector('.quiz-option[data-item="' + qi + '"][data-option="' + q.correct + '"]').click();
      });
      card.querySelector(".practice-check-btn").click();
      assert.ok(/^Perfect!/.test(card.querySelector(".practice-quiz-result").textContent), id);
    }
    assert.deepStrictEqual(a.errors, []);
    a.close();
  });
}

test("Word Order: la categoria XI anuncia 10 temas y todos tienen contenido", () => {
  const a = loadApp(); const d = a.w.document;
  const cat = [...d.querySelectorAll("details.grammar-cat")].find((x) => /Word Order/.test(x.querySelector(".grammar-cat-title").textContent) && x.querySelector(".grammar-cat-num").textContent === "XI");
  assert.strictEqual(cat.querySelectorAll(".grammar-topic").length, 10);
  assert.strictEqual(cat.querySelector(".grammar-cat-count"), null); // ya no se muestra el contador por seccion
  cat.querySelectorAll(".grammar-topic").forEach((t) => assert.ok(t.classList.contains("has-content"), t.textContent));
  a.close();
});
