// Voz del asistente (Gemini TTS). La clave vive en Vercel (GEMINI_API_KEY), nunca en el navegador.
// Ajustes opcionales en Vercel > Settings > Environment Variables:
//   TTS_MODEL (por defecto gemini-2.5-flash-preview-tts) y TTS_VOICE (por defecto Leda).
const FIREBASE_KEY = "AIzaSyBDzm1oEEnfkUYGdpnrtqq7MN96ROad_jU"; // clave web pública (js/firebase-config.js)
const MODEL = process.env.TTS_MODEL || "gemini-2.5-flash-preview-tts";
const VOICE = process.env.TTS_VOICE || "Leda"; // voz juvenil; otras: Zephyr (brillante), Puck (animada), Aoede (suave)
const MAX_CHARS = 600;
const STYLE = "Say in a warm, cheerful, friendly voice, at a calm pace that is easy for English learners to follow: ";

// Gemini devuelve PCM de 16 bits a 24 kHz sin cabecera; se le pone una cabecera WAV para que el navegador lo reproduzca.
function wav(pcm, rate) {
  const h = Buffer.alloc(44);
  h.write("RIFF", 0); h.writeUInt32LE(36 + pcm.length, 4); h.write("WAVE", 8); h.write("fmt ", 12);
  h.writeUInt32LE(16, 16); h.writeUInt16LE(1, 20); h.writeUInt16LE(1, 22);
  h.writeUInt32LE(rate, 24); h.writeUInt32LE(rate * 2, 28); h.writeUInt16LE(2, 32); h.writeUInt16LE(16, 34);
  h.write("data", 36); h.writeUInt32LE(pcm.length, 40);
  return Buffer.concat([h, pcm]);
}

module.exports = async (req, res) => {
  const fail = (code, error) => res.status(code).json({ error });
  if (req.method !== "POST") return fail(405, "Method not allowed.");
  if (!process.env.GEMINI_API_KEY) return fail(500, "The voice is not set up yet.");
  try {
    const idToken = String(req.headers.authorization || "").replace(/^Bearer /, "");
    if (!idToken) return fail(401, "Please sign in.");
    const auth = await fetch("https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=" + FIREBASE_KEY, {
      method: "POST",
      headers: { "Content-Type": "application/json", Referer: "https://myutnenglishclass.vercel.app/" },
      body: JSON.stringify({ idToken })
    });
    if (!auth.ok) return fail(401, "Your session expired. Please sign in again.");

    const text = String((req.body && req.body.text) || "").replace(/\s+/g, " ").trim().slice(0, MAX_CHARS);
    if (!text) return fail(400, "Nothing to say.");

    const ai = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-goog-api-key": process.env.GEMINI_API_KEY },
      body: JSON.stringify({
        contents: [{ parts: [{ text: STYLE + text }] }],
        generationConfig: {
          responseModalities: ["AUDIO"],
          speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: VOICE } } }
        }
      })
    });
    if (ai.status === 429) return fail(429, "Too many voice requests. Please try again in a minute.");
    if (!ai.ok) { console.error("Gemini TTS", ai.status, await ai.text()); return fail(502, "The voice is not available right now."); }
    const data = await ai.json();
    const part = ((data.candidates && data.candidates[0] && data.candidates[0].content && data.candidates[0].content.parts) || []).find((p) => p.inlineData && p.inlineData.data);
    if (!part) return fail(502, "The voice is not available right now.");
    const rate = Number((/rate=(\d+)/.exec(part.inlineData.mimeType || "") || [])[1]) || 24000;
    const out = wav(Buffer.from(part.inlineData.data, "base64"), rate);
    res.setHeader("Content-Type", "audio/wav");
    res.setHeader("Cache-Control", "no-store");
    return res.status(200).send(out);
  } catch (e) {
    console.error(e);
    return fail(500, "Something went wrong. Please try again.");
  }
};
