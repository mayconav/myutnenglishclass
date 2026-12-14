"use strict";
/* Skye: boton de microfono (dictado), selector EN/ES, aviso unico y Speaking "esto fue lo que entendi". */
const test = require("node:test");
const assert = require("node:assert");
const fs = require("fs");
const path = require("path");
const { loadApp, ROOT } = require("../helpers/load-app");
const CHAT = fs.readFileSync(path.join(ROOT, "js/app/chat.js"), "utf8");
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function speech(w) {
  const made = [];
  w.webkitSpeechRecognition = function () { made.push(this); this.start = () => {}; this.stop = () => { this.stopped = true; }; this.abort = () => {}; };
  return made;
}
const say = (t) => ({ results: [[{ transcript: t }]] });

function boot(opts) {
  opts = opts || {};
  let made = [];
  const a = loadApp({ native: false, beforeScripts: (w) => { if (opts.speech !== false) made = speech(w); } });
  const w = a.w, sent = [];
  w.auth = { currentUser: { uid: "u1", getIdToken: async () => "t" }, onAuthStateChanged: (cb) => cb(w.auth.currentUser) };
  w.fetch = async (url, init) => { sent.push(JSON.parse(init.body).messages.slice(-1)[0].text); return { ok: true, headers: { get: () => "application/json" }, json: async () => ({ reply: "Hi there", sig: "s" }) }; };
  w.eval(CHAT);
  const q = (s) => w.document.querySelector(s);
  return { a, w, q, sent, made: () => made };
}

test("sin reconocimiento de voz el chat queda igual: no hay boton de microfono ni selector", () => {
  const { q } = boot({ speech: false });
  assert.ok(q(".chat-mic").hidden); assert.ok(q(".chat-mic-lang").hidden);
  assert.ok(q(".chat-form input") && q(".chat-form button:last-child"), "escribir y enviar siguen ahi");
});

test("primer toque: aviso de privacidad; 'Continue' lo recuerda y abre el microfono en ingles", () => {
  const { q, made, w } = boot();
  assert.ok(!q(".chat-mic").hidden && !q(".chat-mic-lang").hidden);
  q(".chat-mic").click();
  assert.strictEqual(q(".chat-mic-notice").hidden, false);
  assert.match(q(".chat-mic-notice").textContent, /does not record or save your audio/);
  assert.strictEqual(made().length, 0, "todavia no escucha");
  q(".chat-mic-go").click();
  assert.strictEqual(q(".chat-mic-notice").hidden, true);
  assert.strictEqual(made()[0].lang, "en-US");
  assert.ok(q(".chat-mic").classList.contains("is-listening"));
  assert.strictEqual(q(".chat-form input").placeholder, "Listening…");
  assert.strictEqual(w.localStorage.getItem("utn-mic-ok"), "1");
});

test("dictado: lo que dices se manda como pregunta y el boton vuelve a la normalidad", async () => {
  const { q, made, sent, w } = boot();
  w.localStorage.setItem("utn-mic-ok", "1");
  q(".chat-mic").click();
  assert.strictEqual(q(".chat-mic-notice").hidden, true, "ya aceptado: no vuelve a salir el aviso");
  made()[0].onresult(say("How do I earn XP")); made()[0].onend();
  await sleep(30);
  assert.deepStrictEqual(sent, ["How do I earn XP"]);
  assert.ok(!q(".chat-mic").classList.contains("is-listening"));
  assert.strictEqual(q(".chat-form input").placeholder, "Type your question");
  assert.strictEqual(q(".chat-mic").disabled, false);
});

test("selector EN/ES: cambia el idioma del reconocedor y se recuerda", () => {
  const { q, made, w } = boot();
  w.localStorage.setItem("utn-mic-ok", "1");
  assert.strictEqual(q(".chat-mic-lang").textContent, "EN");
  q(".chat-mic-lang").click();
  assert.strictEqual(q(".chat-mic-lang").textContent, "ES");
  assert.strictEqual(w.localStorage.getItem("utn-chat-mic-lang"), "es");
  q(".chat-mic").click();
  assert.strictEqual(made()[0].lang, "es-MX");
  q(".chat-mic-lang").click(); /* en plena escucha: reinicia en el idioma nuevo */
  assert.strictEqual(made()[1].lang, "en-US");
});

test("permiso negado: mensaje claro y se puede seguir escribiendo", () => {
  const { q, made, w } = boot();
  w.localStorage.setItem("utn-mic-ok", "1");
  q(".chat-mic").click();
  made()[0].onerror({ error: "not-allowed" }); made()[0].onend();
  assert.strictEqual(q(".chat-mic-msg").hidden, false);
  assert.match(q(".chat-mic-msg").textContent, /microphone is blocked/);
  assert.ok(!q(".chat-mic").classList.contains("is-listening"));
  assert.strictEqual(q(".chat-form input").disabled, false);
});

test("segundo toque detiene la escucha; 'Not now' cierra el aviso sin abrir el microfono", () => {
  const { q, made, w } = boot();
  q(".chat-mic").click(); q(".chat-mic-no").click();
  assert.strictEqual(q(".chat-mic-notice").hidden, true); assert.strictEqual(made().length, 0);
  w.localStorage.setItem("utn-mic-ok", "1");
  q(".chat-mic").click(); q(".chat-mic").click();
  assert.strictEqual(made()[0].stopped, true);
});

test("Speaking: muestra lo que entendio palabra por palabra, sin calificacion, y da XP una sola vez", () => {
  let made; const a = loadApp({ native: false, beforeScripts: (w) => { made = speech(w); } }); const w = a.w;
  w.localStorage.setItem("utn-mic-ok", "1");
  const body = w.document.createElement("div"); w.document.body.appendChild(body);
  const before = w.state.skillsXP;
  w.renderSpeakingExercise({ phrases: [{ en: "Where are you from?", es: "Asking about origin" }] }, body);
  body.querySelector(".record").click();
  assert.strictEqual(made[0].lang, "en-US");
  made[0].onresult(say("where are you")); made[0].onend();
  const words = Array.from(body.querySelectorAll(".say-words span"), (s) => s.className + ":" + s.textContent);
  assert.deepStrictEqual(words, ["say-ok:Where", "say-ok:are", "say-ok:you", "say-miss:from?"]);
  const fb = body.querySelector(".speaking-feedback").textContent;
  assert.match(fb, /understood 3 of 4 words/); assert.match(fb, /What I heard: “where are you”/);
  assert.doesNotMatch(fb, /%|Excellent|pronunciation/i, "no hay porcentaje ni juicio de pronunciacion");
  assert.strictEqual(w.state.skillsXP, before + 4);
  body.querySelector(".record").click(); made[1].onresult(say("where are you from")); made[1].onend();
  assert.strictEqual(w.state.skillsXP, before + 4, "intentar de nuevo no suma mas XP");
  assert.match(body.querySelector(".say-sum").textContent, /every word/);
});

test("Speaking sin microfono: quedan Listen y Slow, no hay boton Practice ni XP regalado", () => {
  const a = loadApp({ native: false, beforeScripts: (w) => { w.speechSynthesis = { cancel() {}, speak() {}, getVoices: () => [] }; w.SpeechSynthesisUtterance = function (t) { this.text = t; }; } }); const w = a.w;
  const body = w.document.createElement("div"); w.document.body.appendChild(body);
  const before = w.state.skillsXP;
  w.renderSpeakingExercise({ phrases: [{ en: "See you later!", es: "x" }] }, body);
  assert.ok(body.querySelector(".listen")); assert.ok(body.querySelector(".listen-slow"));
  assert.strictEqual(body.querySelector(".record"), null);
  assert.ok(body.querySelector(".speaking-progress").hidden, "sin microfono no hay contador de frases");
  assert.strictEqual(w.state.skillsXP, before);
});

test("Speaking: Slow habla mas despacio que Listen", () => {
  const spoken = [];
  const a = loadApp({ native: false, beforeScripts: (w) => { w.speechSynthesis = { cancel() {}, speak(u) { spoken.push(u); }, getVoices: () => [] }; w.SpeechSynthesisUtterance = function (t) { this.text = t; }; } }); const w = a.w;
  const body = w.document.createElement("div"); w.document.body.appendChild(body);
  w.renderSpeakingExercise({ phrases: [{ en: "Nice to meet you.", es: "x" }] }, body);
  body.querySelector(".listen").click(); body.querySelector(".listen-slow").click();
  assert.strictEqual(spoken.length, 2);
  assert.strictEqual(spoken[0].text, "Nice to meet you."); assert.strictEqual(spoken[1].text, "Nice to meet you.");
  assert.ok(spoken[1].rate < spoken[0].rate, "Slow es mas lento");
});

test("Speaking en la app: Listen usa el plugin TextToSpeech del telefono", () => {
  const calls = [];
  const a = loadApp({ native: true, beforeScripts: (w) => { w.Capacitor.Plugins = Object.assign(w.Capacitor.Plugins || {}, { TextToSpeech: { speak: (o) => { calls.push(o); return Promise.resolve(); }, stop: () => Promise.resolve() } }); } }); const w = a.w;
  const body = w.document.createElement("div"); w.document.body.appendChild(body);
  w.renderSpeakingExercise({ phrases: [{ en: "Where are you from?", es: "x" }] }, body);
  body.querySelector(".listen-slow").click();
  assert.strictEqual(calls.length, 1); assert.strictEqual(calls[0].text, "Where are you from?"); assert.strictEqual(calls[0].lang, "en-US"); assert.ok(calls[0].rate < 0.7);
});

test("compareBest: usa la alternativa del reconocedor que mas palabras acierta", () => {
  const a = loadApp({ native: false }); const w = a.w;
  const r = w.UTNVoice.compareBest("Nice to meet you.", ["nice to beat you", "nice to meet you"], "nice to beat you");
  assert.strictEqual(r.hit, 4); assert.strictEqual(r.said, "nice to meet you");
  const none = w.UTNVoice.compareBest("See you later!", [], "");
  assert.strictEqual(none.hit, 0); assert.strictEqual(none.parts.length, 3);
});

test("Speaking: las palabras ambar se tocan para oirlas, y la frase lograda suma al contador", () => {
  let made; const spoken = [];
  const a = loadApp({ native: false, beforeScripts: (w) => { made = speech(w); w.speechSynthesis = { cancel() {}, speak(u) { spoken.push(u); }, getVoices: () => [] }; w.SpeechSynthesisUtterance = function (t) { this.text = t; }; } }); const w = a.w;
  w.localStorage.setItem("utn-mic-ok", "1");
  const body = w.document.createElement("div"); w.document.body.appendChild(body);
  w.renderSpeakingExercise({ phrases: [{ en: "Where are you from?", es: "x" }, { en: "See you later!", es: "y" }] }, body);
  const prog = body.querySelector(".speaking-progress");
  assert.match(prog.textContent, /0 of 2/);
  const card = body.querySelector(".speaking-phrase");
  card.querySelector(".record").click();
  made[0].onresult(say("where are you")); made[0].onend();
  const miss = card.querySelector("button.say-miss"); assert.ok(miss); assert.strictEqual(miss.textContent, "from?");
  miss.click(); assert.strictEqual(spoken[spoken.length - 1].text, "from");
  assert.match(prog.textContent, /0 of 2/);
  card.querySelector(".record").click();
  assert.match(card.querySelector(".record").textContent, /Listening/);
  made[1].onresult(say("where are you from")); made[1].onend();
  assert.ok(card.classList.contains("got-it")); assert.match(prog.textContent, /1 of 2/);
  card.querySelector(".record").click(); made[2].onresult(say("where are you from")); made[2].onend();
  assert.match(prog.textContent, /1 of 2/, "repetir una frase lograda no cuenta doble");
});
