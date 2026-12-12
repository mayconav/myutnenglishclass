"use strict";
/* Vista de progreso (pasaporte de sellos) (app.js original: L762-L797) */
  /* ============ PROGRESS ============ */
  function renderProgress() {
    var lvl = LEVELS[state.currentLevelIndex];
    document.getElementById("summary-level").textContent = lvl.code;
    document.getElementById("summary-stamps").textContent = state.stamps.length;
    var pct = Math.round((state.stamps.length / LEVELS.length) * 100);
    document.getElementById("summary-percent").textContent = pct + "%";

    /* Pasaporte: un sello por nivel. Ganado = sello dorado con palomita; el siguiente por ganar = "in progress"; el resto, candado */
    var passport = document.getElementById("passport-stamps");
    passport.innerHTML = "";
    var nextIdx = -1;
    LEVELS.forEach(function (l, i) { if (nextIdx === -1 && state.stamps.indexOf(l.code) === -1) nextIdx = i; });
    LEVELS.forEach(function (l, i) {
      var earned = state.stamps.indexOf(l.code) !== -1;
      var cls = earned ? "earned" : (i === nextIdx ? "current" : "locked");
      var item = document.createElement("div");
      item.className = "pp-item " + cls;
      item.setAttribute("role", "listitem");
      var tag = earned ? "Stamp earned" : (i === nextIdx ? "In progress" : "Locked");
      item.setAttribute("aria-label", l.code + " " + l.name + ": " + tag);
      item.innerHTML =
        '<span class="pp-seal" aria-hidden="true"><b>' + l.code + '</b>' +
          '<i>' + UTNIcons.svg(earned ? "check" : (i === nextIdx ? "plane" : "lock")) + '</i></span>' +
        '<span class="pp-name">' + l.name + '</span>' +
        '<span class="pp-tag">' + tag + '</span>';
      passport.appendChild(item);
    });
    passport.setAttribute("role", "list");

    var list = document.getElementById("deliverables-list");
    list.innerHTML = "";
    DELIVERABLES.forEach(function (d) {
      var done = state.stamps.indexOf(d.code) !== -1;
      var li = document.createElement("li");
      li.innerHTML = '<span class="deliverable-check' + (done ? " done" : "") + '">' + (done ? "✓" : "") + "</span><span>" + d.text + "</span>";
      list.appendChild(li);
    });

    if (typeof renderBadgeShelf === "function") renderBadgeShelf();
    if (typeof renderRewardsUI === "function") renderRewardsUI();
    if (typeof renderProgressMotivation === "function") renderProgressMotivation();

    var complete = state.stamps.length === LEVELS.length;
    var cf = document.getElementById("cert-progress-fill"), cc = document.getElementById("cert-count");
    if (cf) cf.style.width = Math.round((state.stamps.length / LEVELS.length) * 100) + "%";
    if (cc) cc.textContent = state.stamps.length + " of " + LEVELS.length + " levels" + (complete ? " · ready!" : "");
    var certCard = document.getElementById("certificate-card");
    if (certCard) certCard.classList.toggle("ready", complete);
    var certBtn = document.getElementById("certificate-btn");
    var certDesc = document.getElementById("certificate-desc");
    certBtn.disabled = !complete;
    certDesc.textContent = complete
      ? "You completed all six levels! Download your program certificate."
      : "Complete all six levels (A1 to C2) to unlock your downloadable certificate.";
  }

