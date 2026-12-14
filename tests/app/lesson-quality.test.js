"use strict";
/* Calidad de las lecciones de los niveles: respuestas validas, razon de cada respuesta y respuestas tolerantes. */
const test = require("node:test");
const assert = require("node:assert");
const { loadApp } = require("../helpers/load-app");

test("toda pregunta de opcion multiple tiene una respuesta correcta valida", () => {
  const { w } = loadApp();
  Object.keys(w.LESSONS).forEach((code) => w.LESSONS[code].forEach((l, i) => l.quiz.forEach((q, qi) => {
    if (q.type === "mcq") {
      assert.ok(Number.isInteger(q.correct) && q.options[q.correct] !== undefined, code + " L" + (i + 1) + " Q" + (qi + 1));
    }
  })));
});

test("las preguntas de opcion multiple y de completar explican la respuesta", () => {
  const { w } = loadApp();
  Object.keys(w.LESSONS).forEach((code) => w.LESSONS[code].forEach((l, i) => l.quiz.forEach((q, qi) => {
    if (q.type !== "match") assert.ok(q.explain && q.explain.length > 15, code + " L" + (i + 1) + " Q" + (qi + 1) + " sin explain");
  })));
});

test("C2: 'Feel free to ask' se responde con 'Ask questions'", () => {
  const { w } = loadApp();
  const q = w.LESSONS.C2[0].quiz.find((x) => /Feel free to ask/.test(x.q));
  assert.strictEqual(q.options[q.correct], "Ask questions");
});

test("completar acepta mayusculas, espacios y punto final, y muestra la razon", () => {
  const { w, d } = loadApp();
  w.activeLevelIndex = 0; w.activeLessonIndex = 1;
  w.goto("leccion");
  const input = d.querySelector(".fill-input");
  input.value = "  MORNING. ";
  d.querySelector(".fill-check").click();
  const fb = d.querySelector(".fill-feedback");
  assert.ok(fb.classList.contains("ok"), "debia contar como correcta: " + fb.textContent);
  assert.match(fb.textContent, /Buenos días/);
});

test("al fallar un completar, el mensaje da la respuesta y la razon", () => {
  const { w, d } = loadApp();
  w.activeLevelIndex = 0; w.activeLessonIndex = 1;
  w.goto("leccion");
  d.querySelector(".fill-input").value = "night";
  d.querySelector(".fill-check").click();
  const fb = d.querySelector(".fill-feedback");
  assert.ok(fb.classList.contains("bad"));
  assert.match(fb.textContent, /The answer: morning/);
  assert.match(fb.textContent, /before noon/);
});
