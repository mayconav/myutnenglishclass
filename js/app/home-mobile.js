/* home-mobile.js — Portada en celular y APK (hasta 620px). Paso 3. Va con css/themes/home-mobile.css.
   Agrega al boarding pass el boton "Show full pass" / "Hide details". Solo muestra u oculta con CSS:
   no toca los datos ni a boarding-pass.js. La portada se carga de forma diferida, asi que se espera
   a que exista. Todo en try/catch. */
(function () {
  "use strict";
  try {
    var tries = 0;
    function mount() {
      var pass = document.getElementById("boarding-pass");
      var main = pass && pass.querySelector(".bp-main");
      if (!pass || !main) { if (++tries < 60) setTimeout(mount, 300); return; }
      if (pass.querySelector(".bp-more")) return;

      var chev = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>';
      var b = document.createElement("button");
      b.type = "button"; b.className = "bp-more";
      b.setAttribute("aria-expanded", "false");
      b.innerHTML = '<span class="bp-more-t">Show full pass</span>' + chev;
      b.addEventListener("click", function () {
        var open = pass.classList.toggle("bp-open");
        b.setAttribute("aria-expanded", open ? "true" : "false");
        b.querySelector(".bp-more-t").textContent = open ? "Hide details" : "Show full pass";
      });
      main.appendChild(b);
    }
    mount();
  } catch (e) { /* si algo falla, el boarding pass queda como antes */ }
})();
