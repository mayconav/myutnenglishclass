"use strict";
/* Conditionals, Gerunds & Infinitives y Phrasal Verbs (material del profesor Aguilar, 04/12/2026):
   cada tema aparece listo en el menu, abre sin errores y sus quizzes se califican bien. */
const test = require("node:test");
const assert = require("node:assert");
const { loadApp } = require("../helpers/load-app");

const TOPICS = [
  { slug: "zeroconditional", quizzes: ["conditionals-zero-quiz"] },
  { slug: "firstconditional", quizzes: ["conditionals-first-quiz"] },
  { slug: "secondconditional", quizzes: ["conditionals-second-quiz"] },
  { slug: "thirdconditional", quizzes: ["conditionals-third-quiz"] },
  { slug: "verbgerund", quizzes: [] },
  { slug: "verbinfinitive", quizzes: [] },
  { slug: "verbgerundinfinitive", quizzes: ["gerund-infinitive-quiz"] },
  { slug: "meaningchanges", quizzes: [] },
  { slug: "phrasaldefinition", quizzes: [] },
  { slug: "phrasalseparable", quizzes: [] },
  { slug: "phrasalinseparable", quizzes: [] },
  { slug: "phrasaltransitive", quizzes: [] },
  { slug: "phrasalintransitive", quizzes: [] },
  { slug: "phrasalcommon", quizzes: ["phrasal-verbs-quiz"] }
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
    assert.strictEqual(inner.querySelectorAll(".grammar-module").length, 1);
    assert.ok(inner.querySelectorAll(".grammar-rule-card").length >= 1, "faltan reglas");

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

test("los quizzes de la guia suman las 10 preguntas de Conditionals y de las otras dos guias", () => {
  const a = loadApp(); const w = a.w;
  const n = (slug) => w.GRAMMAR_CONTENT[slug].practice.reduce((s, q) => s + q.questions.length, 0);
  assert.strictEqual(["zeroconditional", "firstconditional", "secondconditional", "thirdconditional"].reduce((s, k) => s + n(k), 0), 10);
  assert.strictEqual(n("verbgerundinfinitive"), 10);
  assert.strictEqual(n("phrasalcommon"), 10);
  a.close();
});
