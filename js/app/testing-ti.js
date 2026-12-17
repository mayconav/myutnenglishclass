"use strict";
/* English for IT: pestana superior de ingles para TI. Se habilita al completar A1 (sello);
   dentro, los niveles A1-C2 van en orden: cada uno se abre al aprobar el anterior. */
  var TI_CODES = ["A1", "A2", "B1", "B2", "C1", "C2"];
  var tiRun = null, tiSkye = null, tiSkyeTried = false, tiVoiceToken = 0;

  /* Skye dice en voz alta lo que aparece en su globo y mueve la boca; reacciona a tus respuestas */
  function tiSkyeDo(fn) { try { if (tiSkye) fn(tiSkye); } catch (e) {} }
  function tiMountSkye() {
    if (tiSkyeTried) return; tiSkyeTried = true;
    if (typeof loadTutor3D !== "function") return;
    loadTutor3D(document.getElementById("ti-stage")).then(function (c) { tiSkye = c; });
  }
  function tiStopVoice() {
    tiVoiceToken++;
    if (typeof cancelLessonSpeech === "function") cancelLessonSpeech();
  }
  /* bubble = texto del globo; say = lo que se pronuncia en ingles (por defecto, el mismo texto) */
  function tiSay(bubble, say, done) {
    document.getElementById("ti-say").textContent = bubble;
    if (say === false) { if (done) done(); return; }
    var text = say || bubble;
    if (typeof lessonAudioAvailable === "function" && lessonAudioAvailable()) {
      tiSkyeDo(function (c) { c.talk(Math.max(900, text.length * 62)); });
      speakLessonLine(text, function () { tiSkyeDo(function (c) { c.react("happy"); }); if (done) done(); });
    } else if (done) { done(); }
  }
  function tiListenTerms(code) {
    tiStopVoice();
    var tok = tiVoiceToken, terms = TI_TESTS[code].terms;
    (function next(i) {
      if (tok !== tiVoiceToken || i >= terms.length) return;
      tiSay(terms[i][0] + " = " + terms[i][1], terms[i][0], function () { setTimeout(function () { next(i + 1); }, 400); });
    })(0);
  }

  function tiUnlocked() { return state.stamps.indexOf("A1") !== -1; }
  function tiBest(code) { return (state.tiTests && state.tiTests[code]) || 0; }
  function tiPassed(code) { return tiBest(code) >= TI_PASS; }
  function tiLevelOpen(i) { return i === 0 ? tiUnlocked() : tiPassed(TI_CODES[i - 1]); }

  function tiToast(msg) {
    var t = document.getElementById("xp-toast");
    if (!t) return;
    t.textContent = msg; t.hidden = false;
    requestAnimationFrame(function () { t.classList.add("show"); });
    setTimeout(function () { t.classList.remove("show"); }, 2400);
  }

  /* Candado en el menu (escritorio y celular) segun el progreso */
  function updateTiNav() {
    var on = true;
    document.querySelectorAll('[data-nav="testingti"]').forEach(function (a) {
      a.classList.toggle("ti-locked", !on);
      a.setAttribute("aria-disabled", on ? "false" : "true");
      a.title = on ? "" : "Pass level A1 to unlock English for IT";
    });
  }
  function tiLockedHint() { tiToast("Pass level A1 to unlock English for IT."); }

  function renderTestingTI() {
    tiStopVoice();
    document.getElementById("ti-panel").hidden = true;
    var grid = document.getElementById("ti-levels");
    grid.hidden = false; grid.innerHTML = "";
    document.getElementById("eit-home").hidden = false;
    renderEnglishIT();
    var gateItems = [];
    TI_CODES.forEach(function (code, i) {
      var t = TI_TESTS[code], open = tiLevelOpen(i), passed = tiPassed(code);
      var card = document.createElement("article");
      card.className = "gate-card" + (open ? "" : " locked") + (passed ? " passed" : "");
      card.innerHTML =
        '<div class="gate-top"><span class="gate-code">' + code + '</span>' +
        '<span class="gate-status ' + (passed ? "done" : open ? "active" : "locked") + '">' +
        (passed ? "passed " + tiBest(code) + "/6" : open ? "open" : "locked") + '</span></div>' +
        '<p class="gate-name">' + t.title + '</p><p class="gate-desc">' + t.desc + '</p>' +
        '<button type="button" class="btn btn-primary ti-open"' + (open ? "" : " disabled") + '>' +
        (passed ? "Retake" : open ? "Start" : "🔒 Locked") + '</button>';
      if (open) card.querySelector(".ti-open").addEventListener("click", function () { openTiLevel(code); });
      grid.appendChild(card);
      gateItems.push({ el: card, code: code, status: passed ? "landed" : open ? "boarding" : "closed" });
    });
    if (typeof boardingGates === "function") boardingGates("ti", gateItems);
  }

  function openTiLevel(code) {
    var t = TI_TESTS[code];
    document.getElementById("ti-levels").hidden = true;
    document.getElementById("eit-home").hidden = true;
    document.getElementById("ti-panel").hidden = false;
    document.getElementById("ti-panel-inner").innerHTML =
      '<div class="skill-panel-head"><p class="eyebrow">English for IT · Level ' + code + '</p><h3>' + t.title + '</h3>' +
      '<p>Study the key terms, then answer ' + TI_RUN_SIZE + ' questions. Pass with ' + TI_PASS + ' correct.</p></div>' +
      '<div class="exercise-card"><p class="quiz-heading">Key terms</p><ul class="ti-terms">' +
      t.terms.map(function (x) { return "<li><b>" + x[0] + "</b><span>" + x[1] + "</span></li>"; }).join("") +
      '</ul><div class="ti-actions"><button type="button" class="btn btn-primary" id="ti-listen">🔊 Listen with Skye</button><button type="button" class="btn btn-primary" id="ti-start">Start test</button></div></div>';
    document.getElementById("ti-listen").addEventListener("click", function () { tiListenTerms(code); });
    document.getElementById("ti-start").addEventListener("click", function () { startTiTest(code); });
    tiStopVoice(); tiMountSkye();
    tiSay("Level " + code + ": " + t.title + ". Tap Listen and I'll say each word.", "Level " + code + ". " + t.title + ".");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }
  document.getElementById("ti-back").addEventListener("click", renderTestingTI);

  /* Cada intento sortea TI_RUN_SIZE preguntas del banco, dando prioridad a las que no salieron en el intento anterior */
  var tiSeen = {};
  function tiPickQuestions(code) {
    var bank = shuffleCopy(TI_TESTS[code].qs), seen = tiSeen[code] || [];
    var fresh = bank.filter(function (q) { return seen.indexOf(q.q) === -1; });
    var old = bank.filter(function (q) { return seen.indexOf(q.q) !== -1; });
    var pick = fresh.concat(old).slice(0, TI_RUN_SIZE);
    tiSeen[code] = pick.map(function (q) { return q.q; });
    return pick;
  }

  /* retry = lista de preguntas falladas: modo practica (no cambia puntaje, XP ni aprobacion) */
  function startTiTest(code, retry) {
    var qs = retry
      ? retry.map(function (m) { return { q: m.q, o: shuffleCopy(m.o), a: m.a }; })
      : tiPickQuestions(code).map(function (q) {
          return { q: q.q, o: shuffleCopy(q.o), a: q.o[0] };     // la correcta es la primera del banco
        });
    tiRun = { code: code, qs: qs, i: 0, ok: 0, missed: [], practice: !!retry };
    renderTiQuestion();
  }

  function tiReviewHtml(missed) {
    if (!missed.length) return "";
    return '<div class="ti-review"><p class="quiz-heading">Review your mistakes</p><ul class="ti-review-list">' +
      missed.map(function (m) {
        return '<li><p class="ti-review-q">' + m.q + '</p>' +
          '<p class="ti-review-a bad"><span aria-hidden="true">✕</span>Your answer: ' + m.picked + '</p>' +
          '<p class="ti-review-a ok"><span aria-hidden="true">✓</span>Correct: ' + m.a + '</p></li>';
      }).join("") + '</ul></div>';
  }

  function renderTiQuestion() {
    var r = tiRun, q = r.qs[r.i], box = document.getElementById("ti-panel-inner");
    box.innerHTML =
      '<p class="eyebrow">English for IT · ' + r.code + (r.practice ? ' · Practice' : '') + ' · Question ' + (r.i + 1) + ' of ' + r.qs.length + '</p>' +
      '<div class="ti-progress" aria-hidden="true">' + r.qs.map(function (_, k) { return '<i class="' + (k < r.i ? "done" : k === r.i ? "now" : "") + '"></i>'; }).join("") + '</div>' +
      '<div class="exercise-card"><p class="ti-q">' + q.q + '</p><div class="quiz-options">' +
      q.o.map(function (o) { return '<button type="button" class="quiz-option">' + o + '</button>'; }).join("") +
      '</div><button type="button" class="quiz-retry" id="ti-hear">🔊 Hear the question</button><p class="fill-feedback" id="ti-fb" role="status"></p><button type="button" class="btn btn-primary" id="ti-next" hidden>' +
      (r.i === r.qs.length - 1 ? "See result" : "Continue") + '</button></div>';
    tiStopVoice(); tiSay(q.q);
    document.getElementById("ti-hear").addEventListener("click", function () { tiStopVoice(); tiSay(q.q); });
    box.querySelectorAll(".quiz-option").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var good = btn.textContent === q.a;
        tiStopVoice();
        tiSkyeDo(function (c) { c.react(good ? "happy" : "surprise"); });
        tiSay(good ? "Great job!" : "Not quite. The answer is: " + q.a, false);
        box.querySelectorAll(".quiz-option").forEach(function (b) {
          b.disabled = true;
          if (b.textContent === q.a) b.classList.add("correct"); else if (b === btn) b.classList.add("incorrect");
        });
        if (good) r.ok++; else r.missed.push({ q: q.q, o: q.o, a: q.a, picked: btn.textContent });
        var fb = document.getElementById("ti-fb");
        fb.textContent = good ? "Correct!" : "Correct answer: " + q.a;
        fb.className = "fill-feedback " + (good ? "ok" : "bad");
        document.getElementById("ti-next").hidden = false;
      });
    });
    document.getElementById("ti-next").addEventListener("click", function () {
      r.i++;
      if (r.i < r.qs.length) renderTiQuestion(); else finishTiTest();
    });
  }

  function finishTiPractice() {
    var r = tiRun, left = r.missed.length;
    document.getElementById("ti-panel-inner").innerHTML =
      '<div class="exercise-card ti-result ' + (left ? "fail" : "pass") + '"><p class="quiz-heading">' + (left ? "Keep practicing" : "All mistakes reviewed! 🎉") + '</p>' +
      '<p class="ti-score">' + r.ok + ' / ' + r.qs.length + '</p>' +
      '<p>Practice does not change your English for IT score.</p>' + tiReviewHtml(r.missed) +
      '<div class="ti-actions">' + (left ? '<button type="button" class="btn btn-primary" id="ti-retry-missed">Retry the ' + left + ' missed</button>' : "") +
      '<button type="button" class="btn btn-primary" id="ti-again">New test</button>' +
      '<button type="button" class="quiz-retry" id="ti-list">All levels</button></div></div>';
    tiStopVoice(); tiSkyeDo(function (c) { c.react(left ? "surprise" : "spin"); });
    tiSay(left ? "Good try! Let's review again." : "Great! You fixed all your mistakes.");
    var missed = r.missed.slice(), code = r.code;
    var rm = document.getElementById("ti-retry-missed");
    if (rm) rm.addEventListener("click", function () { startTiTest(code, missed); });
    document.getElementById("ti-again").addEventListener("click", function () { startTiTest(code); });
    document.getElementById("ti-list").addEventListener("click", renderTestingTI);
  }

  function finishTiTest() {
    if (tiRun.practice) return finishTiPractice();
    var r = tiRun, passed = r.ok >= TI_PASS, firstPass = passed && !tiPassed(r.code);
    var idx = TI_CODES.indexOf(r.code), next = TI_CODES[idx + 1];
    if (!state.tiTests) state.tiTests = {};
    var prevXp = state.skillsXP;
    if (r.ok > tiBest(r.code)) state.tiTests[r.code] = r.ok;
    if (firstPass) state.skillsXP += 25;
    saveProgress(state);
    if (firstPass) {
      showXpToast(25);
      if (typeof recordDailyActivity === "function") recordDailyActivity("ti:" + r.code);
      if (typeof checkRewards === "function") checkRewards(prevXp);
    }
    document.getElementById("ti-panel-inner").innerHTML =
      '<div class="exercise-card ti-result ' + (passed ? "pass" : "fail") + '"><p class="quiz-heading">' + (passed ? "Level " + r.code + " passed! 🎉" : "Almost there") + '</p>' +
      '<p class="ti-score">' + r.ok + ' / ' + r.qs.length + '</p>' +
      '<p>' + (passed ? (next ? "English for IT " + next + " is now unlocked." : "You completed every English for IT level.") : "You need " + TI_PASS + " correct answers to pass. Review the key terms and try again.") + '</p>' +
      tiReviewHtml(r.missed) +
      '<div class="ti-actions">' + (r.missed.length ? '<button type="button" class="btn btn-primary" id="ti-retry-missed">Retry the ' + r.missed.length + ' missed</button>' : "") + '<button type="button" class="btn btn-primary" id="ti-again">' + (passed ? "Retake" : "Try again") + '</button>' +
      (passed && next ? '<button type="button" class="btn btn-primary" id="ti-nextlvl">Go to ' + next + '</button>' : "") +
      '<button type="button" class="quiz-retry" id="ti-list">All levels</button></div></div>';
    tiStopVoice(); tiSkyeDo(function (c) { c.react(passed ? "spin" : "surprise"); });
    tiSay(passed ? "Congratulations! You passed level " + r.code + "." : "Good try! Study the words and try again.");
    document.getElementById("ti-again").addEventListener("click", function () { openTiLevel(r.code); });
    var rm = document.getElementById("ti-retry-missed");
    if (rm) rm.addEventListener("click", function () { startTiTest(r.code, r.missed.slice()); });
    document.getElementById("ti-list").addEventListener("click", renderTestingTI);
    var nb = document.getElementById("ti-nextlvl");
    if (nb) nb.addEventListener("click", function () { openTiLevel(next); });
  }

  updateTiNav();
