"use strict";
/* Skye acompana la app (como copiloto, sin regaños):
   - line(): pone su carita junto a la retroalimentacion de una pregunta.
   - finish(): tarjeta de cierre con su comentario. Es el UNICO momento en que habla (con el mismo
     boton de silencio del chat); en las preguntas solo gesticula, para no cansar en el salon.
   - home(): saludo de la portada segun racha y meta del dia. NUNCA habla solo: se escucha al tocar su cara.
   - Skye 3D: en las tres superficies aparece el copiloto 3D de la app (copilot3d.js) en lugar de la carita plana.
     Hay UN solo Skye 3D compartido (un solo contexto WebGL) que salta al lugar donde se le necesita: la ultima
     burbuja de la leccion, la tarjeta de cierre o el saludo de la portada. Sin WebGL, con "reducir movimiento"
     o si algo falla, se queda la carita 2D de siempre. */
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

  /* ============ SKYE 3D COMPARTIDO ============ */
  var S3 = null;
  function can3D() {
    var C = window.Capacitor, app = !!(C && C.isNativePlatform && C.isNativePlatform());
    var calm = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    return !!window.WebGLRenderingContext && (!calm || app);
  }
  function loadScript(src) { return new Promise(function (ok, bad) { var n = document.createElement("script"); n.src = src; n.onload = ok; n.onerror = bad; document.head.appendChild(n); }); }
  function load3D() {
    if (window.UTNCopilot3D) return Promise.resolve();
    return (window.THREE ? Promise.resolve() : loadScript("js/vendor/three-lite.min.js")).then(function () { return loadScript("js/app/copilot3d.js"); });
  }
  function emote(mood) {
    var s = S3;
    if (!s || !s.ctl || !s.host) return;
    try {
      if (mood === "reading") {
        s.ctl.setMood("reading"); clearTimeout(s.t);
        s.t = setTimeout(function () { try { s.ctl.setMood("idle"); } catch (e) {} }, 2600);
      } else if (mood === "idle") s.ctl.setMood("idle");
      else s.ctl.react(mood);
    } catch (e) {}
  }
  /* Mueve la boca mientras habla. Si el 3D todavia esta cargando, lo que falte se aplica en cuanto este listo. */
  function talk3D(text) {
    var s = S3; if (!s || !s.host) return;
    var ms = Math.min(9000, 700 + String(text).length * 62);
    s.talkUntil = Date.now() + ms;
    try { if (s.ctl) s.ctl.talk(ms); } catch (e) {}
  }
  function ready(s, host) {
    host.classList.add("sk-has3d");
    try { s.ctl.setActive(true); } catch (e) {}
    if (s.mood) emote(s.mood);
    var left = (s.talkUntil || 0) - Date.now();
    if (left > 400) { try { s.ctl.talk(left); } catch (e) {} }
  }
  function release(host) {
    var s = S3;
    if (!s || !host) return;
    host.classList.remove("sk-has3d");
    if (s.host !== host) return;
    s.host = null; clearTimeout(s.t);
    if (s.el.parentNode === host) host.removeChild(s.el);
    try { if (s.ctl) s.ctl.setActive(false); } catch (e) {}
  }
  /* Lleva a Skye 3D a "host" (que debe tener posicion y tamano propios). "mood" es el gesto con el que llega. */
  function stage(host, mood) {
    if (!host || !can3D()) return;
    var s = S3 || (S3 = { el: el("div", "sk-stage3d"), ctl: null, host: null, p: null, failed: false, mood: null, t: 0 });
    if (s.failed) return;
    s.el.setAttribute("aria-hidden", "true");
    if (s.host && s.host !== host) release(s.host);
    s.host = host; s.mood = mood || null;
    if (s.el.parentNode !== host) host.appendChild(s.el);
    if (s.ctl) { ready(s, host); return; }
    if (!s.p) {
      s.p = load3D().then(function () {
        s.ctl = window.UTNCopilot3D.mount(s.el, function () { s.failed = true; s.ctl = null; if (s.host) s.host.classList.remove("sk-has3d"); });
        if (!s.ctl) { s.failed = true; return; }
        try { s.ctl.setCompact(true); } catch (e) {}
      }).catch(function () { s.failed = true; }).then(function () { if (s.ctl && s.host) ready(s, s.host); });
    }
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
    var slot = el("span", "sk-slot");
    slot.appendChild(face(ok ? "happy" : "reading"));
    row.append(slot, bubble);
    stage(slot, !ok ? "reading" : (streak === 3 || streak % 5 === 0) ? "spin" : "happy");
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
      start: function () { avatar.classList.add("is-talking"); talk3D(text); },
      end: function () { talking = false; avatar.classList.remove("is-talking"); avatar.setAttribute("data-mood", mood === "spin" ? "happy" : mood); }
    });
  }

  function clear(host) {
    if (!host) return;
    var old = host.querySelector(":scope > .sk-finish");
    if (old) { release(old.querySelector(".sk-again")); old.remove(); hush(); }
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
    btn.addEventListener("click", function () { stage(btn); speak(v.text, avatar, v.mood); });
    card.append(btn, bubble);
    host.insertBefore(card, before || host.firstChild);
    stage(btn, v.mood);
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

  /* Pinta (o actualiza) una burbuja de Skye dentro de "host": m = { mood, text }. Se llama cada vez que la pantalla
     se redibuja, asi que solo se reconstruye cuando el mensaje cambia: asi la cara no reinicia su animacion ni se
     corta su voz. Si Skye 3D andaba en otra pantalla, vuelve aqui. Nunca habla sola: se escucha al tocar su cara. */
  function present(host, m) {
    if (!host) return;
    var same = host.querySelector(":scope > .sk-again");
    if (same && host.getAttribute("data-msg") === m.text) { stage(same); return; }
    hush();
    host.setAttribute("data-msg", m.text);
    host.textContent = "";
    var btn = el("button", "sk-again"); btn.type = "button";
    btn.setAttribute("aria-label", "Hear Skye say it");
    var avatar = face(m.mood);
    btn.appendChild(avatar);
    btn.addEventListener("click", function () { stage(btn); speak(m.text, avatar, m.mood); });
    host.append(btn, el("p", "sk-bubble", m.text));
    stage(btn, m.mood);
  }
  function home(host, info) { if (host) present(host, homeMessage(info)); }

  window.SkyeCoach = { line: line, finish: finish, home: home, present: present, stage: stage, homeMessage: homeMessage, clear: clear, hush: hush, reset: function () { streak = 0; hush(); } };
})();
