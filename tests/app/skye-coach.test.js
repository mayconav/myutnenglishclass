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

test("portada: mensaje de Skye segun racha y meta, sin culpa", () => {
  const a = loadApp({ native: false });
  const m = (o) => a.w.SkyeCoach.homeMessage(Object.assign({ isNew: false, programDone: false, streak: 0, hadStreak: false, count: 0, goal: 3, bonus: false }, o)).text;
  assert.match(m({ isNew: true }), /Welcome aboard/);
  assert.match(m({}), /Ready when you are/);
  assert.match(m({ hadStreak: true }), /Fresh start/);
  assert.match(m({ streak: 4 }), /4-day streak is waiting/);
  assert.match(m({ count: 1, streak: 4 }), /1 of 3 done.*2 more/);
  assert.match(m({ count: 2 }), /one more activity/i);
  assert.match(m({ count: 3, bonus: true, streak: 2 }), /Daily goal done! 2 days in a row/);
  assert.match(m({ count: 3, bonus: true, streak: 9 }), /9 days in a row/);
  assert.match(m({ programDone: true }), /finished the whole program/);
  ["Ready when you are", "Fresh start"].forEach((t) => assert.doesNotMatch(t, /lost|broke|miss|sorry/i));
  a.close();
});

test("portada: se ve en la portada del alumno, cambia al avanzar y solo habla al tocar su cara", () => {
  const said = [];
  const a = loadApp({ native: false, beforeScripts: (w) => {
    w.UTNSkyeVoice = { say: (t) => { said.push(t); return true; }, stop: () => said.push("stop") };
  } });
  const w = a.w, d = w.document;
  w.renderHomeDash();
  const host = d.getElementById("hd-skye");
  assert.ok(host.querySelector(".sk-face"), "hay carita de Skye");
  assert.match(host.textContent, /Welcome aboard/);
  assert.deepStrictEqual(said, [], "no habla sola al abrir la portada");

  const first = host.querySelector(".sk-again");
  w.renderHomeDash();
  assert.strictEqual(host.querySelector(".sk-again"), first, "sin cambios no se reconstruye");

  w.recordDailyActivity("lesson:test-1");
  assert.match(host.textContent, /1 of 3 done/);
  w.recordDailyActivity("lesson:test-2");
  assert.match(host.textContent, /one more activity/i);
  assert.deepStrictEqual(said.filter((t) => t !== "stop"), [], "sigue sin hablar");

  host.querySelector(".sk-again").click();
  assert.deepStrictEqual(said.filter((t) => t !== "stop"), ["Just one more activity and you reach today's goal!"]);

  w.recordDailyActivity("lesson:test-3");
  assert.match(host.textContent, /Daily goal done/);
  assert.deepStrictEqual(a.errors, []);
  a.close();
});

test("recordatorios: los escribe Skye, sin culpa, y hoy usa verbos, racha o nuevo comienzo", () => {
  const a = loadApp({ native: false });
  const w = a.w;
  const m = (i, ctx) => w.reminderMessage(i, 2, Object.assign({ due: 0, streak: 0, hadStreak: false }, ctx));
  assert.match(m(0, { due: 3, streak: 5 }).body, /verb review is ready: 3 verbs/);
  assert.strictEqual(m(0, { due: 3 }).route, "repaso");
  assert.match(m(0, { due: 1 }).body, /1 verb\./);
  assert.match(m(0, { streak: 4 }).body, /Your 4-day streak is waiting/);
  assert.strictEqual(m(0, { streak: 4 }).route, "inicio");
  assert.match(m(0, { hadStreak: true }).body, /Fresh start today/);
  assert.ok(w.REMINDER_BODIES.includes(m(0, {}).body), "sin datos usa los mensajes generales");
  assert.ok(w.REMINDER_BODIES.includes(m(3, { streak: 9, due: 2 }).body), "otros dias no inventan racha ni verbos");
  assert.match(w.REMINDER_TITLE, /Skye/);
  const all = w.REMINDER_BODIES.concat([m(0, { streak: 4 }).body, m(0, { hadStreak: true }).body, m(0, { due: 2 }).body]);
  all.forEach((t) => assert.doesNotMatch(t, /lost|broke|miss|sorry|drop/i, t));
  a.close();
});
