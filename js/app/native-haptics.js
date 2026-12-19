/* native-haptics.js — Vibracion tactil de verdad en la APK (Capacitor Haptics). Paso 4.
   - Dentro de la app, convierte las llamadas existentes a navigator.vibrate() en golpes suaves del motor:
     pulsos muy cortos -> impacto ligero, cortos -> impacto medio, largos -> vibracion de esa duracion.
   - Agrega retroalimentacion en: barra inferior, respuestas correctas (al:combo, con un "exito" en rachas)
     y avisos de XP.
   - Expone window.UTNHaptics { tap, select, success, warn, error } para el resto de la app.
   - Si la APK instalada es una version vieja (sin el plugin), o se usa el navegador, todo sigue como antes
     con navigator.vibrate(). Respeta "reducir movimiento". Todo en try/catch. */
(function () {
  "use strict";
  try {
    var reduced = window.matchMedia ? window.matchMedia("(prefers-reduced-motion: reduce)") : { matches: false };
    var origVibrate = typeof navigator.vibrate === "function" ? navigator.vibrate.bind(navigator) : null;
    var plug = null, last = 0;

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
      if (reduced.matches) return false;
      var now = Date.now();
      if (now - last < 30) return false;     // evita ráfagas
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

    /* Dentro de la app: las llamadas viejas a navigator.vibrate pasan por el motor haptico */
    if (isNative()) {
      try {
        navigator.vibrate = function (pat) {
          var ms = Array.isArray(pat) ? (pat[0] | 0) : (pat | 0);
          if (reduced.matches || !ms) return origVibrate ? origVibrate(0) : false;
          if (!plugin()) return origVibrate ? origVibrate(pat) : false;
          if (ms <= 12) { if (gate()) run("impact", { style: "LIGHT" }); }
          else if (ms <= 45) { if (gate()) run("impact", { style: "MEDIUM" }); }
          else { run("vibrate", { duration: Math.min(ms, 500) }); }
          return true;
        };
      } catch (e) { /* si el navegador no deja reemplazarla, queda la original */ }
    }

    /* Barra inferior: toque de seleccion */
    document.addEventListener("click", function (e) {
      var t = e.target;
      if (t && t.closest && t.closest("#bottom-nav a")) H.select();
    }, true);

    /* Respuestas correctas (alive.js avisa con al:combo; las incorrectas ya vibran alli con navigator.vibrate) */
    document.addEventListener("al:combo", function (e) {
      var c = (e.detail && e.detail.combo) | 0;
      if (c <= 0) return;
      if (c === 3 || c === 5 || c % 10 === 0) H.success(); else H.tap();
    });

    /* Aviso de XP ("+10 XP"): exito */
    var toast = document.getElementById("xp-toast");
    if (toast && window.MutationObserver) {
      new MutationObserver(function () {
        if (toast.classList.contains("show") && /^\+?\s*\d+\s*XP/i.test(toast.textContent.trim())) H.success();
      }).observe(toast, { attributes: true, attributeFilter: ["class"] });
    }
  } catch (e) { /* si algo falla, la app sigue con navigator.vibrate como antes */ }
})();
