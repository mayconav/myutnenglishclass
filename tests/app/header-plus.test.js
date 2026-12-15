"use strict";
/* Encabezado: raya deslizante y barra de progreso se crean una sola vez; navegacion intacta. */
const test = require("node:test");
const assert = require("node:assert");
const { loadApp } = require("../helpers/load-app");

test("header: se crean la raya y la barra de progreso una sola vez; los enlaces no cambian", () => {
  const a = loadApp(); const w = a.w;
  const links = w.document.querySelectorAll(".main-nav a").length;
  w.headerPlus.init();
  w.headerPlus.init(); // idempotente
  assert.strictEqual(w.document.querySelectorAll(".hd-ink").length, 1);
  assert.strictEqual(w.document.querySelectorAll(".hd-progress").length, 1);
  assert.strictEqual(w.document.querySelectorAll(".main-nav a").length, links);
  assert.ok(w.document.querySelector(".hd-progress").style.getPropertyValue("--sp") !== "NaN");
  assert.deepStrictEqual(a.errors, []);
});
