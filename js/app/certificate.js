"use strict";
/* Pasaporte completado (certificado) y modal de felicitacion (app.js original: L798-L902) */
  /* ============ CERTIFICATE ============ */
  function drawCertificate() {
    var canvas = document.getElementById("certificate-canvas");
    var ctx = canvas.getContext("2d");
    var w = canvas.width, h = canvas.height;
    var BLUE = "#0C4EB8", RED = "#E2141B", GREEN = "#0C9C61", INK = "#16181A", GREY = "#565B5E", GOLD = "#FFC23C", GOLD_DEEP = "#B98300";
    var SANS = "'Public Sans', 'Segoe UI', sans-serif", SERIF = "'Fraunces', Georgia, serif";

    ctx.fillStyle = "#FAFBFA";
    ctx.fillRect(0, 0, w, h);

    /* tricolor stripes, top and bottom */
    var stripeH = 16;
    [BLUE, RED, GREEN].forEach(function (c, i) {
      ctx.fillStyle = c;
      ctx.fillRect((w / 3) * i, 0, w / 3, stripeH);
      ctx.fillRect((w / 3) * i, h - stripeH, w / 3, stripeH);
    });

    /* border */
    ctx.strokeStyle = "#121212";
    ctx.lineWidth = 3;
    ctx.strokeRect(24, 40, w - 48, h - 80);

    ctx.textAlign = "center";
    ctx.textBaseline = "alphabetic";
    ctx.fillStyle = GREY;
    ctx.font = "13px " + SANS;
    ctx.fillText("UNIVERSIDAD TECNOLÓGICA DE NEZAHUALCÓYOTL · SOCIAL SERVICE PROGRAM", w / 2, 88);

    ctx.fillStyle = BLUE;
    ctx.font = "600 42px " + SERIF;
    ctx.fillText("Passport of Completion", w / 2, 144);

    ctx.fillStyle = INK;
    ctx.font = "17px " + SERIF;
    ctx.fillText("This passport belongs to", w / 2, 200);

    ctx.fillStyle = RED;
    ctx.font = "bold 34px " + SANS;
    ctx.fillText(state.profile.name, w / 2, 250);

    ctx.fillStyle = INK;
    ctx.font = "17px " + SERIF;
    wrapText(ctx, "left Nezahualcóyotl on the MyUTNEnglishClass route and cleared all six gates of the Common European Framework, from A1 to C2.", w / 2, 292, w - 220, 24);

    /* the six stamps, one per level, with the day each one was earned */
    var n = LEVELS.length, gap = (w - 200) / n, r = 44, cy = 420;
    LEVELS.forEach(function (l, i) {
      var cx = 100 + gap * i + gap / 2;
      var earned = state.stamps.indexOf(l.code) !== -1;
      ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fillStyle = earned ? GOLD : "#EEF0F1"; ctx.fill();
      ctx.lineWidth = 3; ctx.strokeStyle = earned ? GOLD_DEEP : "#C9CDD0"; ctx.stroke();
      ctx.beginPath(); ctx.arc(cx, cy, r - 7, 0, Math.PI * 2);
      ctx.lineWidth = 1.5; ctx.strokeStyle = earned ? "rgba(58,42,0,.55)" : "#C9CDD0"; ctx.stroke();
      ctx.fillStyle = earned ? "#3A2A00" : GREY;
      ctx.font = "bold 24px " + SANS;
      ctx.textBaseline = "middle";
      ctx.fillText(l.code, cx, cy + 1);
      ctx.textBaseline = "alphabetic";
      ctx.fillStyle = INK;
      ctx.font = "bold 13px " + SANS;
      ctx.fillText(l.stamp, cx, cy + r + 24);
      var d = earned ? fmtPassDate(stampDate(l.code), true) : "";
      if (d) {
        ctx.fillStyle = GREY;
        ctx.font = "12px " + SANS;
        ctx.fillText(d, cx, cy + r + 42);
      }
    });

    /* flight stats */
    var pf = passportFacts();
    ctx.fillStyle = GREY;
    ctx.font = "14px " + SANS;
    ctx.fillText(pf.flights + " lessons landed  ·  " + pf.days + " days on board", w / 2, 548);

    var today = new Date();
    var fecha = today.toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" });
    ctx.fillText("Issued on " + fecha, w / 2, 574);

    /* circular seal, bottom right */
    var cx2 = w - 118, cy2 = h - 108, r2 = 46;
    ctx.beginPath(); ctx.arc(cx2, cy2, r2, 0, Math.PI * 2); ctx.fillStyle = BLUE; ctx.fill();
    ctx.beginPath(); ctx.arc(cx2, cy2, r2 * 0.78, 0, Math.PI * 2); ctx.fillStyle = "#FAFBFA"; ctx.fill();
    ctx.beginPath(); ctx.arc(cx2, cy2, r2 * 0.78, 0, Math.PI * 2); ctx.lineWidth = 4; ctx.strokeStyle = RED; ctx.stroke();
    ctx.beginPath(); ctx.arc(cx2, cy2, r2 * 0.55, 0, Math.PI * 2); ctx.fillStyle = GREEN; ctx.fill();
    ctx.beginPath(); ctx.arc(cx2, cy2, r2 * 0.4, 0, Math.PI * 2); ctx.fillStyle = "#FAFBFA"; ctx.fill();
    ctx.fillStyle = BLUE;
    ctx.font = "bold 15px " + SANS;
    ctx.textBaseline = "middle";
    ctx.fillText("UT", cx2, cy2 + 1);
    ctx.textBaseline = "alphabetic";

    ctx.textAlign = "left";
    ctx.fillStyle = INK;
    ctx.font = "13px " + SANS;
    ctx.fillText("Social Service Program", 70, h - 100);
    ctx.fillText("Education, Arts, Culture and Sports", 70, h - 80);
  }

  function wrapText(ctx, text, x, y, maxWidth, lineHeight) {
    var words = text.split(" ");
    var line = "";
    var lines = [];
    words.forEach(function (word) {
      var test = line + word + " ";
      if (ctx.measureText(test).width > maxWidth && line !== "") {
        lines.push(line);
        line = word + " ";
      } else {
        line = test;
      }
    });
    lines.push(line);
    lines.forEach(function (l, i) { ctx.fillText(l.trim(), x, y + i * lineHeight); });
  }

  document.getElementById("certificate-btn").addEventListener("click", function () {
    drawCertificate();
    var canvas = document.getElementById("certificate-canvas");
    var link = document.createElement("a");
    link.download = "Passport-MyUTNEnglishClass-" + state.profile.name.replace(/\s+/g, "_") + ".png";
    link.href = canvas.toDataURL("image/png");
    link.click();
  });

  /* ============ CONGRATULATIONS MODAL ============ */
  function openCongratsModal() { document.getElementById("congrats-modal").hidden = false; }
  function closeCongratsModal() { document.getElementById("congrats-modal").hidden = true; }
  document.getElementById("congrats-close").addEventListener("click", function () {
    closeCongratsModal();
    goto("progreso");
  });

