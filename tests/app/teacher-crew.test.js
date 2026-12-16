"use strict";
/* Meet Your Teacher, cabina del capitan: agrega elementos sin cambiar ningun texto original, una sola vez. */
const test = require("node:test");
const assert = require("node:assert");
const { loadApp } = require("../helpers/load-app");

test("teacher crew: no cambia el texto original y agrega credencial, flight plan y firma una sola vez", () => {
  const a = loadApp(); const w = a.w; const d = w.document;
  const keep = [".teacher-intro-greeting", ".teacher-intro-text", ".teacher-intro-name", ".teacher-intro-role"];
  w.teacherPlus.init();
  const before = keep.map((s) => d.querySelector(s).textContent);
  const img = d.querySelector(".teacher-intro-avatar");
  w.teacherPlus.init(); // en jsdom el documento sigue "loading": se arrancan a mano
  w.teacherCrew.init();
  w.teacherCrew.init(); // idempotente
  assert.deepStrictEqual(keep.map((s) => d.querySelector(s).textContent), before);
  assert.strictEqual(d.querySelectorAll(".teacher-intro-avatar").length, 1, "la foto no se duplica");
  assert.strictEqual(d.querySelector(".teacher-intro-avatar"), img);
  assert.ok(img.parentNode.classList.contains("tc-photo"));
  assert.strictEqual(d.querySelectorAll(".tc-strip").length, 1);
  assert.strictEqual(d.querySelectorAll(".tc-stripes i").length, 4);
  assert.strictEqual(d.querySelectorAll(".tc-bar").length, 1);
  assert.ok(d.querySelectorAll(".tc-bars i").length >= 30);
  assert.strictEqual(d.querySelectorAll(".tc-deck li").length, 3);
  assert.strictEqual(d.querySelectorAll(".tc-sign").length, 1);
  assert.ok(d.querySelector(".teacher-intro-greeting").nextElementSibling.classList.contains("tc-deck"));
  assert.strictEqual(d.querySelectorAll(".ti-chips li").length, 2, "los chips de teacher-plus siguen igual");
  assert.deepStrictEqual(a.errors, []);
});
