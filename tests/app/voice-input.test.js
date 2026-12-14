"use strict";
/* Microfono: modulo comun (web y APK) y comparacion palabra por palabra. */
const test = require("node:test");
const assert = require("node:assert");
const fs = require("fs");
const path = require("path");
const { JSDOM } = require("jsdom");
const { ROOT } = require("../helpers/load-app");
const SRC = fs.readFileSync(path.join(ROOT, "js/app/voice-input.js"), "utf8");
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function load(setup) {
  const dom = new JSDOM("<body></body>", { runScripts: "outside-only", url: "https://myutnenglishclass.vercel.app/" });
  const w = dom.window;
  if (setup) setup(w);
  w.eval(SRC);
  return w;
}
/* Web Speech falso: guarda la instancia para que la prueba dispare resultado, error o fin */
function webSpeech(w) {
  const made = [];
  w.webkitSpeechRecognition = function () { made.push(this); this.start = () => { this.started = true; setTimeout(() => this.onstart && this.onstart(), 0); }; this.stop = () => { this.stopped = true; }; this.abort = () => { this.aborted = true; }; };
  return made;
}
const said = (...alts) => ({ results: [Object.assign(alts.map((t) => ({ transcript: t })), {})] });

test("sin reconocimiento de voz: supported() es false y listen avisa 'unavailable'", async () => {
  const w = load();
  assert.strictEqual(w.UTNVoice.supported(), false);
  let err = null, ended = 0;
  w.UTNVoice.listen({ onError: (c) => { err = c; }, onEnd: () => ended++ });
  await sleep(10);
  assert.strictEqual(err, "unavailable");
  assert.strictEqual(ended, 1);
});

test("web: entrega el texto, usa el idioma pedido y onEnd se llama una sola vez", async () => {
  let made; const w = load((x) => { made = webSpeech(x); });
  assert.strictEqual(w.UTNVoice.supported(), true);
  const got = []; let ended = 0, errs = 0;
  w.UTNVoice.listen({ lang: "es-MX", onResult: (t, alts) => got.push([t, Array.from(alts)]), onError: () => errs++, onEnd: () => ended++ });
  assert.strictEqual(made[0].lang, "es-MX");
  made[0].onresult(said("  hola skye ", "hola ske"));
  made[0].onend();
  assert.deepStrictEqual(got, [["hola skye", ["hola skye", "hola ske"]]]);
  assert.strictEqual(ended, 1); assert.strictEqual(errs, 0);
});

test("web: errores se traducen a codigos y un permiso negado no deja el boton pegado", () => {
  let made; const w = load((x) => { made = webSpeech(x); });
  const codes = [];
  [["not-allowed", "denied"], ["no-speech", "no-speech"], ["audio-capture", "no-mic"], ["network", "network"], ["language-not-supported", "language"], ["raro", "failed"]].forEach(([raw, want]) => {
    let ended = 0;
    w.UTNVoice.listen({ onError: (c) => codes.push([c, want]), onEnd: () => ended++ });
    made[made.length - 1].onerror({ error: raw }); made[made.length - 1].onend();
    assert.strictEqual(ended, 1);
  });
  codes.forEach(([got, want]) => assert.strictEqual(got, want));
  assert.strictEqual(codes.length, 6);
});

test("web: terminar sin decir nada cuenta como no-speech; empezar otra escucha cancela la anterior", () => {
  let made; const w = load((x) => { made = webSpeech(x); });
  let err = null; w.UTNVoice.listen({ onError: (c) => { err = c; } });
  made[0].onend(); assert.strictEqual(err, "no-speech");
  let firstEnded = 0, firstResult = 0;
  w.UTNVoice.listen({ onEnd: () => firstEnded++, onResult: () => firstResult++ });
  w.UTNVoice.listen({});
  assert.strictEqual(made[1].aborted, true);
  assert.strictEqual(firstEnded, 1, "la sesion cancelada si avisa su fin (el boton se reinicia)");
  made[1].onresult(said("tarde")); assert.strictEqual(firstResult, 0, "una sesion cancelada no entrega resultados");
});

function nativePlugin(w, opts) {
  opts = opts || {};
  const calls = [];
  const plugin = {
    checkPermissions: async () => ({ speechRecognition: opts.perm || "granted" }),
    requestPermissions: async () => { calls.push("request"); return { speechRecognition: opts.afterRequest || "granted" }; },
    available: async () => ({ available: opts.available !== false }),
    start: async (o) => { calls.push(["start", o]); if (opts.reject) throw new Error(opts.reject); return { matches: opts.matches || ["i have a dog"] }; },
    stop: async () => { calls.push("stop"); }
  };
  w.Capacitor = { isNativePlatform: () => true, isPluginAvailable: () => opts.installed !== false, Plugins: opts.installed === false ? {} : { SpeechRecognition: plugin } };
  return calls;
}

test("APK: usa el plugin, pide permiso si falta y manda el idioma", async () => {
  let calls; const w = load((x) => { calls = nativePlugin(x, { perm: "prompt" }); });
  assert.strictEqual(w.UTNVoice.supported(), true); assert.strictEqual(w.UTNVoice.isNative(), true);
  let text = null; w.UTNVoice.listen({ lang: "en-US", onResult: (t) => { text = t; } });
  await sleep(20);
  assert.strictEqual(text, "i have a dog");
  assert.strictEqual(calls[0], "request");
  assert.strictEqual(calls[1][1].language, "en-US");
  assert.strictEqual(calls[1][1].popup, false);
});

test("APK: permiso negado, sin voz y errores del plugin dan codigos claros", async () => {
  const run = async (opts) => { const w = load((x) => nativePlugin(x, opts)); let c = null, ended = 0; w.UTNVoice.listen({ onError: (e) => { c = e; }, onEnd: () => ended++ }); await sleep(20); assert.strictEqual(ended, 1); return c; };
  assert.strictEqual(await run({ perm: "denied", afterRequest: "denied" }), "denied");
  assert.strictEqual(await run({ available: false }), "unavailable");
  assert.strictEqual(await run({ reject: "No match" }), "no-speech");
  assert.strictEqual(await run({ reject: "Insufficient permissions" }), "denied");
  assert.strictEqual(await run({ reject: "algo raro" }), "failed");
});

test("APK viejo sin el plugin: no hay microfono (la web nueva no se rompe)", () => {
  const w = load((x) => nativePlugin(x, { installed: false }));
  assert.strictEqual(w.UTNVoice.supported(), false);
});

test("compare: verde las que coinciden en orden, ambar las que no", () => {
  const { compare } = load().UTNVoice;
  const ok = (r) => r.map((p) => (p.ok ? "1" : "0")).join("");
  assert.strictEqual(ok(compare("Nice to meet you.", "nice to meet you")), "1111");
  assert.strictEqual(ok(compare("Where are you from?", "where are you")), "1110");
  assert.strictEqual(ok(compare("I have two sisters.", "I have 2 sisters")), "1111", "cifras cuentan como palabra");
  assert.strictEqual(ok(compare("I'm from Mexico", "im from mexico")), "111", "apostrofes no importan");
  assert.strictEqual(ok(compare("See you later!", "later see you")), "110", "el orden importa: solo se alinea lo que va en su lugar");
  assert.strictEqual(ok(compare("See you later!", "banana")), "000");
  assert.strictEqual(compare("Hello, my name is Sofía.", "hello my name is sofia")[4].word, "Sofía.", "se muestra la palabra tal como esta escrita");
});
