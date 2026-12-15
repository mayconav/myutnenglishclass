"use strict";
/* Leccion: pestanas, reproductor de audio y quizzes (opcion multiple, completar, relacionar) (app.js original: L494-L761) */
  /* ============ LESSON / TABS ============ */
  function renderLessonTabs(levelIdx, lessonIdx) {
    var lvl = LEVELS[levelIdx];
    var lessons = LESSONS[lvl.code];
    var tabsEl = document.getElementById("lesson-tabs");
    tabsEl.innerHTML = "";
    lessons.forEach(function (les, i) {
      var done = state.completedLessons.indexOf(lessonId(lvl.code, i)) !== -1;
      var tab = document.createElement("button");
      tab.className = "lesson-tab" + (i === lessonIdx ? " active" : "") + (done ? " done" : "");
      tab.textContent = (done ? "✓ " : "") + "Lesson " + (i + 1);
      tab.addEventListener("click", function () {
        activeLessonIndex = i;
        renderLesson(levelIdx, i);
      });
      tabsEl.appendChild(tab);
    });
  }

  /* ============ PLAYER ============ */
  /* Audio real: la voz en ingles del dispositivo lee cada linea de la leccion
     (plugin TextToSpeech en la app Android; speechSynthesis en el navegador). */
  var lessonTts = null;
  try {
    var LC = window.Capacitor;
    if (LC && LC.isNativePlatform && LC.isNativePlatform() && (!LC.isPluginAvailable || LC.isPluginAvailable("TextToSpeech"))) {
      lessonTts = (LC.Plugins && LC.Plugins.TextToSpeech) || (LC.registerPlugin && LC.registerPlugin("TextToSpeech")) || null;
    }
  } catch (e) {}
  var lessonSynthOK = !!(window.speechSynthesis && window.SpeechSynthesisUtterance);
  var lessonVoice = null;
  function pickLessonVoice() {
    if (!lessonSynthOK) return;
    var vs = window.speechSynthesis.getVoices() || [];
    lessonVoice = vs.filter(function (v) { return /^en(-|_)US/i.test(v.lang); })[0] || vs.filter(function (v) { return /^en/i.test(v.lang); })[0] || null;
  }
  if (lessonSynthOK) { pickLessonVoice(); if (window.speechSynthesis.onvoiceschanged !== undefined) window.speechSynthesis.onvoiceschanged = pickLessonVoice; }
  function lessonAudioAvailable() { return !!(lessonTts || lessonSynthOK); }

  function cancelLessonSpeech() {
    try { if (lessonTts && lessonTts.stop) lessonTts.stop(); } catch (e) {}
    try { if (lessonSynthOK) window.speechSynthesis.cancel(); } catch (e) {}
  }
  function speakLessonLine(text, done, rateOverride) {
    var rate = rateOverride || 0.9 * player.speed, called = false;
    function end() { if (!called) { called = true; done(); } }
    if (lessonTts) {
      lessonTts.speak({ text: text, lang: "en-US", rate: rate, pitch: 1, volume: 1, category: "playback" }).then(end, end);
      return;
    }
    try {
      window.speechSynthesis.cancel();
      var u = new SpeechSynthesisUtterance(text);
      u.lang = "en-US"; u.rate = rate;
      if (lessonVoice) u.voice = lessonVoice;
      u.onend = end; u.onerror = end;
      window.speechSynthesis.speak(u);
    } catch (e) { end(); }
  }
  /* Tutor: el copiloto 3D de Skye (misma carita de la app) dice los audios con la boca animada.
     Se carga solo si el equipo tiene WebGL y no pidio reducir movimiento; si no, queda el reproductor normal. */
  var tutor = null, tutorTried = false;
  function loadTutorScript(src) { return new Promise(function (ok, bad) { var n = document.createElement("script"); n.src = src; n.onload = ok; n.onerror = bad; document.head.appendChild(n); }); }
  /* Monta el copiloto 3D dentro de "host"; resuelve con el control o con null si no se puede (sin WebGL, movimiento reducido...) */
  function loadTutor3D(host) {
    var LC2 = window.Capacitor, isApp2 = !!(LC2 && LC2.isNativePlatform && LC2.isNativePlatform());
    var calm = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!host || !window.WebGLRenderingContext || (calm && !isApp2)) return Promise.resolve(null);
    var ready = window.UTNCopilot3D ? Promise.resolve() :
      (window.THREE ? Promise.resolve() : loadTutorScript("js/vendor/three-lite.min.js")).then(function () { return loadTutorScript("js/app/copilot3d.js"); });
    return ready.then(function () {
      var ctl = window.UTNCopilot3D.mount(host, function () { host.classList.remove("has-avatar"); });
      if (ctl) { host.classList.add("has-avatar"); ctl.setActive(true); }
      return ctl || null;
    }).catch(function () { return null; });
  }
  function mountTutor() {
    if (tutorTried) return; tutorTried = true;
    loadTutor3D(document.querySelector(".player-visual")).then(function (c) { tutor = c; });
  }
  function tutorDo(fn) { try { if (tutor) fn(tutor); } catch (e) {} }

  function lineLabel(i, n) { return i + " / " + n; }

  /* Transcripcion navegable: cada linea es un boton; la que suena se resalta y las ya dichas se atenuan */
  function setPlayerStatus(txt) { var el = document.getElementById("player-status"); if (el) el.textContent = txt; }
  function currentLesson() { return LESSONS[LEVELS[activeLevelIndex].code][activeLessonIndex]; }
  function renderTranscript(lesson) {
    var ol = document.getElementById("player-transcript");
    if (!ol) return;
    ol.innerHTML = "";
    lesson.captions.forEach(function (c, i) {
      var li = document.createElement("li");
      var b = document.createElement("button");
      b.type = "button"; b.className = "pt-line"; b.dataset.i = i;
      var n = document.createElement("span"); n.className = "pt-n"; n.textContent = i + 1;
      var t = document.createElement("span"); t.className = "pt-t"; t.textContent = c.text;
      b.appendChild(n); b.appendChild(t);
      b.addEventListener("click", function () { jumpToLine(i, true); });
      li.appendChild(b); ol.appendChild(li);
    });
  }
  function markLine(i, allDone) {
    var ol = document.getElementById("player-transcript");
    if (!ol) return;
    ol.querySelectorAll(".pt-line").forEach(function (b, k) {
      b.classList.toggle("current", !allDone && k === i);
      b.classList.toggle("done", allDone ? true : k < i);
      if (!allDone && k === i) b.setAttribute("aria-current", "true"); else b.removeAttribute("aria-current");
    });
    var cur = ol.querySelector(".pt-line.current");
    if (cur && ol.scrollHeight > ol.clientHeight + 4) {   // solo mueve la lista interna, nunca la pagina
      var top = cur.parentNode.offsetTop - ol.offsetTop - 8;
      try { ol.scrollTo({ top: top, behavior: "smooth" }); } catch (e) { ol.scrollTop = top; }
    }
  }
  /* Salta a una linea (anterior / siguiente / clic en la transcripcion). Si estaba sonando, sigue desde ahi. */
  function jumpToLine(i, autoplay) {
    var lesson = currentLesson(), n = lesson.captions.length;
    i = Math.max(0, Math.min(n - 1, i));
    player.token = (player.token || 0) + 1;
    cancelLessonSpeech();
    player.idx = i;
    if (autoplay && lessonAudioAvailable()) {
      player.playing = true; setPlayUi(true);
      playLessonFrom(i, player.token);
      return;
    }
    player.playing = false; setPlayUi(false);
    document.getElementById("player-caption").textContent = lesson.captions[i].text;
    document.getElementById("player-fill").style.width = Math.round((i / n) * 100) + "%";
    document.getElementById("player-current").textContent = lineLabel(i + 1, n);
    markLine(i);
    setPlayerStatus("Line " + (i + 1) + " of " + n);
  }
  function buildSpeedSeg() {
    var seg = document.getElementById("player-speed-seg"), sel = document.getElementById("player-speed-select");
    if (!seg || !sel || seg.children.length) return;
    Array.prototype.forEach.call(sel.options, function (o) {
      var b = document.createElement("button");
      b.type = "button"; b.setAttribute("role", "radio"); b.dataset.v = o.value; b.textContent = o.text;
      b.setAttribute("aria-checked", o.selected ? "true" : "false");
      b.addEventListener("click", function () {
        sel.value = o.value;
        player.speed = parseFloat(o.value);
        Array.prototype.forEach.call(seg.children, function (x) { x.setAttribute("aria-checked", x === b ? "true" : "false"); });
        if (player.playing) jumpToLine(player.idx || 0, true);   // aplica la nueva velocidad desde la linea actual
      });
      seg.appendChild(b);
    });
  }

  function stopPlayer() {
    player.token = (player.token || 0) + 1;      // invalida cualquier linea que siga sonando
    cancelLessonSpeech();
    if (player.timer) clearInterval(player.timer);
    player.timer = null;
    player.playing = false;
    player.idx = 0;
    document.getElementById("player-play-icon").innerHTML = UTNIcons.svg("play");
    document.getElementById("player-fill").style.width = "0%";
    var lesson = LESSONS[LEVELS[activeLevelIndex].code][activeLessonIndex];
    document.getElementById("player-current").textContent = lineLabel(0, lesson ? lesson.captions.length : 0);
    var visual = document.querySelector(".player-visual");
    if (visual) visual.classList.remove("playing");
    var card = document.querySelector(".player-card");
    if (card) card.classList.remove("playing");
    markLine(-1, false);
    setPlayerStatus("Ready to play");
  }

  function formatTime(sec) {
    var m = Math.floor(sec / 60);
    var s = Math.floor(sec % 60);
    return m + ":" + (s < 10 ? "0" : "") + s;
  }

  function renderLesson(levelIdx, lessonIdx) {
    var lvl = LEVELS[levelIdx];
    var lesson = LESSONS[lvl.code][lessonIdx];
    document.getElementById("leccion-eyebrow").textContent = "Level " + lvl.code + " · Lesson " + (lessonIdx + 1) + " of " + LESSONS[lvl.code].length;
    document.getElementById("view-leccion").dataset.level = lvl.code;
    document.getElementById("leccion-title").textContent = lesson.title;
    document.getElementById("leccion-desc").textContent = "Listen, read along, then take the quiz. Finish it and the lesson counts toward your stamp.";
    document.getElementById("player-total").textContent = lesson.captions.length + " lines";
    document.getElementById("player-caption").textContent = "Press play and read along as you listen.";
    renderTranscript(lesson);
    buildSpeedSeg();
    stopPlayer();
    mountTutor();
    renderLessonTabs(levelIdx, lessonIdx);
    renderLevelProgress(levelIdx);
    renderQuiz(levelIdx, lessonIdx, lesson);
  }

  /* Barra de avance del nivel: cuantas lecciones llevas de las que tiene este nivel */
  function renderLevelProgress(levelIdx) {
    var lvl = LEVELS[levelIdx];
    var total = LESSONS[lvl.code].length;
    var done = LESSONS[lvl.code].filter(function (_, i) {
      return state.completedLessons.indexOf(lessonId(lvl.code, i)) !== -1;
    }).length;
    var box = document.getElementById("lesson-level-progress");
    if (!box) {
      box = document.createElement("div");
      box.id = "lesson-level-progress";
      box.className = "level-progress";
      var anchor = document.getElementById("leccion-desc");
      anchor.parentNode.insertBefore(box, anchor.nextSibling);
    }
    box.innerHTML =
      '<div class="level-progress-track" role="progressbar" aria-valuemin="0" aria-valuemax="' + total + '" aria-valuenow="' + done + '">' +
        '<i style="width:' + Math.round((done / total) * 100) + '%"></i></div>' +
      '<span class="level-progress-label">Level ' + lvl.code + ': ' + done + ' of ' + total + ' lessons completed</span>';
  }

  function setPlayUi(on) {
    document.getElementById("player-play-icon").innerHTML = UTNIcons.svg(on ? "pause" : "play");
    document.querySelector(".player-visual").classList.toggle("playing", on);
    var card = document.querySelector(".player-card");
    if (card) card.classList.toggle("playing", on);
    document.getElementById("player-play").setAttribute("aria-label", on ? "Pause" : "Play");
    if (!on && player.idx) setPlayerStatus("Paused");
  }
  function playLessonFrom(i, token) {
    if (token !== player.token || !player.playing) return;
    var lesson = LESSONS[LEVELS[activeLevelIndex].code][activeLessonIndex];
    var n = lesson.captions.length;
    if (i >= n) {                                   // termino la leccion
      player.playing = false; player.idx = 0;
      tutorDo(function (t) { t.react("spin"); });
      setPlayUi(false);
      document.getElementById("player-fill").style.width = "100%";
      document.getElementById("player-current").textContent = lineLabel(n, n);
      markLine(-1, true);
      setPlayerStatus("Finished. Play again or take the quiz");
      return;
    }
    player.idx = i;
    markLine(i);
    setPlayerStatus("Speaking: line " + (i + 1) + " of " + n);
    document.getElementById("player-caption").textContent = lesson.captions[i].text;
    document.getElementById("player-fill").style.width = Math.round((i / n) * 100) + "%";
    document.getElementById("player-current").textContent = lineLabel(i + 1, n);
    tutorDo(function (t) { t.talk(Math.max(900, lesson.captions[i].text.length * 62)); });
    speakLessonLine(lesson.captions[i].text, function () {
      tutorDo(function (t) { t.react("happy"); });
      if (token !== player.token || !player.playing) return;
      setTimeout(function () { playLessonFrom(i + 1, token); }, 350);
    });
  }

  var playBtn = document.getElementById("player-play");
  playBtn.addEventListener("click", function () {
    var lesson = LESSONS[LEVELS[activeLevelIndex].code][activeLessonIndex];
    if (!lessonAudioAvailable()) {
      document.getElementById("player-caption").textContent =
        "This device has no English voice. Read the transcript below and follow along.";
      return;
    }
    if (player.playing) {                           // pausa: se retoma desde la misma linea
      player.token = (player.token || 0) + 1;
      player.playing = false;
      cancelLessonSpeech();
      setPlayUi(false);
      return;
    }
    player.token = (player.token || 0) + 1;
    player.playing = true;
    setPlayUi(true);
    playLessonFrom(player.idx || 0, player.token);
  });

  document.getElementById("player-speed-select").addEventListener("change", function (e) {
    player.speed = parseFloat(e.target.value);
  });
  document.getElementById("player-prev").addEventListener("click", function () {
    jumpToLine((player.idx || 0) - 1, player.playing);
  });
  document.getElementById("player-next").addEventListener("click", function () {
    jumpToLine((player.idx || 0) + 1, player.playing);
  });

  /* ============ QUIZ (mcq / fill / match) ============ */
  function renderQuiz(levelIdx, lessonIdx, lesson) {
    var levelCode = LEVELS[levelIdx].code;
    var body = document.getElementById("quiz-body");
    var resultBox = document.getElementById("quiz-result");
    resultBox.hidden = true;
    if (window.SkyeCoach) { SkyeCoach.reset(); SkyeCoach.clear(resultBox); }
    body.innerHTML = "";
    var answered = new Array(lesson.quiz.length).fill(false);
    var results = new Array(lesson.quiz.length).fill(null);
    var correctCount = 0;
    /* Comparacion tolerante: mayusculas, espacios de mas, punto final y apostrofe curvo no cuentan como error */
    function normAnswer(s) {
      return String(s).trim().toLowerCase().replace(/[\u2018\u2019]/g, "'").replace(/\s+/g, " ").replace(/[.!?,;:]+$/, "");
    }
    /* Mensaje tras responder: veredicto corto + la razon (q.explain) para que el error ensene algo */
    var RIGHT_SAYS = ["Correct!", "Exactly.", "Nice one.", "That's it."];
    function feedbackText(ok, q, qi, answerText) {
      var head = ok ? RIGHT_SAYS[qi % RIGHT_SAYS.length] : "Almost! The answer: " + answerText + ".";
      return q.explain ? head + " " + q.explain : head;
    }
    var slipped = {}; // relacionar siempre termina bien: aqui se anota si hubo algun par equivocado

    /* Progreso del quiz: un segmento por pregunta (verde = bien, rojo = mal) */
    var progEl = document.getElementById("quiz-progress");
    if (!progEl) {
      progEl = document.createElement("div");
      progEl.id = "quiz-progress";
      progEl.className = "quiz-progress";
      body.parentNode.insertBefore(progEl, body);
    }
    progEl.innerHTML = '<div class="quiz-progress-segs" aria-hidden="true">' +
      lesson.quiz.map(function () { return "<i></i>"; }).join("") + '</div>' +
      '<span class="quiz-progress-label" role="status" aria-live="polite"></span>';
    function updateQuizProgress() {
      var n = answered.filter(Boolean).length;
      progEl.querySelector(".quiz-progress-label").textContent =
        n === lesson.quiz.length ? "All answered" : n + " of " + lesson.quiz.length + " answered";
      progEl.querySelectorAll(".quiz-progress-segs i").forEach(function (seg, i) {
        seg.className = results[i] === null ? "" : (results[i] ? "ok" : "bad");
      });
    }
    updateQuizProgress();

    function checkAllAnswered() {
      updateQuizProgress();
      if (answered.every(Boolean)) {
        /* Para el profesor: que preguntas de esta leccion se fallaron */
        var missed = [];
        results.forEach(function (ok, i) { if (!ok || slipped[i]) missed.push(i); });
        recordQuizMiss("lesson:" + lessonId(levelCode, lessonIdx), missed);
        saveProgress(state);
        var total = lesson.quiz.length;
        var scoreText = "You got " + correctCount + " out of " + total + " correct.";
        document.getElementById("quiz-score-text").textContent = scoreText;
        resultBox.hidden = false;
        if (window.SkyeCoach) SkyeCoach.finish(resultBox, correctCount, total);

        var retry = document.getElementById("quiz-retry-btn");
        if (!retry) {
          retry = document.createElement("button");
          retry.type = "button";
          retry.id = "quiz-retry-btn";
          retry.className = "quiz-retry";
          retry.textContent = "Retry quiz";
          resultBox.appendChild(retry);
        }
        retry.hidden = correctCount === total;
        retry.onclick = function () { renderLesson(levelIdx, lessonIdx); window.scrollTo({ top: 0, behavior: "auto" }); };

        /* Lleva el boton de continuar a la vista: antes quedaba abajo y habia que buscarlo */
        var calm = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        setTimeout(function () { resultBox.scrollIntoView({ behavior: calm ? "auto" : "smooth", block: "center" }); }, 120);
      }
    }

    lesson.quiz.forEach(function (q, qi) {
      var qEl = document.createElement("div");
      qEl.className = "quiz-q";

      if (q.type === "fill") {
        qEl.innerHTML =
          "<p>" + (qi + 1) + ". " + q.q + "</p>" +
          '<div class="fill-row">' +
            '<input type="text" class="fill-input" data-qi="' + qi + '" autocomplete="off" placeholder="Type your answer">' +
            '<button class="btn btn-primary fill-check" data-qi="' + qi + '">Check</button>' +
          "</div>" +
          '<p class="fill-feedback" id="fill-feedback-' + qi + '"></p>';
        body.appendChild(qEl);

        var checkFill = function () {
          if (answered[qi]) return;
          var input = qEl.querySelector(".fill-input");
          var val = normAnswer(input.value);
          var ok = q.answer.some(function (a) { return normAnswer(a) === val; });
          answered[qi] = true;
          results[qi] = ok;
          tutorDo(function (t) { t.react(ok ? "happy" : "surprise"); });
          input.disabled = true;
          qEl.querySelector(".fill-check").disabled = true;
          var fb = qEl.querySelector(".fill-feedback");
          if (ok) {
            correctCount++;
            input.classList.add("correct");
            fb.textContent = feedbackText(true, q, qi);
            fb.className = "fill-feedback ok";
          } else {
            input.classList.add("incorrect");
            fb.textContent = feedbackText(false, q, qi, q.answer[0]);
            fb.className = "fill-feedback bad";
          }
          if (window.SkyeCoach) SkyeCoach.line(fb, ok);
          checkAllAnswered();
        };
        qEl.querySelector(".fill-check").addEventListener("click", checkFill);
        qEl.querySelector(".fill-input").addEventListener("keydown", function (e) {
          if (e.key === "Enter") checkFill();
        });

      } else if (q.type === "match") {
        var leftItems = q.pairs.map(function (p, i) { return { text: p[0], idx: i }; });
        var rightItems = q.pairs.map(function (p, i) { return { text: p[1], idx: i }; });
        rightItems = shuffleArray(rightItems.slice());

        var leftHtml = leftItems.map(function (it) {
          return '<button class="match-item" data-side="left" data-idx="' + it.idx + '">' + it.text + "</button>";
        }).join("");
        var rightHtml = rightItems.map(function (it) {
          return '<button class="match-item" data-side="right" data-idx="' + it.idx + '">' + it.text + "</button>";
        }).join("");

        qEl.innerHTML =
          "<p>" + (qi + 1) + ". " + (q.instructions || "Match the concepts.") + "</p>" +
          '<div class="match-columns">' +
            '<div class="match-col">' + leftHtml + "</div>" +
            '<div class="match-col">' + rightHtml + "</div>" +
          "</div>";
        body.appendChild(qEl);

        var selectedLeft = null;
        var matchedCount = 0;
        qEl.querySelectorAll(".match-item").forEach(function (btn) {
          btn.addEventListener("click", function () {
            if (btn.classList.contains("matched")) return;
            if (btn.dataset.side === "left") {
              qEl.querySelectorAll('.match-item[data-side="left"]').forEach(function (b) { b.classList.remove("selected"); });
              selectedLeft = btn;
              btn.classList.add("selected");
            } else if (selectedLeft) {
              var ok = selectedLeft.dataset.idx === btn.dataset.idx;
              if (ok) {
                selectedLeft.classList.add("matched");
                btn.classList.add("matched");
                selectedLeft.classList.remove("selected");
                selectedLeft.disabled = true;
                btn.disabled = true;
                matchedCount++;
                selectedLeft = null;
                if (matchedCount === q.pairs.length && !answered[qi]) {
                  answered[qi] = true;
                  results[qi] = true;
                  correctCount++;
                  var done = document.createElement("p");
                  done.className = "fill-feedback ok";
                  done.textContent = slipped[qi] ? "All matched. Nice recovery!" : "All matched on the first try!";
                  qEl.appendChild(done);
                  if (window.SkyeCoach) SkyeCoach.line(done, true);
                  checkAllAnswered();
                }
              } else {
                slipped[qi] = true;
                btn.classList.add("shake");
                selectedLeft.classList.add("shake");
                setTimeout(function () {
                  btn.classList.remove("shake");
                  if (selectedLeft) selectedLeft.classList.remove("shake", "selected");
                  selectedLeft = null;
                }, 420);
              }
            }
          });
        });

      } else {
        /* mcq (default) */
        var optsHtml = q.options.map(function (opt, oi) {
          return '<button class="quiz-option" data-qi="' + qi + '" data-oi="' + oi + '">' + opt + "</button>";
        }).join("");
        qEl.innerHTML = "<p>" + (qi + 1) + ". " + q.q + '</p><div class="quiz-options">' + optsHtml + "</div>";
        body.appendChild(qEl);
      }
    });

    body.querySelectorAll(".quiz-option").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var qi = parseInt(btn.dataset.qi, 10);
        if (answered[qi]) return;
        answered[qi] = true;
        var q = lesson.quiz[qi];
        var oi = parseInt(btn.dataset.oi, 10);
        var group = body.querySelectorAll('.quiz-option[data-qi="' + qi + '"]');
        group.forEach(function (g) {
          var gOi = parseInt(g.dataset.oi, 10);
          if (gOi === q.correct) g.classList.add("correct");
          else if (gOi === oi) g.classList.add("incorrect");
          g.disabled = true;
        });
        if (oi === q.correct) correctCount++;
        results[qi] = oi === q.correct;
        tutorDo(function (t) { t.react(oi === q.correct ? "happy" : "surprise"); });
        /* Mensaje inmediato (igual que en las preguntas de completar) */
        var fbEl = document.createElement("p");
        fbEl.className = "fill-feedback " + (oi === q.correct ? "ok" : "bad");
        fbEl.textContent = feedbackText(oi === q.correct, q, qi, q.options[q.correct]);
        group[0].parentNode.parentNode.appendChild(fbEl);
        if (window.SkyeCoach) SkyeCoach.line(fbEl, oi === q.correct);
        checkAllAnswered();
      });
    });

    document.getElementById("quiz-next-btn").onclick = function () {
      if (window.SkyeCoach) SkyeCoach.hush();
      var lid = lessonId(levelCode, lessonIdx);
      var isNewLesson = state.completedLessons.indexOf(lid) === -1;
      var hadStamp = state.stamps.indexOf(levelCode) !== -1;
      var prevXp = state.skillsXP;
      if (isNewLesson) state.completedLessons.push(lid);
      if (!state.lessonDates) state.lessonDates = {};
      state.lessonDates[lid] = localDayKey(); // ultima vez que la hizo (cuenta para las tareas)

      /* El nivel solo se sella cuando ya estan hechas las lecciones Y aprobados los 4 skill tests */
      completeLevelIfReady(levelCode);
      saveProgress(state);
      updateBoardingPass();
      if (typeof recordDailyActivity === "function") recordDailyActivity("lesson:" + lid);
      if (typeof rewardLessonDone === "function") {
        rewardLessonDone(isNewLesson, !hadStamp && state.stamps.indexOf(levelCode) !== -1, levelCode, prevXp);
      }

      if (state.stamps.length === LEVELS.length && !state.congratsShown) {
        state.congratsShown = true;
        saveProgress(state);
        goto("niveles");
        setTimeout(openCongratsModal, 300);
      } else {
        goto("niveles");
      }
    };
  }

  function shuffleArray(arr) {
    for (var i = arr.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var tmp = arr[i]; arr[i] = arr[j]; arr[j] = tmp;
    }
    return arr;
  }

