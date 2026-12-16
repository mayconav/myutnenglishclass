/* Learning path de la portada ("Six levels, one clear route"): cada nivel muestra su sello (dorado si ya lo tienes,
   azul si es el actual, con candado si aun no abre), su avance y el texto del siguiente paso. Las tres tarjetas
   cambian de estado (Completed / You are here / Locked) y los enlaces entre ellas se encienden al abrir cada puerta.
   Sin sesion de alumno se ve la ruta completa como invitacion. Se repinta desde updateBoardingPass(). */

  var lpInited = false, lpObs = null;
  function lpReduced() { return !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches); }

  function renderLearningPath() {
    var root = document.getElementById("cefr");
    if (!root || typeof LEVELS === "undefined" || typeof LESSONS === "undefined" || typeof state === "undefined") return;
    var student = document.body.classList.contains("is-student");
    var stamps = state.stamps || [], cur = state.currentLevelIndex || 0;
    var has = function (code) { return stamps.indexOf(code) !== -1; };
    var allDone = LEVELS.every(function (l) { return has(l.code); });
    var curBand = allDone ? 3 : Math.floor(cur / 2);
    var lessonsDone = function (code) {
      return (LESSONS[code] || []).filter(function (_, i) { return state.completedLessons.indexOf(lessonId(code, i)) !== -1; }).length;
    };

    root.setAttribute("data-mode", student ? "student" : "guest");

    /* Filas de nivel */
    var rows = root.querySelectorAll(".pl");
    for (var r = 0; r < rows.length; r++) {
      var row = rows[r], code = row.getAttribute("data-lvl"), idx = -1, k;
      for (k = 0; k < LEVELS.length; k++) if (LEVELS[k].code === code) idx = k;
      if (idx < 0) continue;
      var lvl = LEVELS[idx], total = (LESSONS[code] || []).length, done = lessonsDone(code), stamped = has(code);
      var st = !student ? "guest" : stamped ? "done" : idx === cur ? "current" : idx > cur ? "locked" : "open";
      row.className = "pl is-" + st;
      var meta = row.querySelector(".pl-meta"), bar = row.querySelector(".pl-meter i");
      var pct = st === "done" ? 100 : (st === "current" || st === "open") && total ? Math.round(done / total * 100) : 0;
      if (bar) bar.style.width = pct + "%";
      if (meta) {
        meta.textContent = st === "guest" ? "Earn the “" + lvl.stamp + "” stamp"
          : st === "done" ? "Stamped · " + lvl.stamp
          : st === "locked" ? "Opens after the " + LEVELS[idx - 1].code + " stamp"
          : done + " of " + total + " lessons";
      }
    }

    /* Tarjetas A / B / C */
    var bands = root.querySelectorAll(".path-band");
    for (var b = 0; b < bands.length; b++) {
      var band = bands[b], bi = +band.getAttribute("data-band");
      var a = LEVELS[bi * 2], c = LEVELS[bi * 2 + 1];
      var n = (has(a.code) ? 1 : 0) + (has(c.code) ? 1 : 0);
      var kind = !student ? (bi === 0 ? "start" : "ahead") : n === 2 ? "done" : bi === curBand ? "now" : bi > curBand ? "lock" : "open";
      band.classList.remove("is-start", "is-ahead", "is-done", "is-now", "is-lock", "is-open");
      band.classList.add("is-" + kind);
      var chip = band.querySelector(".pb-chip");
      if (chip) chip.textContent = { start: "Start here", ahead: "Ahead", done: "Completed", now: "You are here", lock: "Locked", open: "Open" }[kind];
      var pips = band.querySelectorAll(".pb-pips i");
      for (var q = 0; q < pips.length; q++) pips[q].className = has(LEVELS[bi * 2 + q].code) ? "on" : "";
      var cnt = band.querySelector(".pb-count");
      if (cnt) cnt.textContent = student ? n + " of 2 stamps" : "2 stamps to collect";
    }

    /* Enlaces entre tarjetas: dorado si la anterior esta completa, pulsando si es la puerta que viene */
    var links = root.querySelectorAll(".path-link");
    for (var l = 0; l < links.length; l++) {
      var bandDone = student && has(LEVELS[l * 2].code) && has(LEVELS[l * 2 + 1].code);
      links[l].classList.toggle("on", bandDone);
      links[l].classList.toggle("next", student && !bandDone && curBand === l);
    }

    /* Resumen */
    var sum = document.querySelector("#pl-sum span");
    if (sum) {
      sum.textContent = !student ? LEVELS.length + " levels · " + LEVELS.length + " stamps to collect"
        : allDone ? "Landed · " + LEVELS.length + " of " + LEVELS.length + " stamps"
        : "Flying " + LEVELS[cur].code + " · " + stamps.length + " of " + LEVELS.length + " stamps";
    }
    lpInit(root);
  }

  /* Entrada al llegar a la seccion y luz que sigue al cursor en cada tarjeta */
  function lpInit(root) {
    if (lpInited) return;
    lpInited = true;
    if (typeof IntersectionObserver === "function" && !lpReduced()) {
      lpObs = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (!en.isIntersecting) { en.target.removeAttribute("data-flown"); return; }
          if (en.target.getAttribute("data-flown") === "1") return;
          en.target.setAttribute("data-flown", "1");
          en.target.classList.remove("lp-fly"); void en.target.offsetWidth; en.target.classList.add("lp-fly");
        });
      }, { threshold: 0.2 });
      lpObs.observe(root);
    }
    var mm = window.matchMedia;
    if (!mm || !mm("(hover: hover) and (pointer: fine)").matches || lpReduced()) return;
    var bands = root.querySelectorAll(".path-band");
    Array.prototype.forEach.call(bands, function (band) {
      band.addEventListener("pointermove", function (e) {
        var rc = band.getBoundingClientRect();
        if (!rc.width || !rc.height) return;
        var x = (e.clientX - rc.left) / rc.width, y = (e.clientY - rc.top) / rc.height;
        band.style.setProperty("--mx", (x * 100).toFixed(1) + "%");
        band.style.setProperty("--my", (y * 100).toFixed(1) + "%");
        band.style.setProperty("--ry", ((x - 0.5) * 5).toFixed(2) + "deg");
        band.style.setProperty("--rx", ((0.5 - y) * 4).toFixed(2) + "deg");
        band.style.setProperty("--fx", (x - 0.5).toFixed(3));
      });
      band.addEventListener("pointerleave", function () {
        ["--mx", "--my", "--rx", "--ry", "--fx"].forEach(function (p) { band.style.removeProperty(p); });
      });
    });
  }
