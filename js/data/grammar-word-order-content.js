"use strict";
/* Contenido de gramatica: WORD ORDER (categoria XI del menu).
   Guia "Word order" del profesor Miguel Angel Aguilar (documento word_order.docx). Se reparte en 10 temas que se
   registran en GRAMMAR_CONTENT y se activan con data-topic en partials/recursos.html:
     wordorderstandard · wordorderfrequency · wordordertime · wordorderplace · wordorderquestions · wordordernegatives
     wordorderverbs · wordorderphrasal · wordorderinversion · wordorderspanish
   Los 6 primeros son los chips que ya existian; los otros 4 cubren las secciones 7 a 12 de la guia.
   Cada tema trae 1 quiz (mc). El quiz de 10 preguntas de la guia va como segundo quiz de "Standard Order"
   (sus respuestas: 1B 2C 3B 4B 5A 6B 7C 8C 9B 10B). Campos que renderiza js/app/grammar-render.js: ver grammar-verbs-content.js. */

  var WO_EYEBROW = "Word Order";

  /* ---------------------------------------------------------- STANDARD ORDER */
  GRAMMAR_CONTENT.wordorderstandard = {
    label: "Standard Order",
    eyebrowPrefix: WO_EYEBROW,
    definitionTitle: "What Is Word Order?",
    definition: "<strong>Word order</strong> is the arrangement of words in a sentence according to grammatical rules, so that the meaning is clear and correct. English has a <strong>relatively fixed</strong> word order: changing the position of a word can change the meaning or make the sentence incorrect.",
    definitionExamples: [
      "The <strong>dog</strong> bit the <strong>man</strong>.",
      "The <strong>man</strong> bit the <strong>dog</strong>.",
      "<strong>She reads books.</strong> (Subject + Verb + Object)"
    ],
    modules: [
      {
        title: "The Basic Pattern: S + V + O",
        objectives: [
          "Explain why word order is so important in English.",
          "Build affirmative sentences with Subject + Verb + Object.",
          "Recognize sentences that need no object (intransitive verbs)."
        ],
        rules: [
          {
            number: 1,
            title: "Subject + Verb + Object",
            desc: "The most common English sentence structure is <strong>S + V + O</strong>. In affirmative statements the subject usually comes <strong>before the verb</strong>.",
            structure: "Subject + Verb + Object",
            tableHead: ["Subject", "Verb", "Object"],
            table: [
              ["She", "reads", "books."],
              ["I", "study", "English."],
              ["They", "play", "soccer."],
              ["My brother", "watches", "television."],
              ["The students", "completed", "the assignment."]
            ]
          },
          {
            number: 2,
            title: "Affirmative Sentences",
            desc: "After the verb we put a <strong>complement</strong> (information that completes the verb) or an <strong>object</strong>.",
            structure: "Subject + Verb + Complement / Object",
            tableHead: ["Subject", "Verb", "Complement / Object"],
            table: [
              ["I", "am", "happy."],
              ["She", "likes", "music."],
              ["They", "study", "English."],
              ["Peter", "is", "a doctor."]
            ]
          },
          {
            number: 3,
            title: "Sentences Without an Object",
            desc: "Not every sentence needs an object. Verbs that do not take an object are called <strong>intransitive verbs</strong>.",
            examples: [
              "<strong>Birds fly.</strong>",
              "<strong>He sleeps.</strong>",
              "<strong>The baby cried.</strong>"
            ],
            tip: "Do not change the order word by word from Spanish. Learn the English pattern as one structure: <em>Subject + Verb + Object</em>."
          }
        ],
        commonMistakes: [
          ["Is raining. / Am tired.", "It is raining. / I am tired."],
          ["The man bit the dog. (meaning: the dog bit the man)", "The dog bit the man."]
        ],
        commonMistakesNote: "English needs a subject and keeps the subject before the verb in statements.",
        memoryTipsTitle: "Quick Review",
        memoryTips: [
          "English word order is <strong>fixed</strong>: position shows who does the action.",
          "Basic pattern: <strong>S + V + O</strong>.",
          "Some verbs need <strong>no object</strong>: birds fly, he sleeps."
        ]
      },
      {
        title: "Adjectives and Two Objects",
        objectives: [
          "Put adjectives before nouns and after linking verbs.",
          "Use the two patterns for an indirect and a direct object."
        ],
        rules: [
          {
            number: 4,
            title: "Adjectives",
            desc: "Adjectives normally come <strong>before the noun</strong>. After a linking verb (be, seem, look) they describe the subject.",
            structure: "Adjective + Noun  ·  Subject + Linking verb + Adjective",
            examples: [
              "A <strong>beautiful</strong> house. · An <strong>intelligent</strong> student.",
              "An <strong>interesting</strong> book. · A <strong>difficult</strong> examination.",
              "The house <strong>is beautiful</strong>. · The student <strong>seems intelligent</strong>."
            ]
          },
          {
            number: 5,
            title: "Indirect and Direct Objects",
            desc: "When a sentence has two objects, English has <strong>two common patterns</strong>.",
            tableHead: ["Pattern", "Structure", "Example"],
            table: [
              ["1", "S + V + Indirect Object + Direct Object", "She gave <strong>me a present</strong>."],
              ["2", "S + V + Direct Object + to / for + Indirect Object", "She gave <strong>a present to me</strong>."]
            ],
            examples: [
              "He sent his friend a message. · He sent a message <strong>to</strong> his friend.",
              "My mother bought me a laptop. · My mother bought a laptop <strong>for</strong> me."
            ],
            tip: "Use <em>to</em> with give, send, show, tell, offer. Use <em>for</em> with buy, make, cook, get (when you mean the person who benefits)."
          }
        ],
        commonMistakes: [
          ["I gave a book him.", "I gave him a book. / I gave a book to him."],
          ["A house beautiful.", "A beautiful house."]
        ],
        quickReferenceHead: ["Sentence", "Structure"],
        quickReference: [
          ["Affirmative", "S + V + O"],
          ["Multiple objects", "S + V + IO + DO"],
          ["Place / time", "S + V + Place + Time"],
          ["Frequency adverb", "S + Adv + V"],
          ["Modal", "S + Modal + V"],
          ["Passive", "S + Be + Past Participle"]
        ],
        memoryTips: [
          "Adjective <strong>before</strong> the noun, never after: a red car.",
          "Pattern 1 has <strong>no preposition</strong>; pattern 2 needs <strong>to</strong> or <strong>for</strong>."
        ]
      }
    ],
    practice: [
      {
        id: "wordorder-quiz-standard", short: "Standard Order", type: "mc",
        title: "Quiz 1 — Standard Order",
        instructions: "Choose the correct answer for each question.",
        questions: [
          { text: "Which sentence has the correct word order?", options: ["Reads she books.", "She reads books.", "Books reads she."], correct: 1 },
          { text: "Which sentence has no object?", options: ["She likes music.", "Birds fly.", "They study English."], correct: 1 },
          { text: "Choose the correct sentence.", options: ["A house beautiful.", "A beautiful house.", "House a beautiful."], correct: 1 },
          { text: "Which sentence uses pattern 2 (direct object + to / for)?", options: ["He sent his friend a message.", "He sent a message to his friend.", "He his friend sent a message."], correct: 1 },
          { text: "Complete: My mother bought a laptop ___ me.", options: ["to", "for", "at"], correct: 1 }
        ]
      },
      {
        id: "wordorder-quiz-guide", short: "Practice Quiz", type: "mc",
        title: "Quiz 2 — Word Order Practice Quiz",
        instructions: "The practice quiz from the guide. Choose the correct answer for each question.",
        questions: [
          { text: "Which sentence has correct word order?", options: ["She speaks very well English.", "She speaks English very well.", "She very well speaks English."], correct: 1 },
          { text: "Choose the correct question.", options: ["Where you do live?", "Where live you?", "Where do you live?"], correct: 2 },
          { text: "Choose the correct frequency adverb position.", options: ["He always is late.", "He is always late.", "Always he late is."], correct: 1 },
          { text: "Choose the correct negative sentence.", options: ["She not likes coffee.", "She doesn't like coffee.", "She doesn't likes coffee."], correct: 1 },
          { text: "Choose the correct sentence.", options: ["I gave him a book.", "I gave a book him.", "I him gave a book."], correct: 0 },
          { text: "Choose the correct sentence.", options: ["Turn off it.", "Turn it off.", "Turn it the off."], correct: 1 },
          { text: "Choose the correct arrangement.", options: ["She yesterday went to school.", "She went yesterday to school.", "She went to school yesterday."], correct: 2 },
          { text: "Choose the correct modal structure.", options: ["He can to swim.", "He can swimming.", "He can swim."], correct: 2 },
          { text: "Choose the correct subject question.", options: ["Who did call you?", "Who called you?", "Who you called?"], correct: 1 },
          { text: "Choose the correct inversion.", options: ["Never I have seen that.", "Never have I seen that.", "Never I seen have that."], correct: 1 }
        ]
      }
    ]
  };

  /* ---------------------------------------------------------- FREQUENCY ADVERBS */
  GRAMMAR_CONTENT.wordorderfrequency = {
    label: "Frequency Adverbs",
    eyebrowPrefix: WO_EYEBROW,
    definitionTitle: "Where Do Frequency Adverbs Go?",
    definition: "Adverbs of frequency say <strong>how often</strong> something happens. They usually go <strong>before the main verb</strong>, but <strong>after the verb to be</strong> and after the first auxiliary or modal.",
    definitionExamples: [
      "She <strong>always</strong> studies.",
      "He is <strong>usually</strong> late.",
      "They have <strong>never</strong> visited London."
    ],
    modules: [
      {
        title: "Position of Frequency Adverbs",
        objectives: [
          "Place frequency adverbs before ordinary main verbs.",
          "Place them after <em>be</em>, auxiliaries, and modals."
        ],
        rules: [
          {
            number: 1,
            title: "Four Positions",
            desc: "The position depends on the kind of verb in the sentence.",
            structure: "S + Adverb + V  ·  S + be + Adverb  ·  S + Aux / Modal + Adverb + V",
            tableHead: ["Position", "Example"],
            table: [
              ["Before the main verb", "She <strong>always</strong> studies."],
              ["After <em>be</em>", "He is <strong>usually</strong> late."],
              ["After an auxiliary", "They have <strong>never</strong> visited London."],
              ["After a modal", "You should <strong>always</strong> listen."]
            ]
          },
          {
            number: 2,
            title: "Common Frequency Adverbs",
            desc: "From most to least frequent:",
            tableHead: ["Adverb", "Example"],
            table: [
              ["always", "I <strong>always</strong> do my homework."],
              ["usually / often", "We <strong>often</strong> eat at home."],
              ["sometimes / occasionally", "He <strong>sometimes</strong> walks to school."],
              ["rarely / seldom", "She <strong>rarely</strong> complains."],
              ["never", "They <strong>never</strong> arrive late."]
            ],
            tip: "<em>Sometimes</em> and <em>occasionally</em> can also go at the beginning or end of the sentence: <em>Sometimes I walk to school.</em>"
          }
        ],
        commonMistakes: [
          ["Always I study English.", "I always study English."],
          ["He always is late.", "He is always late."],
          ["They never have visited London.", "They have never visited London."]
        ],
        commonMistakesNote: "Do not put the frequency adverb at the start of the sentence (except <em>sometimes</em>) or between the verb and its object.",
        memoryTipsTitle: "Quick Review",
        memoryTips: [
          "Adverb <strong>before</strong> a normal verb: <em>I always study.</em>",
          "Adverb <strong>after</strong> be: <em>He is always late.</em>",
          "With two verbs, the adverb goes after the <strong>first</strong> one: <em>have never visited.</em>"
        ]
      }
    ],
    practice: [
      {
        id: "wordorder-quiz-frequency", short: "Frequency Adverbs", type: "mc",
        title: "Quiz — Frequency Adverbs",
        instructions: "Choose the correct answer for each question.",
        questions: [
          { text: "Which sentence is correct?", options: ["Always I study English.", "I always study English.", "I study always English."], correct: 1 },
          { text: "Which sentence is correct?", options: ["He is usually late.", "He usually is late.", "Usually he late is."], correct: 0 },
          { text: "Choose the correct sentence.", options: ["They never have visited London.", "They have never visited London.", "They have visited never London."], correct: 1 },
          { text: "Choose the correct sentence.", options: ["You always should listen.", "You should always listen.", "You should listen always."], correct: 1 },
          { text: "Where does the adverb go with an ordinary main verb?", options: ["Before the verb", "After the object", "At the end"], correct: 0 }
        ]
      }
    ]
  };

  /* ---------------------------------------------------------- TIME EXPRESSIONS */
  GRAMMAR_CONTENT.wordordertime = {
    label: "Time Expressions",
    eyebrowPrefix: WO_EYEBROW,
    definitionTitle: "Where Do Time Expressions Go?",
    definition: "Adverbs and phrases of time (<em>yesterday, tomorrow, last year, this morning</em>) usually go at the <strong>end of the sentence</strong>. They can move to the <strong>beginning</strong> for emphasis or to give context.",
    definitionExamples: [
      "I will see you <strong>tomorrow</strong>.",
      "We visited London <strong>last year</strong>.",
      "<strong>Yesterday</strong>, I went to the supermarket."
    ],
    modules: [
      {
        title: "Time Expressions in a Sentence",
        objectives: [
          "Put time expressions at the end or the beginning of a sentence.",
          "Use the order Manner + Place + Time."
        ],
        rules: [
          {
            number: 1,
            title: "End or Beginning",
            desc: "The usual position is the end. At the beginning, add a <strong>comma</strong> after the time expression.",
            tableHead: ["Position", "Example"],
            table: [
              ["End (usual)", "I will see you <strong>tomorrow</strong>."],
              ["End (usual)", "We visited London <strong>last year</strong>."],
              ["Beginning (emphasis)", "<strong>Yesterday</strong>, I went to the supermarket."]
            ]
          },
          {
            number: 2,
            title: "Manner + Place + Time",
            desc: "When a sentence has several adverbials, the most common arrangement is manner, then place, then time. It is a useful general pattern, <strong>not an absolute rule</strong>.",
            structure: "Subject + Verb + Object + Manner + Place + Time",
            examples: [
              "She studied English <strong>carefully</strong> <strong>at home</strong> <strong>yesterday</strong>.",
              "He played soccer <strong>enthusiastically</strong> <strong>at school</strong> <strong>last Friday</strong>.",
              "They worked <strong>quietly</strong> <strong>in the laboratory</strong> <strong>this morning</strong>.",
              "We ate dinner <strong>together</strong> <strong>at a restaurant</strong> <strong>last night</strong>."
            ],
            tip: "Time and place can move to the beginning: <em>Yesterday, she studied English at home.</em>"
          }
        ],
        commonMistakes: [
          ["I bought yesterday a car.", "I bought a car yesterday."],
          ["She yesterday went to school.", "She went to school yesterday."],
          ["She went yesterday to school.", "She went to school yesterday."]
        ],
        commonMistakesNote: "Keep the verb and its object together. Put the time expression after them or at the very beginning.",
        memoryTipsTitle: "Quick Review",
        memoryTips: [
          "Time goes <strong>last</strong> (or first, with a comma).",
          "Order of adverbials: <strong>Manner → Place → Time</strong>.",
          "Never put time between the verb and its object."
        ]
      }
    ],
    practice: [
      {
        id: "wordorder-quiz-time", short: "Time Expressions", type: "mc",
        title: "Quiz — Time Expressions",
        instructions: "Choose the correct answer for each question.",
        questions: [
          { text: "Which sentence is correct?", options: ["I bought yesterday a car.", "I bought a car yesterday.", "Yesterday I a car bought."], correct: 1 },
          { text: "Choose the correct arrangement.", options: ["She studied at home carefully yesterday.", "She studied carefully at home yesterday.", "She studied yesterday carefully at home."], correct: 1 },
          { text: "Which sentence puts the time expression first correctly?", options: ["Yesterday, she studied English at home.", "Yesterday she at home studied English.", "She yesterday, studied English at home."], correct: 0 },
          { text: "The usual order is…", options: ["Time + Place + Manner", "Manner + Place + Time", "Place + Time + Manner"], correct: 1 },
          { text: "Choose the correct sentence.", options: ["We visited last year London.", "We visited London last year.", "We last year visited London."], correct: 1 }
        ]
      }
    ]
  };

  /* ---------------------------------------------------------- PLACE EXPRESSIONS */
  GRAMMAR_CONTENT.wordorderplace = {
    label: "Place Expressions",
    eyebrowPrefix: WO_EYEBROW,
    definitionTitle: "Where Do Place and Manner Expressions Go?",
    definition: "Adverbs of <strong>place</strong> (<em>here, at home, in the park</em>) usually come <strong>after the verb or the object</strong>. Adverbs of <strong>manner</strong> (<em>carefully, well</em>) come after the verb or, if there is an object, <strong>after the object</strong>.",
    definitionExamples: [
      "She lives <strong>here</strong>.",
      "He put the book <strong>on the table</strong>.",
      "She answered the question <strong>correctly</strong>."
    ],
    modules: [
      {
        title: "Place and Manner",
        objectives: [
          "Place adverbs of place after the verb or object.",
          "Place adverbs of manner after the verb or its object.",
          "Move a place expression to the beginning for emphasis."
        ],
        rules: [
          {
            number: 1,
            title: "Adverbs of Place",
            desc: "Place expressions usually follow the verb or the object. Place goes <strong>before time</strong>.",
            structure: "S + V + (O) + Place + Time",
            examples: [
              "She lives <strong>here</strong>.",
              "They went <strong>to the park</strong>.",
              "He put the book <strong>on the table</strong>.",
              "I met her <strong>at the airport</strong> <strong>yesterday</strong>."
            ],
            tip: "A place expression can start the sentence to set the scene: <em>At school, students must speak English.</em>"
          },
          {
            number: 2,
            title: "Adverbs of Manner",
            desc: "Manner adverbs usually come <strong>after the verb or its object</strong>. When the verb has an object, the adverb generally follows the object.",
            examples: [
              "She speaks English <strong>fluently</strong>.",
              "He drives <strong>carefully</strong>.",
              "They completed the task <strong>successfully</strong>.",
              "She answered the question <strong>correctly</strong>. <em>(not usually: She answered correctly the question.)</em>"
            ]
          }
        ],
        commonMistakes: [
          ["She likes very much music.", "She likes music very much."],
          ["She speaks English good.", "She speaks English well."],
          ["She speaks very well English.", "She speaks English very well."]
        ],
        commonMistakesNote: "Do not separate the verb from its object with an adverb. <em>Good</em> is an adjective; use <em>well</em> as the adverb.",
        quickReferenceHead: ["Adverb type", "Usual position"],
        quickReference: [
          ["Manner", "After the verb or the object"],
          ["Place", "After the verb or the object, before time"],
          ["Time", "At the end (or the beginning)"]
        ],
        memoryTipsTitle: "Quick Review",
        memoryTips: [
          "Verb + object stay <strong>together</strong>.",
          "Manner → <strong>Place</strong> → Time.",
          "<em>Well</em> is the adverb, <em>good</em> is the adjective."
        ]
      }
    ],
    practice: [
      {
        id: "wordorder-quiz-place", short: "Place Expressions", type: "mc",
        title: "Quiz — Place and Manner",
        instructions: "Choose the correct answer for each question.",
        questions: [
          { text: "Which sentence is correct?", options: ["She answered correctly the question.", "She answered the question correctly.", "She correctly the question answered."], correct: 1 },
          { text: "Which sentence is correct?", options: ["She likes very much music.", "She likes music very much.", "She very much likes music."], correct: 1 },
          { text: "Choose the correct sentence.", options: ["She speaks English good.", "She speaks English well.", "She speaks well good English."], correct: 1 },
          { text: "Choose the correct sentence.", options: ["He put the book on the table.", "He put on the table the book.", "He on the table put the book."], correct: 0 },
          { text: "Which sentence has the right order of place and time?", options: ["I met her yesterday at the airport.", "I met her at the airport yesterday.", "I yesterday at the airport met her."], correct: 1 }
        ]
      }
    ]
  };

  /* ---------------------------------------------------------- QUESTIONS */
  GRAMMAR_CONTENT.wordorderquestions = {
    label: "Questions",
    eyebrowPrefix: WO_EYEBROW,
    definitionTitle: "Word Order in Questions",
    definition: "Questions frequently use <strong>inversion</strong>: the <strong>auxiliary verb comes before the subject</strong>. If there is no auxiliary, English adds <em>do, does,</em> or <em>did</em>. The exception is a question where the Wh- word is the subject.",
    definitionExamples: [
      "<strong>Do</strong> you speak English?",
      "<strong>Where do</strong> you live?",
      "<strong>Who</strong> called you?"
    ],
    modules: [
      {
        title: "Yes/No, Wh- and Subject Questions",
        objectives: [
          "Form yes/no questions with inversion.",
          "Form Wh- questions with Wh- + auxiliary + subject + verb.",
          "Ask subject questions without inversion."
        ],
        rules: [
          {
            number: 1,
            title: "Yes/No Questions",
            desc: "Put the auxiliary (or <em>be</em> / a modal) <strong>before the subject</strong>.",
            structure: "Auxiliary + Subject + Main Verb?",
            tableHead: ["Statement", "Question"],
            table: [
              ["You are tired.", "<strong>Are you</strong> tired?"],
              ["She can swim.", "<strong>Can she</strong> swim?"],
              ["They have arrived.", "<strong>Have they</strong> arrived?"],
              ["She works here.", "<strong>Does she</strong> work here?"]
            ]
          },
          {
            number: 2,
            title: "Wh- Questions",
            desc: "The question word comes first, then the auxiliary, the subject, and the verb.",
            structure: "Wh- word + Auxiliary + Subject + Verb?",
            examples: [
              "<strong>Where do</strong> you live?",
              "<strong>What does</strong> she want?",
              "<strong>When did</strong> they arrive?",
              "<strong>Why are</strong> you crying?",
              "<strong>How can</strong> I help you?"
            ]
          },
          {
            number: 3,
            title: "Subject Questions",
            desc: "When the Wh- word <strong>is the subject</strong>, there is no inversion and no <em>do / does / did</em>.",
            structure: "Wh- word + Verb?",
            examples: [
              "<strong>Who called</strong> you?",
              "<strong>What happened</strong>?",
              "<strong>Which student answered</strong>?"
            ],
            tip: "<em>Who did call you?</em> is only used for special emphasis."
          }
        ],
        commonMistakes: [
          ["Where you live?", "Where do you live?"],
          ["Where you do live?", "Where do you live?"],
          ["You are tired?", "Are you tired?"],
          ["Who you called?", "Who called you?"]
        ],
        commonMistakesNote: "Spanish can ask a question with the same order as a statement. In English, use inversion or <em>do / does / did</em>.",
        memoryTipsTitle: "Quick Review",
        memoryTips: [
          "Yes/No: <strong>Aux + S + V?</strong>",
          "Wh-: <strong>Wh + Aux + S + V?</strong>",
          "Subject question: <strong>Wh + V?</strong>"
        ]
      }
    ],
    practice: [
      {
        id: "wordorder-quiz-questions", short: "Questions", type: "mc",
        title: "Quiz — Questions",
        instructions: "Choose the correct answer for each question.",
        questions: [
          { text: "Choose the correct question.", options: ["Where you live?", "Where live you?", "Where do you live?"], correct: 2 },
          { text: "Choose the correct question.", options: ["Does she work here?", "She does work here?", "Does work she here?"], correct: 0 },
          { text: "Choose the correct subject question.", options: ["Who did call you?", "Who called you?", "Who you called?"], correct: 1 },
          { text: "“She can swim.” becomes…", options: ["Can she swim?", "She can swim?", "Does she can swim?"], correct: 0 },
          { text: "Choose the correct question.", options: ["When they did arrive?", "When did they arrive?", "When arrived they?"], correct: 1 },
          { text: "Which is a subject question?", options: ["What does she want?", "What happened?", "Where do you live?"], correct: 1 }
        ]
      }
    ]
  };

  /* ---------------------------------------------------------- NEGATIVES */
  GRAMMAR_CONTENT.wordordernegatives = {
    label: "Negatives",
    eyebrowPrefix: WO_EYEBROW,
    definitionTitle: "Word Order in Negatives",
    definition: "The position of <strong>not</strong> depends on the auxiliary verb: <em>not</em> goes <strong>after the first auxiliary or modal</strong>. When the affirmative sentence has no auxiliary, English introduces <em>do, does,</em> or <em>did</em>, and the main verb returns to its <strong>base form</strong>.",
    definitionExamples: [
      "I <strong>do not</strong> understand.",
      "They <strong>are not</strong> happy.",
      "We <strong>will not</strong> travel tomorrow."
    ],
    modules: [
      {
        title: "Making Negative Sentences",
        objectives: [
          "Place <em>not</em> after the auxiliary or modal.",
          "Use do / does / did + not when there is no auxiliary.",
          "Use the base form of the main verb after do-support."
        ],
        rules: [
          {
            number: 1,
            title: "Not After the Auxiliary",
            desc: "Add <strong>not</strong> after the auxiliary, the verb <em>be</em>, or the modal.",
            structure: "Subject + Auxiliary + not + Main Verb",
            examples: [
              "I <strong>do not</strong> understand.",
              "She <strong>does not</strong> work here.",
              "They <strong>are not</strong> happy.",
              "He <strong>cannot</strong> swim.",
              "We <strong>will not</strong> travel tomorrow."
            ]
          },
          {
            number: 2,
            title: "No Auxiliary? Add Do / Does / Did",
            desc: "A simple affirmative sentence has no auxiliary, so we add <strong>do / does / did</strong>. The main verb goes back to the <strong>base form</strong>.",
            tableHead: ["Affirmative", "Negative"],
            table: [
              ["She likes coffee.", "She <strong>does not like</strong> coffee."],
              ["They play soccer.", "They <strong>do not play</strong> soccer."],
              ["He worked late.", "He <strong>did not work</strong> late."]
            ],
            tip: "The third-person <em>-s</em> and the past <em>-ed</em> move to the auxiliary: <em>does</em>, <em>did</em>. The main verb stays in the base form."
          }
        ],
        commonMistakes: [
          ["She not likes coffee.", "She doesn't like coffee."],
          ["She doesn't likes coffee.", "She doesn't like coffee."],
          ["I no understand.", "I don't understand."]
        ],
        commonMistakesNote: "Spanish uses <em>no</em> before the verb. English needs an auxiliary + <em>not</em>.",
        memoryTipsTitle: "Quick Review",
        memoryTips: [
          "Negative: <strong>S + Aux + not + V</strong>.",
          "No auxiliary → add <strong>do / does / did</strong>.",
          "After do-support, the verb is in the <strong>base form</strong>."
        ]
      }
    ],
    practice: [
      {
        id: "wordorder-quiz-negatives", short: "Negatives", type: "mc",
        title: "Quiz — Negatives",
        instructions: "Choose the correct answer for each question.",
        questions: [
          { text: "Choose the correct negative sentence.", options: ["She not likes coffee.", "She doesn't like coffee.", "She doesn't likes coffee."], correct: 1 },
          { text: "Choose the correct sentence.", options: ["They are not happy.", "They not are happy.", "They no are happy."], correct: 0 },
          { text: "Choose the correct sentence.", options: ["We will not travel tomorrow.", "We not will travel tomorrow.", "We will travel not tomorrow."], correct: 0 },
          { text: "Choose the correct sentence.", options: ["He didn't worked late.", "He didn't work late.", "He not worked late."], correct: 1 },
          { text: "After does not, the main verb is…", options: ["in the base form", "in the -s form", "in the past form"], correct: 0 }
        ]
      }
    ]
  };

  /* ---------------------------------------------------------- VERB PATTERNS */
  GRAMMAR_CONTENT.wordorderverbs = {
    label: "Verb Patterns",
    eyebrowPrefix: WO_EYEBROW,
    definitionTitle: "Word Order with Verbs and Auxiliaries",
    definition: "Verb phrases follow fixed patterns: <strong>modal + base verb</strong>, <strong>have + past participle</strong>, <strong>be + -ing</strong>, <strong>be + past participle</strong>. After some main verbs we use an <strong>infinitive</strong> (to + base) or a <strong>gerund</strong> (-ing).",
    definitionExamples: [
      "I <strong>can swim</strong>.",
      "She <strong>has arrived</strong>.",
      "The letter <strong>was written</strong>."
    ],
    modules: [
      {
        title: "Auxiliaries, Infinitives and Gerunds",
        objectives: [
          "Build modal, perfect, continuous, and passive structures in the right order.",
          "Use an infinitive or a gerund after the main verb."
        ],
        rules: [
          {
            number: 1,
            title: "Verb Phrase Patterns",
            desc: "Each structure has a fixed order of words.",
            tableHead: ["Structure", "Pattern", "Examples"],
            table: [
              ["Modal", "Subject + Modal + Base Verb", "I can swim. · She should study. · We must leave."],
              ["Perfect tenses", "Subject + Have / Has / Had + Past Participle", "I have finished. · They had left."],
              ["Continuous tenses", "Subject + Be + Verb-ing", "He is working. · I will be traveling."],
              ["Passive voice", "Subject + Be + Past Participle", "The letter was written. · English is spoken worldwide."]
            ],
            tip: "After a modal, use the base verb with no <em>to</em>: <em>She can swim</em>, not <em>She can to swim</em>."
          },
          {
            number: 2,
            title: "Infinitives and Gerunds",
            desc: "After some verbs we use <strong>to + base verb</strong>; after others, <strong>verb-ing</strong>. Some verbs accept both.",
            tableHead: ["Pattern", "Examples"],
            table: [
              ["Verb + to + Base Verb", "I want <strong>to learn</strong> English. · She decided <strong>to leave</strong>. · They hope <strong>to succeed</strong>."],
              ["Verb + Verb-ing", "I enjoy <strong>reading</strong>. · He avoids <strong>driving</strong>. · They finished <strong>working</strong>."],
              ["Both forms", "I like <strong>swimming</strong>. · I like <strong>to swim</strong>."]
            ]
          }
        ],
        commonMistakes: [
          ["She can to swim.", "She can swim."],
          ["He can swimming.", "He can swim."],
          ["I enjoy to read.", "I enjoy reading."]
        ],
        commonMistakesNote: "Never use <em>to</em> after a modal. Learn which verbs take <em>to</em> and which take <em>-ing</em>.",
        memoryTipsTitle: "Quick Review",
        memoryTips: [
          "Modal + <strong>base verb</strong>. Perfect: have + <strong>past participle</strong>.",
          "Continuous: be + <strong>-ing</strong>. Passive: be + <strong>past participle</strong>.",
          "<em>want, decide, hope</em> + to · <em>enjoy, avoid, finish</em> + -ing."
        ]
      }
    ],
    practice: [
      {
        id: "wordorder-quiz-verbs", short: "Verb Patterns", type: "mc",
        title: "Quiz — Verb Patterns",
        instructions: "Choose the correct answer for each question.",
        questions: [
          { text: "Choose the correct modal structure.", options: ["He can to swim.", "He can swimming.", "He can swim."], correct: 2 },
          { text: "Choose the correct sentence.", options: ["She has arrived.", "She has arrive.", "She arrived has."], correct: 0 },
          { text: "Choose the passive sentence.", options: ["The letter wrote.", "The letter was written.", "The letter was writing."], correct: 1 },
          { text: "Choose the correct sentence.", options: ["I enjoy to read.", "I enjoy reading.", "I enjoy read."], correct: 1 },
          { text: "Choose the correct sentence.", options: ["She decided leave.", "She decided leaving.", "She decided to leave."], correct: 2 },
          { text: "Choose the continuous sentence.", options: ["He is working.", "He is work.", "He working is."], correct: 0 }
        ]
      }
    ]
  };

  /* ---------------------------------------------------------- PHRASAL VERBS & COMPARISONS */
  GRAMMAR_CONTENT.wordorderphrasal = {
    label: "Phrasal Verbs & Comparisons",
    eyebrowPrefix: WO_EYEBROW,
    definitionTitle: "Word Order with Phrasal Verbs and Comparisons",
    definition: "<strong>Phrasal verbs</strong> can be <strong>separable</strong> (the object can go between the verb and the particle) or <strong>inseparable</strong>. <strong>Comparisons</strong> follow fixed patterns with <em>than</em>, <em>as … as</em>, and <em>the + superlative</em>.",
    definitionExamples: [
      "Turn <strong>it</strong> off.",
      "Look after <strong>them</strong>.",
      "She is <strong>taller than</strong> her brother."
    ],
    modules: [
      {
        title: "Phrasal Verbs",
        objectives: [
          "Place noun and pronoun objects with separable phrasal verbs.",
          "Keep inseparable phrasal verbs together."
        ],
        rules: [
          {
            number: 1,
            title: "Separable Phrasal Verbs",
            desc: "With a <strong>noun</strong> object, you can put it after the particle or between the verb and the particle. With a <strong>pronoun</strong>, separation is <strong>obligatory</strong>.",
            tableHead: ["Object", "Correct", "Incorrect"],
            table: [
              ["Noun", "Turn off the television. · Turn the television off.", "—"],
              ["Pronoun", "Turn <strong>it</strong> off. · Pick <strong>them</strong> up.", "Turn off it."]
            ]
          },
          {
            number: 2,
            title: "Inseparable Phrasal Verbs",
            desc: "The verb and the particle <strong>stay together</strong>, with a noun or a pronoun.",
            examples: [
              "Look after <strong>the children</strong>.",
              "Look after <strong>them</strong>. <em>(not: Look them after.)</em>"
            ]
          }
        ],
        commonMistakes: [
          ["Turn off it.", "Turn it off."],
          ["Look them after.", "Look after them."]
        ],
        memoryTips: [
          "Pronoun object + separable phrasal verb = <strong>in the middle</strong>: pick them up.",
          "Inseparable: <strong>never</strong> split the verb and the particle."
        ]
      },
      {
        title: "Comparisons",
        objectives: [
          "Use comparative, equality, and superlative structures in the right order."
        ],
        rules: [
          {
            number: 3,
            title: "Comparative, Equality and Superlative",
            desc: "Each type of comparison has its own pattern.",
            tableHead: ["Type", "Pattern", "Example"],
            table: [
              ["Comparative", "adjective + -er / more + adjective + than", "She is taller than her brother. · This book is more interesting than that one."],
              ["Equality", "as + adjective / adverb + as", "He is as tall as his father. · She runs as quickly as her sister."],
              ["Superlative", "the + -est / the most + adjective", "She is the tallest student in the class. · This is the most interesting book I've read."]
            ]
          }
        ],
        commonMistakes: [
          ["She is more tall that her brother.", "She is taller than her brother."],
          ["He is as tall like his father.", "He is as tall as his father."]
        ],
        memoryTipsTitle: "Quick Review",
        memoryTips: [
          "Comparative → <strong>than</strong>. Equality → <strong>as … as</strong>. Superlative → <strong>the</strong>."
        ]
      }
    ],
    practice: [
      {
        id: "wordorder-quiz-phrasal", short: "Phrasal Verbs & Comparisons", type: "mc",
        title: "Quiz — Phrasal Verbs and Comparisons",
        instructions: "Choose the correct answer for each question.",
        questions: [
          { text: "Choose the correct sentence.", options: ["Turn off it.", "Turn it off.", "Turn it the off."], correct: 1 },
          { text: "Choose the correct sentence.", options: ["Pick up them.", "Pick them up.", "Up pick them."], correct: 1 },
          { text: "Choose the correct sentence.", options: ["Look them after.", "Look after them.", "Look after they."], correct: 1 },
          { text: "Which sentence is correct?", options: ["She is taller than her brother.", "She is taller that her brother.", "She is more taller than her brother."], correct: 0 },
          { text: "Complete: He is as tall ___ his father.", options: ["than", "as", "like"], correct: 1 },
          { text: "Which sentence is correct?", options: ["She is tallest student in the class.", "She is the tallest student in the class.", "She is the most tall student in the class."], correct: 1 }
        ]
      }
    ]
  };

  /* ---------------------------------------------------------- INVERSION */
  GRAMMAR_CONTENT.wordorderinversion = {
    label: "Inversion",
    eyebrowPrefix: WO_EYEBROW,
    definitionTitle: "Special Word Order Rules",
    definition: "In some structures the usual order changes. <strong>Inversion</strong> puts the auxiliary before the subject after certain negative expressions, in formal conditionals, and in <em>so / neither</em> replies. Emphatic structures also change the normal pattern.",
    definitionExamples: [
      "<strong>Never have I</strong> seen such a beautiful place.",
      "<strong>Had I known</strong>, I would have helped.",
      "I like coffee. <strong>So do I.</strong>"
    ],
    modules: [
      {
        title: "Inversion and Emphasis",
        objectives: [
          "Use inversion after negative expressions at the beginning of a sentence.",
          "Use inversion in formal conditionals and with so / neither.",
          "Recognize emphatic word order."
        ],
        rules: [
          {
            number: 1,
            title: "Inversion After Negative Expressions",
            desc: "When certain negative expressions begin a sentence, the auxiliary goes <strong>before the subject</strong>.",
            structure: "Negative expression + Auxiliary + Subject + Verb",
            examples: [
              "<strong>Never have I</strong> seen such a beautiful place.",
              "<strong>Rarely does he</strong> arrive late.",
              "<strong>Not only did she</strong> study, but she also practiced."
            ]
          },
          {
            number: 2,
            title: "Conditional Inversion",
            desc: "In formal English, a conditional can omit <em>if</em> and use inversion.",
            examples: [
              "<strong>Had I known</strong>, I would have helped. <em>(= If I had known…)</em>",
              "<strong>Were I</strong> you, I would accept. <em>(= If I were you…)</em>",
              "<strong>Should you need</strong> assistance, call me. <em>(= If you should need…)</em>"
            ]
          },
          {
            number: 3,
            title: "So and Neither",
            desc: "Use <strong>so</strong> + auxiliary + subject to agree with an affirmative sentence, and <strong>neither</strong> + auxiliary + subject to agree with a negative one.",
            tableHead: ["Statement", "Agreement"],
            table: [
              ["I like coffee.", "<strong>So do I.</strong>"],
              ["He can swim.", "<strong>So can I.</strong>"],
              ["She isn't tired.", "<strong>Neither am I.</strong>"]
            ]
          },
          {
            number: 4,
            title: "Emphatic Word Order",
            desc: "We can add emphasis with stressed auxiliaries and exclamations.",
            examples: [
              "I <strong>do</strong> understand!",
              "She <strong>DID</strong> finish the assignment.",
              "<strong>What a</strong> beautiful day!",
              "<strong>How</strong> interesting this book is!"
            ]
          }
        ],
        commonMistakes: [
          ["Never I have seen that.", "Never have I seen that."],
          ["Rarely he arrives late.", "Rarely does he arrive late."],
          ["I like coffee. So I do.", "I like coffee. So do I."]
        ],
        commonMistakesNote: "After the negative expression, put the auxiliary before the subject, as in a question.",
        memoryTipsTitle: "Quick Review",
        memoryTips: [
          "Negative expression first → <strong>Aux + S + V</strong>.",
          "<strong>So / Neither</strong> + auxiliary + subject.",
          "Formal conditionals: <strong>Had / Were / Should</strong> + subject."
        ]
      }
    ],
    practice: [
      {
        id: "wordorder-quiz-inversion", short: "Inversion", type: "mc",
        title: "Quiz — Inversion",
        instructions: "Choose the correct answer for each question.",
        questions: [
          { text: "Choose the correct inversion.", options: ["Never I have seen that.", "Never have I seen that.", "Never I seen have that."], correct: 1 },
          { text: "Choose the correct sentence.", options: ["Rarely he arrives late.", "Rarely does he arrive late.", "Rarely does he arrives late."], correct: 1 },
          { text: "“She isn't tired.” — Choose the agreement.", options: ["So am I.", "Neither am I.", "Neither I am."], correct: 1 },
          { text: "“I like coffee.” — Choose the agreement.", options: ["So do I.", "So I do.", "Neither do I."], correct: 0 },
          { text: "“Had I known, I would have helped” means…", options: ["If I had known, I would have helped.", "When I knew, I helped.", "I had a friend who helped."], correct: 0 }
        ]
      }
    ]
  };

  /* ---------------------------------------------------------- SPANISH SPEAKERS' MISTAKES */
  GRAMMAR_CONTENT.wordorderspanish = {
    label: "Spanish Speakers' Mistakes",
    eyebrowPrefix: WO_EYEBROW,
    definitionTitle: "Word Order Mistakes Spanish Speakers Make",
    definition: "Spanish allows more flexibility in some constructions than English. Learn English sentence patterns as <strong>grammatical structures</strong> instead of translating <strong>word by word</strong>.",
    definitionExamples: [
      "I <strong>am</strong> 20 years old.",
      "She likes music <strong>very much</strong>.",
      "I <strong>always</strong> study English."
    ],
    modules: [
      {
        title: "Common Mistakes and Corrections",
        objectives: [
          "Spot the eight most frequent word order and structure mistakes.",
          "Use the correct English pattern instead of translating from Spanish."
        ],
        rules: [
          {
            number: 1,
            title: "Incorrect and Correct",
            desc: "Compare each mistake with the correct English sentence.",
            tableHead: ["Incorrect", "Correct"],
            table: [
              ["I have 20 years.", "I am 20 years old."],
              ["She likes very much music.", "She likes music very much."],
              ["Always I study English.", "I always study English."],
              ["I am agree.", "I agree."],
              ["He can to drive.", "He can drive."],
              ["Where you live?", "Where do you live?"],
              ["I bought yesterday a car.", "I bought a car yesterday."],
              ["She speaks English good.", "She speaks English well."]
            ]
          },
          {
            number: 2,
            title: "Summary of the Principal Structures",
            desc: "Keep these patterns in mind.",
            tableHead: ["Sentence type", "Structure"],
            table: [
              ["Affirmative", "S + V + O"],
              ["Negative", "S + Aux + not + V"],
              ["Yes/No question", "Aux + S + V?"],
              ["Wh- question", "Wh + Aux + S + V?"],
              ["Subject question", "Wh + V?"],
              ["Frequency adverb", "S + Adv + V"],
              ["Modal", "S + Modal + V"],
              ["Passive", "S + Be + Past Participle"],
              ["Place / time", "S + V + Place + Time"],
              ["Multiple objects", "S + V + IO + DO"]
            ]
          }
        ],
        commonMistakes: [
          ["I have 20 years.", "I am 20 years old."],
          ["I am agree.", "I agree."],
          ["She speaks English good.", "She speaks English well."]
        ],
        commonMistakesNote: "Spanish <em>tener</em> (age) becomes <em>be</em>; <em>estar de acuerdo</em> becomes the verb <em>agree</em>.",
        memoryTipsTitle: "Quick Review",
        memoryTips: [
          "Do not translate word by word: learn the <strong>English pattern</strong>.",
          "Verb + object together; adverbs go <strong>after</strong> them.",
          "Questions and negatives need <strong>do / does / did</strong> when there is no auxiliary."
        ]
      }
    ],
    practice: [
      {
        id: "wordorder-quiz-spanish", short: "Spanish Speakers' Mistakes", type: "mc",
        title: "Quiz — Fix the Mistake",
        instructions: "Choose the correct English sentence.",
        questions: [
          { text: "How do you say “Tengo 20 años”?", options: ["I have 20 years.", "I am 20 years old.", "I have 20 years old."], correct: 1 },
          { text: "Choose the correct sentence.", options: ["I am agree.", "I agree.", "I am in agree."], correct: 1 },
          { text: "Choose the correct sentence.", options: ["She likes very much music.", "She likes music very much.", "She very much music likes."], correct: 1 },
          { text: "Choose the correct sentence.", options: ["Always I study English.", "I study always English.", "I always study English."], correct: 2 },
          { text: "Choose the correct sentence.", options: ["She speaks English good.", "She speaks English well.", "She speaks good English well."], correct: 1 },
          { text: "Choose the correct question.", options: ["Where you live?", "Where do you live?", "Where you do live?"], correct: 1 }
        ]
      }
    ]
  };
