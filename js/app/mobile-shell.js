/* mobile-shell.js — comportamiento de "app" en celular y APK (hasta 620px).
   Va con css/themes/mobile-app-pass.css. No toca navegacion ni estado de la app; todo en try/catch.
   1) Detecta el teclado: pone body.kb-open y publica --vvh / --vvt (alto y desplazamiento visibles).
   2) Marca body.chat-open mientras el chat de Skye esta abierto.
   3) Monta el boton Help dentro del encabezado (en celular el flotante deja de tapar el contenido). */
(function () {
  "use strict";
  try {
    var mq = window.matchMedia("(max-width: 620px)");
    var root = document.documentElement;
    var body = document.body;
    var vv = window.visualViewport || null;

    /* ---------- 1) Teclado ---------- */
    function isTextField(el) {
      if (!el || !el.tagName) return false;
      var t = el.tagName;
      if (t === "TEXTAREA" || el.isContentEditable) return true;
      if (t !== "INPUT") return false;
      return !/^(checkbox|radio|button|submit|reset|range|file|color|image|hidden)$/i.test(el.type || "text");
    }

    var baseH = innerHeight, baseW = innerWidth;
    function visibleH() { return vv ? vv.height : innerHeight; }

    function update() {
      if (innerWidth !== baseW) { baseW = innerWidth; baseH = innerHeight; }       // giro de pantalla
      else if (innerHeight > baseH) baseH = innerHeight;                           // la barra del navegador se escondio
      var focused = isTextField(document.activeElement);
      /* Teclado = hay un campo de texto enfocado Y el area visible se encogio (>120px:
         la barra de URL no llega a tanto). Asi un teclado fisico no esconde la barra inferior. */
      var shrunk = baseH - visibleH() > 120;
      var on = mq.matches && focused && shrunk;
      body.classList.toggle("kb-open", on);
      if (on && vv) {
        root.style.setProperty("--vvh", Math.round(vv.height) + "px");
        root.style.setProperty("--vvt", Math.round(vv.offsetTop) + "px");
      } else {
        root.style.removeProperty("--vvh");
        root.style.removeProperty("--vvt");
      }
    }

    var raf = 0;
    function schedule() { if (!raf) raf = requestAnimationFrame(function () { raf = 0; update(); }); }

    document.addEventListener("focusin", schedule);
    document.addEventListener("focusout", function () { setTimeout(schedule, 120); });
    window.addEventListener("resize", schedule);
    window.addEventListener("orientationchange", function () { baseH = 0; setTimeout(function () { baseH = innerHeight; schedule(); }, 350); });
    if (vv) { vv.addEventListener("resize", schedule); vv.addEventListener("scroll", schedule); }
    if (mq.addEventListener) mq.addEventListener("change", schedule);

    /* ---------- 2) y 3) Chat de Skye + boton Help del encabezado ---------- */
    var tries = 0;
    function mount() {
      var fab = document.querySelector(".chat-fab");
      var box = document.querySelector(".chat-box");
      var actions = document.querySelector("#app-header .header-actions");
      if (!fab || !box || !actions) {
        if (++tries < 40) setTimeout(mount, 300);   // chat.js crea el chat cuando termina de cargar
        return;
      }
      if (document.getElementById("hdr-help")) return;

      var b = document.createElement("button");
      b.type = "button"; b.id = "hdr-help"; b.className = "hdr-help";
      b.setAttribute("aria-label", "Help: ask Skye, your English copilot");
      b.title = "Help";
      b.innerHTML =
        '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">' +
        '<path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z"/>' +
        '<path d="M9.7 9.6a2.4 2.4 0 1 1 3.4 2.2c-.7.4-1.1.8-1.1 1.6"/><path d="M12 16.4h.01"/></svg>';
      b.hidden = fab.hidden;                        // igual que el flotante: solo con sesion iniciada
      b.addEventListener("click", function () { fab.click(); });
      actions.insertBefore(b, actions.firstChild);
      body.classList.add("has-hdr-help");

      new MutationObserver(function () { b.hidden = fab.hidden; })
        .observe(fab, { attributes: true, attributeFilter: ["hidden"] });

      function paintChat() {
        body.classList.toggle("chat-open", !box.hidden);
        schedule();
      }
      new MutationObserver(paintChat).observe(box, { attributes: true, attributeFilter: ["hidden"] });
      paintChat();

      /* Atras con el chat abierto: cierra el chat, no cambia de seccion */
      var wasOpen = !box.hidden;
      new MutationObserver(function () {
        var open = !box.hidden;
        if (open === wasOpen) return;
        wasOpen = open;
        try {
          var st = history.state || {};
          if (open && mq.matches && !st.ov) {
            var base = { v: st.v || document.body.dataset.section || "inicio", y: window.scrollY };
            history.replaceState(base, "", "#" + base.v);
            history.pushState({ v: base.v, y: base.y, ov: 1 }, "", "#" + base.v);
          } else if (!open && st.ov) history.back();
        } catch (e) {}
      }).observe(box, { attributes: true, attributeFilter: ["hidden"] });
      window.addEventListener("popstate", function () {
        if (box.hidden || (history.state && history.state.ov)) return;
        var x = Array.prototype.filter.call(box.querySelectorAll(".chat-head button"),
          function (n) { return n.textContent.trim() === "\u2715"; })[0];
        if (x) x.click(); else fab.click();
      });
    }
    mount();
    update();

    /* ---------- 4) Deslizar para cambiar de seccion (barra inferior) ---------- */
    var start = null;
    function blocksSwipe(el) {
      if (el.closest("input,textarea,select,[draggable=true],canvas,[data-view=bingo],[data-view=crucigrama],[data-view=sopa],[data-view=memorama],[data-view=examen]")) return true;
      for (; el && el !== body; el = el.parentElement) {
        if (el.scrollWidth > el.clientWidth + 4 && /auto|scroll/.test(getComputedStyle(el).overflowX)) return true;
      }
      return false;
    }
    document.addEventListener("touchstart", function (e) {
      var t = e.touches[0], el = e.target;
      start = null;
      /* los bordes (28px) quedan libres para el gesto "atras" de Android */
      if (!mq.matches || e.touches.length !== 1 || t.clientX < 28 || t.clientX > innerWidth - 28) return;
      if (!el.closest || !el.closest("main") || blocksSwipe(el)) return;
      start = { x: t.clientX, y: t.clientY, at: Date.now() };
    }, { passive: true });
    document.addEventListener("touchend", function (e) {
      if (!start) return;
      var t = e.changedTouches[0], dx = t.clientX - start.x, dy = t.clientY - start.y, quick = Date.now() - start.at < 600;
      start = null;
      if (!quick || Math.abs(dx) < 90 || Math.abs(dy) > Math.abs(dx) * 0.4 || String(getSelection())) return;
      var links = Array.prototype.slice.call(document.querySelectorAll("#bottom-nav a:not(.ti-locked)"));
      var i = links.findIndex(function (a) { return a.classList.contains("active"); });
      var next = links[i + (dx < 0 ? 1 : -1)];
      if (i !== -1 && next) next.click();
    }, { passive: true });
  } catch (e) { /* si algo falla, la app sigue como antes */ }
})();
