"use strict";
/* Contenido de gramatica: CONDITIONALS (guia "Everything about Conditionals", del profesor Miguel Angel Aguilar).
   Registra 4 temas en GRAMMAR_CONTENT (zeroconditional, firstconditional, secondconditional,
   thirdconditional), asi que desbloquean los temas de la categoria VI del menu
   (partials/recursos.html, atributo data-topic). "Mixed Conditionals" sigue como proximamente
   porque la guia no lo incluye.
   El quiz de 10 preguntas de la guia se reparte por tema segun su clave de respuestas
   (Zero: 1, 5, 9 · First: 2, 6 · Second: 3, 7 · Third: 4, 8, 10).
   Campos que renderiza js/app/grammar-render.js: ver grammar-verbs-content.js. */

  var CONDITIONALS_SUMMARY_HEAD = ["Conditional", "Purpose", "If-clause", "Result clause"];
  var CONDITIONALS_SUMMARY = [
    ["Zero", "General truths and habits", "Present Simple", "Present Simple"],
    ["First", "Real future possibility", "Present Simple", "Will + base verb"],
    ["Second", "Unreal or unlikely present/future", "Past Simple", "Would + base verb"],
    ["Third", "Unreal past / regret", "Past Perfect", "Would have + past participle"]
  ];

  var CONDITIONALS_SUMMARY_MIXED = CONDITIONALS_SUMMARY.concat([
    ["Mixed", "Past condition with a present result, or present condition with a past result", "Past Perfect / Past Simple", "Would + base verb / would have + past participle"]
  ]);

  /* ---------------------------------------------------------------- ZERO */
  GRAMMAR_CONTENT.zeroconditional = {
    label: "Zero Conditional",
    eyebrowPrefix: "Conditionals",
    definitionTitle: "Zero Conditional",
    definition: "Conditional sentences express a relationship between a <strong>condition</strong> and its possible <strong>result</strong>. The <strong>Zero Conditional</strong> is used for <strong>general truths, scientific facts, natural laws and habits</strong>: results that are true whenever the condition occurs. Its formula is <strong>If + Present Simple, Present Simple</strong>.",
    definitionExamples: [
      "If you heat water to 100°C, it <strong>boils</strong>.",
      "If you mix blue and yellow, you <strong>get</strong> green.",
      "If I feel tired, I <strong>go</strong> to bed early."
    ],
    modules: [
      {
        title: "Zero Conditional",
        objectives: [
          "Identify the two clauses of a conditional sentence: the if-clause and the main clause.",
          "Use the Zero Conditional to talk about general truths, scientific facts and habits.",
          "Form Zero Conditional sentences with If + Present Simple, Present Simple.",
          "Avoid common mistakes with tense in the if-clause and the result."
        ],
        rules: [
          {
            number: 1,
            title: "What Are Conditional Sentences?",
            desc: "Conditional sentences usually have <strong>two clauses</strong>: the <strong>if-clause</strong> expresses the condition and the <strong>main clause</strong> expresses the result or consequence.",
            structure: "If + condition, + result.",
            examples: [
              "<strong>If you study hard</strong>, <strong>you will pass the exam</strong>. (condition + result)",
              "If you study hard, you will pass.",
              "You will pass if you study hard. (reversed order)"
            ],
            tip: "When the if-clause comes <strong>first</strong>, we usually use a comma. When it comes <strong>second</strong>, the comma is generally unnecessary."
          },
          {
            number: 2,
            title: "Purpose of the Zero Conditional",
            desc: "Use the Zero Conditional to express results that are generally or consistently true whenever the condition occurs.",
            tableHead: ["Use", "Example"],
            table: [
              ["General truths", "If people don't drink water, they become dehydrated."],
              ["Scientific facts", "If you heat water to 100°C, it boils at standard atmospheric pressure."],
              ["Natural laws", "If ice melts, it becomes water."],
              ["Habits or situations that are always true under certain conditions", "If I feel tired, I go to bed early."]
            ]
          },
          {
            number: 3,
            title: "Structure",
            desc: "Both clauses use the <strong>Present Simple</strong>.",
            structure: "If + Present Simple, Present Simple",
            tableHead: ["If-clause", "Main clause"],
            table: [
              ["If you heat water to 100°C,", "it boils at standard atmospheric pressure."],
              ["If people don't drink water,", "they become dehydrated."],
              ["If I feel tired,", "I go to bed early."]
            ],
            examples: [
              "If you mix blue and yellow, you get green.",
              "If ice melts, it becomes water.",
              "If students practice regularly, they improve their skills.",
              "If you don't charge your phone, its battery runs out."
            ],
            tip: "The Zero Conditional doesn't necessarily mean the result is universally true in every possible situation. It expresses a <strong>general relationship or habitual result</strong>."
          }
        ],
        commonMistakes: [
          ["If you heat ice, it will melted.", "If you heat ice, it melts."],
          ["If people don't drink water, they will became dehydrated.", "If people don't drink water, they become dehydrated."]
        ],
        commonMistakesNote: "In the Zero Conditional both verbs are in the Present Simple. Do not use <em>will</em> or a past form.",
        quickReference: CONDITIONALS_SUMMARY,
        quickReferenceHead: CONDITIONALS_SUMMARY_HEAD,
        memoryTipsTitle: "Easy Way to Remember",
        memoryTips: [
          "<strong>Zero:</strong> always true.",
          "<strong>First:</strong> possible.",
          "<strong>Second:</strong> imaginary.",
          "<strong>Third:</strong> impossible to change because it is past."
        ]
      }
    ]
  };

  GRAMMAR_CONTENT.zeroconditional.practice = [
    {
      id: "conditionals-zero-quiz",
      short: "Zero Conditional",
      type: "mc",
      title: "Quiz — Zero Conditional",
      instructions: "Choose the correct answer (A, B, C, or D).",
      questions: [
        { text: "If you heat ice, it _____.", options: ["melted", "melts", "will melted", "would melt"], correct: 1, explain: "Zero Conditional: Present Simple in both clauses." },
        { text: "If people eat too much, they _____ weight.", options: ["gain", "will gained", "would gain", "gained"], correct: 0, explain: "General truth, so we use the Present Simple: they gain." },
        { text: "If you don't water plants, they _____.", options: ["died", "will have died", "would die", "die"], correct: 3, explain: "General truth, so we use the Present Simple: they die." },
        { text: "If you mix red and white, you _____ pink.", options: ["got", "get", "will got", "would get"], correct: 1, explain: "Zero Conditional: Present Simple in both clauses." },
        { text: "Choose the correct sentence.", options: ["If I feel tired, I will went to bed early.", "If I feel tired, I go to bed early.", "If I felt tired, I go to bed early.", "If I feel tired, I would go to bed early."], correct: 1, explain: "Habit that is always true: Present Simple + Present Simple." }
      ]
    }
  ];

  /* --------------------------------------------------------------- FIRST */
  GRAMMAR_CONTENT.firstconditional = {
    label: "First Conditional",
    eyebrowPrefix: "Conditionals",
    definitionTitle: "First Conditional",
    definition: "The <strong>First Conditional</strong> expresses <strong>realistic future possibilities</strong>: likely situations, predictions based on a condition and consequences that may happen in the future. The condition is considered possible or realistic. Its formula is <strong>If + Present Simple, will + base verb</strong>.",
    definitionExamples: [
      "If you study hard, you <strong>will pass</strong> the exam.",
      "If it rains tomorrow, we <strong>will stay</strong> home.",
      "If she arrives early, we <strong>will have</strong> dinner together."
    ],
    modules: [
      {
        title: "First Conditional",
        objectives: [
          "Use the First Conditional for realistic future possibilities and predictions.",
          "Form sentences with If + Present Simple, will + base verb.",
          "Use can, may or an imperative in the result clause.",
          "Avoid using will in the if-clause."
        ],
        rules: [
          {
            number: 1,
            title: "Purpose of the First Conditional",
            desc: "Use it when the condition is <strong>possible or realistic</strong>.",
            tableHead: ["Use", "Example"],
            table: [
              ["Realistic future possibilities", "If it rains tomorrow, we will stay home."],
              ["Likely or possible situations", "If she arrives early, we will have dinner together."],
              ["Predictions based on a condition", "If you study hard, you will pass the exam."],
              ["Consequences that may happen in the future", "If you don't hurry, you will miss the bus."]
            ]
          },
          {
            number: 2,
            title: "Structure",
            desc: "The <strong>if-clause</strong> uses the Present Simple; the <strong>main clause</strong> uses <strong>will + base verb</strong>.",
            structure: "If + Present Simple, will + base verb",
            tableHead: ["If-clause", "Main clause"],
            table: [
              ["If you study hard,", "you will pass the exam."],
              ["If it rains tomorrow,", "we will stay home."],
              ["If she arrives early,", "we will have dinner together."]
            ],
            examples: [
              "If I finish my homework, I will watch a movie.",
              "If you don't hurry, you will miss the bus.",
              "If they save enough money, they will travel next summer.",
              "If he gets the job, he will celebrate."
            ]
          },
          {
            number: 3,
            title: "Other Possible Structures",
            desc: "The result clause can also use <strong>can</strong>, <strong>may</strong> or an <strong>imperative</strong>.",
            tableHead: ["Result clause", "Example"],
            table: [
              ["Can", "If you finish your work, you can go home."],
              ["May", "If it rains, we may cancel the picnic."],
              ["Imperative", "If you see John, tell him to call me."]
            ]
          },
          {
            number: 4,
            title: "Important Rule",
            desc: "In standard First Conditional sentences, we generally use the <strong>Present Simple</strong> in the if-clause, <strong>not will</strong>.",
            examples: [
              "&#10060; If you will study, you will pass.",
              "&#9989; If you study, you will pass."
            ]
          }
        ],
        commonMistakes: [
          ["If it will rain, I will stay home.", "If it rains, I will stay home."],
          ["If you will study, you will pass.", "If you study, you will pass."]
        ],
        commonMistakesNote: "Do not put <em>will</em> in the if-clause. Use the Present Simple for the condition and <em>will</em> for the result.",
        quickReference: CONDITIONALS_SUMMARY,
        quickReferenceHead: CONDITIONALS_SUMMARY_HEAD,
        memoryTipsTitle: "Easy Way to Remember",
        memoryTips: [
          "<strong>First:</strong> possible.",
          "If-clause = Present Simple. Result = <strong>will</strong> + base verb.",
          "The result can also use <em>can, may</em> or an imperative."
        ]
      }
    ]
  };

  GRAMMAR_CONTENT.firstconditional.practice = [
    {
      id: "conditionals-first-quiz",
      short: "First Conditional",
      type: "mc",
      title: "Quiz — First Conditional",
      instructions: "Choose the correct answer (A, B, C, or D).",
      questions: [
        { text: "If I see Peter tomorrow, I _____ him your message.", options: ["would give", "gave", "will give", "had given"], correct: 2, explain: "First Conditional: If + Present Simple, will + base verb." },
        { text: "If it rains this afternoon, we _____ the match.", options: ["cancelled", "would cancel", "will cancel", "had cancelled"], correct: 2, explain: "Realistic future possibility, so we use will + base verb." },
        { text: "If you don't hurry, you _____ the bus.", options: ["miss", "missed", "will miss", "would miss"], correct: 2, explain: "Realistic future consequence: will + base verb." },
        { text: "Which sentence is correct?", options: ["If it will rain, I will stay home.", "If it rains, I will stay home.", "If it rained, I will stay home.", "If it would rain, I stay home."], correct: 1, explain: "Use the Present Simple in the if-clause, not will." },
        { text: "If you finish your work, you _____ go home.", options: ["can", "to can", "cans", "canning"], correct: 0, explain: "The result clause can also use can: If you finish your work, you can go home." }
      ]
    }
  ];

  /* -------------------------------------------------------------- SECOND */
  GRAMMAR_CONTENT.secondconditional = {
    label: "Second Conditional",
    eyebrowPrefix: "Conditionals",
    definitionTitle: "Second Conditional",
    definition: "The <strong>Second Conditional</strong> expresses <strong>unreal or imaginary situations</strong> in the present, hypothetical situations in the future, dreams, wishes, unlikely situations and advice. It describes something that is not currently true or is considered improbable. Its formula is <strong>If + Past Simple, would + base verb</strong>.",
    definitionExamples: [
      "If I had more money, I <strong>would buy</strong> a new car.",
      "If she lived in London, she <strong>would speak</strong> English every day.",
      "If I <strong>were</strong> you, I would study more."
    ],
    modules: [
      {
        title: "Second Conditional",
        objectives: [
          "Use the Second Conditional for unreal, imaginary or unlikely situations.",
          "Form sentences with If + Past Simple, would + base verb.",
          "Use were with all subjects in hypothetical situations.",
          "Tell the difference between the First and the Second Conditional."
        ],
        rules: [
          {
            number: 1,
            title: "Purpose of the Second Conditional",
            desc: "Use it when the situation is <strong>not true now</strong> or is <strong>unlikely</strong>.",
            tableHead: ["Use", "Example"],
            table: [
              ["Unreal or imaginary situations in the present", "If I were rich, I would buy a beach house."],
              ["Hypothetical situations in the future", "If I won the lottery, I would travel around the world."],
              ["Dreams and wishes", "If I were the president, I would improve education."],
              ["Situations considered unlikely", "If we had more time, we would visit our grandparents."],
              ["Advice", "If I were you, I would study more."]
            ]
          },
          {
            number: 2,
            title: "Structure",
            desc: "The <strong>if-clause</strong> uses the Past Simple; the <strong>main clause</strong> uses <strong>would + base verb</strong>. The past form does not refer to past time here: it shows that the situation is unreal.",
            structure: "If + Past Simple, would + base verb",
            tableHead: ["If-clause", "Main clause"],
            table: [
              ["If I had more money,", "I would buy a new car."],
              ["If she lived in London,", "she would speak English every day."],
              ["If I were you,", "I would study more."]
            ],
            examples: [
              "If I won the lottery, I would travel around the world.",
              "If he studied harder, he would get better grades.",
              "If we had more time, we would visit our grandparents.",
              "If I were the president, I would improve education."
            ]
          },
          {
            number: 3,
            title: "Special Grammar: Were",
            desc: "In formal and traditional grammar, <strong>were</strong> is commonly used with <strong>all subjects</strong> in hypothetical situations.",
            examples: [
              "If I <strong>were</strong> rich, I would buy a beach house.",
              "If she <strong>were</strong> here, she would help us.",
              "If he <strong>were</strong> more responsible, he would succeed."
            ],
            tip: "In informal English, <em>was</em> is also used with I/he/she in some contexts, but <strong>were</strong> is especially common in hypothetical expressions."
          },
          {
            number: 4,
            title: "Second Conditional vs. First Conditional",
            desc: "The difference is how real the situation is.",
            tableHead: ["First Conditional", "Second Conditional"],
            table: [
              ["Realistic possibility", "Hypothetical or unlikely situation"],
              ["If I have money, I will travel.", "If I had money, I would travel."],
              ["I may have money.", "I am imagining having money."]
            ]
          }
        ],
        commonMistakes: [
          ["If I would have money, I would travel.", "If I had money, I would travel."],
          ["If I would be you, I would apologize.", "If I were you, I would apologize."]
        ],
        commonMistakesNote: "Do not use <em>would</em> in the if-clause. Use the Past Simple (or <em>were</em>) for the condition and <em>would</em> for the result.",
        quickReference: CONDITIONALS_SUMMARY,
        quickReferenceHead: CONDITIONALS_SUMMARY_HEAD,
        memoryTipsTitle: "Easy Way to Remember",
        memoryTips: [
          "<strong>Second:</strong> imaginary.",
          "If-clause = Past Simple (or <strong>were</strong>). Result = <strong>would</strong> + base verb.",
          "<em>If I were you, I would…</em> is the classic way to give advice."
        ]
      }
    ]
  };

  GRAMMAR_CONTENT.secondconditional.practice = [
    {
      id: "conditionals-second-quiz",
      short: "Second Conditional",
      type: "mc",
      title: "Quiz — Second Conditional",
      instructions: "Choose the correct answer (A, B, C, or D).",
      questions: [
        { text: "If I _____ a million dollars, I would buy a house.", options: ["have", "will have", "had", "had had"], correct: 2, explain: "Second Conditional: If + Past Simple, would + base verb." },
        { text: "If I _____ you, I would apologize.", options: ["am", "were", "will be", "had been"], correct: 1, explain: "In hypothetical situations we use were with all subjects." },
        { text: "If she lived in London, she _____ English every day.", options: ["will speak", "would speak", "speaks", "would have spoken"], correct: 1, explain: "Second Conditional: If + Past Simple, would + base verb." },
        { text: "Choose the correct sentence.", options: ["If I would have money, I would travel.", "If I had money, I would travel.", "If I have had money, I would travel.", "If I will have money, I would travel."], correct: 1, explain: "Do not use would in the if-clause." },
        { text: "If I were the president, I _____ education.", options: ["will improve", "improved", "would improve", "had improved"], correct: 2, explain: "Imaginary situation: would + base verb." }
      ]
    }
  ];

  /* --------------------------------------------------------------- THIRD */
  GRAMMAR_CONTENT.thirdconditional = {
    label: "Third Conditional",
    eyebrowPrefix: "Conditionals",
    definitionTitle: "Third Conditional",
    definition: "The <strong>Third Conditional</strong> expresses <strong>unreal situations in the past</strong>: regrets, imaginary alternative past events and hypothetical consequences of past actions. It imagines what would have happened if something in the past had been different. Its formula is <strong>If + Past Perfect, would have + past participle</strong>.",
    definitionExamples: [
      "If I <strong>had studied</strong> harder, I <strong>would have passed</strong> the exam.",
      "If she <strong>had left</strong> earlier, she <strong>would have caught</strong> the bus.",
      "If they <strong>had invited</strong> me, I <strong>would have attended</strong> the party."
    ],
    modules: [
      {
        title: "Third Conditional",
        objectives: [
          "Use the Third Conditional for unreal situations in the past and regrets.",
          "Form sentences with If + Past Perfect, would have + past participle.",
          "Explain the real situation behind a Third Conditional sentence.",
          "Compare all four conditionals."
        ],
        rules: [
          {
            number: 1,
            title: "Purpose of the Third Conditional",
            desc: "Use it for things that <strong>cannot be changed now</strong> because they are in the past.",
            tableHead: ["Use", "Example"],
            table: [
              ["Unreal situations in the past", "If I had woken up earlier, I would have arrived on time."],
              ["Regrets", "If he had saved his money, he would have bought the computer."],
              ["Imaginary alternative past events", "If they had invited me, I would have attended the party."],
              ["Hypothetical consequences of past actions", "If we had known about the problem, we would have helped."]
            ]
          },
          {
            number: 2,
            title: "Structure",
            desc: "The <strong>if-clause</strong> uses the Past Perfect; the <strong>main clause</strong> uses <strong>would have + past participle</strong>.",
            structure: "If + Past Perfect, would have + past participle",
            tableHead: ["If-clause", "Main clause"],
            table: [
              ["If I had studied harder,", "I would have passed the exam."],
              ["If she had left earlier,", "she would have caught the bus."],
              ["If they had invited me,", "I would have attended the party."]
            ],
            examples: [
              "If I had woken up earlier, I would have arrived on time.",
              "If he had saved his money, he would have bought the computer.",
              "If we had known about the problem, we would have helped.",
              "If she hadn't forgotten her passport, she would have traveled."
            ]
          },
          {
            number: 3,
            title: "Meaning",
            desc: "A Third Conditional sentence imagines an alternative to what really happened.",
            tableHead: ["Third Conditional", "Reality"],
            table: [
              ["If I had studied harder, I would have passed the exam.", "I didn't study hard enough. I didn't pass the exam."]
            ],
            tip: "The sentence expresses an <strong>imaginary alternative to the actual past</strong>."
          }
        ],
        commonMistakes: [
          ["If she had studied, she would pass yesterday.", "If she had studied, she would have passed."],
          ["If I would have studied, I would have passed.", "If I had studied, I would have passed."]
        ],
        commonMistakesNote: "Use the Past Perfect (<em>had + past participle</em>) in the if-clause and <em>would have + past participle</em> in the result.",
        quickReference: CONDITIONALS_SUMMARY,
        quickReferenceHead: CONDITIONALS_SUMMARY_HEAD,
        memoryTipsTitle: "Easy Way to Remember",
        memoryTips: [
          "<strong>Zero:</strong> always true.",
          "<strong>First:</strong> possible.",
          "<strong>Second:</strong> imaginary.",
          "<strong>Third:</strong> impossible to change because it is past."
        ]
      }
    ]
  };

  GRAMMAR_CONTENT.thirdconditional.practice = [
    {
      id: "conditionals-third-quiz",
      short: "Third Conditional",
      type: "mc",
      title: "Quiz — Third Conditional",
      instructions: "Choose the correct answer (A, B, C, or D).",
      questions: [
        { text: "If she had studied, she _____ the exam.", options: ["will pass", "would pass", "would have passed", "passed"], correct: 2, explain: "Third Conditional: If + Past Perfect, would have + past participle." },
        { text: "They would have arrived on time if they _____ earlier.", options: ["leave", "left", "had left", "would leave"], correct: 2, explain: "The if-clause of the Third Conditional uses the Past Perfect: had left." },
        { text: "If he had taken a taxi, he _____ the flight.", options: ["would catch", "will catch", "would have caught", "caught"], correct: 2, explain: "Unreal past situation: would have + past participle." },
        { text: "If I _____ harder, I would have passed the exam.", options: ["study", "studied", "had studied", "would study"], correct: 2, explain: "Third Conditional: If + Past Perfect, would have + past participle." },
        { text: "If she hadn't forgotten her passport, she _____.", options: ["would travel", "would have traveled", "will travel", "traveled"], correct: 1, explain: "Unreal past situation: would have + past participle." }
      ]
    }
  ];

  /* --------------------------------------------------------------- MIXED */
  /* Tema redactado por Claude (la guia del profesor no lo incluye), con el mismo formato que los otros cuatro. */
  GRAMMAR_CONTENT.mixedconditionals = {
    label: "Mixed Conditionals",
    eyebrowPrefix: "Conditionals",
    definitionTitle: "Mixed Conditionals",
    definition: "A <strong>Mixed Conditional</strong> combines two different time references in the same sentence. The most common type imagines a <strong>different past</strong> that would change the <strong>present</strong>. The other type imagines a <strong>different present situation</strong> that would have changed a <strong>past</strong> result.",
    definitionExamples: [
      "If I <strong>had studied</strong> medicine, I <strong>would be</strong> a doctor now.",
      "If she <strong>weren't</strong> so shy, she <strong>would have asked</strong> him out.",
      "If we <strong>had left</strong> earlier, we <strong>wouldn't be</strong> stuck in traffic."
    ],
    modules: [
      {
        title: "Mixed Conditionals",
        objectives: [
          "Recognize sentences that mix a past condition with a present result, or the reverse.",
          "Form Mixed Conditionals with the right tenses in each clause.",
          "Use time clues such as now, today, still and yesterday.",
          "Tell Mixed Conditionals apart from the Second and Third Conditional."
        ],
        rules: [
          {
            number: 1,
            title: "Purpose of Mixed Conditionals",
            desc: "Use a Mixed Conditional when the <strong>condition</strong> and the <strong>result</strong> belong to <strong>different times</strong>.",
            tableHead: ["Type", "Condition", "Result"],
            table: [
              ["A. Past &rarr; present", "An unreal situation in the past", "Its imaginary effect now"],
              ["B. Present &rarr; past", "An unreal or permanent present situation", "Its imaginary effect in the past"]
            ]
          },
          {
            number: 2,
            title: "Type A: Past Condition, Present Result",
            desc: "The <strong>if-clause</strong> is Third Conditional (Past Perfect); the <strong>main clause</strong> is Second Conditional (would + base verb).",
            structure: "If + Past Perfect, would + base verb",
            tableHead: ["If-clause (past)", "Main clause (present)"],
            table: [
              ["If I had studied medicine,", "I would be a doctor now."],
              ["If they had saved money,", "they would be rich today."],
              ["If we had left earlier,", "we wouldn't be stuck in traffic."]
            ],
            examples: [
              "Reality: I didn't study medicine, so I am not a doctor.",
              "If she had taken the job, she would live in Canada now."
            ]
          },
          {
            number: 3,
            title: "Type B: Present Condition, Past Result",
            desc: "The <strong>if-clause</strong> is Second Conditional (Past Simple or <em>were</em>); the <strong>main clause</strong> is Third Conditional (would have + past participle).",
            structure: "If + Past Simple, would have + past participle",
            tableHead: ["If-clause (present)", "Main clause (past)"],
            table: [
              ["If I weren't afraid of flying,", "I would have taken that job abroad."],
              ["If he were more responsible,", "he wouldn't have lost his keys yesterday."],
              ["If she spoke French,", "she would have understood the guide."]
            ],
            examples: [
              "Reality: I am afraid of flying, so I didn't take the job.",
              "If he were more careful, he wouldn't have broken the phone."
            ]
          },
          {
            number: 4,
            title: "Time Clues",
            desc: "Words that show which part of the sentence refers to the present and which to the past.",
            tableHead: ["Reference", "Clues"],
            table: [
              ["Present", "now, today, at the moment, still, these days"],
              ["Past", "yesterday, last year, in 2020, back then, at that time"]
            ],
            tip: "Ask two questions: <strong>when is the condition?</strong> and <strong>when is the result?</strong> If the answers are different, it is a Mixed Conditional."
          }
        ],
        commonMistakes: [
          ["If I would have studied medicine, I would be a doctor now.", "If I had studied medicine, I would be a doctor now."],
          ["If I studied medicine, I would have been a doctor now.", "If I had studied medicine, I would be a doctor now."]
        ],
        commonMistakesNote: "Never use <em>would</em> in the if-clause. Use <em>had + past participle</em> for an unreal past condition and the Past Simple (or <em>were</em>) for an unreal present condition.",
        quickReference: CONDITIONALS_SUMMARY_MIXED,
        quickReferenceHead: CONDITIONALS_SUMMARY_HEAD,
        memoryTipsTitle: "Easy Way to Remember",
        memoryTips: [
          "<strong>Type A:</strong> <em>had + V3</em> in the if-clause, <em>would + base</em> in the result (past &rarr; now).",
          "<strong>Type B:</strong> <em>Past Simple / were</em> in the if-clause, <em>would have + V3</em> in the result (now &rarr; past).",
          "Different times in the two clauses = Mixed Conditional."
        ]
      }
    ]
  };

  GRAMMAR_CONTENT.mixedconditionals.practice = [
  {
      id: "conditionals-mixed-quiz",
      short: "Mixed Conditionals",
      type: "mc",
      title: "Quiz — Mixed Conditionals",
      instructions: "Choose the correct answer (A, B, C, or D).",
      questions: [
        { text: "If I had studied medicine, I _____ a doctor now.", options: ["would be", "will be", "would have been", "am"], correct: 0, explain: "Type A: If + Past Perfect, would + base verb (past condition, present result)." },
        { text: "If she weren't so shy, she _____ him out last year.", options: ["would ask", "would have asked", "will ask", "asks"], correct: 1, explain: "Type B: If + Past Simple / were, would have + past participle (present condition, past result)." },
        { text: "Which structure is a Mixed Conditional (past condition, present result)?", options: ["If + Past Simple, would + base verb", "If + Past Perfect, would + base verb", "If + Present Simple, will + base verb", "If + Past Perfect, would have + past participle"], correct: 1, explain: "The if-clause refers to the past (Past Perfect) and the result to the present (would + base verb)." },
        { text: "If I _____ the bus, I wouldn't be late now.", options: ["had caught", "caught", "catch", "would catch"], correct: 0, explain: "The condition is in the past, so we use the Past Perfect." },
        { text: "If he were more responsible, he _____ his keys yesterday.", options: ["wouldn't lose", "wouldn't have lost", "won't lose", "didn't lose"], correct: 1, explain: "Present condition (were), past result: would have + past participle." }
      ]
    }
  ];
