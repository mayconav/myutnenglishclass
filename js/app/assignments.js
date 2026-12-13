"use strict";
/* Tareas del profesor (lado del alumno): tarjeta "Homework" en la portada.
   - Lee assignments/{mi grupo}/items (una sola consulta al iniciar sesion y, como mucho, cada 5 min al volver a la app).
   - "Hecha" se calcula con el progreso local: leccion completada o quiz intentado. No escribe nada en Firestore.
   - El boton lleva directo a la leccion o al tema de gramatica donde esta el quiz.
   Los nombres llevan prefijo hw para no chocar con el resto de scripts, que comparten el mismo scope global. */
  var hwItems = [];
  var hwCtx = null;       // { uid, grupo } del alumno con sesion
  var hwLoadedAt = 0;

  function hwEsc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c];
    });
  }
  function hwDaysUntil(dueDay) {
    var a = new Date(localDayKey() + "T00:00:00"), b = new Date(dueDay + "T00:00:00");
    return Math.round((b - a) / 86400000);
  }
  var HW_TRACKING_SINCE = "2026-12-12"; // mismo valor en js/admin-homework.js
  function hwDoneEver(it) {
    if (it.kind === "lesson") return (state.completedLessons || []).indexOf(it.ref) !== -1;
    if (it.kind === "quiz") return !!state.quizBest && typeof state.quizBest[it.ref] === "number";
    return false;
  }
  /* Solo cuenta lo hecho desde que se asigno (las tareas viejas, sin fecha, usan la regla anterior) */
  /* Misma regla que verbProgress() de js/admin-homework.js */
  function hwVerbProgress(it) {
    var c = it.createdAt, since = c && c.toMillis ? localDayKey(new Date(c.toMillis())) : "";
    var stats = state.verbStats || {}, seen = {};
    Object.keys(stats).forEach(function (k) { if ((stats[k].last || "") >= since) seen[k.split("|")[0]] = true; });
    var ref = String(it.ref), count = /^\d+$/.test(ref);
    var list = count ? [] : ref.split(",");
    var need = count ? Number(ref) : list.length;
    var have = count ? Object.keys(seen).length : list.filter(function (b) { return seen[b]; }).length;
    return { have: Math.min(have, need), need: need, seen: Object.keys(seen), missing: list.filter(function (b) { return !seen[b]; }) };
  }
  function hwIsDone(it) {
    if (it.kind === "verbs") { var v = hwVerbProgress(it); return v.need > 0 && v.have >= v.need; }
    var c = it.createdAt;
    var since = c && c.toMillis ? localDayKey(new Date(c.toMillis())) : null;
    if (!since || since < HW_TRACKING_SINCE) return hwDoneEver(it);
    var dates = (it.kind === "quiz" ? state.quizDates : state.lessonDates) || {};
    return (dates[it.ref] || "") >= since;
  }
  function hwLessonTarget(ref) {
    var m = /^([A-Z]\d)-(\d+)$/.exec(ref || "");
    if (!m || typeof LEVELS === "undefined" || typeof LESSONS === "undefined") return null;
    for (var i = 0; i < LEVELS.length; i++) {
      if (LEVELS[i].code === m[1]) {
        var idx = parseInt(m[2], 10);
        return LESSONS[m[1]] && LESSONS[m[1]][idx] ? { level: i, lesson: idx } : null;
      }
    }
    return null;
  }

  function hwLoad() {
    if (!hwCtx || !hwCtx.grupo || typeof db === "undefined" || hwCtx.grupo.indexOf("/") !== -1) { hwItems = []; renderAssignments(); return; }
    var who = hwCtx.uid;
    hwLoadedAt = Date.now();
    db.collection("assignments").doc(hwCtx.grupo).collection("items").orderBy("dueDay").get().then(function (snap) {
      if (!hwCtx || hwCtx.uid !== who) return;
      hwItems = [];
      snap.forEach(function (doc) { var d = doc.data(); d.id = doc.id; hwItems.push(d); });
      renderAssignments();
    }).catch(function () { /* sin conexion o sin permiso: la tarjeta simplemente no aparece */ });
  }

  /* Entrega: si una tarea que estaba pendiente en esta sesion ahora esta hecha, cae un sello.
     La primera pasada de cada sesion solo toma la foto de como estan (no sella lo ya hecho). */
  var hwSeen = null, hwSeenUid = null;
  function hwStampedList(uid) {
    try { return JSON.parse(localStorage.getItem("myutn.hwStamped." + uid) || "[]"); } catch (e) { return []; }
  }
  function hwDetectDelivered(rows) {
    var uid = hwCtx && hwCtx.uid;
    if (!uid) return;
    if (hwSeenUid !== uid) { hwSeenUid = uid; hwSeen = null; }
    var cur = {}, fresh = [];
    rows.forEach(function (r) { if (r.it.id) cur[r.it.id] = r.done; });
    if (hwSeen) {
      var stamped = hwStampedList(uid);
      rows.forEach(function (r) {
        if (r.done && hwSeen[r.it.id] === false && stamped.indexOf(r.it.id) === -1) { fresh.push(r.it); stamped.push(r.it.id); }
      });
      if (fresh.length) {
        try { localStorage.setItem("myutn.hwStamped." + uid, JSON.stringify(stamped.slice(-60))); } catch (e) {}
        if (typeof stampMoment === "function") {
          stampMoment({ kind: "homework", icon: "clipboard-check", top: "Homework", bottom: "Sent",
            sub: fresh.length === 1 ? fresh[0].title : fresh.length + " assignments handed in" });
        }
      }
    }
    hwSeen = cur;
  }

  function renderAssignments() {
    var box = document.getElementById("hw-card");
    if (!box) return;
    var rows = hwItems.map(function (it) {
      return { it: it, done: hwIsDone(it), days: hwDaysUntil(it.dueDay) };
    }).filter(function (r) {
      // Se ocultan las muy viejas: pendientes vencidas hace 30+ dias, entregadas vencidas hace 14+
      return r.done ? r.days >= -14 : r.days >= -30;
    }).sort(function (a, b) {
      if (a.done !== b.done) return a.done ? 1 : -1;
      return a.it.dueDay < b.it.dueDay ? -1 : a.it.dueDay > b.it.dueDay ? 1 : 0;
    });
    hwDetectDelivered(rows);
    if (!rows.length) { box.hidden = true; box.innerHTML = ""; return; }

    var todo = rows.filter(function (r) { return !r.done; }).length;
    var html = '<div class="hw-head"><p class="eyebrow">From your teacher</p>' +
      '<h3 class="hw-title">Homework' + (todo ? ' · ' + todo + ' to do' : ' · all done 🎉') + '</h3></div><ul class="hw-list-s">';
    rows.forEach(function (r, i) {
      var it = r.it, when;
      if (r.done) when = "Done";
      else if (r.days < 0) when = "Overdue by " + (-r.days) + (r.days === -1 ? " day" : " days");
      else if (r.days === 0) when = "Due today";
      else if (r.days === 1) when = "Due tomorrow";
      else when = "Due in " + r.days + " days";
      if (!r.done && hwDoneEver(it)) when += " · do it again to hand it in";
      if (!r.done && it.kind === "verbs") { var v = hwVerbProgress(it); when += " · " + v.have + " of " + v.need + " verbs"; }
      var cls = r.done ? "is-done" : (r.days < 0 ? "is-overdue" : (r.days <= 1 ? "is-soon" : ""));
      var ok = it.kind === "verbs" ? typeof startVerbReview === "function" : it.kind === "lesson" ? !!hwLessonTarget(it.ref) : (typeof GRAMMAR_CONTENT !== "undefined" && !!GRAMMAR_CONTENT[it.slug]);
      html += '<li class="hw-row ' + cls + '"><div class="hw-row-main"><strong>' + hwEsc(it.title) + '</strong>' +
        '<span class="hw-row-when">' + (it.kind === "quiz" ? "Quiz" : it.kind === "verbs" ? "Verbs" : "Lesson") + ' · ' + when + '</span>' +
        (it.note ? '<span class="hw-row-note">' + hwEsc(it.note) + '</span>' : "") + '</div>' +
        '<button type="button" class="btn ' + (r.done ? "btn-ghost" : "btn-primary") + ' hw-go" data-i="' + i + '"' + (ok ? "" : " disabled") + '>' +
        (r.done ? "Review" : "Start") + '</button></li>';
    });
    html += "</ul>";
    box.innerHTML = html;
    box.hidden = false;
    box._rows = rows;
  }

  document.addEventListener("click", function (e) {
    var btn = e.target.closest && e.target.closest("#hw-card .hw-go");
    if (!btn) return;
    var box = document.getElementById("hw-card");
    var row = box && box._rows && box._rows[parseInt(btn.getAttribute("data-i"), 10)];
    if (!row) return;
    var it = row.it;
    if (it.kind === "verbs") {
      goto("repaso");
      startVerbReview(row.done ? null : it);
    } else if (it.kind === "lesson") {
      var t = hwLessonTarget(it.ref);
      if (!t) return;
      activeLevelIndex = t.level;
      activeLessonIndex = t.lesson;
      goto("leccion");
    } else if (typeof GRAMMAR_CONTENT !== "undefined" && GRAMMAR_CONTENT[it.slug]) {
      goto("gramatica");
      openGrammarTopic(it.slug);
    }
  });

  document.addEventListener("visibilitychange", function () {
    if (document.visibilityState === "visible" && hwCtx && Date.now() - hwLoadedAt > 300000) hwLoad();
  });

  function hwSetStudent(uid, data) {
    hwCtx = uid ? { uid: uid, grupo: ((data && data.grupo) || "").trim() } : null;
    hwItems = [];
    if (hwCtx) hwLoad(); else renderAssignments();
  }
  window.__UTN_ASSIGN_SET_STUDENT__ = hwSetStudent;
  /* Si el alumno inicio sesion antes de que este script terminara de cargar */
  if (window.__UTN_STUDENT_CTX__) hwSetStudent(window.__UTN_STUDENT_CTX__.uid, window.__UTN_STUDENT_CTX__.data);
