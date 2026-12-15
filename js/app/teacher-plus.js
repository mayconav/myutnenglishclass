"use strict";
/* Meet Your Teacher (portada): entrada escalonada (foto, nombre, saludo con los "!" saltando, parrafos),
   resaltador dorado en las palabras clave, chips con datos del profesor, paralaje de la foto y brillo que siguen
   al cursor, y "Show less" que regresa al inicio de la tarjeta. No toca estado ni logica; todo en try/catch.
   Sin "reducir movimiento" se ve todo ya armado. */
(function () {
  function reduced() {
    try { return !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches); } catch (e) { return false; }
  }

  /* "Hello, everyone!!!!!" -> cada "!" en su span (el texto completo no cambia) */
  function splitGreeting(card) {
    var h = card.querySelector(".teacher-intro-greeting");
    if (!h || h.querySelector(".ti-bang")) return;
    var m = /^([\s\S]*?)(!+)\s*$/.exec(h.textContent);
    if (!m) return;
    h.textContent = m[1];
    for (var i = 0; i < m[2].length; i++) {
      var s = document.createElement("span");
      s.className = "ti-bang";
      s.style.setProperty("--b", i);
      s.textContent = "!";
      h.appendChild(s);
    }
  }

  function addChips(card) {
    var fig = card.querySelector(".teacher-intro-figure");
    if (!fig || fig.querySelector(".ti-chips")) return;
    var ul = document.createElement("ul");
    ul.className = "ti-chips";
    ul.innerHTML = "<li><b>25</b> years teaching</li><li>Real-life English</li>";
    fig.appendChild(ul);
  }

  function wireTilt(card) {
    var mm = window.matchMedia;
    if (!mm || !mm("(hover: hover) and (pointer: fine)").matches || reduced()) return;
    var raf = 0, ev = null;
    card.addEventListener("pointermove", function (e) {
      ev = e;
      if (raf) return;
      raf = requestAnimationFrame(function () {
        raf = 0;
        var r = card.getBoundingClientRect();
        if (!r.width || !r.height) return;
        var x = (ev.clientX - r.left) / r.width, y = (ev.clientY - r.top) / r.height;
        card.style.setProperty("--gx", (x * 100).toFixed(1) + "%");
        card.style.setProperty("--gy", (y * 100).toFixed(1) + "%");
        card.style.setProperty("--px", (x - 0.5).toFixed(3));
        card.style.setProperty("--py", (y - 0.5).toFixed(3));
      });
    });
    card.addEventListener("pointerleave", function () {
      ["--gx", "--gy", "--px", "--py"].forEach(function (k) { card.style.removeProperty(k); });
    });
  }

  /* "Show less": regresa al inicio de la tarjeta para no quedarse a media lectura */
  function wireFold(card) {
    document.addEventListener("click", function (e) {
      var b = e.target.closest && e.target.closest(".v-more");
      if (!b || !card.contains(b) || b.getAttribute("aria-expanded") !== "false") return;
      var r = card.getBoundingClientRect();
      if (r.top < 0 && card.scrollIntoView) card.scrollIntoView({ behavior: reduced() ? "auto" : "smooth", block: "start" });
    });
  }

  function init() {
    try {
      var card = document.getElementById("teacher-intro");
      if (!card || card.hasAttribute("data-ti")) return;
      card.setAttribute("data-ti", "1");
      splitGreeting(card);
      addChips(card);
      wireTilt(card);
      wireFold(card);

      if (reduced() || !("IntersectionObserver" in window)) { card.classList.add("ti-in"); return; }
      card.classList.add("ti-ready");
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (!en.isIntersecting) return;
          card.classList.add("ti-in");
          io.disconnect();
        });
      }, { threshold: 0.25 });
      io.observe(card);
    } catch (e) { /* si algo falla, la tarjeta queda como estaba */ }
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
  window.teacherPlus = { init: init };
})();
