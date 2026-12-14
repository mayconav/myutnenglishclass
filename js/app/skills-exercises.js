"use strict";
/* Habilidades: ejercicios de Reading, Writing, Speaking y Letter (antes en js/app.js) */
  function renderReadingExercise(data, body) {
    var card = document.createElement("div");
    card.className = "exercise-card";
    var glossedHtml = data.passage.replace(/\{\{([^|]+)\|([^}]+)\}\}/g, function (_, word, tr) {
      return '<span class="gloss-word" tabindex="0">' + word + '<span class="gloss-tip">' + tr + "</span></span>";
    });
    card.innerHTML = '<p class="reading-passage">' + glossedHtml + "</p>";
    body.appendChild(card);

    var quizCard = document.createElement("div");
    quizCard.className = "exercise-card";
    quizCard.innerHTML = '<p class="quiz-heading">Reading Comprehension</p><div id="reading-quiz-body"></div><div class="quiz-result" id="reading-quiz-result" hidden><p id="reading-quiz-score"></p></div>';
    body.appendChild(quizCard);

    var qBody = quizCard.querySelector("#reading-quiz-body");
    var answered = new Array(data.questions.length).fill(false);
    var correctCount = 0;

    data.questions.forEach(function (q, qi) {
      var qEl = document.createElement("div");
      qEl.className = "quiz-q";
      var optsHtml = q.options.map(function (opt, oi) {
        return '<button class="quiz-option" data-qi="' + qi + '" data-oi="' + oi + '">' + opt + "</button>";
      }).join("");
      qEl.innerHTML = "<p>" + (qi + 1) + ". " + q.q + '</p><div class="quiz-options">' + optsHtml + "</div>";
      qBody.appendChild(qEl);
    });

    qBody.querySelectorAll(".quiz-option").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var qi = parseInt(btn.dataset.qi, 10);
        if (answered[qi]) return;
        answered[qi] = true;
        var q = data.questions[qi];
        var oi = parseInt(btn.dataset.oi, 10);
        var group = qBody.querySelectorAll('.quiz-option[data-qi="' + qi + '"]');
        group.forEach(function (g) {
          var gOi = parseInt(g.dataset.oi, 10);
          if (gOi === q.correct) g.classList.add("correct");
          else if (gOi === oi) g.classList.add("incorrect");
          g.disabled = true;
        });
        if (oi === q.correct) correctCount++;
        if (answered.every(Boolean)) {
          document.getElementById("reading-quiz-score").textContent = "You got " + correctCount + " out of " + data.questions.length + " correct.";
          document.getElementById("reading-quiz-result").hidden = false;
          if (correctCount === data.questions.length) {
            awardXP(SKILL_META.reading.xp, "reading", activeSkillsLevel);
          }
        }
      });
    });
  }

  /* ---- WRITING (sentence builder) ---- */
  function renderWritingExercise(data, body) {
    var idx = 0;
    var correctCount = 0;
    var card = document.createElement("div");
    card.className = "exercise-card";
    body.appendChild(card);

    function renderPrompt() {
      var prompt = data.prompts[idx];
      var bank = shuffleCopy(prompt.en);
      var placed = [];
      card.innerHTML =
        '<div class="exercise-progress-dots">' +
          data.prompts.map(function (_, i) {
            return '<span class="exercise-dot' + (i < idx ? " done" : i === idx ? " current" : "") + '"></span>';
          }).join("") +
        "</div>" +
        '<p class="builder-prompt-es">Translate: “' + prompt.es + '”</p>' +
        '<div class="builder-target" id="builder-target"></div>' +
        '<div class="builder-bank" id="builder-bank"></div>' +
        '<div class="builder-actions">' +
          '<button class="btn btn-ghost-light" id="builder-clear" type="button">Clear</button>' +
          '<button class="btn btn-primary" id="builder-check" type="button">Check</button>' +
        "</div>" +
        '<p class="builder-feedback" id="builder-feedback"></p>';

      var targetEl = card.querySelector("#builder-target");
      var bankEl = card.querySelector("#builder-bank");

      function renderBank() {
        bankEl.innerHTML = "";
        bank.forEach(function (word, wi) {
          var chip = document.createElement("button");
          chip.type = "button";
          chip.className = "word-chip";
          chip.textContent = word;
          chip.disabled = placed.indexOf(wi) !== -1;
          chip.addEventListener("click", function () {
            if (chip.disabled) return;
            placed.push(wi);
            renderBank();
            renderTarget();
          });
          bankEl.appendChild(chip);
        });
      }
      function renderTarget() {
        targetEl.innerHTML = "";
        placed.forEach(function (wi, pi) {
          var chip = document.createElement("button");
          chip.type = "button";
          chip.className = "word-chip placed";
          chip.textContent = bank[wi];
          chip.addEventListener("click", function () {
            placed.splice(pi, 1);
            renderBank();
            renderTarget();
          });
          targetEl.appendChild(chip);
        });
      }
      renderBank();
      renderTarget();

      card.querySelector("#builder-clear").addEventListener("click", function () {
        placed = [];
        renderBank();
        renderTarget();
      });

      card.querySelector("#builder-check").addEventListener("click", function () {
        var answer = placed.map(function (wi) { return bank[wi]; });
        var ok = answer.length === prompt.en.length && answer.every(function (w, i) { return w === prompt.en[i]; });
        var fb = card.querySelector("#builder-feedback");
        if (ok) {
          correctCount++;
          fb.textContent = "Correct! " + (idx < data.prompts.length - 1 ? "Next sentence…" : "You finished the exercise!");
          fb.className = "builder-feedback ok";
          setTimeout(function () {
            idx++;
            if (idx < data.prompts.length) {
              renderPrompt();
            } else {
              finishWriting();
            }
          }, 700);
        } else {
          fb.textContent = "Almost. Check the word order and try again.";
          fb.className = "builder-feedback bad";
        }
      });
    }

    function finishWriting() {
      card.innerHTML = '<p class="builder-feedback ok">✓ You completed all ' + data.prompts.length + " sentences (" + correctCount + "/" + data.prompts.length + ' on the first try).</p>';
      awardXP(SKILL_META.writing.xp, "writing", activeSkillsLevel);
    }

    renderPrompt();
  }

  /* ---- SPEAKING ---- */
  /* "Repite despues de mi": escuchas la frase, la dices y la app te muestra lo que ENTENDIO, palabra por palabra
     (verde = la entendio, ambar = no la entendio). No hay calificacion: el reconocedor "corrige" lo que oye y
     falla con acentos, asi que no puede juzgar tu pronunciacion. Los +4 XP son por intentarlo (una vez por frase). */
  function renderSpeakingExercise(data, body) {
    var V = window.UTNVoice, canListen = !!(V && V.supported());
    var canHear = typeof speakLessonLine === "function" && typeof lessonAudioAvailable === "function" && lessonAudioAvailable();
    var understood = 0, total = data.phrases.length;
    var progressEl = document.createElement("p");
    progressEl.className = "speaking-progress";
    progressEl.setAttribute("aria-live", "polite");
    function paintProgress() {
      progressEl.hidden = !canListen || !total;
      progressEl.textContent = "Phrases you got: " + understood + " of " + total;
    }
    paintProgress();
    body.appendChild(progressEl);

    data.phrases.forEach(function (phrase) {
      var card = document.createElement("div");
      card.className = "exercise-card speaking-phrase";
      card.innerHTML =
        '<p class="speaking-phrase-text">' + phrase.en + "</p>" +
        '<p class="speaking-phrase-hint">' + phrase.es + "</p>" +
        '<div class="speaking-controls">' +
          (canHear ? '<button type="button" class="speak-btn listen">' + UTNIcons.svg("volume") + ' Listen</button>' +
                     '<button type="button" class="speak-btn listen-slow" title="Listen slowly">' + UTNIcons.svg("volume") + ' Slow</button>' : "") +
          (canListen ? '<button type="button" class="speak-btn record" aria-pressed="false">' + UTNIcons.svg("mic") + ' Practice</button>' : "") +
        "</div>" +
        '<div class="speaking-notice" hidden></div>' +
        '<p class="speaking-feedback" aria-live="polite"></p>';
      body.appendChild(card);

      /* En la app Android habla el motor del telefono (plugin); en el navegador, speechSynthesis. */
      function say(text, rate) { if (canHear) speakLessonLine(text, function () {}, rate); }
      var listenBtn = card.querySelector(".listen"), slowBtn = card.querySelector(".listen-slow");
      if (listenBtn) listenBtn.addEventListener("click", function () { say(phrase.en, 0.9); });
      if (slowBtn) slowBtn.addEventListener("click", function () { say(phrase.en, 0.55); });

      var recordBtn = card.querySelector(".record");
      if (!recordBtn) return; /* sin microfono en este equipo: quedan Listen y Slow y todo lo demas funciona igual */
      var feedback = card.querySelector(".speaking-feedback");
      var notice = card.querySelector(".speaking-notice");
      var session = null, tried = false, gotIt = false;

      function paint(on) {
        recordBtn.classList.toggle("recording", on);
        recordBtn.setAttribute("aria-pressed", String(on));
        recordBtn.innerHTML = UTNIcons.svg("mic") + (on ? " Listening… (tap to stop)" : (tried ? " Try again" : " Practice"));
      }
      function showResult(transcript, alts) {
        var best = V.compareBest(phrase.en, alts, transcript), parts = best.parts, hit = best.hit;
        feedback.className = "speaking-feedback";
        feedback.textContent = "";
        var line = document.createElement("span");
        line.className = "say-words";
        parts.forEach(function (p, i) {
          if (i) line.appendChild(document.createTextNode(" "));
          if (p.ok) {
            var w = document.createElement("span");
            w.className = "say-ok"; w.textContent = p.word;
            line.appendChild(w);
          } else {
            /* Palabra que no entendio: se toca para oirla despacio */
            var b = document.createElement(canHear ? "button" : "span");
            b.className = "say-miss"; b.textContent = p.word;
            if (canHear) {
              b.type = "button"; b.title = "Tap to hear this word";
              b.addEventListener("click", function () { say(p.word.replace(/[^A-Za-z0-9'’-]/g, ""), 0.6); });
            }
            line.appendChild(b);
          }
        });
        var sum = document.createElement("span");
        sum.className = "say-sum";
        sum.textContent = hit === parts.length
          ? "I understood every word. Nice!"
          : "I understood " + hit + " of " + parts.length + " words. Orange words: " + (canHear ? "tap one to hear it, then try again." : "try them again, slowly.");
        var heard = document.createElement("span");
        heard.className = "say-heard";
        heard.textContent = "What I heard: “" + best.said + "”";
        feedback.append(line, sum, heard);
        if (!tried) { tried = true; awardXP(4, "speaking", activeSkillsLevel); }
        if (hit === parts.length && !gotIt) {
          gotIt = true; card.classList.add("got-it"); understood++; paintProgress();
        }
      }
      function start() {
        notice.hidden = true;
        feedback.className = "speaking-feedback";
        feedback.textContent = "";
        /* Que la voz del telefono se calle antes de abrir el microfono, para que no se oiga a si misma */
        if (typeof cancelLessonSpeech === "function") cancelLessonSpeech();
        session = V.listen({
          lang: "en-US",
          onResult: showResult,
          onError: function (code) { feedback.className = "speaking-feedback meh"; feedback.textContent = V.errorText(code); },
          onEnd: function () { session = null; paint(false); }
        });
        paint(true);
      }
      recordBtn.addEventListener("click", function () {
        if (session) { session.stop(); return; } /* segundo toque: termina y usa lo que alcanzo a oir */
        if (V.consented()) return start();
        /* Primera vez: aviso corto de privacidad antes de abrir el microfono */
        notice.textContent = "";
        var msg = document.createElement("p");
        msg.textContent = V.privacy;
        var go = document.createElement("button"), no = document.createElement("button");
        go.type = no.type = "button";
        go.className = "btn btn-primary btn-sm"; go.textContent = "Continue";
        no.className = "btn btn-ghost-light btn-sm"; no.textContent = "Not now";
        go.addEventListener("click", function () { V.consent(); start(); });
        no.addEventListener("click", function () { notice.hidden = true; });
        notice.append(msg, go, no);
        notice.hidden = false;
      });
    });

    var note = document.createElement("p");
    note.className = "speaking-note";
    note.textContent = canListen
      ? "Tip: use headphones with a microphone in a quiet place. The app shows what it understood; it does not grade your pronunciation."
      : "Tip: tap Listen and repeat each phrase out loud. Speaking practice with the microphone is not available on this device.";
    body.appendChild(note);

    if (data.phrases.length && state.skillProgress.speaking.indexOf(activeSkillsLevel) === -1) {
      var finishRow = document.createElement("div");
      finishRow.className = "exercise-card";
      finishRow.innerHTML = '<p class="quiz-heading">Have you practiced the phrases?</p><button class="btn btn-primary" id="speaking-finish">Stamp Skill</button>';
      body.appendChild(finishRow);
      finishRow.querySelector("#speaking-finish").addEventListener("click", function () {
        awardXP(SKILL_META.speaking.xp, "speaking", activeSkillsLevel);
        finishRow.innerHTML = '<p class="builder-feedback ok">✓ Speaking stamped for level ' + activeSkillsLevel + "!</p>";
      });
    }
  }

  /* ---- LETTER ---- */
  function renderLetterExercise(data, body) {
    var card = document.createElement("div");
    card.className = "letter-sheet";
    var fullText = data.salutation + "\n\n" + data.body + "\n\n" + data.closing;
    var htmlText = fullText.replace(/\n/g, "<br>").replace(/\{\{(\d+)\}\}/g, function (_, id) {
      return '<span class="letter-blank" data-blank="' + id + '" data-filled="">＿＿＿</span>';
    });
    card.innerHTML = '<div id="letter-text">' + htmlText + "</div>";
    body.appendChild(card);

    var bankCard = document.createElement("div");
    bankCard.className = "exercise-card";
    var bankWords = shuffleCopy(data.blanks.map(function (b) { return b.answer; }).concat(data.distractors || []));
    bankCard.innerHTML = '<p class="quiz-heading">Word Bank</p><div class="letter-bank" id="letter-bank"></div>' +
      '<div class="letter-check-row"><button class="btn btn-primary" id="letter-check" type="button">Check Letter</button>' +
      '<button class="btn btn-ghost-light" id="letter-reset" type="button">Reset</button></div>' +
      '<p class="letter-result" id="letter-result"></p>';
    body.appendChild(bankCard);

    var bankEl = bankCard.querySelector("#letter-bank");
    var blankFill = {}; /* blankId -> {word, chipIndex} */

    function renderBank() {
      bankEl.innerHTML = "";
      bankWords.forEach(function (word, wi) {
        var used = Object.keys(blankFill).some(function (bid) { return blankFill[bid].chipIndex === wi; });
        var chip = document.createElement("button");
        chip.type = "button";
        chip.className = "word-chip";
        chip.textContent = word;
        chip.disabled = used;
        chip.addEventListener("click", function () {
          if (chip.disabled) return;
          var nextBlank = card.querySelector('.letter-blank[data-filled=""]');
          if (!nextBlank) return;
          nextBlank.textContent = word;
          nextBlank.dataset.filled = "1";
          nextBlank.classList.remove("correct", "incorrect");
          blankFill[nextBlank.dataset.blank] = { word: word, chipIndex: wi };
          renderBank();
        });
        bankEl.appendChild(chip);
      });
    }

    card.querySelectorAll(".letter-blank").forEach(function (blankEl) {
      blankEl.addEventListener("click", function () {
        var bid = blankEl.dataset.blank;
        if (!blankFill[bid]) return;
        delete blankFill[bid];
        blankEl.textContent = "＿＿＿";
        blankEl.dataset.filled = "";
        blankEl.classList.remove("correct", "incorrect");
        renderBank();
      });
    });

    bankCard.querySelector("#letter-reset").addEventListener("click", function () {
      blankFill = {};
      card.querySelectorAll(".letter-blank").forEach(function (b) {
        b.textContent = "＿＿＿";
        b.dataset.filled = "";
        b.classList.remove("correct", "incorrect");
      });
      bankCard.querySelector("#letter-result").textContent = "";
      renderBank();
    });

    bankCard.querySelector("#letter-check").addEventListener("click", function () {
      var total = data.blanks.length;
      var correct = 0;
      data.blanks.forEach(function (b) {
        var blankEl = card.querySelector('.letter-blank[data-blank="' + b.id + '"]');
        var filled = blankFill[b.id];
        blankEl.classList.remove("correct", "incorrect");
        if (filled && filled.word === b.answer) {
          blankEl.classList.add("correct");
          correct++;
        } else if (filled) {
          blankEl.classList.add("incorrect");
        }
      });
      var resultEl = bankCard.querySelector("#letter-result");
      if (correct === total) {
        resultEl.textContent = "✓ Letter complete and correct! (" + correct + "/" + total + ")";
        resultEl.style.color = "var(--green-dark)";
        awardXP(SKILL_META.letter.xp, "letter", activeSkillsLevel);
      } else {
        resultEl.textContent = "You have " + correct + " out of " + total + " correct. Fix the blanks in red.";
        resultEl.style.color = "var(--red)";
      }
    });

    renderBank();
  }

