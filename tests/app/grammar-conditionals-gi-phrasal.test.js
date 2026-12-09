"use strict";
/* Conditionals, Gerunds & Infinitives y Phrasal Verbs (material del profesor Aguilar, 04/12/2026):
   cada tema aparece listo en el menu con su quiz, abre sin errores y sus quizzes se califican bien. */
const test = require("node:test");
const assert = require("node:assert");
const { loadApp } = require("../helpers/load-app");

const SLUGS = [
  "zeroconditional", "firstconditional", "secondconditional", "thirdconditional", "mixedconditionals",
  "verbgerund", "verbinfinitive", "verbgerundinfinitive", "meaningchanges",
  "phrasaldefinition", "phrasalseparable", "phrasalinseparable", "phrasaltransitive", "phrasalintransitive", "phrasalcommon"
];

for (const slug of SLUGS) {
  test("tema " + slug + ": listo en el menu, abre y sus quizzes se califican", () => {
    const a = loadApp(); const w = a.w, d = w.document;
    assert.deepStrictEqual(a.errors, []);

    const chip = d.querySelector('.grammar-topic[data-topic="' + slug + '"]');
    assert.ok(chip, "falta el tema en el menu");
    assert.ok(chip.classList.contains("has-content") && chip.classList.contains("has-quiz"));

    w.openGrammarTopic(slug);
    const inner = d.getElementById("grammar-panel-inner");
    assert.strictEqual(inner.querySelectorAll(".grammar-module").length, 1);
    assert.ok(inner.querySelectorAll(".grammar-rule-card").length >= 1, "faltan reglas");

    const quizzes = w.GRAMMAR_CONTENT[slug].practice;
    assert.ok(quizzes.length >= 1);
    for (const quiz of quizzes) {
      assert.ok(quiz.questions.length >= 5, quiz.id + " tiene menos de 5 preguntas");
      const card = inner.querySelector('.practice-quiz-card[data-quiz-id="' + quiz.id + '"]');
      assert.ok(card, "falta el quiz " + quiz.id);
      quiz.questions.forEach((q, qi) => {
        assert.ok(q.correct >= 0 && q.correct < q.options.length, quiz.id + " #" + (qi + 1) + ": indice correcto invalido");
        card.querySelector('.quiz-option[data-item="' + qi + '"][data-option="' + q.correct + '"]').click();
      });
      card.querySelector(".practice-check-btn").click();
      assert.ok(/^Perfect!/.test(card.querySelector(".practice-quiz-result").textContent), quiz.id + " no dio Perfect");
    }
    assert.deepStrictEqual(a.errors, []);
    a.close();
  });
}

test("los 3 bloques quedan sin temas pendientes en el menu", () => {
  const a = loadApp(); const d = a.w.document;
  const cats = Array.from(d.querySelectorAll(".grammar-cat")).filter((c) => /Conditionals|Gerunds & Infinitives|Phrasal Verbs/.test(c.querySelector(".grammar-cat-title").textContent));
  assert.strictEqual(cats.length, 3);
  for (const c of cats) assert.strictEqual(c.querySelectorAll(".grammar-topic:not(.has-content)").length, 0, c.querySelector(".grammar-cat-title").textContent);
  a.close();
});

test("las preguntas de las guias originales siguen completas (10 por guia)", () => {
  const a = loadApp(); const w = a.w;
  const ids = (slug, id) => w.GRAMMAR_CONTENT[slug].practice.find((q) => q.id === id).questions.length;
  assert.strictEqual(ids("verbgerundinfinitive", "gerund-infinitive-quiz"), 10);
  assert.strictEqual(ids("phrasalcommon", "phrasal-verbs-quiz"), 10);
  a.close();
});
