/* mistakes-review.js — "My Mistakes": repaso espaciado de las preguntas que el alumno ha fallado
   en los quizzes de lecciones y de gramatica (opcion multiple y completar).
   - Reutiliza la idea de cajas de Leitner del Repaso de verbos (verb-stats.js): acierto = sube de caja y vuelve
     mas tarde (1, 3, 7, 14, 30 dias); error = caja 0 y vuelve hoy.
   - Guarda en state.qReview (viaja a Firestore con el resto del progreso):
       { "L|A1-0|3": { ok, bad, box, due, last }, "G|nouns-quiz-3|1": {...}, _meta: { day, xpSessions, sessions } }
     L = pregunta de leccion (nivel-leccion|indice), G = de gramatica (id del quiz|indice).
   - Se alimenta solo: envuelve recordQuizMiss() (rewards.js), que ya se llama al terminar cada quiz, y la primera vez
     siembra las preguntas que el alumno ya habia fallado (state.quizMiss).
   - La tarjeta aparece en Juegos > Review; la sesion es una pantalla propia. Da XP como el Repaso de verbos.
   Todo en try/catch: si algo falla, los quizzes y el Repaso de verbos siguen igual. */
(function () {
  "use strict";
  try {
    var BOX_DAYS = [0, 1, 3, 7, 14, 30], MASTERED = 3, SESSION_SIZE = 8, XP_SESSIONS_PER_DAY = 2, XP_PERFECT_BONUS = 3;
    var tries = 0, wired = false;

    function ready() {
      return typeof state !== "undefined" && typeof LESSONS !== "undefined" && typeof recordQuizMiss === "function" &&
             typeof localDayKey === "function" && typeof saveProgress === "function";
    }
    function boot() {
      if (!ready()) { if (++tries < 80) setTimeout(boot, 250); return; }
      if (wired) return; wired = true;
      wrap();
      mountCard();
      window.addEventListener("utn:state-reloaded", function () { renderCard(); });
    }

    /* ---------------- datos ---------------- */
    function store() {
      if (!state.qReview || typeof state.qReview !== "object" || Array.isArray(state.qReview)) state.qReview = {};
      return state.qReview;
    }
    function meta() { var s = store(); if (!s._meta || typeof s._meta !== "object") s._meta = { day: null, xpSessions: 0, sessions: 0 }; return s._meta; }
    function today() { return localDayKey(); }
    function plus(day, n) { var d = new Date(day + "T00:00:00"); d.setDate(d.getDate() + n); return localDayKey(d); }
    function normAnswer(s) {
      return String(s).trim().toLowerCase().replace(/[\u2018\u2019]/g, "'").replace(/\s+/g, " ").replace(/[.!?,;:]+$/, "");
    }
    function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }

    var gIdx = null;
    function grammarIndex() {
      if (gIdx) return gIdx;
      if (typeof GRAMMAR_CONTENT === "undefined") return null;
      var idx = {};
      Object.keys(GRAMMAR_CONTENT).forEach(function (slug) {
        var t = GRAMMAR_CONTENT[slug];
        (t && t.practice || []).forEach(function (z) { if (z && z.id && z.questions) idx[z.id] = { slug: slug, topic: t, quiz: z }; });
      });
      if (Object.keys(idx).length) gIdx = idx;
      return gIdx;
    }

    /* Convierte "lesson:A1-0" o "nouns-quiz-3" en { p, ref, total } (o null si no se puede repasar) */
    function quizInfo(quizId) {
      var m = /^lesson:([A-C][12])-(\d+)$/.exec(String(quizId));
      if (m) {
        var les = (LESSONS[m[1]] || [])[+m[2]];
        return les && les.quiz ? { p: "L", ref: m[1] + "-" + m[2], total: les.quiz.length } : null;
      }
      var g = grammarIndex(), hit = g && g[quizId];
      return hit ? { p: "G", ref: quizId, total: hit.quiz.questions.length } : null;
    }

    /* Una ficha lista para preguntar, o null (tipo no soportado, contenido que ya no existe, gramatica aun sin cargar) */
    function resolve(key) {
      var p = String(key).split("|");
      if (p.length !== 3) return null;
      var qi = +p[2];
      if (p[0] === "L") {
        var m = /^([A-C][12])-(\d+)$/.exec(p[1]);
        var les = m && (LESSONS[m[1]] || [])[+m[2]];
        var q = les && les.quiz && les.quiz[qi];
        if (!q) return null;
        var type = q.type || "mcq";
        if (type === "mcq" && q.options) return { key: key, kind: "mcq", text: q.q, options: q.options, correct: q.correct, explain: q.explain || "", tag: m[1] + " · " + les.title };
        if (type === "fill" && q.answer) return { key: key, kind: "fill", text: q.q, answers: q.answer, explain: q.explain || "", tag: m[1] + " · " + les.title };
        return null;
      }
      if (p[0] === "G") {
        var g = grammarIndex(), hit = g && g[p[1]];
        var gq = hit && hit.quiz.questions[qi];
        if (!gq || !gq.options) return null;
        return { key: key, kind: "mcq", text: gq.text || gq.q, options: gq.options, correct: gq.correct, explain: gq.explain || "",
                 tag: (hit.topic.label || hit.slug) + " · " + (hit.quiz.short || hit.quiz.title || "Quiz") };
      }
      return null;
    }
    function supported(info, i) {
      if (info.p === "L") {
        var m = /^([A-C][12])-(\d+)$/.exec(info.ref), q = LESSONS[m[1]][+m[2]].quiz[i], t = q && (q.type || "mcq");
        return t === "mcq" || t === "fill";
      }
      return true;
    }

    /* ---------------- registro (cajas de Leitner) ---------------- */
    function grade(e, ok) {
      var t = today();
      if (ok) { e.ok += 1; e.box = Math.min((e.box || 0) + 1, BOX_DAYS.length - 1); e.due = plus(t, BOX_DAYS[e.box]); }
      else { e.bad += 1; e.box = 0; e.due = t; }
      e.last = t;
    }
    function ensure(key) { var st = store(); return st[key] || (st[key] = { ok: 0, bad: 0, box: 0, due: today(), last: today() }); }

    /* Se llama al terminar un quiz: missed = indices fallados en ese intento (el resto, respondido bien) */
    function recordAttempt(quizId, missed) {
      var info = quizInfo(quizId);
      if (!info) return;
      var st = store();
      for (var i = 0; i < info.total; i++) {
        if (!supported(info, i)) continue;
        var key = info.p + "|" + info.ref + "|" + i;
        if (missed.indexOf(i) !== -1) grade(ensure(key), false);
        else if (st[key]) grade(st[key], true);
      }
    }

    /* Primera vez: las preguntas que el alumno ya habia fallado antes de que existiera este repaso */
    function seed() {
      var qm = state.quizMiss, st = store(), added = 0;
      if (!qm || typeof qm !== "object") return 0;
      Object.keys(qm).forEach(function (quizId) {
        var info = quizInfo(quizId);
        if (!info) return;
        (qm[quizId] || []).forEach(function (i) {
          if (typeof i !== "number" || i < 0 || i >= info.total || !supported(info, i)) return;
          var key = info.p + "|" + info.ref + "|" + i;
          if (!st[key]) { st[key] = { ok: 0, bad: 1, box: 0, due: today(), last: today() }; added++; }
        });
      });
      return added;
    }

    function items() {
      var st = store();
      return Object.keys(st).filter(function (k) { return k.charAt(0) !== "_"; }).map(function (k) {
        return { key: k, e: st[k] };
      }).filter(function (x) { return !!resolve(x.key); });
    }
    function cmp(a, b) { return (a.e.box - b.e.box) || (b.e.bad - a.e.bad) || (a.e.due < b.e.due ? -1 : a.e.due > b.e.due ? 1 : 0); }
    function stats() {
      var list = items(), t = today();
      return {
        total: list.length,
        due: list.filter(function (x) { return x.e.due <= t && x.e.box < BOX_DAYS.length; }).length,
        learning: list.filter(function (x) { return x.e.box < MASTERED; }).length,
        mastered: list.filter(function (x) { return x.e.box >= MASTERED; }).length,
        next: list.filter(function (x) { return x.e.due > t; }).map(function (x) { return x.e.due; }).sort()[0] || null
      };
    }

    /* Envuelve recordQuizMiss (rewards.js) para alimentar el repaso sin tocar lecciones ni gramatica */
    function wrap() {
      var orig = window.recordQuizMiss;
      window.recordQuizMiss = function (quizId, missed) {
        var r = orig.apply(this, arguments);
        try { recordAttempt(quizId, Array.isArray(missed) ? missed : []); } catch (e) {}
        return r;
      };
    }

    /* ---------------- tarjeta en Juegos > Review ---------------- */
    var ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/><path d="M12 7v5l3 2"/></svg>';
    function $(id) { return document.getElementById(id); }
    function plural(n, w) { return n + " " + w + (n === 1 ? "" : "s"); }

    function mountCard() {
      var host = $("view-repaso");
      if (!host) { if (++tries < 160) setTimeout(mountCard, 300); return; }
      if ($("mr-card")) return;
      var card = document.createElement("div");
      card.className = "vr-panel mr-card"; card.id = "mr-card";
      card.innerHTML =
        '<div class="mr-head"><span class="mr-ico">' + ICON + '</span><div><p class="eyebrow">Spaced practice</p><h3 class="mr-title">My Mistakes</h3></div></div>' +
        '<p class="mr-lead" id="mr-lead"></p>' +
        '<div class="mr-chips" id="mr-chips"></div>' +
        '<div class="vr-actions"><button type="button" class="btn btn-primary" id="mr-start"></button></div>';
      host.appendChild(card);
      $("mr-start").addEventListener("click", function () { openSession(); });
      /* cada vez que se abre la vista Review */
      if (typeof window.initVerbReviewView === "function") {
        var orig = window.initVerbReviewView;
        window.initVerbReviewView = function () { var r = orig.apply(this, arguments); try { renderCard(true); } catch (e) {} return r; };
      }
      renderCard(true);
    }

    function renderCard(loadGrammar) {
      var card = $("mr-card");
      if (!card) return;
      if (loadGrammar && typeof window.utnNeed === "function") window.utnNeed("grammar", function () { gIdx = null; renderCard(false); });
      seed();
      var s = stats(), lead = $("mr-lead"), btn = $("mr-start"), chips = $("mr-chips");
      chips.innerHTML =
        '<span class="mr-chip due"><b>' + s.due + "</b><small>to review</small></span>" +
        '<span class="mr-chip"><b>' + s.learning + "</b><small>learning</small></span>" +
        '<span class="mr-chip ok"><b>' + s.mastered + "</b><small>mastered</small></span>";
      if (!s.total) {
        lead.textContent = "No mistakes yet. When you miss a question in a lesson or grammar quiz, it will show up here so you can practice it again.";
        btn.textContent = "Nothing to review"; btn.disabled = true; chips.hidden = true;
      } else if (s.due) {
        lead.textContent = "Questions you missed come back here at the right time: right answers later, wrong ones sooner.";
        btn.textContent = "Review " + plural(Math.min(s.due, SESSION_SIZE), "question"); btn.disabled = false; chips.hidden = false;
      } else {
        lead.textContent = "You're all caught up!" + (s.next ? " Your next questions are ready " + whenText(s.next) + "." : "") + " You can still practice the trickiest ones.";
        btn.textContent = "Practice anyway"; btn.disabled = !s.learning; chips.hidden = false;
      }
    }
    function whenText(day) {
      var diff = Math.round((new Date(day + "T00:00:00") - new Date(today() + "T00:00:00")) / 86400000);
      return diff <= 1 ? "tomorrow" : "in " + diff + " days";
    }

    /* ---------------- sesion ---------------- */
    var sess = null, overlay = null;
    function hap(kind) { try { if (window.UTNHaptics && window.UTNHaptics[kind]) window.UTNHaptics[kind](); } catch (e) {} }
    function snd(name) { try { if (window.UTNSound) window.UTNSound.play(name); } catch (e) {} }

    function ensureOverlay() {
      if (overlay) return overlay;
      overlay = document.createElement("div");
      overlay.className = "mr-overlay"; overlay.id = "mr-overlay"; overlay.hidden = true;
      overlay.setAttribute("role", "dialog"); overlay.setAttribute("aria-modal", "true"); overlay.setAttribute("aria-label", "Review my mistakes");
      overlay.innerHTML =
        '<div class="mr-sheet">' +
          '<div class="mr-top"><button type="button" class="mr-x" id="mr-x" aria-label="Close review"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg></button>' +
          '<div class="mr-segs" id="mr-segs" aria-hidden="true"></div><span class="mr-count" id="mr-count"></span></div>' +
          '<div class="mr-body" id="mr-body"></div>' +
          '<div class="mr-foot" id="mr-foot"></div>' +
        "</div>";
      document.body.appendChild(overlay);
      $("mr-x").addEventListener("click", closeSession);
      overlay.addEventListener("click", function (e) { if (e.target === overlay) closeSession(); });
      document.addEventListener("keydown", function (e) { if (e.key === "Escape" && overlay && !overlay.hidden) closeSession(); });
      return overlay;
    }

    function openSession() {
      var go = function () {
        gIdx = null;
        seed();
        var t = today(), list = items();
        var dueList = list.filter(function (x) { return x.e.due <= t; }).sort(cmp);
        var practice = !dueList.length;
        var pool = practice ? list.filter(function (x) { return x.e.box < MASTERED; }).sort(function (a, b) { return (b.e.bad - a.e.bad) || cmp(a, b); }) : dueList;
        var qs = pool.slice(0, SESSION_SIZE).map(function (x) { return resolve(x.key); }).filter(Boolean);
        if (!qs.length) { renderCard(false); return; }
        sess = { qs: shuffle(qs), idx: 0, correct: 0, misses: [], answered: false, practice: practice };
        ensureOverlay().hidden = false;
        document.body.classList.add("mr-open");
        renderQuestion();
        hap("tap");
      };
      if (typeof window.utnNeed === "function") window.utnNeed("grammar", go); else go();
    }
    function closeSession() {
      if (overlay) overlay.hidden = true;
      document.body.classList.remove("mr-open");
      sess = null;
      renderCard(false);
    }

    function segs() {
      $("mr-segs").innerHTML = sess.qs.map(function (q, i) {
        var cls = i < sess.idx ? (sess.res && sess.res[i] === false ? "bad" : "ok") : (i === sess.idx ? "now" : "");
        return '<i class="' + cls + '"></i>';
      }).join("");
      $("mr-count").textContent = (Math.min(sess.idx + 1, sess.qs.length)) + " / " + sess.qs.length;
    }

    function renderQuestion() {
      var q = sess.qs[sess.idx]; sess.answered = false;
      if (!sess.res) sess.res = [];
      segs();
      var body = $("mr-body"), foot = $("mr-foot");
      foot.innerHTML = "";
      var head = '<p class="mr-tag">' + (sess.practice ? "Extra practice · " : "") + q.tag + '</p><p class="mr-q">' + q.text + "</p>";
      if (q.kind === "mcq") {
        var order = shuffle(q.options.map(function (o, i) { return i; }));
        body.innerHTML = head + '<div class="mr-opts">' + order.map(function (oi, n) {
          return '<button type="button" class="mr-opt" data-oi="' + oi + '"><span class="mr-let">' + String.fromCharCode(65 + n) + "</span><span>" + q.options[oi] + "</span></button>";
        }).join("") + "</div>";
        Array.prototype.forEach.call(body.querySelectorAll(".mr-opt"), function (b) {
          b.addEventListener("click", function () { if (sess.answered) return; answer(+b.dataset.oi === q.correct, b, q); });
        });
      } else {
        body.innerHTML = head + '<div class="mr-fill"><input type="text" class="mr-input" id="mr-input" autocomplete="off" autocapitalize="none" spellcheck="false" placeholder="Type your answer">' +
          '<button type="button" class="btn btn-primary" id="mr-check">Check</button></div>';
        var input = $("mr-input"), check = function () {
          if (sess.answered) return;
          var v = normAnswer(input.value);
          if (!v) { input.focus(); return; }
          answer(q.answers.some(function (a) { return normAnswer(a) === v; }), input, q);
        };
        $("mr-check").addEventListener("click", check);
        input.addEventListener("keydown", function (e) { if (e.key === "Enter") check(); });
        setTimeout(function () { try { input.focus({ preventScroll: true }); } catch (e) {} }, 250);
      }
      body.classList.remove("mr-in"); void body.offsetWidth; body.classList.add("mr-in");
      body.scrollTop = 0;
    }

    function answer(ok, el, q) {
      sess.answered = true;
      sess.res[sess.idx] = ok;
      grade(ensure(q.key), ok);
      if (ok) sess.correct++; else sess.misses.push(q);
      var body = $("mr-body");
      if (q.kind === "mcq") {
        Array.prototype.forEach.call(body.querySelectorAll(".mr-opt"), function (b) {
          b.disabled = true;
          if (+b.dataset.oi === q.correct) b.classList.add("correct");
          else if (b === el) b.classList.add("incorrect");
        });
      } else {
        el.disabled = true; el.classList.add(ok ? "correct" : "incorrect"); $("mr-check").disabled = true;
      }
      var answerText = q.kind === "mcq" ? q.options[q.correct] : q.answers[0];
      var last = sess.idx === sess.qs.length - 1;
      $("mr-foot").innerHTML =
        '<div class="mr-fb ' + (ok ? "ok" : "bad") + '"><b>' + (ok ? "Correct!" : "Almost! The answer: " + answerText + ".") + "</b>" + (q.explain ? "<span>" + q.explain + "</span>" : "") + "</div>" +
        '<button type="button" class="btn btn-primary mr-next" id="mr-next">' + (last ? "Finish" : "Next") + "</button>";
      $("mr-next").addEventListener("click", next);
      setTimeout(function () { try { $("mr-next").focus({ preventScroll: true }); } catch (e) {} }, 60);
      hap(ok ? "tap" : "warn");
      snd(ok ? "good" : "bad");
      saveProgress(state);
      segs();
      var foot = $("mr-foot"); foot.classList.remove("mr-pop"); void foot.offsetWidth; foot.classList.add("mr-pop");
    }

    function next() {
      if (!sess || !sess.answered) return;
      sess.idx++;
      if (sess.idx >= sess.qs.length) finish(); else renderQuestion();
    }

    function finish() {
      var total = sess.qs.length, perfect = sess.correct === total, t = today();
      var mt = meta();
      if (mt.day !== t) { mt.day = t; mt.xpSessions = 0; }
      var earnsXp = mt.xpSessions < XP_SESSIONS_PER_DAY;
      var xp = earnsXp ? sess.correct + (perfect ? XP_PERFECT_BONUS : 0) : 0;
      var prevXp = state.skillsXP || 0;
      mt.sessions = (mt.sessions || 0) + 1;
      if (earnsXp) { mt.xpSessions += 1; state.skillsXP = prevXp + xp; }
      saveProgress(state);
      if (typeof recordDailyActivity === "function") recordDailyActivity("mistakes-review");
      if (perfect && xp > 0 && typeof queueReward === "function") {      // el XP normal ya se ve en la pantalla de resultados
        queueReward({ kind: "perfect", icon: "star", confetti: true,
          title: "Perfect round! +" + xp + " XP", text: sess.correct + " of " + total + " questions fixed." });
      }
      if (typeof checkRewards === "function") checkRewards(prevXp);

      var msg = perfect ? "Flawless. Those mistakes are turning into strengths."
        : sess.correct >= total - 2 ? "Very good. A couple of questions will come back soon."
        : "Good practice. The ones you missed will come back sooner.";
      var xpLine = xp > 0 ? "+" + xp + " XP earned" : "You already earned XP from " + XP_SESSIONS_PER_DAY + " rounds today. It still strengthens your answers.";
      var s = stats();
      var again = s.due > 0 && !sess.practice;
      $("mr-segs").innerHTML = ""; $("mr-count").textContent = "";
      $("mr-body").innerHTML =
        '<div class="mr-result"><p class="mr-score"><b>' + sess.correct + "</b> / " + total + "</p>" +
        '<p class="mr-msg">' + msg + '</p><p class="mr-xp' + (xp > 0 ? " on" : "") + '">' + xpLine + "</p></div>" +
        (sess.misses.length ? '<div class="mr-tricky"><p class="mr-tag">Still tricky</p><ul>' + sess.misses.map(function (q) {
          return "<li>" + q.text + "<em>" + (q.kind === "mcq" ? q.options[q.correct] : q.answers[0]) + "</em></li>"; }).join("") + "</ul></div>" : "");
      $("mr-foot").innerHTML = (again ? '<button type="button" class="btn btn-primary" id="mr-again">Another round (' + Math.min(s.due, SESSION_SIZE) + ")</button>" : "") +
        '<button type="button" class="btn ' + (again ? "btn-ghost-light mr-ghost" : "btn-primary") + '" id="mr-done">Done</button>';
      if (again) $("mr-again").addEventListener("click", function () { sess = null; openSession(); });
      $("mr-done").addEventListener("click", closeSession);
      hap(perfect ? "success" : "tap");
      if (typeof renderHomeExtras === "function") { try { renderHomeExtras(); } catch (e) {} }
    }

    window.UTNMistakes = { stats: stats, open: openSession, recordAttempt: recordAttempt, seed: seed };
    boot();
  } catch (e) { /* si algo falla, quizzes y Repaso de verbos siguen como antes */ }
})();
