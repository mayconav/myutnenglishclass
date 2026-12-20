/* sheets-mobile.js — Modales del panel del profesor como hoja inferior (celular y APK, hasta 620px).
   Va con css/themes/sheets-mobile.css. Agrega un asa y permite arrastrar la hoja hacia abajo para cerrarla
   (la hoja sigue al dedo; si pasas de ~110px o haces un movimiento rapido, se cierra; si no, regresa).
   El cierre real lo hace el boton de cerrar que ya existe (#admin-view-x / #admin-edit-x), asi que la
   logica de auth.js no cambia. El arrastre empieza en el asa o el encabezado, o en el cuerpo si ya esta
   arriba del todo. Todo en try/catch. */
(function () {
  "use strict";
  try {
    var mq = window.matchMedia("(max-width: 620px)");
    var reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    var SC = ".amodal-body, .amodal-scroll";
    var SHEETS = [
      { ov: "admin-view-modal", close: "admin-view-x", scroll: SC, drag: true },
      { ov: "admin-edit-modal", close: "admin-edit-x", scroll: SC, drag: true },
      { ov: "profile-modal", close: "profile-cancel", scroll: null, drag: true },     // la propia tarjeta se desplaza
      { ov: "congrats-modal", close: null, scroll: null, drag: false }                 // celebracion: no se descarta arrastrando
    ];

    function tap() { try { if (window.UTNHaptics) window.UTNHaptics.tap(); else if (navigator.vibrate && !reduced.matches) navigator.vibrate(8); } catch (e) {} }

    function hap(kind) { try { if (window.UTNHaptics && window.UTNHaptics[kind]) window.UTNHaptics[kind](); } catch (e) {} }

    SHEETS.forEach(function (cfg) {
      var ov = document.getElementById(cfg.ov);
      var closeBtn = cfg.close ? document.getElementById(cfg.close) : null;
      var card = ov && ov.querySelector(".modal-card");
      if (!ov || !card) return;
      if (!cfg.drag) {                                                                  // solo vibra al aparecer
        new MutationObserver(function () { if (!ov.hidden) hap("success"); }).observe(ov, { attributes: true, attributeFilter: ["hidden"] });
        return;
      }
      if (!closeBtn) return;

      var grip = document.createElement("span");
      grip.className = "sheet-grip"; grip.setAttribute("aria-hidden", "true");
      card.insertBefore(grip, card.firstChild);

      function body() { return (cfg.scroll && card.querySelector(cfg.scroll)) || card; }
      function reset() { card.style.transform = ""; card.style.transition = ""; ov.style.background = ""; card.classList.remove("sheet-dragging"); }

      /* Al abrirse otra vez, empieza limpia */
      new MutationObserver(function () { if (!ov.hidden) { reset(); tap(); } }).observe(ov, { attributes: true, attributeFilter: ["hidden"] });

      var g = null;
      card.addEventListener("touchstart", function (e) {
        g = null;
        if (!mq.matches || ov.hidden || e.touches.length !== 1) return;
        if (e.target.closest("input,textarea,select")) return;
        var t = e.touches[0], sc = body();
        g = { x: t.clientX, y: t.clientY, t0: Date.now(), dy: 0, lock: false, fromBody: !!(sc && sc.contains(e.target)) };
      }, { passive: true });

      card.addEventListener("touchmove", function (e) {
        if (!g) return;
        var t = e.touches[0], dx = t.clientX - g.x, dy = t.clientY - g.y, sc = body();
        if (!g.lock) {
          if (dy < -8 || Math.abs(dx) > Math.abs(dy)) { g = null; return; }                // hacia arriba u horizontal
          if (g.fromBody && sc && sc.scrollTop > 0) { g = null; return; }                  // el cuerpo todavia se desplaza
          if (dy > 10 && dy > Math.abs(dx) * 1.4) { g.lock = true; card.classList.add("sheet-dragging"); }
          else return;
        }
        g.dy = Math.max(0, dy);
        card.style.transform = "translateY(" + g.dy + "px)";
        ov.style.background = "rgba(10,14,18," + (0.55 * Math.max(0, 1 - g.dy / (card.offsetHeight || 500))).toFixed(3) + ")";
        if (e.cancelable) e.preventDefault();
      }, { passive: false });

      function end(cancel) {
        if (!g) return;
        var s = g; g = null;
        if (!s.lock) return;
        var fast = s.dy > 40 && s.dy / Math.max(1, Date.now() - s.t0) > 0.6;
        var dismiss = !cancel && (s.dy > 110 || fast);
        card.classList.remove("sheet-dragging");
        if (dismiss && !reduced.matches) {
          card.style.transition = "transform .2s ease-in";
          card.style.transform = "translateY(100%)";
          ov.style.background = "rgba(10,14,18,0)";
          tap();
          setTimeout(function () { closeBtn.click(); }, 200);          // el cierre real es el de siempre
        } else if (dismiss) {
          reset(); closeBtn.click();
        } else {
          card.style.transition = "transform .22s cubic-bezier(.2,.8,.2,1)";
          card.style.transform = "";
          ov.style.background = "";
          setTimeout(reset, 240);
        }
      }
      card.addEventListener("touchend", function () { end(false); }, { passive: true });
      card.addEventListener("touchcancel", function () { end(true); }, { passive: true });
    });
  } catch (e) { /* si algo falla, los modales quedan como antes */ }
})();
