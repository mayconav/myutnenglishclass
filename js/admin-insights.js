"use strict";
/* Pestana "Insights" del panel del profesor.
   Usa los MISMOS documentos de /students que ya descarga la pestana Students
   (cero lecturas extra de Firestore): auth.js llama a __UTN_INSIGHTS__.setStudents(lista).

   Dos partes:
   1) computeInsights(): calculo puro (sin DOM) para poder probarlo con node --test.
   2) render: dibuja tarjetas, barras y listas dentro de #admin-view-insights.

   Datos que lee de cada alumno (progress): completedLessons, quizBest, verbStats,
   quizMiss, tiTests, activeDays, lastActiveDay, skillsXP. Nada se escribe. */
(function (root) {
  var DAY_MS = 86400000;
  var INACTIVE_DAYS = 7;
  var ACTIVITY_DAYS = 14;
  var TI_PASS = 4; // mismo valor que TI_PASS en js/app/testing-ti.js
  var LEVEL_CODES = ["A1", "A2", "B1", "B2", "C1", "C2"];
  var TOP_N = 8;
  var TOP_QUESTIONS = 5;

  function localDay(ms) {
    var d = new Date(ms), m = d.getMonth() + 1, day = d.getDate();
    return d.getFullYear() + "-" + (m < 10 ? "0" : "") + m + "-" + (day < 10 ? "0" : "") + day;
  }
  function isDayString(s) { return typeof s === "string" && /^\d{4}-\d{2}-\d{2}$/.test(s); }

  /* Misma regla que lastActivityMs() de auth.js (se puede reemplazar via opts). */
  function defaultLastActivityMs(d) {
    var best = (d.updatedAt && d.updatedAt.toMillis) ? d.updatedAt.toMillis() : 0;
    var day = d.progress && d.progress.lastActiveDay;
    if (isDayString(day)) {
      var p = day.split("-");
      var t = new Date(+p[0], +p[1] - 1, +p[2]).getTime();
      if (t > best) best = t;
    }
    return best;
  }

  function num(v) { return typeof v === "number" && isFinite(v) ? v : 0; }
  function obj(v) { return v && typeof v === "object" && !Array.isArray(v) ? v : {}; }
  function arr(v) { return Array.isArray(v) ? v : []; }

  /* students: [{ id, data }]  ·  opts: { group, now, lastActivityMs } */
  function computeInsights(students, opts) {
    opts = opts || {};
    var now = opts.now || Date.now();
    var group = opts.group || "";
    var lastMs = opts.lastActivityMs || defaultLastActivityMs;

    var scope = arr(students).filter(function (s) {
      var d = s.data || {};
      if (d.disabled) return false;
      var g = (d.grupo || "").trim();
      if (group === "__none__") return !g;
      if (group) return g === group;
      return true;
    });

    var out = {
      total: scope.length,
      activeThisWeek: 0,
      neverStarted: 0,
      avgLessons: 0,
      avgQuizPct: null,
      hardVerbs: [],
      hardQuizzes: [],
      hardQuestions: [],
      testingTi: [],
      levels: [],
      activity: [],
      attention: [],
      attentionTotal: 0
    };
    if (!scope.length) {
      out.testingTi = LEVEL_CODES.map(function (c) { return { code: c, tried: 0, passed: 0 }; });
      out.levels = LEVEL_CODES.map(function (c) { return { code: c, students: 0, completions: 0 }; });
      out.activity = lastDays(now, {});
      return out;
    }

    var verbAgg = {}, quizAgg = {}, tiAgg = {}, levelAgg = {}, dayCount = {}, missAgg = {}, missTried = {};
    LEVEL_CODES.forEach(function (c) { tiAgg[c] = { code: c, tried: 0, passed: 0 }; levelAgg[c] = { code: c, students: 0, completions: 0 }; });
    var lessonSum = 0, quizPctSum = 0, quizPctN = 0;
    var weekAgo = now - INACTIVE_DAYS * DAY_MS;

    scope.forEach(function (s) {
      var d = s.data || {}, p = obj(d.progress);
      var done = arr(p.completedLessons);
      lessonSum += done.length;

      /* Actividad */
      var act = lastMs(d);
      var inactive = !act || act < weekAgo;
      if (!inactive) out.activeThisWeek++;
      var started = done.length > 0 || num(p.skillsXP) > 0 || Object.keys(obj(p.quizBest)).length > 0 ||
        Object.keys(obj(p.verbStats)).length > 0 || arr(p.activeDays).length > 0;
      if (!started) out.neverStarted++;
      if (inactive || !started) {
        out.attentionTotal++;
        out.attention.push({
          id: s.id, name: d.nombre || "—", group: (d.grupo || "").trim(), lastMs: act,
          reason: !started ? "never" : "inactive",
          lessons: done.length
        });
      }

      /* Dias activos (ultimos 14) */
      var seen = {};
      arr(p.activeDays).forEach(function (x) { if (isDayString(x)) seen[x] = true; });
      if (isDayString(p.lastActiveDay)) seen[p.lastActiveDay] = true;
      Object.keys(seen).forEach(function (x) { dayCount[x] = (dayCount[x] || 0) + 1; });

      /* Lecciones por nivel (ids "A1-0") */
      var perLevel = {};
      done.forEach(function (id) {
        var code = String(id).split("-")[0];
        if (levelAgg[code]) { levelAgg[code].completions++; perLevel[code] = true; }
      });
      Object.keys(perLevel).forEach(function (c) { levelAgg[c].students++; });

      /* Quizzes de gramatica (mejor nota por alumno) */
      var qb = obj(p.quizBest), qKeys = Object.keys(qb), mySum = 0, myN = 0;
      qKeys.forEach(function (id) {
        var pct = num(qb[id]);
        var a = quizAgg[id] || (quizAgg[id] = { id: id, n: 0, sum: 0 });
        a.n++; a.sum += pct; mySum += pct; myN++;
      });
      if (myN) { quizPctSum += mySum / myN; quizPctN++; }

      /* Preguntas falladas: cuenta alumnos, no intentos */
      var qm = obj(p.quizMiss);
      Object.keys(qm).forEach(function (id) {
        if (!Array.isArray(qm[id])) return;
        missTried[id] = (missTried[id] || 0) + 1;
        qm[id].forEach(function (i) {
          var k = id + "#" + i;
          var a = missAgg[k] || (missAgg[k] = { quiz: id, q: i, failed: 0 });
          a.failed++;
        });
      });

      /* Verbos: aciertos/errores acumulados */
      var vs = obj(p.verbStats);
      Object.keys(vs).forEach(function (key) {
        var v = obj(vs[key]), ok = num(v.ok), bad = num(v.bad);
        if (!ok && !bad) return;
        var a = verbAgg[key] || (verbAgg[key] = { key: key, ok: 0, bad: 0, students: 0, failedBy: 0 });
        a.ok += ok; a.bad += bad; a.students++;
        if (bad > 0) a.failedBy++;
      });

      /* Testing TI */
      var ti = obj(p.tiTests);
      LEVEL_CODES.forEach(function (c) {
        if (ti[c] === undefined) return;
        tiAgg[c].tried++;
        if (num(ti[c]) >= TI_PASS) tiAgg[c].passed++;
      });
    });

    out.avgLessons = lessonSum / scope.length;
    out.avgQuizPct = quizPctN ? quizPctSum / quizPctN : null;

    /* Verbos mas dificiles: al menos 3 intentos y 2 errores, y 2+ alumnos si el grupo lo permite */
    var minStudents = scope.length >= 3 ? 2 : 1;
    out.hardVerbs = Object.keys(verbAgg).map(function (k) {
      var a = verbAgg[k];
      a.rate = a.bad / (a.ok + a.bad);
      return a;
    }).filter(function (a) {
      return (a.ok + a.bad) >= 3 && a.bad >= 2 && a.failedBy >= minStudents;
    }).sort(function (a, b) { return (b.bad - a.bad) || (b.rate - a.rate); }).slice(0, TOP_N);

    /* Quizzes con peor nota promedio (minimo 2 alumnos, o 1 si el grupo es muy chico) */
    var minQ = scope.length >= 3 ? 2 : 1;
    out.hardQuizzes = Object.keys(quizAgg).map(function (id) {
      var a = quizAgg[id];
      return { id: id, n: a.n, avg: a.sum / a.n };
    }).filter(function (a) { return a.n >= minQ; })
      .sort(function (a, b) { return (a.avg - b.avg) || (b.n - a.n); }).slice(0, TOP_N);

    out.hardQuestions = Object.keys(missAgg).map(function (k) {
      var a = missAgg[k];
      a.tried = missTried[a.quiz];
      return a;
    }).filter(function (a) { return a.failed >= minStudents; })
      .sort(function (a, b) { return (b.failed - a.failed) || (b.failed / b.tried - a.failed / a.tried); }).slice(0, TOP_QUESTIONS);

    out.testingTi = LEVEL_CODES.map(function (c) { return tiAgg[c]; });
    out.levels = LEVEL_CODES.map(function (c) { return levelAgg[c]; });
    out.activity = lastDays(now, dayCount);

    /* Quien necesita atencion: primero los que nunca empezaron, luego los mas inactivos */
    out.attention.sort(function (a, b) {
      if (a.reason !== b.reason) return a.reason === "never" ? -1 : 1;
      return a.lastMs - b.lastMs;
    });
    out.attention = out.attention.slice(0, 10);
    return out;
  }

  function lastDays(now, dayCount) {
    var list = [];
    for (var i = ACTIVITY_DAYS - 1; i >= 0; i--) {
      var key = localDay(now - i * DAY_MS);
      list.push({ day: key, count: dayCount[key] || 0 });
    }
    return list;
  }

  /* ---------------- Render ---------------- */
  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c];
    });
  }
  function pct(n) { return Math.round(n) + "%"; }
  function prettyQuiz(id) {
    return String(id).replace(/[-_]+/g, " ").replace(/\b[a-z]/g, function (c) { return c.toUpperCase(); });
  }
  function prettyVerb(key) {
    var parts = String(key).split("|");
    return { base: parts[0], form: parts[1] === "pp" ? "past participle" : "past simple" };
  }
  function sinceLabel(ms, now) {
    if (!ms) return "No activity yet";
    var days = Math.floor((now - ms) / DAY_MS);
    if (days <= 0) return "Today";
    if (days === 1) return "Yesterday";
    return days + " days ago";
  }
  function bar(valuePct, tone) {
    var w = Math.max(0, Math.min(100, valuePct));
    return '<span class="ins-bar"><span class="ins-bar-fill ins-tone-' + tone + '" style="width:' + w.toFixed(0) + '%"></span></span>';
  }
  /* Iconos de las tarjetas (trazo, 24x24) */
  var INS_ICON = {
    quiz: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.6 2.2c-.7.4-1.1 1-1.1 1.8"/><path d="M12 17h.01"/></svg>',
    verbs: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m17 2 4 4-4 4"/><path d="M3 11v-1a4 4 0 0 1 4-4h14"/><path d="m7 22-4-4 4-4"/><path d="M21 13v1a4 4 0 0 1-4 4H3"/></svg>',
    score: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/></svg>',
    check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="m16 11 2 2 4-4"/></svg>',
    levels: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m12 3 9 5-9 5-9-5 9-5z"/><path d="m3 13 9 5 9-5"/></svg>',
    chart: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 3v18h18"/><path d="M7 15v3"/><path d="M12 9v9"/><path d="M17 5v13"/></svg>',
    users: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.9"/><path d="M16 3.1a4 4 0 0 1 0 7.8"/></svg>',
    pulse: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 12h4l3-8 4 16 3-8h4"/></svg>',
    book: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20V3H6.5A2.5 2.5 0 0 0 4 5.5v14z"/><path d="M4 19.5A2.5 2.5 0 0 0 6.5 22H20v-5"/></svg>',
    trophy: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 21h8M12 17v4"/><path d="M7 4h10v5a5 5 0 0 1-10 0V4z"/><path d="M17 5h3v2a3 3 0 0 1-3 3M7 5H4v2a3 3 0 0 0 3 3"/></svg>'
  };
  /* tone = color de la tarjeta (bad, verbs, quiz, attn, levels, activity); icon = clave de INS_ICON */
  function card(title, hint, body, tone, icon) {
    return '<section class="ins-card ins-c-' + (tone || "levels") + '"><header class="ins-card-head"><span class="ins-card-ico" aria-hidden="true">' + (INS_ICON[icon] || INS_ICON.chart) + '</span>' +
      '<div class="ins-card-text"><h3 class="ins-card-title">' + title + '</h3>' +
      (hint ? '<p class="ins-card-hint">' + hint + '</p>' : "") + '</div></header>' + body + '</section>';
  }
  function empty(msg) { return '<p class="ins-empty">' + msg + '</p>'; }

  /* "Assign as homework": de un id de quiz saca que se asigna. "lesson:A1-0" es la leccion A1-0; "review-A1" (repaso de nivel) no se asigna. */
  function assignTarget(id) {
    var m = /^lesson:([A-Z]\d-\d+)$/.exec(String(id));
    if (m) return { kind: "lesson", ref: m[1] };
    if (/^review-/.test(String(id)) || !id) return null;
    return { kind: "quiz", ref: String(id) };
  }
  /* Verbos (sin repetir) de la lista de mas fallados; maximo 8 = una ronda, y 80 caracteres (regla de ref) */
  function hardVerbRef(list) {
    var out = [];
    arr(list).forEach(function (v) {
      var base = String(v.key).split("|")[0];
      if (out.indexOf(base) === -1 && out.length < 8 && out.concat(base).join(",").length <= 80) out.push(base);
    });
    return out.join(",");
  }
  function assignBtn(id, label) {
    var t = assignTarget(id);
    if (!t) return "";
    return '<button type="button" class="btn-mini ins-assign" data-ins-assign="' + t.kind + '" data-ref="' + esc(t.ref) +
      '" data-note="' + esc(("Review: " + label).slice(0, 190)) + '">Assign as homework</button>';
  }

  /* Texto y respuesta de una pregunta, sacados del contenido del curso (ya es HTML propio de la app) */
  function questionInfo(quizId, i) {
    var G = root && root.GRAMMAR_CONTENT, found = null;
    var les = /^lesson:([A-Z]\d)-(\d+)$/.exec(quizId);
    if (les) {
      var lesson = arr(obj(root && root.LESSONS)[les[1]])[+les[2]];
      var lq = lesson && arr(lesson.quiz)[i];
      if (lq) found = {
        label: les[1] + " · Lesson " + (+les[2] + 1) + " · " + lesson.title,
        text: lq.q || lq.instructions || "Match the concepts.",
        answer: lq.type === "fill" ? lq.answer[0] : lq.options ? lq.options[lq.correct] : ""
      };
    }
    Object.keys(G || {}).some(function (slug) {
      var t = G[slug];
      return arr(t && t.practice).some(function (quiz) {
        if (quiz.id !== quizId) return false;
        var label = (t.label || slug) + " · " + (quiz.title || quiz.id);
        if (quiz.type === "mc") {
          var q = arr(quiz.questions)[i];
          if (q) found = { label: label, text: q.text, answer: q.options[q.correct] };
        } else {
          var it = arr(quiz.items)[i];
          if (it) found = {
            label: label,
            text: it.text + " ⇒ " + (it.prefix || "") + " ____ " + (it.suffix || ""),
            answer: (it.article ? it.article[0] + " / " : "") + it.answers[0]
          };
        }
        return true;
      });
    });
    var strip = function (s) { return String(s).replace(/<\/?[a-z][^>]*>/gi, ""); };
    return found ? { label: strip(found.label), text: strip(found.text), answer: strip(found.answer) }
      : { label: esc(prettyQuiz(quizId)), text: "Question " + (i + 1), answer: "" };
  }

  function renderHtml(r, now) {
    var kpis =
      '<div class="ins-kpis">' +
      kpi(r.total, "Active students", "users", "In this view", r.total ? 1 : null) +
      kpi(r.activeThisWeek + (r.total ? ' <small>/ ' + r.total + '</small>' : ""), "Active in the last 7 days", "pulse", r.total ? pct((r.activeThisWeek / r.total) * 100) + " of the class" : "No students yet", r.total ? r.activeThisWeek / r.total : null) +
      kpi(r.avgLessons.toFixed(1), "Avg. lessons completed", "book", "Per student", null) +
      kpi(r.avgQuizPct === null ? "—" : pct(r.avgQuizPct), "Avg. best quiz score", "trophy", r.avgQuizPct === null ? "No quiz results yet" : "Across graded quizzes", r.avgQuizPct === null ? null : Math.max(0, Math.min(1, r.avgQuizPct / 100))) +
      '</div>';

    var verbs = r.hardVerbs.length ? '<ol class="ins-list">' + r.hardVerbs.map(function (v) {
      var pv = prettyVerb(v.key), rate = v.rate * 100;
      return '<li><span class="ins-list-main"><strong>' + esc(pv.base) + '</strong> <small>' + pv.form + '</small></span>' +
        bar(rate, rate >= 50 ? "bad" : "mid") +
        '<span class="ins-list-num">' + v.bad + ' misses · ' + v.failedBy + ' student' + (v.failedBy === 1 ? "" : "s") + '</span></li>';
    }).join("") + '</ol>' +
      '<div class="ins-q-actions"><button type="button" class="btn-mini ins-assign" data-ins-assign="verbs" data-ref="' + esc(hardVerbRef(r.hardVerbs)) +
      '" data-note="The verbs our group misses most.">Assign these verbs as homework</button></div>' : empty("Not enough verb practice yet. Needs a few answers from the group.");

    var quizzes = r.hardQuizzes.length ? '<ol class="ins-list">' + r.hardQuizzes.map(function (q) {
      return '<li><span class="ins-list-main"><strong>' + esc(prettyQuiz(q.id)) + '</strong></span>' +
        bar(q.avg, q.avg < 60 ? "bad" : q.avg < 80 ? "mid" : "good") +
        '<span class="ins-list-num">' + pct(q.avg) + ' · ' + q.n + ' student' + (q.n === 1 ? "" : "s") + '</span>' + assignBtn(q.id, prettyQuiz(q.id)) + '</li>';
    }).join("") + '</ol>' : empty("No grammar quiz results yet.");

    var questions = r.hardQuestions.length ? '<ol class="ins-list ins-questions">' + r.hardQuestions.map(function (m) {
      var info = questionInfo(m.quiz, m.q);
      return '<li><p class="ins-q-text">' + info.text + '</p>' +
        '<p class="ins-q-meta">' + info.label + (info.answer ? ' · Answer: <strong>' + info.answer + '</strong>' : "") + '</p>' +
        '<div class="ins-q-stat">' + bar((m.failed / m.tried) * 100, m.failed / m.tried >= 0.5 ? "bad" : "mid") +
        '<span class="ins-list-num">' + m.failed + ' of ' + m.tried + ' student' + (m.tried === 1 ? "" : "s") + ' missed it</span></div>' +
        (assignBtn(m.quiz, info.label) ? '<div class="ins-q-actions">' + assignBtn(m.quiz, info.label) + '</div>' : "") + '</li>';
    }).join("") + '</ol>' : empty("No data yet. It fills up as students take lesson and grammar quizzes from now on.");

    var maxLv = 0;
    r.levels.forEach(function (l) { if (l.students > maxLv) maxLv = l.students; });
    var levels = '<ul class="ins-list ins-list-plain">' + r.levels.map(function (l, i) {
      return '<li><span class="ins-list-main"><strong>' + l.code + '</strong></span>' +
        bar(r.total ? (l.students / r.total) * 100 : 0, "good") +
        '<span class="ins-list-num">' + l.students + ' with lessons</span></li>';
    }).join("") + '</ul>';

    var maxAct = 1;
    r.activity.forEach(function (a) { if (a.count > maxAct) maxAct = a.count; });
    var chart = '<div class="ins-chart" role="img" aria-label="Students active per day, last ' + r.activity.length + ' days">' +
      r.activity.map(function (a) {
        var h = a.count ? Math.max(6, (a.count / maxAct) * 100) : 2;
        var dd = a.day.slice(8);
        return '<div class="ins-col" title="' + a.day + ': ' + a.count + ' student' + (a.count === 1 ? "" : "s") + '">' +
          '<span class="ins-col-num">' + (a.count || "") + '</span>' +
          '<span class="ins-col-bar" style="height:' + h.toFixed(0) + '%"></span>' +
          '<span class="ins-col-day">' + dd + '</span></div>';
      }).join("") + '</div>';

    var attn = r.attention.length ? '<ul class="ins-attn">' + r.attention.map(function (a) {
      return '<li><span class="ins-attn-av" aria-hidden="true">' + esc(String(a.name || "?").trim().charAt(0).toUpperCase() || "?") + '</span><span class="ins-attn-name">' + esc(a.name) + (a.group ? ' <small>' + esc(a.group) + '</small>' : "") + '</span>' +
        '<span class="ins-chip ins-chip-' + (a.reason === "never" ? "never" : "idle") + '">' +
        (a.reason === "never" ? "Never started" : sinceLabel(a.lastMs, now)) + '</span></li>';
    }).join("") + '</ul>' + (r.attentionTotal > r.attention.length
      ? '<p class="ins-card-hint">Showing 10 of ' + r.attentionTotal + '. The full list is in the Students tab (filter: Inactive).</p>' : "")
      : empty("Everyone has been active this week. 🎉");

    return kpis +
      card("Questions to review in class", "The " + TOP_QUESTIONS + " lesson and grammar quiz questions most students got wrong.", questions, "bad", "quiz") +
      '<div class="ins-grid">' +
      card("Verbs the group misses most", "Past simple and past participle drills, from every student's practice history.", verbs, "verbs", "verbs") +
      card("Grammar quizzes with the lowest scores", "Average of each student's best score, so real first-try results are usually lower.", quizzes, "quiz", "score") +
      card("Students to check in with", "No activity in 7+ days, or never started.", attn, "attn", "check") +
      card("Progress by level", "Students with at least one lesson done at each level.", levels, "levels", "levels") +
      '</div>' +
      card("Daily activity, last " + r.activity.length + " days", "How many students were active each day.", chart, "activity", "chart");
  }
  function kpi(value, label, icon, note, ratio) {
    return '<div class="admin-stat-card"><span class="asc-ico" aria-hidden="true">' + (INS_ICON[icon] || "") + '</span><span class="admin-stat-num">' + value + '</span><span class="admin-stat-label">' + label + '</span>' +
      '<span class="asc-note">' + (note || "") + '</span>' +
      (ratio === null || ratio === undefined ? "" : '<i class="asc-meter" aria-hidden="true"><b style="--r:' + ratio.toFixed(2) + '"></b></i>') + '</div>';
  }

  /* ---------------- Conexion con el panel ---------------- */
  var students = [];
  var hooks = {};
  function groupsOf(list) {
    var set = {};
    list.forEach(function (s) { var g = ((s.data || {}).grupo || "").trim(); if (g) set[g] = true; });
    return Object.keys(set).sort();
  }
  function render() {
    var host = root.document && root.document.getElementById("insights-body");
    if (!host) return;
    init(); // por si el DOM aun no estaba listo cuando cargo el script
    var sel = root.document.getElementById("insights-group");
    var current = sel ? sel.value : "";
    if (sel) {
      var html = '<option value="">All groups</option><option value="__none__">Unassigned</option>';
      groupsOf(students).forEach(function (g) { html += '<option value="' + esc(g) + '">' + esc(g) + '</option>'; });
      sel.innerHTML = html;
      var ok = false;
      for (var i = 0; i < sel.options.length; i++) if (sel.options[i].value === current) ok = true;
      sel.value = ok ? current : "";
    }
    var now = Date.now();
    var r = computeInsights(students, { group: sel ? sel.value : "", now: now, lastActivityMs: hooks.lastActivityMs });
    host.innerHTML = r.total || students.length
      ? renderHtml(r, now)
      : empty("No students registered yet.");
    var scope = root.document.getElementById("ins-scope");
    if (scope) {
      var gv = sel ? sel.value : "";
      scope.textContent = "Viewing " + (gv === "__none__" ? "students without a group" : gv ? "group " + gv : "all groups") + " · " + r.total + " student" + (r.total === 1 ? "" : "s");
    }
    if (root.__UTN_HOMEWORK__) root.__UTN_HOMEWORK__.render(sel ? sel.value : "", students);
  }
  function setStudents(list, h) {
    students = arr(list);
    hooks = h || {};
    render();
  }
  function assignMsg(text, bad) {
    var el = root.document.getElementById("ins-assign-msg");
    if (el) { el.textContent = text || ""; el.className = "hw-msg ins-assign-msg" + (bad ? " hw-msg-bad" : ""); }
  }
  function onAssignClick(e) {
    var b = e.target.closest && e.target.closest("[data-ins-assign]");
    if (!b) return;
    var sel = root.document.getElementById("insights-group");
    var group = sel ? sel.value : "";
    if (!group || group === "__none__") { assignMsg("Pick a group in the filter above first, then press Assign as homework again.", true); return; }
    var hw = root.__UTN_HOMEWORK__;
    var ok = !!(hw && hw.prefill && hw.prefill({ kind: b.getAttribute("data-ins-assign"), ref: b.getAttribute("data-ref"), note: b.getAttribute("data-note") }));
    assignMsg(ok ? "Homework form filled in. Pick a due date and press Assign." : "That item can't be assigned from here. Pick it in the homework form instead.", !ok);
  }
  function init() {
    var sel = root.document && root.document.getElementById("insights-group");
    if (sel && !sel.dataset.bound) { sel.dataset.bound = "1"; sel.addEventListener("change", render); }
    var body = root.document && root.document.getElementById("insights-body");
    if (body && !body.dataset.bound) { body.dataset.bound = "1"; body.addEventListener("click", onAssignClick); }
  }

  var api = { computeInsights: computeInsights, setStudents: setStudents, render: render, init: init, TI_PASS: TI_PASS, assignTarget: assignTarget, hardVerbRef: hardVerbRef };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  if (root) {
    root.__UTN_INSIGHTS__ = api;
    if (root.document) {
      if (root.document.readyState === "loading") root.document.addEventListener("DOMContentLoaded", init);
      else init();
    }
  }
})(typeof window !== "undefined" ? window : null);
