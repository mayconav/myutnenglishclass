"use strict";
/* Ruta de aprendizaje (estilo Duolingo): cada nivel es una unidad con nodos en zigzag.
   Todo ocurre dentro de Levels: lecciones -> sello. Solo A1 esta abierto y cada nivel se desbloquea al
   completar TODAS las lecciones del anterior. Skill Tests (solo practica) no interviene. */
  var pendingUnlock = null;      // codigo del nivel recien desbloqueado (solo en memoria)

  function levelRequirementsMet(code) {
    return LESSONS[code].every(function (_, i) { return state.completedLessons.indexOf(lessonId(code, i)) !== -1; });
  }

  /* Da el sello del nivel y abre el siguiente cuando ya se cumple todo. true = se acaba de completar. */
  function completeLevelIfReady(code) {
    if (state.stamps.indexOf(code) !== -1 || !levelRequirementsMet(code)) return false;
    var idx = LEVELS.findIndex(function (l) { return l.code === code; });
    state.stamps.push(code);
    if (idx === state.currentLevelIndex && idx < LEVELS.length - 1) {
      state.currentLevelIndex += 1;
      pendingUnlock = LEVELS[idx + 1].code;
    }
    saveProgress(state);
    if (typeof updateBoardingPass === "function") updateBoardingPass();
    return true;
  }

  var KIND_ICON = { reading: "book-open", writing: "pencil", speaking: "mic", letter: "mail" };
  /* Tu avatar de perfil acompana el siguiente paso, como el buho de Duolingo */
  function mascotSvg() {
    try { return UTNIcons.svg(typeof normAvatar === "function" ? normAvatar(state.profile.avatar) : "owl"); } catch (e) { return ""; }
  }

  function pathNodes(code) {
    var nodes = LESSONS[code].map(function (les, i) {
      return { kind: "lesson", i: i, label: "Lesson " + (i + 1), sub: les.title, icon: KIND_ICON[les.kind] || "headphones",
        done: state.completedLessons.indexOf(lessonId(code, i)) !== -1 };
    });
    nodes.push({ kind: "stamp", label: "Level stamp", sub: "Unlocks the next level", icon: null,
      done: state.stamps.indexOf(code) !== -1 });
    return nodes;
  }

  /* ---- Ruta de vuelo: una curva continua por los nodos y un avion que navega nivel por nivel ----
     El avion queda un poco antes del nodo actual (o al final si el nivel ya tiene sello). Al subir de
     paso, vuela desde donde estaba; la primera vez despega desde el inicio de la unidad. */
  var flightMemory = {};          // codigo de nivel -> ultimo nodo donde se quedo el avion (solo en memoria)
  var FLIGHT_GAP = 46;            // px antes del centro del nodo donde se detiene el avion
  var SVGNS = "http://www.w3.org/2000/svg";
  function svgEl(tag, attrs) {
    var el = document.createElementNS(SVGNS, tag);
    for (var k in attrs) el.setAttribute(k, attrs[k]);
    return el;
  }
  function flightD(pts) {
    var d = "M" + pts[0].x + " " + pts[0].y;
    for (var i = 1; i < pts.length; i++) {
      var a = pts[i - 1], b = pts[i], my = (a.y + b.y) / 2;
      d += " C" + a.x + " " + my + " " + b.x + " " + my + " " + b.x + " " + b.y;
    }
    return d;
  }

  function mountFlight(track, code, targetIdx) {
    var nodes = track.querySelectorAll(".path-node");
    if (!nodes.length) return;
    var route = svgEl("svg", { "class": "path-flight", "aria-hidden": "true" });
    var base = svgEl("path", { "class": "path-route" });
    var done = svgEl("path", { "class": "path-route-done" });
    var probe = svgEl("path", { "fill": "none" });                       // mide el largo hasta cada nodo
    route.appendChild(base); route.appendChild(done); route.appendChild(probe);
    track.insertBefore(route, track.firstChild);

    var plane = null;
    if (targetIdx >= 0) {
      plane = svgEl("svg", { "class": "path-plane", "aria-hidden": "true" });
      var g = svgEl("g", {}), bob = svgEl("g", { "class": "path-plane-bob" });
      bob.appendChild(svgEl("path", { "class": "path-plane-body", transform: "scale(1)",
        d: "M22 0C22-2 18-3 14-3L2-3L-6-15L-11-15L-7-3L-15-3L-19-8L-23-8L-20 0L-23 8L-19 8L-15 3L-7 3L-11 15L-6 15L2 3L14 3C18 3 22 2 22 0Z" }));
      g.appendChild(bob); plane.appendChild(g);
      track.appendChild(plane);
      plane._g = g;
    }

    var anim = 0, started = false;
    function draw() {
      var w = track.clientWidth, h = track.clientHeight;
      if (!w || !h) return;                                          // vista oculta: se dibuja al mostrarse
      cancelAnimationFrame(anim);
      var narrow = window.innerWidth <= 420, pts = [];
      nodes.forEach(function (n) {
        var disc = n.querySelector(".path-node-disc");
        var x = parseFloat(n.style.getPropertyValue("--x")) || 0;
        pts.push({ x: Math.round(n.offsetLeft + disc.offsetLeft + disc.offsetWidth / 2 + x * (narrow ? .55 : 1)),
                   y: Math.round(n.offsetTop + disc.offsetTop + disc.offsetHeight / 2) });
      });
      pts.unshift({ x: pts[0].x, y: 0 });                            // la ruta arranca en el borde superior
      [route, plane].forEach(function (s) {
        if (s) { s.setAttribute("viewBox", "0 0 " + w + " " + h); s.setAttribute("width", w); s.setAttribute("height", h); }
      });
      var dAll = flightD(pts), lens = [0];
      base.setAttribute("d", dAll);
      done.setAttribute("d", dAll);
      for (var i = 1; i < pts.length; i++) { probe.setAttribute("d", flightD(pts.slice(0, i + 1))); lens.push(probe.getTotalLength()); }
      var total = lens[lens.length - 1];
      if (!plane) { done.style.display = "none"; return; }

      function restLen(idx) {                                        // lens[idx + 1] = centro del nodo idx
        return Math.max(0, lens[idx + 1] - FLIGHT_GAP);
      }
      function place(len) {
        var p = base.getPointAtLength(len);
        var q = base.getPointAtLength(Math.min(total, len + 2)), r = base.getPointAtLength(Math.max(0, len - 2));
        var ang = Math.atan2(q.y - r.y, q.x - r.x) * 180 / Math.PI;
        plane._g.setAttribute("transform", "translate(" + p.x + " " + p.y + ") rotate(" + ang + ")");
        done.style.display = len < 1 ? "none" : "";
        done.style.strokeDasharray = len + " " + (total + 10);
      }
      var to = restLen(targetIdx);
      var from = (flightMemory[code] === undefined) ? 0 : restLen(flightMemory[code]);
      flightMemory[code] = targetIdx;
      var reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (started || reduce || from === to) { started = true; place(to); return; }
      started = true;
      var dur = Math.min(2600, Math.max(700, Math.abs(to - from) * 2.4)), t0 = null;
      (function step(ts) {
        if (t0 === null) t0 = ts;
        var k = Math.min(1, (ts - t0) / dur), e = 1 - Math.pow(1 - k, 3);
        place(from + (to - from) * e);
        if (k < 1) anim = requestAnimationFrame(step);
      })(performance.now());
    }
    if (window.ResizeObserver) new ResizeObserver(draw).observe(track); else draw();
  }

  var pathHintTimer = null;
  function pathHint(msg) {
    var el = document.getElementById("path-hint");
    if (!el) return;
    el.textContent = msg; el.hidden = false;
    if (pathHintTimer) clearTimeout(pathHintTimer);
    pathHintTimer = setTimeout(function () { el.hidden = true; }, 2600);
  }

  function openPathNode(code, levelIdx, n) {
    if (n.kind === "lesson") {
      activeLevelIndex = levelIdx; activeLessonIndex = n.i; goto("leccion");
    } else {
      pathHint(n.done ? "Level " + code + " stamped. Keep going!" : "Complete every lesson of " + code + " to earn this stamp.");
    }
  }

  function renderGates() {
    var grid = document.getElementById("gates-grid");
    grid.innerHTML = "";
    grid.className = "path";

    var hint = document.createElement("p");
    hint.id = "path-hint"; hint.className = "path-hint"; hint.hidden = true;
    hint.setAttribute("role", "status");
    grid.appendChild(hint);

    if (pendingUnlock) {
      var ban = document.createElement("div");
      ban.className = "path-unlock";
      ban.textContent = "🎉 Level " + pendingUnlock + " unlocked! Your new path is ready.";
      grid.appendChild(ban);
      pendingUnlock = null;
    }

    var gateItems = [];
    LEVELS.forEach(function (lvl, li) {
      var earned = state.stamps.indexOf(lvl.code) !== -1;
      var locked = li > state.currentLevelIndex;
      var nodes = pathNodes(lvl.code);
      var doneCount = nodes.filter(function (n) { return n.done || earned; }).length;
      var currentFound = false;

      var unit = document.createElement("section");
      unit.className = "path-unit" + (locked ? " locked" : "") + (earned ? " earned" : "");
      unit.dataset.level = lvl.code;
      unit.innerHTML =
        '<header class="path-unit-head">' +
          '<span class="path-unit-code">' + lvl.code + '</span>' +
          '<div class="path-unit-info"><p class="path-unit-kicker">Unit ' + (li + 1) + ' · ' + lvl.name + '</p>' +
          '<p class="path-unit-desc">' + lvl.desc + '</p></div>' +
          '<span class="path-unit-badge">' + (locked ? "🔒 Locked" : (earned ? "✓ Completed" : doneCount + "/" + nodes.length)) + '</span>' +
        '</header>';

      var track = document.createElement("div");
      track.className = "path-track";
      nodes.forEach(function (n, ni) {
        var state_ = "locked";
        if (!locked) {
          if (n.done || earned) state_ = "done";
          else if (!currentFound) { state_ = "current"; currentFound = true; }
        }
        var x = Math.round(Math.sin(ni * 1.15) * 58);
        var btn = document.createElement("button");
        btn.type = "button";
        btn.className = "path-node " + state_ + (n.kind === "stamp" ? " stamp" : "");
        btn.style.setProperty("--x", x + "px");
        btn.style.setProperty("--d", (ni * 70) + "ms");
        btn.setAttribute("aria-label", n.label + " — " + (state_ === "done" ? "completed" : state_ === "current" ? "start here" : "locked"));
        var glyph = state_ === "locked" ? UTNIcons.svg("lock") : (state_ === "done" ? "✓" : (n.icon ? UTNIcons.svg(n.icon) : "★"));
        if (n.kind === "stamp" && state_ !== "locked") glyph = "★";
        btn.innerHTML =
          '<span class="path-node-disc">' + glyph + '</span>' +
          '<span class="path-node-text"><b>' + n.label + '</b><small>' + n.sub + '</small></span>' +
          (state_ === "current" ? '<span class="path-node-start">START</span><span class="path-mascot" aria-hidden="true">' + mascotSvg() + '</span>' : "");
        btn.addEventListener("click", function () {
          if (state_ === "locked") {
            pathHint(locked ? "Finish level " + LEVELS[li - 1].code + " to unlock " + lvl.code + "."
                            : "Complete the previous step first.");
            btn.classList.add("shake"); setTimeout(function () { btn.classList.remove("shake"); }, 420);
            return;
          }
          openPathNode(lvl.code, li, n);
        });
        track.appendChild(btn);
      });
      unit.appendChild(track);
      if (earned) {
        var best = state.quizBest && state.quizBest["review-" + lvl.code];
        var rev = document.createElement("button");
        rev.type = "button";
        rev.className = "btn btn-primary path-review";
        rev.textContent = "Take the " + lvl.code + " review exam" + (typeof best === "number" ? " (best " + best + "%)" : "");
        rev.addEventListener("click", function () { openLevelReview(lvl.code); });
        unit.appendChild(rev);
      }
      grid.appendChild(unit);
      gateItems.push({ el: unit, code: lvl.code, status: locked ? "closed" : earned ? "landed" : "boarding" });
      /* avion: en el nodo actual (o el ultimo si todo esta hecho); sin avion en niveles bloqueados */
      var planeIdx = locked ? -1 : nodes.findIndex(function (n) { return !(n.done || earned); });
      if (!locked && planeIdx === -1) planeIdx = nodes.length - 1;
      mountFlight(track, lvl.code, planeIdx);
    });
    if (typeof boardingGates === "function") boardingGates("learn", gateItems);
  }
