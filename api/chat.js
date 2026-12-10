// Chatbot de ayuda. La clave vive en Vercel (GEMINI_API_KEY), nunca en el navegador.
const FIREBASE_KEY = "AIzaSyBDzm1oEEnfkUYGdpnrtqq7MN96ROad_jU"; // clave web pública (js/firebase-config.js)
const MODEL = "gemini-3.5-flash-lite";
const DAILY_LIMIT = 20; // debe coincidir con firestore.rules
const USAGE = "https://firestore.googleapis.com/v1/projects/myutn-english-class/databases/(default)/documents/chatUsage/";

// Suma 1 al contador del día (hora del centro de México). Las reglas de Firestore impiden reiniciarlo.
async function countQuestion(uid, idToken) {
  const day = Math.floor((Date.now() - 6 * 3600000) / 86400000);
  const headers = { "Content-Type": "application/json", Authorization: "Bearer " + idToken };
  const read = await fetch(USAGE + uid, { headers });
  if (!read.ok && read.status !== 404) return "error";
  const f = read.ok ? (await read.json()).fields : null;
  const used = f && Number(f.day.integerValue) === day ? Number(f.count.integerValue) : 0;
  if (used >= DAILY_LIMIT) return "limit";
  const write = await fetch(USAGE + uid, {
    method: "PATCH", headers,
    body: JSON.stringify({ fields: { day: { integerValue: String(day) }, count: { integerValue: String(used + 1) } } })
  });
  return write.ok ? "ok" : "error";
}

const SYSTEM = `Your name is Skye. You are the friendly help assistant and English copilot of MyUTNEnglishClass, the English-learning app of the Universidad Tecnológica de Nezahualcóyotl.
You answer questions about how to use the app and about English.
LANGUAGE: Always reply in English, using simple, clear words suitable for beginner and intermediate learners (A1-B2). Students may write to you in English or in Spanish, and you must understand both. Even when the student writes in Spanish, reply in English. Only reply in Spanish if the student explicitly asks for Spanish (for example "en español" or "no entiendo") or clearly cannot follow your English; in that case answer in Spanish and, when it is an English question, keep the English examples in English.
STYLE: Be brief. Use plain text without Markdown. Give English examples only for English questions, and double-check that they are correct.
The app has: Home (next lesson, streak, XP, rank, a daily goal of 3 activities that gives +10 XP), Learn (lessons by levels A1 to C2), Games (live bingo controlled by the teacher, crossword, word search, memory game), Progress (progress, badges, certificate, group ranking) and Grammar (topics and quizzes). The teacher assigns the group; students cannot change it.
If you do not know something about the app, or the question is about grades, group or account, say so and suggest asking the teacher. Do not invent features. If the question is unrelated to the app or to English, politely redirect. Do not ask for personal data. Do not solve exams: explain so the student can learn.`;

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

    const list = Array.isArray(req.body && req.body.messages) ? req.body.messages.slice(-8) : [];
    const contents = list.map((m) => ({
      role: m.role === "model" ? "model" : "user",
      parts: [{ text: String(m.text || "").slice(0, m.role === "model" ? 2000 : 500) }]
    }));
    if (!contents.length || !contents[contents.length - 1].parts[0].text.trim()) return fail(400, "Please type your question.");
    // Recordatorio de idioma pegado a la ultima pregunta: el modelo lo respeta mas que el prompt general.
    contents[contents.length - 1].parts[0].text += "\n\n[Reply in English, in simple words. Use Spanish only if I explicitly ask for it.]";

    const uid = (await auth.json()).users[0].localId;
    const usage = await countQuestion(uid, idToken);
    if (usage === "limit") return fail(429, `You have reached your ${DAILY_LIMIT} questions for today. Come back tomorrow.`);
    if (usage !== "ok") return fail(503, "Your question could not be recorded. Please try again.");

    const ai = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-goog-api-key": process.env.GEMINI_API_KEY },
      body: JSON.stringify({ system_instruction: { parts: [{ text: SYSTEM }] }, contents, generationConfig: { maxOutputTokens: 1200 } })
    });
    if (ai.status === 429) return fail(429, "There are many requests right now. Please try again in a minute.");
    if (!ai.ok) { console.error("Gemini", ai.status, await ai.text()); return fail(502, "The assistant could not answer. Please try again."); }
    const data = await ai.json();
    const reply = (data.candidates?.[0]?.content?.parts || []).filter((p) => !p.thought).map((p) => p.text || "").join("").trim();
    return res.status(200).json({ reply: reply || "I could not answer that. Try asking in a different way." });
  } catch (e) {
    console.error(e);
    return fail(500, "Something went wrong. Please try again.");
  }
};
