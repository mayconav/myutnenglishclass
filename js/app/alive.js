/* alive.js — reacciona a cada respuesta (rebote, sacudida, racha) e inclina las tarjetas en
   escritorio. Solo decora: lee clases que ya pone la app y nunca cambia puntajes. */
(function () {
  "use strict";
  try {
    var GOOD = ".quiz-option.correct, input.correct, input.is-ok, button.is-ok, .cw-correct, .cw-word-done";
    var BAD = ".quiz-option.incorrect, input.incorrect, input.is-bad, button.is-bad, .cw-wrong, .wrong";
    var PRAISE = ["Great job!", "Awesome!", "You got it!", "Nice one!", "Brilliant!"];
    var lastTouch = 0, combo = 0, toast = null, timer = 0;
    ["pointerdown", "keydown"].forEach(function (t) {
      document.addEventListener(t, function () { lastTouch = Date.now(); }, true);
    });

    function say(text, miss) {
      if (toast) toast.remove();
      toast = document.createElement("div");
      toast.className = "al-toast" + (miss ? " is-miss" : "");
      toast.setAttribute("aria-hidden", "true");
      toast.textContent = text;
      if (!miss && combo > 1) {
        var b = document.createElement("b");
        b.textContent = "Combo x" + combo;
        toast.appendChild(b);
      }
      document.body.appendChild(toast);
      clearTimeout(timer);
      timer = setTimeout(function () { if (toast) toast.remove(); toast = null; }, 1700);
    }
    function play(el, cls) {
      el.classList.add(cls);
      setTimeout(function () { el.classList.remove(cls); }, 600);
    }

    new MutationObserver(function (list) {
      if (Date.now() - lastTouch > 1500) return;   // respuestas restauradas: sin festejo
      var good = [], bad = [];
      list.forEach(function (m) {
        var el = m.target;
        var old = document.createElement("i");     // copia para saber si ya estaba marcada
        old.className = m.oldValue || "";
        [[GOOD, good], [BAD, bad]].forEach(function (p) {
          if (!el.matches(p[0])) return;
          var added = [].some.call(el.classList, function (c) {
            return /correct|is-ok|is-bad|wrong|word-done/.test(c) && !old.classList.contains(c);
          });
          if (added && p[1].indexOf(el) === -1) p[1].push(el);
        });
      });
      if (!good.length && !bad.length) return;
      good.slice(0, 12).forEach(function (el) { play(el, "al-hit"); });
      bad.slice(0, 12).forEach(function (el) { play(el, "al-miss"); });
      var lost = bad.length ? combo : 0;
      if (bad.length) { combo = 0; say("Almost! Keep going", true); }
      else { combo++; say(PRAISE[(combo - 1) % PRAISE.length], false); }
      document.dispatchEvent(new CustomEvent("al:combo", { detail: { combo: combo, lost: lost } }));
      if (bad.length && navigator.vibrate) navigator.vibrate(60);
    }).observe(document.body, { subtree: true, attributes: true, attributeOldValue: true, attributeFilter: ["class"] });

    if (!window.matchMedia("(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)").matches) return;
    var CARDS = ".feature-card, .skill-card, .bingo-start-card, .gate-card";
    var current = null;
    function rest() { if (current) { current.style.transform = ""; current = null; } }
    document.addEventListener("pointermove", function (e) {
      var c = e.target.closest ? e.target.closest(CARDS) : null;
      if (c !== current) rest();
      if (!c) return;
      current = c; c.classList.add("al-tilt");
      var r = c.getBoundingClientRect();
      var x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
      c.style.transform = "perspective(800px) rotateX(" + (-y * 7).toFixed(2) + "deg) rotateY(" + (x * 7).toFixed(2) + "deg)";
    }, { passive: true });
    document.documentElement.addEventListener("pointerleave", rest);
  } catch (e) {}
})();
