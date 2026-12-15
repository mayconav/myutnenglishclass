"use strict";
/* Panel "Your day": anillo de XP, pips de sellos, moneda de bono, avioncito del rango y tarjetas con mazo, ruta semanal y podio. */
const test = require("node:test");
const assert = require("node:assert");
const { loadApp } = require("../helpers/load-app");
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const txt = (d, id) => d.getElementById(id).textContent;

function boot() {
  const a = loadApp({ native: false });
  a.loginStudent("u1", "Erick Maycon", "901V");
  return a;
}

test("panel: anillo de XP, pips de sellos y avioncito del rango siguen al estado", async () => {
  const a = boot(), w = a.w, d = w.document;
  w.state.skillsXP = 225; w.state.stamps = ["A1", "A2"];
  w.renderHomeDash(); await sleep(30);
  assert.strictEqual(txt(d, "hd-xp"), "225");
  assert.strictEqual(txt(d, "hd-stamps"), "2/6");
  assert.strictEqual(d.getElementById("hd-xp-ring").style.strokeDasharray.replace(/\s+/g, " "), "25 100");
  const pips = [...d.querySelectorAll("#hd-stamp-pips i")];
  assert.strictEqual(pips.length, 6);
  assert.strictEqual(pips.filter((p) => p.classList.contains("on")).length, 2);
  assert.strictEqual(d.querySelector(".hd-rank-bar").style.getPropertyValue("--rk"), "25%");
  assert.strictEqual(d.querySelector(".rk-from").textContent, d.querySelector(".rk-name").textContent);
  assert.ok(d.querySelector(".rk-to").textContent.length > 0);
  assert.deepStrictEqual(a.errors.filter((e) => !/scrollIntoView/.test(e)), []);
  a.close();
});

test("panel: la meta diaria muestra tres checkpoints y la moneda de bono", async () => {
  const a = boot(), w = a.w, d = w.document;
  w.renderHomeDash(); await sleep(30);
  assert.strictEqual(d.querySelectorAll("#hd-pips .hd-pip").length, 3);
  const coin = d.querySelector("#hd-pips .hd-bonus");
  assert.ok(coin, "hay moneda de bono");
  assert.match(coin.textContent, /^\+\d+$/);
  assert.ok(!coin.classList.contains("on"), "el bono sigue apagado sin meta cumplida");
  assert.ok(parseFloat(d.getElementById("home-dash").style.getPropertyValue("--goal")) >= 0);
  a.close();
});

test("tarjetas: mazo de repaso, ruta de la semana y podio de ranking", async () => {
  const a = boot(), w = a.w, d = w.document;
  w.renderHomeDash(); w.renderHomeExtras(); await sleep(30);
  assert.ok(d.querySelector("#hx-review .hx-deck"), "el repaso lleva su mazo");
  assert.ok(d.querySelector("#hx-review .hx-btn"));
  const strip = d.querySelector("#hx-week .week-strip");
  assert.strictEqual(strip.querySelectorAll(".week-dot").length, 7);
  const wk = parseFloat(strip.style.getPropertyValue("--wk"));
  assert.ok(wk >= 0 && wk <= 1, "--wk es la fraccion de la semana recorrida");
  const pod = d.querySelector("#hx-rank .hx-podium");
  assert.ok(pod, "el ranking lleva su podio");
  assert.strictEqual(pod.querySelectorAll("span").length, 3);
  assert.match(d.getElementById("hx-rank").textContent, /Group/);
  a.close();
});
