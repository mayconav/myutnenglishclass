"use strict";
/* Skill Tests, "mostradores de check-in": cada habilidad es un mostrador con talon desprendible y
   arriba un equipaje de 4 piezas con lo aprobado en el nivel. Solo agrega elementos: no cambia
   textos, ids ni la logica. Se repinta cuando renderSkillGrid() reconstruye #skill-grid. */
(function () {
  function paint(grid) {
    var cards = [].slice.call(grid.querySelectorAll(".skill-card"));
    var old = document.getElementById("sd-bags");
    if (old) old.remove();
    if (!cards.length) return;
    var level = document.getElementById("view-habilidades").dataset.level || "A1";
    var done = 0;
    var bags = document.createElement("div");
    bags.id = "sd-bags";
    cards.forEach(function (c, i) {
      var ok = c.classList.contains("done");
      if (ok) done++;
      var bag = document.createElement("i");
      if (ok) bag.className = "on";
      bags.appendChild(bag);
      if (c.querySelector(".sd-desk")) return;
      var desk = document.createElement("span");
      desk.className = "sd-desk";
      desk.setAttribute("aria-hidden", "true");
      desk.textContent = "Desk 0" + (i + 1) + " · " + level;
      c.insertBefore(desk, c.firstChild);
    });
    var label = document.createElement("span");
    label.textContent = done + " / " + cards.length + " checked in";
    bags.appendChild(label);
    grid.parentNode.insertBefore(bags, grid);
    bags.hidden = grid.hidden;
  }
  function init() {
    var grid = document.getElementById("skill-grid");
    if (!grid || grid.hasAttribute("data-sd") || !window.MutationObserver) return;
    grid.setAttribute("data-sd", "1");
    function go() { try { paint(grid); } catch (e) { /* la vista queda como estaba */ } }
    var mo = new MutationObserver(go);
    mo.observe(grid, { childList: true, attributes: true, attributeFilter: ["hidden"] });
    go();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
