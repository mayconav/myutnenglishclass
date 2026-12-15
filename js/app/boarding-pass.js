"use strict";
/* Pase de abordar (credencial) en la vista de inicio (app.js original: L436-L451) */
  /* ============ BOARDING PASS ============ */
  function updateBoardingPass() {
    var lvl = LEVELS[state.currentLevelIndex];
    var totalLessons = LESSONS[lvl.code].length;
    var doneInLevel = LESSONS[lvl.code].filter(function (_, i) {
      return state.completedLessons.indexOf(lessonId(lvl.code, i)) !== -1;
    }).length;
    document.getElementById("bp-level").textContent = lvl.code + " · " + lvl.name;
    document.getElementById("bp-skill").textContent = lvl.skill;
    var stop = document.getElementById("bp-stop");
    if (stop) stop.textContent = lvl.stamp || lvl.skill;
    document.getElementById("bp-gate").textContent = "Lesson " + Math.min(doneInLevel + 1, totalLessons) + " of " + totalLessons;
    document.getElementById("bp-code").textContent = "UTN-" + lvl.code + "-0" + (doneInLevel + 1);
    updateBoardingFlight(lvl, doneInLevel, totalLessons);
    updateProfileUI();
    if (typeof renderHomeDash === "function") renderHomeDash();
  }

  /* ---- Detalles del pase: estado del vuelo, fecha, ruta A1 -> C2 con el avion, insignia y codigo de barras propio ---- */
  var bpPrevPos = 0;
  function bpEl(id) { return document.getElementById(id); }

  /* Barras deterministas a partir de un texto: cada pasajero y cada puerta tienen su propio codigo */
  function bpBarcodeSvg(text) {
    var h = 2166136261, i;
    for (i = 0; i < text.length; i++) { h ^= text.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; }
    var x = 0, bars = "", n = 0;
    while (x < 78) {
      h = (Math.imul(h, 1103515245) + 12345) >>> 0;
      var w = 1 + (h >>> 8) % 3, gap = 1 + (h >>> 14) % 2;
      if (x + w > 78) break;
      bars += '<rect x="' + x + '" y="0" width="' + w + '" height="30"' + (n % 7 === 3 ? ' class="b"' : "") + "/>";
      x += w + gap; n++;
    }
    return '<svg viewBox="0 0 78 30" preserveAspectRatio="none" focusable="false">' + bars + "</svg>";
  }

  function updateBoardingFlight(lvl, doneInLevel, totalLessons) {
    var stamped = function (code) { return state.stamps.indexOf(code) !== -1; };
    var allDone = LEVELS.every(function (l) { return stamped(l.code); });
    var idx = state.currentLevelIndex, last = LEVELS.length - 1;

    /* Estado del vuelo (siempre en positivo) */
    var st = allDone ? ["landed", "Landed"] : doneInLevel === 0 ? ["boarding", "Now boarding"]
      : doneInLevel >= totalLessons ? ["approach", "Final approach"] : ["flight", "In flight"];
    var chip = bpEl("bp-status");
    if (chip) chip.className = "bp-status is-" + st[0];
    if (bpEl("bp-status-text")) bpEl("bp-status-text").textContent = st[1];

    var d = new Date();
    if (bpEl("bp-date")) bpEl("bp-date").textContent = d.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" }).toUpperCase();
    if (bpEl("bp-rank")) bpEl("bp-rank").textContent = lvl.code;

    /* Ruta: una parada por nivel; las selladas se llenan de dorado */
    var route = bpEl("bp-route");
    if (route) {
      var sig = LEVELS.map(function (l, i) { return l.code + (stamped(l.code) ? "1" : "0") + (i === idx && !allDone ? "c" : ""); }).join();
      if (route.getAttribute("data-sig") !== sig) {
        route.setAttribute("data-sig", sig);
        route.innerHTML = LEVELS.map(function (l, i) {
          var cls = stamped(l.code) ? "done" : (i === idx ? "current" : "");
          var tip = l.code + " · " + (l.stamp || l.skill) + (stamped(l.code) ? " (stamped)" : "");
          return '<li class="' + cls + '" title="' + tip + '"><span class="dot"></span><span class="code">' + l.code + "</span></li>";
        }).join("");
      }
    }

    /* El avion queda sobre la parada actual y avanza con cada leccion (sin llegar a la siguiente hasta tener el sello) */
    var frac = allDone ? 0 : Math.min(doneInLevel / totalLessons, 0.9);
    var pos = allDone ? 1 : Math.min(1, (idx + frac) / last);
    var fill = bpEl("bp-progress-fill"), plane = bpEl("bp-plane");
    var apply = function () {
      if (fill) fill.style.width = (pos * 100).toFixed(1) + "%";
      if (plane) plane.style.left = (pos * 100).toFixed(1) + "%";
    };
    if (bpPrevPos === 0 && pos > 0 && typeof requestAnimationFrame === "function") {
      /* Primera carga: despega desde el inicio de la ruta */
      if (fill) fill.style.width = "0%"; if (plane) plane.style.left = "0%";
      requestAnimationFrame(function () { requestAnimationFrame(apply); });
    } else apply();
    bpPrevPos = pos;

    /* Codigo de barras propio */
    var bc = bpEl("bp-barcode"), code = bpEl("bp-code");
    if (bc && code) {
      var key = code.textContent + "|" + (state.profile && state.profile.name || "");
      if (bc.getAttribute("data-sig") !== key) { bc.setAttribute("data-sig", key); bc.innerHTML = bpBarcodeSvg(key); }
    }

    var pass = bpEl("boarding-pass");
    if (pass && !pass.classList.contains("bp-in")) {
      pass.classList.add("bp-in");
      initBoardingTilt(pass);
    }
  }

  /* Inclinacion suave con brillo que sigue al cursor (solo con mouse y sin "reducir movimiento") */
  function initBoardingTilt(pass) {
    var mm = window.matchMedia;
    if (!mm || !mm("(hover: hover) and (pointer: fine)").matches || mm("(prefers-reduced-motion: reduce)").matches) return;
    pass.setAttribute("data-tilt", "on");
    var raf = 0, ev = null;
    pass.addEventListener("pointermove", function (e) {
      ev = e;
      if (raf) return;
      raf = requestAnimationFrame(function () {
        raf = 0;
        var r = pass.getBoundingClientRect();
        if (!r.width || !r.height) return;
        var x = (ev.clientX - r.left) / r.width, y = (ev.clientY - r.top) / r.height;
        pass.style.setProperty("--ry", ((x - 0.5) * 7).toFixed(2) + "deg");
        pass.style.setProperty("--rx", ((0.5 - y) * 5).toFixed(2) + "deg");
        pass.style.setProperty("--gx", (x * 100).toFixed(1) + "%");
        pass.style.setProperty("--gy", (y * 100).toFixed(1) + "%");
      });
    });
    pass.addEventListener("pointerleave", function () {
      ["--rx", "--ry"].forEach(function (k) { pass.style.removeProperty(k); });
      pass.style.removeProperty("--gx"); pass.style.removeProperty("--gy");
    });
  }
