"use strict";
/* Encabezado, cabina de mando: agrega puertas, avion, reloj y placa de tripulante sin cambiar ningun texto, enlace ni id original. */
const test = require("node:test");
const assert = require("node:assert");
const { loadApp } = require("../helpers/load-app");

test("header deck: textos, enlaces e ids originales intactos; puertas, avion, reloj y placa una sola vez", () => {
  const a = loadApp(); const w = a.w; const d = w.document;
  w.headerPlus.init();
  const links = Array.from(d.querySelectorAll(".main-nav a")).map((x) => x.textContent + "|" + x.getAttribute("href") + "|" + x.getAttribute("data-nav"));
  const sel = [".logo-name", ".logo-tag", ".topbar-uni", ".topbar-program", "#auth-open-btn"];
  const before = sel.map((s) => d.querySelector(s).textContent);
  w.headerDeck.init();
  w.headerDeck.init(); // idempotente
  assert.deepStrictEqual(Array.from(d.querySelectorAll(".main-nav a")).map((x) => x.textContent + "|" + x.getAttribute("href") + "|" + x.getAttribute("data-nav")), links);
  assert.deepStrictEqual(sel.map((s) => d.querySelector(s).textContent), before);
  assert.deepStrictEqual(Array.from(d.querySelectorAll(".main-nav a")).map((x) => x.getAttribute("data-gate")), ["01", "02", "03", "04", "05", "06"]);
  assert.strictEqual(d.querySelectorAll(".hd-ink").length, 1);
  assert.strictEqual(d.querySelectorAll(".hd-plane").length, 1);
  assert.strictEqual(d.querySelectorAll(".hd-clock").length, 1);
  assert.match(d.querySelector(".hd-clock-t").textContent, /^\d{2}:\d{2}$/);
  assert.strictEqual(d.querySelectorAll(".hd-who").length, 1);
  assert.strictEqual(d.querySelectorAll(".hd-onboard").length, 1);
  assert.ok(d.querySelector(".hd-who #nav-student-name"), "el chip del nombre sigue siendo el mismo elemento");
  assert.ok(d.getElementById("app-header").classList.contains("hdk-on"));
  ["theme-toggle", "auth-open-btn", "header-authed-actions", "profile-open", "logout-btn", "nav-toggle", "xp-strip"].forEach((id) => assert.ok(d.getElementById(id), id));
  assert.deepStrictEqual(a.errors, []);
});

test("header deck: el nombre del alumno se sigue escribiendo en el chip y el rol copia el rango de la franja de XP", async () => {
  const a = loadApp(); const w = a.w; const d = w.document;
  w.headerDeck.init();
  d.getElementById("nav-student-name").textContent = "Ana Perez";
  assert.strictEqual(d.getElementById("nav-student-name").textContent, "Ana Perez");
  assert.strictEqual(d.querySelector(".hd-role").textContent, "Passenger");
  d.querySelector(".xps-rank .rk-name").textContent = "First Officer";
  await new Promise((r) => setTimeout(r, 20)); // el observador corre en el siguiente ciclo
  assert.strictEqual(d.querySelector(".hd-role").textContent, "First Officer");
  assert.deepStrictEqual(a.errors, []);
});
