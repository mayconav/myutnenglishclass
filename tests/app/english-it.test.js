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

const sentences = (t) => t.split(/[.!?]+/).filter((x) => x.trim()).length;

test("las 6 lecciones estan completas: 6 palabras, dialogo largo, 3 preguntas por habilidad y escritura de 5+ oraciones", () => {
  const a = loadApp(); const w = a.w;
  assert.strictEqual(w.EIT_LESSONS.length, 6);
  w.EIT_LESSONS.forEach((raw, n) => {
    const L = w.eitLesson(n), tag = "unidad " + (n + 1);
    assert.strictEqual(L.words.length, 6, tag);
    L.words.forEach((x) => { assert.strictEqual(x.length, 6, tag + " " + x[0]); assert.ok(/^\/.+\/$/.test(x[4]), tag + " pronunciacion " + x[0]); assert.ok(x[5].toLowerCase().includes(x[0].toLowerCase()), tag + " ejemplo de " + x[0]); });
    assert.strictEqual(new Set(L.words.map((x) => x[3])).size, 6, tag + " imagenes distintas");
    assert.strictEqual(new Set(L.match.map((i) => L.words[i][3])).size, L.match.length, tag + " match");
    if (n > 0) assert.ok(L.dialog.join(" ").split(/\s+/).length >= 95, tag + " dialogo de 40 a 60 s");
    ["vocabulary", "reading", "listening"].forEach((k) => {
      assert.strictEqual(L.quiz[k].length, 3, tag + " " + k);
      L.quiz[k].forEach((q) => { assert.ok(q[1][q[2]], tag + " indice correcto: " + q[0]); assert.strictEqual(new Set(q[1]).size, q[1].length, tag + " opciones repetidas: " + q[0]); });
    });
    assert.strictEqual(L.gaps.length, 3, tag);
    L.gaps.forEach((g) => { assert.ok(g[0].includes("___"), tag); assert.ok((L.dialog.join(" ") + " ").toLowerCase().includes(g[1].toLowerCase()), tag + " hueco " + g[1]); });
    assert.strictEqual(L.speakQ.length, 3, tag);
    assert.ok(sentences(L.example) >= 5 && sentences(L.example) <= 8, tag + " ejemplo de escritura");
    assert.ok(sentences(L.model) >= 4, tag + " modelo de speaking");
  });
  a.close();
});

test("cada unidad se abre al terminar las 5 tareas de la anterior y todas se dibujan sin errores", () => {
  const a = loadApp(); const w = a.w; const d = open(w);
  for (let i = 0; i < 6; i++) {
    d.querySelectorAll("#eit-units .lesson-tab")[i].click();
    if (i === 0) assert.ok(!d.querySelector(".eit-locked"));
    else assert.ok(d.querySelector(".eit-locked"), "unidad " + (i + 1) + " bloqueada");
  }
  /* terminar la unidad 2 no abre la 3 si la 1 sigue pendiente */
  w.localStorage.setItem("utn_eit_u2", JSON.stringify({ vocabulary: 1, reading: 1, listening: 1, speaking: 1, writing: 1 }));
  d.querySelectorAll("#eit-units .lesson-tab")[2].click();
  assert.ok(d.querySelector(".eit-locked"));
  for (let i = 0; i < 5; i++) w.localStorage.setItem("utn_eit_u" + (i + 1), JSON.stringify({ vocabulary: 1, reading: 1, listening: 1, speaking: 1, writing: 1 }));
  for (let i = 0; i < 6; i++) {
    d.querySelectorAll("#eit-units .lesson-tab")[i].click();
    assert.ok(!d.querySelector(".eit-locked"), "unidad " + (i + 1) + " abierta");
    assert.ok(d.querySelector(".eit-word-card"), "unidad " + (i + 1) + " con lecciones");
    ["Reading", "Listening", "Speaking", "Writing"].forEach((_, k) => { d.querySelectorAll("#eit-skills .lesson-tab")[k + 1].click(); assert.ok(d.querySelector(".eit-main").textContent.length > 60); });
    d.querySelectorAll("#eit-skills .lesson-tab")[0].click();
  }
  assert.deepStrictEqual(a.errors, []);
  a.close();
});
