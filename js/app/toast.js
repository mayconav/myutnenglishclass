"use strict";
/* Aviso breve reutilizado por varias secciones (antes vivía en grammar-render.js). */
  /* ---- Generic small toast (reuses the XP toast element) ---- */
  var genericToastTimer = null;
  function showGenericToast(message) {
    var toast = document.getElementById("xp-toast");
    toast.textContent = message;
    toast.hidden = false;
    requestAnimationFrame(function () { toast.classList.add("show"); });
    if (genericToastTimer) clearTimeout(genericToastTimer);
    genericToastTimer = setTimeout(function () {
      toast.classList.remove("show");
      setTimeout(function () { toast.hidden = true; }, 250);
    }, 1700);
  }
