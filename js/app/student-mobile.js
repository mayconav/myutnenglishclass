/* student-mobile.js — Experiencia del estudiante en celular y APK (hasta 620px). Paso 2.
   Va con css/themes/student-mobile.css. No cambia la logica de la app: el cajon "toca" los botones
   que ya existen (#theme-toggle, #logout-btn, #profile-open, #hdr-help) y el deslizamiento entre
   secciones sigue usando los enlaces de la barra inferior. Todo en try/catch por bloque.
   1) Cajon lateral (avatar del encabezado): perfil, tour, ayuda, tema, cerrar sesion.
      Se cierra con X, tocando fuera, arrastrando hacia la derecha, Esc o el boton "atras".
   2) Deslizar entre secciones con la pantalla siguiendo al dedo (reemplaza al salto de mobile-shell.js). */
(function () {
  "use strict";

  var mq = window.matchMedia("(max-width: 620px)");
  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
  var body = document.body;

  function buzz(ms) { try { if (navigator.vibrate && !reduced.matches) navigator.vibrate(ms || 8); } catch (e) {} }

  var ICON = {
    user: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>',
    map: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 6l6-3 6 3 6-3v15l-6 3-6-3-6 3z"/><path d="M9 3v15M15 6v15"/></svg>',
    help: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="M9.1 9a3 3 0 0 1 5.8 1c0 2-3 3-3 3"/><path d="M12 17h.01"/></svg>',
    moon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9z"/></svg>',
    download: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3v12m0 0-4-4m4 4 4-4"/><path d="M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2"/></svg>',
    out: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="m16 17 5-5-5-5"/><path d="M21 12H9"/></svg>',
    x: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>',
    flame: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2s5 4.5 5 10a5 5 0 0 1-10 0c0-2 1-3.5 2-4.5 0 2 1 3 2 3 0-3-1-5-1-8.5z"/></svg>',
    star: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="m12 2 3.1 6.3 6.9 1-5 4.9 1.2 6.8L12 17.8 5.8 21l1.2-6.8-5-4.9 6.9-1z"/></svg>'
  };

  /* ================================================================
     1) CAJON LATERAL
     ================================================================ */
  try { (function () {
    var authed = document.getElementById("header-authed-actions");
    var profileBtn = document.getElementById("profile-open");
    var themeBtn = document.getElementById("theme-toggle");
    var logoutBtn = document.getElementById("logout-btn");
    if (!authed || !profileBtn) return;

    var origLabel = profileBtn.getAttribute("aria-label") || "Edit profile";
    var isOpen = false, bypass = false, lastFocus = null;

    var backdrop = document.createElement("div");
    backdrop.className = "sd-backdrop"; backdrop.id = "sd-backdrop"; backdrop.setAttribute("aria-hidden", "true");

    var drawer = document.createElement("aside");
    drawer.className = "sd-drawer"; drawer.id = "student-drawer";
    drawer.setAttribute("role", "dialog"); drawer.setAttribute("aria-modal", "true");
    drawer.setAttribute("aria-label", "Menu"); drawer.setAttribute("aria-hidden", "true");

    var inApp = !!(window.Capacitor && typeof window.Capacitor.isNativePlatform === "function" && window.Capacitor.isNativePlatform()) ||
      (window.matchMedia && window.matchMedia("(display-mode: standalone)").matches) || window.navigator.standalone === true;

    drawer.innerHTML =
      '<div class="sd-head">' +
        '<span class="sd-avatar" id="sd-avatar"></span>' +
        '<span class="sd-who"><b class="sd-name" id="sd-name">Student</b><span class="sd-meta" id="sd-meta"></span></span>' +
        '<button type="button" class="sd-close" id="sd-close" aria-label="Close menu">' + ICON.x + "</button>" +
      "</div>" +
      '<div class="sd-stats">' +
        '<div class="sd-chip">' + ICON.flame + '<span><b id="sd-streak">0</b><small>day streak</small></span></div>' +
        '<div class="sd-chip">' + ICON.star + '<span><b id="sd-xp">0</b><small>total XP</small></span></div>' +
      "</div>" +
      '<nav class="sd-list" aria-label="Menu">' +
        '<button type="button" class="sd-item" data-act="profile">' + ICON.user + "<span>Edit profile</span></button>" +
        '<button type="button" class="sd-item" data-act="tour">' + ICON.map + "<span>Take the tour with Skye</span></button>" +
        '<button type="button" class="sd-item" data-act="help">' + ICON.help + "<span>Ask Skye for help</span></button>" +
        '<button type="button" class="sd-item" data-act="theme" role="switch" aria-checked="false">' + ICON.moon + '<span>Dark mode</span><i class="sd-sw" aria-hidden="true"></i></button>' +
        (inApp ? "" : '<a class="sd-item" href="descargar.html">' + ICON.download + "<span>Android app</span></a>") +
      "</nav>" +
      '<div class="sd-foot"><button type="button" class="sd-logout" data-act="logout">' + ICON.out + "<span>Log out</span></button></div>";

    body.appendChild(backdrop);
    body.appendChild(drawer);

    function $(id) { return document.getElementById(id); }
    function txt(sel) { var n = document.querySelector(sel); return n ? n.textContent.trim() : ""; }

    function fill() {
      var av = $("profile-chip-avatar");
      $("sd-avatar").innerHTML = av ? av.innerHTML : ICON.user;
      $("sd-name").textContent = txt("#nav-student-name") || "Student";
      var rank = txt("#xp-strip .rk-name"), lv = txt("#xp-strip .rk-lv");
      $("sd-meta").textContent = (rank + (rank && lv ? " · " : "") + lv) || "";
      $("sd-streak").textContent = txt("#xps-streak") || "0";
      $("sd-xp").textContent = txt("#xp-strip .rk-xp") || "0";
      syncTheme();
    }
    function syncTheme() {
      var sw = drawer.querySelector('[data-act="theme"]');
      if (sw) sw.setAttribute("aria-checked", document.documentElement.getAttribute("data-theme") === "dark" ? "true" : "false");
    }

    /* ---- abrir / cerrar ---- */
    function openDrawer() {
      if (isOpen) return;
      isOpen = true;
      fill();
      lastFocus = document.activeElement;
      try {
        var st = history.state || {};
        var base = { v: st.v || body.dataset.section || "inicio", y: window.scrollY };
        history.replaceState(base, "", "#" + base.v);
        history.pushState({ v: base.v, y: base.y, ov: 1, sd: 1 }, "", "#" + base.v);
      } catch (e) {}
      body.classList.add("sd-open");
      drawer.setAttribute("aria-hidden", "false");
      buzz(6);
      setTimeout(function () { try { $("sd-close").focus({ preventScroll: true }); } catch (e) {} }, 60);
    }
    function closeDrawer(fromPop) {
      if (!isOpen) return;
      isOpen = false;
      body.classList.remove("sd-open");
      drawer.setAttribute("aria-hidden", "true");
      if (!fromPop) { try { if (history.state && history.state.sd) history.back(); } catch (e) {} }
      try { (lastFocus && lastFocus.focus ? lastFocus : profileBtn).focus({ preventScroll: true }); } catch (e) {}
    }

    window.addEventListener("popstate", function () {
      if (isOpen && !(history.state && history.state.sd)) closeDrawer(true);
    });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && isOpen) closeDrawer(); });
    backdrop.addEventListener("click", function () { closeDrawer(); });
    $("sd-close").addEventListener("click", function () { closeDrawer(); });

    /* El avatar del encabezado abre el cajon (en celular y con sesion iniciada) */
    document.addEventListener("click", function (e) {
      if (bypass || !body.classList.contains("has-drawer")) return;
      var t = e.target.closest && e.target.closest("#profile-open");
      if (!t) return;
      e.preventDefault(); e.stopImmediatePropagation();
      openDrawer();
    }, true);

    /* ---- acciones ---- */
    function later(fn) { setTimeout(fn, 260); }
    drawer.addEventListener("click", function (e) {
      var b = e.target.closest("[data-act]");
      if (!b) { if (e.target.closest("a.sd-item")) closeDrawer(); return; }
      var act = b.getAttribute("data-act");
      if (act === "theme") {
        if (themeBtn) themeBtn.click();
        setTimeout(syncTheme, 40);
        return;
      }
      closeDrawer();
      later(function () {
        try {
          if (act === "profile") { bypass = true; profileBtn.click(); bypass = false; }
          else if (act === "tour") {
            if (window.UTNTour && typeof window.UTNTour.start === "function") window.UTNTour.start();
            else { bypass = true; profileBtn.click(); bypass = false; }   // el boton del tour esta dentro del perfil
          }
          else if (act === "help") { var h = $("hdr-help"); if (h) h.click(); }
          else if (act === "logout") { if (logoutBtn) logoutBtn.click(); }
        } catch (err) { bypass = false; }
      });
    });

    /* ---- arrastrar el cajon hacia la derecha para cerrarlo ---- */
    var dr = null;
    drawer.addEventListener("touchstart", function (e) {
      if (!isOpen || e.touches.length !== 1) return;
      var t = e.touches[0];
      dr = { x: t.clientX, y: t.clientY, t0: Date.now(), dx: 0, lock: false };
    }, { passive: true });
    drawer.addEventListener("touchmove", function (e) {
      if (!dr) return;
      var t = e.touches[0], dx = t.clientX - dr.x, dy = t.clientY - dr.y;
      if (!dr.lock) {
        if (Math.abs(dy) > 10 && Math.abs(dy) > Math.abs(dx)) { dr = null; return; }
        if (dx > 12 && dx > Math.abs(dy) * 1.4) { dr.lock = true; drawer.classList.add("sd-dragging"); backdrop.classList.add("sd-dragging"); }
        else return;
      }
      dr.dx = Math.max(0, dx);
      drawer.style.transform = "translateX(" + dr.dx + "px)";
      backdrop.style.opacity = String(Math.max(0, 1 - dr.dx / (drawer.offsetWidth || 300)));
      if (e.cancelable) e.preventDefault();
    }, { passive: false });
    function endDrag(cancel) {
      if (!dr) return;
      var d = dr; dr = null;
      if (!d.lock) return;
      var fast = d.dx > 30 && d.dx / Math.max(1, Date.now() - d.t0) > 0.5;
      var close = !cancel && (d.dx > 80 || fast);
      drawer.classList.remove("sd-dragging"); backdrop.classList.remove("sd-dragging");
      if (close) closeDrawer();
      drawer.style.transform = ""; backdrop.style.opacity = "";
    }
    drawer.addEventListener("touchend", function () { endDrag(false); }, { passive: true });
    drawer.addEventListener("touchcancel", function () { endDrag(true); }, { passive: true });

    /* ---- el avatar es el menu solo en celular y con sesion iniciada ---- */
    function syncAuth() {
      var on = mq.matches && !authed.hidden;
      body.classList.toggle("has-drawer", on);
      profileBtn.setAttribute("aria-label", on ? "Open menu" : origLabel);
      profileBtn.title = on ? "Menu" : origLabel;
      if (!on && isOpen) closeDrawer();
    }
    new MutationObserver(syncAuth).observe(authed, { attributes: true, attributeFilter: ["hidden"] });
    if (mq.addEventListener) mq.addEventListener("change", syncAuth);
    syncAuth();
  })(); } catch (e) { /* si algo falla, el encabezado sigue como antes */ }

  /* ================================================================
     2) DESLIZAR ENTRE SECCIONES: la pantalla sigue al dedo
     Misma regla que antes (bordes de 28px libres para "atras", no sobre juegos ni campos de texto),
     pero ahora la vista se arrastra con el dedo, con resistencia en el primer y ultimo destino.
     Al soltar: si pasa del umbral (o es un "flick") sale y entra la siguiente; si no, regresa.
     ================================================================ */
  try { (function () {
    /* Solo se bloquea donde el dedo hace otra cosa: campos de texto, el tablero del crucigrama, la sopa de letras
       (se arrastra para marcar), la sala de bingo en curso y el examen. Los menus y pantallas de Juegos si deslizan. */
    var NO_SWIPE = "input,textarea,select,[draggable=true],canvas,#cw-board,#ws-board,#bingo-room-screen:not([hidden]),[data-view=examen]";
    var g = null;

    function blocksSwipe(el) {
      if (el.closest(NO_SWIPE)) return true;
      for (; el && el !== body; el = el.parentElement) {
        if (el.scrollWidth > el.clientWidth + 4 && /auto|scroll/.test(getComputedStyle(el).overflowX)) return true;
      }
      return false;
    }
    function links() { return Array.prototype.slice.call(document.querySelectorAll("#bottom-nav a:not(.ti-locked)")); }

    function clearStyles(v) {
      v.style.transform = ""; v.style.opacity = ""; v.style.transition = ""; v.classList.remove("swiping");
    }
    function settle(v, to, op, ms, done) {
      v.style.transition = "transform " + ms + "ms cubic-bezier(.2,.7,.2,1), opacity " + ms + "ms ease-out";
      v.style.transform = "translateX(" + to + "px)";
      v.style.opacity = String(op);
      setTimeout(done, ms + 24);
    }

    document.addEventListener("touchstart", function (e) {
      end(true);
      if (!mq.matches || e.touches.length !== 1) return;
      if (body.classList.contains("sd-open") || body.classList.contains("chat-open")) return;
      var t = e.touches[0], el = e.target;
      if (t.clientX < 28 || t.clientX > innerWidth - 28) return;                 // bordes libres para "atras"
      if (!el.closest || !el.closest("main") || blocksSwipe(el)) return;
      var view = document.querySelector(".view:not([hidden])");
      var ls = links(), i = ls.findIndex(function (a) { return a.classList.contains("active"); });
      if (!view || i === -1) return;
      g = { x: t.clientX, y: t.clientY, t0: Date.now(), view: view, ls: ls, i: i, lock: false, dx: 0 };
      document.addEventListener("touchmove", move, { passive: false });
    }, { passive: true });

    function move(e) {
      if (!g) return;
      var t = e.touches[0], dx = t.clientX - g.x, dy = t.clientY - g.y;
      if (!g.lock) {
        if (Math.abs(dy) > 12 && Math.abs(dy) > Math.abs(dx)) { stop(); return; }   // es scroll vertical
        if (Math.abs(dx) > 14 && Math.abs(dx) > Math.abs(dy) * 1.6) {
          g.lock = true;
          if (!reduced.matches) g.view.classList.add("swiping");
        } else return;
      }
      if (e.cancelable) e.preventDefault();
      g.dx = dx;
      if (reduced.matches) return;
      var hasNext = !!g.ls[g.i + (dx < 0 ? 1 : -1)];
      var x = hasNext ? dx * 0.9 : Math.max(-56, Math.min(56, dx * 0.22));       // resistencia en los extremos
      g.view.style.transition = "none";
      g.view.style.transform = "translateX(" + x + "px)";
      g.view.style.opacity = String(1 - Math.min(Math.abs(x) / (innerWidth * 1.2), 0.3));
    }

    function stop() { document.removeEventListener("touchmove", move, { passive: false }); }

    function end(silent) {
      if (!g) return;
      var s = g; g = null; stop();
      if (!s.lock) return;
      var dx = s.dx, dir = dx < 0 ? 1 : -1, next = s.ls[s.i + dir];
      var fast = Math.abs(dx) > 40 && Math.abs(dx) / Math.max(1, Date.now() - s.t0) > 0.45;
      var commit = !silent && next && (Math.abs(dx) > 90 || fast);
      if (reduced.matches) { clearStyles(s.view); if (commit) next.click(); return; }
      if (!commit) { settle(s.view, 0, 1, 190, function () { clearStyles(s.view); }); return; }
      buzz(8);
      settle(s.view, -dir * innerWidth * 0.42, 0, 150, function () {
        clearStyles(s.view);
        next.click();                                                              // navigation.js hace el cambio real
        var nv = document.querySelector(".view:not([hidden])");
        if (nv && nv !== s.view && nv.animate) {
          nv.style.animation = "none";                                             // reemplaza la entrada por defecto
          var a = nv.animate([
            { transform: "translateX(" + (dir * 46) + "px)", opacity: 0 },
            { transform: "none", opacity: 1 }
          ], { duration: 230, easing: "cubic-bezier(.2,.7,.2,1)" });
          var fin = function () { nv.style.animation = ""; };
          a.onfinish = fin; a.oncancel = fin;
        }
      });
    }

    /* En captura y antes que mobile-shell.js: si el gesto lo manejamos nosotros, el salto viejo no corre */
    window.addEventListener("touchend", function (e) {
      if (g && g.lock) e.stopImmediatePropagation();
      end(false);
    }, true);
    window.addEventListener("touchcancel", function () { if (g) end(true); }, true);
  })(); } catch (e) { /* si algo falla, queda el deslizamiento anterior */ }
})();
