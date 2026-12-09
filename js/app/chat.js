/* Help chat: visible only when signed in. UI text is in English. */
(function(){
  var el = function(tag, cls, text){ var n = document.createElement(tag); n.className = cls || ""; if(text) n.textContent = text; return n; };
  var history = [], busy = false;
  var fab = el("button", "chat-fab", "Help"), box = el("section", "chat-box");
  fab.type = "button"; fab.hidden = box.hidden = true; box.setAttribute("aria-label", "Help assistant");
  var head = el("header", "chat-head", "UTN Assistant"), close = el("button", "", "✕");
  close.type = "button"; close.setAttribute("aria-label", "Close"); head.appendChild(close);
  var log = el("div", "chat-log"); log.setAttribute("aria-live", "polite");
  var chips = el("div", "chat-chips"), form = el("form", "chat-form"), input = el("input"), send = el("button", "", "Send");
  input.maxLength = 500; input.placeholder = "Type your question"; input.setAttribute("aria-label", "Your question");
  form.append(input, send);
  box.append(head, log, chips, form, el("p", "chat-note", "AI answers may be wrong. Please don't share personal information."));
  document.getElementById("main").after(fab, box);

  function say(cls, text){ var m = el("p", "chat-msg " + cls, text); log.appendChild(m); log.scrollTop = log.scrollHeight; return m; }
  function reset(){ history = []; log.textContent = ""; chips.hidden = false; say("bot", "Hi! Ask me about the app or about English. You can write in English or Spanish."); }
  function toggle(open){ box.hidden = !open; if(open) input.focus(); else fab.focus(); }

  async function ask(text){
    text = text.trim();
    if(!text || busy || !auth.currentUser) return;
    busy = send.disabled = true; chips.hidden = true; input.value = "";
    say("me", text);
    var wait = say("bot", "Typing…"), uid = auth.currentUser.uid;
    var messages = history.concat({ role: "user", text: text });
    try{
      var token = await auth.currentUser.getIdToken();
      var r = await fetch("/api/chat", { method: "POST", headers: { "Content-Type": "application/json", Authorization: "Bearer " + token }, body: JSON.stringify({ messages: messages.slice(-8) }) });
      var data = await r.json();
      if(!r.ok) throw new Error(data.error);
      if(auth.currentUser && auth.currentUser.uid === uid){ wait.textContent = data.reply; history = messages.concat({ role: "model", text: data.reply }); }
    }catch(e){
      wait.textContent = !navigator.onLine ? "You are offline. The assistant needs an internet connection." : (e instanceof SyntaxError || e instanceof TypeError ? "Could not reach the assistant. Please try again." : e.message);
      input.value = text;
    }
    busy = send.disabled = false; log.scrollTop = log.scrollHeight;
  }

  ["How do I earn XP?", "When do I use a / an?", "How does bingo work?"].forEach(function(q){
    var b = el("button", "", q); b.type = "button"; b.onclick = function(){ ask(q); }; chips.appendChild(b);
  });
  fab.onclick = function(){ toggle(box.hidden); };
  close.onclick = function(){ toggle(false); };
  box.addEventListener("keydown", function(e){ if(e.key === "Escape") toggle(false); });
  form.onsubmit = function(e){ e.preventDefault(); ask(input.value); };
  auth.onAuthStateChanged(function(user){ fab.hidden = !user; box.hidden = true; reset(); });
})();
