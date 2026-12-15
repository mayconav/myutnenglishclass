"use strict";
/* Ruta de aprendizaje (portada, seccion .cefr): una ruta A1 -> C2 con seis paradas y un avion que la recorre
   cuando la seccion entra en pantalla, entrada escalonada del contenido de cada tarjeta, y brillo + paralaje
   de la letra grande que siguen al cursor. Al pasar o tocar un nivel de la lista se enciende su parada.
   No toca estado ni logica de niveles; todo va en try/catch. Sin "reducir movimiento" se ve todo ya armado. */
(function () {
  var CODES = ["A1", "A2", "B1", "B2", "C1", "C2"];
  var BAND = { A1: "a", A2: "a", B1: "b", B2: "b", C1: "c", C2: "c" };

  function reduced() {
    try { return !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches); } catch (e) { return false; }
  }

  function buildRoute(sec, grid) {
    if (sec.querySelector(".pp-route")) return sec.querySelector(".pp-route");
    var ol = document.createElement("ol");
    ol.className = "pp-route";
    ol.setAttribute("aria-hidden", "true");
    ol.innerHTML = CODES.map(function (c, i) {
      return '<li class="pp-stop pp-' + BAND[c] + '" data-code="' + c + '" style="--i:' + i + '"><i></i><b>' + c + "</b></li>";
    }).join("") +
      '<span class="pp-plane">' + (window.UTNIcons ? UTNIcons.svg("plane") : "") + "</span>";
    grid.parentNode.insertBefore(ol, grid);
    return ol;
  }

  /* Distancia entre la primera y la ultima parada: hasta donde vuela el avion */
  function setRun(route) {
    var w = route.clientWidth;
    if (w) route.style.setProperty("--pp-run", Math.round(w * 10 / 12) + "px");
  }

  function tagLevels(sec) {
    var items = sec.querySelectorAll(".path-band li");
    for (var i = 0; i < items.length; i++) {
      var s = items[i].querySelector("strong");
      var m = s && /^(A1|A2|B1|B2|C1|C2)\b/.exec(s.textContent.trim());
      if (m) items[i].setAttribute("data-code", m[1]);
    }
  }

  function lightStop(route, code, on) {
    var stops = route.querySelectorAll(".pp-stop");
    for (var i = 0; i < stops.length; i++) {
      stops[i].classList.toggle("is-hot", !!on && stops[i].getAttribute("data-code") === code);
    }
    route.classList.toggle("has-hot", !!on);
  }

  function wireLevels(sec, route) {
    sec.addEventListener("pointerover", function (e) {
      var li = e.target.closest && e.target.closest(".path-band li[data-code]");
      if (li) lightStop(route, li.getAttribute("data-code"), true);
    });
    sec.addEventListener("pointerout", function (e) {
      var li = e.target.closest && e.target.closest(".path-band li[data-code]");
      if (li) lightStop(route, li.getAttribute("data-code"), false);
    });
    /* Tactil: tocar un nivel enciende su parada un momento */
    sec.addEventListener("click", function (e) {
      var li = e.target.closest && e.target.closest(".path-band li[data-code]");
      if (!li) return;
      lightStop(route, li.getAttribute("data-code"), true);
      clearTimeout(route.__t);
      route.__t = setTimeout(function () { lightStop(route, "", false); }, 1600);
    });
  }

  function wireGlow(sec) {
    var mm = window.matchMedia;
    if (!mm || !mm("(hover: hover) and (pointer: fine)").matches || reduced()) return;
    var bands = sec.querySelectorAll(".path-band");
    Array.prototype.forEach.call(bands, function (b) {
      var raf = 0, ev = null;
      b.addEventListener("pointermove", function (e) {
        ev = e;
        if (raf) return;
        raf = requestAnimationFrame(function () {
          raf = 0;
          var r = b.getBoundingClientRect();
          if (!r.width || !r.height) return;
          var x = (ev.clientX - r.left) / r.width, y = (ev.clientY - r.top) / r.height;
          b.style.setProperty("--gx", (x * 100).toFixed(1) + "%");
          b.style.setProperty("--gy", (y * 100).toFixed(1) + "%");
          b.style.setProperty("--px", (x - 0.5).toFixed(3));
          b.style.setProperty("--py", (y - 0.5).toFixed(3));
        });
      });
      b.addEventListener("pointerleave", function () {
        ["--gx", "--gy", "--px", "--py"].forEach(function (k) { b.style.removeProperty(k); });
      });
    });
  }

  function init() {
    try {
      var sec = document.querySelector(".cefr");
      var grid = sec && sec.querySelector(".path-grid");
      if (!sec || !grid || sec.hasAttribute("data-pp")) return;
      sec.setAttribute("data-pp", "1");
      var route = buildRoute(sec, grid);
      setRun(route);
      var rz = 0;
      window.addEventListener("resize", function () { clearTimeout(rz); rz = setTimeout(function () { setRun(route); }, 120); });
      tagLevels(sec);
      wireLevels(sec, route);
      wireGlow(sec);

      if (reduced() || !("IntersectionObserver" in window)) { sec.classList.add("pp-in"); return; }
      sec.classList.add("pp-ready");
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (!en.isIntersecting) return;
          sec.classList.add("pp-in");
          io.disconnect();
        });
      }, { threshold: 0.2 });
      io.observe(sec);
    } catch (e) { /* si algo falla, la seccion queda como estaba */ }
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
  window.pathPlus = { init: init };
})();
