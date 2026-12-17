"use strict";
const test = require("node:test");
const assert = require("node:assert");
const { loadApp } = require("../helpers/load-app");

function open(w) { w.goto("testingti"); return w.document; }

test("English for IT abre para cualquier alumno y muestra las 6 unidades con tema y gramatica", () => {
  const a = loadApp(); const w = a.w; const d = open(w);
  assert.ok(!d.getElementById("view-testingti").hidden);
  assert.strictEqual(d.querySelectorAll("#eit-units .lesson-tab").length, 6);
  assert.ok(d.querySelector(".eit-hero h3").textContent === "Computer Basics");
  assert.ok(d.querySelectorAll(".eit-hero .eit-chip").length >= 5);
  assert.strictEqual(d.querySelector("#view-testingti .gates-grid"), null, "ya no hay examenes en esta seccion");
  assert.deepStrictEqual(a.errors, []);
  a.close();
});

test("Unidad 1: las cinco habilidades se dibujan y el Vocabulary Lab trae su practica", () => {
  const a = loadApp(); const w = a.w; const d = open(w);
  const tabs = [...d.querySelectorAll("#eit-skills .lesson-tab")];
  assert.deepStrictEqual(tabs.map((t) => t.textContent), ["Vocabulary Lab", "Reading", "Listening", "Speaking", "Writing"]);
  ["Spelling challenge", "Match the picture", "Flashcards", "Review"].forEach((h) => assert.ok(d.getElementById("eit-body").textContent.includes(h), h));
  assert.strictEqual(d.querySelectorAll(".eit-tile").length, 5);
  assert.strictEqual(d.querySelectorAll(".eit-flip").length, 6);
  tabs.slice(1).forEach((t, i) => { d.querySelectorAll("#eit-skills .lesson-tab")[i + 1].click(); assert.ok(d.querySelector(".eit-main").textContent.length > 40); });
  assert.deepStrictEqual(a.errors, []);
  a.close();
});

test("las respuestas se califican y el reporte de unidad cuenta tareas hechas", () => {
  const a = loadApp(); const w = a.w; const d = open(w);
  const row = d.querySelector(".eit-practice .eit-row input");
  row.value = " " + row.dataset.answer.toUpperCase() + " ";
  row.parentNode.parentNode.querySelector('[data-eit="check"]').click();
  assert.ok(row.classList.contains("ok"));
  row.value = "xxx"; row.parentNode.parentNode.querySelector('[data-eit="check"]').click();
  assert.ok(row.classList.contains("bad"));
  d.querySelectorAll("#eit-skills .lesson-tab")[1].click();
  d.querySelectorAll(".eit-quiz .quiz-q").forEach((q) => q.querySelector('[data-ok="1"]').click());
  assert.ok(d.getElementById("eit-prog").textContent.includes("1"));
  assert.ok(d.querySelector("#eit-report li.is-done b").textContent === "Reading");
  assert.ok(d.querySelectorAll("#eit-skills .lesson-tab")[1].classList.contains("done"));
  assert.deepStrictEqual(a.errors, []);
  a.close();
});

test("Writing: el boton de terminar espera 5 oraciones", () => {
  const a = loadApp(); const w = a.w; const d = open(w);
  d.querySelectorAll("#eit-skills .lesson-tab")[4].click();
  const btn = d.getElementById("eit-done-writing"), ta = d.getElementById("eit-text");
  assert.ok(btn.disabled);
  ta.value = "One. Two. Three. Four. Five."; ta.dispatchEvent(new w.Event("input", { bubbles: true }));
  assert.ok(!btn.disabled);
  assert.ok(d.querySelectorAll(".eit-criteria li").length === 4);
  a.close();
});

test("Unidades 2 a 6 muestran tema y gramatica, sin lecciones inventadas", () => {
  const a = loadApp(); const w = a.w; const d = open(w);
  for (let i = 1; i < 6; i++) {
    d.querySelectorAll("#eit-units .lesson-tab")[i].click();
    assert.ok(d.querySelector(".eit-pending"), "unidad " + (i + 1));
    assert.strictEqual(d.getElementById("eit-skills"), null);
    assert.ok(d.querySelectorAll(".eit-hero .eit-chip").length >= 4);
  }
  assert.deepStrictEqual(a.errors, []);
  a.close();
});
