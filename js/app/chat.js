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
  fab.type = "button"; fab.hidden = box.hidden = true; box.setAttribute("aria-label", "Skye, your help assistant");
  var head = el("header", "chat-head"), close = el("button", "", "✕");
  var who = el("div", "chat-who"), names = el("div", "chat-names");
  names.append(el("strong", "", "Skye"), el("small", "", "Your English copilot"));
  who.append(headAv, names); head.appendChild(who);
  close.type = "button"; close.setAttribute("aria-label", "Close"); head.appendChild(close);
  var log = el("div", "chat-log"); log.setAttribute("aria-live", "polite");
  var chips = el("div", "chat-chips"), form = el("form", "chat-form"), input = el("input"), send = el("button", "", "Send");
  input.maxLength = 500; input.placeholder = "Type your question"; input.setAttribute("aria-label", "Your question");
  /* Microfono (dictado por voz): opcional y solo aparece si el equipo puede escuchar (ver voice-input.js).
     No se guarda audio; lo que dices se convierte en texto y se manda como pregunta. */
  var V = window.UTNVoice, micOK = !!(V && V.supported());
  var mic = el("button", "chat-mic"), langBtn = el("button", "chat-mic-lang"), micMsg = el("p", "chat-mic-msg"), micNote = el("div", "chat-mic-notice");
  var micLang = "en", micSess = null, micMsgT = 0;
  try{ micLang = localStorage.getItem("utn-chat-mic-lang") === "es" ? "es" : "en"; }catch(e){}
  mic.type = langBtn.type = "button"; mic.hidden = langBtn.hidden = !micOK; micMsg.hidden = micNote.hidden = true;
  micMsg.setAttribute("role", "status");
  mic.innerHTML = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></svg>';
  function paintLang(){
    langBtn.textContent = micLang.toUpperCase();
    langBtn.title = micLang === "en" ? "Voice language: English. Tap for Spanish." : "Voice language: Spanish. Tap for English.";
    langBtn.setAttribute("aria-label", langBtn.title);
  }
  function paintMic(on){
    mic.classList.toggle("is-listening", on); mic.setAttribute("aria-pressed", String(on));
    mic.title = on ? "Stop listening" : "Speak your question"; mic.setAttribute("aria-label", mic.title);
    input.placeholder = on ? "Listening…" : "Type your question";
  }
  function showMicMsg(t){ micMsg.textContent = t || ""; micMsg.hidden = !t; clearTimeout(micMsgT); if(t) micMsgT = setTimeout(function(){ micMsg.hidden = true; }, 7000); }
  function stopMic(){ if(micSess){ micSess.cancel(); micSess = null; } if(micOK) paintMic(false); }
  function startMic(){
    if(busy || !V || micSess) return;
    stopSpeaking(); showMicMsg(""); micNote.hidden = true; /* Skye se calla: si no, el microfono la escucharia a ella */
    micSess = V.listen({
      lang: micLang === "es" ? "es-MX" : "en-US",
      onResult: function(t){ micSess = null; ask(t.slice(0, 500)); },
      onError: function(code){ showMicMsg(V.errorText(code)); },
      onEnd: function(){ micSess = null; paintMic(false); if(headAv.getAttribute("data-mood") === "reading") mood(headAv, "idle"); }
    });
    paintMic(true); mood(headAv, "reading");
  }
  var noteGo = el("button", "chat-mic-go", "Continue"), noteNo = el("button", "chat-mic-no", "Not now");
  noteGo.type = noteNo.type = "button";
  micNote.append(el("p", "", micOK ? V.privacy : ""), noteGo, noteNo);
  noteGo.onclick = function(){ V.consent(); micNote.hidden = true; startMic(); };
  noteNo.onclick = function(){ micNote.hidden = true; };
  mic.onclick = function(){
    if(micSess){ micSess.stop(); return; } /* segundo toque: termina y usa lo que alcanzo a entender */
    if(!V.consented()){ showMicMsg(""); micNote.hidden = false; return; } /* primera vez: aviso de privacidad antes de abrir el microfono */
    startMic();
  };
  langBtn.onclick = function(){
    micLang = micLang === "en" ? "es" : "en"; paintLang();
    try{ localStorage.setItem("utn-chat-mic-lang", micLang); }catch(e){}
    if(micSess){ stopMic(); startMic(); } /* si estaba escuchando, reinicia en el idioma nuevo */
  };
  paintLang(); paintMic(false);
  form.append(input, langBtn, mic, send);
  box.append(head, log, chips, micMsg, micNote, form, el("p", "chat-note", "AI answers may be wrong. Please don't share personal information."));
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
  var C = window.Capacitor, isApp = !!(C && C.isNativePlatform && C.isNativePlatform()) || /MyUTNApp/.test(navigator.userAgent);
  function loadScript(src){ return new Promise(function(ok, bad){ var n = document.createElement("script"); n.src = src; n.onload = ok; n.onerror = bad; document.head.appendChild(n); }); }
  function load3d(){
    /* En la app Android se carga siempre; en navegador se respeta "reducir movimiento". */
    if(load3d.p || (calm.matches && !isApp)) return;
    load3d.p = loadScript("js/vendor/three-lite.min.js").then(function(){ return loadScript("js/app/copilot3d.js"); }).then(function(){
      ctl = window.UTNCopilot3D && window.UTNCopilot3D.mount(stage, function(){ stage.hidden = true; ctl = null; });
      if(ctl){ stage.hidden = false; ctl.setActive(!box.hidden); fit(); if(talkUntil > Date.now()) ctl.talk(talkUntil - Date.now()); }
    }).catch(function(){ stage.hidden = true; });
  }

  /* Voz de Skye: la voz del propio dispositivo (Web Speech). Sin servidor, sin descargas y sin limites.
     Elige la voz femenina en ingles que mejor suene entre las instaladas (las "Natural"/"Online" de Edge y Windows, la de Google en Android/Chrome...).
     Si el equipo no trae ninguna voz en ingles, Skye se queda en silencio. */
  var GREETING = "Hi! I'm Skye, your English copilot at UTN. Ask me about the app or about English. You can write in English or Spanish.";
  var voiceOn = true, speaking = false, speakId = 0, talkUntil = 0, greeted = false;
  var synthOK = !!(window.speechSynthesis && window.SpeechSynthesisUtterance);
  /* El WebView de Android no tiene Web Speech: en la app se usa el motor de voz del telefono (plugin TextToSpeech). */
  var tts = null;
  try{ if(isApp && C && (!C.isPluginAvailable || C.isPluginAvailable("TextToSpeech"))) tts = (C.Plugins && C.Plugins.TextToSpeech) || (C.registerPlugin && C.registerPlugin("TextToSpeech")) || null; }catch(e){}
  try{ voiceOn = localStorage.getItem("utn-chat-voice") !== "off"; }catch(e){}
  /* Limpieza unica: borra del dispositivo lo que dejaron las pruebas anteriores (Gemini, Kokoro). */
  try{
    if(window.caches){ ["utn-voice-v1", "utn-voice-kokoro-v1", "utn-voice-edge-v1", "transformers-cache", "kokoro-voices"].forEach(function(n){ caches.delete(n); }); }
    localStorage.removeItem("utn-voice-slow");
  }catch(e){}
  function plain(t){
    return t.replace(/```[\s\S]*?```/g, " ").replace(/`([^`]*)`/g, "$1").replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
      .replace(/[*_#>~]+/g, "").replace(/https?:\/\/\S+/g, " ").replace(/[\u{1F000}-\u{1FFFF}\u{2600}-\u{27BF}\u{FE0F}]/gu, "").replace(/\s+/g, " ").trim();
  }
  /* En voz alta solo va el principio de la respuesta (hasta ~450 caracteres, cortado en fin de frase). */
  function spoken(t){
    var clean = plain(t); if(clean.length <= 450) return clean;
    var cut = clean.slice(0, 450), end = Math.max(cut.lastIndexOf(". "), cut.lastIndexOf("! "), cut.lastIndexOf("? "));
    return end > 120 ? cut.slice(0, end + 1) : cut;
  }
  /* La voz es en ingles: si la respuesta esta en espanol no se lee (sonaria con acento ingles). */
  function looksSpanish(t){
    if(/[\u00E1\u00E9\u00ED\u00F3\u00FA\u00F1\u00BF\u00A1]/i.test(t)) return true;
    var w = t.toLowerCase().match(/[a-z]+/g) || [], es = 0;
    w.forEach(function(x){ if(/^(el|la|los|las|de|que|por|para|con|una|un|es|en|como|puedes|tu|tus|se|y)$/.test(x)) es++; });
    return w.length > 3 && es / w.length > 0.25;
  }
  var chosen = {};
  function bestVoice(lang){
    var es = lang === "es";
    if(chosen[es ? "es" : "en"]) return chosen[es ? "es" : "en"];
    var vs = (synthOK && speechSynthesis.getVoices()) || [], top = null, topScore = -1e9;
    vs.forEach(function(v){
      if(!(es ? /^es([-_]|$)/i : /^en([-_]|$)/i).test(v.lang)) return;
      var n = v.name || "", sc = 0;
      if(/natural|online/i.test(n)) sc += 60;                     /* voces neuronales de Edge / Windows */
      if(/google/i.test(n)) sc += 40;                             /* Android y Chrome */
      if(/enhanced|premium/i.test(n)) sc += 35;                   /* iPhone / Mac */
      if(/\b(aria|jenny|ana|emma|michelle|samantha|zira|karen|serena|moira|tessa|allison|ava|susan|female|dalia|paulina|sabina|helena|monica|mónica|paloma|elvira)\b/i.test(n)) sc += 30;
      if(/\b(david|mark|guy|ryan|james|daniel|alex|fred|ralph|tom|george|male|jorge|raul|raúl|diego|pablo|alvaro|álvaro)\b/i.test(n)) sc -= 30;
      if(es){ if(/^es[-_]MX/i.test(v.lang)) sc += 20; else if(/^es[-_](US|419)/i.test(v.lang)) sc += 12; }
      else if(/^en[-_]US/i.test(v.lang)) sc += 20; else if(/^en[-_]GB/i.test(v.lang)) sc += 8;
      if(sc > topScore){ topScore = sc; top = v; }
    });
    if(top && vs.length) chosen[es ? "es" : "en"] = top;
    return top;
  }
  if(synthOK && speechSynthesis.addEventListener) speechSynthesis.addEventListener("voiceschanged", function(){ chosen = {}; });
  var hooks = null; /* quien pidio la voz fuera del chat (el recorrido), para mover SU boca */
  function stopSpeaking(){
    speakId++; talkUntil = 0;
    var h = hooks; hooks = null; if(h && h.end) h.end();
    if(tts) tts.stop().catch(function(){});
    else if(synthOK) try{ speechSynthesis.cancel(); }catch(e){}
    if(speaking){ speaking = false; if(ctl) ctl.react("happy"); } /* corta la boca de golpe */
  }
  /* Habla y devuelve true si el equipo tiene una voz en ingles para usar. */
  function startTalk(text){
    speaking = true; var ms = Math.max(900, text.length * 62); talkUntil = Date.now() + ms;
    if(hooks){ if(hooks.start) hooks.start(ms); }
    else if(ctl && !box.hidden) ctl.talk(ms);
  }
  function endTalk(id){
    if(id !== speakId) return;
    speaking = false; talkUntil = 0;
    var h = hooks; hooks = null;
    if(h){ if(h.end) h.end(); } else if(ctl) ctl.react("happy");
  }
  function speak(text, lang){
    var es = lang === "es"; /* solo el recorrido pide espanol; el chat lee unicamente en ingles */
    if(!text || (!es && looksSpanish(text))) return false;
    if(tts){
      var n = speakId, done = function(){ endTalk(n); };
      startTalk(text);
      tts.speak({ text: text, lang: es ? "es-MX" : "en-US", rate: 0.95, pitch: 1.1, volume: 1, category: "playback" }).then(done, done);
      return true;
    }
    if(!synthOK) return false;
    var v = bestVoice(lang); if(!v) return false;
    var id = speakId, u = new SpeechSynthesisUtterance(text);
    u.voice = v; u.lang = v.lang; u.rate = 0.95; u.pitch = 1.1;
    u.onstart = function(){ if(id === speakId) startTalk(text); };
    u.onend = function(){ endTalk(id); };
    u.onerror = function(e){ /* el navegador no deja sonar sin que la persona haya tocado la pagina */
      if(id === speakId && e && e.error === "not-allowed" && hooks && hooks.blocked) hooks.blocked();
      endTalk(id);
    };
    try{ speechSynthesis.cancel(); speechSynthesis.speak(u); }catch(e){ return false; }
    return true;
  }
  /* La misma voz (y el mismo boton de silencio) para el recorrido de bienvenida. */
  window.UTNSkyeVoice = {
    enabled: function(){ return voiceOn; },
    setEnabled: function(on){ voiceOn = !!on; paintMute(); try{ localStorage.setItem("utn-chat-voice", on ? "on" : "off"); }catch(e){} if(!on) stopSpeaking(); },
    stop: stopSpeaking,
    say: function(text, lang, h){
      stopSpeaking();
      if(!voiceOn) return false;
      hooks = h || {};
      /* Chrome tarda un momento en entregar la lista de voces la primera vez */
      if(!tts && synthOK && !speechSynthesis.getVoices().length && speechSynthesis.addEventListener){
        var id = speakId;
        speechSynthesis.addEventListener("voiceschanged", function(){ if(id === speakId && !speaking) speak(text, lang); }, { once: true });
        return true;
      }
      if(speak(text, lang)) return true;
      hooks = null; return false;
    }
  };
  document.addEventListener("visibilitychange", function(){ if(document.hidden){ stopSpeaking(); stopMic(); } });
  /* Al abrir el chat por primera vez en la sesion, Skye se presenta con su voz. */
  function greet(){
    if(!voiceOn || greeted) return; greeted = true;
    if(!box.hidden && !busy) speak(GREETING);
  }
  var mute = el("button", "chat-voice"); mute.type = "button";
  function paintMute(){
    mute.setAttribute("aria-pressed", String(voiceOn)); mute.setAttribute("aria-label", voiceOn ? "Mute voice" : "Turn voice on");
    mute.title = voiceOn ? "Voice on" : "Voice off";
    mute.innerHTML = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 5 6 9H2v6h4l5 4z"/>'
      + (voiceOn ? '<path d="M15.5 8.5a5 5 0 0 1 0 7"/><path d="M19 5a10 10 0 0 1 0 14"/>' : '<path d="m16 9 6 6M22 9l-6 6"/>') + '</svg>';
  }
  paintMute(); head.insertBefore(mute, close);
  mute.onclick = function(){
    voiceOn = !voiceOn; paintMute();
    try{ localStorage.setItem("utn-chat-voice", voiceOn ? "on" : "off"); }catch(e){}
    if(!voiceOn) stopSpeaking(); 
  };
  function say(cls, text){
    var m = el("p", "chat-msg " + cls, text), row = m;
    if(cls === "bot"){ row = el("div", "chat-row"); m._av = avatar(); row.append(m._av, m); }
    log.appendChild(row); log.scrollTop = log.scrollHeight;
    if(ctl && started) ctl.glance(cls === "me" ? 0.9 : -0.9, 0.55, 1500); /* tu mensaje a la derecha, el de el a la izquierda */
    return m;
  }
  /* Lee la respuesta en streaming (una linea JSON por trozo) y la va escribiendo en la burbuja.
     Devuelve { reply, sig } con el texto final firmado por el servidor. */
  async function readStream(r, node){
    var acc = "", out = null, buf = "";
    function line(l){
      if(!l.trim()) return;
      var m = JSON.parse(l);
      if(m.error) throw new Error(m.error);
      if(m.t){
        acc += m.t; node.textContent = acc.replace(/^\s+/, "");
        if(log.scrollHeight - log.scrollTop - log.clientHeight < 90) log.scrollTop = log.scrollHeight; /* no te quita el scroll si subiste a leer */
      }
      if(m.done) out = { reply: m.reply, sig: m.sig };
    }
    if(r.body && r.body.getReader){
      var rd = r.body.getReader(), dec = new TextDecoder();
      for(;;){
        var s = await rd.read(); if(s.done) break;
        buf += dec.decode(s.value, { stream: true });
        var parts = buf.split("\n"); buf = parts.pop(); parts.forEach(line);
      }
      buf += dec.decode();
    }else buf = await r.text(); /* WebView sin streams: llega todo junto */
    buf.split("\n").forEach(line);
    if(!out) throw new Error("The answer was cut off. Please try again.");
    return out;
  }
  function reset(){ stopSpeaking(); stopMic(); micNote.hidden = micMsg.hidden = true; greeted = false; history = []; started = false; log.textContent = ""; chips.hidden = false; fit(); say("bot", GREETING); }
  function toggle(open){
    box.hidden = !open;
    if(open){ clearTimeout(nudgeT); load3d(); mood(headAv, "wink", 900); if(ctl){ ctl.setActive(true); ctl.react("wave"); } input.focus(); greet(); }
    else { stopSpeaking(); stopMic(); if(ctl) ctl.setActive(false); fab.focus(); }
  }

  async function ask(text){
    text = text.trim();
    if(!text || busy || !auth.currentUser) return;
    stopSpeaking(); stopMic(); busy = send.disabled = mic.disabled = langBtn.disabled = true; chips.hidden = true; input.value = "";
    started = true; fit();
    say("me", text);
    if(ctl) ctl.react("nod"); /* asiente y luego se pone a pensar */
    var wait = say("bot", "Typing…"), uid = auth.currentUser.uid, failed = false, reply = null;
    [fabAv, headAv, wait._av].forEach(function(a){ mood(a, "thinking"); });
    var messages = history.concat({ role: "user", text: text });
    try{
      var token = await auth.currentUser.getIdToken();
      var r = await fetch("/api/chat", { method: "POST", headers: { "Content-Type": "application/json", Authorization: "Bearer " + token }, body: JSON.stringify({ messages: messages.slice(-8), stream: true }) });
      var done;
      if((r.headers.get("content-type") || "").indexOf("ndjson") !== -1) done = await readStream(r, wait);
      else{ var data = await r.json(); if(!r.ok) throw new Error(data.error); done = { reply: data.reply, sig: data.sig }; }
      if(auth.currentUser && auth.currentUser.uid === uid){ reply = done.reply; history = messages.concat({ role: "model", text: done.reply, sig: done.sig }); }
    }catch(e){
      failed = true;
      wait.textContent = !navigator.onLine ? "You are offline. The assistant needs an internet connection." : (e instanceof SyntaxError || e instanceof TypeError ? "Could not reach the assistant. Please try again." : e.message);
      input.value = text;
    }
    [fabAv, headAv, wait._av].forEach(function(a){ mood(a, failed ? "idle" : "happy", failed ? 0 : 1300); });
    if(reply !== null){
      wait.textContent = reply; /* texto final (recortado) que firmo el servidor */
      var spoke = voiceOn && !box.hidden && speak(spoken(reply));
      if(!spoke && ctl && !box.hidden && !calm.matches){ /* sin voz: mueve la boca un momento, como si terminara de hablar */
        var ms = Math.min(4200, Math.max(700, reply.length * 22)); ctl.talk(ms);
        setTimeout(function(){ if(ctl && !box.hidden) ctl.react("happy"); }, ms);
      }else if(!spoke && ctl && !box.hidden) ctl.react("happy");
    }
    busy = send.disabled = mic.disabled = langBtn.disabled = false; log.scrollTop = log.scrollHeight;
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
