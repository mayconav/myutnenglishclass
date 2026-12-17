/* Seccion English for IT: usa las mismas tarjetas que Lesson. */
var eitUnit = 0, eitSkill = "vocabulary", eitWord = 0;

function eitSay(lines) {
  if (!lines.length) return;
  speakLessonLine(lines[0], function () { eitSay(lines.slice(1)); }, 0.85);
}

function eitTabs(box, names, active, pick) {
  box.innerHTML = "";
  names.forEach(function (n, i) {
    var b = document.createElement("button");
    b.type = "button"; b.className = "lesson-tab" + (i === active ? " active" : "");
    b.textContent = n;
    b.onclick = function () { pick(i); };
    box.appendChild(b);
  });
}

/* Carga el contenido de la unidad elegida en las variables que usa la pantalla */
var EIT_BASE = null;
function eitLoadUnit(n) {
  if (!EIT_BASE) EIT_BASE = { words: EIT_WORDS, extra: EIT_EXTRA, r: EIT_READING, d: EIT_DIALOG, m: EIT_MODEL, g: EIT_GAPS, q: EIT_QUIZ };
  var x = EIT_BASE;
  if (n > 0) {
    var u = EIT_MORE[n - 1], w = u.w.map(function (s) { return s.split("|"); });
    var vq = [0, 1, 2].map(function (i) { return [w[i][2], i === 1 ? [w[3][0], w[i][0]] : [w[i][0], w[i + 3][0]], i === 1 ? 1 : 0]; });
    x = { words: w.map(function (p) { return p.slice(0, 3); }), extra: w.map(function (p) { return p.slice(3); }), r: u.r, d: u.d, m: u.m, g: u.g,
      q: { reading: [u.q[0]], listening: [u.q[1]], vocabulary: vq } };
  }
  EIT_WORDS = x.words; EIT_EXTRA = x.extra; EIT_READING = x.r; EIT_DIALOG = x.d; EIT_MODEL = x.m; EIT_GAPS = x.g; EIT_QUIZ = x.q;
}

function renderEnglishIT() {
  eitLoadUnit(eitUnit);
  var body = document.getElementById("eit-body");
  eitTabs(document.getElementById("eit-units"), EIT_UNITS.map(function (u, i) { return "Unit " + (i + 1); }), eitUnit, function (i) { eitUnit = i; eitWord = 0; eitSkill = "vocabulary"; renderEnglishIT(); });
  var u = EIT_UNITS[eitUnit], head = "<h3>" + u[0] + "</h3><p>" + u[1] + "</p>";

  var keys = ["vocabulary", "reading", "listening", "speaking", "writing"];
  var w = EIT_WORDS[eitWord], main = "";
  if (eitSkill === "vocabulary") main = '<p class="eyebrow">Word ' + (eitWord + 1) + " of " + EIT_WORDS.length + '</p><p class="eit-pic" aria-hidden="true">' + EIT_EXTRA[eitWord][0] + '</p><p class="eit-word">' + w[0] + "</p><p>" + EIT_EXTRA[eitWord][1] + "</p><p><i>" + EIT_EXTRA[eitWord][2] + "</i>" + "</p><p>" + w[2] + '</p><details><summary>Meaning in Spanish</summary>' + w[1] + '</details><button class="btn btn-primary" data-eit="hear">Listen</button> <button class="btn btn-primary" data-eit="next">Next word</button>' + eitPractice();
  if (eitSkill === "reading") main = "<h4>" + u[0] + "</h4><p>" + EIT_READING + "</p>";
  if (eitSkill === "listening") main = '<h4>Conversation</h4><p>Listen, then answer the questions.</p><button class="btn btn-primary" data-eit="dialog">Play conversation</button><details><summary>Show transcript</summary>' + EIT_DIALOG.join("<br>") + "</details><h4>Complete the words</h4>" + EIT_GAPS.map(function (g) { return eitInput(g[0], g[1]); }).join("");
  if (eitSkill === "speaking") main = "<h4>Your turn</h4><p>Listen to the model, then describe your own device out loud.</p><p>" + EIT_MODEL + '</p><button class="btn btn-primary" data-eit="model">Listen to the model</button> <button class="btn btn-primary" data-eit="rec">Record my voice</button><p id="eit-rec" role="status"></p><audio id="eit-audio" controls hidden></audio><ol><li>' + (eitUnit ? ["What is your topic?", "What do you do with it?", "Why is it important?"] : EIT_DEVICE_Q).join("</li><li>") + "</li></ol>" + eitDone("speaking");
  if (eitSkill === "writing") main = '<h4>Writing</h4><p>Write 5 to 8 sentences. ' + (eitUnit ? EIT_MORE[eitUnit - 1].wr : "Describe your computer. What is it? What color is it? Is it big or small, fast or slow? What do you use it for?") + '</p><textarea id="eit-text" rows="7" aria-label="Your description"></textarea><p id="eit-count" role="status">0 sentences</p><details><summary>Example</summary>' + EIT_MODEL + '</details><p>Check your text: vocabulary, grammar, sentence structure and task completion.</p>' + eitDone("writing");

  var quiz = (EIT_QUIZ[eitSkill] || []).map(function (q) {
    return '<div class="quiz-q"><p>' + q[0] + '</p><div class="quiz-options">' + q[1].map(function (o, i) {
      return '<button class="quiz-option" data-ok="' + (i === q[2] ? 1 : 0) + '">' + o + "</button>";
    }).join("") + '</div><p role="status"></p></div>';
  }).join("");

  body.innerHTML = '<div class="lesson-tabs" id="eit-skills"></div><div class="lesson-layout"><div class="player-card eit-card">' + head + main + "</div>" +
    (quiz ? '<div class="quiz-card"><p class="quiz-heading">Check What You Learned</p>' + quiz + "</div>" : "") + "</div>" + eitReport();
  eitTabs(document.getElementById("eit-skills"), ["Vocabulary Lab", "Reading", "Listening", "Speaking", "Writing"], keys.indexOf(eitSkill), function (i) { eitSkill = keys[i]; renderEnglishIT(); });

  body.onclick = function (e) {
    var b = e.target.closest("button"); if (!b) return;
    var a = b.dataset.eit;
    if (a === "hear") eitSay([w[0], w[2]]);
    if (a === "dialog") eitSay(EIT_DIALOG.slice());
    if (a === "model") eitSay([EIT_MODEL]);
    if (a === "next") { eitWord = (eitWord + 1) % EIT_WORDS.length; renderEnglishIT(); }
    if (b.dataset.ok) {
      var q = b.closest(".quiz-q"), ok = b.dataset.ok === "1";
      q.lastChild.textContent = ok ? "Correct!" : "Not quite. Try again.";
      if (ok) q.dataset.done = 1;
      if (q.parentNode.querySelectorAll(".quiz-q:not([data-done])").length === 0) eitSave(eitSkill);
    }
    if (a === "check") {
      var inp = b.previousElementSibling;
      b.nextElementSibling.textContent = inp.value.trim().toLowerCase() === inp.dataset.answer.toLowerCase() ? "Correct!" : "Not yet. Try again.";
    }
    if (a === "done") { eitSave(b.dataset.skill); renderEnglishIT(); }
    if (a === "say") eitSay([b.dataset.word]);
    if (a === "rec") eitRecord(b);
  };
  body.oninput = function (e) {
    if (e.target.id !== "eit-text") return;
    var n = e.target.value.split(/[.!?]+/).filter(function (s) { return s.trim(); }).length;
    document.getElementById("eit-count").textContent = n + (n === 1 ? " sentence" : " sentences") + (n >= 5 ? ". Goal reached!" : "");
  };
}

function eitInput(label, answer) {
  return '<div class="eit-row"><label>' + label + ' <input data-answer="' + answer + '" autocomplete="off"></label> <button class="btn btn-primary" data-eit="check">Check</button> <span role="status"></span></div>';
}

/* Deletreo, palabra con imagen, tarjetas y repaso */
function eitPractice() {
  var n = EIT_WORDS.length, prev = EIT_WORDS[(eitWord + n - 1) % n];
  return "<h4>Spelling challenge</h4>" + eitInput('<button type="button" class="btn" data-eit="say" data-word="' + EIT_WORDS[eitWord][0] + '">Hear it</button> Type the word', EIT_WORDS[eitWord][0]) +
    "<h4>Match the picture</h4>" + [4, 2, 5, 1, 0].map(function (i) { return eitInput(EIT_EXTRA[i][0], EIT_WORDS[i][0]); }).join("") +
    "<h4>Flashcards</h4>" + EIT_WORDS.map(function (x, i) { return "<details><summary>" + EIT_EXTRA[i][0] + " " + x[0] + "</summary>" + x[1] + ". " + x[2] + "</details>"; }).join("") +
    "<h4>Review</h4>" + eitInput("Previous word: " + prev[2], prev[0]);
}

function eitLoad() {
  try { return JSON.parse(localStorage.getItem("utn_eit_u" + (eitUnit + 1))) || {}; } catch (e) { return {}; }
}
function eitSave(skill) {
  var d = eitLoad(); d[skill] = 1;
  try { localStorage.setItem("utn_eit_u" + (eitUnit + 1), JSON.stringify(d)); } catch (e) {}
  var r = document.getElementById("eit-report"); if (r) r.outerHTML = eitReport();
}
function eitDone(skill) {
  return eitLoad()[skill] ? "<p><b>Task completed.</b></p>" : '<button class="btn btn-primary" data-eit="done" data-skill="' + skill + '">Mark task as done</button>';
}
function eitReport() {
  var d = eitLoad(), keys = ["vocabulary", "reading", "listening", "speaking", "writing"];
  return '<div class="player-card eit-card" id="eit-report"><h4>Unit ' + (eitUnit + 1) + ' progress report: ' + keys.filter(function (k) { return d[k]; }).length + " of 5</h4><ul>" +
    keys.map(function (k) { return "<li>" + k.charAt(0).toUpperCase() + k.slice(1) + ": " + (d[k] ? "done" : "pending") + "</li>"; }).join("") + "</ul></div>";
}

var eitRecorder = null;
function eitRecord(btn) {
  var msg = document.getElementById("eit-rec");
  if (eitRecorder && eitRecorder.state === "recording") { eitRecorder.stop(); btn.textContent = "Record again"; return; }
  if (!navigator.mediaDevices || !window.MediaRecorder) { msg.textContent = "Recording is not available on this device."; return; }
  navigator.mediaDevices.getUserMedia({ audio: true }).then(function (stream) {
    var chunks = [], audio = document.getElementById("eit-audio");
    eitRecorder = new MediaRecorder(stream);
    eitRecorder.ondataavailable = function (e) { chunks.push(e.data); };
    eitRecorder.onstop = function () {
      stream.getTracks().forEach(function (t) { t.stop(); });
      audio.src = URL.createObjectURL(new Blob(chunks, { type: eitRecorder.mimeType })); audio.hidden = false; msg.textContent = "";
    };
    eitRecorder.start(); btn.textContent = "Stop recording"; msg.textContent = "Recording...";
  }, function () { msg.textContent = "Allow the microphone to record."; });
}
