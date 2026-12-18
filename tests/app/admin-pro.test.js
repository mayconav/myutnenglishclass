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
  ["edit-avatar", "admin-edit-x", "edit-grupo-list", "edit-nombre", "edit-boleta", "edit-grupo", "admin-edit-save", "admin-edit-cancel", "edit-correo-display"].forEach((id) => assert.ok(d.getElementById(id), id));
  assert.strictEqual(d.getElementById("edit-grupo").getAttribute("list"), "edit-grupo-list");
  assert.ok(d.getElementById("edit-nombre").readOnly && d.getElementById("edit-boleta").readOnly, "nombre y matricula son de solo lectura");
  assert.ok(!d.getElementById("edit-grupo").readOnly, "el grupo si se edita");
  assert.strictEqual(d.querySelectorAll("#admin-shell .admin-table thead th").length, 6);
  assert.ok(d.querySelector("#admin-view-modal .amodal-head") && d.querySelector("#admin-edit-modal .amodal-head"));
  a.close();
});

test("studentViewHtml, foto de perfil y fila de la tabla", () => {
  const photo = "data:image/jpeg;base64,AAAA";
  const sandbox = { LEVEL_CODES: ["A1", "A2", "B1", "B2", "C1", "C2"], escapeHtml: (s) => String(s), activityClass: () => "ok",
    stampPips: (n) => "pips" + n, lastActiveLabel: () => "Today", lastActivityMs: () => 1, fmtDate: () => "Dec 1, 2026",
    groupOptionsHtml: () => "<option>G</option>", isInactive: () => false,
    window: { UTNIcons: { photo: (v) => (v === photo ? "<img class=\"avatar-photo\">" : ""), initials: (n) => "<svg>" + n + "</svg>" } } };
  sandbox.UTNIcons = sandbox.window.UTNIcons;
  vm.createContext(sandbox);
  vm.runInContext(["studentAvatarHtml", "metricHtml", "studentViewHtml", "rowBtn", "studentRowHtml"].map((n) => grab(n)).join("\n"), sandbox);
  vm.runInContext("var ROW_ICONS = { view: '', edit: '', off: '', on: '' };", sandbox);
  assert.ok(sandbox.studentAvatarHtml({ nombre: "A", progress: { profile: { photo } } }).includes("avatar-photo"), "usa la foto");
  assert.strictEqual(sandbox.studentAvatarHtml({ nombre: "Ana" }), "<svg>Ana</svg>", "sin foto: iniciales");
  const full = sandbox.studentViewHtml({ nombre: "A B", grupo: "G1", boleta: "1", progress: { currentLevelIndex: 2, stamps: ["1","2","3","4","5","6"], completedLessons: [1], skillsXP: 40, skillsStreak: 3 } });
  assert.ok(full.includes('data-lv="B1"') && full.includes("Certificate available") && full.includes("pips6"));
  const part = sandbox.studentViewHtml({ nombre: "A", disabled: true, progress: { stamps: ["x"] } });
  assert.ok(part.includes("Certificate not yet") && part.includes("5 stamps to go") && part.includes("Disabled") && part.includes("Unassigned"));
  const row = sandbox.studentRowHtml("u1", { nombre: "Ana", correo: "a@x.mx", boleta: "123456789", grupo: "G", progress: { stamps: ["A1"], completedLessons: [1, 2], skillsXP: 50 } });
  assert.ok(row.includes('class="st-ok"') && row.includes("ID 123456789") && row.includes("2 lessons · 50 XP") && row.includes('data-action="view"') && row.includes('data-action="edit"') && row.includes('data-action="toggle"'));
  assert.strictEqual((row.match(/<td/g) || []).length, 6, "6 columnas");
});

test("Bingo del maestro: tarjeta nueva y selector de verbos con botones", () => {
  const a = loadApp(); const w = a.w; const d = w.document;
  w.setInterval = () => 0;
  const card = d.getElementById("bingo-host-open-card");
  assert.ok(card.querySelector(".bho-head .bho-balls") && card.querySelector(".bho-body"));
  assert.strictEqual(card.querySelectorAll(".bho-balls i").length, 5);
  ["bingo-host-group-select", "bingo-host-refresh-groups-btn", "bingo-host-mode-select", "bingo-host-open-btn"].forEach((id) => assert.ok(d.getElementById(id), id));
  const sel = d.getElementById("bingo-host-mode-select");
  assert.ok(sel.hidden, "el select queda oculto pero sigue siendo la fuente del valor");
  const tower = d.createElement("script");
  tower.textContent = fs.readFileSync(path.join(ROOT, "js/app/teacher-tower.js"), "utf8");
  d.body.appendChild(tower);
  const btns = [...card.querySelectorAll(".bho-seg button")];
  assert.deepStrictEqual(btns.map((b) => b.dataset.mode), ["mixed", "irregular", "regular"]);
  assert.strictEqual(btns[0].getAttribute("aria-checked"), "true");
  btns[2].click();
  assert.strictEqual(sel.value, "regular");
  assert.strictEqual(btns[2].getAttribute("aria-checked"), "true");
  assert.strictEqual(btns[0].getAttribute("aria-checked"), "false");
  btns[1].click();
  assert.strictEqual(sel.value, "irregular");
  assert.deepStrictEqual(a.errors, []);
  a.close();
});

test("Insights: tarjetas con cabecera e icono, KPIs con icono y texto de alcance", () => {
  const a = loadApp(); const w = a.w; const d = w.document;
  if (!w.__UTN_INSIGHTS__) {
    const sc = d.createElement("script");
    sc.textContent = fs.readFileSync(path.join(ROOT, "js/admin-insights.js"), "utf8");
    d.body.appendChild(sc);
  }
  assert.ok(w.__UTN_INSIGHTS__, "admin-insights.js cargado");
  const now = Date.now();
  const mk = (n, g, days) => ({ id: n, data: { nombre: n, grupo: g, progress: { currentLevelIndex: 0, completedLessons: ["A1-0"], lastActiveDay: new Date(now - days * 86400000).toISOString().slice(0, 10) } } });
  w.__UTN_INSIGHTS__.setStudents([mk("Ana Lopez", "G1", 0), mk("Beto Ruiz", "G1", 30)], { lastActivityMs: (x) => Date.parse(x.progress.lastActiveDay) });
  const body = d.getElementById("insights-body");
  assert.strictEqual(body.querySelectorAll(".ins-kpis .admin-stat-card .asc-ico svg").length, 4, "4 KPIs con icono");
  assert.ok(body.querySelectorAll(".ins-card > .ins-card-head .ins-card-ico svg").length >= 6, "tarjetas con cabecera");
  assert.ok(body.querySelector(".ins-card.ins-c-bad") && body.querySelector(".ins-card.ins-c-activity"));
  assert.ok(body.querySelector(".ins-attn .ins-attn-av"), "avatar en alumnos a revisar");
  assert.match(d.getElementById("ins-scope").textContent, /Viewing all groups · 2 students/);
  assert.ok(d.getElementById("insights-refresh") && d.querySelector("#admin-view-insights .ins-toolbar"));
  assert.deepStrictEqual(a.errors, []);
  a.close();
});
