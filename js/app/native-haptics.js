/* native-haptics.js — Vibracion tactil (Capacitor Haptics en la APK) y efectos de sonido, con interruptores.
   Pasos 4 y 7.
   - Dentro de la app, convierte las llamadas existentes a navigator.vibrate() en golpes suaves del motor:
     pulsos muy cortos -> impacto ligero, cortos -> impacto medio, largos -> vibracion de esa duracion.
   - Preferencias por dispositivo (localStorage): vibracion ENCENDIDA por defecto, sonidos APAGADOS por defecto
     (en clase molestan). Se cambian desde el cajon del perfil; window.UTNFx las expone.
   - window.UTNHaptics { tap, select, success, warn, error } y window.UTNSound { play("good"|"bad"|"success") }.
     Los sonidos se sintetizan con Web Audio (sin archivos), a volumen bajo.
   - Retroalimentacion en: barra inferior, respuestas correctas/incorrectas (al:combo), avisos de XP y
     recompensas (sellos, rangos, insignias, rondas perfectas: se envuelve queueReward).
   - Si la APK instalada es vieja (sin el plugin) o se usa el navegador, todo sigue con navigator.vibrate().
     Respeta "reducir movimiento". Todo en try/catch. */
(function () {
  "use strict";
  try {
    var reduced = window.matchMedia ? window.matchMedia("(prefers-reduced-motion: reduce)") : { matches: false };
    var origVibrate = typeof navigator.vibrate === "function" ? navigator.vibrate.bind(navigator) : null;
    var plug = null, last = 0;

    /* ---------------- preferencias ---------------- */
    var KEY_H = "utn.fx.haptics", KEY_S = "utn.fx.sound";
    function getPref(key, def) { try { var v = localStorage.getItem(key); return v === null ? def : v === "1"; } catch (e) { return def; } }
    function setPref(key, val) { try { localStorage.setItem(key, val ? "1" : "0"); } catch (e) {} }
    window.UTNFx = {
      haptics: function () { return getPref(KEY_H, true); },
      sound: function () { return getPref(KEY_S, false); },
      setHaptics: function (v) { setPref(KEY_H, !!v); },
      setSound: function (v) { setPref(KEY_S, !!v); }
    };

    /* ---------------- haptica ---------------- */
    function isNative() {
      try { var C = window.Capacitor; return !!(C && typeof C.isNativePlatform === "function" && C.isNativePlatform()); } catch (e) { return false; }
    }
    function plugin() {
      if (plug) return plug;
      if (!isNative()) return null;
      try {
        var C = window.Capacitor;
        if (C.isPluginAvailable && !C.isPluginAvailable("Haptics")) return null;   // APK vieja sin el plugin
        plug = (C.Plugins && C.Plugins.Haptics) || (C.registerPlugin && C.registerPlugin("Haptics")) || null;
      } catch (e) { plug = null; }
      return plug;
    }
    function run(method, arg) {
      var p = plugin();
      if (!p || typeof p[method] !== "function") return false;
      try { var r = p[method](arg); if (r && typeof r.catch === "function") r.catch(function () {}); return true; } catch (e) { return false; }
    }
    function gate() {
      if (reduced.matches || !window.UTNFx.haptics()) return false;
      var now = Date.now();
      if (now - last < 30) return false;     // evita rafagas
      last = now; return true;
    }
    function buzzFallback(pattern) { try { if (origVibrate) origVibrate(pattern); } catch (e) {} }

    var H = {
      tap: function () { if (gate() && !run("impact", { style: "LIGHT" })) buzzFallback(8); },
      select: function () { if (gate() && !run("impact", { style: "LIGHT" })) buzzFallback(6); },
      success: function () { if (gate() && !run("notification", { type: "SUCCESS" })) buzzFallback([14, 40, 18]); },
      warn: function () { if (gate() && !run("notification", { type: "WARNING" })) buzzFallback([22, 40, 22]); },
      error: function () { if (gate() && !run("notification", { type: "ERROR" })) buzzFallback([40, 50, 60]); }
    };
    window.UTNHaptics = H;

    /* Todas las llamadas viejas a navigator.vibrate pasan por aqui: respetan el interruptor y, en la app, usan el motor */
    if (isNative() || origVibrate) {
      try {
        navigator.vibrate = function (pat) {
          var ms = Array.isArray(pat) ? (pat[0] | 0) : (pat | 0);
          if (reduced.matches || !window.UTNFx.haptics() || !ms) return origVibrate ? origVibrate(0) : false;
          if (!plugin()) return origVibrate ? origVibrate(pat) : false;
          if (ms <= 12) { if (gate()) run("impact", { style: "LIGHT" }); }
          else if (ms <= 45) { if (gate()) run("impact", { style: "MEDIUM" }); }
          else { run("vibrate", { duration: Math.min(ms, 500) }); }
          return true;
        };
      } catch (e) { /* si el navegador no deja reemplazarla, queda la original */ }
    }

    /* ---------------- sonidos (sintetizados, volumen bajo) ---------------- */
    var ctx = null, lastSound = {};
    function audio() {
      if (!ctx) { var C = window.AudioContext || window.webkitAudioContext; if (!C) return null; try { ctx = new C(); } catch (e) { return null; } }
      if (ctx.state === "suspended" && ctx.resume) { try { ctx.resume(); } catch (e) {} }
      return ctx;
    }
    function tone(freq, at, dur, type, vol) {
      var t0 = ctx.currentTime + at, o = ctx.createOscillator(), g = ctx.createGain();
      o.type = type; o.frequency.setValueAtTime(freq, t0);
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.exponentialRampToValueAtTime(vol, t0 + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      o.connect(g); g.connect(ctx.destination);
      o.start(t0); o.stop(t0 + dur + 0.03);
    }
    var SOUNDS = {
      good:    function () { tone(659.25, 0, 0.14, "triangle", 0.06); tone(880, 0.09, 0.2, "triangle", 0.06); },
      bad:     function () { tone(233.08, 0, 0.16, "sine", 0.08); tone(174.61, 0.1, 0.24, "sine", 0.08); },
      success: function () { tone(523.25, 0, 0.16, "triangle", 0.055); tone(659.25, 0.08, 0.16, "triangle", 0.055); tone(783.99, 0.16, 0.16, "triangle", 0.055); tone(1046.5, 0.26, 0.32, "triangle", 0.06); }
    };
    window.UTNSound = {
      play: function (name) {
        try {
          if (!window.UTNFx.sound() || !SOUNDS[name]) return;
          var now = Date.now();
          if (now - (lastSound[name] || 0) < 150) return;       // sin repeticiones pegadas
          lastSound[name] = now;
          if (audio()) SOUNDS[name]();
        } catch (e) {}
      }
    };
    var S = window.UTNSound;

    /* ---------------- enganches ---------------- */
    document.addEventListener("click", function (e) {
      var t = e.target;
      if (t && t.closest && t.closest("#bottom-nav a")) H.select();
    }, true);

    /* Respuestas (alive.js avisa con al:combo: combo>0 acierto, combo=0 error; el error ya vibra alli con navigator.vibrate) */
    document.addEventListener("al:combo", function (e) {
      var c = (e.detail && e.detail.combo) | 0;
      if (c <= 0) { S.play("bad"); return; }
      if (c === 3 || c === 5 || c % 10 === 0) { H.success(); S.play("success"); } else { H.tap(); S.play("good"); }
    });

    /* Aviso de XP ("+10 XP") */
    var toast = document.getElementById("xp-toast");
    if (toast && window.MutationObserver) {
      new MutationObserver(function () {
        if (toast.classList.contains("show") && /^\+?\s*\d+\s*XP/i.test(toast.textContent.trim())) H.success();
      }).observe(toast, { attributes: true, attributeFilter: ["class"] });
    }

    /* Recompensas grandes (sellos, rangos, insignias, rondas perfectas): vibracion de exito + sonido.
       queueReward vive en rewards.js, que carga despues: se espera a que exista. */
    var tries = 0;
    (function wrapRewards() {
      if (typeof window.queueReward !== "function") { if (++tries < 80) setTimeout(wrapRewards, 250); return; }
      var orig = window.queueReward, BIG = { stamp: 1, rank: 1, badge: 1, perfect: 1, gate: 1 };
      window.queueReward = function (r) {
        try { if (r && BIG[r.kind]) { H.success(); S.play("success"); } } catch (e) {}
        return orig.apply(this, arguments);
      };
    })();
  } catch (e) { /* si algo falla, la app sigue con navigator.vibrate como antes */ }
})();
