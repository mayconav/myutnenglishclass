/* group-goal.js — Meta semanal del grupo: "entre todos".
   En vez de poner el foco en quien va primero, muestra cuanto XP ha ganado el grupo ENTRE TODOS esta semana
   frente a una meta compartida, con hitos al 25/50/75/100 % y cuantos companeros han practicado.
   - Usa los mismos datos del ranking del grupo (leaderboards/{grupo}/members): no pide nada nuevo ni cambia reglas.
     Solo cuenta a quienes participan en el ranking (los que se ocultaron no suman ni restan).
   - Meta = 100 XP por participante por semana (se reinicia el lunes, como el ranking semanal).
   - Se muestra en Progress (tarjeta completa, arriba del ranking) y en la portada (barra dentro de la tarjeta del ranking).
   - Al llegar al 100 %, aviso de recompensa una vez por semana y por dispositivo.
   Todo en try/catch: si algo falla, el ranking queda como antes. */
(function () {
  "use strict";
  try {
    var PER_MEMBER = 100, MILESTONES = [25, 50, 75, 100], tries = 0, wired = false;

    function ready() {
      return typeof renderHomeExtras === "function" && typeof renderGroupRanking === "function" && typeof lbSorted === "function" &&
             typeof lbScore === "function" && typeof LB !== "undefined" && typeof weekStartKey === "function" && typeof lbGroup === "function";
    }
    function boot() {
      if (!ready()) { if (++tries < 160) setTimeout(boot, 250); return; }
      if (wired) return; wired = true;
      wrap();
    }

    /* Estadisticas del equipo con lo que ya se leyo del ranking (o null si no aplica o aun no hay datos) */
    function team() {
      var g = lbGroup();
      if (!g || !lbGroupUsable(g) || state.rankOptOut) return null;
      if (!LB.rows || LB.group !== g) return null;
      var rows = lbSorted("week"), total = 0, active = 0, uid = lbUid(), mine = 0;
      rows.forEach(function (r) {
        var x = lbScore(r, "week");
        total += x; if (x > 0) active++;
        if (r.uid === uid) mine = x;
      });
      var members = Math.max(1, rows.length), goal = members * PER_MEMBER;
      return { group: g, total: total, goal: goal, members: members, active: active, mine: mine, pct: Math.min(100, (total / goal) * 100) };
    }

    function ticks(pct) {
      return MILESTONES.map(function (m) {
        return '<i class="gg-tick' + (pct >= m ? " on" : "") + '" style="left:' + m + '%"><span>' + m + "</span></i>";
      }).join("");
    }

    /* ---------- Progress: tarjeta completa ---------- */
    function paintCard() {
      var sec = document.getElementById("group-ranking");
      if (!sec || sec.hidden) return;
      var card = document.getElementById("gg-card");
      var t = team();
      if (!t) { if (card) card.hidden = true; return; }
      if (!card) {
        card = document.createElement("div");
        card.className = "gg-card"; card.id = "gg-card";
        sec.insertBefore(card, sec.firstChild);
      }
      card.hidden = false;
      var done = t.pct >= 100;
      card.classList.toggle("is-done", done);
      card.innerHTML =
        '<div class="gg-top"><div><p class="gg-eyebrow">Group goal · this week</p>' +
        '<p class="gg-big"><b>' + t.total + "</b> / " + t.goal + " XP <span>together</span></p></div>" +
        '<span class="gg-badge' + (done ? " on" : "") + '" aria-hidden="true">' + (done ? "Done" : Math.floor(t.pct) + "%") + "</span></div>" +
        '<div class="gg-bar" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="' + Math.floor(t.pct) + '" aria-label="Group goal progress">' +
        '<i class="gg-fill" style="width:' + t.pct.toFixed(1) + '%"></i>' + ticks(t.pct) + "</div>" +
        '<p class="gg-sub">' + (done ? "Goal reached! Great teamwork. " : "") + "<b>" + t.active + "</b> of <b>" + t.members + "</b> classmate" + (t.members === 1 ? "" : "s") +
        " practiced this week" + (t.mine > 0 ? " · you added <b>" + t.mine + " XP</b>" : "") + ".</p>" +
        '<p class="gg-note">Everyone\'s XP counts. The goal grows with the group and resets every Monday.</p>';
      celebrate(t);
    }

    /* ---------- Portada: barra dentro de la tarjeta del ranking ---------- */
    function paintMini() {
      var rk = document.getElementById("hx-rank");
      if (!rk) return;
      var old = rk.querySelector(".gg-mini");
      if (old) old.remove();
      var t = team();
      if (!t) return;
      var el = document.createElement("div");
      el.className = "gg-mini" + (t.pct >= 100 ? " is-done" : "");
      el.innerHTML = '<div class="gg-mini-top"><span>Group goal</span><b>' + t.total + " / " + t.goal + ' XP</b></div>' +
        '<div class="gg-bar gg-bar-s"><i class="gg-fill" style="width:' + t.pct.toFixed(1) + '%"></i></div>';
      var btn = rk.querySelector("#hx-rank-go");
      rk.insertBefore(el, btn || null);
      celebrate(t);
    }

    /* Una vez por semana y por dispositivo al llegar al 100 % */
    function celebrate(t) {
      if (t.pct < 100 || typeof queueReward !== "function") return;
      var key = "utn.gg." + t.group + "." + weekStartKey();
      try { if (localStorage.getItem(key)) return; localStorage.setItem(key, "1"); } catch (e) { return; }
      queueReward({ kind: "badge", icon: "trophy", confetti: true, title: "Group goal reached!",
                    text: "Your class earned " + t.total + " XP together this week. Great teamwork!" });
    }

    /* Si aun no hay datos del grupo, se piden (con el mismo cache del ranking) y se repinta */
    function ensureData() {
      if (typeof fetchLeaderboard !== "function" || typeof lbReady !== "function" || !lbReady()) return;
      var g = lbGroup();
      if (LB.rows && LB.group === g) return;
      fetchLeaderboard(false).then(function (rows) { if (rows) { try { paintMini(); paintCard(); } catch (e) {} } });
    }

    function wrap() {
      var origHome = window.renderHomeExtras, origRank = window.renderGroupRanking;
      window.renderHomeExtras = function () {
        var r = origHome.apply(this, arguments);
        try { paintMini(); ensureData(); } catch (e) {}
        return r;
      };
      window.renderGroupRanking = function () {
        var r = origRank.apply(this, arguments);
        try { paintCard(); ensureData(); } catch (e) {}
        /* el ranking pide los datos de forma asincrona: repintar cuando lleguen */
        try { if (typeof fetchLeaderboard === "function" && typeof lbReady === "function" && lbReady()) fetchLeaderboard(false).then(function () { paintCard(); }); } catch (e) {}
        return r;
      };
    }

    window.UTNGroupGoal = { team: team, perMember: PER_MEMBER };
    boot();
  } catch (e) { /* si algo falla, el ranking queda como antes */ }
})();
