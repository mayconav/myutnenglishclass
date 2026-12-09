/* Help chat: visible only when signed in. UI text is in English. */
(function(){
  var el = function(tag, cls, text){ var n = document.createElement(tag); n.className = cls || ""; if(text) n.textContent = text; return n; };
  var history = [], busy = false;
  /* Avatar "copiloto": sprite SVG definido una sola vez y reutilizado con <use>. */
  var SVGNS = "http://www.w3.org/2000/svg";
  var sprite = document.createElementNS(SVGNS, "svg");
  sprite.setAttribute("width", "0"); sprite.setAttribute("height", "0"); sprite.setAttribute("aria-hidden", "true");
  sprite.style.position = "absolute";
  sprite.innerHTML = '<symbol id="utn-copilot" viewBox="0 0 64 64"><defs><clipPath id="utn-cp-c"><circle cx="32" cy="32" r="29"/></clipPath><clipPath id="utn-cp-cap"><path d="M17.5 31C17.5 14 46.5 14 46.5 31Z"/></clipPath></defs><circle cx="32" cy="32" r="30" fill="#061B45"/><g clip-path="url(#utn-cp-c)"><ellipse cx="32" cy="34" rx="27" ry="10" fill="none" stroke="#3B74D6" stroke-opacity=".55" stroke-width="1.6" transform="rotate(-24 32 34)"/><path d="M8 66C9 52 19 49 32 49S55 52 56 66Z" fill="#0C4EB8"/><path d="M13 57.5h7M44 57.5h7" stroke="#E8B93A" stroke-width="2" stroke-linecap="round"/><circle cx="32" cy="38" r="13.5" fill="#F4F7FF"/><circle cx="25.2" cy="42" r="2.4" fill="#F2585D" fill-opacity=".45"/><circle cx="38.8" cy="42" r="2.4" fill="#F2585D" fill-opacity=".45"/><circle cx="27.3" cy="38.5" r="2" fill="#061B45"/><circle cx="36.7" cy="38.5" r="2" fill="#061B45"/><circle cx="27.9" cy="37.8" r=".6" fill="#fff"/><circle cx="37.3" cy="37.8" r=".6" fill="#fff"/><path d="M28 43.2Q32 46.8 36 43.2" fill="none" stroke="#061B45" stroke-width="1.8" stroke-linecap="round"/><path d="M17.5 31C17.5 14 46.5 14 46.5 31Z" fill="#0C4EB8"/><rect x="17" y="25.8" width="30" height="4.4" fill="#E8B93A" clip-path="url(#utn-cp-cap)"/><path d="M15.5 30.2H48.5Q48.5 34 44.5 34H19.5Q15.5 34 15.5 30.2Z" fill="#083A8A"/><circle cx="32" cy="21" r="2.6" fill="#E8B93A"/><path d="M29.2 21.4L22.5 19.6 24 23.2ZM34.8 21.4L41.5 19.6 40 23.2Z" fill="#E8B93A"/></g><circle cx="32" cy="32" r="29" fill="none" stroke="#E8B93A" stroke-width="2.4"/></symbol>';
  document.body.appendChild(sprite);
  function avatar(){
    var s = document.createElementNS(SVGNS, "svg");
    s.setAttribute("class", "chat-avatar"); s.setAttribute("viewBox", "0 0 64 64"); s.setAttribute("aria-hidden", "true"); s.setAttribute("focusable", "false");
    var u = document.createElementNS(SVGNS, "use"); u.setAttribute("href", "#utn-copilot"); s.appendChild(u);
    return s;
  }
  var fab = el("button", "chat-fab"), box = el("section", "chat-box");
  fab.append(avatar(), el("span", "", "Help"));
  fab.type = "button"; fab.hidden = box.hidden = true; box.setAttribute("aria-label", "Help assistant");
  var head = el("header", "chat-head"), close = el("button", "", "✕");
  var who = el("div", "chat-who"), names = el("div", "chat-names");
  names.append(el("strong", "", "UTN Assistant"), el("small", "", "Your English copilot"));
  who.append(avatar(), names); head.appendChild(who);
  close.type = "button"; close.setAttribute("aria-label", "Close"); head.appendChild(close);
  var log = el("div", "chat-log"); log.setAttribute("aria-live", "polite");
  var chips = el("div", "chat-chips"), form = el("form", "chat-form"), input = el("input"), send = el("button", "", "Send");
  input.maxLength = 500; input.placeholder = "Type your question"; input.setAttribute("aria-label", "Your question");
  form.append(input, send);
  box.append(head, log, chips, form, el("p", "chat-note", "AI answers may be wrong. Please don't share personal information."));
  document.getElementById("main").after(fab, box);

  function say(cls, text){
    var m = el("p", "chat-msg " + cls, text), row = m;
    if(cls === "bot"){ row = el("div", "chat-row"); row.append(avatar(), m); }
    log.appendChild(row); log.scrollTop = log.scrollHeight; return m;
  }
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
