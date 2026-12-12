"use strict";
/* Calculo de la pestana Insights del profesor (js/admin-insights.js). */
const test = require("node:test");
const assert = require("node:assert");
const fs = require("fs");
const path = require("path");
const { computeInsights } = require("../../js/admin-insights.js");
const { ROOT } = require("../helpers/load-app");

const NOW = new Date(2026, 11, 11, 12, 0, 0).getTime(); // 11 dic 2026, hora local
const DAY = 86400000;
const dayStr = (ago) => {
  const d = new Date(NOW - ago * DAY), m = d.getMonth() + 1, dd = d.getDate();
  return d.getFullYear() + "-" + (m < 10 ? "0" : "") + m + "-" + (dd < 10 ? "0" : "") + dd;
};
const stu = (id, data) => ({ id, data: Object.assign({ nombre: id, grupo: "ITIC-1001V", disabled: false }, data) });

const students = [
  stu("ana", { progress: {
    lastActiveDay: dayStr(0), activeDays: [dayStr(0), dayStr(1)], completedLessons: ["A1-0", "A1-1", "A2-0"], skillsXP: 80,
    quizBest: { "passive-quiz-1": 40, "tenses-quiz-1": 100 },
    verbStats: { "go|past": { ok: 1, bad: 3 }, "see|pp": { ok: 4, bad: 0 } },
    tiTests: { A1: 5, A2: 2 } } }),
  stu("beto", { progress: {
    lastActiveDay: dayStr(2), activeDays: [dayStr(2)], completedLessons: ["A1-0"], skillsXP: 20,
    quizBest: { "passive-quiz-1": 60 },
    verbStats: { "go|past": { ok: 0, bad: 2 } },
    tiTests: { A1: 4 } } }),
  stu("carla", { progress: { lastActiveDay: dayStr(20), activeDays: [dayStr(20)], completedLessons: ["B1-3"], skillsXP: 5 } }),
  stu("dani", { progress: {} }),
  stu("eli", { grupo: "OTRO-1", progress: { lastActiveDay: dayStr(0), completedLessons: ["A1-0"], skillsXP: 1 } }),
  stu("fer", { disabled: true, progress: { lastActiveDay: dayStr(0), completedLessons: ["A1-0"], skillsXP: 1 } }),
];

test("cuenta solo alumnos activos del grupo elegido", () => {
  assert.strictEqual(computeInsights(students, { now: NOW }).total, 5);          // sin el deshabilitado
  assert.strictEqual(computeInsights(students, { now: NOW, group: "ITIC-1001V" }).total, 4);
  assert.strictEqual(computeInsights(students, { now: NOW, group: "OTRO-1" }).total, 1);
  assert.strictEqual(computeInsights(students, { now: NOW, group: "NOEXISTE" }).total, 0);
});

test("activos en 7 dias, nunca empezaron y promedio de lecciones", () => {
  const r = computeInsights(students, { now: NOW, group: "ITIC-1001V" });
  assert.strictEqual(r.activeThisWeek, 2);       // ana y beto
  assert.strictEqual(r.neverStarted, 1);         // dani
  assert.strictEqual(r.avgLessons, (3 + 1 + 1 + 0) / 4);
});

test("verbos mas fallados: suma errores y cuenta alumnos", () => {
  const r = computeInsights(students, { now: NOW, group: "ITIC-1001V" });
  assert.strictEqual(r.hardVerbs.length, 1);
  const v = r.hardVerbs[0];
  assert.strictEqual(v.key, "go|past");
  assert.strictEqual(v.bad, 5);
  assert.strictEqual(v.ok, 1);
  assert.strictEqual(v.failedBy, 2);
  assert.ok(Math.abs(v.rate - 5 / 6) < 1e-9);
});

test("quizzes: promedio de mejores notas, el mas bajo primero", () => {
  const r = computeInsights(students, { now: NOW, group: "ITIC-1001V" });
  assert.strictEqual(r.hardQuizzes[0].id, "passive-quiz-1");
  assert.strictEqual(r.hardQuizzes[0].avg, 50);
  assert.strictEqual(r.hardQuizzes[0].n, 2);
  assert.ok(!r.hardQuizzes.some((q) => q.id === "tenses-quiz-1"), "un quiz con 1 alumno no aparece si el grupo tiene 3+");
  assert.strictEqual(r.avgQuizPct, (70 + 60) / 2);   // ana 70, beto 60
});

test("Testing TI: aprobados segun TI_PASS (4 de 6)", () => {
  const r = computeInsights(students, { now: NOW, group: "ITIC-1001V" });
  const a1 = r.testingTi.find((t) => t.code === "A1"), a2 = r.testingTi.find((t) => t.code === "A2");
  assert.deepStrictEqual([a1.tried, a1.passed], [2, 2]);
  assert.deepStrictEqual([a2.tried, a2.passed], [1, 0]);
});

test("lecciones por nivel y actividad de 14 dias", () => {
  const r = computeInsights(students, { now: NOW, group: "ITIC-1001V" });
  const a1 = r.levels.find((l) => l.code === "A1");
  assert.deepStrictEqual([a1.students, a1.completions], [2, 3]);
  assert.strictEqual(r.levels.find((l) => l.code === "B1").students, 1);
  assert.strictEqual(r.activity.length, 14);
  assert.strictEqual(r.activity[13].day, dayStr(0));
  assert.strictEqual(r.activity[13].count, 1);   // ana hoy
  assert.strictEqual(r.activity[12].count, 1);   // ana ayer
  assert.strictEqual(r.activity[11].count, 1);   // beto hace 2 dias
});

test("atencion: primero los que nunca empezaron, luego los mas inactivos", () => {
  const r = computeInsights(students, { now: NOW, group: "ITIC-1001V" });
  assert.deepStrictEqual(r.attention.map((a) => a.id), ["dani", "carla"]);
  assert.strictEqual(r.attention[0].reason, "never");
  assert.strictEqual(r.attentionTotal, 2);
});

test("datos raros o vacios no rompen el calculo", () => {
  const weird = [stu("x", { progress: { quizBest: [], verbStats: "mal", completedLessons: "no", tiTests: null, activeDays: [1, null, "hoy"] } }), stu("y", {})];
  const r = computeInsights(weird, { now: NOW });
  assert.strictEqual(r.total, 2);
  assert.strictEqual(r.avgQuizPct, null);
  assert.deepStrictEqual(computeInsights([], { now: NOW }).hardVerbs, []);
  assert.strictEqual(computeInsights(null, { now: NOW }).total, 0);
});

test("la pestana Insights esta conectada en HTML, scripts y build", () => {
  const html = fs.readFileSync(path.join(ROOT, "index.html"), "utf8");
  for (const id of ["admin-tab-insights", "admin-view-insights", "insights-group", "insights-body"]) {
    assert.ok(html.includes('id="' + id + '"'), "falta #" + id);
  }
  assert.ok(html.includes("js/admin-insights.js"));
  assert.ok(fs.readFileSync(path.join(ROOT, "sw.js"), "utf8").includes("/js/admin-insights.js"));
  assert.ok(fs.readFileSync(path.join(ROOT, "css/app.bundle.min.css"), "utf8").includes(".ins-card"));
});
