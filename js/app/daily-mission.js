/* daily-mission.js — "Today's mission": la meta diaria (3 actividades) ahora viene guiada.
   Tres misiones de unos 5 minutos, una por tipo, dentro de la tarjeta "Daily goal" de la portada:
     1) Aprender: una leccion, una practica de habilidad o un quiz de gramatica.
     2) Jugar:    un juego (crucigrama, sopa de letras o memorama; sugiere uno distinto cada dia).
     3) Repasar:  "My Mistakes" si hay preguntas pendientes, o un repaso de verbos.
   Cada una muestra su estado y un boton "Go". Al completar las tres: +5 XP extra, aviso de recompensa y
   se suma un dia de mision (state.missionDays). La meta diaria original (3 actividades distintas = +10 XP)
   NO cambia: esto solo la guia. Se deduce de state.daily.done, que ya alimentan todas las actividades.
   Todo en try/catch: si algo falla, la tarjeta queda como antes. */
(function () {
  "use strict";
  try {
    var MISSION_XP = 5, tries = 0, wired = false;
    var CATS = [
      { id: "learn", test: /^(lesson|skill|quiz|eit|scenario):/ },
      { id: "play", test: /^puzzle:/ },
      { id: "review", test: /^(verb-review|mistakes-review)$/ }
    ];
    var GAMES = [
      { view: "crucigrama", name: "Crossword" },
      { view: "sopa", name: "Word Search" },
      { view: "memorama", name: "Memory" }
    ];
    var ICON = {
      learn: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 8l10-5 10 5-10 5z"/><path d="M6 10.5V16c0 1.5 2.7 3 6 3s6-1.5 6-3v-5.5"/></svg>',
      play: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="7" width="20" height="11" rx="5"/><path d="M7 10.5v4M5 12.5h4M16 11.5h.01M18.5 13.5h.01"/></svg>',
      review: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/></svg>',
      check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m5 12 5 5 9-10"/></svg>',
      go: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg>'
    };

    function ready() {
      return typeof state !== "undefined" && typeof localDayKey === "function" && typeof recordDailyActivity === "function" &&
             typeof renderHomeDash === "function" && !!document.querySelector("#home-dash .hd-goal");
    }
    function boot() {
      if (!ready()) { if (++tries < 160) setTimeout(boot, 250); return; }
      if (wired) return; wired = true;
      wrap();
      paint();
    }

    function today() { return (state.daily && state.daily.day === localDayKey()) ? state.daily : null; }
    function doneFlags() {
      var d = today(), ids = d ? d.done : [];
      return CATS.map(function (c) { return ids.some(function (id) { return c.test.test(String(id)); }); });
    }
    function gameOfTheDay() { return GAMES[Math.floor(Date.now() / 86400000) % GAMES.length]; }

    function dueMistakes() {
      try { return window.UTNMistakes ? window.UTNMistakes.stats().due : 0; } catch (e) { return 0; }
    }
    function lessonTitle() {
      var t = document.getElementById("hd-title");
      return t ? t.textContent.trim() : "";
    }

    function rows() {
      var f = doneFlags(), g = gameOfTheDay(), due = dueMistakes();
      return [
        { id: "learn", done: f[0], title: "Learn something new", sub: lessonTitle() ? "Next up: " + lessonTitle() : "A lesson, a skill or a grammar quiz" },
        { id: "play", done: f[1], title: "Play a game", sub: "Today: " + g.name },
        { id: "review", done: f[2], title: "Review what you know", sub: due > 0 ? "Fix " + Math.min(due, 8) + (due === 1 ? " mistake" : " mistakes") : "A quick verb review" }
      ];
    }

    function paint() {
      var goal = document.querySelector("#home-dash .hd-goal");
      if (!goal) return;
      var list = document.getElementById("dm-list");
      if (!list) {
        list = document.createElement("ul");
        list.className = "dm-list"; list.id = "dm-list"; list.setAttribute("aria-label", "Today's mission");
        goal.appendChild(list);
        list.addEventListener("click", onClick);
      }
      goal.classList.add("has-mission");
      var rs = rows(), all = rs.every(function (r) { return r.done; }), d = today();
      list.innerHTML = rs.map(function (r) {
        return '<li class="dm-row' + (r.done ? " done" : "") + '" data-id="' + r.id + '">' +
          '<span class="dm-ico">' + ICON[r.id] + "</span>" +
          '<span class="dm-txt"><b>' + r.title + "</b><small>" + (r.done ? "Done today" : r.sub) + "</small></span>" +
          (r.done ? '<span class="dm-check" aria-label="Done">' + ICON.check + "</span>"
                  : '<button type="button" class="dm-go" data-go="' + r.id + '" aria-label="' + r.title + '">Go' + ICON.go + "</button>") +
          "</li>";
      }).join("") + (all || (d && d.mission) ?
        '<li class="dm-win"><b>Mission complete!</b><small>+' + MISSION_XP + " XP" + (state.missionDays ? " · " + state.missionDays + (state.missionDays === 1 ? " mission day" : " mission days") : "") + "</small></li>" : "");
    }

    function onClick(e) {
      var b = e.target.closest && e.target.closest("[data-go]");
      if (!b) return;
      var id = b.getAttribute("data-go");
      try { if (window.UTNHaptics) window.UTNHaptics.select(); } catch (err) {}
      if (id === "learn") {
        var c = document.getElementById("hd-continue");
        if (c) c.click(); else if (typeof goto === "function") goto("niveles");
      } else if (id === "play") {
        goto(gameOfTheDay().view);
      } else if (id === "review") {
        if (dueMistakes() > 0 && window.UTNMistakes) { goto("repaso"); setTimeout(function () { try { window.UTNMistakes.open(); } catch (err) {} }, 350); }
        else goto("repaso");
      }
    }

    /* Al completar las tres misiones: un dia de mision y XP extra (una sola vez por dia) */
    function checkMission() {
      var d = today();
      if (!d || d.mission) return;
      if (!doneFlags().every(Boolean)) return;
      d.mission = true;
      state.missionDays = (state.missionDays || 0) + 1;
      var prev = state.skillsXP || 0;
      state.skillsXP = prev + MISSION_XP;
      saveProgress(state);
      if (typeof updateSkillsStatusbar === "function") { try { updateSkillsStatusbar(); } catch (e) {} }
      if (typeof queueReward === "function") {
        queueReward({ kind: "badge", icon: "award", confetti: true, title: "Mission complete! +" + MISSION_XP + " XP",
                      text: "Learn, play and review: all done today." });
      }
      if (typeof checkRewards === "function") { try { checkRewards(prev); } catch (e) {} }
    }

    function wrap() {
      var origRecord = window.recordDailyActivity, origRender = window.renderHomeDash;
      window.recordDailyActivity = function () {
        var r = origRecord.apply(this, arguments);
        try { checkMission(); paint(); } catch (e) {}
        return r;
      };
      window.renderHomeDash = function () {
        var r = origRender.apply(this, arguments);
        try { checkMission(); paint(); } catch (e) {}
        return r;
      };
    }

    window.UTNMission = { paint: paint, flags: doneFlags };
    boot();
  } catch (e) { /* si algo falla, la meta diaria sigue como antes */ }
})();
