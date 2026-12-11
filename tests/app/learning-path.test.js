"use strict";
/* Ruta de aprendizaje: solo A1 abierto; cada nivel se desbloquea con lecciones + 4 skill tests. */
const test = require("node:test");
const assert = require("node:assert");
const { loadApp } = require("../helpers/load-app");

test("al inicio solo A1 esta abierto y los demas niveles estan bloqueados", () => {
  const a = loadApp(); const w = a.w;
  w.renderGates();
  const units = [...w.document.querySelectorAll(".path-unit")];
  assert.strictEqual(units.length, 6);
  assert.ok(!units[0].classList.contains("locked"));
  units.slice(1).forEach((u) => assert.ok(u.classList.contains("locked"), u.dataset.level));
  assert.strictEqual(units[0].querySelectorAll(".path-node.current").length, 1);
  assert.strictEqual(w.document.querySelectorAll(".path-unit.locked .path-node:not(.locked)").length, 0);
  assert.deepStrictEqual(a.errors, []);
  a.close();
});

test("Levels no depende de Skill Tests: el camino solo tiene lecciones y sello", () => {
  const a = loadApp(); const w = a.w;
  w.renderGates();
  const first = w.document.querySelector(".path-unit");
  assert.strictEqual(first.querySelectorAll(".path-node").length, w.LESSONS.A1.length + 1);
  assert.ok(w.LESSONS.A1.length >= 6, "A1 trae lecciones extra de reading, writing, speaking y letter");
  ["reading", "writing", "speaking", "letter"].forEach((k) => assert.ok(w.LESSONS.A1.some((l) => l.kind === k), k));
  assert.ok(!/test/i.test(first.querySelector(".path-track").textContent.replace(/Level stamp/, "")), "ningun nodo manda a tests");
  a.close();
});

test("aprobar Skill Tests no sella ni desbloquea niveles", () => {
  const a = loadApp(); const w = a.w;
  w.SKILL_ORDER.forEach((k) => w.awardXP(w.SKILL_META[k].xp, k, "A1"));
  assert.strictEqual(w.state.stamps.length, 0);
  assert.strictEqual(w.state.currentLevelIndex, 0);
  a.close();
});

test("completar TODAS las lecciones de A1 sella A1 y desbloquea A2", () => {
  const a = loadApp(); const w = a.w;
  w.LESSONS.A1.forEach((_, i) => w.state.completedLessons.push(w.lessonId("A1", i)));
  assert.strictEqual(w.completeLevelIfReady("A1"), true);
  assert.strictEqual(w.state.currentLevelIndex, 1);
  assert.deepStrictEqual([...w.state.stamps], ["A1"]);
  w.renderGates();
  const u = [...w.document.querySelectorAll(".path-unit")];
  assert.ok(u[0].classList.contains("earned") && !u[1].classList.contains("locked") && u[2].classList.contains("locked"));
  a.close();
});

test("las lecciones generadas tienen audio (captions) y quiz valido en todos los niveles", () => {
  const a = loadApp(); const w = a.w;
  w.LEVELS.forEach((l) => w.LESSONS[l.code].forEach((les) => {
    assert.ok(les.captions.length >= 1 && les.captions.every((c) => c.text && !/\{\{/.test(c.text)), l.code + " " + les.title);
    assert.ok(les.quiz.length >= 1, l.code + " " + les.title);
    les.quiz.forEach((q) => { if (q.type === "mcq") assert.ok(q.options[q.correct], les.title); else if (q.type === "match") assert.ok(q.pairs.length, les.title); else assert.ok(q.answer[0] && /___/.test(q.q), les.title + " " + q.q); });
  }));
  a.close();
});

test("los +4 XP de cada frase de Speaking no aprueban el test", () => {
  const a = loadApp(); const w = a.w;
  w.awardXP(4, "speaking", "A1");
  assert.strictEqual(w.state.skillProgress.speaking.indexOf("A1"), -1);
  w.awardXP(w.SKILL_META.speaking.xp, "speaking", "A1");
  assert.ok(w.state.skillProgress.speaking.indexOf("A1") !== -1);
  a.close();
});
