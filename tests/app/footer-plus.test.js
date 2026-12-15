"use strict";
/* Pie de pagina: pista, boton Back to top, una sola vez, y los enlaces originales siguen igual. */
const test = require("node:test");
const assert = require("node:assert");
const { loadApp } = require("../helpers/load-app");

test("footer: se agrega la pista y 'Back to top' una sola vez; los enlaces no cambian", () => {
  const a = loadApp(); const w = a.w;
  const links = w.document.querySelectorAll(".footer-links button").length;
  w.footerPlus.init();
  w.footerPlus.init(); // idempotente
  assert.strictEqual(w.document.querySelectorAll(".ft-runway").length, 1);
  assert.strictEqual(w.document.querySelectorAll(".ft-top").length, 1);
  assert.ok(w.document.querySelector(".footer-bottom .ft-top").nextElementSibling.classList.contains("footer-stripe"));
  assert.strictEqual(w.document.querySelectorAll(".footer-links button").length, links);
  let scrolled = null; w.scrollTo = (o) => { scrolled = o; };
  w.document.querySelector(".ft-top").click();
  assert.ok(scrolled && (scrolled.top === 0 || scrolled === 0 || scrolled.top === undefined));
  assert.deepStrictEqual(a.errors, []);
});
