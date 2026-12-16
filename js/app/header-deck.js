"use strict";
/* Encabezado, "cabina de mando": las pestanas reciben su puerta (Gate 01...), la franja institucional suma un
   reloj de Neza con punto "en vivo", y la zona de usuario se vuelve una placa de tripulante (el rol sale del
   rango que ya calcula la franja de XP). NO cambia ningun texto, enlace ni id original: solo agrega atributos
   y elementos. Corre despues de header-plus.js (que dibuja la raya deslizante y la barra de progreso).
   Todo en try/catch e idempotente. Sin "reducir movimiento" no hay animaciones (eso vive en el CSS). */
(function () {
  var TZ = "America/Mexico_City";

  function el(tag, cls, html) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (html) n.innerHTML = html;
    return n;
  }

  /* Cada pestana recibe su puerta: solo un atributo, el texto no cambia */
  function wireGates(nav) {
    var links = nav.querySelectorAll("a");
    for (var i = 0; i < links.length; i++) links[i].setAttribute("data-gate", (i + 1 < 10 ? "0" : "") + (i + 1));
  }

  /* Avion que viaja con la raya dorada: vive dentro de .hd-ink (la crea header-plus.js; si aun no existe, la creamos igual) */
  function wirePlane(nav) {
    var ink = nav.querySelector(".hd-ink");
    if (!ink) {
      ink = el("i", "hd-ink");
      ink.setAttribute("aria-hidden", "true");
      nav.appendChild(ink);
    }
    if (ink.querySelector(".hd-plane")) return;
    var p = el("b", "hd-plane",
      '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" focusable="false">' +
      '<path d="M21 16v-2l-8-5V3.5a1.5 1.5 0 0 0-3 0V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5z"/></svg>');
    ink.appendChild(p);
  }

  /* Hora local de Neza (24 h). Devuelve "--:--" si el navegador no soporta la zona horaria */
  function nezaTime() {
    try {
      return new Date().toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit", hour12: false, timeZone: TZ });
    } catch (e) {
      try { var d = new Date(); return ("0" + d.getHours()).slice(-2) + ":" + ("0" + d.getMinutes()).slice(-2); } catch (e2) { return "--:--"; }
    }
  }

  function addClock() {
    var bar = document.querySelector(".topbar-inner");
    if (!bar || bar.querySelector(".hd-clock")) return null;
    var c = el("span", "hd-clock", '<i class="hd-live" aria-hidden="true"></i><span class="hd-clock-lbl">Neza</span><b class="hd-clock-t">--:--</b>');
    c.setAttribute("role", "timer");
    c.setAttribute("aria-label", "Local time in Nezahualcoyotl");
    var prog = bar.querySelector(".topbar-program");
    if (prog) bar.insertBefore(c, prog); else bar.appendChild(c);
    var t = c.querySelector(".hd-clock-t");
    function tick() { t.textContent = nezaTime(); }
    tick();
    /* En pruebas (jsdom) no dejamos un temporizador vivo; en el navegador y en el APK se actualiza cada medio minuto */
    var ua = ""; try { ua = navigator.userAgent || ""; } catch (e) { ua = ""; }
    if (ua.indexOf("jsdom") === -1) {
      setInterval(tick, 30000);
      document.addEventListener("visibilitychange", function () { if (!document.hidden) tick(); });
    }
    return c;
  }

  /* Zona de usuario: el nombre (auth.js reescribe su texto, asi que el chip no se toca) queda junto a su rol, tomado
     del rango de la franja de XP, dentro de una placa; el avatar recibe un punto verde "a bordo" */
  function wireCrew(hdr) {
    var box = hdr.querySelector("#header-authed-actions");
    if (!box || box.querySelector(".hd-who")) return;
    var chip = box.querySelector(".student-name-chip");
    var role = el("span", "hd-role", "Passenger");
    role.setAttribute("aria-hidden", "true");
    if (chip && chip.parentNode) {
      var who = el("span", "hd-who");
      chip.parentNode.insertBefore(who, chip);
      who.appendChild(chip);
      who.appendChild(role);
    }
    function sync() {
      try {
        var rk = hdr.querySelector(".xps-rank .rk-name");
        var txt = rk && rk.textContent ? rk.textContent.replace(/\s+/g, " ").trim() : "";
        if (txt && role.textContent !== txt) role.textContent = txt;
      } catch (e) { /* sin rango: queda el valor inicial */ }
    }
    sync();
    var rkBox = hdr.querySelector(".xps-rank");
    if (rkBox && window.MutationObserver) new MutationObserver(sync).observe(rkBox, { childList: true, characterData: true, subtree: true });
    var av = box.querySelector(".profile-chip");
    if (av && !av.querySelector(".hd-onboard")) {
      var dot = el("i", "hd-onboard");
      dot.setAttribute("aria-hidden", "true");
      av.appendChild(dot);
    }
  }

  function init() {
    try {
      var hdr = document.getElementById("app-header");
      if (!hdr || hdr.hasAttribute("data-hdk")) return;
      hdr.setAttribute("data-hdk", "1");
      var nav = hdr.querySelector(".main-nav");
      if (nav) { wireGates(nav); wirePlane(nav); }
      wireCrew(hdr);
      addClock();
      hdr.classList.add("hdk-on");
    } catch (e) { /* si algo falla, el encabezado queda como estaba */ }
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
  window.headerDeck = { init: init, time: nezaTime };
})();
