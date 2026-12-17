"use strict";
/* Puertas de abordar: rotulo de estado en cada nivel (Learn y English for IT) y animacion
   la primera vez que el alumno VE una puerta recien abierta. No cambia la logica de niveles.
   items: [{ el, code, status }]  ·  status: "closed" | "boarding" | "landed" */
(function () {
  var TEXT = { closed: "Gate closed", boarding: "Now boarding", landed: "Landed" };

  function seenKey(area) { return "myutn_gates_" + area + "_" + (window.__UTN_UID__ || "local"); }

  window.boardingGates = function (area, items) {
    items.forEach(function (it) {
      var strip = document.createElement("p");
      strip.className = "gate-strip is-" + it.status;
      strip.innerHTML = UTNIcons.svg(it.status === "closed" ? "lock" : "plane") +
        "<span>Gate " + it.code + "</span><b>" + TEXT[it.status] + "</b>";
      it.el.insertBefore(strip, it.el.firstChild);
    });

    /* Solo con sesion y con la pantalla a la vista: si no, la animacion se gastaria sin verse */
    var view = items.length && items[0].el.closest("[data-view]");
    if (!window.__UTN_UID__ || !view || view.hidden) return;
    var open = items.filter(function (it) { return it.status !== "closed"; });
    try {
      var seen = JSON.parse(localStorage.getItem(seenKey(area)) || "null");
      localStorage.setItem(seenKey(area), JSON.stringify(open.map(function (it) { return it.code; })));
      if (!Array.isArray(seen)) return;                 // primera visita: no hay nada "nuevo"
      var fresh = open.filter(function (it) { return seen.indexOf(it.code) === -1; });
      if (!fresh.length) return;
      var el = fresh[fresh.length - 1].el;
      fresh.forEach(function (it) { it.el.classList.add("gate-opening"); });
      setTimeout(function () {
        if (el.scrollIntoView) el.scrollIntoView({ behavior: "smooth", block: "center" });
      }, 450);                                          // despues del scroll al inicio de la navegacion
    } catch (e) { /* sin almacenamiento: no hay animacion */ }
  };
})();
