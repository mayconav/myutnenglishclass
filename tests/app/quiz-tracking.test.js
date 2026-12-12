"use strict";
/* Preguntas falladas y fechas de entrega. */
const test = require("node:test");
const assert = require("node:assert");
const { isDone } = require("../../js/admin-homework.js");
const { computeInsights } = require("../../js/admin-insights.js");
const { loadApp } = require("../helpers/load-app");

const ts = (y, m, d) => ({ toMillis: () => new Date(y, m - 1, d, 12).getTime() });

test("tarea nueva: solo cuenta lo hecho desde el dia en que se asigno", () => {
  const a = { kind: "lesson", ref: "A1-0", createdAt: ts(2026, 12, 20) };
  const done = { completedLessons: ["A1-0"] };
  assert.ok(!isDone(a, done), "completada antes de que se guardaran fechas");
  assert.ok(!isDone(a, Object.assign({ lessonDates: { "A1-0": "2026-12-19" } }, done)));
  assert.ok(isDone(a, Object.assign({ lessonDates: { "A1-0": "2026-12-20" } }, done)));
  assert.ok(isDone({ kind: "quiz", ref: "q", createdAt: ts(2026, 12, 20) }, { quizDates: { q: "2026-12-21" } }));
});

test("tarea creada antes del registro de fechas: conserva la regla anterior", () => {
  assert.ok(isDone({ kind: "lesson", ref: "A1-0", createdAt: ts(2026, 12, 1) }, { completedLessons: ["A1-0"] }));
});

test("Insights: top 5 de preguntas, contando alumnos", () => {
  const stu = (id, quizMiss) => ({ id, data: { grupo: "G1", progress: { quizMiss } } });
  const r = computeInsights([
    stu("a", { q: [0, 1, 2, 3, 4, 5] }), stu("b", { q: [1, 2, 3, 4, 5] }), stu("c", { q: [1] }), stu("d", { q: [] })
  ], {});
  assert.strictEqual(r.hardQuestions.length, 5);
  assert.deepStrictEqual(r.hardQuestions[0], { quiz: "q", q: 1, failed: 3, tried: 4 });
});

test("alumno: al calificar un quiz se guardan fecha y preguntas falladas, y sobreviven a la recarga", () => {
  const a = loadApp(); const w = a.w;
  const ids = [];
  Object.values(w.GRAMMAR_CONTENT).forEach((t) => (t.practice || []).forEach((q) => ids.push(q.id)));
  assert.strictEqual(new Set(ids).size, ids.length, "los ids de quiz no se repiten");

  const slug = Object.keys(w.GRAMMAR_CONTENT).find((s) => (w.GRAMMAR_CONTENT[s].practice || []).some((q) => q.type === "mc"));
  const quiz = w.GRAMMAR_CONTENT[slug].practice.find((q) => q.type === "mc");
  w.openGrammarTopic(slug);
  const card = w.document.querySelector('.practice-quiz-card[data-quiz-id="' + quiz.id + '"]');
  quiz.questions.forEach((q, i) => {
    const pick = i === 0 ? (q.correct + 1) % q.options.length : q.correct;
    card.querySelector('.practice-mcq-item[data-item="' + i + '"] .quiz-option[data-option="' + pick + '"]').click();
  });
  card.querySelector(".practice-check-btn").click();
  assert.deepStrictEqual(Array.from(w.state.quizMiss[quiz.id]), [0]);
  assert.strictEqual(w.state.quizDates[quiz.id], w.localDayKey());

  const again = w.loadProgress();
  assert.deepStrictEqual(Array.from(again.quizMiss[quiz.id]), [0]);
  assert.strictEqual(again.quizDates[quiz.id], w.localDayKey());
  assert.deepStrictEqual(a.errors, []);
});

test("leccion: al terminar el quiz se guardan las falladas (incluye pares mal unidos) y el panel muestra la pregunta", () => {
  const a = loadApp(); const w = a.w, d = a.d;
  w.HTMLElement.prototype.scrollIntoView = () => {}; // jsdom no lo trae
  w.activeLevelIndex = 0; w.activeLessonIndex = 1; // A1 leccion 2: completar + relacionar
  w.goto("leccion");
  d.querySelector(".fill-input").value = "zzz";
  d.querySelector(".fill-check").click();
  const left = [...d.querySelectorAll('.match-item[data-side="left"]')];
  const right = (i) => d.querySelector('.match-item[data-side="right"][data-idx="' + i + '"]');
  left[0].click(); right(left[1].dataset.idx).click(); // par equivocado
  left.forEach((b) => { b.click(); right(b.dataset.idx).click(); });
  assert.deepStrictEqual(Array.from(w.state.quizMiss["lesson:A1-1"]), [0, 1]);

  const s = d.createElement("script");
  s.textContent = require("fs").readFileSync(a.ROOT + "/js/admin-insights.js", "utf8");
  d.body.appendChild(s);
  w.__UTN_INSIGHTS__.setStudents([{ id: "u", data: { nombre: "Ana", progress: { quizMiss: { "lesson:A1-1": [0] } } } }]);
  const text = d.querySelector(".ins-questions").textContent;
  assert.ok(text.includes("A1 · Lesson 2 · Greetings and Farewells"), text);
  assert.ok(text.includes("Answer: morning"), text);
  assert.deepStrictEqual(a.errors, []);
});
