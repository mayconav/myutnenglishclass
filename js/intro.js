/* intro.js — despegue de bienvenida, una vez por sesion. Se quita solo o al tocarlo. */
(function () {
  "use strict";
  try {
    // Solo en la app instalada: en la web retrasaba la primera pantalla.
    var enApp = !!window.Capacitor || window.matchMedia("(display-mode: standalone)").matches;
    if (!enApp || window.matchMedia("(prefers-reduced-motion: reduce)").matches || sessionStorage.getItem("myutn_intro")) return;
    sessionStorage.setItem("myutn_intro", "1");
    var d = document.createElement("div");
    d.className = "intro"; d.setAttribute("aria-hidden", "true");
    d.innerHTML = '<img src="img/logo-128.webp" alt=""><b>MyUTN English Class</b><span>Now boarding\u2026</span><i>\u2708\uFE0E</i>';
    document.body.appendChild(d);
    var done = function () { d.remove(); };
    d.addEventListener("click", done);
    setTimeout(done, 1400);
  } catch (e) {}
})();
