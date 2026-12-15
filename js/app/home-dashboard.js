"use strict";
/* Panel "Today" de la portada: continuar leccion, racha, XP y meta diaria.
   - Continuar: lleva a la primera leccion sin completar del nivel actual.
   - Meta diaria: DAILY_GOAL actividades distintas por dia (leccion, habilidad o quiz
     de gramatica). Al cumplirla se otorgan DAILY_BONUS_XP una sola vez por dia.
   - recordDailyActivity(id) se llama desde lesson-player.js, skills-hub.js (awardXP)
     y grammar-render.js (al calificar un quiz). El id evita contar dos veces lo mismo. */
  var DAILY_GOAL = 3;
  var DAILY_BONUS_XP = 10;

  function dailyEnsure() {
    var key = localDayKey();
    if (!state.daily || state.daily.day !== key) state.daily = { day: key, done: [], bonus: false };
    return state.daily;
  }

  /* Racha visible: si el ultimo dia activo fue antes de ayer, la racha ya se rompio. */
  function currentStreak() {
    if (!state.lastActiveDay) return 0;
    var last = new Date(state.lastActiveDay + "T00:00:00");
    var today = new Date(localDayKey() + "T00:00:00");
    var diff = Math.round((today - last) / 86400000);
    return diff <= 1 ? (state.skillsStreak || 0) : 0;
  }

  function recordDailyActivity(id) {
    var d = dailyEnsure();
    if (d.done.indexOf(id) !== -1) return;
    d.done.push(id);
    touchStreak();
    if (typeof onStudyActivity === "function") onStudyActivity();   // reminders.js: hoy ya practico
    var reached = d.done.length >= DAILY_GOAL && !d.bonus;
    if (reached) {
      d.bonus = true;
      state.skillsXP += DAILY_BONUS_XP;
      state.goalDays = (state.goalDays || 0) + 1;
    }
    saveProgress(state);
    if (typeof updateSkillsStatusbar === "function") updateSkillsStatusbar();
    if (reached) {
      if (typeof queueReward === "function") {
        queueReward({
          kind: "goal", icon: "target", confetti: true,
          title: "Daily goal done! +" + DAILY_BONUS_XP + " XP",
          text: "Come back tomorrow and the streak keeps going."
        });
      } else if (typeof showGenericToast === "function") {
        showGenericToast("Daily goal done! +" + DAILY_BONUS_XP + " XP");
      }
    }
    renderHomeDash();
  }

  function nextLessonIndex(levelCode) {
    var lessons = LESSONS[levelCode];
    for (var i = 0; i < lessons.length; i++) {
      if (state.completedLessons.indexOf(lessonId(levelCode, i)) === -1) return i;
    }
    return -1;
  }


  /* ---- Detalles visuales del panel: numeros que suben, anillo de XP, pips de sellos, entrada al abrir la portada ---- */
  function hdReduced() { return !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches); }
  var HD_FMT = {};
  function hdNow() { return window.performance && performance.now ? performance.now() : Date.now(); }
  function hdCount(id, to, fmt, fromOverride) {
    var el = document.getElementById(id);
    if (!el) return;
    fmt = fmt || HD_FMT[id] || String;
    HD_FMT[id] = fmt;
    var from = fromOverride !== undefined ? fromOverride : (parseInt(el.getAttribute("data-n") || "0", 10) || 0);
    el.setAttribute("data-n", String(to));
    if (from === to || hdReduced() || typeof requestAnimationFrame !== "function" || el.offsetParent === null) { el.textContent = fmt(to); return; }
    var t0 = hdNow(), dur = 800;
    el.textContent = fmt(from);
    (function step() {
      var k = Math.min(1, (hdNow() - t0) / dur);
      el.textContent = k >= 1 ? fmt(to) : fmt(Math.round(from + (to - from) * (1 - Math.pow(1 - k, 3))));
      if (k < 1) requestAnimationFrame(step);
    })();
  }
  function hdPaintExtras() {
    var ring = document.getElementById("hd-xp-ring");
    if (ring && typeof rankOf === "function") ring.style.strokeDasharray = rankOf(state.skillsXP).into + " 100";
    var pips = document.querySelectorAll("#hd-stamp-pips i");
    for (var i = 0; i < pips.length; i++) pips[i].className = i < state.stamps.length ? "on" : "";
    var root = document.getElementById("home-dash");
    if (root) root.classList.toggle("has-streak", currentStreak() > 0);
  }
  /* Cada vez que el panel entra en pantalla: las tarjetas caen en cascada, los numeros suben desde 0 y el anillo se llena */
  function hdFly(el) {
    if (!el || hdReduced()) return;
    el.classList.remove("hd-fly"); void el.offsetWidth; el.classList.add("hd-fly");
  }
  var hdObs = null;
  function hdInitFx() {
    if (hdObs || typeof IntersectionObserver !== "function") return;
    var dash = document.getElementById("home-dash"), extras = document.getElementById("hd-extras");
    if (!dash) return;
    hdObs = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        var el = en.target;
        if (!en.isIntersecting) { el.removeAttribute("data-flown"); return; }
        if (el.getAttribute("data-flown") === "1") return;
        el.setAttribute("data-flown", "1");
        hdFly(el);
        if (el === dash) {
          hdCount("hd-streak", currentStreak(), undefined, 0);
          hdCount("hd-xp", state.skillsXP, undefined, 0);
          hdCount("hd-stamps", state.stamps.length, undefined, 0);
          var ring = document.getElementById("hd-xp-ring");
          if (ring && !hdReduced() && typeof rankOf === "function") {
            ring.style.transition = "none"; ring.style.strokeDasharray = "0 100"; void ring.getBoundingClientRect();
            ring.style.transition = ""; ring.style.strokeDasharray = rankOf(state.skillsXP).into + " 100";
          }
        }
      });
    }, { threshold: 0.25 });
    hdObs.observe(dash);
    if (extras) hdObs.observe(extras);
  }

  function renderHomeDash() {
    var root = document.getElementById("home-dash");
    if (!root) return;
    var lvl = LEVELS[state.currentLevelIndex];
    var lessons = LESSONS[lvl.code];
    var doneInLevel = lessons.filter(function (_, i) {
      return state.completedLessons.indexOf(lessonId(lvl.code, i)) !== -1;
    }).length;
    var idx = nextLessonIndex(lvl.code);
    var programDone = state.stamps.length === LEVELS.length && idx === -1;
    var isNew = state.completedLessons.length === 0 && !state.skillsXP;

    var first = ((state.profile && state.profile.name) || "").trim().split(/\s+/)[0];
    var name = first && first !== "UTN" ? first : "";
    var hour = new Date().getHours();
    var hello = isNew ? "Welcome aboard" : (hour < 12 ? "Good morning" : (hour < 19 ? "Good afternoon" : "Good evening"));
    document.getElementById("hd-greeting").textContent = hello + (name ? ", " + name : "");

    var title = document.getElementById("hd-title");
    var sub = document.getElementById("hd-sub");
    var btn = document.getElementById("hd-continue");
    if (programDone) {
      title.textContent = "You finished the whole program. That's real.";
      sub.textContent = "Go back to any level or keep your skills sharp.";
      btn.textContent = "Review levels";
      btn.onclick = function () { goto("niveles"); };
    } else {
      var lesson = lessons[idx === -1 ? lessons.length - 1 : idx];
      title.textContent = lesson.title;
      sub.textContent = lvl.code + " · " + lvl.name + " — Lesson " + Math.min(doneInLevel + 1, lessons.length) + " of " + lessons.length;
      btn.textContent = isNew ? "Start your first lesson" : "Pick up where you left off";
      btn.onclick = function () {
        activeLevelIndex = state.currentLevelIndex;
        activeLessonIndex = idx === -1 ? 0 : idx;
        goto("leccion");
      };
    }
    /* Retomar Grammar: ultimo tema abierto en este dispositivo */
    var resume = document.getElementById("hd-resume-grammar");
    if (resume) {
      var lastSlug = null;
      try { lastSlug = localStorage.getItem("myutn_last_grammar"); } catch (e) {}
      var lastTopic = lastSlug && typeof GRAMMAR_CONTENT !== "undefined" ? GRAMMAR_CONTENT[lastSlug] : null;
      resume.hidden = !lastTopic;
      if (lastTopic) {
        var topicName = lastTopic.label || lastSlug;
        resume.innerHTML = UTNIcons.svg("book-open") + "<span></span>";
        resume.lastChild.textContent = "Resume: " + topicName;
        resume.title = "Resume Grammar: " + topicName;
        resume.onclick = function () { goto("gramatica"); openGrammarTopic(lastSlug); };
      }
    }
    document.getElementById("hd-level-fill").style.width = Math.round((doneInLevel / lessons.length) * 100) + "%";
    var hs = root.ownerDocument.querySelector(".hero-student");
    if (hs) { hs.dataset.level = lvl.code; hs.style.setProperty("--p", Math.round((doneInLevel / lessons.length) * 100) + "%"); }
    document.getElementById("hd-level-label").textContent = doneInLevel + " of " + lessons.length + " lessons in " + lvl.code;

    var streak = currentStreak();
    document.getElementById("hd-streak-label").textContent = streak > 0 ? "day streak" : "start one today";
    hdCount("hd-streak", streak);
    hdCount("hd-xp", state.skillsXP);
    hdCount("hd-stamps", state.stamps.length, function (n) { return n + "/" + LEVELS.length; });
    hdPaintExtras();
    root.querySelector(".hd-stat-streak").classList.toggle("is-on", streak > 0);
    root.querySelector(".hd-stat-xp").classList.toggle("is-on", state.skillsXP > 0);
    root.querySelector(".hd-stat-stamps").classList.toggle("is-on", state.stamps.length > 0);

    var d = (state.daily && state.daily.day === localDayKey()) ? state.daily : { done: [], bonus: false };
    var count = Math.min(d.done.length, DAILY_GOAL);
    var pips = document.getElementById("hd-pips");
    pips.innerHTML = "";
    for (var i = 0; i < DAILY_GOAL; i++) {
      var pip = document.createElement("span");
      pip.className = "hd-pip" + (i < count ? " on" : "");
      pips.appendChild(pip);
    }
    var coin = document.createElement("span");   /* moneda del bono: se enciende al cumplir la meta */
    coin.className = "hd-bonus" + (d.bonus ? " on" : "");
    coin.textContent = "+" + DAILY_BONUS_XP;
    coin.title = "Bonus XP for finishing the daily goal";
    pips.appendChild(coin);
    root.style.setProperty("--goal", (count / DAILY_GOAL).toFixed(3));
    var goalText = document.getElementById("hd-goal-text");
    var goalHint = document.getElementById("hd-goal-hint");
    if (d.bonus) {
      goalText.textContent = "Daily goal done!";
      goalHint.textContent = "+" + DAILY_BONUS_XP + " XP in your pocket. See you tomorrow: your streak is waiting.";
    } else {
      goalText.textContent = count + " of " + DAILY_GOAL + " activities today";
      goalHint.textContent = "A lesson, a skill practice or a grammar quiz each count. Do " + DAILY_GOAL + " and get +" + DAILY_BONUS_XP + " XP.";
    }
    root.classList.toggle("goal-done", !!d.bonus);
    if (window.SkyeCoach) {
      SkyeCoach.home(document.getElementById("hd-skye"), {
        isNew: isNew, programDone: programDone, streak: streak, hadStreak: !!state.lastActiveDay,
        count: count, goal: DAILY_GOAL, bonus: !!d.bonus
      });
    }
    hdInitFx();
    if (typeof renderRewardsUI === "function") renderRewardsUI();
    if (typeof renderHomeExtras === "function") renderHomeExtras();
    if (typeof renderAssignments === "function") renderAssignments();
  }

  /* body.is-student: con sesion de alumno la portada muestra su proxima leccion y la franja Today;
     sin sesion se ve la bienvenida de siempre. Sigue al atributo hidden del bloque de acciones
     del encabezado, que auth.js muestra al iniciar sesion y oculta al cerrarla. */
  function syncStudentClass() {
    var el = document.getElementById("header-authed-actions");
    document.body.classList.toggle("is-student", !!el && !el.hidden);
  }
  (function watchStudentSession() {
    var el = document.getElementById("header-authed-actions");
    if (!el) return;
    syncStudentClass();
    if (window.MutationObserver) {
      new MutationObserver(syncStudentClass).observe(el, { attributes: true, attributeFilter: ["hidden"] });
    }
  })();
