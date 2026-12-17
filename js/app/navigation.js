"use strict";
/* Navegacion entre vistas y secciones (app.js original: L295-L387) */
  /* ============ NAVIGATION ============ */
  var views = document.querySelectorAll(".view");
  var navLinks = document.querySelectorAll(".main-nav a");
  var groupTabbars = document.querySelectorAll(".group-tabbar[data-group]"); // excluye #admin-tabbar (panel del profesor)
  var bottomLinks = document.querySelectorAll(".bottom-nav a");

  /* Navigation groups: the main navbar only shows Home, Learn,
     Progress, and Grammar; each group reveals its real views as internal
     tabs so no existing section is lost. */
  var GROUPS = {
    aprender: ["niveles", "leccion", "examen", "habilidades"],
    recursos: ["gramatica", "material"],
    juegos: ["bingo", "crucigrama", "sopa", "memorama", "repaso"]
  };
  var lastGroupView = { aprender: "niveles", recursos: "gramatica", juegos: "bingo" };

  /* Orden de las pantallas (igual que la barra inferior): decide hacia donde se desliza la nueva */
  var VIEW_ORDER = ["inicio", "niveles", "leccion", "examen", "habilidades", "bingo", "crucigrama", "sopa", "memorama", "repaso", "progreso", "gramatica", "material", "testingti"];

  function groupOf(view) {
    for (var g in GROUPS) {
      if (GROUPS[g].indexOf(view) !== -1) return g;
    }
    return null;
  }

  /* Recorrido: linea dorada con avioncito que cruza la parte alta al cambiar de SECCION
     (no al cambiar de pestana dentro de Learn o Grammar). El CSS la apaga con movimiento reducido. */
  function routeTrail(dir) {
    var el = document.getElementById("route-trail");
    if (!el) {
      el = document.createElement("div");
      el.id = "route-trail"; el.className = "route-trail"; el.setAttribute("aria-hidden", "true");
      el.innerHTML = '<span class="rt-plane">' + (window.UTNIcons ? UTNIcons.svg("plane") : "") + "</span>";
      el.addEventListener("animationend", function (e) {
        if (e.target === el) el.classList.remove("go-fwd", "go-back");
      });
      document.body.appendChild(el);
    }
    el.classList.remove("go-fwd", "go-back");
    void el.offsetWidth; // reinicia la animacion si se navega rapido
    el.classList.add(dir === "back" ? "go-back" : "go-fwd");
  }

  function goto(name, opts) {
    opts = opts || {};
    /* English for IT se abre solo con el nivel A1 completado */
    if (name === "testingti" && typeof tiUnlocked === "function" && !tiUnlocked()) { tiLockedHint(); return; }
    /* If navigating to a group (click on "Learn"/"Grammar" in the navbar),
       resolve to the last visited tab within that group. */
    /* "Grammar" (grupo recursos) SIEMPRE abre en Grammar; Support Material se elige con su pestana. */
    var target = name === "recursos" ? "gramatica" : (GROUPS[name] ? (lastGroupView[name] || GROUPS[name][0]) : name);
    var activeGroup = groupOf(target);
    /* El examen no se recuerda: al volver a "Learn" se entra a la ruta, no a un examen nuevo */
    if (activeGroup && target !== "examen") lastGroupView[activeGroup] = target;

    /* Historial: cada seccion queda en el historial para que el boton "atras" del celular
       (y el gesto de volver) regrese a la seccion anterior en vez de salir de la app. */
    try {
      var prev = history.state && history.state.v;
      if (opts.replace || prev == null) {
        history.replaceState({ v: target }, "", "#" + target);
      } else if (!opts.fromHistory) {
        if (prev === target) {
          history.replaceState({ v: target }, "", "#" + target);
        } else {
          history.replaceState({ v: prev, y: window.scrollY }, "", "#" + prev); // recuerda el scroll de la pantalla que se deja
          history.pushState({ v: target }, "", "#" + target);
        }
      }
    } catch (e) {}

    var curEl = document.querySelector(".view:not([hidden])");
    var prevView = curEl && curEl.dataset.view;
    var dir = null;
    if (prevView && prevView !== target) {
      var ia = VIEW_ORDER.indexOf(prevView), ib = VIEW_ORDER.indexOf(target);
      if (ia !== -1 && ib !== -1) dir = ib > ia ? "fwd" : "back";
    }
    views.forEach(function (v) {
      v.hidden = v.dataset.view !== target;
      /* data-dir dispara la animacion de entrada (CSS): desde la derecha al avanzar, desde la izquierda al volver */
      if (!v.hidden && dir) v.setAttribute("data-dir", dir); else v.removeAttribute("data-dir");
    });

    navLinks.forEach(function (a) {
      a.classList.toggle("active", a.dataset.nav === (activeGroup || target));
    });

    /* Seccion activa: el CSS usa body[data-section] para el color de acento y la barra inferior */
    var section = activeGroup || (target === "inicio" || target === "juegos" || target === "progreso" || target === "testingti" ? target : "inicio");
    var prevSection = document.body.getAttribute("data-section");
    document.body.setAttribute("data-section", section);
    if (dir && prevSection && prevSection !== section) routeTrail(dir);
    bottomLinks.forEach(function (a) {
      var on = a.dataset.nav === section;
      a.classList.toggle("active", on);
      if (on) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current");
    });

    groupTabbars.forEach(function (tb) {
      var isActiveGroup = tb.dataset.group === activeGroup;
      tb.hidden = !isActiveGroup;
      if (isActiveGroup) {
        tb.querySelectorAll(".group-tab").forEach(function (btn) {
          btn.classList.toggle("active", btn.dataset.nav === target);
        });
      }
    });

    if (target === "inicio" && typeof renderHomeDash === "function") renderHomeDash();
    if (target === "leccion") renderLesson(activeLevelIndex, activeLessonIndex);
    if (target === "niveles") renderGates();
    if (target === "examen") renderLevelReview();
    if (target === "progreso") renderProgress();
    if (target === "testingti") renderTestingTI();
    if (target === "habilidades") openSkillsHub();
    if (target === "bingo") initBingoView();
    if (target === "crucigrama") utnNeed("games", function () { if (typeof initCrosswordView === "function") initCrosswordView(); });
    if (target === "sopa") utnNeed("games", function () { if (typeof initWordSearchView === "function") initWordSearchView(); });
    if (target === "memorama") utnNeed("games", function () { if (typeof initMemoryView === "function") initMemoryView(); });
    if (target === "repaso" && typeof initVerbReviewView === "function") initVerbReviewView();
    if (target === "gramatica") utnNeed("grammar", function () { closeGrammarPanel(); });
    if (opts.fromHistory) {
      var y = opts.y || 0;
      requestAnimationFrame(function () { window.scrollTo({ top: y, behavior: "auto" }); });
    } else {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
    /* La pestana activa del grupo se centra en la tira desplazable (celular) */
    var activeTab = document.querySelector(".group-tabbar[data-group]:not([hidden]) .group-tab.active");
    if (activeTab && activeTab.scrollIntoView) {
      try { activeTab.scrollIntoView({ block: "nearest", inline: "center", behavior: opts.fromHistory ? "auto" : "smooth" }); } catch (e) {}
    }
    document.body.classList.remove("hdr-hidden");
    var nav = document.getElementById("main-nav");
    nav.classList.remove("open");
    document.getElementById("nav-toggle").setAttribute("aria-expanded", "false");
  }

  document.querySelectorAll("[data-goto]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      if (btn.dataset.goto === "leccion") {
        activeLevelIndex = state.currentLevelIndex;
        activeLessonIndex = 0;
      }
      goto(btn.dataset.goto);
    });
  });
  navLinks.forEach(function (a) {
    a.addEventListener("click", function (e) {
      e.preventDefault();
      goto(a.dataset.nav);
    });
  });
  bottomLinks.forEach(function (a) {
    a.addEventListener("click", function (e) {
      e.preventDefault();
      goto(a.dataset.nav);
    });
  });
  document.querySelectorAll(".logo[data-nav]").forEach(function (a) {
    a.addEventListener("click", function (e) {
      e.preventDefault();
      goto(a.dataset.nav);
    });
  });
  document.querySelectorAll(".group-tab[data-nav]").forEach(function (btn) { // las pestañas del admin no tienen data-nav
    btn.addEventListener("click", function () {
      if (btn.dataset.nav === "leccion") {
        activeLevelIndex = state.currentLevelIndex;
        activeLessonIndex = 0;
      }
      goto(btn.dataset.nav);
    });
  });

  var navToggle = document.getElementById("nav-toggle");
  navToggle.addEventListener("click", function () {
    var nav = document.getElementById("main-nav");
    var open = nav.classList.toggle("open");
    navToggle.setAttribute("aria-expanded", open ? "true" : "false");
  });



  /* Boton "atras" del celular / gesto de volver: regresa a la seccion anterior */
  window.addEventListener("popstate", function (e) {
    var v = (e.state && e.state.v) || (location.hash || "").replace("#", "");
    var ok = v && (document.querySelector('.view[data-view="' + v + '"]') || GROUPS[v]);
    if (!ok) return;
    goto(v, { fromHistory: true, y: e.state && e.state.y });
  });

  /* Cabecera inteligente (celular): se esconde al bajar y reaparece al subir.
     Tambien publica su altura (--hdr-h) para que las pestanas se queden pegadas debajo. */
  (function smartHeader() {
    var hdr = document.getElementById("app-header");
    if (!hdr) return;
    function setH() { document.documentElement.style.setProperty("--hdr-h", hdr.offsetHeight + "px"); }
    setH();
    if (window.ResizeObserver) new ResizeObserver(setH).observe(hdr); else window.addEventListener("resize", setH);
    var mq = window.matchMedia("(max-width: 620px)");
    var lastY = window.scrollY, ticking = false;
    window.addEventListener("scroll", function () {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(function () {
        var y = window.scrollY, dy = y - lastY;
        if (!mq.matches || y < 140 || hdr.contains(document.activeElement)) {
          document.body.classList.remove("hdr-hidden");
        } else if (dy > 8) {
          document.body.classList.add("hdr-hidden");
        } else if (dy < -8) {
          document.body.classList.remove("hdr-hidden");
        }
        lastY = y; ticking = false;
      });
    }, { passive: true });
  })();
