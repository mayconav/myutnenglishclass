/* Chat de ayuda: visible solo con sesión iniciada. */
(function(){
  var el = function(tag, cls, text){ var n = document.createElement(tag); n.className = cls || ""; if(text) n.textContent = text; return n; };
  var history = [], busy = false;
  var fab = el("button", "chat-fab", "Ayuda"), box = el("section", "chat-box");
  fab.type = "button"; fab.hidden = box.hidden = true; box.setAttribute("aria-label", "Asistente de ayuda");
  var head = el("header", "chat-head", "Asistente UTN"), close = el("button", "", "✕");
  close.type = "button"; close.setAttribute("aria-label", "Cerrar"); head.appendChild(close);
  var log = el("div", "chat-log"); log.setAttribute("aria-live", "polite");
  var chips = el("div", "chat-chips"), form = el("form", "chat-form"), input = el("input"), send = el("button", "", "Enviar");
  input.maxLength = 500; input.placeholder = "Escribe tu duda"; input.setAttribute("aria-label", "Tu duda");
  form.append(input, send);
  box.append(head, log, chips, form, el("p", "chat-note", "Respuestas de IA, pueden fallar. No escribas datos personales."));
  document.getElementById("main").after(fab, box);

  function say(cls, text){ var m = el("p", "chat-msg " + cls, text); log.appendChild(m); log.scrollTop = log.scrollHeight; return m; }
  function reset(){ history = []; log.textContent = ""; chips.hidden = false; say("bot", "¡Hola! Pregúntame sobre la app o sobre inglés."); }
  function toggle(open){ box.hidden = !open; if(open) input.focus(); else fab.focus(); }

  async function ask(text){
    text = text.trim();
    if(!text || busy || !auth.currentUser) return;
    busy = send.disabled = true; chips.hidden = true; input.value = "";
    say("me", text);
    var wait = say("bot", "Escribiendo…"), uid = auth.currentUser.uid;
    var messages = history.concat({ role: "user", text: text });
    try{
      var token = await auth.currentUser.getIdToken();
      var r = await fetch("/api/chat", { method: "POST", headers: { "Content-Type": "application/json", Authorization: "Bearer " + token }, body: JSON.stringify({ messages: messages.slice(-8) }) });
      var data = await r.json();
      if(!r.ok) throw new Error(data.error);
      if(auth.currentUser && auth.currentUser.uid === uid){ wait.textContent = data.reply; history = messages.concat({ role: "model", text: data.reply }); }
    }catch(e){
      wait.textContent = !navigator.onLine ? "Sin conexión. El asistente necesita internet." : (e instanceof SyntaxError || e instanceof TypeError ? "No se pudo contactar al asistente. Intenta de nuevo." : e.message);
      input.value = text;
    }
    busy = send.disabled = false; log.scrollTop = log.scrollHeight;
  }

  ["¿Cómo gano XP?", "¿Cuándo uso a / an?", "¿Cómo funciona el bingo?"].forEach(function(q){
    var b = el("button", "", q); b.type = "button"; b.onclick = function(){ ask(q); }; chips.appendChild(b);
  });
  fab.onclick = function(){ toggle(box.hidden); };
  close.onclick = function(){ toggle(false); };
  box.addEventListener("keydown", function(e){ if(e.key === "Escape") toggle(false); });
  form.onsubmit = function(e){ e.preventDefault(); ask(input.value); };
  auth.onAuthStateChanged(function(user){ fab.hidden = !user; box.hidden = true; reset(); });
})();
