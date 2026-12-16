"use strict";
/* Meet Your Teacher, "cabina del capitan": convierte el panel azul en una credencial de tripulacion
   (alas, galones dorados, marco con esquinas, destello holografico, codigo de barras propio), agrega un
   "Flight plan" con tres ideas del propio profesor y una firma con avion al final.
   NO cambia ningun texto original (saludo, parrafos, cita, nombre, cargo): solo agrega elementos.
   Corre despues de teacher-plus.js, que es quien activa las clases ti-ready / ti-in de la entrada.
   Todo en try/catch e idempotente. Sin "reducir movimiento" no hay conteo ni animaciones. */
(function () {
  var WINGS = '<svg class="tc-wings" viewBox="0 0 48 20" fill="currentColor" aria-hidden="true" focusable="false">' +
    '<path d="M24 1l3 5-3 4-3-4z"/>' +
    '<path d="M20 8C14 8 7 6 1 3c2 6 8 10 17 10l2-5zM28 8c6 0 13-2 19-5-2 6-8 10-17 10l-2-5z"/>' +
    '<path d="M19 15c-4 0-8-1-11-3 2 3 6 5 12 5zM29 15c4 0 8-1 11-3-2 3-6 5-12 5z" opacity=".7"/></svg>';
  var PLANE = '<svg class="tc-sign-plane" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" focusable="false">' +
    '<path d="M21 16v-2l-8-5V3.5a1.5 1.5 0 0 0-3 0V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5z"/></svg>';
  var ICONS = {
    pin: '<path d="M12 2a7 7 0 0 0-7 7c0 5 7 13 7 13s7-8 7-13a7 7 0 0 0-7-7zm0 9.5A2.5 2.5 0 1 1 12 6.5a2.5 2.5 0 0 1 0 5z"/>',
    chat: '<path d="M4 4h16a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H9l-5 4v-4H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z"/>',
    star: '<path d="M12 2l2.9 6.3 6.9.8-5.1 4.7 1.4 6.8L12 17l-6.1 3.6 1.4-6.8L2.2 9.1l6.9-.8z"/>'
  };
  var PLAN = [
    ["pin", "No outdated textbooks"],
    ["chat", "Learning from every student"],
    ["star", "Believe in yourself"]
  ];

  function reduced() {
    try { return !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches); } catch (e) { return false; }
  }
  function el(tag, cls, html) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (html) n.innerHTML = html;
    return n;
  }
  function icon(name) {
    return '<span class="tc-ico"><svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" focusable="false">' + ICONS[name] + "</svg></span>";
  }

  /* Encabezado de la credencial: alas + "Crew" + cuatro galones de capitan */
  function addStrip(fig) {
    if (fig.querySelector(".tc-strip")) return;
    var s = el("div", "tc-strip", WINGS + '<span class="tc-strip-t">Crew &middot; English</span><span class="tc-stripes" aria-hidden="true"><i></i><i></i><i></i><i></i></span>');
    s.setAttribute("aria-hidden", "true");
    fig.insertBefore(s, fig.firstChild);
  }

  /* Foto con marco de esquinas doradas y destello holografico (la imagen se mueve, no se duplica) */
  function wrapPhoto(fig) {
    var img = fig.querySelector(".teacher-intro-avatar");
    if (!img || img.parentNode.classList.contains("tc-photo")) return;
    var wrap = el("div", "tc-photo");
    img.parentNode.insertBefore(wrap, img);
    wrap.appendChild(img);
    wrap.appendChild(el("span", "tc-sheen"));
  }

  /* Codigo de barras decorativo, siempre igual (sale del nombre) */
  function addBarcode(fig) {
    if (fig.querySelector(".tc-bar")) return;
    var seed = "MIGUEL ANGEL AGUILAR UTN", bars = "";
    for (var i = 0; i < 38; i++) {
      var w = 1 + ((seed.charCodeAt(i % seed.length) + i * 3) % 3);
      bars += '<i style="--w:' + w + 'px"></i>';
    }
    var b = el("div", "tc-bar", '<div class="tc-bars">' + bars + "</div><span>UTN &middot; Neza Departures</span>");
    b.setAttribute("aria-hidden", "true");
    fig.appendChild(b);
  }

  /* "Flight plan": tres ideas que el profesor dice en su propio texto */
  function addPlan(card) {
    if (card.querySelector(".tc-deck")) return;
    var h = card.querySelector(".teacher-intro-greeting");
    if (!h || !h.parentNode) return;
    var lis = PLAN.map(function (p) { return "<li>" + icon(p[0]) + "<span>" + p[1] + "</span></li>"; }).join("");
    var d = el("div", "tc-deck", '<span class="tc-deck-label">Flight plan</span><ul>' + lis + "</ul>");
    h.parentNode.insertBefore(d, h.nextSibling);
  }

  /* Firma al final: linea punteada y un avion que sale hacia la derecha */
  function addSign(card) {
    if (card.querySelector(".tc-sign")) return;
    var c = card.querySelector(".teacher-intro-content");
    if (!c) return;
    var s = el("div", "tc-sign", '<div class="tc-sign-name"><small>Enjoy the flight</small><b>Captain Miguel &Aacute;ngel</b></div><span class="tc-sign-line" aria-hidden="true"></span>' + PLANE);
    c.appendChild(s);
  }

  /* El "25" sube desde 0 al llegar a la tarjeta; si algo falla queda el numero final */
  function countUp(card) {
    var b = card.querySelector(".ti-chips b");
    if (!b || reduced() || !("IntersectionObserver" in window)) return;
    var target = parseInt(b.textContent, 10);
    if (!target || target < 2) return;
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        io.disconnect();
        var t0 = null, delay = 900, dur = 1000;
        b.textContent = "0";
        function step(ts) {
          if (t0 === null) t0 = ts;
          var p = (ts - t0 - delay) / dur;
          if (p < 0) { requestAnimationFrame(step); return; }
          if (p >= 1) { b.textContent = String(target); return; }
          b.textContent = String(Math.round(target * (1 - Math.pow(1 - p, 3))));
          requestAnimationFrame(step);
        }
        requestAnimationFrame(step);
      });
    }, { threshold: 0.25 });
    io.observe(card);
  }

  function init() {
    try {
      var card = document.getElementById("teacher-intro");
      if (!card || card.hasAttribute("data-tc")) return;
      card.setAttribute("data-tc", "1");
      var fig = card.querySelector(".teacher-intro-figure");
      if (fig) { addStrip(fig); wrapPhoto(fig); addBarcode(fig); }
      addPlan(card);
      addSign(card);
      card.classList.add("tc-on");
      countUp(card);
    } catch (e) { /* si algo falla, la tarjeta queda como estaba */ }
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
  window.teacherCrew = { init: init };
})();
