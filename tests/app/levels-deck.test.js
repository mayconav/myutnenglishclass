"use strict";
const test = require("node:test");
const assert = require("node:assert");
const fs = require("fs");
const path = require("path");
const { loadApp } = require("../helpers/load-app");
const ROOT = path.resolve(__dirname, "..", "..");

test("Levels: itinerario de seis ciudades y destino en cada pase, sin duplicarse al repintar", async () => {
  const a = loadApp(); const w = a.w, d = w.document;
  a.loginStudent("u1", "Ana", "G1");
  w.goto("niveles");
  w.renderGates();
  await new Promise((r) => w.setTimeout(r, 30));
  assert.strictEqual(d.querySelectorAll("#ld-itinerary").length, 1);
  assert.strictEqual(d.querySelectorAll(".ld-stop").length, 6);
  assert.ok(d.querySelector(".ld-stop").classList.contains("is-here"));
  assert.strictEqual(d.querySelectorAll(".ld-dest").length, 6);
  assert.match(d.querySelector(".ld-dest").textContent, /New York/);
  assert.match(d.querySelector(".path-unit-kicker").textContent, /Unit 1 · Beginner/);
  assert.deepStrictEqual(a.errors, []);
  w.close();
});

test("Ningun CSS de componentes se queda fuera del build", () => {
  const order = JSON.parse(fs.readFileSync(path.join(ROOT, "scripts/css-order.json"), "utf8"));
  const missing = fs.readdirSync(path.join(ROOT, "css/components")).map((f) => "css/components/" + f)
    .filter((f) => f.endsWith(".css") && !order.includes(f));
  assert.deepStrictEqual(missing, []);
});
