"use strict";
/* Tareas con fecha limite (lado del profesor), dentro de la pestana Insights.
   - El profesor elige grupo (en el filtro de Insights), una leccion o quiz de gramatica y una fecha.
   - Se guarda en Firestore: assignments/{grupo}/items/{id}  (ver firestore.rules).
   - "Entregada" NO se guarda: se calcula con el progreso que cada alumno ya sincroniza
     (leccion completada / quiz intentado), asi no hay escrituras extra ni nada que pueda falsificarse.
   Solo cuenta lo hecho desde el dia en que se asigno (progress.lessonDates / quizDates). Las tareas creadas
   antes de TRACKING_SINCE usan la regla anterior, porque entonces no se guardaban fechas.
   El calculo (assignmentStatus) es puro y se prueba con node --test. */
(function (root) {
  var DAY_MS = 86400000;
  var TRACKING_SINCE = "2026-12-12"; // mismo valor en js/app/assignments.js
  function arr(v) { return Array.isArray(v) ? v : []; }
  function obj(v) { return v && typeof v === "object" && !Array.isArray(v) ? v : {}; }

  function localDay(ms) {
    var d = new Date(ms), m = d.getMonth() + 1, day = d.getDate();
    return d.getFullYear() + "-" + (m < 10 ? "0" : "") + m + "-" + (day < 10 ? "0" : "") + day;
  }
  function dayDiff(fromKey, toKey) { // dias de calendario entre dos YYYY-MM-DD
    var a = new Date(fromKey + "T00:00:00"), b = new Date(toKey + "T00:00:00");
    return Math.round((b - a) / DAY_MS);
  }

  /* Estado de la fecha limite: today | upcoming | overdue, y cuantos dias faltan/pasaron */
  function dueInfo(dueDay, now) {
    var diff = dayDiff(localDay(now || Date.now()), dueDay);
    if (isNaN(diff)) return { state: "upcoming", days: 0 };
    if (diff === 0) return { state: "today", days: 0 };
    return diff > 0 ? { state: "upcoming", days: diff } : { state: "overdue", days: -diff };
  }

  /* Dia desde el que cuenta la entrega, o null si la tarea es anterior al registro de fechas */
  function sinceDay(a) {
    var c = a.createdAt;
    if (!c || !c.toMillis) return null;
    var day = localDay(c.toMillis());
    return day >= TRACKING_SINCE ? day : null;
  }
  /* Repaso de verbos. ref = "10" (cualquier verbo, 10 distintos) o "go,take" (esos verbos).
     Cuenta lo practicado desde que se asigno, segun verbStats[clave].last (acierte o falle). */
  function verbProgress(a, progress) {
    var stats = obj(obj(progress).verbStats), since = sinceDay(a) || "", seen = {};
    Object.keys(stats).forEach(function (k) { if ((obj(stats[k]).last || "") >= since) seen[k.split("|")[0]] = true; });
    var ref = String(a.ref), count = /^\d+$/.test(ref);
    var list = count ? [] : ref.split(",");
    var need = count ? Number(ref) : list.length;
    var have = count ? Object.keys(seen).length : list.filter(function (b) { return seen[b]; }).length;
    return { have: Math.min(have, need), need: need, seen: Object.keys(seen), missing: list.filter(function (b) { return !seen[b]; }) };
  }

  function isDone(a, progress) {
    if (a.kind === "verbs") { var v = verbProgress(a, progress); return v.need > 0 && v.have >= v.need; }
    var p = obj(progress), since = sinceDay(a), done = false, dates = {};
    if (a.kind === "lesson") { done = arr(p.completedLessons).indexOf(a.ref) !== -1; dates = obj(p.lessonDates); }
    if (a.kind === "quiz") { done = typeof obj(p.quizBest)[a.ref] === "number"; dates = obj(p.quizDates); }
    /* un quiz con 0% no entra en quizBest: la fecha basta como prueba de que lo intento */
    if (since) return (dates[a.ref] || "") >= since;
    return done;
  }

  /* a: { kind, ref, dueDay }  ·  students: [{ id, data }]  ·  group: nombre del grupo */
  function assignmentStatus(a, students, group, now) {
    var done = [], pending = [];
    arr(students).forEach(function (s) {
      var d = s.data || {};
      if (d.disabled || (d.grupo || "").trim() !== group) return;
      var row = { id: s.id, name: d.nombre || "—" };
      (isDone(a, d.progress) ? done : pending).push(row);
    });
    var byName = function (x, y) { return x.name.localeCompare(y.name); };
    done.sort(byName); pending.sort(byName);
    return { total: done.length + pending.length, done: done, pending: pending, due: dueInfo(a.dueDay, now) };
  }

  /* ---------------- Render ---------------- */
  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c];
    });
  }
  var cur = { group: "", students: [], items: [], token: 0 };

  function lessonOptions() {
    var L = root.LESSONS, V = root.LEVELS;
    if (!L || !V) return null;
    var html = "";
    V.forEach(function (lvl) {
      arr(L[lvl.code]).forEach(function (les, i) {
        html += '<option value="' + esc(lvl.code + "-" + i) + '">' + esc(lvl.code + " · " + (les.title || "Lesson " + (i + 1))) + "</option>";
      });
    });
    return html;
  }
  function quizOptions() {
    var G = root.GRAMMAR_CONTENT;
    if (!G) return null;
    var html = "";
    Object.keys(G).forEach(function (slug) {
      var t = G[slug];
      arr(t && t.practice).forEach(function (q) {
        if (!q || !q.id) return;
        html += '<option value="' + esc(q.id) + '" data-slug="' + esc(slug) + '">' +
          esc(((t.label || slug) + " · " + (q.title || q.id)).replace(/&[a-z]+;/g, " ")) + "</option>";
      });
    });
    return html;
  }

  /* Opciones de "Verb review": por cantidad y, si hay datos, los verbos que mas falla el grupo */
  function verbOptions() {
    var html = [5, 10, 15, 20].map(function (n) { return '<option value="' + n + '">Review any ' + n + ' verbs</option>'; }).join("");
    var ins = root.__UTN_INSIGHTS__;
    if (ins && ins.hardVerbRef) {
      var ref = ins.hardVerbRef(ins.computeInsights(cur.students, { group: cur.group }).hardVerbs);
      if (ref) html += '<option value="' + esc(ref) + '">Review: ' + esc(ref.split(",").join(", ")) + '</option>';
    }
    return html;
  }
  function optionsFor(kind) { return kind === "quiz" ? quizOptions() : kind === "verbs" ? verbOptions() : lessonOptions(); }
  function hwHead(title, hint) {
    return '<header class="ins-card-head"><span class="ins-card-ico" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="8" y="2" width="8" height="4" rx="1"/><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><path d="m9 14 2 2 4-4"/></svg></span><div class="ins-card-text"><h3 class="ins-card-title">' + title + '</h3>' + (hint ? '<p class="ins-card-hint">' + hint + '</p>' : '') + '</div></header>';
  }
  var KIND_LABEL = { lesson: "Lesson", quiz: "Quiz", verbs: "Verbs" };

  function formHtml(group) {
    var lessons = lessonOptions();
    if (lessons === null) return '<p class="ins-empty">The course content is still loading. Switch tabs and come back in a moment.</p>';
    return '<div class="hw-form">' +
      '<label class="hw-field"><span>Type</span><select id="hw-kind" class="modal-input"><option value="lesson">Lesson</option><option value="quiz">Grammar quiz</option><option value="verbs">Verb review</option></select></label>' +
      '<label class="hw-field hw-field-wide"><span>What to assign</span><select id="hw-ref" class="modal-input">' + lessons + '</select></label>' +
      '<label class="hw-field"><span>Due date</span><input type="date" id="hw-due" class="modal-input" min="' + localDay(Date.now()) + '"></label>' +
      '<label class="hw-field hw-field-note"><span>Note for students (optional)</span><input type="text" id="hw-note" class="modal-input" maxlength="200" placeholder="e.g. Do it before Friday\'s class"></label>' +
      '<button type="button" class="btn btn-primary hw-assign" id="hw-assign">Assign to ' + esc(group) + '</button>' +
      '</div><p class="hw-msg" id="hw-msg" role="status" aria-live="polite"></p>';
  }

  function itemHtml(it) {
    var st = assignmentStatus(it, cur.students, cur.group);
    var pctDone = st.total ? Math.round(st.done.length / st.total * 100) : 0;
    var chip;
    if (st.due.state === "overdue") chip = '<span class="hw-chip hw-chip-overdue">Overdue · ' + st.due.days + 'd</span>';
    else if (st.due.state === "today") chip = '<span class="hw-chip hw-chip-soon">Due today</span>';
    else chip = '<span class="hw-chip">Due ' + esc(it.dueDay) + ' · ' + st.due.days + 'd left</span>';
    function names(list) { return list.length ? "<ul class=\"hw-names\">" + list.map(function (r) { return "<li>" + esc(r.name) + "</li>"; }).join("") + "</ul>" : ""; }
    return '<article class="hw-item">' +
      '<div class="hw-item-head"><div><strong>' + esc(it.title) + '</strong> <span class="hw-kind">' + (KIND_LABEL[it.kind] || "Lesson") + '</span></div>' +
      '<div class="hw-item-actions">' + chip + '<button type="button" class="btn-mini btn-mini-danger" data-hw-del="' + esc(it.id) + '">Delete</button></div></div>' +
      (it.note ? '<p class="hw-note">' + esc(it.note) + '</p>' : "") +
      '<div class="hw-progress"><span class="ins-bar"><span class="ins-bar-fill ins-tone-' + (pctDone === 100 ? "good" : "mid") + '" style="width:' + pctDone + '%"></span></span>' +
      '<span class="hw-count">' + st.done.length + ' of ' + st.total + ' done</span></div>' +
      (st.pending.length ? '<details><summary>Still missing (' + st.pending.length + ')</summary>' + names(st.pending) + '</details>' : "") +
      (st.done.length ? '<details><summary>Done (' + st.done.length + ')</summary>' + names(st.done) + '</details>' : "") +
      '</article>';
  }

  function listHtml() {
    if (!cur.items.length) return '<p class="ins-empty">No homework assigned to this group yet.</p>';
    return cur.items.map(itemHtml).join("");
  }

  function setMsg(text, bad) {
    var el = root.document.getElementById("hw-msg");
    if (el) { el.textContent = text || ""; el.className = "hw-msg" + (bad ? " hw-msg-bad" : ""); }
  }

  function itemsRef(group) { return root.db.collection("assignments").doc(group).collection("items"); }

  function loadList() {
    var token = ++cur.token, group = cur.group;
    var box = root.document.getElementById("hw-list");
    if (box) box.innerHTML = '<p class="ins-empty">Loading…</p>';
    itemsRef(group).orderBy("dueDay").get().then(function (snap) {
      if (token !== cur.token) return; // el profesor cambio de grupo mientras cargaba
      cur.items = [];
      snap.forEach(function (doc) { var d = doc.data(); d.id = doc.id; cur.items.push(d); });
      var b = root.document.getElementById("hw-list");
      if (b) b.innerHTML = listHtml();
    }).catch(function () {
      if (token !== cur.token) return;
      var b = root.document.getElementById("hw-list");
      if (b) b.innerHTML = '<p class="ins-empty">Could not load homework. Publish the updated firestore.rules and try again.</p>';
    });
  }

  function assign() {
    var kind = root.document.getElementById("hw-kind").value;
    var refSel = root.document.getElementById("hw-ref");
    var due = root.document.getElementById("hw-due").value;
    var note = root.document.getElementById("hw-note").value.trim();
    if (!refSel.value) { setMsg("Pick what to assign first.", true); return; }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(due)) { setMsg("Pick a due date.", true); return; }
    if (due < localDay(Date.now())) { setMsg("The due date can't be in the past.", true); return; }
    var opt = refSel.options[refSel.selectedIndex];
    var data = {
      kind: kind, ref: refSel.value, title: opt.textContent.slice(0, 140), dueDay: due,
      createdAt: root.firebase.firestore.FieldValue.serverTimestamp()
    };
    if (kind === "quiz" && opt.getAttribute("data-slug")) data.slug = opt.getAttribute("data-slug");
    if (note) data.note = note;
    var btn = root.document.getElementById("hw-assign");
    btn.disabled = true;
    itemsRef(cur.group).add(data).then(function () {
      setMsg("Assigned. Students in " + cur.group + " will see it on their home screen.");
      root.document.getElementById("hw-note").value = "";
      loadList();
    }).catch(function () {
      setMsg("Could not save. Make sure the updated firestore.rules are published.", true);
    }).then(function () { btn.disabled = false; });
  }

  function bind(host) {
    if (host.dataset.bound === "1") return;
    host.dataset.bound = "1";
    host.addEventListener("change", function (e) {
      if (e.target.id !== "hw-kind") return;
      var html = optionsFor(e.target.value);
      root.document.getElementById("hw-ref").innerHTML = html || "";
    });
    host.addEventListener("click", function (e) {
      if (e.target.id === "hw-assign") return assign();
      var del = e.target.closest("[data-hw-del]");
      if (!del) return;
      if (!root.confirm("Delete this homework? Students will stop seeing it.")) return;
      del.disabled = true;
      itemsRef(cur.group).doc(del.getAttribute("data-hw-del")).delete().then(loadList).catch(function () {
        del.disabled = false; setMsg("Could not delete it. Try again.", true);
      });
    });
  }

  /* Lo llama admin-insights.js cada vez que cambia el grupo o llegan datos nuevos. */
  function render(group, students) {
    var host = root.document && root.document.getElementById("insights-homework");
    if (!host) return;
    cur.students = arr(students);
    if (!group || group === "__none__") {
      host.innerHTML = '<section class="ins-card ins-c-hw">' + hwHead("Homework", "Assign work to a group and see who handed it in.") +
        '<p class="ins-empty">Pick a group in the filter above to assign homework and see who has handed it in.</p></section>';
      cur.group = ""; cur.token++;
      return;
    }
    if (group.indexOf("/") !== -1) {
      host.innerHTML = '<section class="ins-card ins-c-hw">' + hwHead("Homework") + '<p class="ins-empty">This group name contains "/", which homework can\'t use. Rename the group in the Students tab.</p></section>';
      return;
    }
    if (!root.db) return;
    if (group === cur.group && root.document.getElementById("hw-list")) {
      // mismo grupo y datos nuevos: solo recalcula quien entrego, sin perder lo escrito en el formulario
      var b = root.document.getElementById("hw-list");
      if (b && cur.items.length) b.innerHTML = listHtml();
      return;
    }
    cur.group = group; cur.items = [];
    host.innerHTML = '<section class="ins-card ins-c-hw">' + hwHead("Homework for " + esc(group), "Students see it on their home screen. \"Done\" is read from their saved progress (lesson completed, quiz attempted or verbs practiced) and only counts from the day you assign it.") +
      formHtml(group) + '<div id="hw-list" class="hw-list"></div></section>';
    bind(host);
    loadList();
  }

  /* Rellena el formulario con una leccion o quiz (lo usa Insights: "Assign as homework").
     No guarda nada: el profesor elige la fecha y pulsa Assign. Devuelve false si el formulario no esta
     (no hay grupo elegido) o si la leccion/quiz no existe en el curso. */
  function prefill(p) {
    var d = root && root.document;
    var kindSel = d && d.getElementById("hw-kind"), refSel = d && d.getElementById("hw-ref");
    if (!kindSel || !refSel || !p || !KIND_LABEL[p.kind]) return false;
    var html = optionsFor(p.kind);
    if (!html) return false;
    kindSel.value = p.kind;
    refSel.innerHTML = html;
    refSel.value = p.ref;
    if (refSel.value !== p.ref) { // no existe esa opcion: deja el formulario como estaba
      kindSel.value = "lesson"; refSel.innerHTML = lessonOptions() || "";
      return false;
    }
    var note = d.getElementById("hw-note");
    if (note && p.note && !note.value) note.value = String(p.note).slice(0, 200);
    var due = d.getElementById("hw-due");
    var host = d.getElementById("insights-homework");
    if (host && host.scrollIntoView) host.scrollIntoView({ behavior: "smooth", block: "start" });
    if (due && due.focus) due.focus({ preventScroll: true });
    return true;
  }

  var api = { assignmentStatus: assignmentStatus, dueInfo: dueInfo, isDone: isDone, verbProgress: verbProgress, render: render, prefill: prefill };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  if (root) root.__UTN_HOMEWORK__ = api;
})(typeof window !== "undefined" ? window : null);
