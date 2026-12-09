"use strict";
/* Contenido de gramatica: PASSIVE VOICE (guia "Everything about Passive Voice — Complete Grammar Guide",
   material del profesor Miguel Angel Aguilar, 30/11/2026).
   Se registra en GRAMMAR_CONTENT.passivevoice, asi que desbloquea el tema
   "Passive Voice" del menu (partials/recursos.html, data-topic="passivevoice").
   Estructura: 4 modulos (basics, tiempos y modales, negativas/preguntas/transformacion,
   casos especiales y errores) + 3 quizzes (opcion multiple).
   Campos que renderiza js/app/grammar-render.js: ver grammar-verbs-content.js. */

  GRAMMAR_CONTENT.passivevoice = {
    label: "Passive Voice",
    eyebrowPrefix: "Voice",
    definitionTitle: "The Passive Voice",
    definition: "The <strong>passive voice</strong> is used when the focus is on the <strong>action</strong> or on the <strong>receiver</strong> of the action, rather than on the person or thing that performs it. It is formed with <strong>be + the past participle (V3)</strong>.",
    definitionExamples: [
      "Computers <strong>are produced</strong> by the company.",
      "My laptop <strong>was stolen</strong>.",
      "The results <strong>will be announced</strong> tomorrow.",
      "The project <strong>has been completed</strong>."
    ],
    modules: [
      {
        title: "Passive Voice Basics",
        objectives: [
          "Explain the difference between the active and the passive voice.",
          "Recognize when the passive voice is the best choice.",
          "Build a passive sentence with subject + be + past participle (+ by + agent)."
        ],
        rules: [
          {
            number: 1,
            title: "What Is the Passive Voice?",
            desc: "In the <strong>active voice</strong> the subject performs the action. In the <strong>passive voice</strong> the subject receives the action.",
            tableHead: ["Active voice", "Passive voice"],
            table: [
              ["The manager supervises the employees.", "The employees are supervised by the manager."],
              ["The company produces computers.", "Computers are produced by the company."],
              ["Someone stole my laptop.", "My laptop was stolen."]
            ],
            table2Label: "Main difference",
            table2Head: ["Active voice", "Passive voice"],
            table2: [
              ["Focuses on the doer.", "Focuses on the receiver."],
              ["The subject performs the action.", "The subject receives the action."],
              ["The chef prepares the food.", "The food is prepared by the chef."]
            ]
          },
          {
            number: 2,
            title: "Purpose of the Passive Voice",
            desc: "We use the passive voice for several reasons.",
            tableHead: ["When we use it", "Example"],
            table: [
              ["The person performing the action is unknown", "My car was stolen yesterday."],
              ["The person performing the action is unimportant", "English is spoken in many countries."],
              ["We want to emphasize the action or its result", "The new building was completed last month."],
              ["Formal and academic writing", "The experiment was conducted in 2025."],
              ["Scientific and technical contexts", "The data are analyzed using specialized software."],
              ["The receiver is more important than the doer", "The new policy was approved by the director."]
            ]
          },
          {
            number: 3,
            title: "Basic Structure",
            desc: "The fundamental structure has four parts. The <strong>agent</strong> (by + doer) is optional.",
            structure: "SUBJECT + BE + PAST PARTICIPLE + (BY + AGENT)",
            tableHead: ["Subject", "Be", "Past participle", "Agent"],
            table: [
              ["The report", "is", "written", "by the student"]
            ],
            examples: [
              "<strong>The report is written by the student.</strong>",
              "Present: The room <strong>is cleaned</strong>.",
              "Past: The room <strong>was cleaned</strong>.",
              "Future: The room <strong>will be cleaned</strong>."
            ],
            tip: "The <strong>tense</strong> is shown by the verb <em>be</em>. The main verb always stays in the <strong>past participle (V3)</strong>."
          }
        ],
        memoryTips: [
          "Passive = <strong>be + V3</strong>. <em>The room is cleaned.</em>",
          "The subject <strong>receives</strong> the action; the doer goes after <em>by</em> (and is often left out).",
          "Change the tense by changing <strong>be</strong>, never the participle."
        ]
      },
      {
        title: "Passive Voice in Different Tenses and with Modals",
        objectives: [
          "Form the passive voice in the main English tenses.",
          "Use the passive with going to and with modal verbs.",
          "Know which passive forms are rare and how to avoid them."
        ],
        rules: [
          {
            number: 1,
            title: "All the Tenses at a Glance",
            desc: "The tense is expressed through the verb <strong>be</strong>, while the main verb remains in the past participle. <em>V3 = past participle.</em>",
            tableHead: ["Tense", "Passive structure", "Example"],
            table: [
              ["Present Simple", "am/is/are + V3", "The computer is repaired."],
              ["Present Continuous", "am/is/are + being + V3", "The computer is being repaired."],
              ["Present Perfect", "has/have + been + V3", "The computer has been repaired."],
              ["Present Perfect Continuous", "has/have + been being + V3", "Rarely used; normally rephrase."],
              ["Past Simple", "was/were + V3", "The computer was repaired."],
              ["Past Continuous", "was/were + being + V3", "The computer was being repaired."],
              ["Past Perfect", "had + been + V3", "The computer had been repaired."],
              ["Past Perfect Continuous", "had + been being + V3", "Rarely used; normally rephrase."],
              ["Future Simple", "will + be + V3", "The computer will be repaired."],
              ["Future Continuous", "will + be being + V3", "Very uncommon; normally rephrase."],
              ["Future Perfect", "will + have been + V3", "The computer will have been repaired."],
              ["Future Perfect Continuous", "will + have been being + V3", "Extremely uncommon; normally rephrase."]
            ],
            tip: "Some continuous perfect passive forms are grammatically possible but sound awkward. Native speakers usually rewrite the sentence in the active voice or use a simpler passive."
          },
          {
            number: 2,
            title: "The Most Useful Forms",
            desc: "These are the passive forms you will use most often, with their purpose.",
            tableHead: ["Form", "Structure", "Purpose", "Examples"],
            table: [
              ["Present Simple", "Subject + am/is/are + V3", "Routines, general facts, processes, permanent situations", "English is spoken around the world.<br>Cars are manufactured in this factory.<br>The classroom is cleaned every day."],
              ["Present Continuous", "Subject + am/is/are + being + V3", "Actions happening now or during a temporary period", "The computer is being repaired right now.<br>A new hospital is being constructed."],
              ["Present Perfect", "Subject + has/have + been + V3", "Completed actions with present relevance or results", "The project has been completed.<br>The results have been published."],
              ["Past Simple", "Subject + was/were + V3", "Completed actions in the past", "The telephone was invented by Alexander Graham Bell.<br>The computers were stolen yesterday."],
              ["Past Continuous", "Subject + was/were + being + V3", "An action in progress at a moment in the past", "The computer was being repaired when I arrived.<br>The students were being interviewed."],
              ["Past Perfect", "Subject + had + been + V3", "An action completed before another past event", "The project had been completed before the deadline.<br>The documents had been signed before the meeting."],
              ["Future Simple", "Subject + will + be + V3", "Actions that will happen in the future", "The results will be announced tomorrow.<br>The information will be published online."],
              ["Future with going to", "Subject + am/is/are + going to + be + V3", "Future plans, intentions, and predictions", "The new system is going to be installed.<br>The classrooms are going to be renovated."],
              ["Future Perfect", "Subject + will + have been + V3", "An action completed before a specific future time", "The project will have been completed by December.<br>The report will have been submitted before Friday."]
            ]
          },
          {
            number: 3,
            title: "Passive Voice with Modal Verbs",
            desc: "Modal verbs express ability, possibility, obligation, permission, advice, and other meanings. The passive structure is <strong>Subject + Modal + be + V3</strong>.",
            structure: "SUBJECT + MODAL + BE + V3",
            tableHead: ["Modal", "Active", "Passive"],
            table: [
              ["Can", "They can repair the computer.", "The computer can be repaired."],
              ["Could", "They could solve the problem.", "The problem could be solved."],
              ["Must", "Students must submit the report.", "The report must be submitted."],
              ["Should", "They should respect the rules.", "The rules should be respected."],
              ["May", "They may cancel the meeting.", "The meeting may be cancelled."],
              ["Might", "They might change the schedule.", "The schedule might be changed."],
              ["Have to", "They have to finish the project.", "The project has to be finished."],
              ["Ought to", "They ought to follow the instructions.", "The instructions ought to be followed."]
            ]
          },
          {
            number: 4,
            title: "Modal Perfect Passive",
            desc: "To talk about the past with a modal, use <strong>Subject + Modal + have + been + V3</strong>.",
            structure: "SUBJECT + MODAL + HAVE + BEEN + V3",
            examples: [
              "The project <strong>should have been completed</strong>.",
              "The documents <strong>must have been signed</strong>.",
              "The problem <strong>could have been solved</strong>.",
              "The information <strong>might have been deleted</strong>."
            ]
          }
        ],
        memoryTips: [
          "Present: <strong>am/is/are + V3</strong>. Past: <strong>was/were + V3</strong>. Future: <strong>will be + V3</strong>.",
          "Continuous tenses add <strong>being</strong>; perfect tenses add <strong>been</strong>.",
          "With a modal, use <strong>modal + be + V3</strong>. For the past: <strong>modal + have been + V3</strong>."
        ]
      },
      {
        title: "Negatives, Questions and Transforming Sentences",
        objectives: [
          "Make passive sentences negative and turn them into questions.",
          "Change an active sentence into a passive one in four steps.",
          "Choose correctly between by and with."
        ],
        rules: [
          {
            number: 1,
            title: "Negative Sentences",
            desc: "Place <strong>not</strong> after the first auxiliary verb.",
            tableHead: ["Affirmative", "Negative"],
            table: [
              ["The room is cleaned.", "The room is not cleaned."],
              ["The car was repaired.", "The car was not repaired."],
              ["The project has been finished.", "The project has not been finished."],
              ["The report will be published.", "The report will not be published."]
            ],
            table2Label: "Contractions",
            table2Head: ["Full form", "Contraction"],
            table2: [
              ["is not", "isn't"],
              ["are not", "aren't"],
              ["was not", "wasn't"],
              ["were not", "weren't"],
              ["will not", "won't"],
              ["has not", "hasn't"]
            ]
          },
          {
            number: 2,
            title: "Questions",
            desc: "Place the <strong>first auxiliary verb before the subject</strong>.",
            tableHead: ["Statement", "Question"],
            table: [
              ["The room is cleaned.", "Is the room cleaned?"],
              ["The documents were signed.", "Were the documents signed?"],
              ["The project has been completed.", "Has the project been completed?"],
              ["The results will be published.", "Will the results be published?"]
            ],
            table2Label: "With question words",
            table2Head: ["Question word", "Example"],
            table2: [
              ["When", "When was the building constructed?"],
              ["Where", "Where are these computers manufactured?"],
              ["Why", "Why was the meeting cancelled?"],
              ["How", "How is this software developed?"]
            ]
          },
          {
            number: 3,
            title: "How to Change Active into Passive",
            desc: "Follow these four steps. Example: <em>The manager supervises the employees.</em>",
            tableHead: ["Step", "What to do", "Example"],
            table: [
              ["1", "Identify the object in the active sentence.", "Object: the employees"],
              ["2", "Move the object to the beginning.", "The employees…"],
              ["3", "Identify the tense and conjugate BE accordingly.", "Present Simple → are"],
              ["4", "Change the main verb into its past participle (V3).", "supervise → supervised"]
            ],
            examples: [
              "<strong>The employees are supervised by the manager.</strong>"
            ]
          },
          {
            number: 4,
            title: "Practice with Different Tenses",
            desc: "The same sentence in different tenses. Keep the tense of the original sentence.",
            tableHead: ["Active voice", "Passive voice"],
            table: [
              ["The teacher explains the lesson.", "The lesson is explained by the teacher."],
              ["The teacher is explaining the lesson.", "The lesson is being explained by the teacher."],
              ["The teacher explained the lesson.", "The lesson was explained by the teacher."],
              ["The teacher has explained the lesson.", "The lesson has been explained by the teacher."],
              ["The teacher will explain the lesson.", "The lesson will be explained by the teacher."],
              ["The teacher is going to explain the lesson.", "The lesson is going to be explained by the teacher."]
            ]
          },
          {
            number: 5,
            title: "The Use of BY and WITH",
            desc: "These two prepositions have different functions.",
            tableHead: ["Preposition", "Function", "Examples"],
            table: [
              ["BY", "The person or agent performing the action", "The book was written by Gabriel García Márquez.<br>The building was designed by an architect.<br>The computer was repaired by the technician."],
              ["WITH", "The instrument or tool used to perform the action", "The window was broken with a hammer.<br>The letter was written with a blue pen.<br>The cake was decorated with fresh flowers."]
            ]
          }
        ],
        memoryTips: [
          "Negative: <strong>be + not + V3</strong>. <em>The report will not be published.</em>",
          "Question: put the <strong>first auxiliary</strong> before the subject. <em>Has the project been completed?</em>",
          "Active → Passive: <strong>object first, BE in the same tense, then V3</strong>.",
          "<strong>BY</strong> = who did it. <strong>WITH</strong> = what was used."
        ]
      },
      {
        title: "Special Cases and Common Mistakes",
        objectives: [
          "Know when a sentence cannot be made passive.",
          "Use the passive with two objects, with reporting verbs, and with get.",
          "Avoid the most common passive-voice mistakes."
        ],
        rules: [
          {
            number: 1,
            title: "When Should We NOT Use the Passive Voice?",
            desc: "Not every active sentence can become passive. The verb normally needs an <strong>object</strong>.",
            tableHead: ["Verb type", "Meaning", "Examples"],
            table: [
              ["Transitive", "Has an object and can normally form a passive.", "She wrote a letter. → A letter was written by her."],
              ["Intransitive", "Has no direct object and normally cannot form a passive.", "The baby sleeps. → ✗ The baby was slept."]
            ],
            table2Label: "Intransitive verbs: no passive form",
            table2Head: ["Sentence", "Passive?"],
            table2: [
              ["He arrived late.", "No passive form."],
              ["They laughed.", "No passive form."],
              ["The accident happened yesterday.", "No passive form."]
            ]
          },
          {
            number: 2,
            title: "Verbs with Two Objects",
            desc: "Some verbs can have two objects: <strong>give, send, teach, tell, offer, show</strong>. They allow two passive forms.",
            tableHead: ["Active", "Passive 1 (person first)", "Passive 2 (thing first)"],
            table: [
              ["The teacher gave the students an assignment.", "The students were given an assignment by the teacher.", "An assignment was given to the students by the teacher."]
            ],
            tip: "Both passive forms are grammatically correct."
          },
          {
            number: 3,
            title: "Reporting Verbs in the Passive",
            desc: "The passive is very common in journalism, academic writing, and formal communication, especially with <strong>It is said / believed / reported / expected / considered that…</strong>",
            tableHead: ["Active", "Passive"],
            table: [
              ["People believe that education is important.", "It is believed that education is important."],
              ["People say that the company is successful.", "It is said that the company is successful."],
              ["Experts expect that prices will increase.", "It is expected that prices will increase."]
            ]
          },
          {
            number: 4,
            title: "Get + Past Participle",
            desc: "In informal English, <strong>get</strong> can sometimes replace <em>be</em> in passive constructions. It often emphasizes an event or a change of situation.",
            examples: [
              "My phone <strong>got stolen</strong>.",
              "He <strong>got injured</strong> during the game.",
              "The documents <strong>got lost</strong>."
            ]
          },
          {
            number: 5,
            title: "Irregular Past Participles",
            desc: "You need the irregular past participles to build passive sentences correctly.",
            tableHead: ["Infinitive", "Past simple", "Past participle"],
            table: [
              ["Write", "Wrote", "Written"],
              ["Build", "Built", "Built"],
              ["Make", "Made", "Made"],
              ["Do", "Did", "Done"],
              ["See", "Saw", "Seen"],
              ["Take", "Took", "Taken"],
              ["Give", "Gave", "Given"],
              ["Speak", "Spoke", "Spoken"],
              ["Choose", "Chose", "Chosen"],
              ["Break", "Broke", "Broken"],
              ["Eat", "Ate", "Eaten"],
              ["Buy", "Bought", "Bought"],
              ["Find", "Found", "Found"],
              ["Send", "Sent", "Sent"],
              ["Know", "Knew", "Known"]
            ]
          }
        ],
        commonMistakes: [
          ["The house is build.", "The house is built."],
          ["The car was repair.", "The car was repaired."],
          ["The project will completed.", "The project will be completed."],
          ["The room is being clean.", "The room is being cleaned."],
          ["The documents has been signed.", "The documents have been signed."],
          ["The homework was do.", "The homework was done."],
          ["The letter is wrote.", "The letter is written."]
        ],
        commonMistakesNote: "Always use the past participle (V3) and conjugate <em>be</em> to match the tense and the subject.",
        memoryTipsTitle: "Three Golden Rules",
        memoryTips: [
          "Always use the <strong>past participle (V3)</strong>.",
          "Always conjugate <strong>BE</strong> according to the tense and the subject.",
          "Do <strong>not</strong> include <em>by</em> when the agent is unknown, obvious, or unimportant.",
          "Only <strong>transitive</strong> verbs normally have a passive form."
        ]
      }
    ]
  };

  /* Practice quizzes: Quiz 1 (forms), Quiz 2 (active → passive), Quiz 3 (identify the tense). */
  GRAMMAR_CONTENT.passivevoice.practice = [
    {
      id: "passive-quiz-1",
      short: "Choose the form",
      type: "mc",
      title: "Quiz 1 — Choose the Correct Passive Form",
      instructions: "Choose the correct passive voice form.",
      questions: [
        { text: "The company produces computers.", options: ["Computers are produced by the company.", "Computers is produced by the company.", "Computers were produce by the company."], correct: 0 },
        { text: "They built the bridge in 1990.", options: ["The bridge is built in 1990.", "The bridge was built in 1990.", "The bridge has build in 1990."], correct: 1 },
        { text: "The technician is repairing the computer.", options: ["The computer is repaired.", "The computer is being repaired.", "The computer has been repairing."], correct: 1 },
        { text: "They have completed the project.", options: ["The project has been completed.", "The project had completed.", "The project has being completed."], correct: 0 },
        { text: "The manager will announce the results.", options: ["The results will announced.", "The results are announced.", "The results will be announced."], correct: 2 },
        { text: "Students must respect the rules.", options: ["The rules must be respected.", "The rules must respected.", "The rules are must respected."], correct: 0 },
        { text: "They were painting the classrooms.", options: ["The classrooms were painted.", "The classrooms were being painted.", "The classrooms have been painted."], correct: 1 },
        { text: "Someone has stolen my bicycle.", options: ["My bicycle was stolen.", "My bicycle has been stolen.", "My bicycle is being stolen."], correct: 1 },
        { text: "They are going to install new software.", options: ["New software is going to be installed.", "New software will installed.", "New software is going to installed."], correct: 0 },
        { text: "The university had published the results.", options: ["The results have been published.", "The results had been published.", "The results were being published."], correct: 1 }
      ]
    },
    {
      id: "passive-quiz-2",
      short: "Active → Passive",
      type: "mc",
      title: "Quiz 2 — Transform Active into Passive",
      instructions: "Choose the passive sentence that keeps the tense of the original sentence.",
      questions: [
        { text: "The students complete the assignments.", options: ["The assignments were completed by the students.", "The assignments are completed by the students.", "The assignments is completed by the students.", "The assignments are complete by the students."], correct: 1 },
        { text: "The company is developing a new application.", options: ["A new application is developed by the company.", "A new application has been developed by the company.", "A new application is being developed by the company.", "A new application is being develop by the company."], correct: 2 },
        { text: "The police arrested the criminal.", options: ["The criminal was arrested by the police.", "The criminal is arrested by the police.", "The criminal was arrest by the police.", "The criminal had been arrested by the police."], correct: 0 },
        { text: "The technician has repaired the computers.", options: ["The computers has been repaired by the technician.", "The computers were repaired by the technician.", "The computers have repaired by the technician.", "The computers have been repaired by the technician."], correct: 3 },
        { text: "The university will organize a conference.", options: ["A conference will organized by the university.", "A conference will be organized by the university.", "A conference is organized by the university.", "A conference was organized by the university."], correct: 1 },
        { text: "The manager was evaluating the employees.", options: ["The employees were evaluated by the manager.", "The employees was being evaluated by the manager.", "The employees were being evaluated by the manager.", "The employees had been evaluated by the manager."], correct: 2 },
        { text: "They had finished the project.", options: ["The project has been finished.", "The project was finished.", "The project had finished.", "The project had been finished."], correct: 3 },
        { text: "The government is going to build a new hospital.", options: ["A new hospital is going to be built by the government.", "A new hospital is going to built by the government.", "A new hospital will build by the government.", "A new hospital is being built by the government."], correct: 0 },
        { text: "People speak Spanish in Mexico.", options: ["Spanish is speak in Mexico.", "Spanish was spoken in Mexico.", "Spanish is spoken in Mexico.", "Spanish speaks in Mexico."], correct: 2 },
        { text: "The teacher must explain the instructions.", options: ["The instructions must explained by the teacher.", "The instructions are must explained by the teacher.", "The instructions must be explain by the teacher.", "The instructions must be explained by the teacher."], correct: 3 }
      ]
    },
    {
      id: "passive-quiz-3",
      short: "Identify the tense",
      type: "mc",
      title: "Quiz 3 — Identify the Tense",
      instructions: "Identify the tense used in each passive sentence.",
      questions: [
        { text: "The building was constructed in 2010.", options: ["Present Simple passive", "Past Simple passive", "Past Perfect passive", "Present Perfect passive"], correct: 1 },
        { text: "The computer is being repaired.", options: ["Present Simple passive", "Present Perfect passive", "Present Continuous passive", "Past Continuous passive"], correct: 2 },
        { text: "The results have been published.", options: ["Present Perfect passive", "Past Perfect passive", "Future Perfect passive", "Present Simple passive"], correct: 0 },
        { text: "The project will be completed tomorrow.", options: ["Future with going to passive", "Future Perfect passive", "Present Simple passive", "Future Simple passive"], correct: 3 },
        { text: "The documents had been signed.", options: ["Past Perfect passive", "Present Perfect passive", "Past Simple passive", "Future Perfect passive"], correct: 0 },
        { text: "The classrooms are cleaned every day.", options: ["Present Continuous passive", "Present Simple passive", "Past Simple passive", "Present Perfect passive"], correct: 1 },
        { text: "The students were being interviewed.", options: ["Past Simple passive", "Present Continuous passive", "Past Continuous passive", "Past Perfect passive"], correct: 2 },
        { text: "The new software is going to be installed.", options: ["Future Simple passive", "Future with going to passive", "Present Continuous passive", "Future Perfect passive"], correct: 1 },
        { text: "The report will have been submitted by Friday.", options: ["Future Simple passive", "Present Perfect passive", "Past Perfect passive", "Future Perfect passive"], correct: 3 },
        { text: "The rules must be respected.", options: ["Modal passive", "Present Simple passive", "Future Simple passive", "Present Perfect passive"], correct: 0 }
      ]
    }
  ];
