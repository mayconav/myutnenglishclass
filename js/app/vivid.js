"use strict";
/* Capa "Vivid": efectos visuales ligeros (cielo animado de la portada, onda al tocar,
   aparicion al hacer scroll y texto plegable del profesor). No toca el estado ni la logica
   de la app; si algo falla aqui, la app sigue igual (todo va dentro de try/catch). */
(function () {
  var reduce = false;
  try { reduce = !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches); } catch (e) {}

  /* ---------- 1) Cielo de la portada: nubes + avion ---------- */
  var PLANE = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" focusable="false">' +
    '<path d="M21 16v-2l-8-5V3.5a1.5 1.5 0 0 0-3 0V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5z"/></svg>';

  function initSky() {
    var hero = document.querySelector(".hero");
    if (!hero || hero.querySelector(".v-sky")) return;
    var sky = document.createElement("div");
    sky.className = "v-sky";
    sky.setAttribute("aria-hidden", "true");
    sky.innerHTML = '<i class="v-cloud c1"></i><i class="v-cloud c2"></i><i class="v-cloud c3"></i>' +
      '<span class="v-plane">' + PLANE + "</span>";
    hero.insertBefore(sky, hero.firstChild);
  }

  /* ---------- 2) Onda al tocar botones y tarjetas ---------- */
  var RIPPLE_SEL = ".btn, .path-node-disc, .skill-card, .bingo-start-card, .quiz-option, .match-item, .grammar-topic.is-ready, .bottom-nav a, .group-tab";
  function initRipple() {
    if (reduce) return;
    document.addEventListener("pointerdown", function (ev) {
      try {
        var t = ev.target && ev.target.closest ? ev.target.closest(RIPPLE_SEL) : null;
        if (!t || t.disabled) return;
        var r = t.getBoundingClientRect();
        var dot = document.createElement("span");
        dot.className = "v-ripple";
        dot.style.left = (ev.clientX - r.left) + "px";
        dot.style.top = (ev.clientY - r.top) + "px";
        t.classList.add("v-has-ripple");
        t.appendChild(dot);
        setTimeout(function () { if (dot.parentNode) dot.parentNode.removeChild(dot); }, 650);
      } catch (e) {}
    }, { passive: true });
  }

  /* ---------- 3) Aparicion escalonada al entrar en pantalla (solo listas) ---------- */
  var REVEAL_SEL = ".path-band, .grammar-cat, .skill-card, .summary-card, .hx-card, .bingo-start-card, .path-unit, .teacher-intro";
  var io = null;
  function initReveal() {
    if (reduce || !("IntersectionObserver" in window)) return;
    io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        en.target.classList.add("v-in");
        io.unobserve(en.target);
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
    scanReveal();
  }
  function scanReveal() {
    if (!io) return;
    var fresh = document.querySelectorAll(REVEAL_SEL);
    var batch = 0;
    for (var i = 0; i < fresh.length; i++) {
      var el = fresh[i];
      if (el.hasAttribute("data-v")) continue;
      el.setAttribute("data-v", "1");
      var r = el.getBoundingClientRect();
      /* lo que ya esta a la vista al cargar no se esconde: evita parpadeos */
      if (r.top < window.innerHeight && r.bottom > 0 && el.offsetParent !== null) continue;
      el.style.setProperty("--v-d", Math.min(batch++, 5) * 70 + "ms");
      el.classList.add("v-reveal");
      io.observe(el);
    }
  }

  /* ---------- 4) Texto largo del profesor: plegado con boton ---------- */
  function initTeacherFold() {
    var box = document.querySelector(".teacher-intro-text");
    if (!box || box.classList.contains("v-collapsible")) return;
    box.classList.add("v-collapsible");
    var btn = document.createElement("button");
    btn.type = "button";
    btn.className = "v-more";
    btn.textContent = "Read more";
    btn.setAttribute("aria-expanded", "false");
    btn.addEventListener("click", function () {
      var open = box.classList.toggle("is-open");
      btn.textContent = open ? "Show less" : "Read more";
      btn.setAttribute("aria-expanded", open ? "true" : "false");
    });
    box.parentNode.insertBefore(btn, box.nextSibling);
  }

  /* ---------- arranque ---------- */
  function safe(fn) { try { fn(); } catch (e) { /* los efectos nunca deben romper la app */ } }

  function start() {
    safe(initSky);
    safe(initTeacherFold);
    safe(initRipple);
    safe(initReveal);
    /* Contenido que la app pinta despues (rutas, habilidades, logros): se revisa con calma */
    var main = document.getElementById("main");
    if (main && window.MutationObserver) {
      var t = null;
      new MutationObserver(function () {
        clearTimeout(t);
        t = setTimeout(function () { safe(scanReveal); }, 160);
      }).observe(main, { childList: true, subtree: true });
    }
  }

  window.UTNVivid = { scan: function () { safe(scanReveal); } };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
  else start();
})();
