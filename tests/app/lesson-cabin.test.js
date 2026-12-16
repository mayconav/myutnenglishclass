"use strict";
const test = require("node:test");
const assert = require("node:assert");
const { loadApp } = require("../helpers/load-app");

test("Leccion: ventanilla y sello del tramo, que se marca al completar la leccion", async () => {
  const a = loadApp(); const w = a.w, d = w.document;
  const tick = () => new Promise((r) => w.setTimeout(r, 30));
  a.loginStudent("u1", "Ana", "G1");
  w.activeLevelIndex = 0; w.activeLessonIndex = 0; w.goto("leccion");
  await tick();
  assert.strictEqual(d.querySelectorAll(".ls-sky").length, 1);
  assert.match(d.querySelector(".ls-stamp").textContent, /A1-01Stamp$/);
  w.state.completedLessons.push(w.lessonId("A1", 0));
  w.renderLesson(0, 0);
  await tick();
  assert.ok(d.querySelector(".ls-stamp").classList.contains("is-stamped"));
  assert.deepStrictEqual(a.errors, []);
  w.close();
});
