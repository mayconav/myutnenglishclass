// Voz del asistente (Edge TTS: voces neuronales de Microsoft, gratis y sin clave).
// OJO: es un servicio NO oficial; Microsoft puede cambiarlo o bloquearlo sin aviso. Si falla, Skye se queda en silencio.
// Ajustes opcionales en Vercel > Settings > Environment Variables:
//   TTS_VOICE (por defecto en-US-AnaNeural, voz infantil; otras: en-US-JennyNeural, en-US-AriaNeural, en-US-EmmaMultilingualNeural)
//   TTS_RATE  (por defecto -5%, un poco mas lenta para quien aprende)
const { EdgeTTS } = require("edge-tts-universal");

const FIREBASE_KEY = "AIzaSyBDzm1oEEnfkUYGdpnrtqq7MN96ROad_jU"; // clave web publica (js/firebase-config.js)
const VOICE = process.env.TTS_VOICE || "en-US-AnaNeural";
const RATE = process.env.TTS_RATE || "-5%";
const MAX_CHARS = 450;
const TIMEOUT_MS = 12000;

function withTimeout(promise, ms) {
  let t;
  const timeout = new Promise((_, bad) => { t = setTimeout(() => bad(new Error("TTS timeout")), ms); });
  return Promise.race([promise, timeout]).finally(() => clearTimeout(t));
}

async function synth(text) {
  let last;
  for (let i = 0; i < 2; i++) { // un reintento: el servicio a veces rechaza la primera conexion
    try {
      const r = await withTimeout(new EdgeTTS(text, VOICE, { rate: RATE }).synthesize(), TIMEOUT_MS);
      const buf = Buffer.from(await r.audio.arrayBuffer());
      if (buf.length) return buf;
      last = new Error("empty audio");
    } catch (e) { last = e; }
  }
  throw last;
}

module.exports = async (req, res) => {
  const fail = (code, error) => res.status(code).json({ error });
  if (req.method !== "POST") return fail(405, "Method not allowed.");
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

    let audio;
    try { audio = await synth(text); }
    catch (e) { console.error("Edge TTS", e && e.message); return fail(502, "The voice is not available right now."); }
    res.setHeader("Content-Type", "audio/mpeg");
    res.setHeader("Cache-Control", "no-store");
    return res.status(200).send(audio);
  } catch (e) {
    console.error(e);
    return fail(500, "Something went wrong. Please try again.");
  }
};
