"use strict";
/* Testing TI: pestana superior de ingles para TI. Se habilita al completar A1 (sello);
   dentro, los niveles A1-C2 van en orden: cada uno se abre al aprobar el anterior. */
  var TI_CODES = ["A1", "A2", "B1", "B2", "C1", "C2"];
  var tiRun = null;

  function tiUnlocked() { return state.stamps.indexOf("A1") !== -1; }
  function tiBest(code) { return (state.tiTests && state.tiTests[code]) || 0; }
  function tiPassed(code) { return tiBest(code) >= TI_PASS; }
  function tiLevelOpen(i) { return i === 0 || tiPassed(TI_CODES[i - 1]); }

  function tiToast(msg) {
    var t = document.getElementById("xp-toast");
    if (!t) return;
    t.textContent = msg; t.hidden = false;
    requestAnimationFrame(function () { t.classList.add("show"); });
    setTimeout(function () { t.classList.remove("show"); }, 2400);
  }

  /* Candado en el menu (escritorio y celular) segun el progreso */
  function updateTiNav() {
    var on = tiUnlocked();
    document.querySelectorAll('[data-nav="testingti"]').forEach(function (a) {
      a.classList.toggle("ti-locked", !on);
      a.setAttribute("aria-disabled", on ? "false" : "true");
      a.title = on ? "" : "Complete level A1 to unlock Testing TI";
    });
  }
  function tiLockedHint() { tiToast("🔒 Complete level A1 to unlock Testing TI."); }

  function renderTestingTI() {
    document.getElementById("ti-panel").hidden = true;
    var grid = document.getElementById("ti-levels");
    grid.hidden = false; grid.innerHTML = "";
    TI_CODES.forEach(function (code, i) {
      var t = TI_TESTS[code], open = tiLevelOpen(i), passed = tiPassed(code);
      var card = document.createElement("article");
      card.className = "gate-card" + (open ? "" : " locked");
      card.innerHTML =
        '<div class="gate-top"><span class="gate-code">' + code + '</span>' +
        '<span class="gate-status ' + (passed ? "done" : open ? "active" : "locked") + '">' +
        (passed ? "passed " + tiBest(code) + "/6" : open ? "open" : "locked") + '</span></div>' +
        '<p class="gate-name">' + t.title + '</p><p class="gate-desc">' + t.desc + '</p>' +
        '<button type="button" class="btn btn-primary ti-open"' + (open ? "" : " disabled") + '>' +
        (passed ? "Retake" : open ? "Start" : "🔒 Locked") + '</button>';
      if (open) card.querySelector(".ti-open").addEventListener("click", function () { openTiLevel(code); });
      grid.appendChild(card);
    });
  }

  function openTiLevel(code) {
    var t = TI_TESTS[code];
    document.getElementById("ti-levels").hidden = true;
    document.getElementById("ti-panel").hidden = false;
    document.getElementById("ti-panel-inner").innerHTML =
      '<div class="skill-panel-head"><p class="eyebrow">Testing TI · Level ' + code + '</p><h3>' + t.title + '</h3>' +
      '<p>Study the key terms, then answer 6 questions. Pass with ' + TI_PASS + ' correct.</p></div>' +
      '<div class="exercise-card"><p class="quiz-heading">Key terms</p><ul class="ti-terms">' +
      t.terms.map(function (x) { return "<li><b>" + x[0] + "</b><span>" + x[1] + "</span></li>"; }).join("") +
      '</ul><button type="button" class="btn btn-primary" id="ti-start">Start test</button></div>';
    document.getElementById("ti-start").addEventListener("click", function () { startTiTest(code); });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }
  document.getElementById("ti-back").addEventListener("click", renderTestingTI);

  function startTiTest(code) {
    var qs = TI_TESTS[code].qs.map(function (q) {
      return { q: q.q, o: shuffleCopy(q.o), a: q.o[0] };     // la correcta es la primera del banco
    });
    tiRun = { code: code, qs: qs, i: 0, ok: 0 };
    renderTiQuestion();
  }

  function renderTiQuestion() {
    var r = tiRun, q = r.qs[r.i], box = document.getElementById("ti-panel-inner");
    box.innerHTML =
      '<p class="eyebrow">Testing TI · ' + r.code + ' · Question ' + (r.i + 1) + ' of ' + r.qs.length + '</p>' +
      '<div class="ti-progress" aria-hidden="true">' + r.qs.map(function (_, k) { return '<i class="' + (k < r.i ? "done" : k === r.i ? "now" : "") + '"></i>'; }).join("") + '</div>' +
      '<div class="exercise-card"><p class="ti-q">' + q.q + '</p><div class="quiz-options">' +
      q.o.map(function (o) { return '<button type="button" class="quiz-option">' + o + '</button>'; }).join("") +
      '</div><p class="fill-feedback" id="ti-fb" role="status"></p><button type="button" class="btn btn-primary" id="ti-next" hidden>' +
      (r.i === r.qs.length - 1 ? "See result" : "Continue") + '</button></div>';
    box.querySelectorAll(".quiz-option").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var good = btn.textContent === q.a;
        box.querySelectorAll(".quiz-option").forEach(function (b) {
          b.disabled = true;
          if (b.textContent === q.a) b.classList.add("correct"); else if (b === btn) b.classList.add("incorrect");
        });
        if (good) r.ok++;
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

  function finishTiTest() {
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
      '<p>' + (passed ? (next ? "Testing TI " + next + " is now unlocked." : "You completed every Testing TI level.") : "You need " + TI_PASS + " correct answers to pass. Review the key terms and try again.") + '</p>' +
      '<div class="ti-actions"><button type="button" class="btn btn-primary" id="ti-again">' + (passed ? "Retake" : "Try again") + '</button>' +
      (passed && next ? '<button type="button" class="btn btn-primary" id="ti-nextlvl">Go to ' + next + '</button>' : "") +
      '<button type="button" class="quiz-retry" id="ti-list">All levels</button></div></div>';
    document.getElementById("ti-again").addEventListener("click", function () { openTiLevel(r.code); });
    document.getElementById("ti-list").addEventListener("click", renderTestingTI);
    var nb = document.getElementById("ti-nextlvl");
    if (nb) nb.addEventListener("click", function () { openTiLevel(next); });
  }

  updateTiNav();
