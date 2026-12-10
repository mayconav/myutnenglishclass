/* Help chat: visible only when signed in. UI text is in English. */
(function(){
  var el = function(tag, cls, text){ var n = document.createElement(tag); n.className = cls || ""; if(text) n.textContent = text; return n; };
  var history = [], busy = false, ctl = null;
  /* Avatar "copiloto" animado. Estados (data-mood): idle, thinking, happy, wink, reading, spin.
     Los trazos viven en el CSS (chat.css); aqui solo se cambia el estado. */
  var SVGNS = "http://www.w3.org/2000/svg";
  var calm = window.matchMedia ? matchMedia("(prefers-reduced-motion: reduce)") : { matches: false };
  var defs = document.createElementNS(SVGNS, "svg");
  defs.setAttribute("width", "0"); defs.setAttribute("height", "0"); defs.setAttribute("aria-hidden", "true"); defs.style.position = "absolute";
  defs.innerHTML = '<defs><clipPath id="utn-cp-c"><circle cx="32" cy="32" r="29"/></clipPath><clipPath id="utn-cp-cap"><path d="M17.5 31C17.5 14 46.5 14 46.5 31Z"/></clipPath></defs>';
  document.body.appendChild(defs);
  var FACE = '<circle cx="32" cy="32" r="30" fill="#061B45"/><g clip-path="url(#utn-cp-c)">'
    + '<ellipse class="av-orbit" cx="32" cy="34" rx="27" ry="10" fill="none" stroke="#3B74D6" stroke-opacity=".55" stroke-width="1.6"/>'
    + '<path d="M8 66C9 52 19 49 32 49S55 52 56 66Z" fill="#0C4EB8"/><path d="M13 57.5h7M44 57.5h7" stroke="#E8B93A" stroke-width="2" stroke-linecap="round"/>'
    + '<g class="av-bob"><g class="av-head"><circle cx="32" cy="38" r="13.5" fill="#F4F7FF"/>'
    + '<circle cx="25.2" cy="42" r="2.4" fill="#F2585D" fill-opacity=".45"/><circle cx="38.8" cy="42" r="2.4" fill="#F2585D" fill-opacity=".45"/>'
    + '<g class="av-eyes"><g class="av-eye av-eye-l"><circle cx="27.3" cy="38.5" r="2" fill="#061B45"/><circle cx="27.9" cy="37.8" r=".6" fill="#fff"/></g>'
    + '<g class="av-eye av-eye-r"><circle cx="36.7" cy="38.5" r="2" fill="#061B45"/><circle cx="37.3" cy="37.8" r=".6" fill="#fff"/></g></g>'
    + '<g class="av-happy" fill="none" stroke="#061B45" stroke-width="1.8" stroke-linecap="round"><path d="M25.4 39.6Q27.3 36.6 29.2 39.6"/><path d="M34.8 39.6Q36.7 36.6 38.6 39.6"/></g>'
    + '<path class="av-smile" d="M28 43.2Q32 46.8 36 43.2" fill="none" stroke="#061B45" stroke-width="1.8" stroke-linecap="round"/>'
    + '<path class="av-hmm" d="M29.5 44.4H34.5" fill="none" stroke="#061B45" stroke-width="1.8" stroke-linecap="round"/>'
    + '<path d="M17.5 31C17.5 14 46.5 14 46.5 31Z" fill="#0C4EB8"/><rect x="17" y="25.8" width="30" height="4.4" fill="#E8B93A" clip-path="url(#utn-cp-cap)"/>'
    + '<path d="M15.5 30.2H48.5Q48.5 34 44.5 34H19.5Q15.5 34 15.5 30.2Z" fill="#083A8A"/><circle cx="32" cy="21" r="2.6" fill="#E8B93A"/>'
    + '<path class="av-wing av-wing-l" d="M29.2 21.4L22.5 19.6 24 23.2Z" fill="#E8B93A"/><path class="av-wing av-wing-r" d="M34.8 21.4L41.5 19.6 40 23.2Z" fill="#E8B93A"/>'
    + '</g></g></g><circle cx="32" cy="32" r="29" fill="none" stroke="#E8B93A" stroke-width="2.4"/>';
  function avatar(live){
    var a = document.createElementNS(SVGNS, "svg");
    a.setAttribute("class", "chat-avatar" + (live ? " chat-avatar--live" : "")); a.setAttribute("viewBox", "0 0 64 64");
    a.setAttribute("aria-hidden", "true"); a.setAttribute("focusable", "false"); a.setAttribute("data-mood", "idle");
    a.innerHTML = FACE; return a;
  }
  function mood(a, m, ms){
    if(!a) return;
    clearTimeout(a._t); a.setAttribute("data-mood", m);
    if(a === headAv && ctl) ctl.setMood(m);
    ["--ex", "--ey", "--tilt"].forEach(function(v){ a.style.removeProperty(v); });
    if(ms) a._t = setTimeout(function(){ if(a.getAttribute("data-mood") === m) mood(a, "idle"); }, ms);
  }
  /* Los ojos siguen el cursor (solo avatares en reposo y visibles). */
  var px = 0, py = 0, raf = 0;
  function track(){
    raf = 0;
    document.querySelectorAll('.chat-avatar[data-mood="idle"]').forEach(function(a){
      var r = a.getBoundingClientRect();
      if(!r.width || r.bottom < 0 || r.top > innerHeight) return;
      var dx = px - (r.left + r.width / 2), dy = py - (r.top + r.height / 2), d = Math.hypot(dx, dy) || 1, k = Math.min(1, d / 140);
      a.style.setProperty("--ex", (dx / d * k * 1.5).toFixed(2));
      a.style.setProperty("--ey", (dy / d * k * 1.2).toFixed(2));
      a.style.setProperty("--tilt", (dx / d * k * 4).toFixed(2));
    });
  }
  document.addEventListener("pointermove", function(e){
    if(calm.matches || e.pointerType === "touch") return;
    px = e.clientX; py = e.clientY; if(!raf) raf = requestAnimationFrame(track);
  }, { passive: true });
  var fab = el("button", "chat-fab"), box = el("section", "chat-box");
  var fabAv = avatar(true), headAv = avatar(true);
  fab.append(fabAv, el("span", "", "Help"));
  fab.type = "button"; fab.hidden = box.hidden = true; box.setAttribute("aria-label", "Help assistant");
  var head = el("header", "chat-head"), close = el("button", "", "✕");
  var who = el("div", "chat-who"), names = el("div", "chat-names");
  names.append(el("strong", "", "UTN Assistant"), el("small", "", "Your English copilot"));
  who.append(headAv, names); head.appendChild(who);
  close.type = "button"; close.setAttribute("aria-label", "Close"); head.appendChild(close);
  var log = el("div", "chat-log"); log.setAttribute("aria-live", "polite");
  var chips = el("div", "chat-chips"), form = el("form", "chat-form"), input = el("input"), send = el("button", "", "Send");
  input.maxLength = 500; input.placeholder = "Type your question"; input.setAttribute("aria-label", "Your question");
  form.append(input, send);
  box.append(head, log, chips, form, el("p", "chat-note", "AI answers may be wrong. Please don't share personal information."));
  document.getElementById("main").after(fab, box);

  /* Personaje 3D: se descarga solo al abrir el chat (three.js ligero + copilot3d.js) y solo si el equipo lo permite. */
  var stage = el("div", "chat-stage"); stage.hidden = true;
  box.insertBefore(stage, log); /* fijo entre el encabezado y los mensajes: ya no se va con el scroll */
  var small = window.matchMedia ? matchMedia("(max-width:620px)") : { matches: false }, started = false;
  /* Compacto (cabeza en primer plano) en cuanto hay conversacion, o en celular mientras escribes con el teclado abierto. */
  function fit(){
    var c = started || (small.matches && document.activeElement === input);
    stage.classList.toggle("is-compact", c); if(ctl) ctl.setCompact(c);
  }
  function loadScript(src){ return new Promise(function(ok, bad){ var n = document.createElement("script"); n.src = src; n.onload = ok; n.onerror = bad; document.head.appendChild(n); }); }
  function load3d(){
    if(load3d.p || calm.matches) return;
    load3d.p = loadScript("js/vendor/three-lite.min.js").then(function(){ return loadScript("js/app/copilot3d.js"); }).then(function(){
      ctl = window.UTNCopilot3D && window.UTNCopilot3D.mount(stage, function(){ stage.hidden = true; ctl = null; });
      if(ctl){ stage.hidden = false; ctl.setActive(!box.hidden); fit(); }
    }).catch(function(){ stage.hidden = true; });
  }

  /* Voz del navegador (speechSynthesis): sin costo ni backend. Se puede silenciar con el boton del encabezado. */
  var voiceAudio = null, synth = window.speechSynthesis, canSpeak = !!(synth && window.SpeechSynthesisUtterance), voices = [], speakId = 0;
  var voiceOn = true;
  try{ voiceOn = localStorage.getItem("utn-chat-voice") !== "off"; }catch(e){}
  function loadVoices(){ if(canSpeak) voices = synth.getVoices() || []; }
  if(canSpeak){ loadVoices(); if(synth.addEventListener) synth.addEventListener("voiceschanged", loadVoices); }
  function isSpanish(t){ return /[¿¡áéíóúñ]/i.test(t) || /\b(el|la|los|las|que|para|con|una|puedes|cómo|como|gracias|hola)\b/i.test(t) && !/\b(the|you|your|and|is|are)\b/i.test(t); }
  function pickVoice(lang){
    var base = lang.slice(0, 2), best = null, score = -1;
    voices.forEach(function(v){
      if(!v.lang || v.lang.slice(0, 2).toLowerCase() !== base) return;
      var sc = (v.lang === (base === "en" ? "en-US" : "es-MX") ? 3 : 0) + (/natural|google|online|neural/i.test(v.name) ? 2 : 0) + (v.localService ? 0 : 1);
      if(sc > score){ best = v; score = sc; }
    });
    return best;
  }
  function plain(t){
    return t.replace(/```[\s\S]*?```/g, " ").replace(/`([^`]*)`/g, "$1").replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
      .replace(/[*_#>~]+/g, "").replace(/https?:\/\/\S+/g, " ").replace(/[\u{1F000}-\u{1FFFF}\u{2600}-\u{27BF}\u{FE0F}]/gu, "").replace(/\s+/g, " ").trim();
  }
  function stopSpeaking(){
    speakId++;
    var was = canSpeak && (synth.speaking || synth.pending);
    if(was) synth.cancel();
    if(voiceAudio){ voiceAudio.pause(); voiceAudio = null; was = true; }
    if(was && ctl) ctl.react("happy"); /* corta la boca de golpe */
  }
  /* Habla por frases (Chrome corta los textos largos). La boca se mueve solo mientras suena. */
  function speak(text){
    stopSpeaking();
    if(!canSpeak || !voiceOn) return false;
    var clean = plain(text); if(!clean) return false;
    var lang = isSpanish(clean) ? "es-MX" : "en-US", voice = pickVoice(lang), id = speakId;
    var parts = clean.match(/[^.!?¿¡:;]+[.!?:;]*/g) || [clean];
    parts = parts.map(function(x){ return x.trim(); }).filter(Boolean);
    parts.forEach(function(part, i){
      var u = new SpeechSynthesisUtterance(part);
      u.lang = voice ? voice.lang : lang; if(voice) u.voice = voice; u.rate = 0.95; u.pitch = 1.1; u.volume = 1;
      u.onstart = function(){ if(id === speakId && ctl && !box.hidden) ctl.talk(Math.max(600, part.length * 75)); };
      u.onend = u.onerror = function(){ if(id === speakId && i === parts.length - 1 && ctl) ctl.react("happy"); };
      synth.speak(u);
    });
    return true;
  }

  /* Voz neural (Gemini, via /api/tts). Si falla o tarda, se usa la voz del navegador. */
  async function cloudClip(text){
    var to = 0;
    try{
      var clean = plain(text).slice(0, 600); if(!clean || !auth.currentUser) return null;
      var id = speakId, ac = new AbortController(), token = await auth.currentUser.getIdToken();
      to = setTimeout(function(){ ac.abort(); }, 9000);
      var r = await fetch("/api/tts", { method: "POST", signal: ac.signal, headers: { "Content-Type": "application/json", Authorization: "Bearer " + token }, body: JSON.stringify({ text: clean }) });
      if(!r.ok) return null;
      var blob = await r.blob(); if(id !== speakId) return null;
      var url = URL.createObjectURL(blob), a = new Audio(url);
      await new Promise(function(ok, bad){ a.onloadedmetadata = ok; a.onerror = bad; });
      return { audio: a, url: url, id: id, ms: isFinite(a.duration) ? a.duration * 1000 : 0 };
    }catch(e){ return null; }
    finally{ clearTimeout(to); }
  }
  function playClip(c, text){
    voiceAudio = c.audio;
    c.audio.onended = function(){ URL.revokeObjectURL(c.url); if(voiceAudio === c.audio) voiceAudio = null; if(c.id === speakId && ctl) ctl.react("happy"); };
    var p = c.audio.play();
    if(p && p.catch) p.catch(function(){ if(voiceAudio === c.audio){ voiceAudio = null; if(!box.hidden) speak(text); } }); /* el navegador bloqueo el audio */
    if(ctl && !box.hidden) ctl.talk(c.ms + 200);
  }
  var mute = el("button", "chat-voice"); mute.type = "button";
  function paintMute(){
    mute.setAttribute("aria-pressed", String(voiceOn)); mute.setAttribute("aria-label", voiceOn ? "Mute voice" : "Turn voice on");
    mute.title = voiceOn ? "Voice on" : "Voice off";
    mute.innerHTML = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 5 6 9H2v6h4l5 4z"/>'
      + (voiceOn ? '<path d="M15.5 8.5a5 5 0 0 1 0 7"/><path d="M19 5a10 10 0 0 1 0 14"/>' : '<path d="m16 9 6 6M22 9l-6 6"/>') + '</svg>';
  }
  paintMute();
  if(canSpeak) head.insertBefore(mute, close);
  mute.onclick = function(){
    voiceOn = !voiceOn; paintMute();
    try{ localStorage.setItem("utn-chat-voice", voiceOn ? "on" : "off"); }catch(e){}
    if(!voiceOn) stopSpeaking();
    else{ var t = new SpeechSynthesisUtterance(" "); t.volume = 0; synth.speak(t); } /* desbloquea el audio con este toque */
  };
  function say(cls, text){
    var m = el("p", "chat-msg " + cls, text), row = m;
    if(cls === "bot"){ row = el("div", "chat-row"); m._av = avatar(); row.append(m._av, m); }
    log.appendChild(row); log.scrollTop = log.scrollHeight;
    if(ctl && started) ctl.glance(cls === "me" ? 0.9 : -0.9, 0.55, 1500); /* tu mensaje a la derecha, el de el a la izquierda */
    return m;
  }
  /* Escribe la respuesta poco a poco mientras el personaje "habla". Devuelve la duracion en ms. */
  function typeOut(node, text, done, force){
    if(calm.matches || !text){ node.textContent = text; if(done) done(); return 0; }
    var total = force ? Math.min(30000, Math.max(700, force)) : Math.min(4200, Math.max(700, text.length * 22)), t0 = performance.now();
    node.textContent = "";
    (function step(now){
      var p = Math.min(1, (now - t0) / total);
      node.textContent = text.slice(0, Math.ceil(text.length * p));
      if(log.scrollHeight - log.scrollTop - log.clientHeight < 90) log.scrollTop = log.scrollHeight; /* no te quita el scroll si subiste a leer */
      if(p < 1 && node.isConnected) requestAnimationFrame(step); else{ node.textContent = text; if(done) done(); }
    })(t0);
    return total;
  }
  function reset(){ stopSpeaking(); history = []; started = false; log.textContent = ""; chips.hidden = false; fit(); say("bot", "Hi! Ask me about the app or about English. You can write in English or Spanish."); }
  function toggle(open){
    box.hidden = !open;
    if(open){ clearTimeout(nudgeT); load3d(); mood(headAv, "wink", 900); if(ctl){ ctl.setActive(true); ctl.react("wave"); } input.focus(); }
    else { stopSpeaking(); if(ctl) ctl.setActive(false); fab.focus(); }
  }

  async function ask(text){
    text = text.trim();
    if(!text || busy || !auth.currentUser) return;
    stopSpeaking(); busy = send.disabled = true; chips.hidden = true; input.value = "";
    started = true; fit();
    say("me", text);
    if(ctl) ctl.react("nod"); /* asiente y luego se pone a pensar */
    var wait = say("bot", "Typing…"), uid = auth.currentUser.uid, failed = false, reply = null, clip = null;
    [fabAv, headAv, wait._av].forEach(function(a){ mood(a, "thinking"); });
    var messages = history.concat({ role: "user", text: text });
    try{
      var token = await auth.currentUser.getIdToken();
      var r = await fetch("/api/chat", { method: "POST", headers: { "Content-Type": "application/json", Authorization: "Bearer " + token }, body: JSON.stringify({ messages: messages.slice(-8) }) });
      var data = await r.json();
      if(!r.ok) throw new Error(data.error);
      if(auth.currentUser && auth.currentUser.uid === uid){ reply = data.reply; history = messages.concat({ role: "model", text: data.reply }); if(voiceOn && !box.hidden) clip = await cloudClip(reply); }
    }catch(e){
      failed = true;
      wait.textContent = !navigator.onLine ? "You are offline. The assistant needs an internet connection." : (e instanceof SyntaxError || e instanceof TypeError ? "Could not reach the assistant. Please try again." : e.message);
      input.value = text;
    }
    [fabAv, headAv, wait._av].forEach(function(a){ mood(a, failed ? "idle" : "happy", failed ? 0 : 1300); });
    if(reply !== null){
      var spoke = false;
      if(clip && !box.hidden && clip.id === speakId){ playClip(clip, reply); spoke = true; }
      else if(!box.hidden) spoke = speak(reply); /* respaldo: voz del navegador */
      var dur = typeOut(wait, reply, function(){ if(!spoke && ctl && !box.hidden) ctl.react("happy"); }, clip && spoke ? clip.ms : 0);
      if(ctl && dur && !spoke) ctl.talk(dur); /* sin voz: mueve la boca mientras sale el texto */
    }
    busy = send.disabled = false; log.scrollTop = log.scrollHeight;
  }

  ["How do I earn XP?", "When do I use a / an?", "How does bingo work?"].forEach(function(q){
    var b = el("button", "", q); b.type = "button"; b.onclick = function(){ ask(q); }; chips.appendChild(b);
  });
  /* Interaccion: lee mientras escribes, travesuras al tocarlo, y un saludo discreto en el boton. */
  function look(){
    if(headAv.getAttribute("data-mood") !== "reading") return;
    headAv.style.setProperty("--ex", (Math.min(input.value.length, 28) / 28 * 3 - 1.5).toFixed(2)); headAv.style.setProperty("--ey", "1.5");
    if(ctl) ctl.reading(Math.min(input.value.length, 28) / 28);
  }
  input.addEventListener("focus", function(){ fit(); if(headAv.getAttribute("data-mood") === "idle"){ mood(headAv, "reading"); look(); } });
  input.addEventListener("input", function(){ if(ctl) ctl.poke(); if(headAv.getAttribute("data-mood") === "idle") mood(headAv, "reading"); look(); });
  input.addEventListener("blur", function(){ fit(); if(headAv.getAttribute("data-mood") === "reading") mood(headAv, "idle"); });
  /* Reacciona al scroll de la conversacion: sube o baja la mirada. */
  var lastTop = 0;
  log.addEventListener("scroll", function(){ var d = log.scrollTop - lastTop; lastTop = log.scrollTop; if(ctl && Math.abs(d) > 2) ctl.scroll(d); }, { passive: true });
  if(small.addEventListener) small.addEventListener("change", fit);
  var tricks = ["wink", "happy", "spin"], trick = 0;
  headAv.addEventListener("click", function(){ mood(headAv, tricks[trick++ % tricks.length], 900); });
  var nudgeT, nudges = 0;
  function nudge(){ if(!box.hidden || fab.hidden || nudges >= 2) return; nudges++; mood(fabAv, "happy", 1200); nudgeT = setTimeout(nudge, 45000); }
  fab.onclick = function(){ toggle(box.hidden); };
  close.onclick = function(){ toggle(false); };
  box.addEventListener("keydown", function(e){ if(e.key === "Escape") toggle(false); });
  form.onsubmit = function(e){ e.preventDefault(); ask(input.value); };
  auth.onAuthStateChanged(function(user){ fab.hidden = !user; box.hidden = true; if(ctl) ctl.setActive(false); reset(); clearTimeout(nudgeT); nudges = 0; if(user) nudgeT = setTimeout(nudge, 7000); });
})();
