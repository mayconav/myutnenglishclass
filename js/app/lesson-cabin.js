"use strict";
/* Leccion "en cabina": ventanilla con la ciudad del nivel detras del tutor y sello del tramo en el quiz.
   Solo agrega elementos; no cambia textos, ids ni la logica de la leccion. */
(function () {
  function init() {
    var view = document.getElementById("view-leccion");
    var visual = view && view.querySelector(".player-visual");
    var quiz = view && view.querySelector(".quiz-card");
    var tabs = document.getElementById("lesson-tabs");
    var result = document.getElementById("quiz-result");
    if (!visual || !quiz || !tabs || !result || view.hasAttribute("data-lc") || !window.MutationObserver) return;
    view.setAttribute("data-lc", "1");

    var sky = document.createElement("span");
    sky.className = "ls-sky";
    sky.setAttribute("aria-hidden", "true");
    visual.insertBefore(sky, visual.firstChild);

    var stamp = document.createElement("div");
    stamp.className = "ls-stamp";
    stamp.setAttribute("aria-hidden", "true");
    quiz.insertBefore(stamp, quiz.firstChild);

    function paint() {
      var list = tabs.querySelectorAll(".lesson-tab"), i = 0;
      for (var k = 0; k < list.length; k++) if (list[k].classList.contains("active")) i = k;
      var done = !!(list[i] && list[i].classList.contains("done"));
      stamp.className = "ls-stamp" + (done ? " is-stamped" : !result.hidden ? " is-ready" : "");
      stamp.innerHTML = "<b>" + (view.dataset.level || "A1") + "-" + (i < 9 ? "0" : "") + (i + 1) + "</b><small>" +
        (done ? "Stamped" : !result.hidden ? "Ready" : "Stamp") + "</small>";
    }
    new MutationObserver(paint).observe(tabs, { childList: true });
    new MutationObserver(paint).observe(result, { attributes: true, attributeFilter: ["hidden"] });
    paint();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
