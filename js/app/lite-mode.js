/* Modo ligero: sin desenfoque ni animaciones en bucle. Automatico en telefonos modestos; se cambia en el cajon. */
(function () {
  "use strict";
  var KEY = "utn.fx.lite", root = document.documentElement;
  function auto() {
    if (navigator.webdriver || !matchMedia("(pointer: coarse)").matches) return false;
    var c = navigator.connection;
    return (navigator.deviceMemory || 8) <= 2 || (navigator.hardwareConcurrency || 8) <= 4 || !!(c && c.saveData);
  }
  function isOn() {
    try { var v = localStorage.getItem(KEY); if (v !== null) return v === "1"; } catch (e) {}
    return auto();
  }
  function paint(btn) {
    var on = isOn();
    root.classList.toggle("fx-lite", on);
    if (btn) btn.setAttribute("aria-checked", String(on));
  }
  paint();
  function mount() {
    var ref = document.querySelector('#student-drawer [data-act="sound"]');
    if (!ref) return;
    var b = ref.cloneNode(true);
    b.removeAttribute("data-act");
    var w = document.createTreeWalker(b, NodeFilter.SHOW_TEXT), n;
    while ((n = w.nextNode())) if (n.nodeValue.trim() === "Sound effects") n.nodeValue = "Lite mode";
    b.addEventListener("click", function () {
      try { localStorage.setItem(KEY, isOn() ? "0" : "1"); } catch (e) {}
      paint(b);
    });
    ref.after(b);
    paint(b);
  }
  if (document.readyState === "complete") mount(); else addEventListener("load", mount);
})();
