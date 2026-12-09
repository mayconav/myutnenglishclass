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

const SYSTEM = `Eres el asistente de ayuda de MyUTNEnglishClass, la app de inglés de la Universidad Tecnológica de Nezahualcóyotl.
Respondes dudas sobre el uso de la app y sobre inglés. Responde en español (o en inglés si el alumno lo pide), breve, en texto plano sin Markdown, con ejemplos en inglés solo en dudas de inglés, revisando que estén bien escritos.
La app tiene: Home (siguiente lección, racha, XP, rango, meta diaria de 3 actividades que da +10 XP), Learn (lecciones por niveles A1 a C2), Games (bingo en vivo que controla el profesor, crucigrama, sopa de letras, memorama), Progress (avance, insignias, certificado, ranking del grupo) y Grammar (temas y quizzes). El profesor asigna el grupo; el alumno no puede cambiarlo.
Si no sabes algo de la app, o es sobre calificaciones, grupo o cuenta, dilo y sugiere preguntar al profesor. No inventes funciones. Si preguntan algo ajeno a la app o al inglés, redirige con amabilidad. No pidas datos personales. No resuelvas exámenes: explica para que el alumno aprenda.`;

module.exports = async (req, res) => {
  const fail = (code, error) => res.status(code).json({ error });
  if (req.method !== "POST") return fail(405, "Método no permitido.");
  if (!process.env.GEMINI_API_KEY) return fail(500, "El asistente aún no está configurado.");
  try {
    const idToken = String(req.headers.authorization || "").replace(/^Bearer /, "");
    if (!idToken) return fail(401, "Inicia sesión para usar la ayuda.");
    const auth = await fetch("https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=" + FIREBASE_KEY, {
      method: "POST",
      headers: { "Content-Type": "application/json", Referer: "https://myutnenglishclass.vercel.app/" },
      body: JSON.stringify({ idToken })
    });
    if (!auth.ok) return fail(401, "Tu sesión venció. Vuelve a iniciar sesión.");

    const list = Array.isArray(req.body && req.body.messages) ? req.body.messages.slice(-8) : [];
    const contents = list.map((m) => ({
      role: m.role === "model" ? "model" : "user",
      parts: [{ text: String(m.text || "").slice(0, m.role === "model" ? 2000 : 500) }]
    }));
    if (!contents.length || !contents[contents.length - 1].parts[0].text.trim()) return fail(400, "Escribe tu duda.");

    const uid = (await auth.json()).users[0].localId;
    const usage = await countQuestion(uid, idToken);
    if (usage === "limit") return fail(429, `Llegaste a tus ${DAILY_LIMIT} preguntas de hoy. Vuelve mañana.`);
    if (usage !== "ok") return fail(503, "No se pudo registrar tu pregunta. Intenta de nuevo.");

    const ai = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-goog-api-key": process.env.GEMINI_API_KEY },
      body: JSON.stringify({ system_instruction: { parts: [{ text: SYSTEM }] }, contents, generationConfig: { maxOutputTokens: 1200 } })
    });
    if (ai.status === 429) return fail(429, "Hay muchas consultas en este momento. Intenta en un minuto.");
    if (!ai.ok) { console.error("Gemini", ai.status, await ai.text()); return fail(502, "El asistente no pudo responder. Intenta de nuevo."); }
    const data = await ai.json();
    const reply = (data.candidates?.[0]?.content?.parts || []).filter((p) => !p.thought).map((p) => p.text || "").join("").trim();
    return res.status(200).json({ reply: reply || "No pude responder eso. Intenta preguntarlo de otra forma." });
  } catch (e) {
    console.error(e);
    return fail(500, "Algo falló. Intenta de nuevo.");
  }
};
