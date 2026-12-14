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

/* ===== Skye 3D compartido: un solo personaje que salta entre pantallas ===== */
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
function fake3D(calls, opts) {
  opts = opts || {};
  return (w) => {
    w.WebGLRenderingContext = function () {};
    w.THREE = {};
    w.UTNSkyeVoice = { say: (t, l, cb) => { calls.push(["say", t]); if (cb && cb.start) cb.start(); return true; }, stop: () => {} };
    w.UTNCopilot3D = { mount: (host) => {
      calls.push(["mount", host.className]);
      if (opts.fail) return null;
      const c = (n) => (...a) => calls.push([n, ...a]);
      return { setMood: c("mood"), react: c("react"), talk: c("talk"), glance() {}, setActive: c("active"), setCompact: c("compact"), reading() {}, scroll() {}, poke() {} };
    } };
  };
}
const answerAll = (w, d, right) => {
  const quiz = w.LESSONS.A1[0].quiz;
  quiz.forEach((q, qi) => {
    const box = d.querySelectorAll("#quiz-body .quiz-q")[qi];
    if (q.type === "fill") { box.querySelector(".fill-input").value = right ? q.answer[0] : "zzz"; box.querySelector(".fill-check").click(); }
    else if (q.type === "match") q.pairs.forEach((_, i) => { box.querySelector('[data-side="left"][data-idx="' + i + '"]').click(); box.querySelector('[data-side="right"][data-idx="' + i + '"]').click(); });
    else box.querySelector('[data-oi="' + (right ? q.correct : (q.correct + 1) % q.options.length) + '"]').click();
  });
};

test("3D: un solo Skye se monta una vez y salta a la ultima burbuja de la leccion", async () => {
  const calls = [];
  const a = loadApp({ native: false, beforeScripts: fake3D(calls) });
  const w = a.w, d = w.document;
  w.renderLesson(0, 0);
  const quiz = w.LESSONS.A1[0].quiz;
  const first = d.querySelectorAll("#quiz-body .quiz-q")[0];
  const q0 = quiz[0];
  if (q0.type === "mcq" || q0.options) first.querySelector('[data-oi="' + q0.correct + '"]').click();
  await sleep(30);
  const slots = d.querySelectorAll("#quiz-body .sk-slot");
  assert.strictEqual(slots.length, 1);
  assert.ok(slots[0].classList.contains("sk-has3d"), "la primera burbuja tiene a Skye 3D");
  assert.ok(slots[0].querySelector(".sk-stage3d"));
  assert.ok(calls.some((c) => c[0] === "react" && c[1] === "happy"), "festeja el acierto");
  answerAll(w, d, true);
  await sleep(30);
  assert.strictEqual(calls.filter((c) => c[0] === "mount" && c[1] === "sk-stage3d").length, 1, "un solo contexto WebGL");
  const all = d.querySelectorAll("#quiz-body .sk-slot");
  const withStage = [...all].filter((s) => s.classList.contains("sk-has3d"));
  assert.ok(withStage.length <= 1, "solo una burbuja a la vez tiene al Skye 3D");
  assert.ok(!all[0].classList.contains("sk-has3d") || all.length === 1, "las anteriores vuelven a la carita 2D");
  assert.ok(all[0].querySelector(".sk-face"), "la carita 2D sigue ahi como respaldo");
  assert.deepStrictEqual(a.errors.filter((e) => !/scrollIntoView/.test(e)), []);
  a.close();
});

test("3D: un fallo hace que Skye se vea atento (reading) y el cierre lo lleva a la tarjeta y lo hace hablar", async () => {
  const calls = [];
  const a = loadApp({ native: false, beforeScripts: fake3D(calls) });
  const w = a.w, d = w.document;
  w.renderLesson(0, 0);
  answerAll(w, d, false);
  await sleep(30);
  assert.ok(calls.some((c) => c[0] === "mood" && c[1] === "reading"), "atento si falla");
  const fin = d.querySelector("#quiz-result .sk-finish .sk-again");
  assert.ok(fin, "tarjeta de cierre");
  assert.ok(fin.classList.contains("sk-has3d") && fin.querySelector(".sk-stage3d"), "Skye 3D esta en la tarjeta de cierre");
  assert.strictEqual(d.querySelectorAll("#quiz-body .sk-has3d").length, 0, "ya no esta en las burbujas");
  assert.ok(calls.some((c) => c[0] === "talk" && c[1] >= 700), "mueve la boca al decir el resumen");
  w.renderLesson(0, 0);
  assert.strictEqual(d.querySelector("#quiz-result .sk-finish"), null);
  a.close();
});

test("3D: la portada y la tarjeta de recordatorios usan a Skye 3D, y al volver a la portada recupera su lugar", async () => {
  const calls = [];
  const a = loadApp({ beforeScripts: fake3D(calls) });
  const w = a.w, d = w.document;
  a.loginStudent("u1", "Erick", "901V");
  w.renderHomeDash();
  await sleep(30);
  const host = d.getElementById("hd-skye");
  assert.ok(host.querySelector(".sk-again").classList.contains("sk-has3d"), "saludo con Skye 3D");
  assert.deepStrictEqual(calls.filter((c) => c[0] === "say"), [], "no habla solo");
  host.querySelector(".sk-again").click();
  assert.strictEqual(calls.filter((c) => c[0] === "say").length, 1, "habla al tocarlo");
  assert.ok(calls.some((c) => c[0] === "talk"));

  w.goto("progreso");
  await sleep(30);
  const rm = d.getElementById("rm-skye");
  assert.ok(rm && !rm.hidden, "Skye aparece en la tarjeta de recordatorios");
  assert.match(rm.textContent, /nudge you/);
  assert.ok(rm.querySelector(".sk-again").classList.contains("sk-has3d"), "ahora Skye 3D esta alli");
  assert.ok(!host.querySelector(".sk-again").classList.contains("sk-has3d"), "y deja la portada");
  w.renderHomeDash();
  await sleep(10);
  assert.ok(host.querySelector(".sk-again").classList.contains("sk-has3d"), "al volver, recupera la portada");
  assert.strictEqual(calls.filter((c) => c[0] === "mount" && c[1] === "sk-stage3d").length, 1, "siempre el mismo Skye 3D");
  a.close();
});

test("3D: sin WebGL o si el 3D falla, todo sigue con la carita 2D y sin errores", async () => {
  const none = loadApp({ native: false });
  none.w.renderHomeDash();
  await sleep(20);
  assert.ok(none.w.document.querySelector("#hd-skye .sk-face"));
  assert.strictEqual(none.w.document.querySelector(".sk-stage3d"), null);
  none.close();

  const calls = [];
  const bad = loadApp({ native: false, beforeScripts: fake3D(calls, { fail: true }) });
  bad.w.renderHomeDash();
  await sleep(30);
  bad.w.renderHomeDash();
  await sleep(10);
  assert.ok(bad.w.document.querySelector("#hd-skye .sk-face"), "sigue la carita 2D");
  assert.ok(!bad.w.document.querySelector("#hd-skye .sk-again").classList.contains("sk-has3d"));
  assert.strictEqual(calls.filter((c) => c[0] === "mount" && c[1] === "sk-stage3d").length, 1, "no reintenta una y otra vez");
  assert.deepStrictEqual(bad.errors, []);
  bad.close();
});
