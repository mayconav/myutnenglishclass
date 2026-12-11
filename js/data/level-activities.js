"use strict";
/* Actividades DENTRO de Levels: ademas de las 2 lecciones base, cada nivel suma Reading, Writing,
   Speaking y Letter como lecciones con audio y quiz. Se generan desde SKILLS, pero viven solo en
   Levels (ids "A1-2".."A1-5"): no tocan el progreso de la pestana Skill Tests, que es solo practica. */
  (function () {
    function clean(t) { return String(t).replace(/\{\{([^|}]+)\|[^}]*\}\}/g, "$1"); }
    function sentences(t) { return (clean(t).match(/[^.!?]+[.!?]+/g) || [clean(t)]).map(function (s) { return s.trim(); }).filter(Boolean); }
    function caps(list) { return list.map(function (text, i) { return { t: i * 8, text: text }; }); }
    function joinWords(w) { return w.join(" ").replace(/\s+([.,!?])/g, "$1"); }

    LEVELS.forEach(function (lvl) {
      var S = SKILLS[lvl.code]; if (!S) return;
      var out = [];

      var r = S.reading;
      out.push({ kind: "reading", title: "Reading: " + (r.title || "Short text"), duration: 40, captions: caps(sentences(r.passage)),
        quiz: r.questions.map(function (q) { return { type: "mcq", q: q.q, options: q.options, correct: q.correct }; }) });

      var ws = S.writing.prompts.map(function (p) { return joinWords(p.en); });
      out.push({ kind: "writing", title: "Writing: build the sentence", duration: 30, captions: caps(ws),
        quiz: S.writing.prompts.map(function (p, i) { return { type: "mcq", q: "How do you say \u201C" + p.es + "\u201D in English?", options: ws.slice(), correct: i }; }) });

      var ph = S.speaking.phrases.map(function (p) { return p.en; });
      out.push({ kind: "speaking", title: "Speaking: say it out loud", duration: 30, captions: caps(ph),
        quiz: S.speaking.phrases.slice(0, 3).map(function (p, i) { return { type: "mcq", q: "Which phrase is for: \u201C" + p.es + "\u201D?", options: ph.slice(), correct: i }; }) });

      var L = S.letter, filled = L.body, byId = {};
      L.blanks.forEach(function (b) { byId[b.id] = b.answer; filled = filled.replace("{{" + b.id + "}}", b.answer); });
      var bodySents = L.body.match(/[^.!?]+[.!?]+/g) || [L.body];
      out.push({ kind: "letter", title: "Letter: complete the message", duration: 40, captions: caps([L.salutation].concat(sentences(filled), [L.closing])),
        quiz: L.blanks.slice(0, 3).map(function (b) {
          var s = bodySents.filter(function (x) { return x.indexOf("{{" + b.id + "}}") !== -1; })[0] || L.body;
          s = s.replace("{{" + b.id + "}}", "___").replace(/\{\{(\d+)\}\}/g, function (m, id) { return byId[id] || ""; }).trim();
          return { type: "fill", q: "Complete: \u201C" + s + "\u201D", answer: [b.answer] };
        }) });

      LESSONS[lvl.code] = LESSONS[lvl.code].concat(out);
    });
  })();
