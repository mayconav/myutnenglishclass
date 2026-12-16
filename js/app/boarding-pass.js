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
    if (typeof renderLearningPath === "function") renderLearningPath();
  }

  /* ---- Detalles del pase: cielo segun la hora, estado del vuelo, ruta curva A1 -> C2 con sellos de pasaporte,
         avion que sigue el arco, bitacora, asiento y codigo de barras propio ---- */
  var bpPos = 0, bpInit = false, bpObs = null;
  function bpEl(id) { return document.getElementById(id); }
  function bpReduced() { return !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches); }

  /* Geometria del arco (mismas cifras que el SVG del pase: viewBox 100 x 72, extremos en y=56, cima en y=24) */
  var BP_B = 56, BP_A = 32, BP_R = 14;
  function bpArcY(p) { return BP_B - 4 * BP_A * p * (1 - p); }
  function bpArcAngle(p, w) { return Math.atan(-4 * BP_A * (1 - 2 * p) / (w || 300)) * 180 / Math.PI; }
  function bpTrackW() { var t = bpEl("bp-track"); return (t && t.clientWidth) || 300; }

  /* Hora del dia: el cielo de la cabecera amanece, brilla, atardece y se llena de estrellas */
  function bpTod(h) { return h >= 5 && h < 8 ? "dawn" : h >= 8 && h < 17 ? "day" : h >= 17 && h < 20 ? "dusk" : "night"; }

  /* Hash determinista: da barras y asiento propios a cada pasajero */
  function bpHash(text) {
    var h = 2166136261, i;
    for (i = 0; i < text.length; i++) { h ^= text.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; }
    return h;
  }
  function bpBarcodeSvg(text) {
    var h = bpHash(text), x = 0, bars = "", n = 0;
    while (x < 78) {
      h = (Math.imul(h, 1103515245) + 12345) >>> 0;
      var w = 1 + (h >>> 8) % 3, gap = 1 + (h >>> 14) % 2;
      if (x + w > 78) break;
      bars += '<rect x="' + x + '" y="0" width="' + w + '" height="30"' + (n % 7 === 3 ? ' class="b"' : "") + "/>";
      x += w + gap; n++;
    }
    return '<svg viewBox="0 0 78 30" preserveAspectRatio="none" focusable="false">' + bars + "</svg>";
  }
  function bpSeat(name) {
    var h = bpHash(name || "UTN Student");
    return (1 + h % 30) + "ABCDEF".charAt((h >>> 8) % 6);
  }

  /* Numero que sube hasta su valor (sin animacion si el sistema pide reducir movimiento) */
  function bpCount(el, to, fmt) {
    if (!el) return;
    var final = fmt(to), from = parseInt(el.getAttribute("data-n") || "0", 10) || 0;
    el.setAttribute("data-n", String(to));
    if (from === to || bpReduced() || typeof requestAnimationFrame !== "function" || !(el.offsetParent !== null)) { el.textContent = final; return; }
    var now = function () { return window.performance && performance.now ? performance.now() : Date.now(); };
    var t0 = now(), dur = 750;
    el.textContent = fmt(from);
    (function step() {
      var k = Math.min(1, (now() - t0) / dur);
      el.textContent = k >= 1 ? final : fmt(Math.round(from + (to - from) * (1 - Math.pow(1 - k, 3))));
      if (k < 1) requestAnimationFrame(step);
    })();
  }

  /* El avion y el relleno ya quedan en su lugar final; esta animacion solo recorre el arco hasta ahi */
  function bpPlacePlane(plane, p) {
    var tr = bpEl("bp-track");
    if (tr) tr.style.setProperty("--tw", bpTrackW() + "px");   /* el relleno dorado usa el ancho completo de la pista */
    plane.style.left = (p * 100).toFixed(1) + "%";
    plane.style.top = bpArcY(p).toFixed(1) + "px";
    var inner = plane.firstElementChild;
    if (inner) inner.style.transform = "rotate(" + (90 + bpArcAngle(p, bpTrackW())).toFixed(1) + "deg)";
  }
  function bpFly(from, to) {
    var plane = bpEl("bp-plane"), fill = bpEl("bp-progress-fill");
    if (!plane || !plane.animate || bpReduced() || from === to) return;
    var N = 30, w = bpTrackW(), pos = [], rot = [], wid = [], i;
    for (i = 0; i <= N; i++) {
      var e = 1 - Math.pow(1 - i / N, 3), p = from + (to - from) * e;
      pos.push({ left: (p * 100).toFixed(2) + "%", top: bpArcY(p).toFixed(1) + "px" });
      rot.push({ transform: "rotate(" + (90 + bpArcAngle(p, w)).toFixed(1) + "deg)" });
      wid.push({ width: (p * 100).toFixed(2) + "%" });
    }
    var opt = { duration: 1500, easing: "linear" };
    plane.animate(pos, opt);
    if (plane.firstElementChild) plane.firstElementChild.animate(rot, opt);
    if (fill) fill.animate(wid, opt);
  }
  /* Despegue: al abrir la portada el avion sale de A1 y los sellos caen uno a uno */
  function bpTakeoff() {
    var pass = bpEl("boarding-pass");
    if (!pass || bpReduced()) return;
    pass.classList.remove("bp-fly"); void pass.offsetWidth; pass.classList.add("bp-fly");
    bpFly(0, bpPos);
  }

  function updateBoardingFlight(lvl, doneInLevel, totalLessons) {
    var stamped = function (code) { return state.stamps.indexOf(code) !== -1; };
    var allDone = LEVELS.every(function (l) { return stamped(l.code); });
    var idx = state.currentLevelIndex, last = LEVELS.length - 1;
    var pass = bpEl("boarding-pass");

    /* Estado del vuelo (siempre en positivo) */
    var st = allDone ? ["landed", "Landed"] : doneInLevel === 0 ? ["boarding", "Now boarding"]
      : doneInLevel >= totalLessons ? ["approach", "Final approach"] : ["flight", "In flight"];
    var chip = bpEl("bp-status");
    if (chip) chip.className = "bp-status is-" + st[0];
    if (bpEl("bp-status-text")) bpEl("bp-status-text").textContent = st[1];

    var d = new Date();
    if (pass) pass.setAttribute("data-tod", bpTod(d.getHours()));
    if (bpEl("bp-date")) bpEl("bp-date").textContent = d.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" }).toUpperCase();
    if (bpEl("bp-rank")) bpEl("bp-rank").textContent = lvl.code;

    /* Ruta: una parada por nivel sobre el arco; los niveles con sello llevan un sello de pasaporte dorado */
    var route = bpEl("bp-route");
    if (route) {
      var sig = LEVELS.map(function (l, i) { return l.code + (stamped(l.code) ? "1" : "0") + (i === idx && !allDone ? "c" : ""); }).join();
      if (route.getAttribute("data-sig") !== sig) {
        route.setAttribute("data-sig", sig);
        var tilt = [-9, 6, -5, 8, -7, 4];
        route.innerHTML = LEVELS.map(function (l, i) {
          var p = i / last, cls = stamped(l.code) ? "done" : (i === idx ? "current" : "");
          var tip = l.code + " · " + (l.stamp || l.skill) + (stamped(l.code) ? " (stamped)" : "");
          return '<li class="' + cls + '" title="' + tip + '" style="left:' + (p * 100).toFixed(1) + "%;top:" + (bpArcY(p) - BP_R).toFixed(1) +
            "px;--i:" + i + ";--r:" + tilt[i % tilt.length] + 'deg"><span class="dot"></span><span class="code">' + l.code + '</span><span class="nm">' + (l.stamp || l.skill) + "</span></li>";
        }).join("");
      }
    }

    /* El avion queda sobre la parada actual y avanza con cada leccion (sin llegar a la siguiente hasta tener el sello) */
    var frac = allDone ? 0 : Math.min(doneInLevel / totalLessons, 0.9);
    var pos = allDone ? 1 : Math.min(1, (idx + frac) / last);
    var fill = bpEl("bp-progress-fill"), plane = bpEl("bp-plane");
    if (fill) fill.style.width = (pos * 100).toFixed(1) + "%";
    if (plane) bpPlacePlane(plane, pos);
    var prev = bpPos, first = !bpInit;
    bpInit = true; bpPos = pos;
    if (!first && prev !== pos && pass && pass.offsetParent !== null) bpFly(prev, pos);

    /* Bitacora de vuelo: sellos, lecciones y millas (120 por leccion) */
    var nStamps = LEVELS.filter(function (l) { return stamped(l.code); }).length, nLessons = state.completedLessons.length;
    bpCount(bpEl("bp-log-stamps"), nStamps, function (n) { return n + "/" + LEVELS.length; });
    bpCount(bpEl("bp-log-lessons"), nLessons, String);
    bpCount(bpEl("bp-log-miles"), nLessons * 120, function (n) { return n.toLocaleString("en-US"); });

    /* Codigo de barras y asiento propios */
    var bc = bpEl("bp-barcode"), code = bpEl("bp-code"), who = (state.profile && state.profile.name) || "";
    if (bc && code) {
      var key = code.textContent + "|" + who;
      if (bc.getAttribute("data-sig") !== key) { bc.setAttribute("data-sig", key); bc.innerHTML = bpBarcodeSvg(key); }
    }
    var seat = bpEl("bp-seat");
    if (seat && seat.getAttribute("data-who") !== who) {
      seat.setAttribute("data-who", who);
      seat.innerHTML = "Seat <b>" + bpSeat(who) + "</b>";
    }

    if (pass && !pass.classList.contains("bp-in")) {
      pass.classList.add("bp-in");
      initBoardingTilt(pass);
      initBoardingTakeoff(pass);
    }
  }

  /* Cada vez que la portada entra en pantalla el avion despega de nuevo */
  function initBoardingTakeoff(pass) {
    if (typeof IntersectionObserver !== "function") return;
    bpObs = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { if (pass.getAttribute("data-flown") !== "1") { pass.setAttribute("data-flown", "1"); bpTakeoff(); } }
        else pass.removeAttribute("data-flown");
      });
    }, { threshold: 0.35 });
    bpObs.observe(pass);
    var rz = 0;
    window.addEventListener("resize", function () {
      clearTimeout(rz);
      rz = setTimeout(function () { var pl = bpEl("bp-plane"); if (pl) bpPlacePlane(pl, bpPos); }, 120);
    });
  }

  /* Inclinacion suave con brillo y paralaje del cielo que siguen al cursor (solo con mouse y sin "reducir movimiento") */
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
        pass.style.setProperty("--px", (x - 0.5).toFixed(3));
        pass.style.setProperty("--py", (y - 0.5).toFixed(3));
      });
    });
    pass.addEventListener("pointerleave", function () {
      ["--rx", "--ry", "--gx", "--gy", "--px", "--py"].forEach(function (k) { pass.style.removeProperty(k); });
    });
  }
