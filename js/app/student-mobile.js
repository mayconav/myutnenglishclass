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
     1) CAJON LATERAL "de cabina"
     ================================================================ */
  try { (function () {
    var authed = document.getElementById("header-authed-actions");
    var profileBtn = document.getElementById("profile-open");
    var themeBtn = document.getElementById("theme-toggle");
    var logoutBtn = document.getElementById("logout-btn");
    if (!authed || !profileBtn) return;

    var EXTRA = {
      sun: '<svg class="sd-sun" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>',
      plane: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M21 16v-2l-8-5V3.5a1.5 1.5 0 0 0-3 0V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5z"/></svg>',
      vibrate: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="8" y="3" width="8" height="18" rx="2"/><path d="M4 8v8M20 8v8M1.5 10.5v3M22.5 10.5v3"/></svg>',
      speaker: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 5 6 9H3v6h3l5 4z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13"/></svg>'
    };
    function tile(svg, extra) { return '<span class="sd-ico">' + svg + (extra || "") + "</span>"; }
    function hap(kind) { try { if (window.UTNHaptics && window.UTNHaptics[kind]) window.UTNHaptics[kind](); } catch (e) {} }

    var origLabel = profileBtn.getAttribute("aria-label") || "Edit profile";
    var isOpen = false, bypass = false, lastFocus = null, countRaf = 0;

    var backdrop = document.createElement("div");
    backdrop.className = "sd-backdrop"; backdrop.id = "sd-backdrop"; backdrop.setAttribute("aria-hidden", "true");

    var drawer = document.createElement("aside");
    drawer.className = "sd-drawer"; drawer.id = "student-drawer"; drawer.setAttribute("data-sky", "day");
    drawer.setAttribute("role", "dialog"); drawer.setAttribute("aria-modal", "true");
    drawer.setAttribute("aria-label", "Menu"); drawer.setAttribute("aria-hidden", "true");

    var inApp = !!(window.Capacitor && typeof window.Capacitor.isNativePlatform === "function" && window.Capacitor.isNativePlatform()) ||
      (window.matchMedia && window.matchMedia("(display-mode: standalone)").matches) || window.navigator.standalone === true;

    var n = 0;
    function item(tag, attrs, icon, label, extra) {
      return "<" + tag + ' class="sd-item" style="--i:' + (n++) + '" ' + attrs + ">" + icon + "<span>" + label + "</span>" + (extra || "") + "</" + tag + ">";
    }

    drawer.innerHTML =
      '<div class="sd-head">' +
        '<span class="sd-sky" aria-hidden="true"><i class="sd-stars"></i><i class="sd-orb"></i><i class="sd-cloud c1"></i><i class="sd-cloud c2"></i><i class="sd-jet"></i></span>' +
        '<span class="sd-avatar-wrap"><span class="sd-avatar" id="sd-avatar"></span></span>' +
        '<span class="sd-who"><small class="sd-greet" id="sd-greet">Welcome aboard</small><b class="sd-name" id="sd-name">Student</b><span class="sd-meta" id="sd-meta"></span></span>' +
        '<button type="button" class="sd-close" id="sd-close" aria-label="Close menu">' + ICON.x + "</button>" +
      "</div>" +
      '<div class="sd-rank" id="sd-rank">' +
        '<div class="sd-rank-top"><span class="sd-rank-name" id="sd-rank-name">Passenger</span><span class="sd-rank-hint" id="sd-rank-hint"></span></div>' +
        '<div class="sd-rank-bar"><i></i><b class="sd-rank-plane" aria-hidden="true">' + EXTRA.plane + "</b></div>" +
      "</div>" +
      '<div class="sd-stats">' +
        '<div class="sd-chip fire">' + ICON.flame + '<span><b id="sd-streak">0</b><small>day streak</small></span></div>' +
        '<div class="sd-chip star">' + ICON.star + '<span><b id="sd-xp">0</b><small>total XP</small></span></div>' +
      "</div>" +
      '<nav class="sd-list" aria-label="Menu">' +
        item("button", 'type="button" data-act="profile"', tile(ICON.user), "Edit profile") +
        item("button", 'type="button" data-act="tour"', tile(ICON.map), "Take the tour with Skye") +
        item("button", 'type="button" data-act="help"', tile(ICON.help), "Ask Skye for help") +
        item("button", 'type="button" data-act="theme" role="switch" aria-checked="false"',
             tile(ICON.moon.replace("<svg ", '<svg class="sd-moon" '), EXTRA.sun), "Dark mode", '<i class="sd-sw" aria-hidden="true"></i>') +
        item("button", 'type="button" data-act="haptics" role="switch" aria-checked="true"', tile(EXTRA.vibrate), "Vibration", '<i class="sd-sw" aria-hidden="true"></i>') +
        item("button", 'type="button" data-act="sound" role="switch" aria-checked="false"', tile(EXTRA.speaker), "Sound effects", '<i class="sd-sw" aria-hidden="true"></i>') +
        (inApp ? "" : item("a", 'href="descargar.html"', tile(ICON.download), "Android app")) +
      "</nav>" +
      '<div class="sd-foot" style="--i:' + n + '"><button type="button" class="sd-logout" data-act="logout">' + ICON.out + "<span>Log out</span></button></div>";

    body.appendChild(backdrop);
    body.appendChild(drawer);

    function $(id) { return document.getElementById(id); }
    function txt(sel) { var e = document.querySelector(sel); return e ? e.textContent.trim() : ""; }
    function num(s) { var v = parseInt(String(s).replace(/[^\d]/g, ""), 10); return isNaN(v) ? 0 : v; }

    function phase(h) { return h >= 5 && h < 8 ? "dawn" : h >= 8 && h < 17 ? "day" : h >= 17 && h < 20 ? "dusk" : "night"; }
    function greeting(h) { return h < 5 ? "Late flight" : h < 12 ? "Good morning" : h < 19 ? "Good afternoon" : "Good evening"; }

    function fill() {
      var h = new Date().getHours();
      drawer.setAttribute("data-sky", phase(h));
      var av = $("profile-chip-avatar");
      $("sd-avatar").innerHTML = av ? av.innerHTML : ICON.user;
      var full = txt("#nav-student-name") || "Student";
      $("sd-greet").textContent = greeting(h) + ", " + (full.split(/\s+/)[0] || "traveler");
      $("sd-name").textContent = full;
      var rank = txt("#xp-strip .rk-name"), lv = txt("#xp-strip .rk-lv");
      $("sd-meta").textContent = (rank + (rank && lv ? " · " : "") + lv) || "";
      $("sd-rank-name").textContent = rank || "Passenger";
      $("sd-rank-hint").textContent = txt("#hd-rank .rk-hint");
      var f = document.querySelector("#xp-strip .rk-fill"), pct = 0;
      if (f) {
        pct = parseFloat(f.style.width);
        if (isNaN(pct)) pct = f.parentElement && f.parentElement.offsetWidth ? (f.offsetWidth / f.parentElement.offsetWidth) * 100 : 0;
      }
      $("sd-rank").style.setProperty("--w", Math.max(0, Math.min(100, pct)).toFixed(1) + "%");
      $("sd-streak").setAttribute("data-to", String(num(txt("#xps-streak"))));
      $("sd-xp").setAttribute("data-to", String(num(txt("#xp-strip .rk-xp"))));
      syncTheme(); syncFx();
    }
    function syncFx() {
      var fx = window.UTNFx;
      [["haptics", fx ? fx.haptics() : true], ["sound", fx ? fx.sound() : false]].forEach(function (p) {
        var b = drawer.querySelector('[data-act="' + p[0] + '"]');
        if (b) b.setAttribute("aria-checked", p[1] ? "true" : "false");
      });
    }
    function syncTheme() {
      var sw = drawer.querySelector('[data-act="theme"]');
      if (sw) sw.setAttribute("aria-checked", document.documentElement.getAttribute("data-theme") === "dark" ? "true" : "false");
    }

    /* Contadores: de 0 al valor, con desaceleracion */
    function countUp() {
      if (countRaf) cancelAnimationFrame(countRaf);
      var els = [$("sd-streak"), $("sd-xp")], t0 = null, ms = 900;
      var to = els.map(function (e) { return num(e.getAttribute("data-to")); });
      if (reduced.matches) { els.forEach(function (e, i) { e.textContent = String(to[i]); }); return; }
      els.forEach(function (e) { e.textContent = "0"; });
      function step(ts) {
        if (t0 === null) t0 = ts;
        var k = Math.min(1, (ts - t0) / ms), e = 1 - Math.pow(1 - k, 3);
        els.forEach(function (el, i) { el.textContent = String(Math.round(to[i] * e)); });
        if (k < 1) countRaf = requestAnimationFrame(step); else countRaf = 0;
      }
      countRaf = requestAnimationFrame(step);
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
      hap("tap");
      setTimeout(countUp, 380);
      setTimeout(function () { try { $("sd-close").focus({ preventScroll: true }); } catch (e) {} }, 60);
    }
    function closeDrawer(fromPop) {
      if (!isOpen) return;
      isOpen = false;
      body.classList.remove("sd-open");
      drawer.setAttribute("aria-hidden", "true");
      if (countRaf) { cancelAnimationFrame(countRaf); countRaf = 0; }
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

    /* ---- cambio de tema con revelado circular (View Transitions); sin soporte, cambia directo ---- */
    function toggleTheme(origin) {
      if (!themeBtn) return;
      var doc = document, root = doc.documentElement;
      if (typeof doc.startViewTransition !== "function" || reduced.matches) { themeBtn.click(); return; }
      try {
        var r = origin.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2;
        var rad = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
        root.classList.add("theme-vt");
        var vt = doc.startViewTransition(function () { themeBtn.click(); });
        vt.ready.then(function () {
          root.animate(
            { clipPath: ["circle(0px at " + x + "px " + y + "px)", "circle(" + rad + "px at " + x + "px " + y + "px)"] },
            { duration: 620, easing: "cubic-bezier(.4, 0, .2, 1)", pseudoElement: "::view-transition-new(root)" }
          );
        }).catch(function () {});
        var done = function () { root.classList.remove("theme-vt"); syncTheme(); };
        vt.finished.then(done, done);
      } catch (err) { root.classList.remove("theme-vt"); themeBtn.click(); }
    }

    /* ---- acciones ---- */
    function later(fn) { setTimeout(fn, 300); }
    drawer.addEventListener("click", function (e) {
      var b = e.target.closest("[data-act]");
      if (!b) { if (e.target.closest("a.sd-item")) { hap("select"); closeDrawer(); } return; }
      var act = b.getAttribute("data-act");
      if (act === "haptics" || act === "sound") {
        var fx = window.UTNFx;
        if (fx) {
          if (act === "haptics") { fx.setHaptics(!fx.haptics()); syncFx(); if (fx.haptics()) hap("tap"); }
          else { fx.setSound(!fx.sound()); syncFx(); if (fx.sound() && window.UTNSound) window.UTNSound.play("good"); }
        }
        return;
      }
      hap("select");
      if (act === "theme") {
        toggleTheme(b.querySelector(".sd-sw") || b);
        setTimeout(syncTheme, 60);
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

    /* ---- arrastrar el cajon hacia la derecha para cerrarlo (el cielo hace paralaje y el fondo se aclara) ---- */
    var dr = null;
    function setDrag(dx) {
      var w = drawer.offsetWidth || 300, p = Math.max(0, Math.min(1, dx / w));
      drawer.style.transform = "translateX(" + dx + "px)";
      drawer.style.setProperty("--sd-p", p.toFixed(3));
      backdrop.style.opacity = String(1 - p);
      backdrop.style.setProperty("--bo", (1 - p).toFixed(3));
    }
    function clearDrag() {
      drawer.style.transform = ""; drawer.style.removeProperty("--sd-p");
      backdrop.style.opacity = ""; backdrop.style.removeProperty("--bo");
    }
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
      setDrag(dr.dx);
      if (e.cancelable) e.preventDefault();
    }, { passive: false });
    function endDrag(cancel) {
      if (!dr) return;
      var d = dr; dr = null;
      if (!d.lock) return;
      var fast = d.dx > 30 && d.dx / Math.max(1, Date.now() - d.t0) > 0.5;
      var close = !cancel && (d.dx > 80 || fast);
      drawer.classList.remove("sd-dragging"); backdrop.classList.remove("sd-dragging");
      if (close) closeDrawer(); else hap("select");
      clearDrag();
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
