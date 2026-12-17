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
    }).observe(main, { subtree: true });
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

    /* 5) Progress: numeros que suben y anillo del programa, cada vez que se abre */
    var view = document.getElementById("view-progreso");
    if (view) {
      var countUp = function () {
        if (view.hidden) return;
        ["summary-stamps", "summary-percent", "pp-flights", "pp-days"].forEach(function (id) {
          var n = document.getElementById(id);
          if (!n || n.dataset.counting) return;
          var text = n.textContent, m = /^(\d+)(%?)$/.exec(text.trim());
          if (!m) return;
          var end = +m[1], t0 = null, last = "0" + m[2];
          var card = id === "summary-percent" && n.closest(".summary-card");
          n.dataset.counting = "1"; n.textContent = last;
          requestAnimationFrame(function step(t) {
            if (n.textContent !== last) { delete n.dataset.counting; return; }  // la app actualizo el dato: se respeta
            if (t0 === null) t0 = t;
            var k = Math.min((t - t0) / 1100, 1), v = end * (1 - Math.pow(1 - k, 3));
            n.textContent = last = Math.round(v) + m[2];
            if (card) { card.classList.add("m-ring"); card.style.setProperty("--pct", v); }
            if (k < 1) requestAnimationFrame(step); else delete n.dataset.counting;
          });
        });
      };
      new MutationObserver(function () { requestAnimationFrame(countUp); }).observe(view, { attributes: true, attributeFilter: ["hidden"] });
      countUp();
    }

    /* 6) Games: chispas en cada acierto (el confeti al ganar ya lo pone cada juego) */
    var HIT = ["found", "matched", "cw-word-done", "line-win", "marked"];
    var COLORS = ["#E8B93A", "#0C4EB8", "#C8102E", "#00843D", "#8B5CF6"];
    var lastHit = 0;
    function burst(x, y, n, spread) {
      for (var i = 0; i < n; i++) {
        var p = document.createElement("i");
        p.className = "m-spark"; p.setAttribute("aria-hidden", "true");
        p.style.left = x + "px"; p.style.top = y + "px"; p.style.background = COLORS[i % COLORS.length];
        document.body.appendChild(p);
        var a = Math.random() * 6.283, d = spread * (0.4 + Math.random() * 0.6);
        p.animate([{ translate: "0 0", rotate: "0deg", opacity: 1 },
          { translate: Math.cos(a) * d + "px " + (Math.sin(a) * d + spread * 0.5) + "px", rotate: "540deg", opacity: 0 }],
          { duration: 700 + Math.random() * 600, easing: "cubic-bezier(.15,.7,.4,1)", fill: "forwards" })
          .onfinish = p.remove.bind(p);
      }
    }
    new MutationObserver(function (list) {
      list.forEach(function (m) {
        var el = m.target;
        if (m.attributeName !== "class" || Date.now() - lastHit < 250) return;
        var had = " " + (m.oldValue || "") + " ";
        if (!HIT.some(function (c) { return el.classList.contains(c) && had.indexOf(" " + c + " ") === -1; })) return;
        if (!el.closest("[data-view=bingo],[data-view=crucigrama],[data-view=sopa],[data-view=memorama],[data-view=repaso]")) return;
        var r = el.getBoundingClientRect();
        if (!r.width) return;
        lastHit = Date.now();
        burst(r.left + r.width / 2, r.top + r.height / 2, 14, 70);
      });
    }).observe(document.body, { subtree: true, attributes: true, attributeOldValue: true, attributeFilter: ["class"] });
  } catch (e) {}
})();
