"use strict";
/* Panel del maestro: pestañas dentro del encabezado, pie propio y marcado de filas y tarjetas (js/auth.js). */
const test = require("node:test");
const assert = require("node:assert");
const fs = require("fs");
const path = require("path");
const vm = require("vm");
const { loadApp, ROOT } = require("../helpers/load-app");

const authSrc = fs.readFileSync(path.join(ROOT, "js/auth.js"), "utf8");
function grab(name) {            // saca una funcion de auth.js para probarla sola
  const i = authSrc.indexOf("  function " + name + "(");
  assert.ok(i >= 0, name);
  let depth = 0, j = authSrc.indexOf("{", i);
  for (let k = j; k < authSrc.length; k++) { if (authSrc[k] === "{") depth++; if (authSrc[k] === "}" && --depth === 0) return authSrc.slice(i, k + 1); }
}

test("las pestañas del panel viven en el encabezado y el pie es del maestro", () => {
  const a = loadApp(); const d = a.w.document;
  const tabs = d.querySelectorAll("#admin-shell .admin-header #admin-tabbar .group-tab");
  assert.deepStrictEqual([...tabs].map((t) => t.id), ["admin-tab-students", "admin-tab-bingo", "admin-tab-insights"]);
  assert.strictEqual(d.querySelector("#admin-shell .admin-main #admin-tabbar"), null);
  assert.ok(d.querySelector("#admin-shell .admin-header #admin-clock"));
  const foot = d.querySelector("#admin-shell #admin-footer");
  assert.ok(foot, "pie propio");
  assert.deepStrictEqual([...foot.querySelectorAll("[data-af]")].map((b) => b.dataset.af), ["students", "bingo", "insights", "export", "top"]);
  assert.ok(!foot.textContent.includes("Flight to fluency") && !foot.textContent.includes("Gate 01"), "sin contenido de alumnos");
  assert.ok(d.querySelector("#admin-view-bingo .bingo-how"));
  a.close();
});

test("las acciones del pie usan los mismos botones del panel", () => {
  const a = loadApp(); const w = a.w; const d = w.document; const hits = [];
  w.setInterval = () => 0;                      // sin temporizador vivo: el proceso de prueba debe poder terminar
  const tower = d.createElement("script");       // teacher-tower.js se carga aparte en index.html
  tower.textContent = fs.readFileSync(path.join(ROOT, "js/app/teacher-tower.js"), "utf8");
  d.body.appendChild(tower);
  assert.ok(/^\d\d:\d\d$/.test(d.getElementById("admin-clock").textContent), "reloj de Neza");
  ["admin-tab-insights", "admin-tab-bingo", "admin-export-csv"].forEach((id) => d.getElementById(id).addEventListener("click", () => hits.push(id)));
  w.scrollTo = () => {};
  d.querySelector('[data-af="insights"]').click();
  d.querySelector('[data-af="bingo"]').click();
  d.querySelector('[data-af="export"]').click();
  d.querySelector('[data-af="top"]').click();
  assert.deepStrictEqual(hits, ["admin-tab-insights", "admin-tab-bingo", "admin-export-csv"]);
  assert.deepStrictEqual(a.errors, []);
  a.close();
});

test("tarjetas de resumen con medidor y pips de sellos", () => {
  const html = [];
  const sandbox = { INACTIVE_DAYS: 7, DAY_MS: 86400000, html, $: () => ({ set innerHTML(v) { html.push(v); } }),
    isInactive: (d) => d.old, collectGroups: () => ["G1", "G2"], lastActivityMs: (d) => d.ms };
  vm.createContext(sandbox);
  vm.runInContext([grab("stampPips"), grab("activityClass"), grab("renderAdminStats")].join("\n"), sandbox);
  sandbox.renderAdminStats([{ data: { old: false } }, { data: { old: true } }, { data: { old: false, disabled: true } }, { data: { old: false } }]);
  const out = html[0];
  assert.strictEqual((out.match(/class="asc-meter"/g) || []).length, 4);
  assert.ok(out.includes("--r:1.00") && out.includes("--r:0.75") && out.includes("--r:0.25"));
  assert.strictEqual(sandbox.stampPips(2), '<i class="on"></i><i class="on"></i><i></i><i></i><i></i><i></i>');
  const now = Date.now();
  assert.strictEqual(sandbox.activityClass({ ms: now }), "ok");
  assert.strictEqual(sandbox.activityClass({ ms: now - 4 * 86400000 }), "mid");
  assert.strictEqual(sandbox.activityClass({ ms: now - 30 * 86400000 }), "off");
  assert.strictEqual(sandbox.activityClass({ ms: 0 }), "off");
});

test("ventanas de ver y editar alumno: marcado nuevo y contenido de la ficha", () => {
  const a = loadApp(); const d = a.w.document;
  ["admin-view-avatar", "admin-view-sub", "admin-view-x", "admin-view-close", "admin-view-body"].forEach((id) => assert.ok(d.getElementById(id), id));
  ["edit-avatar", "admin-edit-x", "edit-nombre-err", "edit-grupo-list", "edit-nombre", "edit-boleta", "edit-grupo", "admin-edit-save", "admin-edit-cancel", "edit-correo-display"].forEach((id) => assert.ok(d.getElementById(id), id));
  assert.strictEqual(d.getElementById("edit-grupo").getAttribute("list"), "edit-grupo-list");
  assert.ok(d.querySelector("#admin-view-modal .amodal-head") && d.querySelector("#admin-edit-modal .amodal-head"));
  a.close();
});

test("studentViewHtml e initialsOf", () => {
  const sandbox = { LEVEL_CODES: ["A1", "A2", "B1", "B2", "C1", "C2"], escapeHtml: (s) => String(s), activityClass: () => "ok",
    stampPips: (n) => "pips" + n, lastActiveLabel: () => "Today", lastActivityMs: () => 1, fmtDate: () => "Dec 1, 2026" };
  vm.createContext(sandbox);
  vm.runInContext([grab("initialsOf"), grab("metricHtml"), grab("studentViewHtml")].join("\n"), sandbox);
  assert.strictEqual(sandbox.initialsOf("Erick Maycon Aragón Villagómez"), "EV");
  assert.strictEqual(sandbox.initialsOf("  "), "?");
  const full = sandbox.studentViewHtml({ nombre: "A B", grupo: "G1", boleta: "1", progress: { currentLevelIndex: 2, stamps: [1,2,3,4,5,6].map(String), completedLessons: [1], skillsXP: 40, skillsStreak: 3 } });
  assert.ok(full.includes('data-lv="B1"') && full.includes("Certificate available") && full.includes("pips6"));
  const part = sandbox.studentViewHtml({ nombre: "A", disabled: true, progress: { stamps: ["x"] } });
  assert.ok(part.includes("Certificate not yet") && part.includes("5 stamps to go") && part.includes("Disabled") && part.includes("Unassigned"));
});
