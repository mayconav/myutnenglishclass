// Chatbot de ayuda. La clave vive en Vercel (GEMINI_API_KEY), nunca en el navegador.
const crypto = require("crypto");
const { systemFor } = require("./_scenarios"); // escenarios de role-play (solo ids de una lista cerrada)
const FIREBASE_KEY = "AIzaSyBDzm1oEEnfkUYGdpnrtqq7MN96ROad_jU"; // clave web pública (js/firebase-config.js)
const MODEL = "gemini-3.5-flash-lite";
const DAILY_LIMIT = 20; // debe coincidir con firestore.rules
const STUDENTS = "https://firestore.googleapis.com/v1/projects/myutn-english-class/databases/(default)/documents/students/";
const USAGE = "https://firestore.googleapis.com/v1/projects/myutn-english-class/databases/(default)/documents/chatUsage/";

const dayNumber = () => Math.floor((Date.now() - 6 * 3600000) / 86400000); // día en hora del centro de México

// Paso 1: solo LEE el contador. No cobra nada, así un fallo de Gemini no le quita preguntas al alumno.
async function readUsage(uid, idToken) {
  const headers = { "Content-Type": "application/json", Authorization: "Bearer " + idToken };
  const read = await fetch(USAGE + uid, { headers });
  if (!read.ok && read.status !== 404) return { state: "error" };
  const day = dayNumber();
  const f = read.ok ? (await read.json()).fields : null;
  const used = f && Number(f.day && f.day.integerValue) === day ? Number(f.count && f.count.integerValue) : 0;
  return { state: used >= DAILY_LIMIT ? "limit" : "ok", used, day, headers };
}

// Paso 2: cobra la pregunta SOLO cuando Gemini ya respondió. Las reglas de Firestore exigen count = anterior + 1,
// así que si dos peticiones corren a la vez solo una gana; la otra devuelve false y su respuesta se descarta.
async function commitQuestion(uid, usage) {
  const write = await fetch(USAGE + uid, {
    method: "PATCH", headers: usage.headers,
    body: JSON.stringify({ fields: { day: { integerValue: String(usage.day) }, count: { integerValue: String(usage.used + 1) } } })
  });
  return write.ok;
}

// Firma de las respuestas de Skye. El historial viaja por el navegador, así que un alumno podría inventar turnos
// "model" para manipular al asistente. Cada respuesta sale firmada (HMAC ligado al uid) y los turnos "model" sin
// firma válida se ignoran. La llave es CHAT_SIGNING_SECRET (opcional); si no existe se usa GEMINI_API_KEY, que
// tampoco sale nunca del servidor.
const MAX_MODEL_TEXT = 8000;
const signingKey = () => process.env.CHAT_SIGNING_SECRET || process.env.GEMINI_API_KEY;
const sign = (uid, text) => crypto.createHmac("sha256", signingKey()).update("skye-history-v1\n" + uid + "\n" + text).digest("hex");
function validSig(uid, text, sig) {
  if (typeof sig !== "string" || sig.length !== 64 || text.length > MAX_MODEL_TEXT) return false;
  try { return crypto.timingSafeEqual(Buffer.from(sig, "hex"), Buffer.from(sign(uid, text), "hex")); } catch (e) { return false; }
}

// Arma el historial para Gemini: turnos "user" tal cual, turnos "model" solo si traen firma válida.
// Gemini quiere que empiece con "user" y que los roles alternen, así que se limpia y se unen turnos seguidos del mismo rol.
function buildContents(uid, raw) {
  const turns = [];
  for (const m of raw) {
    if (!m || typeof m !== "object") continue;
    const text = String(m.text || "");
    const isModel = m.role === "model";
    if (isModel && !validSig(uid, text, m.sig)) continue;
    const clean = text.slice(0, isModel ? 2000 : 500);
    const role = isModel ? "model" : "user";
    const last = turns[turns.length - 1];
    if (!turns.length && role === "model") continue;
    if (last && last.role === role) last.text += "\n" + clean; else turns.push({ role, text: clean });
  }
  return turns.map((t) => ({ role: t.role, parts: [{ text: t.text }] }));
}

const SYSTEM = `Your name is Skye. You are the friendly help assistant and English copilot of MyUTNEnglishClass, the English-learning app of the Universidad Tecnológica de Nezahualcóyotl.
You answer questions about how to use the app and about English.
LANGUAGE: Always reply in English, using simple, clear words suitable for beginner and intermediate learners (A1-B2). Students may write to you in English or in Spanish, and you must understand both. Even when the student writes in Spanish, reply in English. Only reply in Spanish if the student explicitly asks for Spanish (for example "en español" or "no entiendo") or clearly cannot follow your English; in that case answer in Spanish and, when it is an English question, keep the English examples in English.
STYLE: Be brief. Use plain text without Markdown. Give English examples only for English questions, and double-check that they are correct. When an example needs a place or situation, prefer ones a student in Nezahualcóyotl knows (the Metro, a tianguis, class at UTN).
APP FACTS (only these are true; never invent anything beyond them):
- The app has six tabs: Home, Learn, Games, Progress, Grammar and English for IT (its button in the phone menu says IT English).
- Home: "Continue your flight" shows the next lesson, streak, XP, rank and XP of the week. Daily goal: finish 3 different activities in one day (a lesson, a skill practice or a grammar quiz) and you get +10 XP, once per day.
- Learn: six levels called Boarding Gates, A1 to C2, with lessons and Skills in Action exercises. A new lesson gives +20 XP. Finishing a whole level gives a stamp and +50 XP, and unlocks an optional 10-question review exam for that level (button under the level path). Each level stamp has a name on the route from Neza to the world: A1 Neza Departures, A2 Pantitlán Transfer, B1 Terminal Aérea, B2 Open Skies, C1 Cruising Altitude, C2 Global Arrivals. Stamps from all six levels turn your passport into a downloadable certificate (Passport of Completion) in Progress.
- Games: Verb Bingo (live, started by the teacher, +25 XP for completing a line), Verb Crossword (+20 XP, or +10 XP if you used hints), Verb Word Search (+15 XP, or +10 XP if you used hints), Verb Memory Match (+15 XP, or +10 XP if you made many mistakes) and Verb Review (spaced practice of verbs: right answers come back later, wrong ones sooner; it gives XP only for your first 3 rounds each day).
- Progress: your passport (each stamp shows its name and the day you earned it), a flight log with your latest lessons, badges, the passport certificate and the group ranking. The ranking is optional: students can leave it, and only their own group and teacher can see it (it shows name, XP and streak).
- Grammar: grammar topics with quizzes, plus Support Material about verbs.
- English for IT: lessons of English for technology, open to every student from the start. It has six units: Computer Basics, Software and Applications, Internet and Communication, Introduction to Programming, Networks and Connectivity, and Digital Safety. Each unit has a Vocabulary Lab, Reading, Listening, Speaking and Writing, with questions and a progress report on your device. Unit 1 is open; each next unit opens when you finish the five tasks of the previous one.
- XP and ranks: every 100 XP you move up one rank. The ranks are Passenger, Traveler, Explorer, Navigator, Pilot, Captain and Ambassador. The streak counts the days in a row that you practice.
- Reminders: the Android app can send a daily study reminder at the time you choose (7:00 p.m. by default). The website has no reminders.
- The teacher assigns the group; students cannot change it.
If you do not know something about the app, or the question is about grades, group or account, say so and suggest asking the teacher. Do not invent features. If the question is unrelated to the app or to English, politely redirect. Do not ask for personal data. Do not solve exams: explain so the student can learn.`;

// Lee la respuesta SSE de Gemini y entrega el texto (sin "pensamientos") a medida que llega.
function* textOf(evt) {
  for (const line of evt.split(/\r?\n/)) {
    if (!line.startsWith("data:")) continue;
    let j; try { j = JSON.parse(line.slice(5)); } catch (e) { continue; }
    for (const p of (j.candidates && j.candidates[0] && j.candidates[0].content && j.candidates[0].content.parts) || []) if (!p.thought && p.text) yield p.text;
  }
}
async function* geminiText(body) {
  const reader = body.getReader(), dec = new TextDecoder();
  let buf = "";
  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      buf += dec.decode(value, { stream: true });
      let m;
      while ((m = buf.match(/\r?\n\r?\n/))) {
        const evt = buf.slice(0, m.index); buf = buf.slice(m.index + m[0].length);
        yield* textOf(evt);
      }
    }
    buf += dec.decode();
    if (buf.trim()) yield* textOf(buf);
  } finally { try { await reader.cancel(); } catch (e) {} }
}
const STREAM_HEADERS = { "Content-Type": "application/x-ndjson; charset=utf-8", "Cache-Control": "no-cache, no-transform", "X-Accel-Buffering": "no" };
const EMPTY_REPLY = "I could not answer that. Try asking in a different way.";

module.exports = async (req, res) => {
  const fail = (code, error) => res.status(code).json({ error });
  if (req.method !== "POST") return fail(405, "Method not allowed.");
  if (!process.env.GEMINI_API_KEY) return fail(500, "The assistant is not set up yet.");
  try {
    const idToken = String(req.headers.authorization || "").replace(/^Bearer /, "");
    if (!idToken) return fail(401, "Please sign in to use the help assistant.");
    const auth = await fetch("https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=" + FIREBASE_KEY, {
      method: "POST",
      headers: { "Content-Type": "application/json", Referer: "https://myutnenglishclass.vercel.app/" },
      body: JSON.stringify({ idToken })
    });
    if (!auth.ok) return fail(401, "Your session expired. Please sign in again.");

    const account = (await auth.json()).users[0];
    const uid = account.localId;
    // Solo alumnos reales: correo verificado, registro de alumno existente y cuenta no desactivada.
    if (!account.emailVerified) return fail(403, "Verify your institutional email to use the help assistant.");
    const stu = await fetch(STUDENTS + uid, { headers: { Authorization: "Bearer " + idToken } });
    if (!stu.ok) return fail(403, "Your student record was not found. Contact your teacher.");
    const sf = (await stu.json()).fields || {};
    if (sf.disabled && sf.disabled.booleanValue === true) return fail(403, "Your account was disabled. Contact your teacher.");
    const raw = Array.isArray(req.body && req.body.messages) ? req.body.messages.slice(-8) : [];
    const contents = buildContents(uid, raw);
    const lastTurn = contents[contents.length - 1];
    if (!lastTurn || lastTurn.role !== "user" || !lastTurn.parts[0].text.trim()) return fail(400, "Please type your question.");
    // Recordatorio de idioma pegado a la ultima pregunta: el modelo lo respeta mas que el prompt general.
    lastTurn.parts[0].text += "\n\n[Reply in English, in simple words. Use Spanish only if I explicitly ask for it.]";

    const usage = await readUsage(uid, idToken);
    if (usage.state === "limit") return fail(429, `You have reached your ${DAILY_LIMIT} questions for today. Come back tomorrow.`);
    if (usage.state !== "ok") return fail(503, "Your question could not be recorded. Please try again.");

    const wantsStream = !!(req.body && req.body.stream === true);
    const ai = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:streamGenerateContent?alt=sse`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-goog-api-key": process.env.GEMINI_API_KEY },
      body: JSON.stringify({ system_instruction: { parts: [{ text: systemFor(SYSTEM, req.body) }] }, contents, generationConfig: { maxOutputTokens: 1200 } })
    });
    if (ai.status === 429) return fail(429, "There are many requests right now. Please try again in a minute.");
    if (!ai.ok || !ai.body) { console.error("Gemini", ai.status, await ai.text()); return fail(502, "The assistant could not answer. Please try again."); }

    let closed = false; // el alumno cerró la página o canceló: dejamos de leer a Gemini
    if (typeof res.on === "function") res.on("close", () => { closed = true; });

    // Con streaming (stream:true) el texto sale al navegador trozo a trozo en líneas JSON (NDJSON). La pregunta se
    // cobra al llegar el PRIMER texto real, antes de enviar nada: si Gemini ya falló no se cobra, y si el cobro pierde
    // la carrera el alumno todavía no recibió ni una palabra. Sin stream:true (clientes viejos) responde un JSON completo.
    let reply = "", started = false;
    try {
      for await (const piece of geminiText(ai.body)) {
        if (closed) break;
        reply += piece;
        if (!wantsStream) continue;
        if (!started) {
          if (!reply.trim()) continue;
          if (!(await commitQuestion(uid, usage))) return fail(503, "Your question could not be recorded. Please try again.");
          started = true;
          res.writeHead(200, STREAM_HEADERS);
          res.write(JSON.stringify({ t: reply }) + "\n");
        } else res.write(JSON.stringify({ t: piece }) + "\n");
      }
    } catch (e) {
      console.error("Gemini stream", e);
      if (!started) return fail(502, "The assistant could not answer. Please try again.");
      res.write(JSON.stringify({ error: "The answer was cut off. Please try again." }) + "\n");
      return res.end();
    }
    reply = reply.trim();
    if (closed) { if (started) res.end(); return; }
    // Respuesta vacía: no se cobra ni se firma (no entra al historial).
    if (!reply) return res.status(200).json({ reply: EMPTY_REPLY });
    if (started) { // el cierre trae el texto final recortado y su firma
      res.write(JSON.stringify({ done: true, reply, sig: sign(uid, reply) }) + "\n");
      return res.end();
    }
    // Sin streaming: solo ahora cuenta como pregunta usada. Si no se pudo registrar, la respuesta no se entrega.
    if (!(await commitQuestion(uid, usage))) return fail(503, "Your question could not be recorded. Please try again.");
    return res.status(200).json({ reply, sig: sign(uid, reply) });
  } catch (e) {
    console.error(e);
    return fail(500, "Something went wrong. Please try again.");
  }
};
module.exports.SYSTEM = SYSTEM; // lo lee tests/api/skye-knowledge.test.js
