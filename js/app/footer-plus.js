"use strict";
/* Pie de pagina: pista de despegue con un avion que cruza una vez al llegar al pie, entrada escalonada de las
   columnas, boton "Back to top" y brillo bajo el cursor. No toca navegacion ni estado; todo en try/catch.
   Sin "reducir movimiento" se ve todo ya armado. */
(function () {
  function reduced() {
    try { return !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches); } catch (e) { return false; }
  }

  function addRunway(ft) {
    if (ft.querySelector(".ft-runway")) return;
    var r = document.createElement("div");
    r.className = "ft-runway";
    r.setAttribute("aria-hidden", "true");
    r.innerHTML = "<i></i><span class=\"ft-plane\">" + (window.UTNIcons ? UTNIcons.svg("plane") : "") + "</span>";
    ft.insertBefore(r, ft.firstChild);
  }

  function addTop(ft) {
    var bottom = ft.querySelector(".footer-bottom");
    if (!bottom || bottom.querySelector(".ft-top")) return;
    var b = document.createElement("button");
    b.type = "button";
    b.className = "ft-top";
    b.innerHTML = "<span>Back to top</span><svg viewBox=\"0 0 24 24\" aria-hidden=\"true\" focusable=\"false\"><path d=\"M12 19V5M5 12l7-7 7 7\"/></svg>";
    b.addEventListener("click", function () {
      try { window.scrollTo({ top: 0, behavior: reduced() ? "auto" : "smooth" }); } catch (e) { window.scrollTo(0, 0); }
    });
    var stripe = bottom.querySelector(".footer-stripe");
    bottom.insertBefore(b, stripe || null);
  }

  function wireGlow(ft) {
    var mm = window.matchMedia;
    if (!mm || !mm("(hover: hover) and (pointer: fine)").matches || reduced()) return;
    var raf = 0, ev = null;
    ft.addEventListener("pointermove", function (e) {
      ev = e;
      if (raf) return;
      raf = requestAnimationFrame(function () {
        raf = 0;
        var r = ft.getBoundingClientRect();
        if (!r.width || !r.height) return;
        ft.style.setProperty("--gx", ((ev.clientX - r.left) / r.width * 100).toFixed(1) + "%");
        ft.style.setProperty("--gy", ((ev.clientY - r.top) / r.height * 100).toFixed(1) + "%");
      });
    });
  }

  function setRun(ft) {
    var r = ft.querySelector(".ft-runway");
    if (r && r.clientWidth) r.style.setProperty("--ft-run", r.clientWidth + "px");
  }

  function init() {
    try {
      var ft = document.querySelector(".site-footer");
      if (!ft || ft.hasAttribute("data-ft")) return;
      ft.setAttribute("data-ft", "1");
      addRunway(ft);
      addTop(ft);
      wireGlow(ft);
      setRun(ft);
      var rz = 0;
      window.addEventListener("resize", function () { clearTimeout(rz); rz = setTimeout(function () { setRun(ft); }, 120); });

      if (reduced() || !("IntersectionObserver" in window)) { ft.classList.add("ft-in"); return; }
      ft.classList.add("ft-ready");
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (!en.isIntersecting) return;
          ft.classList.add("ft-in");
          io.disconnect();
        });
      }, { threshold: 0.25 });
      io.observe(ft);
    } catch (e) { /* si algo falla, el pie queda como estaba */ }
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
  window.footerPlus = { init: init };
})();
