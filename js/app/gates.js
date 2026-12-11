"use strict";
/* Ruta de aprendizaje (estilo Duolingo): cada nivel es una unidad con nodos en zigzag.
   Orden por nivel: lecciones -> skill tests -> sello. Solo A1 esta abierto; cada nivel se
   desbloquea al completar TODAS las lecciones y aprobar los 4 skill tests del anterior. */
  var pendingUnlock = null;      // codigo del nivel recien desbloqueado (solo en memoria)

  function levelRequirementsMet(code) {
    var lessonsOk = LESSONS[code].every(function (_, i) { return state.completedLessons.indexOf(lessonId(code, i)) !== -1; });
    var skillsOk = SKILL_ORDER.every(function (k) { return state.skillProgress[k].indexOf(code) !== -1; });
    return lessonsOk && skillsOk;
  }

  /* Da el sello del nivel y abre el siguiente cuando ya se cumple todo. true = se acaba de completar. */
  function completeLevelIfReady(code) {
    if (state.stamps.indexOf(code) !== -1 || !levelRequirementsMet(code)) return false;
    var idx = LEVELS.findIndex(function (l) { return l.code === code; });
    state.stamps.push(code);
    if (idx === state.currentLevelIndex && idx < LEVELS.length - 1) {
      state.currentLevelIndex += 1;
      pendingUnlock = LEVELS[idx + 1].code;
    }
    saveProgress(state);
    if (typeof updateBoardingPass === "function") updateBoardingPass();
    return true;
  }

  function pathNodes(code) {
    var nodes = LESSONS[code].map(function (les, i) {
      return { kind: "lesson", i: i, label: "Lesson " + (i + 1), sub: les.title, icon: "headphones",
        done: state.completedLessons.indexOf(lessonId(code, i)) !== -1 };
    });
    SKILL_ORDER.forEach(function (k) {
      nodes.push({ kind: "skill", key: k, label: SKILL_META[k].label + " test", sub: "Pass to stamp this skill", icon: SKILL_META[k].icon,
        done: state.skillProgress[k].indexOf(code) !== -1 });
    });
    nodes.push({ kind: "stamp", label: "Level stamp", sub: "Unlocks the next level", icon: null,
      done: state.stamps.indexOf(code) !== -1 });
    return nodes;
  }

  var pathHintTimer = null;
  function pathHint(msg) {
    var el = document.getElementById("path-hint");
    if (!el) return;
    el.textContent = msg; el.hidden = false;
    if (pathHintTimer) clearTimeout(pathHintTimer);
    pathHintTimer = setTimeout(function () { el.hidden = true; }, 2600);
  }

  function openPathNode(code, levelIdx, n) {
    if (n.kind === "lesson") {
      activeLevelIndex = levelIdx; activeLessonIndex = n.i; goto("leccion");
    } else if (n.kind === "skill") {
      activeSkillsLevel = code; goto("habilidades"); openSkill(n.key);
    } else {
      pathHint(n.done ? "Level " + code + " stamped. Keep going!" : "Complete every lesson and skill test of " + code + " to earn this stamp.");
    }
  }

  function renderGates() {
    var grid = document.getElementById("gates-grid");
    grid.innerHTML = "";
    grid.className = "path";

    var hint = document.createElement("p");
    hint.id = "path-hint"; hint.className = "path-hint"; hint.hidden = true;
    hint.setAttribute("role", "status");
    grid.appendChild(hint);

    if (pendingUnlock) {
      var ban = document.createElement("div");
      ban.className = "path-unlock";
      ban.textContent = "🎉 Level " + pendingUnlock + " unlocked! Your new path is ready.";
      grid.appendChild(ban);
      pendingUnlock = null;
    }

    LEVELS.forEach(function (lvl, li) {
      var earned = state.stamps.indexOf(lvl.code) !== -1;
      var locked = li > state.currentLevelIndex;
      var nodes = pathNodes(lvl.code);
      var doneCount = nodes.filter(function (n) { return n.done || earned; }).length;
      var currentFound = false;

      var unit = document.createElement("section");
      unit.className = "path-unit" + (locked ? " locked" : "") + (earned ? " earned" : "");
      unit.dataset.level = lvl.code;
      unit.innerHTML =
        '<header class="path-unit-head">' +
          '<span class="path-unit-code">' + lvl.code + '</span>' +
          '<div class="path-unit-info"><p class="path-unit-kicker">Unit ' + (li + 1) + ' · ' + lvl.name + '</p>' +
          '<p class="path-unit-desc">' + lvl.desc + '</p></div>' +
          '<span class="path-unit-badge">' + (locked ? "🔒 Locked" : (earned ? "✓ Completed" : doneCount + "/" + nodes.length)) + '</span>' +
        '</header>';

      var track = document.createElement("div");
      track.className = "path-track";
      nodes.forEach(function (n, ni) {
        var state_ = "locked";
        if (!locked) {
          if (n.done || earned) state_ = "done";
          else if (!currentFound) { state_ = "current"; currentFound = true; }
        }
        var x = Math.round(Math.sin(ni * 1.15) * 58);
        var btn = document.createElement("button");
        btn.type = "button";
        btn.className = "path-node " + state_ + (n.kind === "stamp" ? " stamp" : "");
        btn.style.setProperty("--x", x + "px");
        btn.setAttribute("aria-label", n.label + " — " + (state_ === "done" ? "completed" : state_ === "current" ? "start here" : "locked"));
        var glyph = state_ === "locked" ? UTNIcons.svg("lock") : (state_ === "done" ? "✓" : (n.icon ? UTNIcons.svg(n.icon) : "★"));
        if (n.kind === "stamp" && state_ !== "locked") glyph = "★";
        btn.innerHTML =
          '<span class="path-node-disc">' + glyph + '</span>' +
          '<span class="path-node-text"><b>' + n.label + '</b><small>' + n.sub + '</small></span>' +
          (state_ === "current" ? '<span class="path-node-start">START</span>' : "");
        btn.addEventListener("click", function () {
          if (state_ === "locked") {
            pathHint(locked ? "Finish level " + LEVELS[li - 1].code + " to unlock " + lvl.code + "."
                            : "Complete the previous step first.");
            btn.classList.add("shake"); setTimeout(function () { btn.classList.remove("shake"); }, 420);
            return;
          }
          openPathNode(lvl.code, li, n);
        });
        track.appendChild(btn);
      });
      unit.appendChild(track);
      grid.appendChild(unit);
    });
  }
