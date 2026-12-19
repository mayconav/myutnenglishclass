/* admin-mobile.js — comportamiento de "app" del panel del profesor en celular y APK (hasta 620px).
   Va con css/themes/admin-mobile.css. No cambia la logica del panel: la barra inferior solo
   "toca" las pestañas que ya existen (#admin-tab-students / -bingo / -insights), asi que
   bingo-teacher.js sigue siendo quien muestra y esconde cada vista. Todo en try/catch. */
(function () {
  "use strict";
  try {
    var shell = document.getElementById("admin-shell");
    if (!shell) return;

    var mq = window.matchMedia("(max-width: 620px)");
    var reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    var ORDER = ["students", "bingo", "insights"];
    var LABEL = { students: "Students", bingo: "Bingo", insights: "Insights" };
    var tabs = {}, views = {}, buttons = {};

    for (var i = 0; i < ORDER.length; i++) {
      var k = ORDER[i];
      tabs[k] = document.getElementById("admin-tab-" + k);
      views[k] = document.getElementById("admin-view-" + k);
      if (!tabs[k] || !views[k]) return;
    }

    /* ---------- Barra inferior ---------- */
    var nav = document.createElement("nav");
    nav.className = "admin-bnav";
    nav.id = "admin-bnav";
    nav.setAttribute("aria-label", "Teacher sections");
    ORDER.forEach(function (key) {
      var b = document.createElement("button");
      b.type = "button";
      b.dataset.tab = key;
      var svg = tabs[key].querySelector("svg");
      b.innerHTML = (svg ? svg.outerHTML : "") + '<span class="bn-label">' + LABEL[key] + "</span>";
      b.addEventListener("click", function () { go(key, 0); });
      nav.appendChild(b);
      buttons[key] = b;
    });
    shell.appendChild(nav);

    function current() {
      for (var j = 0; j < ORDER.length; j++) if (tabs[ORDER[j]].classList.contains("active")) return ORDER[j];
      return ORDER[0];
    }

    function sync() {
      var cur = current();
      ORDER.forEach(function (key) {
        var on = key === cur;
        buttons[key].classList.toggle("active", on);
        if (on) buttons[key].setAttribute("aria-current", "page"); else buttons[key].removeAttribute("aria-current");
      });
    }
    ORDER.forEach(function (key) {
      new MutationObserver(sync).observe(tabs[key], { attributes: true, attributeFilter: ["class"] });
    });
    sync();

    /* ---------- Cambiar de pestaña (toque o deslizamiento) ---------- */
    function buzz() {
      try { if (navigator.vibrate && !reduced.matches) navigator.vibrate(8); } catch (e) {}
    }

    /* dir: 1 = viene de la derecha (siguiente), -1 = viene de la izquierda (anterior), 0 = segun el orden */
    function go(key, dir) {
      var from = current();
      if (key === from) return;
      if (!dir) dir = ORDER.indexOf(key) > ORDER.indexOf(from) ? 1 : -1;
      tabs[key].click();                       // bingo-teacher.js hace el cambio real
      buzz();
      var v = views[key];
      if (mq.matches && v && !reduced.matches) {
        v.classList.remove("adm-in-l", "adm-in-r");
        void v.offsetWidth;                    // reinicia la animacion
        v.classList.add(dir > 0 ? "adm-in-l" : "adm-in-r");
        v.addEventListener("animationend", function done() {
          v.classList.remove("adm-in-l", "adm-in-r");
          v.removeEventListener("animationend", done);
        });
      }
      try { window.scrollTo(0, 0); } catch (e) {}
    }

    /* ---------- Deslizar para cambiar de pestaña ---------- */
    var start = null;
    function blocksSwipe(el) {
      /* campos de texto, la tira de resumen (se desliza sola) y la sala de bingo en vivo */
      if (el.closest("input,textarea,select,canvas,[draggable=true],#admin-stats,#bingo-host-live-card")) return true;
      for (; el && el !== document.body; el = el.parentElement) {
        if (el.scrollWidth > el.clientWidth + 4 && /auto|scroll/.test(getComputedStyle(el).overflowX)) return true;
      }
      return false;
    }
    document.addEventListener("touchstart", function (e) {
      var t = e.touches[0], el = e.target;
      start = null;
      if (!mq.matches || shell.hidden || e.touches.length !== 1) return;
      /* los bordes (28px) quedan libres para el gesto "atras" de Android */
      if (t.clientX < 28 || t.clientX > innerWidth - 28) return;
      if (!el.closest || !el.closest(".admin-main") || blocksSwipe(el)) return;
      start = { x: t.clientX, y: t.clientY, at: Date.now() };
    }, { passive: true });
    document.addEventListener("touchend", function (e) {
      if (!start) return;
      var t = e.changedTouches[0], dx = t.clientX - start.x, dy = t.clientY - start.y, quick = Date.now() - start.at < 600;
      start = null;
      if (!quick || Math.abs(dx) < 90 || Math.abs(dy) > Math.abs(dx) * 0.4 || String(window.getSelection())) return;
      var idx = ORDER.indexOf(current()) + (dx < 0 ? 1 : -1);
      if (idx < 0 || idx >= ORDER.length) return;
      go(ORDER[idx], dx < 0 ? 1 : -1);
    }, { passive: true });
  } catch (e) { /* si algo falla, el panel sigue como antes */ }
})();
