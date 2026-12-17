"use strict";
/* Torre de control del panel del maestro: radar con los alumnos reales, avatares, entradas y conteo.
   Solo lee el DOM que pintan auth.js / admin-insights.js y agrega adornos. */
(function () {
  var shell = document.getElementById("admin-shell");
  if (!shell) return;
  var still = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  var main = shell.querySelector(".admin-main"), body = document.getElementById("admin-table-body");
  var stats = document.getElementById("admin-stats"), timer, counted = false;

  function enter() {
    main.classList.remove("tw-enter");
    void main.offsetWidth;
    main.classList.add("tw-enter");
    clearTimeout(timer);
    timer = setTimeout(function () { main.classList.remove("tw-enter"); }, 1200);
  }

  function radar() {
    var rows = [].filter.call(body.rows, function (r) { return r.cells.length > 1; });
    main.querySelectorAll(".tw-radar").forEach(function (rd) {
      rd.textContent = "";
      rows.slice(0, 40).forEach(function (r, i) {
        var dot = document.createElement("i"), a = i * 2.4, d = 16 + (i * 23) % 30;
        dot.style.left = 50 + Math.cos(a) * d + "%";
        dot.style.top = 50 + Math.sin(a) * d + "%";
        dot.style.animationDelay = ((a / (2 * Math.PI)) % 1) * 4 + "s";
        if (r.querySelector(".admin-badge")) dot.className = "off";
        rd.appendChild(dot);
      });
    });
  }

  function avatars() {
    [].forEach.call(body.rows, function (r) {
      var c = r.cells[0];
      if (r.cells.length < 2) return;
      var name = c.textContent.trim(), p = name.split(/\s+/), h = 0;
      for (var i = 0; i < name.length; i++) h = (h * 31 + name.charCodeAt(i)) % 360;
      c.setAttribute("data-ini", ((p[0] || "")[0] + ((p[1] || "")[0] || "")).toUpperCase());
      c.style.setProperty("--h", h);
    });
  }

  function count() {
    if (counted || still || !stats.children.length) return;
    counted = true;
    stats.querySelectorAll(".admin-stat-num").forEach(function (n) {
      var end = parseInt(n.textContent, 10), t0;
      if (!end) return;
      n.textContent = "0";
      requestAnimationFrame(function step(t) {
        t0 = t0 || t;
        var p = Math.min((t - t0) / 900, 1);
        n.textContent = Math.round(end * p);
        if (p < 1) requestAnimationFrame(step);
      });
    });
  }

  main.querySelectorAll(".section-head").forEach(function (head) {
    var rd = document.createElement("div");
    rd.className = "tw-radar";
    rd.setAttribute("aria-hidden", "true");
    head.appendChild(rd);
    head.addEventListener("pointermove", function (e) {
      var b = head.getBoundingClientRect();
      head.style.setProperty("--mx", e.clientX - b.left + "px");
      head.style.setProperty("--my", e.clientY - b.top + "px");
    });
  });
  var sky = document.createElement("div");
  sky.className = "tw-sky";
  sky.setAttribute("aria-hidden", "true");
  sky.innerHTML = "<b>&#9992;&#65038;</b>";
  shell.querySelector(".admin-header").appendChild(sky);

  new MutationObserver(function () { avatars(); radar(); }).observe(body, { childList: true });
  new MutationObserver(count).observe(stats, { childList: true });
  new MutationObserver(function () { if (!shell.hidden) enter(); }).observe(shell, { attributes: true, attributeFilter: ["hidden"] });
  document.getElementById("admin-tabbar").addEventListener("click", enter);
  avatars(); radar(); count();
})();
