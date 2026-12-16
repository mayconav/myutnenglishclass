"use strict";
/* Pie de pagina, "terminal de salidas": los enlaces de Explore pasan a ser un tablero de vuelos (cada uno con su
   puerta), bajo el escudo aparece la ruta A1 -> C2 de Flight to Fluency, y en Program se agregan tres datos de
   la app. NO cambia ningun texto ni enlace original: solo agrega atributos y elementos.
   Corre despues de footer-plus.js, que es quien activa las clases ft-ready / ft-in de la entrada.
   Todo en try/catch e idempotente. Sin "reducir movimiento" no hay animaciones. */
(function () {
  var CODES = ["A1", "A2", "B1", "B2", "C1", "C2"];
  var FACTS = [["A1&ndash;C2", "levels"], ["4", "skills"], ["Web + Android", "one app"]];

  function el(tag, cls, html) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (html) n.innerHTML = html;
    return n;
  }

  /* Tablero: cada boton recibe su puerta (solo un atributo; el texto no cambia) + cabecera de columnas */
  function wireBoard(ft) {
    var nav = ft.querySelector(".footer-links");
    if (!nav || nav.querySelector(".fb-cols")) return;
    var btns = nav.querySelectorAll("button");
    for (var i = 0; i < btns.length; i++) btns[i].setAttribute("data-gate", (i + 1 < 10 ? "0" : "") + (i + 1));
    var head = nav.querySelector(".footer-heading");
    if (head) head.appendChild(el("i", "fb-live")); // punto verde; su texto "Now boarding" sale de CSS
    var cols = el("div", "fb-cols", "<span>Destination</span><span>Gate</span>");
    cols.setAttribute("aria-hidden", "true");
    if (head && head.nextSibling) nav.insertBefore(cols, head.nextSibling);
    else nav.insertBefore(cols, nav.firstChild);
  }

  /* Ruta A1 -> C2 bajo el escudo, con un avion que la recorre al entrar */
  function addRoute(ft) {
    var brand = ft.querySelector(".footer-brand");
    if (!brand || brand.querySelector(".fb-route-wrap")) return;
    var dots = CODES.map(function (c) { return "<li><i></i><b>" + c + "</b></li>"; }).join("");
    var w = el("div", "fb-route-wrap",
      '<span class="fb-route-label">Flight to Fluency</span>' +
      '<div class="fb-route"><ol>' + dots + '</ol><span class="fb-route-plane"><svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" focusable="false">' +
      '<path d="M21 16v-2l-8-5V3.5a1.5 1.5 0 0 0-3 0V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5z"/></svg></span></div>');
    w.setAttribute("aria-hidden", "true");
    brand.appendChild(w);
  }

  /* Tres datos de la app en Program (despues del primer parrafo) */
  function addFacts(ft) {
    var prog = ft.querySelector(".footer-program");
    if (!prog || prog.querySelector(".fb-facts")) return;
    var ul = el("ul", "fb-facts", FACTS.map(function (f) { return "<li><b>" + f[0] + "</b> " + f[1] + "</li>"; }).join(""));
    var first = prog.querySelector("p:not(.footer-heading)");
    if (first && first.parentNode) first.parentNode.insertBefore(ul, first.nextSibling);
    else prog.appendChild(ul);
  }

  function init() {
    try {
      var ft = document.querySelector(".site-footer");
      if (!ft || ft.hasAttribute("data-fb")) return;
      ft.setAttribute("data-fb", "1");
      wireBoard(ft);
      addRoute(ft);
      addFacts(ft);
      ft.classList.add("fb-on");
    } catch (e) { /* si algo falla, el pie queda como estaba */ }
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
  window.footerBoard = { init: init };
})();
