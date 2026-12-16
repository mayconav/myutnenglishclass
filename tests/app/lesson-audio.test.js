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
  const caps = Array.from(w.LESSONS.A1[0].captions, (c) => c.text);
  /* espera a que termine de hablar (con tope), en vez de un tiempo fijo que falla si la maquina va lenta */
  for (let i = 0; i < 100 && !(spoken.length >= caps.length && w.player.playing === false); i++) await sleep(100);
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
