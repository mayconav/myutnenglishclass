/* modern.js — capa de movimiento: entrada al hacer scroll, barra de avance, luz que sigue
   al cursor y cambio de tema en circulo. Solo decora: si algo falla, la app sigue igual. */
(function () {
  "use strict";
  try {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    var main = document.querySelector("main");
    if (!main || !window.IntersectionObserver || !Element.prototype.animate) return;
    var SEL = ".feature-card,.summary-card,.material-block,.grammar-rule-card,.grammar-template-card,.skill-panel,.skills-statusbar,.bingo-start-card,.puz-stat,.vr-panel,.hx-card,.hd-stat,.gate-card,.skill-card";

    /* 1) Cada tarjeta entra la primera vez que aparece (nunca se oculta de antemano) */
    var seen = new WeakSet(), order = 0, reset = 0;
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        io.unobserve(en.target);
        en.target.animate(
          [{ opacity: 0, translate: "0 28px", scale: ".96" }, { opacity: 1, translate: "0 0", scale: "1" }],
          { duration: 520, delay: Math.min(order++, 5) * 70, easing: "cubic-bezier(.2,.9,.25,1)", fill: "backwards" });
        clearTimeout(reset);
        reset = setTimeout(function () { order = 0; }, 120);
      });
    }, { threshold: 0.05 });
    function watch() {
      main.querySelectorAll(SEL).forEach(function (n) {
        if (!seen.has(n)) { seen.add(n); n.classList.add("m-card"); io.observe(n); }
      });
    }
    var pending = 0;
    new MutationObserver(function () {           // contenido que se genera despues
      if (!pending) pending = requestAnimationFrame(function () { pending = 0; watch(); });
    }).observe(main, { childList: true, subtree: true });
    watch();

    /* 2) Barra de avance de lectura */
    var bar = document.createElement("div");
    bar.className = "m-progress"; bar.setAttribute("aria-hidden", "true");
    document.body.appendChild(bar);
    var tick = 0;
    window.addEventListener("scroll", function () {
      if (tick) return;
      tick = requestAnimationFrame(function () {
        tick = 0;
        var max = document.documentElement.scrollHeight - innerHeight;
        bar.style.transform = "scaleX(" + (max > 0 ? Math.min(scrollY / max, 1) : 0) + ")";
      });
    }, { passive: true });

    /* 3) Escritorio: luz suave que sigue al cursor */
    if (window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
      var glow = document.createElement("div");
      glow.className = "m-glow"; glow.setAttribute("aria-hidden", "true");
      document.body.appendChild(glow);
      document.addEventListener("pointermove", function (e) {
        glow.style.translate = e.clientX + "px " + e.clientY + "px";
        glow.style.opacity = "1";
      }, { passive: true });
    }

    /* 4) Cambio de tema: el nuevo se abre en circulo desde el boton */
    var replay = false;
    document.addEventListener("click", function (e) {
      var btn = e.target.closest && e.target.closest(".theme-toggle-btn");
      if (!btn || replay || !document.startViewTransition) return;
      e.stopPropagation(); e.preventDefault();
      var r = btn.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2;
      document.documentElement.classList.add("m-theme");
      var vt = document.startViewTransition(function () { replay = true; btn.click(); replay = false; });
      vt.ready.then(function () {
        document.documentElement.animate(
          { clipPath: ["circle(0 at " + x + "px " + y + "px)", "circle(150vmax at " + x + "px " + y + "px)"] },
          { duration: 600, easing: "ease-in-out", pseudoElement: "::view-transition-new(root)" });
      });
      vt.finished.finally(function () { document.documentElement.classList.remove("m-theme"); });
    }, true);
  } catch (e) {}
})();
