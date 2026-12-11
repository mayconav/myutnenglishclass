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

test("el nivel no se sella solo con lecciones: faltan los 4 skill tests", () => {
  const a = loadApp(); const w = a.w;
  w.LESSONS.A1.forEach((_, i) => w.state.completedLessons.push(w.lessonId("A1", i)));
  assert.strictEqual(w.completeLevelIfReady("A1"), false);
  assert.strictEqual(w.state.currentLevelIndex, 0);
  a.close();
});

test("lecciones + 4 skill tests sellan A1 y desbloquean A2", () => {
  const a = loadApp(); const w = a.w;
  w.LESSONS.A1.forEach((_, i) => w.state.completedLessons.push(w.lessonId("A1", i)));
  w.SKILL_ORDER.forEach((k) => w.state.skillProgress[k].push("A1"));
  assert.strictEqual(w.completeLevelIfReady("A1"), true);
  assert.strictEqual(w.state.currentLevelIndex, 1);
  assert.deepStrictEqual([...w.state.stamps], ["A1"]);
  w.renderGates();
  const u = [...w.document.querySelectorAll(".path-unit")];
  assert.ok(u[0].classList.contains("earned") && !u[1].classList.contains("locked") && u[2].classList.contains("locked"));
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
