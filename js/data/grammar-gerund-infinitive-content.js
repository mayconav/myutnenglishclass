"use strict";
/* Contenido de gramatica: GERUNDS & INFINITIVES (guia "Infinitive and Gerund", del profesor Miguel Angel Aguilar).
   Registra 4 temas en GRAMMAR_CONTENT (verbgerund, verbinfinitive, verbgerundinfinitive, meaningchanges),
   asi que desbloquean los temas de la categoria VII del menu (partials/recursos.html, atributo data-topic).
   No pisa los temas "Infinitives" y "Gerunds" de Non-Finite Verbs: aqui el enfoque es el patron verbal
   (que forma sigue a cada verbo o estructura).
   El quiz de 10 preguntas de la guia va completo en "Verb + Gerund or Infinitive" (tema que cierra el bloque).
   Campos que renderiza js/app/grammar-render.js: ver grammar-verbs-content.js. */

  /* ------------------------------------------------------- VERB + GERUND */
  GRAMMAR_CONTENT.verbgerund = {
    label: "Verb + Gerund",
    eyebrowPrefix: "Gerunds & Infinitives",
    definitionTitle: "Verb + Gerund",
    definition: "A <strong>gerund</strong> is the <strong>-ing form of a verb that functions as a noun</strong> (<em>reading, swimming, working</em>). Some verbs, and every preposition, must be followed by a gerund. A gerund can also be the subject of a sentence.",
    definitionExamples: [
      "I <strong>enjoy reading</strong>.",
      "She <strong>avoids driving</strong>.",
      "<strong>Learning</strong> English takes time.",
      "She is interested <strong>in learning</strong> English."
    ],
    modules: [
      {
        title: "Verb + Gerund",
        objectives: [
          "Recognize the difference between a gerund (verb + -ing) and an infinitive (to + verb).",
          "Use gerunds as subjects, as objects, after prepositions and after phrasal verbs.",
          "Use common verbs that are followed by a gerund."
        ],
        rules: [
          {
            number: 1,
            title: "Gerunds and Infinitives",
            desc: "In English, verbs can function as nouns or appear in combinations with other verbs. There are two important forms. Both can follow other verbs, but the choice depends on grammatical rules and meaning.",
            tableHead: ["Form", "Structure", "Examples"],
            table: [
              ["Gerund", "Verb + ING", "Swimming, Reading, Working"],
              ["Infinitive", "TO + Verb", "To swim, To read, To work"]
            ],
            examples: [
              "I enjoy <strong>reading</strong>. / I want <strong>to read</strong>.",
              "She avoids <strong>driving</strong>. / She needs <strong>to drive</strong>."
            ]
          },
          {
            number: 2,
            title: "Gerunds as Subjects",
            desc: "A gerund can be the <strong>subject</strong> of a sentence.",
            structure: "Gerund + verb + complement",
            examples: [
              "<strong>Studying</strong> requires concentration.",
              "<strong>Exercising</strong> improves your health.",
              "<strong>Eating</strong> vegetables is beneficial.",
              "<strong>Speaking</strong> English helps students communicate."
            ]
          },
          {
            number: 3,
            title: "Gerunds as Objects",
            desc: "Some verbs are followed by gerunds.",
            structure: "Subject + verb + gerund",
            examples: [
              "I enjoy <strong>listening</strong> to music.",
              "She avoids <strong>eating</strong> junk food.",
              "They finished <strong>doing</strong> their homework.",
              "We discussed <strong>traveling</strong> abroad."
            ]
          },
          {
            number: 4,
            title: "Gerunds after Prepositions",
            desc: "After a preposition, we normally use a <strong>gerund</strong> when a verb follows. This applies to prepositions such as <strong>about, after, before, by, for, in, of, on, without</strong>.",
            structure: "Preposition + verb-ing",
            examples: [
              "She is interested in <strong>learning</strong> English.",
              "He left without <strong>saying</strong> goodbye.",
              "They talked about <strong>moving</strong> abroad.",
              "I'm good at <strong>solving</strong> problems.",
              "Thank you for <strong>helping</strong> me."
            ]
          },
          {
            number: 5,
            title: "Gerunds after Phrasal Verbs",
            desc: "Many phrasal verbs are followed by a gerund.",
            examples: [
              "I look forward to <strong>seeing</strong> you.",
              "She gave up <strong>smoking</strong>.",
              "He keeps <strong>asking</strong> questions.",
              "They put off <strong>making</strong> a decision."
            ],
            tip: "In <em>look forward <strong>to</strong></em>, the word <strong>to</strong> is a <strong>preposition</strong>, so it takes a gerund."
          },
          {
            number: 6,
            title: "Verbs Followed by Gerunds",
            desc: "These verbs are commonly followed by a gerund.",
            tableHead: ["Verb", "Example"],
            table: [
              ["Enjoy", "I enjoy reading."],
              ["Avoid", "She avoids driving."],
              ["Finish", "He finished working."],
              ["Suggest", "They suggested going out."],
              ["Consider", "We considered moving."],
              ["Mind", "Do you mind waiting?"],
              ["Keep", "He keeps talking."],
              ["Practice", "She practices speaking."],
              ["Admit", "He admitted cheating."],
              ["Deny", "She denied stealing."],
              ["Recommend", "I recommend studying."],
              ["Imagine", "Imagine living there."],
              ["Miss", "I miss seeing you."],
              ["Risk", "He risked losing everything."],
              ["Postpone", "They postponed meeting."]
            ],
            tip: "These are useful patterns to memorize because the gerund is required in the standard construction."
          }
        ],
        commonMistakes: [
          ["I'm interested in to learn.", "I'm interested in learning."],
          ["She is good at to draw.", "She is good at drawing."],
          ["He left without to say goodbye.", "He left without saying goodbye."]
        ],
        commonMistakesNote: "After a preposition, never use the to-infinitive. Use the <strong>-ing</strong> form.",
        memoryTipsTitle: "Memory Tips",
        memoryTips: [
          "Gerund = <strong>verb + -ing</strong> working as a noun.",
          "<strong>Preposition + gerund</strong>, always: <em>good at drawing, without saying</em>.",
          "Enjoy, avoid, finish, suggest, consider, mind, keep, practice, admit, deny, recommend, imagine, miss, risk, postpone + <strong>gerund</strong>."
        ]
      }
    ]
  };

  /* --------------------------------------------------- VERB + INFINITIVE */
  GRAMMAR_CONTENT.verbinfinitive = {
    label: "Verb + Infinitive",
    eyebrowPrefix: "Gerunds & Infinitives",
    definitionTitle: "Verb + Infinitive",
    definition: "The <strong>infinitive</strong> is the base form of a verb. Its most common form is <strong>to + base verb</strong> (<em>to study, to work, to learn</em>). Many verbs, adjectives and question words are followed by a to-infinitive, while modal verbs and a few others take the <strong>bare infinitive</strong> (the base verb without <em>to</em>).",
    definitionExamples: [
      "I <strong>want to read</strong>.",
      "She went to the supermarket <strong>to buy</strong> food.",
      "It is important <strong>to study</strong>.",
      "I <strong>can swim</strong>. (bare infinitive)"
    ],
    modules: [
      {
        title: "Verb + Infinitive",
        objectives: [
          "Use the to-infinitive to express purpose and after certain verbs, adjectives, question words, too and enough.",
          "Use common verbs that are followed by a to-infinitive.",
          "Use the bare infinitive after modal verbs, make, let, verbs of perception and help."
        ],
        rules: [
          {
            number: 1,
            title: "Infinitives to Express Purpose",
            desc: "We use infinitives to explain <strong>why</strong> someone does something.",
            structure: "Subject + verb + to + base verb",
            examples: [
              "I study <strong>to learn</strong>.",
              "She went to the supermarket <strong>to buy</strong> food.",
              "He exercises <strong>to stay</strong> healthy.",
              "They traveled to Mexico <strong>to visit</strong> their family."
            ]
          },
          {
            number: 2,
            title: "Infinitives after Certain Verbs",
            desc: "Many verbs are followed by infinitives.",
            examples: [
              "I want <strong>to study</strong>.",
              "She decided <strong>to leave</strong>.",
              "They hope <strong>to win</strong>.",
              "He needs <strong>to sleep</strong>.",
              "We plan <strong>to travel</strong>."
            ]
          },
          {
            number: 3,
            title: "Infinitives after Adjectives",
            desc: "A to-infinitive can follow an adjective.",
            structure: "Subject + be + adjective + to-infinitive",
            examples: [
              "It is important <strong>to study</strong>.",
              "English is difficult <strong>to learn</strong>.",
              "I am happy <strong>to help</strong>.",
              "She was surprised <strong>to see</strong> him.",
              "They are ready <strong>to begin</strong>."
            ]
          },
          {
            number: 4,
            title: "Infinitives after Question Words",
            desc: "A to-infinitive can follow a question word.",
            examples: [
              "I don't know what <strong>to do</strong>.",
              "She explained how <strong>to use</strong> the computer.",
              "We need to decide where <strong>to go</strong>.",
              "He asked when <strong>to arrive</strong>."
            ]
          },
          {
            number: 5,
            title: "Infinitives after Too and Enough",
            desc: "Use <strong>too + adjective + to-infinitive</strong> and <strong>adjective + enough + to-infinitive</strong>.",
            examples: [
              "He is too tired <strong>to work</strong>.",
              "The box is too heavy <strong>to carry</strong>.",
              "She is old enough <strong>to drive</strong>.",
              "They are experienced enough <strong>to manage</strong> the project."
            ]
          },
          {
            number: 6,
            title: "Verbs Followed by Infinitives",
            desc: "These verbs are commonly followed by a to-infinitive.",
            tableHead: ["Verb", "Example"],
            table: [
              ["Want", "I want to sleep."],
              ["Need", "She needs to study."],
              ["Decide", "They decided to leave."],
              ["Hope", "We hope to win."],
              ["Plan", "I plan to travel."],
              ["Agree", "He agreed to help."],
              ["Promise", "She promised to call."],
              ["Refuse", "He refused to answer."],
              ["Learn", "They learned to swim."],
              ["Manage", "I managed to finish."],
              ["Offer", "She offered to help."],
              ["Expect", "We expect to arrive."],
              ["Choose", "He chose to stay."],
              ["Seem", "She seems to understand."],
              ["Afford", "I can't afford to buy it."]
            ]
          },
          {
            number: 7,
            title: "The Bare Infinitive",
            desc: "The <strong>bare infinitive</strong> is the base verb <strong>without to</strong> (go, eat, study, work, play).",
            tableHead: ["After", "Structure", "Example"],
            table: [
              ["Modal verbs", "Subject + modal + bare infinitive", "I can swim.<br>You should study.<br>They must leave.<br>She might come."],
              ["Make and let", "make / let + object + bare infinitive", "My teacher made me rewrite the essay.<br>My parents let me go out.<br>Let him speak."],
              ["Verbs of perception (see, hear, watch, feel)", "Bare infinitive = a complete action", "I saw him cross the street.<br>She heard the baby cry.<br>We watched them perform."],
              ["Help", "Both are possible", "She helped me do my homework.<br>She helped me to do my homework."]
            ],
            tip: "With verbs of perception, the <strong>-ing form</strong> emphasizes an action in progress: <em>I saw him crossing the street.</em> / <em>We watched them performing.</em>"
          }
        ],
        commonMistakes: [
          ["She can to swim.", "She can swim."],
          ["He is too tired working.", "He is too tired to work."],
          ["They want going home.", "They want to go home."]
        ],
        commonMistakesNote: "After a modal verb, use the bare infinitive (no <em>to</em>). After <em>want, need, decide, hope, plan</em> and similar verbs, use <em>to</em> + base verb.",
        memoryTipsTitle: "Memory Tips",
        memoryTips: [
          "To-infinitive: <strong>purpose</strong>, certain verbs, adjectives, question words, <em>too / enough</em>.",
          "Bare infinitive: <strong>modals</strong>, <em>make, let</em>, verbs of perception, and <em>help</em> (both forms).",
          "Want, need, decide, hope, plan, agree, promise, refuse, learn, manage, offer, expect, choose, seem, afford + <strong>to-infinitive</strong>."
        ]
      }
    ]
  };

  /* --------------------------------------- VERB + GERUND OR INFINITIVE */
  GRAMMAR_CONTENT.verbgerundinfinitive = {
    label: "Verb + Gerund or Infinitive",
    eyebrowPrefix: "Gerunds & Infinitives",
    definitionTitle: "Verb + Gerund or Infinitive",
    definition: "Some verbs can be followed by <strong>either</strong> a gerund or a to-infinitive. With verbs like <em>like, love, hate, prefer, begin</em> and <em>continue</em> the meaning is basically the same. The word <strong>to</strong> can also be a <strong>preposition</strong>, and then it is followed by a gerund.",
    definitionExamples: [
      "I like <strong>swimming</strong>. / I like <strong>to swim</strong>.",
      "It began <strong>raining</strong>. / It began <strong>to rain</strong>.",
      "I look forward <strong>to learning</strong> English.",
      "I want <strong>to learn</strong> English."
    ],
    modules: [
      {
        title: "Verb + Gerund or Infinitive",
        objectives: [
          "Use verbs that take both a gerund and an infinitive with little or no change in meaning.",
          "Remember that a gerund, not an infinitive, follows a preposition.",
          "Tell apart <em>to</em> as an infinitive marker and <em>to</em> as a preposition.",
          "Review all the patterns with a practice test."
        ],
        rules: [
          {
            number: 1,
            title: "Verbs with Little or No Change in Meaning",
            desc: "Some verbs can be followed by either form. In many contexts, both forms communicate essentially the same idea, although preferences and nuances may differ.",
            tableHead: ["Verb", "Gerund", "Infinitive"],
            table: [
              ["Like", "I like swimming.", "I like to swim."],
              ["Love", "She loves dancing.", "She loves to dance."],
              ["Hate", "He hates waiting.", "He hates to wait."],
              ["Prefer", "I prefer walking.", "I prefer to walk."],
              ["Begin", "It began raining.", "It began to rain."],
              ["Continue", "They continued working.", "They continued to work."]
            ]
          },
          {
            number: 2,
            title: "Gerund or Infinitive after Prepositions?",
            desc: "This is a very common source of mistakes. After a preposition, always use a <strong>gerund</strong>.",
            tableHead: ["Correct", "Incorrect"],
            table: [
              ["I'm interested in learning.", "I'm interested in to learn."],
              ["She is good at drawing.", "She is good at to draw."],
              ["He left without saying goodbye.", "He left without to say goodbye."],
              ["They apologized for arriving late.", "They apologized for to arrive late."],
              ["We talked about going abroad.", "We talked about to go abroad."]
            ]
          },
          {
            number: 3,
            title: "Special Case: \"To\" Can Be a Preposition",
            desc: "Compare these sentences. When <strong>to</strong> is a preposition, it is followed by a gerund.",
            tableHead: ["Sentence", "What is \"to\"?"],
            table: [
              ["I want <strong>to learn</strong> English.", "Infinitive"],
              ["I look forward <strong>to learning</strong> English.", "Preposition + gerund"],
              ["I am used <strong>to waking</strong> up early.", "Preposition + gerund"],
              ["I used <strong>to wake</strong> up early.", "Past habit (used to + base verb)"]
            ],
            tip: "That distinction is extremely useful for exams."
          }
        ],
        commonMistakes: [
          ["I look forward to meet you.", "I look forward to meeting you."],
          ["I am used to wake up early.", "I am used to waking up early."],
          ["She apologized for to be late.", "She apologized for being late."]
        ],
        commonMistakesNote: "If you can replace <em>to</em> with a noun (<em>I look forward to the party</em>), then <em>to</em> is a preposition and needs a gerund.",
        quickReference: [
          ["Subject of sentence", "Gerund", "Reading is fun."],
          ["After certain verbs", "Gerund", "I enjoy reading."],
          ["After prepositions", "Gerund", "She left without speaking."],
          ["Expressing purpose", "Infinitive", "I study to succeed."],
          ["After certain verbs", "Infinitive", "I want to succeed."],
          ["After adjectives", "Infinitive", "It is easy to understand."],
          ["After modal verbs", "Bare infinitive", "I can understand."],
          ["After make/let", "Bare infinitive", "Let me go."]
        ],
        quickReferenceHead: ["Situation", "Form", "Example"],
        memoryTipsTitle: "Memory Tips",
        memoryTips: [
          "Like, love, hate, prefer, begin, continue: <strong>both forms</strong>, almost the same meaning.",
          "<strong>Preposition + gerund</strong>. Always.",
          "<em>look forward to / be used to</em> + gerund; <em>used to</em> + base verb for a past habit."
        ]
      }
    ]
  };

  GRAMMAR_CONTENT.verbgerundinfinitive.practice = [
    {
      id: "gerund-infinitive-quiz",
      short: "Practice Test",
      type: "mc",
      title: "Practice Test — Gerunds and Infinitives",
      instructions: "Choose the correct answer (A, B, C, or D). Ten questions, including gerunds, infinitives, and meaning changes.",
      questions: [
        { text: "I enjoy _____ English movies.", options: ["watch", "to watch", "watching", "watched"], correct: 2, explain: "Enjoy is followed by a gerund." },
        { text: "She decided _____ a new language.", options: ["learning", "learn", "to learn", "learned"], correct: 2, explain: "Decide is followed by a to-infinitive." },
        { text: "He is interested in _____ abroad.", options: ["study", "studying", "to study", "studied"], correct: 1, explain: "After a preposition we use a gerund." },
        { text: "You should _____ more water.", options: ["to drink", "drinking", "drank", "drink"], correct: 3, explain: "After a modal verb we use the bare infinitive." },
        { text: "They stopped _____ because they were tired.", options: ["to work", "working", "work", "worked"], correct: 1, explain: "Stop + gerund = quit an activity." },
        { text: "I stopped _____ some coffee on my way to work.", options: ["to buy", "buying", "bought", "buy"], correct: 0, explain: "Stop + infinitive = pause another activity for a purpose." },
        { text: "Remember _____ your homework tomorrow.", options: ["doing", "to do", "did", "done"], correct: 1, explain: "Remember + infinitive = don't forget a task." },
        { text: "I remember _____ him at the university.", options: ["to meet", "meet", "meeting", "met"], correct: 2, explain: "Remember + gerund = recall a past action." },
        { text: "This exercise is too difficult _____.", options: ["solving", "solve", "to solve", "solved"], correct: 2, explain: "Too + adjective + to-infinitive." },
        { text: "She let her son _____ outside.", options: ["to play", "playing", "played", "play"], correct: 3, explain: "After make and let we use the bare infinitive." }
      ]
    }
  ];

  /* ------------------------------------------------------ MEANING CHANGES */
  GRAMMAR_CONTENT.meaningchanges = {
    label: "Meaning Changes",
    eyebrowPrefix: "Gerunds & Infinitives",
    definitionTitle: "Meaning Changes",
    definition: "Some verbs can be followed by a gerund or an infinitive, but the <strong>meaning changes</strong>. The most important ones are <strong>stop, remember, forget, try, regret, mean</strong> and <strong>go on</strong>. They are particularly important for exams.",
    definitionExamples: [
      "He stopped <strong>smoking</strong>. / He stopped <strong>to smoke</strong>.",
      "I remember <strong>meeting</strong> her. / Remember <strong>to call</strong> her.",
      "Try <strong>restarting</strong> the computer. / Try <strong>to restart</strong> it.",
      "I regret <strong>saying</strong> that. / We regret <strong>to inform</strong> you…"
    ],
    modules: [
      {
        title: "Meaning Changes",
        objectives: [
          "Recognize the verbs that change meaning with a gerund or an infinitive.",
          "Choose the right form to express a past memory or a task still to do.",
          "Use stop, remember, try and regret correctly."
        ],
        rules: [
          {
            number: 1,
            title: "Verbs That Change Meaning",
            desc: "The gerund usually refers to something that already happened or is an activity. The infinitive usually refers to a purpose, a task or a next step.",
            tableHead: ["Verb", "Gerund", "Infinitive"],
            table: [
              ["Stop", "Stop doing = quit an activity", "Stop to do = pause another activity for a purpose"],
              ["Remember", "Remember doing = recall a past action", "Remember to do = don't forget a task"],
              ["Forget", "Forget doing = fail to recall a past action", "Forget to do = fail to perform a task"],
              ["Try", "Try doing = experiment with a method", "Try to do = make an effort"],
              ["Regret", "Regret doing = feel sorry about the past", "Regret to do = feel sorry to announce/say something"],
              ["Mean", "Mean doing = involve or entail", "Mean to do = intend"],
              ["Go on", "Go on doing = continue the same activity", "Go on to do = move to another activity"]
            ]
          },
          {
            number: 2,
            title: "Stop",
            desc: "Compare the two meanings.",
            tableHead: ["Sentence", "Meaning"],
            table: [
              ["He stopped <strong>smoking</strong>.", "He quit smoking."],
              ["He stopped <strong>to smoke</strong>.", "He stopped another activity in order to smoke."]
            ]
          },
          {
            number: 3,
            title: "Remember",
            desc: "Compare the two meanings.",
            tableHead: ["Sentence", "Meaning"],
            table: [
              ["I remember <strong>meeting</strong> her.", "I have a memory of meeting her."],
              ["Remember <strong>to call</strong> her.", "Don't forget to call her."]
            ]
          },
          {
            number: 4,
            title: "Try",
            desc: "Compare the two meanings.",
            tableHead: ["Sentence", "Meaning"],
            table: [
              ["Try <strong>restarting</strong> the computer.", "Experiment with this solution."],
              ["Try <strong>to restart</strong> the computer.", "Make an effort to restart it."]
            ]
          },
          {
            number: 5,
            title: "Regret",
            desc: "Compare the two meanings.",
            tableHead: ["Sentence", "Meaning"],
            table: [
              ["I regret <strong>saying</strong> that.", "I feel sorry about what I said."],
              ["We regret <strong>to inform</strong> you that your application was rejected.", "A formal expression introducing unpleasant news."]
            ]
          }
        ],
        memoryTipsTitle: "Memory Tips",
        memoryTips: [
          "Gerund = <strong>past or activity</strong>. Infinitive = <strong>purpose, task or next step</strong>.",
          "<em>I stopped smoking</em> (I quit) ≠ <em>I stopped to smoke</em> (I paused in order to smoke).",
          "<em>I remember meeting her</em> (a memory) ≠ <em>Remember to call her</em> (a task)."
        ]
      }
    ]
  };

  GRAMMAR_CONTENT.verbgerund.practice = [
  {
      id: "verb-gerund-quiz",
      short: "Verb + Gerund",
      type: "mc",
      title: "Quiz — Verb + Gerund",
      instructions: "Choose the correct answer (A, B, C, or D).",
      questions: [
        { text: "She avoids _____ junk food.", options: ["eat", "to eat", "eating", "ate"], correct: 2, explain: "Avoid is followed by a gerund." },
        { text: "He finished _____ his homework.", options: ["do", "to do", "doing", "done"], correct: 2, explain: "Finish is followed by a gerund." },
        { text: "Thank you for _____ me.", options: ["help", "to help", "helping", "helped"], correct: 2, explain: "After a preposition we use a gerund." },
        { text: "They talked about _____ abroad.", options: ["to move", "moving", "move", "moved"], correct: 1, explain: "After a preposition we use a gerund." },
        { text: "_____ vegetables is beneficial.", options: ["Eat", "To eating", "Eating", "Ate"], correct: 2, explain: "A gerund can be the subject of a sentence." },
        { text: "I look forward to _____ you.", options: ["see", "seeing", "saw", "seen"], correct: 1, explain: "In look forward to, to is a preposition, so a gerund follows." }
      ]
    }
  ];

  GRAMMAR_CONTENT.verbinfinitive.practice = [
  {
      id: "verb-infinitive-quiz",
      short: "Verb + Infinitive",
      type: "mc",
      title: "Quiz — Verb + Infinitive",
      instructions: "Choose the correct answer (A, B, C, or D).",
      questions: [
        { text: "They hope _____ the game.", options: ["winning", "to win", "win", "won"], correct: 1, explain: "Hope is followed by a to-infinitive." },
        { text: "She went to the supermarket _____ food.", options: ["buy", "buying", "to buy", "bought"], correct: 2, explain: "The to-infinitive expresses purpose." },
        { text: "It is important _____ every day.", options: ["study", "studying", "to study", "studied"], correct: 2, explain: "Adjective + to-infinitive." },
        { text: "I don't know what _____.", options: ["do", "to do", "doing", "did"], correct: 1, explain: "Question word + to-infinitive." },
        { text: "She is old enough _____.", options: ["driving", "drive", "to drive", "drove"], correct: 2, explain: "Adjective + enough + to-infinitive." },
        { text: "They must _____ now.", options: ["to leave", "leaving", "leave", "left"], correct: 2, explain: "After a modal verb we use the bare infinitive." }
      ]
    }
  ];

  GRAMMAR_CONTENT.meaningchanges.practice = [
  {
      id: "meaning-changes-quiz",
      short: "Meaning Changes",
      type: "mc",
      title: "Quiz — Meaning Changes",
      instructions: "Choose the correct answer (A, B, C, or D).",
      questions: [
        { text: "My uncle stopped _____ last year, and his health improved.", options: ["to smoke", "smoking", "smoke", "smoked"], correct: 1, explain: "Stop + gerund = quit an activity." },
        { text: "Don't forget _____ the door when you leave.", options: ["locking", "to lock", "lock", "locked"], correct: 1, explain: "Forget + infinitive = fail to perform a task." },
        { text: "I'll never forget _____ the ocean for the first time.", options: ["to see", "seeing", "see", "saw"], correct: 1, explain: "Forget + gerund = a memory of a past action." },
        { text: "The Wi-Fi is not working. As an experiment, try _____ the router.", options: ["restarting", "to restart", "restart", "restarted"], correct: 0, explain: "Try + gerund = experiment with a method." },
        { text: "We regret _____ you that the flight is cancelled.", options: ["informing", "to inform", "inform", "informed"], correct: 1, explain: "Regret + infinitive = a formal way to announce bad news." },
        { text: "She didn't mean _____ your feelings. She didn't intend it.", options: ["hurting", "to hurt", "hurt", "hurts"], correct: 1, explain: "Mean + infinitive = intend." },
        { text: "She finished the introduction and went on _____ the main results. (a new activity)", options: ["presenting", "to present", "present", "presented"], correct: 1, explain: "Go on + infinitive = move to another activity." }
      ]
    }
  ];
