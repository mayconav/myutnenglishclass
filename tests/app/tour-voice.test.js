"use strict";
/* El recorrido de Skye suena: lee cada paso en el idioma visible y se calla al cerrar. */
const test = require("node:test");
const assert = require("node:assert");
const { loadApp } = require("../helpers/load-app");
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function fakeVoice(log) {
  return (w) => {
    let on = true;
    w.UTNSkyeVoice = {
      enabled: () => on,
      setEnabled: (v) => { on = v; log.push(["enabled", v]); },
      stop: () => log.push(["stop"]),
      say: (text, lang) => { if (on) log.push(["say", lang, text]); return on; }
    };
  };
}

test("cada paso se lee en voz alta, en ingles o espanol, y se detiene al saltar", async () => {
  const log = [];
  const a = loadApp({ native: false, beforeScripts: fakeVoice(log) }); const w = a.w;
  w.localStorage.setItem("myutn_progress_v2_u1", JSON.stringify({ tour: "pending" }));
  a.loginStudent("u1", "Ana Perez", "G1");
  await sleep(900);
  const said = () => log.filter((c) => c[0] === "say");
  assert.strictEqual(said()[0][1], "en"); assert.match(said()[0][2], /I'm Skye/);
  w.document.querySelector(".tour-next").click();
  assert.match(said()[1][2], /Six levels/);
  w.document.querySelector(".tour-lang").click();
  assert.strictEqual(said()[2][1], "es"); assert.match(said()[2][2], /Seis niveles/);
  w.document.querySelector(".tour-sound").click();
  w.document.querySelector(".tour-next").click();
  assert.strictEqual(said().length, 3, "silenciado no habla");
  w.document.querySelector(".tour-skip").click();
  assert.deepStrictEqual(log[log.length - 1], ["stop"]);
  assert.deepStrictEqual(a.errors, []);
  a.close();
});

test("con chat.js real: el recorrido usa la voz del dispositivo (en-US y es-MX) y si el navegador la bloquea, suena al tocar", async () => {
  const spoken = [];
  const a = loadApp({ native: false, beforeScripts: (w) => {
    w.SpeechSynthesisUtterance = function (t) { this.text = t; };
    w.speechSynthesis = { getVoices: () => [{ name: "Google US English", lang: "en-US" }, { name: "Paulina", lang: "es-MX" }], cancel() {}, speak: (u) => spoken.push(u) };
  } });
  const w = a.w;
  w.auth = { currentUser: { uid: "u1" }, onAuthStateChanged: (cb) => cb(w.auth.currentUser) };
  w.eval(require("fs").readFileSync(require("path").join(require("../helpers/load-app").ROOT, "js/app/chat.js"), "utf8"));
  w.localStorage.setItem("myutn_progress_v2_u1", JSON.stringify({ tour: "pending" }));
  a.loginStudent("u1", "Ana Perez", "G1");
  await sleep(900);
  assert.strictEqual(spoken.length, 1); assert.strictEqual(spoken[0].lang, "en-US");
  spoken[0].onerror({ error: "not-allowed" });
  w.document.querySelector(".tour-text").click();
  assert.strictEqual(spoken.length, 2, "reintenta con el primer toque");
  w.document.querySelector(".tour-lang").click();
  assert.strictEqual(spoken[2].lang, "es-MX"); assert.strictEqual(spoken[2].voice.name, "Paulina");
  w.document.querySelector(".tour-skip").click();
  assert.deepStrictEqual(a.errors, []);
  a.close();
});
