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
  function say(cls, text){
    var m = el("p", "chat-msg " + cls, text), row = m;
    if(cls === "bot"){ row = el("div", "chat-row"); m._av = avatar(); row.append(m._av, m); }
    log.appendChild(row); log.scrollTop = log.scrollHeight;
    if(ctl && started) ctl.glance(cls === "me" ? 0.9 : -0.9, 0.55, 1500); /* tu mensaje a la derecha, el de el a la izquierda */
    return m;
  }
  /* Escribe la respuesta poco a poco mientras el personaje "habla". Devuelve la duracion en ms. */
  function typeOut(node, text, done){
    if(calm.matches || !text){ node.textContent = text; if(done) done(); return 0; }
    var total = Math.min(4200, Math.max(700, text.length * 22)), t0 = performance.now();
    node.textContent = "";
    (function step(now){
      var p = Math.min(1, (now - t0) / total);
      node.textContent = text.slice(0, Math.ceil(text.length * p));
      if(log.scrollHeight - log.scrollTop - log.clientHeight < 90) log.scrollTop = log.scrollHeight; /* no te quita el scroll si subiste a leer */
      if(p < 1 && node.isConnected) requestAnimationFrame(step); else{ node.textContent = text; if(done) done(); }
    })(t0);
    return total;
  }
  function reset(){ history = []; started = false; log.textContent = ""; chips.hidden = false; fit(); say("bot", "Hi! Ask me about the app or about English. You can write in English or Spanish."); }
  function toggle(open){
    box.hidden = !open;
    if(open){ clearTimeout(nudgeT); load3d(); mood(headAv, "wink", 900); if(ctl){ ctl.setActive(true); ctl.react("wave"); } input.focus(); }
    else { if(ctl) ctl.setActive(false); fab.focus(); }
  }

  async function ask(text){
    text = text.trim();
    if(!text || busy || !auth.currentUser) return;
    busy = send.disabled = true; chips.hidden = true; input.value = "";
    started = true; fit();
    say("me", text);
    if(ctl) ctl.react("nod"); /* asiente y luego se pone a pensar */
    var wait = say("bot", "Typing…"), uid = auth.currentUser.uid, failed = false, reply = null;
    [fabAv, headAv, wait._av].forEach(function(a){ mood(a, "thinking"); });
    var messages = history.concat({ role: "user", text: text });
    try{
      var token = await auth.currentUser.getIdToken();
      var r = await fetch("/api/chat", { method: "POST", headers: { "Content-Type": "application/json", Authorization: "Bearer " + token }, body: JSON.stringify({ messages: messages.slice(-8) }) });
      var data = await r.json();
      if(!r.ok) throw new Error(data.error);
      if(auth.currentUser && auth.currentUser.uid === uid){ reply = data.reply; history = messages.concat({ role: "model", text: data.reply }); }
    }catch(e){
      failed = true;
      wait.textContent = !navigator.onLine ? "You are offline. The assistant needs an internet connection." : (e instanceof SyntaxError || e instanceof TypeError ? "Could not reach the assistant. Please try again." : e.message);
      input.value = text;
    }
    [fabAv, headAv, wait._av].forEach(function(a){ mood(a, failed ? "idle" : "happy", failed ? 0 : 1300); });
    if(reply !== null){
      var dur = typeOut(wait, reply, function(){ if(ctl && !box.hidden) ctl.react("happy"); });
      if(ctl && dur) ctl.talk(dur); /* mueve la boca mientras sale el texto */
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
