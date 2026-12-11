"use strict";
/* Audio de las lecciones: el boton Play lee cada linea con la voz del dispositivo. */
const test = require("node:test");
const assert = require("node:assert");
const { loadApp } = require("../helpers/load-app");

function withSynth(w) {
  const spoken = [];
  w.SpeechSynthesisUtterance = function (t) { this.text = t; };
  w.speechSynthesis = { getVoices: () => [], cancel() {}, speak(u) { spoken.push(u); setTimeout(() => u.onend && u.onend(), 0); } };
  return spoken;
}
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

test("Play lee en voz alta las lineas de la leccion en orden", async () => {
  let spoken;
  const a = loadApp({ beforeScripts: (w) => { spoken = withSynth(w); } }); const w = a.w;
  w.renderLesson(0, 0);
  w.document.getElementById("player-play").click();
  await sleep(1800);
  const caps = Array.from(w.LESSONS.A1[0].captions, (c) => c.text);
  assert.deepStrictEqual(spoken.map((u) => u.text), caps);
  assert.strictEqual(spoken[0].lang, "en-US");
  assert.strictEqual(w.player.playing, false, "al terminar vuelve al icono de play");
  a.close();
});

test("sin voz disponible muestra la transcripcion en lugar de quedarse mudo", () => {
  const a = loadApp(); const w = a.w;
  w.renderLesson(0, 0);
  w.document.getElementById("player-play").click();
  assert.match(w.document.getElementById("player-caption").textContent, /no English voice/);
  a.close();
});
