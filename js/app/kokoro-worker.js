/* Voz local de Skye (Kokoro, 82M). Corre en un Web Worker para no congelar la app mientras genera.
   El modelo (~90 MB) se descarga UNA vez de Hugging Face y queda guardado en el dispositivo (Cache API).
   Mensajes:  {type:"init"}                      -> {type:"progress", pct} ... {type:"ready"} | {type:"error"}
              {type:"speak", id, text}           -> {type:"audio", id, wav:ArrayBuffer} | {type:"fail", id} */
import { KokoroTTS } from "./../vendor/kokoro.web.js";

const MODEL = "onnx-community/Kokoro-82M-v1.0-ONNX";
const VOICE = "af_heart";   /* voz femenina estadounidense, la mejor calificada de Kokoro */
const SPEED = 0.95;         /* un poco mas lenta: mas facil de seguir para quien aprende */
let ttsP = null, queue = Promise.resolve(), minId = 0;

function load(){
  if(ttsP) return ttsP;
  const files = {};
  ttsP = KokoroTTS.from_pretrained(MODEL, {
    dtype: "q8", device: "wasm",
    progress_callback: (p) => {
      if(p.status === "progress" && p.file && p.total) files[p.file] = { l: p.loaded, t: p.total };
      let l = 0, t = 0; for(const k in files){ l += files[k].l; t += files[k].t; }
      if(t) self.postMessage({ type: "progress", pct: Math.min(99, Math.round(l / t * 100)) });
    }
  }).then((tts) => { self.postMessage({ type: "ready" }); return tts; })
    .catch((e) => { ttsP = null; self.postMessage({ type: "error", message: String(e && e.message || e) }); throw e; });
  return ttsP;
}

self.onmessage = (ev) => {
  const m = ev.data || {};
  if(m.type === "init"){ load().catch(() => {}); return; }
  if(m.type === "drop"){ minId = Math.max(minId, m.before | 0); return; } /* descarta frases en cola que ya no hacen falta */
  if(m.type === "speak"){
    /* una frase a la vez: el modelo no es reentrante */
    queue = queue.then(async () => {
      if(m.id < minId){ self.postMessage({ type: "fail", id: m.id }); return; }
      try{
        const tts = await load();
        const audio = await tts.generate(m.text, { voice: VOICE, speed: SPEED });
        const wav = audio.toWav();
        self.postMessage({ type: "audio", id: m.id, wav }, [wav]);
      }catch(e){ self.postMessage({ type: "fail", id: m.id }); }
    });
  }
};
