"use strict";
/* Learning path de la portada: estado de cada nivel (sello, actual, cerrado), chips de tarjeta, pips y enlaces. */
const test = require("node:test");
const assert = require("node:assert");
const { loadApp } = require("../helpers/load-app");
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const rows = (d) => [...d.querySelectorAll("#cefr .pl")];
const chips = (d) => [...d.querySelectorAll("#cefr .pb-chip")].map((c) => c.textContent);

test("learning path: sin sesion se ve la ruta como invitacion", async () => {
  const a = loadApp({ native: false }), w = a.w, d = w.document;
  d.body.classList.remove("is-student");
  w.renderLearningPath(); await sleep(20);
  assert.strictEqual(d.getElementById("cefr").getAttribute("data-mode"), "guest");
  assert.deepStrictEqual(chips(d), ["Start here", "Ahead", "Ahead"]);
  assert.strictEqual(rows(d).length, 6);
  assert.ok(rows(d).every((r) => r.classList.contains("is-guest")));
  assert.match(rows(d)[0].querySelector(".pl-meta").textContent, /^Earn the “Neza Departures” stamp$/);
  assert.match(d.querySelector("#pl-sum span").textContent, /^6 levels · 6 stamps to collect$/);
  a.close();
});

test("learning path: alumno con A1 sellado y A2 en curso", async () => {
  const a = loadApp({ native: false }), w = a.w, d = w.document;
  a.loginStudent("u1", "Erick Maycon", "901V");
  d.body.classList.add("is-student");
  w.state.stamps = ["A1"]; w.state.currentLevelIndex = 1;
  w.state.completedLessons = [w.lessonId("A1", 0), w.lessonId("A1", 1), w.lessonId("A2", 0)];
  w.renderLearningPath(); await sleep(20);
  const r = rows(d);
  assert.ok(r[0].classList.contains("is-done"));
  assert.ok(r[1].classList.contains("is-current"));
  assert.ok(r[2].classList.contains("is-locked") && r[5].classList.contains("is-locked"));
  assert.match(r[0].querySelector(".pl-meta").textContent, /^Stamped · Neza Departures$/);
  assert.match(r[2].querySelector(".pl-meta").textContent, /^Opens after the A2 stamp$/);
  const total = w.LESSONS.A2.length;
  assert.match(r[1].querySelector(".pl-meta").textContent, new RegExp("^1 of " + total + " lessons$"));
  assert.strictEqual(r[1].querySelector(".pl-meter i").style.width, Math.round(100 / total) + "%");
  assert.deepStrictEqual(chips(d), ["You are here", "Locked", "Locked"]);
  const bands = [...d.querySelectorAll("#cefr .path-band")];
  assert.ok(bands[0].classList.contains("is-now") && bands[1].classList.contains("is-lock"));
  assert.strictEqual(bands[0].querySelectorAll(".pb-pips i.on").length, 1);
  assert.strictEqual(bands[0].querySelector(".pb-count").textContent, "1 of 2 stamps");
  const links = [...d.querySelectorAll("#cefr .path-link")];
  assert.ok(links[0].classList.contains("next") && !links[0].classList.contains("on"));
  assert.ok(!links[1].classList.contains("next"));
  assert.match(d.querySelector("#pl-sum span").textContent, /^Flying A2 · 1 of 6 stamps$/);
  a.close();
});

test("learning path: con todos los sellos aterriza y las tarjetas quedan completas", async () => {
  const a = loadApp({ native: false }), w = a.w, d = w.document;
  a.loginStudent("u1", "Erick Maycon", "901V");
  d.body.classList.add("is-student");
  w.state.stamps = w.LEVELS.map((l) => l.code); w.state.currentLevelIndex = 5;
  w.renderLearningPath(); await sleep(20);
  assert.deepStrictEqual(chips(d), ["Completed", "Completed", "Completed"]);
  assert.ok(rows(d).every((r) => r.classList.contains("is-done")));
  assert.ok([...d.querySelectorAll("#cefr .path-link")].every((l) => l.classList.contains("on")));
  assert.match(d.querySelector("#pl-sum span").textContent, /^Landed · 6 of 6 stamps$/);
  assert.deepStrictEqual(a.errors.filter((e) => !/scrollIntoView/.test(e)), []);
  a.close();
});
