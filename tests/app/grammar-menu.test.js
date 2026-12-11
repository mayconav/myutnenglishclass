"use strict";
/* Menu de Grammar: ya no hay switch "Show upcoming topics" ni contadores; el buscador sigue funcionando. */
const test = require("node:test");
const assert = require("node:assert");
const { loadApp } = require("../helpers/load-app");

test("Grammar: no existe el switch de temas proximos ni contadores por seccion", () => {
  const a = loadApp(); const d = a.w.document;
  assert.strictEqual(d.getElementById("grammar-show-soon"), null);
  assert.strictEqual(d.querySelector(".grammar-switch"), null);
  assert.strictEqual(d.querySelector(".grammar-cat-count"), null);
  assert.strictEqual(d.getElementById("grammar-ready-count").hidden, true);
  a.close();
});

test("Grammar: el buscador filtra, muestra cuantos temas encontro y se limpia", () => {
  const a = loadApp(); const d = a.w.document;
  const input = d.getElementById("grammar-search-input");
  const count = d.getElementById("grammar-ready-count");
  input.value = "adverbs";
  input.dispatchEvent(new a.w.Event("input", { bubbles: true }));
  assert.strictEqual(count.hidden, false);
  assert.ok(/topics? found$/.test(count.textContent), count.textContent);
  input.value = "zzzzqqq";
  input.dispatchEvent(new a.w.Event("input", { bubbles: true }));
  assert.strictEqual(d.getElementById("grammar-empty").hidden, false);
  input.value = "";
  input.dispatchEvent(new a.w.Event("input", { bubbles: true }));
  assert.strictEqual(count.hidden, true);
  assert.strictEqual(d.getElementById("grammar-empty").hidden, true);
  assert.strictEqual(a.errors.length, 0);
  a.close();
});
