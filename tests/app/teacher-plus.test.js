"use strict";
/* Meet Your Teacher: saludo con "!" separados, chips, y sin cambiar el texto original. */
const test = require("node:test");
const assert = require("node:assert");
const { loadApp } = require("../helpers/load-app");

test("teacher: el saludo conserva su texto y cada '!' queda en su span; chips una sola vez", () => {
  const a = loadApp(); const w = a.w;
  const h = w.document.querySelector(".teacher-intro-greeting");
  const before = h.textContent;
  w.teacherPlus.init();
  assert.strictEqual(h.textContent, before);
  assert.strictEqual(h.querySelectorAll(".ti-bang").length, 5);
  assert.strictEqual(w.document.querySelectorAll(".ti-chips li").length, 2);
  w.teacherPlus.init(); // idempotente
  assert.strictEqual(w.document.querySelectorAll(".ti-chips").length, 1);
  assert.strictEqual(h.querySelectorAll(".ti-bang").length, 5);
  assert.deepStrictEqual(a.errors, []);
});
