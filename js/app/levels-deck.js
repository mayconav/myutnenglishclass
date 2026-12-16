"use strict";
/* Levels, "tu itinerario": arriba una ruta A1 -> C2 con las seis ciudades (tocar una lleva a ese nivel)
   y en cada pase de nivel su destino y un tramo por paso. Solo agrega elementos: no cambia textos, ids
   ni la logica de niveles. Se repinta cuando renderGates() reconstruye #gates-grid. */
(function () {
  var CITY = { A1: "New York", A2: "London", B1: "Cape Town", B2: "Singapore", C1: "Sydney", C2: "Auckland" };
  var JET = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M21 16v-2l-8-5V3.5a1.5 1.5 0 0 0-3 0V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5z"/></svg>';

  function paint(grid) {
    var units = [].slice.call(grid.querySelectorAll(".path-unit"));
    var old = document.getElementById("ld-itinerary");
    if (old) old.remove();
    if (!units.length) return;
    var here = -1;
    var nav = document.createElement("nav");
    nav.id = "ld-itinerary";
    nav.setAttribute("aria-label", "Flight itinerary");
    units.forEach(function (u, i) {
      var code = u.dataset.level;
      var st = u.classList.contains("locked") ? "locked" : u.classList.contains("earned") ? "done" : "here";
      if (st === "here") here = i;
      var b = document.createElement("button");
      b.type = "button";
      b.className = "ld-stop is-" + st;
      b.setAttribute("aria-label", code + ", " + CITY[code] + ", " + (st === "done" ? "completed" : st === "here" ? "you are here" : "locked"));
      b.innerHTML = '<i>' + (st === "here" ? JET : st === "done" ? "✓" : "") + '</i><b>' + code + '</b><small>' + CITY[code] + '</small>';
      b.addEventListener("click", function () { u.scrollIntoView({ behavior: "smooth", block: "start" }); });
      nav.appendChild(b);

      var info = u.querySelector(".path-unit-info");
      if (!info || info.querySelector(".ld-dest")) return;
      var dest = document.createElement("p");
      dest.className = "ld-dest";
      dest.innerHTML = JET + "<span>" + CITY[code] + "</span>";
      info.insertBefore(dest, info.firstChild);
      var pips = document.createElement("span");
      pips.className = "ld-pips";
      pips.setAttribute("aria-hidden", "true");
      [].forEach.call(u.querySelectorAll(".path-node"), function (n) {
        var p = document.createElement("i");
        if (n.classList.contains("done")) p.className = "on";
        else if (n.classList.contains("current")) p.className = "now";
        pips.appendChild(p);
      });
      info.appendChild(pips);
    });
    nav.style.setProperty("--ld-run", String(Math.max(0, here === -1 ? units.filter(function (u) { return u.classList.contains("earned"); }).length - 1 : here) / 5));
    grid.parentNode.insertBefore(nav, grid);
  }

  function init() {
    var grid = document.getElementById("gates-grid");
    if (!grid || grid.hasAttribute("data-ld") || !window.MutationObserver) return;
    grid.setAttribute("data-ld", "1");
    function go() { try { paint(grid); } catch (e) { /* la vista queda como estaba */ } }
    new MutationObserver(go).observe(grid, { childList: true });
    go();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
