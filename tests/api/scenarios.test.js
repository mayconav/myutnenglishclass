"use strict";
/* Pruebas de los escenarios de Skye (role-play) en api/chat.js: el prompt solo cambia con un id de la lista cerrada,
   la bandera "final" agrega el cierre con feedback, y el cobro de preguntas NO cambia (1 por respuesta exitosa).
   Sin internet: fetch se sustituye por un Firebase Auth, un Firestore y un Gemini falsos. */
const test = require("node:test");
const assert = require("node:assert");
const handler = require("../../api/chat.js");
const { SCENARIOS, systemFor } = require("../../api/_scenarios.js");

process.env.GEMINI_API_KEY = "test-gemini-key";
const realFetch = global.fetch;
test.after(() => { global.fetch = realFetch; });

const day = () => Math.floor((Date.now() - 6 * 3600000) / 86400000);
const json = (status, body) => ({ ok: status >= 200 && status < 300, status, json: async () => body, text: async () => JSON.stringify(body) });
const enc = new TextEncoder();
const sse = (texts) => {
  const bytes = enc.encode(texts.map((t) => "data: " + JSON.stringify({ candidates: [{ content: { parts: [{ text: t }] } }] }) + "\r\n\r\n").join(""));
  let sent = false;
  return new Response(new ReadableStream({ pull(c) { if (!sent) { sent = true; c.enqueue(bytes); } else c.close(); } }), { status: 200, headers: { "content-type": "text/event-stream" } });
};
function world(used = 3) {
  const w = { used, writes: 0, gemini: [] };
  global.fetch = async (url, opts = {}) => {
    url = String(url);
    if (url.includes("identitytoolkit")) return json(200, { users: [{ localId: "uid-a", emailVerified: true }] });
    if (url.includes("/documents/students/")) return json(200, { fields: { disabled: { booleanValue: false } } });
    if (url.includes("firestore.googleapis.com")) {
      if (!opts.method || opts.method === "GET") return w.used ? json(200, { fields: { day: { integerValue: String(day()) }, count: { integerValue: String(w.used) } } }) : json(404, {});
      w.used = Number(JSON.parse(opts.body).fields.count.integerValue); w.writes++; return json(200, {});
    }
    if (url.includes("generativelanguage")) { w.gemini.push(JSON.parse(opts.body)); return sse(["Nice choice! ", "Which seat do you prefer?"]); }
    throw new Error("fetch inesperado: " + url);
  };
  return w;
}
async function call(body) {
  const out = {};
  const res = { status(c) { out.code = c; return this; }, json(b) { out.body = b; return this; }, writeHead() {}, write() {}, end() {} };
  await handler({ method: "POST", headers: { authorization: "Bearer token-a" }, body }, res);
  return out;
}
const sys = (w) => w.gemini[0].system_instruction.parts[0].text;
const msgs = [{ role: "user", text: "I want a window seat" }];

test("sin escenario: el prompt de siempre (Skye de ayuda)", async () => {
  const w = world();
  const r = await call({ messages: msgs, stream: false });
  assert.strictEqual(r.code, 200);
  assert.strictEqual(sys(w), handler.SYSTEM);
});

test("con escenario valido: usa el role-play y sigue cobrando 1 pregunta", async () => {
  for (const id of Object.keys(SCENARIOS)) {
    const w = world(3);
    const r = await call({ messages: msgs, stream: false, scenario: id });
    assert.strictEqual(r.code, 200, id);
    const s = sys(w);
    assert.ok(s.includes("role-play partner") && s.includes(SCENARIOS[id].opening), id);
    assert.ok(!s.includes("THIS IS THE LAST TURN"), id);
    assert.strictEqual(w.used, 4); assert.strictEqual(w.writes, 1);
  }
});

test("final:true agrega el cierre con feedback (y solo si hay escenario valido)", async () => {
  let w = world();
  await call({ messages: msgs, stream: false, scenario: "cafe", final: true });
  assert.ok(sys(w).includes("THIS IS THE LAST TURN") && sys(w).includes("Feedback:"));
  w = world();
  await call({ messages: msgs, stream: false, final: true });
  assert.strictEqual(sys(w), handler.SYSTEM);
});

test("ids desconocidos o raros se ignoran (no hay forma de inyectar un prompt)", async () => {
  for (const bad of ["../../etc", "toString", "__proto__", "constructor", "AIRPORT", "", 5, null, {}, ["airport"]]) {
    const w = world();
    const r = await call({ messages: msgs, stream: false, scenario: bad });
    assert.strictEqual(r.code, 200);
    assert.strictEqual(sys(w), handler.SYSTEM, "id: " + JSON.stringify(bad));
  }
  assert.strictEqual(systemFor("BASE", { scenario: "airport", final: "true" }).includes("LAST TURN"), false);
});

test("en el tope diario (20) el escenario tambien responde 429 sin llamar a Gemini", async () => {
  const w = world(20);
  const r = await call({ messages: msgs, stream: false, scenario: "airport" });
  assert.strictEqual(r.code, 429); assert.strictEqual(w.gemini.length, 0);
});
