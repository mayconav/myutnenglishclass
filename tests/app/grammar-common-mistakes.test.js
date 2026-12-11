"use strict";
/* Common Grammar Mistakes (categoria XII): 10 temas listos en el menu, abren y todos sus quizzes se califican. */
const test = require("node:test");
const assert = require("node:assert");
const { loadApp } = require("../helpers/load-app");

const TOPICS = [
  ["false-friends", ["false-friends-quiz-1"]],
  ["spanish-interference", ["spanish-interference-quiz-1"]],
  ["subject-verb-agreement", ["subject-verb-agreement-quiz-1"]],
  ["cgm-articles", ["cgm-articles-quiz-1", "cgm-articles-quiz-2"]],
  ["cgm-prepositions", ["cgm-prepositions-quiz-1", "cgm-prepositions-quiz-2"]],
  ["cgm-word-order", ["cgm-word-order-quiz-1", "cgm-word-order-quiz-2"]],
  ["cgm-verb-forms", ["cgm-verb-forms-quiz-1", "cgm-verb-forms-quiz-2", "cgm-verb-forms-quiz-3"]],
  ["cgm-double-negatives", ["cgm-double-negatives-quiz-1"]],
  ["cgm-adjectives-adverbs", ["cgm-adjectives-adverbs-quiz-1", "cgm-adjectives-adverbs-quiz-2"]],
  ["cgm-final-review", ["cgm-final-quiz"]]
];

for (const [slug, ids] of TOPICS) {
  test("Common Mistakes " + slug + ": listo en el menu, abre y sus quizzes se califican", () => {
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
        assert.ok(q.options.length >= 3);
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

test("Common Mistakes: el quiz final tiene 20 preguntas y la tabla de referencia 30 errores", () => {
  const a = loadApp(); const w = a.w;
  const t = w.GRAMMAR_CONTENT["cgm-final-review"];
  assert.strictEqual(t.practice[0].questions.length, 20);
  assert.strictEqual(t.modules[0].quickReference.length, 30);
  a.close();
});

test("Common Mistakes: la categoria XII anuncia 10 temas y todos tienen contenido", () => {
  const a = loadApp(); const d = a.w.document;
  const cat = [...d.querySelectorAll("details.grammar-cat")].find((x) => /Common Grammar Mistakes/.test(x.querySelector(".grammar-cat-title").textContent) && x.querySelector(".grammar-cat-num").textContent === "XII");
  assert.strictEqual(cat.querySelectorAll(".grammar-topic").length, 10);
  assert.strictEqual(cat.querySelector(".grammar-cat-count"), null); // ya no se muestra el contador por seccion
  cat.querySelectorAll(".grammar-topic").forEach((t) => assert.ok(t.classList.contains("has-content"), t.textContent));
  a.close();
});
