"use strict";
/* Vista de progreso (pasaporte de sellos) (app.js original: L762-L797) */
  /* ============ PROGRESS ============ */
  /* ============ PASAPORTE: fechas y bitacora de vuelo ============ */
  var PASS_MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

  /* "2026-12-10" -> "Dec 10" (o "Dec 10, 2026"). Se lee a mano: new Date("YYYY-MM-DD") usa UTC y corre el dia en Mexico */
  function fmtPassDate(key, withYear) {
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(key || "");
    if (!m || +m[2] < 1 || +m[2] > 12) return "";
    var out = PASS_MONTHS[+m[2] - 1] + " " + (+m[3]);
    return withYear ? out + ", " + m[1] : out;
  }

  /* Dia en que se sello un nivel: el ultimo dia en que se completo una de sus lecciones ("" si no hay fecha) */
  function stampDate(code) {
    var last = "";
    (LESSONS[code] || []).forEach(function (_, i) {
      var d = state.lessonDates && state.lessonDates[lessonId(code, i)];
      if (typeof d === "string" && d > last) last = d;
    });
    return last;
  }

  /* Bitacora: las ultimas lecciones completadas, de la mas reciente a la mas antigua */
  function flightLog(limit) {
    var rows = [];
    Object.keys(state.lessonDates || {}).forEach(function (id) {
      var m = /^([ABC][12])-(\d+)$/.exec(id);
      var day = state.lessonDates[id];
      if (!m || typeof day !== "string") return;
      var lesson = (LESSONS[m[1]] || [])[+m[2]];
      if (!lesson) return;
      rows.push({ day: day, level: m[1], idx: +m[2], title: lesson.title });
    });
    rows.sort(function (a, b) {
      if (a.day !== b.day) return a.day < b.day ? 1 : -1;
      var ka = a.level + a.idx, kb = b.level + b.idx;
      return ka < kb ? 1 : ka > kb ? -1 : 0;
    });
    return rows.slice(0, limit || 6);
  }

  /* Datos de la portada del pasaporte: titular, fecha de emision (primer dia activo), vuelos y dias a bordo */
  function passportFacts() {
    var days = (state.activeDays || []).filter(function (d) { return typeof d === "string"; }).sort();
    return {
      holder: (state.profile && state.profile.name) || "UTN Student",
      issued: days.length ? days[0] : "",
      flights: state.completedLessons.length,
      days: days.length
    };
  }

  function setTxt(id, text) { var el = document.getElementById(id); if (el) el.textContent = text; }

  function renderProgress() {
    var lvl = LEVELS[state.currentLevelIndex];
    document.getElementById("summary-level").textContent = lvl.code;
    document.getElementById("summary-stamps").textContent = state.stamps.length;
    var pct = Math.round((state.stamps.length / LEVELS.length) * 100);
    document.getElementById("summary-percent").textContent = pct + "%";

    /* Pasaporte: un sello por nivel. Ganado = sello dorado con palomita; el siguiente por ganar = "in progress"; el resto, candado */
    var passport = document.getElementById("passport-stamps");
    passport.innerHTML = "";
    var nextIdx = -1;
    LEVELS.forEach(function (l, i) { if (nextIdx === -1 && state.stamps.indexOf(l.code) === -1) nextIdx = i; });
    LEVELS.forEach(function (l, i) {
      var earned = state.stamps.indexOf(l.code) !== -1;
      var cls = earned ? "earned" : (i === nextIdx ? "current" : "locked");
      var item = document.createElement("div");
      item.className = "pp-item " + cls;
      item.setAttribute("role", "listitem");
      var tag = earned ? "Stamp earned" : (i === nextIdx ? "In progress" : "Locked");
      var when = earned ? fmtPassDate(stampDate(l.code)) : "";
      item.setAttribute("aria-label", l.code + " " + l.name + ", " + l.stamp + ": " + tag + (when ? ", " + when : ""));
      item.innerHTML =
        '<span class="pp-seal" aria-hidden="true"><b>' + l.code + '</b>' +
          '<i>' + UTNIcons.svg(earned ? "check" : (i === nextIdx ? "plane" : "lock")) + '</i></span>' +
        '<span class="pp-name">' + l.name + '</span>' +
        '<span class="pp-place">' + l.stamp + '</span>' +
        '<span class="pp-tag">' + tag + '</span>' +
        '<span class="pp-date">' + (when || (i === nextIdx ? l.blurb : "")) + '</span>';
      passport.appendChild(item);
    });
    passport.setAttribute("role", "list");

    /* Portada del pasaporte */
    var pf = passportFacts();
    setTxt("pp-holder", pf.holder);
    setTxt("pp-issued", pf.issued ? fmtPassDate(pf.issued, true) : "Your first lesson");
    setTxt("pp-flights", String(pf.flights));
    setTxt("pp-days", String(pf.days));

    /* Bitacora de vuelo */
    var logEl = document.getElementById("flight-log");
    if (logEl) {
      logEl.innerHTML = "";
      var rows = flightLog(6);
      if (!rows.length) {
        var empty = document.createElement("li");
        empty.className = "fl-empty";
        empty.textContent = "Nothing logged yet. Finish a lesson and it becomes the first line of your flight log.";
        logEl.appendChild(empty);
      }
      rows.forEach(function (r) {
        var li = document.createElement("li");
        var day = document.createElement("span"); day.className = "fl-day"; day.textContent = fmtPassDate(r.day);
        var main = document.createElement("span"); main.className = "fl-main";
        var b = document.createElement("b"); b.textContent = r.title;
        var i = document.createElement("i"); i.textContent = r.level + " · " + levelStamp(r.level);
        main.appendChild(b); main.appendChild(i);
        var tag = document.createElement("span"); tag.className = "fl-tag"; tag.textContent = "Landed";
        li.appendChild(day); li.appendChild(main); li.appendChild(tag);
        logEl.appendChild(li);
      });
    }

    var list = document.getElementById("deliverables-list");
    list.innerHTML = "";
    DELIVERABLES.forEach(function (d) {
      var done = state.stamps.indexOf(d.code) !== -1;
      var li = document.createElement("li");
      li.innerHTML = '<span class="deliverable-check' + (done ? " done" : "") + '">' + (done ? "✓" : "") + "</span><span>" + d.text + "</span>";
      list.appendChild(li);
    });

    if (typeof renderBadgeShelf === "function") renderBadgeShelf();
    if (typeof renderRewardsUI === "function") renderRewardsUI();
    if (typeof renderProgressMotivation === "function") renderProgressMotivation();

    var complete = state.stamps.length === LEVELS.length;
    var cf = document.getElementById("cert-progress-fill"), cc = document.getElementById("cert-count");
    if (cf) cf.style.width = Math.round((state.stamps.length / LEVELS.length) * 100) + "%";
    if (cc) cc.textContent = state.stamps.length + " of " + LEVELS.length + " levels" + (complete ? " · cleared for landing" : "");
    var certCard = document.getElementById("certificate-card");
    if (certCard) certCard.classList.toggle("ready", complete);
    var certBtn = document.getElementById("certificate-btn");
    var certDesc = document.getElementById("certificate-desc");
    certBtn.disabled = !complete;
    certDesc.textContent = complete
      ? "All six gates cleared. Your passport is complete: download it as your certificate."
      : "Clear all six gates (A1 to C2) and your passport turns into your certificate.";
  }

