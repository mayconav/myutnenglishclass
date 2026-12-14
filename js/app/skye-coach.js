"use strict";
/* Skye acompana la app (como copiloto, sin regaños):
   - line(): pone su carita junto a la retroalimentacion de una pregunta.
   - finish(): tarjeta de cierre con su comentario. Es el UNICO momento en que habla (con el mismo
     boton de silencio del chat); en las preguntas solo gesticula, para no cansar en el salon.
   - home(): saludo de la portada segun racha y meta del dia. NUNCA habla solo: se escucha al tocar su cara. */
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


  /* Mensaje de la portada. info = { isNew, programDone, streak, hadStreak, count, goal, bonus, bonusXP }.
     Animan, nunca culpan: una racha rota se plantea como un nuevo comienzo. */
  function homeMessage(i) {
    var left = Math.max(0, i.goal - i.count);
    if (i.programDone) return { mood: "spin", text: "You finished the whole program! Keep your skills sharp with a quick practice." };
    if (i.isNew && !i.count) return { mood: "wink", text: "Welcome aboard! I'm Skye, your copilot. Start your first lesson and I'll fly with you." };
    if (i.bonus) {
      if (i.streak >= 7) return { mood: "spin", text: "Daily goal done, and " + i.streak + " days in a row! You're on fire." };
      if (i.streak >= 2) return { mood: "happy", text: "Daily goal done! " + i.streak + " days in a row. See you tomorrow." };
      return { mood: "happy", text: "Daily goal done! Great flight today. See you tomorrow." };
    }
    if (i.count > 0) {
      if (left === 1) return { mood: "happy", text: "Just one more activity and you reach today's goal!" };
      return { mood: "happy", text: i.count + " of " + i.goal + " done. Nice start! " + left + " more to reach today's goal." };
    }
    if (i.streak > 0) return { mood: "wink", text: "Your " + i.streak + "-day streak is waiting. One quick activity keeps it going." };
    if (i.hadStreak) return { mood: "happy", text: "Fresh start today! Do " + i.goal + " activities and a new streak begins." };
    return { mood: "wink", text: "Ready when you are. Do " + i.goal + " activities today to reach your goal." };
  }

  /* Pinta (o actualiza) el saludo dentro de "host". Se llama cada vez que la portada se redibuja, asi que
     solo se reconstruye cuando el mensaje cambia: asi la cara no reinicia su animacion ni se corta su voz. */
  function home(host, info) {
    if (!host) return;
    var m = homeMessage(info);
    if (host.getAttribute("data-msg") === m.text) return;
    hush();
    host.setAttribute("data-msg", m.text);
    host.textContent = "";
    var btn = el("button", "sk-again"); btn.type = "button";
    btn.setAttribute("aria-label", "Hear Skye say it");
    var avatar = face(m.mood);
    btn.appendChild(avatar);
    btn.addEventListener("click", function () { speak(m.text, avatar, m.mood); });
    host.append(btn, el("p", "sk-bubble", m.text));
  }

  window.SkyeCoach = { line: line, finish: finish, home: home, homeMessage: homeMessage, clear: clear, hush: hush, reset: function () { streak = 0; hush(); } };
})();
