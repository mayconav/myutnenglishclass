"use strict";
/* Tareas del profesor: calculo de "quien entrego" (js/admin-homework.js) y tarjeta del alumno (js/app/assignments.js). */
const test = require("node:test");
const assert = require("node:assert");
const { assignmentStatus, dueInfo, isDone } = require("../../js/admin-homework.js");
const { loadApp } = require("../helpers/load-app");

const NOW = new Date(2026, 11, 11, 12, 0, 0).getTime();
const stu = (id, data) => ({ id, data: Object.assign({ nombre: id, grupo: "G1", disabled: false }, data) });

test("isDone: leccion completada o quiz intentado (incluso con 0%)", () => {
  assert.ok(isDone({ kind: "lesson", ref: "A1-0" }, { completedLessons: ["A1-0"] }));
  assert.ok(!isDone({ kind: "lesson", ref: "A1-1" }, { completedLessons: ["A1-0"] }));
  assert.ok(isDone({ kind: "quiz", ref: "q1" }, { quizBest: { q1: 0 } }));
  assert.ok(!isDone({ kind: "quiz", ref: "q1" }, { quizBest: {} }));
  assert.ok(!isDone({ kind: "lesson", ref: "A1-0" }, undefined));
  assert.ok(!isDone({ kind: "otro", ref: "x" }, { completedLessons: ["x"] }));
});

test("dueInfo: faltan dias, hoy y vencida", () => {
  assert.deepStrictEqual(dueInfo("2026-12-14", NOW), { state: "upcoming", days: 3 });
  assert.deepStrictEqual(dueInfo("2026-12-11", NOW), { state: "today", days: 0 });
  assert.deepStrictEqual(dueInfo("2026-12-09", NOW), { state: "overdue", days: 2 });
});

test("assignmentStatus: separa entregaron / faltan, ignora otro grupo y bajas, ordena por nombre", () => {
  const list = [
    stu("zoe", { nombre: "Zoe", progress: { completedLessons: ["A1-0"] } }),
    stu("ana", { nombre: "Ana", progress: { completedLessons: ["A1-0", "A1-1"] } }),
    stu("beto", { nombre: "Beto", progress: {} }),
    stu("carla", { nombre: "Carla", progress: { completedLessons: ["A1-0"] }, grupo: "OTRO" }),
    stu("baja", { nombre: "Baja", progress: {}, disabled: true }),
    stu("dani", { nombre: "Dani" }),
  ];
  const r = assignmentStatus({ kind: "lesson", ref: "A1-0", dueDay: "2026-12-14" }, list, "G1", NOW);
  assert.strictEqual(r.total, 4);
  assert.deepStrictEqual(r.done.map((x) => x.name), ["Ana", "Zoe"]);
  assert.deepStrictEqual(r.pending.map((x) => x.name), ["Beto", "Dani"]);
  assert.strictEqual(r.due.state, "upcoming");
});

test("alumno: la tarjeta Homework muestra las tareas de su grupo, marca las hechas y abre lo asignado", async () => {
  const a = loadApp(); const w = a.w;
  const day = (n) => { const d = new Date(); d.setDate(d.getDate() + n); return w.localDayKey(d); };
  a.store["assignments/G1/items/t1"] = { kind: "lesson", ref: "A1-1", title: "A1 · Lesson two", dueDay: day(3) };
  a.store["assignments/G1/items/t2"] = { kind: "quiz", ref: "passive-quiz-1", slug: "passivevoice", title: "Passive Voice · Quiz 1", dueDay: day(-2), note: "Before class" };
  a.store["assignments/OTRO/items/t3"] = { kind: "lesson", ref: "A1-0", title: "No es mi grupo", dueDay: day(1) };

  w.__UTN_ASSIGN_SET_STUDENT__("u1", { nombre: "Ana", grupo: "G1" });
  await new Promise((r) => setTimeout(r, 50));
  const card = w.document.getElementById("hw-card");
  assert.strictEqual(card.hidden, false);
  assert.ok(card.textContent.includes("A1 · Lesson two"));
  assert.ok(card.textContent.includes("Passive Voice · Quiz 1"));
  assert.ok(!card.textContent.includes("No es mi grupo"));
  assert.ok(card.textContent.includes("Overdue by 2 days"));
  assert.ok(card.textContent.includes("Before class"));
  assert.ok(card.textContent.includes("2 to do"));

  /* Al completar la leccion, pasa a "Done" y baja en la lista */
  w.state.completedLessons.push("A1-1");
  w.renderAssignments();
  assert.ok(card.textContent.includes("1 to do"));
  assert.ok(card.querySelector(".hw-row.is-done"));

  /* "Start" en la leccion pendiente no existe; "Review" lleva a esa leccion */
  card.querySelector(".hw-row.is-done .hw-go").click();
  assert.strictEqual(w.activeLessonIndex, 1);

  /* El quiz abre el tema de gramatica correspondiente */
  card.querySelector(".hw-row.is-overdue .hw-go").click();
  assert.strictEqual(w.document.getElementById("grammar-panel").hidden, false);
  assert.deepStrictEqual(a.errors, []);

  /* Cerrar sesion limpia la tarjeta */
  w.__UTN_ASSIGN_SET_STUDENT__(null, null);
  assert.strictEqual(card.hidden, true);
  a.close();
});

test("alumno sin grupo o con tareas viejas no ve tarjeta", async () => {
  const a = loadApp(); const w = a.w;
  a.store["assignments/G1/items/vieja"] = { kind: "lesson", ref: "A1-0", title: "Muy vieja", dueDay: "2020-01-01" };
  w.__UTN_ASSIGN_SET_STUDENT__("u2", { nombre: "Sin grupo", grupo: "" });
  await new Promise((r) => setTimeout(r, 30));
  assert.strictEqual(w.document.getElementById("hw-card").hidden, true);
  w.__UTN_ASSIGN_SET_STUDENT__("u3", { nombre: "Ana", grupo: "G1" });
  await new Promise((r) => setTimeout(r, 30));
  assert.strictEqual(w.document.getElementById("hw-card").hidden, true, "pendiente vencida hace mas de 30 dias se oculta");
  a.close();
});
