"use strict";
/* Insights -> tareas: el boton "Assign as homework" rellena el formulario del profesor (js/admin-insights.js + js/admin-homework.js). */
const test = require("node:test");
const assert = require("node:assert");
const fs = require("fs");
const path = require("path");
const { JSDOM } = require("jsdom");
const { assignTarget } = require("../../js/admin-insights.js");
const { ROOT } = require("../helpers/load-app");

function setup() {
  const dom = new JSDOM(
    '<select id="insights-group"><option value="">All</option></select><p id="ins-assign-msg"></p>' +
    '<div id="insights-homework"></div><div id="insights-body"></div>',
    { runScripts: "outside-only", url: "https://myutnenglishclass.vercel.app/" });
  const w = dom.window;
  w.LEVELS = [{ code: "A1" }];
  w.LESSONS = { A1: [{ title: "Greetings", quiz: [{ q: "Hello?", options: ["Hi", "Bye"], correct: 0 }] }] };
  w.GRAMMAR_CONTENT = { passive: { label: "Passive Voice", practice: [{ id: "passive-quiz-1", title: "Quiz 1", type: "mc", questions: [{ text: "It ___ made.", options: ["is", "are"], correct: 0 }] }] } };
  // Firestore falso: la lista de tareas llega vacia
  w.db = { collection: () => ({ doc: () => ({ collection: () => ({ orderBy: () => ({ get: () => Promise.resolve({ forEach() {} }) }), add: () => Promise.resolve() }) }) }) };
  w.firebase = { firestore: { FieldValue: { serverTimestamp: () => 0 } } };
  w.eval(fs.readFileSync(path.join(ROOT, "js/admin-homework.js"), "utf8"));
  w.eval(fs.readFileSync(path.join(ROOT, "js/admin-insights.js"), "utf8"));
  const stu = [{ id: "ana", data: { nombre: "Ana", grupo: "G1", disabled: false, progress: {
    completedLessons: ["A1-0"], skillsXP: 10, quizBest: { "passive-quiz-1": 30, "lesson:A1-0": 50, "review-A1": 40 },
    quizMiss: { "lesson:A1-0": [0], "passive-quiz-1": [0] } } } }];
  return { w, stu };
}
function pickGroup(w, g) { const s = w.document.getElementById("insights-group"); s.innerHTML = '<option value="">All</option><option value="' + g + '">' + g + "</option>"; s.value = g; }

test("assignTarget: leccion, quiz de gramatica y repaso de nivel (no se asigna)", () => {
  assert.deepStrictEqual(assignTarget("lesson:A1-0"), { kind: "lesson", ref: "A1-0" });
  assert.deepStrictEqual(assignTarget("passive-quiz-1"), { kind: "quiz", ref: "passive-quiz-1" });
  assert.strictEqual(assignTarget("review-A1"), null);
  assert.strictEqual(assignTarget(""), null);
});

test("Insights muestra 'Assign as homework' en preguntas y quizzes, pero no en el repaso de nivel", () => {
  const { w, stu } = setup();
  pickGroup(w, "G1");
  w.__UTN_INSIGHTS__.setStudents(stu);
  const btns = [...w.document.querySelectorAll("#insights-body .ins-assign")];
  assert.ok(btns.length >= 3, "preguntas y quizzes");
  assert.ok(btns.every((b) => b.getAttribute("data-ref") !== "review-A1"));
  assert.ok(btns.some((b) => b.getAttribute("data-ins-assign") === "lesson" && b.getAttribute("data-ref") === "A1-0"));
  assert.ok(btns.some((b) => b.getAttribute("data-ins-assign") === "quiz" && b.getAttribute("data-ref") === "passive-quiz-1"));
});

test("al pulsar el boton con grupo elegido se rellena el formulario (sin guardar nada)", () => {
  const { w, stu } = setup();
  pickGroup(w, "G1");
  w.__UTN_INSIGHTS__.setStudents(stu);
  w.document.querySelector('#insights-body .ins-assign[data-ref="passive-quiz-1"]').click();
  assert.strictEqual(w.document.getElementById("hw-kind").value, "quiz");
  assert.strictEqual(w.document.getElementById("hw-ref").value, "passive-quiz-1");
  assert.ok(w.document.getElementById("hw-note").value.startsWith("Review: "));
  assert.match(w.document.getElementById("ins-assign-msg").textContent, /due date/i);
  w.document.querySelector('#insights-body .ins-assign[data-ins-assign="lesson"]').click();
  assert.strictEqual(w.document.getElementById("hw-kind").value, "lesson");
  assert.strictEqual(w.document.getElementById("hw-ref").value, "A1-0");
});

test("sin grupo elegido pide elegir uno y no toca el formulario", () => {
  const { w, stu } = setup();
  w.__UTN_INSIGHTS__.setStudents(stu);
  assert.strictEqual(w.document.getElementById("hw-kind"), null);
  w.document.querySelector("#insights-body .ins-assign").click();
  assert.match(w.document.getElementById("ins-assign-msg").textContent, /Pick a group/);
  assert.ok(w.document.getElementById("ins-assign-msg").classList.contains("hw-msg-bad"));
});
