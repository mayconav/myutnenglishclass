"use strict";
/* Pantalla "Your week" en Progress. */
const test = require("node:test");
const assert = require("node:assert");
const { loadApp } = require("../helpers/load-app");

test("cuenta solo lo de esta semana y lleva al repaso de verbos", () => {
  const a = loadApp(); const w = a.w, d = a.d;
  const today = w.localDayKey();
  w.state.lessonDates = { "A1-0": today, "A1-1": "2020-01-01" };
  w.state.quizDates = { "review-A1": today };
  w.state.activeDays = [today];
  w.state.verbStats = { "go|past": { ok: 0, bad: 3, box: 1 } };
  w.goto("progreso");
  const nums = [...d.querySelectorAll(".week-tiles b")].map((b) => b.textContent);
  assert.deepStrictEqual(nums.slice(0, 3), ["1", "1", "1"]);
  assert.ok(d.querySelector(".week-verbs").textContent.includes("went"));
  d.querySelector(".week-practice").click();
  assert.strictEqual(d.getElementById("view-repaso").hidden, false);
  assert.deepStrictEqual(a.errors, []);
});

test("sin errores de verbos muestra un estado vacio", () => {
  const { w, d } = loadApp();
  w.goto("progreso");
  assert.ok(d.querySelector(".week-verbs").textContent.includes("Nothing missed yet"));
});
