"use strict";
/* Skye acompana los quizzes (como copiloto, sin regaños):
   - line(): pone su carita junto a la retroalimentacion de una pregunta.
   - finish(): tarjeta de cierre con su comentario. Es el UNICO momento en que habla (con el mismo
     boton de silencio del chat); en las preguntas solo gesticula, para no cansar en el salon. */
(function () {
  var streak = 0, talking = false;

  function el(tag, cls, text) { var n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; }
  function face(mood) {
    var src = document.querySelector(".chat-fab .chat-avatar"), f;
    if (src) { f = src.cloneNode(true); f.classList.remove("chat-avatar--live"); f.setAttribute("data-mood", mood); }
    else { f = el("img"); f.src = "img/logo-128.webp"; f.alt = ""; }
    f.classList.add("sk-face");
    return f;
  }

  /* Envuelve el parrafo de retroalimentacion en una burbuja con la cara de Skye. Devuelve la racha. */
  function line(p, ok) {
    streak = ok ? streak + 1 : 0;
    if (!p || !p.parentNode) return streak;
    var row = el("div", "sk-line " + (ok ? "ok" : "bad"));
    p.parentNode.insertBefore(row, p);
    var bubble = el("div", "sk-bubble");
    bubble.appendChild(p);
    if (streak >= 3) bubble.appendChild(el("span", "sk-streak", streak + " in a row!"));
    row.append(face(ok ? "happy" : "reading"), bubble);
    return streak;
  }

  function verdict(correct, total) {
    var p = total ? correct / total : 1;
    if (p === 1) return { mood: "spin", text: "Perfect landing! Every answer is right." };
    if (p >= 0.7) return { mood: "happy", text: "Great flight! Just a little turbulence. Check the red ones." };
    if (p >= 0.5) return { mood: "wink", text: "Good start. Look at the red ones, then try again." };
    return { mood: "reading", text: "That was a tough one. Read the explanations and we'll try it again together." };
  }

  function hush() {
    if (!talking) return;
    talking = false;
    if (window.UTNSkyeVoice) window.UTNSkyeVoice.stop();
  }

  function speak(text, avatar, mood) {
    var v = window.UTNSkyeVoice;
    /* si el audio de la leccion esta sonando, no se lo pisa */
    if (!v || (typeof player !== "undefined" && player.playing)) return;
    hush();
    talking = v.say(text, "en", {
      start: function () { avatar.classList.add("is-talking"); },
      end: function () { talking = false; avatar.classList.remove("is-talking"); avatar.setAttribute("data-mood", mood === "spin" ? "happy" : mood); }
    });
  }

  function clear(host) {
    if (!host) return;
    var old = host.querySelector(":scope > .sk-finish");
    if (old) { old.remove(); hush(); }
  }

  /* Tarjeta de cierre dentro de "host", antes de "before" (o al principio). */
  function finish(host, correct, total, before) {
    if (!host) return;
    clear(host);
    streak = 0;
    var v = verdict(correct, total);
    var card = el("div", "sk-finish");
    var btn = el("button", "sk-again"); btn.type = "button";
    btn.setAttribute("aria-label", "Hear Skye again");
    var avatar = face(v.mood);
    btn.appendChild(avatar);
    var bubble = el("p", "sk-bubble", v.text);
    btn.addEventListener("click", function () { speak(v.text, avatar, v.mood); });
    card.append(btn, bubble);
    host.insertBefore(card, before || host.firstChild);
    speak(v.text, avatar, v.mood);
  }

  window.SkyeCoach = { line: line, finish: finish, clear: clear, hush: hush, reset: function () { streak = 0; hush(); } };
})();
