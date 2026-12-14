"use strict";
/* Examen de repaso por nivel: 10 preguntas sacadas de las lecciones del nivel (opcion multiple y completar),
   sin respuestas hasta el final. Es opcional: no bloquea sellos ni niveles. La mejor nota se guarda como
   cualquier quiz (quizBest["review-A1"]), asi que da XP y el profesor la ve en Insights. */
  var REVIEW_SIZE = 10;
  var review = null; // { code, qs, i, answers }
  var reviewLevel = null;

  /* Se dejan fuera las lecturas y las preguntas que solo se entienden con el audio de su leccion */
  function reviewPool(code) {
    return (LESSONS[code] || []).map(function (les) {
      if (les.kind === "reading") return [];
      return les.quiz.filter(function (q) {
        return (q.type === "fill" || q.type === "mcq" || !q.type) && !/^(The main topic of the lecture|This lesson)/.test(q.q);
      });
    }).filter(function (list) { return list.length; });
  }

  /* Reparte entre lecciones: una de cada una por vuelta, al azar. Las opciones tambien se revuelven. */
  function buildReview(code) {
    var pool = reviewPool(code).map(function (l) { return shuffleArray(l.slice()); });
    var picked = [];
    while (picked.length < REVIEW_SIZE && pool.some(function (l) { return l.length; })) {
      shuffleArray(pool.slice()).forEach(function (l) {
        if (l.length && picked.length < REVIEW_SIZE) picked.push(l.pop());
      });
    }
    return shuffleArray(picked).map(function (q) {
      if (q.type === "fill") return { type: "fill", q: q.q, answer: q.answer, explain: q.explain };
      return { type: "mcq", q: q.q, options: shuffleArray(q.options.slice()), right: q.options[q.correct], explain: q.explain };
    });
  }

  function reviewNorm(s) { return String(s).trim().toLowerCase().replace(/[.!?]+$/, "").replace(/\u2019/g, "'"); }
  function reviewIsRight(q, a) {
    if (q.type === "mcq") return a === q.right;
    return q.answer.some(function (x) { return reviewNorm(x) === reviewNorm(a || ""); });
  }

  function openLevelReview(code) {
    reviewLevel = code;
    goto("examen");
  }

  function renderLevelReview() {
    var box = document.getElementById("review-body");
    if (!box) return;
    if (window.SkyeCoach) SkyeCoach.reset();
    var code = reviewLevel;
    if (!code || state.stamps.indexOf(code) === -1) {
      review = null;
      document.getElementById("review-title").textContent = "Level review";
      box.innerHTML = '<p>Finish every lesson of a level to unlock its review exam.</p>' +
        '<button type="button" class="btn btn-primary" data-review="back">Back to Levels</button>';
      return;
    }
    review = { code: code, qs: buildReview(code), i: 0, answers: [] };
    document.getElementById("review-title").textContent = code + " review exam";
    renderReviewQuestion(false);
  }

  function renderReviewQuestion(focus) {
    var box = document.getElementById("review-body");
    var q = review.qs[review.i], n = review.qs.length, last = review.i === n - 1;
    var html = '<p class="review-count">Question ' + (review.i + 1) + ' of ' + n + '</p>' +
      '<div class="review-bar" aria-hidden="true"><i style="width:' + Math.round(review.i / n * 100) + '%"></i></div>' +
      '<h3 class="review-q" tabindex="-1" id="review-q">' + q.q + '</h3>';
    if (q.type === "fill") {
      html += '<input type="text" class="fill-input review-input" autocomplete="off" autocapitalize="off" aria-labelledby="review-q" placeholder="Type your answer">';
    } else {
      html += '<div class="quiz-options">' + q.options.map(function (o, i) {
        return '<button type="button" class="quiz-option" aria-pressed="false" data-review-opt="' + i + '">' + o + '</button>';
      }).join("") + '</div>';
    }
    html += '<button type="button" class="btn btn-primary review-next" data-review="next" disabled>' + (last ? "Finish exam" : "Next question") + '</button>';
    box.innerHTML = html;
    var input = box.querySelector(".review-input");
    if (input) {
      input.addEventListener("input", function () {
        review.answers[review.i] = input.value;
        box.querySelector(".review-next").disabled = !input.value.trim();
      });
      input.addEventListener("keydown", function (e) { if (e.key === "Enter" && input.value.trim()) reviewNext(); });
    }
    if (focus) (input || box.querySelector(".review-q")).focus();
  }

  function reviewNext() {
    if (!review || review.answers[review.i] === undefined) return;
    if (review.i < review.qs.length - 1) { review.i++; renderReviewQuestion(true); return; }
    finishReview();
  }

  function finishReview() {
    var r = review, total = r.qs.length;
    var missed = r.qs.map(function (q, i) { return { q: q, a: r.answers[i] }; })
      .filter(function (x) { return !reviewIsRight(x.q, x.a); });
    var ok = total - missed.length;
    review = null;
    var esc = function (s) { return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;"); };
    var box = document.getElementById("review-body");
    box.innerHTML = '<h3 class="review-score" tabindex="-1">' + ok + ' of ' + total + ' correct</h3>' +
      (missed.length ? '<ul class="review-missed">' + missed.map(function (x) {
        return '<li><p>' + x.q.q + '</p><span class="review-yours">Your answer: ' + esc(x.a) + '</span>' +
          '<span class="review-right">Correct answer: ' + (x.q.type === "fill" ? x.q.answer[0] : x.q.right) + '</span>' +
          (x.q.explain ? '<span class="review-why">' + esc(x.q.explain) + '</span>' : "") + '</li>';
      }).join("") + '</ul>' : "") +
      '<div class="review-actions"><button type="button" class="btn btn-primary" data-review="retry">Try another exam</button>' +
      '<button type="button" class="btn btn-ghost" data-review="back">Back to Levels</button></div>';
    if (window.SkyeCoach) SkyeCoach.finish(box, ok, total, box.querySelector(".review-score").nextSibling);
    box.querySelector(".review-score").focus();
    window.scrollTo({ top: 0, behavior: "auto" });
    rewardGrammarQuiz("review-" + r.code, ok, total, null);
  }

  document.addEventListener("click", function (e) {
    var t = e.target.closest && e.target.closest("#review-body [data-review], #review-body [data-review-opt]");
    if (!t) return;
    if (t.hasAttribute("data-review-opt")) {
      if (!review) return;
      review.answers[review.i] = review.qs[review.i].options[+t.getAttribute("data-review-opt")];
      document.querySelectorAll("#review-body .quiz-option").forEach(function (b) {
        b.classList.toggle("selected", b === t);
        b.setAttribute("aria-pressed", b === t ? "true" : "false");
      });
      document.querySelector("#review-body .review-next").disabled = false;
      return;
    }
    var act = t.getAttribute("data-review");
    if (act === "next") reviewNext();
    else if (act === "retry") { renderLevelReview(); window.scrollTo({ top: 0, behavior: "auto" }); }
    else if (act === "back") goto("niveles");
  });
