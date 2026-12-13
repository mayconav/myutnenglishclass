"use strict";
/* Sello en el pasaporte: leccion nueva, puerta despejada y tarea entregada. */
const test = require("node:test");
const assert = require("node:assert");
const { loadApp } = require("../helpers/load-app");

const el = (w) => w.document.querySelector(".stamp-moment");

test("leccion nueva: cae el sello 'Lesson Done'; repetirla no lo vuelve a sellar", () => {
  const a = loadApp(); const w = a.w;
  a.loginStudent("u1", "Ana", "G1");
  w.rewardLessonDone(true, false, "A1", w.state.skillsXP);
  assert.ok(el(w).classList.contains("kind-lesson") && el(w).classList.contains("show"));
  assert.match(el(w).textContent, /Lesson\s*Done/);
  assert.strictEqual(el(w).getAttribute("role"), "status");
  assert.strictEqual(el(w).querySelector(".sm-stamp").closest("[aria-hidden=true]"), null);
  const n = w.document.querySelectorAll(".stamp-moment").length;
  w.rewardLessonDone(false, false, "A1", w.state.skillsXP); // ya la habia hecho
  assert.strictEqual(w.document.querySelectorAll(".stamp-moment").length, n);
  assert.deepStrictEqual(a.errors, []);
});

test("puerta despejada: el sello es 'Gate A1 Cleared'", () => {
  const a = loadApp(); const w = a.w;
  a.loginStudent("u1", "Ana", "G1");
  w.rewardLessonDone(true, true, "A1", w.state.skillsXP);
  assert.ok(el(w).classList.contains("kind-gate"));
  assert.match(el(w).textContent, /Gate A1\s*Cleared/);
  assert.deepStrictEqual(a.errors, []);
});

test("tarea entregada: sella solo cuando pasa de pendiente a hecha en la sesion, una vez", async () => {
  const a = loadApp(); const w = a.w;
  const day = (n) => { const d = new Date(); d.setDate(d.getDate() + n); return w.localDayKey(d); };
  a.store["assignments/G1/items/t1"] = { kind: "lesson", ref: "A1-1", title: "A1 · Lesson two", dueDay: day(3) };
  w.__UTN_ASSIGN_SET_STUDENT__("u1", { nombre: "Ana", grupo: "G1" });
  await new Promise((r) => setTimeout(r, 50));
  assert.strictEqual(w.document.querySelectorAll(".stamp-moment").length, 0, "al abrir la app no sella nada");
  w.state.completedLessons.push("A1-1");
  w.renderAssignments();
  assert.ok(el(w).classList.contains("kind-homework"));
  assert.match(el(w).textContent, /Homework\s*Sent/);
  assert.ok(el(w).textContent.includes("A1 · Lesson two"));
  el(w).classList.remove("show"); el(w).hidden = true; el(w).className = "stamp-moment";
  w.renderAssignments();
  assert.ok(!el(w).classList.contains("show"), "no se repite");
  assert.deepStrictEqual(a.errors, []);
});

test("tarea ya hecha antes de abrir la app: no se sella", async () => {
  const a = loadApp(); const w = a.w;
  const day = (n) => { const d = new Date(); d.setDate(d.getDate() + n); return w.localDayKey(d); };
  a.store["assignments/G1/items/t1"] = { kind: "lesson", ref: "A1-1", title: "Vieja", dueDay: day(3) };
  a.loginStudent("u1", "Ana", "G1");
  w.state.completedLessons.push("A1-1");
  w.__UTN_ASSIGN_SET_STUDENT__("u1", { nombre: "Ana", grupo: "G1" });
  await new Promise((r) => setTimeout(r, 50));
  assert.strictEqual(w.document.querySelectorAll(".stamp-moment").length, 0);
});
