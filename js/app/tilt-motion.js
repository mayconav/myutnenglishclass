/* tilt-motion.js — El boarding pass reacciona a la inclinacion del telefono (giroscopio). Paso 4.
   Solo alimenta las mismas variables CSS que ya usa el efecto del cursor en escritorio
   (--rx, --ry, --gx, --gy, --px, --py): inclinacion suave, brillo y paralaje del cielo.
   - Solo en pantallas tactiles, sin "reducir movimiento", y solo mientras el pase se ve en pantalla.
   - Relativo a como sostienes el telefono (la linea base se adapta despacio), asi funciona acostado o de pie.
   - En iOS el sensor pide permiso explicito: ahi no se activa (no se molesta con avisos).
   Todo en try/catch. */
(function () {
  "use strict";
  try {
    var mm = window.matchMedia;
    if (!mm || !window.DeviceOrientationEvent) return;
    /* iOS exige un permiso explicito (con un gesto del usuario): ahi no se activa. Android/Chromium no lo pide,
       aunque algunas versiones expongan requestPermission, asi que se decide por plataforma y no por la funcion. */
    var ua = navigator.userAgent || "";
    var ios = /iPad|iPhone|iPod/.test(ua) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
    if (ios && typeof window.DeviceOrientationEvent.requestPermission === "function") return;
    if (!mm("(hover: none) and (pointer: coarse)").matches) return;
    var reduced = mm("(prefers-reduced-motion: reduce)");

    var pass = null, on = false, visible = false, raf = 0, tries = 0;
    var baseB = null, baseG = null, curB = 0, curG = 0, sx = 0, sy = 0;
    var VARS = ["--rx", "--ry", "--gx", "--gy", "--px", "--py"];

    function clamp(v) { return v < -1 ? -1 : v > 1 ? 1 : v; }

    function onOri(e) {
      if (e.beta == null || e.gamma == null) return;
      if (baseB === null) { baseB = e.beta; baseG = e.gamma; }
      baseB += (e.beta - baseB) * 0.012;          // la linea base sigue tu postura con calma
      baseG += (e.gamma - baseG) * 0.012;
      curB = e.beta; curG = e.gamma;
    }

    function frame() {
      raf = 0;
      if (!on || !pass) return;
      var tx = clamp((curG - (baseG || 0)) / 16), ty = clamp((curB - (baseB || 0)) / 16);
      sx += (tx - sx) * 0.14; sy += (ty - sy) * 0.14;
      pass.style.setProperty("--ry", (sx * 4).toFixed(2) + "deg");
      pass.style.setProperty("--rx", (-sy * 3).toFixed(2) + "deg");
      pass.style.setProperty("--gx", ((0.5 + sx * 0.5) * 100).toFixed(1) + "%");
      pass.style.setProperty("--gy", ((0.5 + sy * 0.5) * 100).toFixed(1) + "%");
      pass.style.setProperty("--px", (sx * 0.5).toFixed(3));
      pass.style.setProperty("--py", (sy * 0.5).toFixed(3));
      raf = requestAnimationFrame(frame);
    }

    function start() {
      if (on || !pass || reduced.matches || document.hidden) return;
      on = true; baseB = baseG = null; sx = sy = 0;
      pass.setAttribute("data-gyro", "on");
      window.addEventListener("deviceorientation", onOri, true);
      raf = requestAnimationFrame(frame);
    }
    function stop() {
      if (!on) return;
      on = false;
      window.removeEventListener("deviceorientation", onOri, true);
      if (raf) { cancelAnimationFrame(raf); raf = 0; }
      if (pass) { pass.removeAttribute("data-gyro"); VARS.forEach(function (k) { pass.style.removeProperty(k); }); }
    }
    function sync() { if (visible && !document.hidden && !reduced.matches) start(); else stop(); }

    function mount() {
      pass = document.getElementById("boarding-pass");
      if (!pass) { if (++tries < 60) setTimeout(mount, 300); return; }
      if (!window.IntersectionObserver) return;
      new IntersectionObserver(function (es) { visible = es[0].isIntersecting; sync(); }, { threshold: 0.25 }).observe(pass);
      document.addEventListener("visibilitychange", sync);
      if (reduced.addEventListener) reduced.addEventListener("change", sync);
    }
    mount();
  } catch (e) { /* si algo falla, el pase queda sin efecto de inclinacion */ }
})();
