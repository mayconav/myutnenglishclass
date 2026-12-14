"use strict";
/* Microfono del alumno: una sola entrada de voz para Skye (chat.js) y para Speaking (skills-exercises.js).
   - Web: Web Speech API (Chrome y Edge bien, Safari a medias, Firefox no la trae).
   - APK: el WebView de Android no trae reconocimiento de voz; se usa el plugin de Capacitor
     @capacitor-community/speech-recognition (igual que el texto a voz usa su plugin).
   - Si el equipo no puede escuchar, supported() es false y quien lo usa NO muestra el boton.
   No se guarda audio en ningun momento: solo se recibe el texto que entendio el reconocedor.
   Se carga desde index.html (antes de chat.js) y tambien desde APP_SCRIPTS: la guarda de abajo evita duplicarlo. */
(function () {
  if (window.UTNVoice) return;

  var WebCtor = window.SpeechRecognition || window.webkitSpeechRecognition || null;
  var active = null; /* sesion en curso: solo una a la vez */

  /* Plugin nativo (solo dentro del APK y solo si ese APK lo trae: un APK viejo no tiene el plugin). */
  function nativePlugin() {
    var C = window.Capacitor;
    try {
      if (!(C && C.isNativePlatform && C.isNativePlatform())) return null;
      if (C.isPluginAvailable && !C.isPluginAvailable("SpeechRecognition")) return null;
      return (C.Plugins && C.Plugins.SpeechRecognition) || (C.registerPlugin && C.registerPlugin("SpeechRecognition")) || null;
    } catch (e) { return null; }
  }

  function supported() { return !!(nativePlugin() || WebCtor); }

  /* Codigos de error que ve quien llama: denied, no-speech, no-mic, network, language, unavailable, failed */
  function webError(code) {
    if (code === "not-allowed" || code === "service-not-allowed") return "denied";
    if (code === "no-speech") return "no-speech";
    if (code === "audio-capture") return "no-mic";
    if (code === "network") return "network";
    if (code === "language-not-supported") return "language";
    return "failed";
  }
  function nativeError(e) {
    var m = String((e && (e.message || e.errorMessage)) || e || "").toLowerCase();
    if (/permission/.test(m)) return "denied";
    if (/no match|no-match|speech timeout|timeout|no speech/.test(m)) return "no-speech";
    if (/network|server/.test(m)) return "network";
    if (/not available|unavailable/.test(m)) return "unavailable";
    return "failed";
  }

  /* listen({ lang, onResult(text, alternatives), onError(code), onEnd() }) -> { stop(), cancel() }
     onEnd se llama una sola vez, al terminar (con o sin resultado). onError solo si no hubo resultado. */
  function listen(opts) {
    opts = opts || {};
    if (active) active.cancel();
    var lang = opts.lang || "en-US", finished = false, gotResult = false, cancelled = false, rec = null, plugin = nativePlugin();
    var session = {
      stop: function () {
        if (finished) return;
        try { if (plugin) plugin.stop().catch(function () {}); else if (rec) rec.stop(); } catch (e) {}
      },
      cancel: function () {
        if (finished) return;
        cancelled = true; finish(null);
        try { if (plugin) plugin.stop().catch(function () {}); else if (rec) rec.abort(); } catch (e) {}
      }
    };
    function finish(err) {
      if (finished) return;
      finished = true; if (active === session) active = null;
      if (!cancelled && err && !gotResult && opts.onError) opts.onError(err);
      if (opts.onEnd) opts.onEnd(); /* siempre, tambien al cancelar: asi el boton vuelve a su estado */
    }
    function deliver(list) {
      var alts = (list || []).filter(function (t) { return t && String(t).trim(); }).map(function (t) { return String(t).trim(); });
      if (!alts.length) return finish("no-speech");
      gotResult = true;
      if (!cancelled && opts.onResult) opts.onResult(alts[0], alts);
      finish(null);
    }
    active = session;

    if (plugin) {
      (async function () {
        try {
          var perm = await plugin.checkPermissions();
          if (!perm || perm.speechRecognition !== "granted") perm = await plugin.requestPermissions();
          if (cancelled) return;
          if (!perm || perm.speechRecognition !== "granted") return finish("denied");
          var av = await plugin.available();
          if (cancelled) return;
          if (!av || av.available === false) return finish("unavailable");
          if (opts.onStart) opts.onStart();
          var r = await plugin.start({ language: lang, maxResults: 3, prompt: "", partialResults: false, popup: false });
          if (cancelled) return;
          deliver(r && r.matches);
        } catch (e) { if (!cancelled) finish(nativeError(e)); }
      })();
      return session;
    }

    if (!WebCtor) { setTimeout(function () { finish("unavailable"); }, 0); return session; }
    try {
      rec = new WebCtor();
      rec.lang = lang; rec.interimResults = false; rec.continuous = false; rec.maxAlternatives = 3;
      rec.onstart = function () { if (opts.onStart) opts.onStart(); };
      rec.onresult = function (e) {
        var r = e.results && e.results[0], alts = [];
        if (r) for (var i = 0; i < r.length; i++) alts.push(r[i].transcript);
        deliver(alts);
      };
      rec.onerror = function (e) { finish(webError(e && e.error)); };
      rec.onend = function () { finish(gotResult ? null : "no-speech"); };
      rec.start();
    } catch (e) { finish("failed"); }
    return session;
  }

  /* ---- Textos compartidos (en ingles, como el resto de la interfaz) ---- */
  var ERR_TEXT = {
    "denied": "The microphone is blocked. Allow it in your browser or app settings, or type instead.",
    "no-speech": "I didn't hear anything. Tap the mic and try again.",
    "no-mic": "No microphone was found on this device.",
    "network": "Voice needs an internet connection.",
    "language": "This device can't listen in that language.",
    "unavailable": "Voice isn't available on this device.",
    "failed": "Voice isn't working right now. Please try again in a moment."
  };
  function errorText(code) { return ERR_TEXT[code] || ERR_TEXT.failed; }
  var PRIVACY = "Your device's speech service (for example Google, on Chrome and Android) turns your voice into text. The app does not record or save your audio. The microphone is optional.";
  /* El aviso se acepta una sola vez por dispositivo. */
  function consented() { try { return localStorage.getItem("utn-mic-ok") === "1"; } catch (e) { return false; } }
  function consent() { try { localStorage.setItem("utn-mic-ok", "1"); } catch (e) {} }

  /* ---- Comparar lo que se entendio con la frase objetivo (sin calificacion) ---- */
  var NUM = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve", "thirteen", "fourteen", "fifteen", "sixteen", "seventeen", "eighteen", "nineteen", "twenty"];
  /* Palabras limpias: sin mayusculas, signos ni apostrofes; "2" cuenta como "two" (el reconocedor suele escribir cifras). */
  function words(text) {
    return String(text || "").toLowerCase().replace(/[\u2019']/g, "").replace(/[^a-z0-9\u00e1\u00e9\u00ed\u00f3\u00fa\u00f1\u00fc\s-]/g, " ")
      .replace(/-/g, " ").split(/\s+/).filter(Boolean).map(function (w) { return /^\d+$/.test(w) && NUM[+w] ? NUM[+w] : w; });
  }
  /* Alinea en orden (subsecuencia comun mas larga): una palabra del objetivo cuenta como "entendida"
     solo si aparece en su lugar. Devuelve [{ word, ok }] con las palabras del objetivo tal como se escriben. */
  function compare(target, said) {
    var shown = String(target || "").split(/\s+/).filter(Boolean), t = shown.map(function (w) { return words(w).join(" "); });
    var s = words(said), n = t.length, m = s.length, i, j, L = [];
    for (i = 0; i <= n; i++) { L.push([]); for (j = 0; j <= m; j++) L[i].push(0); }
    for (i = n - 1; i >= 0; i--) for (j = m - 1; j >= 0; j--) L[i][j] = (t[i] && t[i] === s[j]) ? L[i + 1][j + 1] + 1 : Math.max(L[i + 1][j], L[i][j + 1]);
    var out = shown.map(function (w) { return { word: w, ok: false }; });
    i = 0; j = 0;
    while (i < n && j < m) {
      if (t[i] && t[i] === s[j]) { out[i].ok = true; i++; j++; }
      else if (L[i + 1][j] >= L[i][j + 1]) i++;
      else j++;
    }
    return out;
  }

  /* El reconocedor da varias alternativas de lo que oyo. Se usa la que mas palabras de la frase acierta:
     asi un acento no penaliza por quedarse con la primera opcion. Devuelve { parts, said, hit }. */
  function compareBest(target, alternatives, fallback) {
    var list = (alternatives && alternatives.length ? alternatives : [fallback]).filter(function (t) { return t && String(t).trim(); });
    if (!list.length) list = [String(fallback || "")];
    var best = null;
    list.forEach(function (alt) {
      var parts = compare(target, alt), hit = parts.filter(function (p) { return p.ok; }).length;
      if (!best || hit > best.hit) best = { parts: parts, said: String(alt).trim(), hit: hit };
    });
    return best;
  }

  window.UTNVoice = { supported: supported, listen: listen, compare: compare, compareBest: compareBest, words: words, errorText: errorText, privacy: PRIVACY, consented: consented, consent: consent, isNative: function () { return !!nativePlugin(); } };
})();
