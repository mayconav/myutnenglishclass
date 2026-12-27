/* skye-scenarios.js — Conversaciones con Skye: role-play de 6 turnos (aeropuerto, cafeteria, entrevista de TI).
   Se monta dentro del chat que ya existe (js/app/chat.js) sin cambiarlo:
   - Agrega la fila "Role-play" a las sugerencias del chat (solo cuando la conversacion esta vacia).
   - Al elegir un escenario, Skye abre la escena (texto local, no gasta pregunta) y cada respuesta del alumno
     viaja al mismo /api/chat con el id del escenario (lista cerrada en el servidor). Cada respuesta cuenta como 1 de
     las 20 preguntas diarias, igual que el chat normal; el escenario dura 6 turnos como maximo.
   - Skye corrige con una linea "Tip:" y, en el ultimo turno, cierra la escena con "Well done! Feedback: ...".
   - Al completar los 6 turnos: +5 XP (hasta 2 veces al dia), cuenta como actividad del dia y como "Learn" de la mision.
   Todo en try/catch: si algo falla, el chat sigue como antes. */
(function () {
  "use strict";
  try {
    var MAX_TURNS = 6, XP = 5, XP_PER_DAY = 2, tries = 0;
    var SCENES = {
      airport: { label: "Airport", title: "At the airport", opening: "Good morning! Welcome to Neza International Airport. May I see your passport and boarding pass, please?" },
      cafe: { label: "Cafe", title: "At a cafe", opening: "Hi there! Welcome to Cafe Azteca. What can I get for you today?" },
      interview: { label: "IT interview", title: "IT job interview", opening: "Hello, and thank you for coming in. Please, tell me a little about yourself." }
    };
    var active = null, box, log, chips, input, banner, origPlaceholder = "";

    function mount() {
      box = document.querySelector(".chat-box");
      chips = box && box.querySelector(".chat-chips");
      log = box && box.querySelector(".chat-log");
      input = box && box.querySelector(".chat-form input");
      if (!chips || !log) { if (++tries < 160) setTimeout(mount, 300); return; }
      if (chips.querySelector(".sc-row")) return;
      origPlaceholder = input ? input.placeholder : "";

      var row = document.createElement("div");
      row.className = "sc-row";
      row.innerHTML = '<span class="sc-label">Role-play</span>' + Object.keys(SCENES).map(function (id) {
        return '<button type="button" class="sc-chip" data-sc="' + id + '">' + SCENES[id].label + "</button>";
      }).join("");
      chips.insertBefore(row, chips.firstChild);
      row.addEventListener("click", function (e) {
        var b = e.target.closest && e.target.closest("[data-sc]");
        if (b) start(b.getAttribute("data-sc"));
      });

      /* Si el chat se reinicia (cierre de sesion, cambio de alumno): se cancela el escenario */
      new MutationObserver(function () {
        if (active && !log.querySelector(".chat-msg")) { active = null; banner = null; restoreInput(); }
        styleTips();
      }).observe(log, { childList: true, subtree: true, characterData: true });

      wrapFetch();
    }

    /* ---------- inicio y fin ---------- */
    function el(tag, cls, html) { var n = document.createElement(tag); if (cls) n.className = cls; if (html != null) n.innerHTML = html; return n; }

    function start(id) {
      if (active || !SCENES[id]) return;
      var s = SCENES[id];
      active = { id: id, turns: 0 };
      chips.hidden = true;
      banner = el("div", "sc-banner",
        '<div class="sc-bt"><b>Role-play · ' + s.title + '</b><small class="sc-turn">Turn 0 of ' + MAX_TURNS + "</small></div>" +
        '<button type="button" class="sc-end">End</button>');
      banner.querySelector(".sc-end").addEventListener("click", function () { finish(false); });
      log.appendChild(banner);
      log.appendChild(el("small", "sc-cost", "Each reply uses 1 of your 20 daily questions. Try to answer in English!"));
      var av = log.querySelector(".chat-avatar"), r = el("div", "chat-row");
      if (av) r.appendChild(av.cloneNode(true));
      var m = el("p", "chat-msg bot"); m.textContent = s.opening; r.appendChild(m);
      log.appendChild(r);
      if (input) { input.placeholder = "Reply to Skye…"; try { input.focus({ preventScroll: true }); } catch (e) {} }
      log.scrollTop = log.scrollHeight;
      try { if (window.UTNHaptics) window.UTNHaptics.tap(); } catch (e) {}
    }
    function restoreInput() { if (input) input.placeholder = origPlaceholder; }
    function paintTurn() {
      var t = banner && banner.querySelector(".sc-turn");
      if (t && active) t.textContent = "Turn " + Math.min(active.turns, MAX_TURNS) + " of " + MAX_TURNS;
    }

    function finish(completed) {
      var cur = active; active = null;
      restoreInput();
      chips.hidden = false;
      if (banner) {
        banner.classList.add("is-over");
        var b = banner.querySelector(".sc-end"); if (b) b.remove();
        banner.querySelector(".sc-turn").textContent = completed ? "Completed" : "Ended";
      }
      var xp = completed && cur ? reward(cur) : 0;
      var done = el("div", "sc-done", completed
        ? "<b>Role-play complete!</b><span>" + (xp > 0 ? "+" + xp + " XP earned. " : "") + "Pick another scenario below, or keep asking Skye anything.</span>"
        : "<span>Role-play ended. You can start another one below, or keep asking Skye anything.</span>");
      log.appendChild(done);
      log.scrollTop = log.scrollHeight;
      banner = null;
    }

    /* XP (hasta 2 veces por dia en este dispositivo) y actividad del dia */
    function reward(cur) {
      var xp = 0;
      try {
        var key = "utn.sc.xp." + (typeof localDayKey === "function" ? localDayKey() : "d"), n = parseInt(localStorage.getItem(key) || "0", 10) || 0;
        if (n < XP_PER_DAY && typeof state !== "undefined") {
          localStorage.setItem(key, String(n + 1));
          var prev = state.skillsXP || 0; state.skillsXP = prev + XP; xp = XP;
          if (typeof saveProgress === "function") saveProgress(state);
          if (typeof updateSkillsStatusbar === "function") { try { updateSkillsStatusbar(); } catch (e) {} }
          if (typeof checkRewards === "function") { try { checkRewards(prev); } catch (e) {} }
        }
        if (typeof recordDailyActivity === "function") recordDailyActivity("scenario:" + cur.id);
        if (window.UTNHaptics) window.UTNHaptics.success();
        if (window.UTNSound) window.UTNSound.play("success");
      } catch (e) {}
      return xp;
    }

    /* ---------- viaja con la peticion de chat: agrega el escenario y cuenta turnos ---------- */
    function wrapFetch() {
      var orig = window.fetch;
      if (typeof orig !== "function" || orig.__scWrapped) return;
      var wrapped = function (url, opts) {
        var cur = active;
        try {
          if (cur && String(url).indexOf("/api/chat") !== -1 && opts && typeof opts.body === "string") {
            var b = JSON.parse(opts.body);
            cur.turns += 1;
            b.scenario = cur.id;
            if (cur.turns >= MAX_TURNS) b.final = true;
            if (cur.turns === 1 && Array.isArray(b.messages)) b.messages = b.messages.slice(-1);   // la escena es nueva: sin contexto de antes
            opts = Object.assign({}, opts, { body: JSON.stringify(b) });
            paintTurn();
            var p = orig.call(this, url, opts);
            p.then(function (res) {
              if (!res.ok) { cur.turns = Math.max(0, cur.turns - 1); paintTurn(); return; }          // un error no gasta turno
              res.clone().text().then(function () {
                if (active === cur && cur.turns >= MAX_TURNS) finish(true);
              }, function () {});
            }, function () { cur.turns = Math.max(0, cur.turns - 1); paintTurn(); });
            return p;
          }
        } catch (e) { /* si algo sale mal, la peticion sale tal cual */ }
        return orig.apply(this, arguments);
      };
      wrapped.__scWrapped = true;
      window.fetch = wrapped;
    }

    /* ---------- las lineas "Tip:" y "Feedback:" de Skye se muestran destacadas ---------- */
    var styling = false;
    function styleTips() {
      if (styling) return;
      styling = true;
      try {
        Array.prototype.forEach.call(log.querySelectorAll(".chat-msg.bot"), function (m) {
          if (m.querySelector(".sc-tip, .sc-fb") || m.children.length) return;
          var t = m.textContent;
          if (!/(^|\n)\s*(Tip:|Well done!|Feedback:)/.test(t)) return;
          var lines = t.split(/\n+/), main = [], extra = [];
          lines.forEach(function (ln) { (/^\s*(Tip:|Well done!|Feedback:)/.test(ln) || extra.length ? extra : main).push(ln.trim()); });
          if (!extra.length) return;
          m.textContent = "";
          if (main.length) m.appendChild(el("span", "sc-main", "")).textContent = main.join(" ");
          var cls = /^(Well done!|Feedback:)/.test(extra[0]) ? "sc-fb" : "sc-tip";
          var ex = m.appendChild(el("span", cls, "")); ex.textContent = extra.join(" ");
        });
      } catch (e) {}
      styling = false;
    }

    window.UTNScenarios = { start: start, active: function () { return active; } };
    mount();
  } catch (e) { /* si algo falla, el chat sigue como antes */ }
})();
