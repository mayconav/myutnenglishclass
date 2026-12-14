"use strict";
/* Recorrido de bienvenida con Skye ("briefing de pre-vuelo").
   - Se muestra solo, una vez, a las cuentas NUEVAS: el registro guarda progress.tour = "pending" y al terminar
     o saltarlo pasa a "done". Las cuentas anteriores no tienen la marca, asi que no lo ven de golpe;
     pueden abrirlo cuando quieran desde su perfil ("Take the tour with Skye").
   - La marca vive en progress (lo unico que un alumno puede escribir en Firestore), asi que sigue a la cuenta
     entre celular, web y APK.
   - Siempre se puede saltar (boton Skip o Esc). Cada paso tiene su version en espanol. */
(function () {
  var STEPS = [
    { id: "welcome", act: "wave", target: null, mood: "happy",
      en: { title: "Welcome aboard!", text: "Hi! I'm Skye, your English copilot at UTN. Let me show you around. It only takes a minute." },
      es: { title: "¡Bienvenido a bordo!", text: "¡Hola! Soy Skye, tu copiloto de inglés en la UTN. Te enseño la app en un minuto." } },
    { id: "learn", act: "nod", target: '[data-nav="aprender"]', mood: "wink",
      en: { title: "Learn", text: "Six levels, from A1 to C2. Each lesson has audio, practice and a quiz." },
      es: { title: "Learn", text: "Seis niveles, de A1 a C2. Cada lección trae audio, práctica y un quiz." } },
    { id: "games", act: "happy", target: '[data-nav="juegos"]', mood: "happy",
      en: { title: "Games", text: "Bingo, crosswords, word search and memory. Practice without it feeling like homework." },
      es: { title: "Games", text: "Bingo, crucigramas, sopa de letras y memorama. Practicas sin sentir que es tarea." } },
    { id: "progress", act: "wink", target: '[data-nav="progreso"]', mood: "happy",
      en: { title: "Progress", text: "Earn XP, keep your daily streak and collect a passport stamp for every level." },
      es: { title: "Progress", text: "Gana XP, mantén tu racha diaria y junta un sello en tu pasaporte por cada nivel." } },
    { id: "help", act: "wave", target: ".chat-fab", mood: "wink",
      en: { title: "I'm always here", text: "Stuck? Tap Help and ask me anything, in English or Spanish. You can even talk to me with the microphone." },
      es: { title: "Aquí estoy siempre", text: "¿Te atoraste? Toca Help y pregúntame lo que quieras, en inglés o en español. Incluso puedes hablarme con el micrófono." } },
    { id: "go", act: "spin", target: null, mood: "spin", final: true,
      en: { title: "Ready for takeoff?", text: "Your first lesson is waiting. Let's fly!", go: "Start your first lesson", later: "Maybe later" },
      es: { title: "¿Listo para despegar?", text: "Tu primera lección te está esperando. ¡Vamos!", go: "Empezar mi primera lección", later: "Más tarde" } }
  ];
  var BONUS_XP = 10;
  var run = null; /* recorrido en curso */

  function lang() { try { return localStorage.getItem("utn-tour-lang") === "es" ? "es" : "en"; } catch (e) { return "en"; } }
  function setLang(l) { try { localStorage.setItem("utn-tour-lang", l); } catch (e) {} }
  function t(en, es) { return lang() === "es" ? es : en; }

  /* Primer elemento visible que cumple el selector: en celular se ve la barra inferior y en escritorio, la de arriba. */
  function visible(selector) {
    if (!selector) return null;
    var list = document.querySelectorAll(selector);
    for (var i = 0; i < list.length; i++) {
      var el = list[i];
      if (el.hidden || (el.closest && el.closest("[hidden]"))) continue;
      var r = el.getBoundingClientRect();
      if (r.width > 0 && r.height > 0) return el;
    }
    return null;
  }

  function el(tag, cls, text) { var n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; }

  function skyeFace() {
    var src = document.querySelector(".chat-fab .chat-avatar");
    var face = src ? src.cloneNode(true) : null;
    if (face) { face.classList.remove("chat-avatar--live"); face.setAttribute("data-mood", "idle"); return face; }
    var img = el("img", "tour-logo"); img.src = "img/logo-128.webp"; img.alt = ""; img.width = img.height = 48; return img;
  }

  function place() {
    if (!run) return;
    var step = STEPS[run.i], target = visible(step.target), card = run.card, spot = run.spot;
    var vw = window.innerWidth || 360, vh = window.innerHeight || 640;
    if (!target) {
      run.overlay.classList.add("no-target"); spot.hidden = true;
      card.style.left = card.style.top = card.style.bottom = ""; card.classList.add("center");
      return;
    }
    run.overlay.classList.remove("no-target"); card.classList.remove("center");
    var r = target.getBoundingClientRect(), pad = 6;
    spot.hidden = false;
    spot.style.left = (r.left - pad) + "px"; spot.style.top = (r.top - pad) + "px";
    spot.style.width = (r.width + pad * 2) + "px"; spot.style.height = (r.height + pad * 2) + "px";
    var cw = Math.min(340, vw - 24), left = Math.max(12, Math.min(r.left + r.width / 2 - cw / 2, vw - cw - 12));
    card.style.width = cw + "px"; card.style.left = left + "px";
    if (r.top + r.height / 2 > vh / 2) { card.style.top = ""; card.style.bottom = (vh - r.top + 14) + "px"; }
    else { card.style.bottom = ""; card.style.top = (r.bottom + 14) + "px"; }
  }

  function soundButton() {
    var v = window.UTNSkyeVoice, on = v.enabled();
    var b = el("button", "tour-sound"); b.type = "button";
    b.setAttribute("aria-pressed", String(on));
    b.setAttribute("aria-label", on ? t("Mute voice", "Silenciar voz") : t("Turn voice on", "Activar voz"));
    b.title = b.getAttribute("aria-label");
    b.innerHTML = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 5 6 9H2v6h4l5 4z"/>'
      + (on ? '<path d="M15.5 8.5a5 5 0 0 1 0 7"/><path d="M19 5a10 10 0 0 1 0 14"/>' : '<path d="m16 9 6 6M22 9l-6 6"/>') + '</svg>';
    b.addEventListener("click", function (e) {
      e.stopPropagation();
      v.setEnabled(!on); render(); place(); voice();
      var again = run && run.card.querySelector(".tour-sound");
      setTimeout(function () { if (again) again.focus(); }, 10);
    });
    return b;
  }

  function render() {
    var step = STEPS[run.i], c = run.content, L = lang(), txt = step[L];
    c.textContent = "";
    var head = el("div", "tour-head");
    var face = skyeFace(); face.classList.add("tour-skye"); face.setAttribute("data-mood", step.mood || "idle");
    var title = el("p", "tour-title", txt.title); title.id = "tour-title";
    var langBtn = el("button", "tour-lang", L === "es" ? "See in English" : "Ver en español"); langBtn.type = "button";
    langBtn.addEventListener("click", function () { setLang(L === "es" ? "en" : "es"); render(); place(); voice(); });
    head.append(face, title, langBtn);
    if (window.UTNSkyeVoice) head.appendChild(soundButton());
    var body = el("p", "tour-text", txt.text); body.id = "tour-text";
    var foot = el("div", "tour-foot");
    var dots = el("span", "tour-dots", (run.i + 1) + " / " + STEPS.length); dots.setAttribute("aria-label", t("Step ", "Paso ") + (run.i + 1) + t(" of ", " de ") + STEPS.length);
    var skip = el("button", "tour-skip", step.final ? txt.later : t("Skip", "Saltar")); skip.type = "button";
    skip.addEventListener("click", function () { finish(step.final ? "later" : "skip"); });
    var actions = el("div", "tour-actions");
    if (run.i > 0 && !step.final) {
      var back = el("button", "tour-back", t("Back", "Atrás")); back.type = "button";
      back.addEventListener("click", function () { go(run.i - 1); });
      actions.appendChild(back);
    }
    var next = el("button", "tour-next btn btn-primary btn-sm", step.final ? txt.go : t("Next", "Siguiente")); next.type = "button";
    next.addEventListener("click", function () { if (step.final) finish("go"); else go(run.i + 1); });
    actions.appendChild(next);
    foot.append(dots, skip, actions);
    c.append(head, body, foot);
    run.next = next;
    setTimeout(function () { try { next.focus(); } catch (e) {} }, 0);
  }

  function go(i) { run.i = i; render(); place(); cue(); voice(); }

  /* Skye lee el paso en voz alta, en el idioma que se esta viendo (voz de chat.js). */
  function voice() {
    var v = window.UTNSkyeVoice;
    if (!run || !v) return;
    var r = run, i = r.i, L = lang(), txt = STEPS[i][L], step = STEPS[i];
    r.blocked = false; r.talkUntil = 0;
    r.voiced = v.say(step.final ? txt.title + " " + txt.text : txt.text, L, {
      start: function (ms) { if (run === r && r.i === i) { r.talkUntil = Date.now() + ms; mouth(); } },
      end: function () {
        if (run !== r) return;
        var was = r.talkUntil > Date.now(); r.talkUntil = 0; clearTimeout(r.tTalk);
        if (was && r.ctl) { try { r.ctl.react("happy"); } catch (e) {} }
      },
      blocked: function () { if (run === r) r.blocked = true; }
    });
  }

  /* La boca se mueve mientras suena la voz, despues de que Skye termine su gesto. */
  function mouth() {
    if (!run || !run.ctl) return;
    var r = run, c = r.ctl;
    clearTimeout(r.tTalk);
    r.tTalk = setTimeout(function () {
      var left = r.talkUntil - Date.now();
      if (run === r && r.ctl === c && left > 0) { try { c.talk(left); } catch (e) {} }
    }, Math.max(0, r.gestureEnd - Date.now()));
  }

  /* Skye 3D actua en cada paso: hace su gesto, habla mientras dura el texto y mira hacia lo que se resalta. */
  function cue() {
    if (!run || !run.ctl) return;
    var c = run.ctl, step = STEPS[run.i], len = step[lang()].text.length, target = visible(step.target);
    clearTimeout(run.tTalk); clearTimeout(run.tLook);
    try { c.react(step.act || "happy"); } catch (e) {}
    run.gestureEnd = Date.now() + 900;
    if (run.voiced) mouth(); /* con voz, la boca sigue al audio */
    else run.tTalk = setTimeout(function () { if (run && run.ctl === c) { try { c.talk(Math.min(6000, 600 + len * 45)); } catch (e) {} } }, 900);
    if (target) {
      run.tLook = setTimeout(function () {
        if (!run || run.ctl !== c) return;
        var r = target.getBoundingClientRect(), cr = run.card.getBoundingClientRect();
        var gx = Math.max(-1, Math.min(1, ((r.left + r.width / 2) - (cr.left + cr.width / 2)) / 300));
        try { c.glance(gx, r.top > cr.top ? 0.7 : -0.7, 3500); } catch (e) {}
      }, 1100);
    }
  }

  /* Solo se reserva el escenario 3D si el equipo puede dibujarlo (WebGL y sin "reducir movimiento", salvo en la app) */
  function wants3D() {
    if (typeof loadTutor3D !== "function" || !window.WebGLRenderingContext) return false;
    var C = window.Capacitor, app = !!(C && C.isNativePlatform && C.isNativePlatform());
    var calm = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    return !calm || app;
  }

  function onKey(e) {
    if (!run) return;
    if (e.key === "Escape") { e.preventDefault(); finish("skip"); }
  }

  function finish(kind) {
    if (!run) return;
    var r = run; run = null;
    if (window.UTNSkyeVoice) window.UTNSkyeVoice.stop();
    document.removeEventListener("keydown", onKey, true);
    window.removeEventListener("resize", r.onResize);
    clearTimeout(r.tTalk); clearTimeout(r.tLook);
    if (r.ctl) { try { r.ctl.setActive(false); } catch (e) {} }
    if (r.overlay.parentNode) r.overlay.parentNode.removeChild(r.overlay);
    var firstTime = typeof state !== "undefined" && state.tour === "pending";
    if (firstTime) {
      state.tour = "done";
      /* Pequeño premio solo la primera vez y solo si llego hasta el final (repetirlo no da XP) */
      if (kind === "go" || kind === "later") {
        var prev = state.skillsXP; state.skillsXP += BONUS_XP;
        try { saveProgress(state); } catch (e) {}
        try { showXpToast(BONUS_XP); } catch (e) {}
        try { if (typeof checkRewards === "function") checkRewards(prev); } catch (e) {}
        try { if (typeof paintRank === "function") paintRank(document.getElementById("xp-strip")); } catch (e) {}
      } else {
        try { saveProgress(state); } catch (e) {}
      }
    }
    if (kind === "go") {
      var go = document.getElementById("hd-continue");
      if (go && go.onclick) go.onclick(); else if (typeof goto === "function") goto("leccion");
    } else if (r.prevFocus && r.prevFocus.focus) { try { r.prevFocus.focus(); } catch (e) {} }
  }

  function start() {
    if (run || typeof state === "undefined") return false;
    if (typeof goto === "function") { try { goto("inicio", { replace: true }); } catch (e) {} }
    var overlay = el("div", "tour-overlay"), spot = el("div", "tour-spot"), card = el("div", "tour-card");
    card.setAttribute("role", "dialog"); card.setAttribute("aria-modal", "true");
    card.setAttribute("aria-labelledby", "tour-title"); card.setAttribute("aria-describedby", "tour-text");
    spot.hidden = true;
    var stage = el("div", "tour-stage"), content = el("div", "tour-content");
    stage.setAttribute("aria-hidden", "true");
    card.append(stage, content);
    overlay.append(spot, card);
    document.body.appendChild(overlay);
    run = { i: 0, overlay: overlay, spot: spot, card: card, stage: stage, content: content, ctl: null, prevFocus: document.activeElement, onResize: function () { place(); } };
    if (wants3D()) {
      stage.classList.add("loading");
      loadTutor3D(stage).then(function (c) {
        if (!run || run.stage !== stage) { if (c) { try { c.setActive(false); } catch (e) {} } return; }
        stage.classList.remove("loading");
        if (c) { run.ctl = c; place(); cue(); }
      });
    }
    window.addEventListener("resize", run.onResize);
    document.addEventListener("keydown", onKey, true);
    /* Si el navegador bloqueo el sonido (recorrido abierto solo), suena al primer toque en el recorrido */
    overlay.addEventListener("click", function () { if (run && run.blocked) voice(); });
    render(); place(); voice();
    return true;
  }

  /* Solo a quien entro con su cuenta y la tiene marcada como nueva ("pending") */
  function maybeAutoStart() {
    if (run || !window.__UTN_UID__ || typeof state === "undefined" || state.tour !== "pending") return;
    var main = document.getElementById("main");
    if (!main || main.hidden) return;
    setTimeout(function () {
      if (!run && window.__UTN_UID__ && state.tour === "pending") start();
    }, 700);
  }

  window.UTNTour = { start: start, maybeAutoStart: maybeAutoStart, steps: STEPS.length, isRunning: function () { return !!run; } };

  window.addEventListener("utn:state-reloaded", maybeAutoStart);
  var again = document.getElementById("profile-tour");
  if (again) again.addEventListener("click", function () {
    var m = document.getElementById("profile-modal"); if (m) m.hidden = true;
    start();
  });
  maybeAutoStart();
})();
