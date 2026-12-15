"use strict";
/* Encabezado: raya dorada que se desliza bajo la pestana activa, barra de progreso de lectura de la pagina
   en el borde inferior, y estado "scrolled" (sombra mas fuerte y logo mas compacto, sin cambiar la altura
   para no mover el contenido). No toca navegacion ni estado; todo en try/catch. */
(function () {
  function reduced() {
    try { return !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches); } catch (e) { return false; }
  }

  /* ---------- Raya bajo la pestana activa ---------- */
  function wireInk(nav) {
    var ink = nav.querySelector(".hd-ink");
    if (!ink) {
      ink = document.createElement("i");
      ink.className = "hd-ink";
      ink.setAttribute("aria-hidden", "true");
      nav.appendChild(ink);
    }
    function place() {
      var a = nav.querySelector("a.active");
      if (!a || !a.offsetWidth) { if (nav.classList.contains("hd-ink-on")) nav.classList.remove("hd-ink-on"); return; }
      ink.style.setProperty("--ix", a.offsetLeft + "px");
      ink.style.setProperty("--iw", a.offsetWidth + "px");
      if (!nav.classList.contains("hd-ink-on")) nav.classList.add("hd-ink-on");
    }
    place();
    if (window.MutationObserver) {
      /* Solo cambios de clase en los enlaces (no en el propio nav: place() cambia su clase y entraria en bucle) */
      new MutationObserver(function (list) {
        for (var i = 0; i < list.length; i++) { if (list[i].target !== nav) { place(); return; } }
      }).observe(nav, { attributes: true, attributeFilter: ["class"], subtree: true });
    }
    if (window.ResizeObserver) new ResizeObserver(place).observe(nav);
    window.addEventListener("resize", place);
    window.addEventListener("load", place);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(place);   // el ancho cambia al cargar la tipografia
    return place;
  }

  /* ---------- Progreso de lectura + estado scrolled ---------- */
  function wireScroll(hdr) {
    var bar = hdr.querySelector(".hd-progress");
    if (!bar) {
      bar = document.createElement("i");
      bar.className = "hd-progress";
      bar.setAttribute("aria-hidden", "true");
      hdr.appendChild(bar);
    }
    var ticking = false, on = false;
    function update() {
      ticking = false;
      var y = window.scrollY || document.documentElement.scrollTop || 0;
      var max = document.documentElement.scrollHeight - window.innerHeight;
      var p = max > 0 ? Math.min(1, Math.max(0, y / max)) : 0;
      bar.style.setProperty("--sp", p.toFixed(4));
      bar.classList.toggle("is-on", y > 4 && max > 80);
      /* histeresis: evita parpadeo justo en el umbral */
      if (!on && y > 24) on = true; else if (on && y < 6) on = false;
      document.body.classList.toggle("hdr-scrolled", on);
    }
    window.addEventListener("scroll", function () {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(update);
    }, { passive: true });
    window.addEventListener("resize", update);
    update();
  }

  function init() {
    try {
      var hdr = document.getElementById("app-header");
      if (!hdr || hdr.hasAttribute("data-hd")) return;
      hdr.setAttribute("data-hd", "1");
      var nav = hdr.querySelector(".main-nav");
      if (nav) wireInk(nav);
      wireScroll(hdr);
    } catch (e) { /* si algo falla, el encabezado queda como estaba */ }
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
  window.headerPlus = { init: init, reduced: reduced };
})();
