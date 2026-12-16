"use strict";
/* Pie, terminal de salidas: agrega puertas, ruta A1-C2 y datos sin cambiar ningun texto ni enlace original. */
const test = require("node:test");
const assert = require("node:assert");
const { loadApp } = require("../helpers/load-app");

test("footer board: textos y enlaces originales intactos; tablero, ruta y datos una sola vez", () => {
  const a = loadApp(); const w = a.w; const d = w.document;
  w.footerPlus.init();
  const sel = [".footer-uni", ".footer-sub", ".footer-links .footer-heading", ".footer-program .footer-heading"];
  const before = sel.map((s) => d.querySelector(s).textContent);
  const btns = Array.from(d.querySelectorAll(".footer-links button"));
  const labels = btns.map((b) => b.textContent + "|" + b.getAttribute("data-goto"));
  const progBefore = d.querySelector(".footer-program").textContent;
  w.footerBoard.init();
  w.footerBoard.init(); // idempotente
  assert.deepStrictEqual(sel.map((s) => d.querySelector(s).textContent), before);
  assert.deepStrictEqual(Array.from(d.querySelectorAll(".footer-links button")).map((b) => b.textContent + "|" + b.getAttribute("data-goto")), labels);
  assert.deepStrictEqual(btns.map((b) => b.getAttribute("data-gate")), ["01", "02", "03", "04"]);
  assert.strictEqual(d.querySelectorAll(".fb-cols").length, 1);
  assert.strictEqual(d.querySelectorAll(".fb-live").length, 1);
  assert.strictEqual(d.querySelectorAll(".fb-route-wrap").length, 1);
  assert.deepStrictEqual(Array.from(d.querySelectorAll(".fb-route li b")).map((b) => b.textContent), ["A1", "A2", "B1", "B2", "C1", "C2"]);
  assert.strictEqual(d.querySelectorAll(".fb-facts li").length, 3);
  assert.ok(d.querySelector(".footer-program").textContent.startsWith(progBefore.slice(0, 60)));
  assert.ok(d.querySelector(".footer-program a[href='descargar.html']"), "el enlace de descarga sigue");
  assert.strictEqual(d.querySelectorAll(".ft-top").length, 1);
  assert.deepStrictEqual(a.errors, []);
});
