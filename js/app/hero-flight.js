"use strict";
/* Portada del alumno, "tu proximo vuelo": sobre el saludo aparece una fila de tablero (punto en vivo, "Next flight" y
   el codigo del vuelo con letras que giran, p. ej. A2-03), y la barra de avance del nivel pasa a ser una ruta con una
   escala por leccion y un avion en la punta del avance. NO cambia ningun texto ni id original (hd-greeting, hd-title,
   hd-sub, hd-level-fill, hd-level-label, botones): solo agrega elementos. Se vuelve a pintar sola cuando
   renderHomeDash() cambia el subtitulo o la etiqueta. Todo en try/catch e idempotente. */
(function () {
  var JET = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" focusable="false">' +
    '<path d="M21 16v-2l-8-5V3.5a1.5 1.5 0 0 0-3 0V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5z"/></svg>';

  function el(tag, cls, html) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (html) n.innerHTML = html;
    return n;
  }

  /* "A2 · Elementary — Lesson 3 of 6"  ->  { code: "A2", n: 3, of: 6 }   (null si el alumno ya termino el programa) */
  function parseSub(txt) {
    var m = /^\s*([A-C][12])\b[^—]*—\s*Lesson\s+(\d+)\s+of\s+(\d+)/i.exec(txt || "");
    return m ? { code: m[1].toUpperCase(), n: +m[2], of: +m[3] } : null;
  }
  /* "2 of 6 lessons in A2"  ->  { done: 2, of: 6, code: "A2" } */
  function parseLabel(txt) {
    var m = /(\d+)\s+of\s+(\d+)\s+lessons\s+in\s+([A-C][12])/i.exec(txt || "");
    return m ? { done: +m[1], of: +m[2], code: m[3].toUpperCase() } : null;
  }
  function nextCode(code) {
    var all = ["A1", "A2", "B1", "B2", "C1", "C2"], i = all.indexOf(code);
    return i === -1 || i === all.length - 1 ? "HOME" : all[i + 1];
  }
  function pad(n) { return (n < 10 ? "0" : "") + n; }

  function flap(text) {
    var out = "";
    for (var i = 0; i < text.length; i++) out += '<i style="--i:' + i + '">' + text.charAt(i) + "</i>";
    return out;
  }

  function build(hs) {
    var row = el("div", "hs-flight");
    row.setAttribute("aria-hidden", "true");
    row.innerHTML = '<span class="hs-live"></span><span class="hs-nf">Next flight</span><b class="hs-code"></b><span class="hs-jet-mini">' + JET + "</span>";
    var greet = hs.querySelector("#hd-greeting");
    if (greet) hs.insertBefore(row, greet); else hs.insertBefore(row, hs.firstChild);

    var lvl = hs.querySelector(".hd-level");
    var route = null;
    if (lvl) {
      route = el("div", "hs-route");
      route.setAttribute("aria-hidden", "true");
      route.innerHTML = '<span class="hs-end hs-from"></span><span class="hs-end hs-to"></span><div class="hs-stops"></div><span class="hs-jet">' + JET + "</span>";
      lvl.appendChild(route);
    }
    return { row: row, code: row.querySelector(".hs-code"), route: route };
  }

  function paint(hs, parts) {
    var sub = hs.querySelector("#hd-sub"), label = hs.querySelector("#hd-level-label");
    var s = parseSub(sub && sub.textContent), l = parseLabel(label && label.textContent);

    /* Fila de vuelo */
    var text = s ? s.code + "-" + pad(s.n) : "";
    parts.row.hidden = !s;
    if (s && parts.code.getAttribute("data-v") !== text) {
      parts.code.setAttribute("data-v", text);
      parts.code.innerHTML = flap(text);
      parts.code.classList.remove("is-flip"); void parts.code.offsetWidth; parts.code.classList.add("is-flip");
    }

    /* Ruta */
    if (!parts.route) return;
    var ok = !!(l && s);
    parts.route.hidden = !ok;
    if (!ok) return;
    var n = Math.max(1, l.of), done = Math.max(0, Math.min(n, l.done));
    var stops = parts.route.querySelector(".hs-stops");
    var sig = n + ":" + done;
    if (stops.getAttribute("data-sig") !== sig) {
      stops.setAttribute("data-sig", sig);
      var html = "";
      for (var k = 0; k <= n; k++) {
        var cls = k < done ? "is-done" : (k === done && done < n ? "is-here" : (k === n && done === n ? "is-done" : ""));
        html += '<i class="hs-stop ' + cls + '" style="left:' + ((k / n) * 100).toFixed(2) + '%"></i>';
      }
      stops.innerHTML = html;
    }
    parts.route.style.setProperty("--hs-p", ((done / n) * 100).toFixed(2) + "%");
    parts.route.querySelector(".hs-from").textContent = l.code;
    parts.route.querySelector(".hs-to").textContent = nextCode(l.code);
  }

  function init() {
    try {
      var hs = document.querySelector(".hero-student");
      if (!hs || hs.hasAttribute("data-hsf")) return;
      hs.setAttribute("data-hsf", "1");
      var parts = build(hs);
      function go() { try { paint(hs, parts); } catch (e) { /* queda como estaba */ } }
      go();
      if (window.MutationObserver) {
        var mo = new MutationObserver(go);
        ["#hd-sub", "#hd-level-label"].forEach(function (sel) {
          var t = hs.querySelector(sel);
          if (t) mo.observe(t, { childList: true, characterData: true, subtree: true });
        });
      }
      hs.classList.add("hsf-on");
    } catch (e) { /* si algo falla, el panel queda como estaba */ }
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
  window.heroFlight = { init: init, parseSub: parseSub, parseLabel: parseLabel };
})();
