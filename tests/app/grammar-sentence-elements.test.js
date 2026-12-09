"use strict";
/* Sentence Elements (Subject, Verb, Object, Complement, Modifier): listos en el menu, abren y sus quizzes se califican. */
const test = require("node:test");
const assert = require("node:assert");
const { loadApp } = require("../helpers/load-app");

const TOPICS = [
  ["sentencesubject", "sentence-quiz-subject"],
  ["sentenceverb", "sentence-quiz-verb"],
  ["sentenceobject", "sentence-quiz-object"],
  ["sentencecomplement", "sentence-quiz-complement"],
  ["sentencemodifier", "sentence-quiz-modifier"]
];

for (const [slug, id] of TOPICS) {
  test("tema " + slug + ": listo en el menu, abre y su quiz se califica", () => {
    const a = loadApp(); const w = a.w, d = w.document;
    assert.deepStrictEqual(a.errors, []);
    const chip = d.querySelector('.grammar-topic[data-topic="' + slug + '"]');
    assert.ok(chip && chip.classList.contains("has-content") && chip.classList.contains("has-quiz"));

    w.openGrammarTopic(slug);
    const inner = d.getElementById("grammar-panel-inner");
    assert.strictEqual(inner.querySelectorAll(".grammar-module").length, 1);
    assert.ok(inner.querySelectorAll(".material-table").length >= 2, "faltan tablas");

    const quiz = w.GRAMMAR_CONTENT[slug].practice.find((q) => q.id === id);
    assert.strictEqual(quiz.questions.length, 6);
    const card = inner.querySelector('.practice-quiz-card[data-quiz-id="' + id + '"]');
    assert.ok(card, "falta el quiz " + id);
    quiz.questions.forEach((q, qi) => {
      assert.ok(q.correct >= 0 && q.correct < q.options.length);
      card.querySelector('.quiz-option[data-item="' + qi + '"][data-option="' + q.correct + '"]').click();
    });
    card.querySelector(".practice-check-btn").click();
    assert.ok(/^Perfect!/.test(card.querySelector(".practice-quiz-result").textContent));
    assert.deepStrictEqual(a.errors, []);
    a.close();
  });
}
