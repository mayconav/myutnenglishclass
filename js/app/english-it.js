"use strict";
/* Seccion English for IT (material del profesor). Solo la Unidad 1 tiene leccion completa;
   las Unidades 2 a 6 muestran su tema y gramatica hasta que el profesor mande sus textos. */
var EIT_KEYS = ["vocabulary", "reading", "listening", "speaking", "writing"];
var EIT_LABELS = { vocabulary: "Vocabulary Lab", reading: "Reading", listening: "Listening", speaking: "Speaking", writing: "Writing" };
var eitUnit = 0, eitSkill = "vocabulary", eitWord = 0, EIT_L = null;

/* Lee la leccion de la unidad: palabras, lectura, dialogo, preguntas... */
function eitLesson(n) {
  var raw = EIT_LESSONS[n];
  var words = raw.words.map(function (s) { return s.split("|"); });
  var quiz = {};
  Object.keys(raw.quiz).forEach(function (k) { quiz[k] = raw.quiz[k]; });
  if (!quiz.vocabulary) {
    quiz.vocabulary = [0, 2, 4].map(function (i) {
      var opts = [words[i][0], words[(i + 2) % 6][0], words[(i + 4) % 6][0]], rot = i % 3;
      var order = opts.slice(rot).concat(opts.slice(0, rot));
      return [words[i][2].replace(/\.$/, ""), order, order.indexOf(words[i][0])];
    });
  }
  return { words: words, match: raw.match, reading: raw.reading, dialog: raw.dialog, gaps: raw.gaps, speakQ: raw.speakQ,
    model: raw.model, prompt: raw.prompt, example: raw.example, quiz: quiz };
}

/* Cada unidad se abre al terminar las 5 tareas de la anterior */
function eitUnitOpen(i) {
  for (var j = 0; j < i; j++) if (eitCount(eitLoad(j)) < 5) return false;
  return true;
}

function eitSay(lines) {
  if (!lines.length) return;
  speakLessonLine(lines[0], function () { eitSay(lines.slice(1)); }, 0.85);
}

function eitTabs(box, names, active, pick, doneFlags) {
  box.innerHTML = "";
  names.forEach(function (n, i) {
    var b = document.createElement("button");
    b.type = "button";
    b.className = "lesson-tab" + (i === active ? " active" : "") + (doneFlags && doneFlags[i] ? " done" : "");
    b.textContent = (doneFlags && doneFlags[i] ? "✓ " : "") + n;
    b.onclick = function () { pick(i); };
    box.appendChild(b);
  });
}

function eitChips(list) {
  return '<span class="eit-chip">' + list.join('</span><span class="eit-chip">') + "</span>";
}

/* Progreso guardado en este dispositivo (no se sube a Firebase) */
function eitLoad(n) {
  n = n === undefined ? eitUnit : n;
  try { return JSON.parse(localStorage.getItem("utn_eit_u" + (n + 1))) || {}; } catch (e) { return {}; }
}
function eitSave(skill) {
  var d = eitLoad(); d[skill] = 1;
  try { localStorage.setItem("utn_eit_u" + (eitUnit + 1), JSON.stringify(d)); } catch (e) {}
  eitRefreshProgress();
}
function eitCount(d) { return EIT_KEYS.filter(function (k) { return d[k]; }).length; }

function eitHero(u, d, noProgress) {
  var lesson = !noProgress;
  return '<section class="eit-hero"><div class="eit-hero-text"><p class="eit-kicker">Unit ' + (eitUnit + 1) + '</p><h3>' + u.title + "</h3>" +
    '<p class="eit-label">Topics</p><div class="eit-chips">' + eitChips(u.topics) + "</div>" +
    '<p class="eit-label">Grammar</p><div class="eit-chips eit-chips-gold">' + eitChips(u.grammar) + "</div></div>" +
    (lesson ? '<div class="eit-prog" id="eit-prog">' + eitProgressHtml(d) + "</div>" : "") + "</section>";
}
function eitProgressHtml(d) {
  var n = eitCount(d);
  return '<p class="eit-prog-num"><b>' + n + "</b> / 5</p><p class=\"eit-prog-txt\">tasks done</p>" +
    '<div class="eit-bar" role="progressbar" aria-valuemin="0" aria-valuemax="5" aria-valuenow="' + n + '"><i style="width:' + (n * 20) + '%"></i></div>';
}
function eitRefreshProgress() {
  var d = eitLoad(), p = document.getElementById("eit-prog"), r = document.getElementById("eit-report");
  if (p) p.innerHTML = eitProgressHtml(d);
  if (r) r.outerHTML = eitReport();
  var tabs = document.querySelectorAll("#eit-skills .lesson-tab");
  EIT_KEYS.forEach(function (k, i) {
    if (!tabs[i]) return;
    tabs[i].classList.toggle("done", !!d[k]);
    tabs[i].textContent = (d[k] ? "✓ " : "") + EIT_LABELS[k];
  });
}

function eitReport() {
  var d = eitLoad();
  return '<section class="eit-report" id="eit-report"><h4>Unit ' + (eitUnit + 1) + " progress report</h4><ul>" +
    EIT_KEYS.map(function (k) {
      return '<li class="' + (d[k] ? "is-done" : "") + '"><span aria-hidden="true">' + (d[k] ? "✓" : "○") + "</span><b>" + EIT_LABELS[k] + "</b><em>" + (d[k] ? "Done" : "Pending") + "</em></li>";
    }).join("") + "</ul></section>";
}

function eitDone(skill, locked) {
  if (eitLoad()[skill]) return '<p class="eit-donemsg">✓ Task completed</p>';
  return '<button type="button" class="btn btn-primary" data-eit="done" data-skill="' + skill + '"' + (locked ? " disabled" : "") + ' id="eit-done-' + skill + '">Mark task as done</button>';
}

function eitInput(label, answer) {
  return '<div class="eit-row"><label>' + label + ' <input data-answer="' + answer + '" autocomplete="off" autocapitalize="off" spellcheck="false"></label>' +
    '<button type="button" class="btn btn-primary" data-eit="check">Check</button><span class="eit-fb" role="status"></span></div>';
}

function eitWordCard(w) {
  var dots = EIT_L.words.map(function (_, i) { return "<i" + (i === eitWord ? ' class="on"' : "") + "></i>"; }).join("");
  return '<article class="eit-word-card"><div class="eit-word-top"><span>Word ' + (eitWord + 1) + " of " + EIT_L.words.length + '</span><div class="eit-dots" aria-hidden="true">' + dots + "</div></div>" +
    '<div class="eit-wc-left"><div class="eit-pic" aria-hidden="true">' + w[3] + '</div><h4 class="eit-word">' + w[0] + '</h4><p class="eit-ipa">' + w[4] + "</p></div>" +
    '<div class="eit-wc-right"><p class="eit-def">' + w[2] + '</p><p class="eit-ex">“' + w[5] + '”</p>' +
    '<details class="eit-es"><summary>Meaning in Spanish</summary><p>' + w[1] + "</p></details>" +
    '<div class="eit-actions"><button type="button" class="btn eit-btn-light" data-eit="hear">🔊 Listen</button><button type="button" class="btn eit-btn-gold" data-eit="next">Next word →</button></div></div></article>';
}

function eitPractice() {
  var n = EIT_L.words.length, prev = EIT_L.words[(eitWord + n - 1) % n];
  var tiles = EIT_L.match.map(function (i) {
    return '<div class="eit-tile"><span class="eit-tile-pic" aria-hidden="true">' + EIT_L.words[i][3] + "</span>" +
      '<input aria-label="Word for this picture" data-answer="' + EIT_L.words[i][0] + '" autocomplete="off" autocapitalize="off" spellcheck="false">' +
      '<button type="button" class="btn btn-primary" data-eit="check">Check</button><span class="eit-fb" role="status"></span></div>';
  }).join("");
  var cards = EIT_L.words.map(function (x, i) {
    return '<button type="button" class="eit-flip" data-eit="flip" aria-pressed="false"><span class="eit-flip-front">' + x[3] + "<b>" + x[0] + '</b></span><span class="eit-flip-back"><b>' + x[1] + "</b>" + x[2] + "</span></button>";
  }).join("");
  return '<div class="eit-practice">' +
    '<article class="eit-card"><h4>Spelling challenge</h4><p class="eit-hint">Listen and type the word.</p>' +
    '<div class="eit-row"><button type="button" class="btn" data-eit="say" data-word="' + EIT_L.words[eitWord][0] + '">🔊 Hear it</button></div>' +
    eitInput("Type the word", EIT_L.words[eitWord][0]) + "</article>" +
    '<article class="eit-card"><h4>Review</h4><p class="eit-hint">Which word is it?</p>' + eitInput(prev[2], prev[0]) + "</article>" +
    '<article class="eit-card eit-wide"><h4>Match the picture</h4><p class="eit-hint">Type the English word for each picture.</p><div class="eit-tiles">' + tiles + "</div></article>" +
    '<article class="eit-card eit-wide"><h4>Flashcards</h4><p class="eit-hint">Tap a card to see its meaning.</p><div class="eit-flips">' + cards + "</div></article></div>";
}

function eitPanel(skill) {
  if (skill === "vocabulary") return eitWordCard(EIT_L.words[eitWord]);
  if (skill === "reading") {
    return '<article class="eit-card eit-read"><h4>Reading</h4><p class="eit-text">' + EIT_L.reading + '</p><button type="button" class="btn btn-primary" data-eit="readaloud">🔊 Listen to the text</button></article>';
  }
  if (skill === "listening") {
    var bubbles = EIT_L.dialog.map(function (l, i) { return '<p class="eit-bubble ' + (i % 2 ? "b" : "a") + '">' + l + "</p>"; }).join("");
    return '<article class="eit-card"><h4>Conversation</h4><p class="eit-hint">Listen to the conversation, then complete the words and answer the questions.</p>' +
      '<button type="button" class="btn btn-primary" data-eit="dialog">▶ Play conversation</button>' +
      '<details class="eit-trans"><summary>Show transcript</summary><div class="eit-chat">' + bubbles + "</div></details></article>" +
      '<article class="eit-card"><h4>Complete the words</h4>' + EIT_L.gaps.map(function (g) { return eitInput(g[0], g[1]); }).join("") + "</article>";
  }
  if (skill === "speaking") {
    return '<article class="eit-card"><h4>Your turn</h4><p class="eit-hint">Listen to the model, then describe your own topic out loud.</p><p class="eit-model">' + EIT_L.model + "</p>" +
      '<div class="eit-actions"><button type="button" class="btn btn-primary" data-eit="model">🔊 Listen to the model</button><button type="button" class="btn" data-eit="rec">🎙 Record my voice</button></div>' +
      '<p id="eit-rec" class="eit-fb" role="status"></p><audio id="eit-audio" controls hidden></audio></article>' +
      '<article class="eit-card"><h4>Answer these questions</h4><ol class="eit-questions"><li>' + EIT_L.speakQ.join("</li><li>") + "</li></ol>" + eitDone("speaking") + "</article>";
  }
  return '<article class="eit-card"><h4>Writing</h4><p class="eit-hint">Write 5 to 8 sentences. ' + EIT_L.prompt + '</p>' +
    '<textarea id="eit-text" rows="7" aria-label="Your description"></textarea><p id="eit-count" class="eit-count" role="status">0 sentences</p>' +
    '<details class="eit-trans"><summary>See an example</summary><p class="eit-model">' + EIT_L.example + "</p></details>" + eitDone("writing", true) + "</article>" +
    '<article class="eit-card"><h4>Check your text</h4><p class="eit-hint">Review it with these four points:</p><ul class="eit-criteria">' +
    EIT_CRITERIA.map(function (c) { return "<li>" + c + "</li>"; }).join("") + "</ul></article>";
}

function eitQuizHtml(skill) {
  var qs = (EIT_L.quiz[skill] || []).map(function (q) {
    return '<div class="quiz-q"><p>' + q[0] + '</p><div class="quiz-options">' + q[1].map(function (o, i) {
      return '<button type="button" class="quiz-option" data-ok="' + (i === q[2] ? 1 : 0) + '">' + o + "</button>";
    }).join("") + '</div><p class="eit-fb" role="status"></p></div>';
  }).join("");
  return qs ? '<section class="eit-card eit-quiz"><h4>Check What You Learned</h4><div class="eit-qgrid">' + qs + "</div></section>" : "";
}

function renderEnglishIT() {
  var body = document.getElementById("eit-body");
  var names = EIT_UNITS.map(function (u, i) { return (eitUnitOpen(i) ? "" : "🔒 ") + "Unit " + (i + 1); });
  eitTabs(document.getElementById("eit-units"), names, eitUnit, function (i) {
    eitUnit = i; eitWord = 0; eitSkill = "vocabulary"; renderEnglishIT();
  }, EIT_UNITS.map(function (_, i) { return eitCount(eitLoad(i)) === 5; }));
  var u = EIT_UNITS[eitUnit], d = eitLoad();

  if (!eitUnitOpen(eitUnit)) {
    body.onclick = null; body.oninput = null; body.onkeydown = null;
    body.innerHTML = eitHero(u, d, true) +
      '<section class="eit-card eit-pending eit-locked"><span aria-hidden="true">🔒</span><h4>Unit locked</h4>' +
      "<p>Finish the five tasks of every earlier unit (Vocabulary, Reading, Listening, Speaking and Writing) to open this unit.</p>" +
      '<button type="button" class="btn btn-primary" id="eit-go-prev">Go to the next pending unit</button></section>';
    document.getElementById("eit-go-prev").onclick = function () { for (var j = 0; j < 5 && eitCount(eitLoad(j)) === 5; j++); eitUnit = j; eitWord = 0; eitSkill = "vocabulary"; renderEnglishIT(); };
    return;
  }
  EIT_L = eitLesson(eitUnit);

  var w = EIT_L.words[eitWord];
  body.innerHTML = eitHero(u, d) + '<div class="lesson-tabs" id="eit-skills"></div>' +
    '<div class="eit-main">' + eitPanel(eitSkill) + "</div>" + eitQuizHtml(eitSkill) +
    (eitSkill === "vocabulary" ? eitPractice() : "") + eitReport();
  eitTabs(document.getElementById("eit-skills"), EIT_KEYS.map(function (k) { return EIT_LABELS[k]; }), EIT_KEYS.indexOf(eitSkill), function (i) {
    eitSkill = EIT_KEYS[i]; renderEnglishIT();
  }, EIT_KEYS.map(function (k) { return !!d[k]; }));

  body.onclick = function (e) {
    var b = e.target.closest("button"); if (!b) return;
    var a = b.dataset.eit;
    if (a === "hear") eitSay([w[0], w[2]]);
    if (a === "dialog") eitSay(EIT_L.dialog.slice());
    if (a === "readaloud") eitSay([EIT_L.reading]);
    if (a === "model") eitSay([EIT_L.model]);
    if (a === "next") { eitWord = (eitWord + 1) % EIT_L.words.length; renderEnglishIT(); }
    if (a === "say") eitSay([b.dataset.word]);
    if (a === "flip") { var on = b.classList.toggle("flipped"); b.setAttribute("aria-pressed", on ? "true" : "false"); }
    if (b.dataset.ok) {
      var q = b.closest(".quiz-q"), ok = b.dataset.ok === "1", fb = q.querySelector(".eit-fb");
      fb.textContent = ok ? "Correct!" : "Not quite. Try again."; fb.className = "eit-fb " + (ok ? "ok" : "bad");
      b.classList.toggle("correct", ok); b.classList.toggle("incorrect", !ok);
      if (ok) q.dataset.done = 1;
      if (q.parentNode.querySelectorAll(".quiz-q:not([data-done])").length === 0) eitSave(eitSkill);
    }
    if (a === "check") eitCheck(b);
    if (a === "done") { eitSave(b.dataset.skill); renderEnglishIT(); }
    if (a === "rec") eitRecord(b);
  };
  body.onkeydown = function (e) {
    if (e.key !== "Enter" || e.target.tagName !== "INPUT") return;
    var btn = e.target.parentNode.querySelector('[data-eit="check"]') || e.target.closest(".eit-row, .eit-tile").querySelector('[data-eit="check"]');
    if (btn) { e.preventDefault(); eitCheck(btn); }
  };
  body.oninput = function (e) {
    if (e.target.id !== "eit-text") return;
    var n = e.target.value.split(/[.!?]+/).filter(function (s) { return s.trim(); }).length;
    document.getElementById("eit-count").textContent = n + (n === 1 ? " sentence" : " sentences") + (n >= 5 ? ". Goal reached!" : " (goal: 5 to 8)");
    var btn = document.getElementById("eit-done-writing"); if (btn) btn.disabled = n < 5;
  };
}

function eitCheck(btn) {
  var box = btn.closest(".eit-row, .eit-tile"), inp = box.querySelector("input"), fb = box.querySelector(".eit-fb");
  var ok = inp.value.trim().toLowerCase() === inp.dataset.answer.toLowerCase();
  fb.textContent = ok ? "✓ Correct!" : "Not yet. Try again.";
  fb.className = "eit-fb " + (ok ? "ok" : "bad");
  inp.classList.toggle("ok", ok); inp.classList.toggle("bad", !ok);
}

var eitRecorder = null;
function eitRecord(btn) {
  var msg = document.getElementById("eit-rec");
  if (eitRecorder && eitRecorder.state === "recording") { eitRecorder.stop(); btn.textContent = "🎙 Record again"; return; }
  if (!navigator.mediaDevices || !window.MediaRecorder) { msg.textContent = "Recording is not available on this device."; return; }
  navigator.mediaDevices.getUserMedia({ audio: true }).then(function (stream) {
    var chunks = [], audio = document.getElementById("eit-audio");
    eitRecorder = new MediaRecorder(stream);
    eitRecorder.ondataavailable = function (e) { chunks.push(e.data); };
    eitRecorder.onstop = function () {
      stream.getTracks().forEach(function (t) { t.stop(); });
      audio.src = URL.createObjectURL(new Blob(chunks, { type: eitRecorder.mimeType })); audio.hidden = false; msg.textContent = "";
    };
    eitRecorder.start(); btn.textContent = "⏹ Stop recording"; msg.textContent = "Recording...";
  }, function () { msg.textContent = "Allow the microphone to record."; });
}

/* La ruta #testingti sigue siendo la misma; navigation.js la dibuja con esta funcion */
function renderTestingTI() { renderEnglishIT(); }
