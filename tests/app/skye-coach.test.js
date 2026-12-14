"use strict";
/* Skye en los quizzes: carita por pregunta, comentario y voz solo al final. */
const test = require("node:test");
const assert = require("node:assert");
const { loadApp } = require("../helpers/load-app");

test("leccion: burbuja por respuesta, voz una sola vez al terminar y se limpia al reintentar", () => {
  const said = [];
  const a = loadApp({ native: false, beforeScripts: (w) => {
    w.UTNSkyeVoice = { say: (t) => { said.push(t); return true; }, stop: () => said.push("stop") };
  } });
  const w = a.w, d = w.document;
  w.renderLesson(0, 0);
  const quiz = w.LESSONS.A1[0].quiz;
  quiz.forEach((q, qi) => {
    const box = d.querySelectorAll("#quiz-body .quiz-q")[qi];
    if (q.type === "fill") { box.querySelector(".fill-input").value = q.answer[0]; box.querySelector(".fill-check").click(); }
    else if (q.type === "match") q.pairs.forEach((_, i) => { box.querySelector('[data-side="left"][data-idx="' + i + '"]').click(); box.querySelector('[data-side="right"][data-idx="' + i + '"]').click(); });
    else { assert.strictEqual(said.length, 0, "no habla en cada pregunta"); box.querySelector('[data-oi="' + q.correct + '"]').click(); }
  });
  assert.strictEqual(d.querySelectorAll("#quiz-body .sk-line.ok").length, quiz.length);
  assert.match(d.querySelector("#quiz-result .sk-finish").textContent, /Perfect landing/);
  assert.deepStrictEqual(said, ["Perfect landing! Every answer is right."]);
  w.renderLesson(0, 0);
  assert.strictEqual(d.querySelector("#quiz-result .sk-finish"), null);
  assert.strictEqual(said[said.length - 1], "stop");
  assert.deepStrictEqual(a.errors, []);
  a.close();
});
