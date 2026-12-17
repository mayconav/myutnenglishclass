/* skye-party.js — Skye aparece a celebrar las rachas (3, 5 y cada 5) y anima si se rompe una.
   No habla en voz alta (salon de clases). Escucha el evento "al:combo" que lanza alive.js. */
(function () {
  "use strict";
  var box, stage, title, note, ctl = null, hideT = 0, loading = false;
  var calm = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function script(src) {
    return new Promise(function (ok, bad) {
      var n = document.createElement("script"); n.src = src; n.onload = ok; n.onerror = bad; document.head.appendChild(n);
    });
  }
  function build() {
    box = document.createElement("div"); box.className = "sp-box"; box.setAttribute("role", "status"); box.hidden = true;
    var bubble = document.createElement("p"); bubble.className = "sp-bubble";
    title = document.createElement("b"); note = document.createElement("span");
    bubble.appendChild(title); bubble.appendChild(note);
    stage = document.createElement("div"); stage.className = "sp-stage";
    var face = document.createElement("img"); face.src = "img/logo-128.webp"; face.alt = ""; stage.appendChild(face);
    box.appendChild(stage); box.appendChild(bubble);
    box.addEventListener("click", hide);
    document.body.appendChild(box);
  }
  function load3D(mood) {
    if (ctl || loading || calm || !window.WebGLRenderingContext) return;
    loading = true;
    (window.UTNCopilot3D ? Promise.resolve() :
      (window.THREE ? Promise.resolve() : script("js/vendor/three-lite.min.js")).then(function () { return script("js/app/copilot3d.js"); })
    ).then(function () {
      ctl = window.UTNCopilot3D.mount(stage, function () { ctl = null; stage.classList.remove("has-3d"); });
      if (!ctl) return;
      stage.classList.add("has-3d");
      if (box.hidden) ctl.setActive(false); else { ctl.setActive(true); ctl.react(mood); }
    }).catch(function () {}).then(function () { loading = false; });
  }
  function hide() {
    clearTimeout(hideT);
    if (box) box.hidden = true;
    if (ctl) ctl.setActive(false);
  }
  function confetti() {
    if (calm) return;
    var colors = ["#E8B93A", "#0C4EB8", "#C8102E", "#00843D"];
    for (var i = 0; i < 24; i++) {
      var p = document.createElement("i");
      p.className = "sp-bit"; p.setAttribute("aria-hidden", "true"); p.style.background = colors[i % 4];
      p.style.left = Math.random() * 100 + "vw";
      p.style.animationDelay = Math.random() * 0.4 + "s";
      p.addEventListener("animationend", p.remove.bind(p));
      document.body.appendChild(p);
    }
  }
  function show(head, text, mood) {
    if (!box) build();
    title.textContent = head; note.textContent = text;
    box.hidden = false;
    if (ctl) { ctl.setActive(true); ctl.react(mood); } else load3D(mood);
    clearTimeout(hideT);
    hideT = setTimeout(hide, 3200);
  }

  document.addEventListener("al:combo", function (e) {
    try {
      var n = e.detail.combo, lost = e.detail.lost;
      if (lost >= 3) return show("No worries!", "You had " + lost + " in a row. Start a new streak.", "nod");
      if (n === 3) return show("3 in a row!", "You're warming up.", "happy");
      if (n === 5) { confetti(); return show("5 in a row!", "You're flying now.", "spin"); }
      if (n && n % 5 === 0) { confetti(); return show(n + " in a row!", "Captain level. Amazing!", "spin"); }
    } catch (err) {}
  });
})();
