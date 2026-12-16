"use strict";
const test = require("node:test");
const assert = require("node:assert");
const { loadApp } = require("../helpers/load-app");

test("Skill Tests: cuatro mostradores y equipaje, sin duplicarse al repintar", async () => {
  const a = loadApp(); const w = a.w, d = w.document;
  a.loginStudent("u1", "Ana", "G1");
  w.goto("habilidades");
  w.openSkillsHub();
  await new Promise((r) => w.setTimeout(r, 30));
  assert.strictEqual(d.querySelectorAll("#sd-bags").length, 1);
  assert.strictEqual(d.querySelectorAll(".sd-desk").length, 4);
  assert.match(d.querySelector("#sd-bags").textContent, /0 \/ 4 checked in/);
  assert.deepStrictEqual(a.errors, []);
  w.close();
});
