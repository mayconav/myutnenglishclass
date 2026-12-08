"use strict";
/* Contenido de gramatica: SENTENCE ELEMENTS (Subject, Verb, Object, Complement, Modifier).
   La guia "The sentence's structure" del profesor Miguel Angel Aguilar (8/12/2026) solo los resume en una tabla
   (seccion 1: "Other important sentence components"), asi que cada tema se redacto a partir de esa tabla y de
   sus ejemplos (Maria / studies / English / carefully / every morning) con el mismo formato que los demas temas.
   Registra 5 temas en GRAMMAR_CONTENT, que desbloquean los chips de "Sentence Elements" en la categoria IX del menu
   (partials/recursos.html, atributo data-topic):
     sentencesubject · sentenceverb · sentenceobject · sentencecomplement · sentencemodifier
   Cada tema trae 1 quiz de 6 preguntas (mc). Campos que renderiza js/app/grammar-render.js: ver grammar-verbs-content.js. */

  var ELEMENTS_SUMMARY_HEAD = ["Component", "Function", "Example (Maria carefully studies English every morning.)"];
  var ELEMENTS_SUMMARY = [
    ["<strong>Subject</strong>", "Performs or experiences the action", "Maria"],
    ["<strong>Verb</strong>", "Expresses an action or state", "studies"],
    ["<strong>Object</strong>", "Receives the action", "English"],
    ["<strong>Complement</strong>", "Completes the meaning of a subject or object", "(see the examples in this topic)"],
    ["<strong>Modifier</strong>", "Adds descriptive information", "carefully, every morning"]
  ];

  /* ---------------------------------------------------------- SUBJECT */
  GRAMMAR_CONTENT.sentencesubject = {
    label: "Subject",
    eyebrowPrefix: "Sentence Structure",
    definitionTitle: "What Is a Subject?",
    definition: "The <strong>subject</strong> is the person, thing, or idea that <strong>performs or experiences the action</strong> of the verb, or that the sentence is about. Almost every English sentence needs a subject, and in statements it usually comes <strong>before the verb</strong>.",
    definitionExamples: [
      "<strong>Maria</strong> studies English.",
      "<strong>The students</strong> completed their assignments.",
      "<strong>It</strong> is raining."
    ],
    modules: [
      {
        title: "Finding and Using the Subject",
        objectives: [
          "Find the subject of a sentence by asking “who or what” + the verb.",
          "Recognize simple, complete, and compound subjects.",
          "Use <em>it</em> and <em>there</em> as dummy subjects when there is no real one."
        ],
        rules: [
          {
            number: 1,
            title: "How to Find the Subject",
            desc: "Find the verb first, then ask <strong>Who?</strong> or <strong>What?</strong> before it. The answer is the subject.",
            structure: "Who / What + verb?",
            examples: [
              "<strong>Maria</strong> studies English. <em>(Who studies? → Maria)</em>",
              "<strong>The old bridge</strong> collapsed. <em>(What collapsed? → The old bridge)</em>",
              "<strong>My brother and I</strong> cooked dinner. <em>(Who cooked? → My brother and I)</em>"
            ]
          },
          {
            number: 2,
            title: "Types of Subjects",
            desc: "A subject can be one word or a longer group of words.",
            tableHead: ["Type", "Description", "Example"],
            table: [
              ["<strong>Simple subject</strong>", "The main noun or pronoun", "The tall <strong>student</strong> arrived."],
              ["<strong>Complete subject</strong>", "The simple subject + its modifiers", "<strong>The tall student from my class</strong> arrived."],
              ["<strong>Compound subject</strong>", "Two or more subjects joined by <em>and</em> / <em>or</em>", "<strong>John and Mary</strong> work together."],
              ["<strong>Pronoun subject</strong>", "I, you, he, she, it, we, they", "<strong>They</strong> play soccer."],
              ["<strong>Gerund or clause subject</strong>", "An <em>-ing</em> form or a noun clause", "<strong>Learning English</strong> takes time. · <strong>What he said</strong> surprised everyone."]
            ]
          },
          {
            number: 3,
            title: "Dummy Subjects: It and There",
            desc: "English needs a subject in almost every sentence, even when there is no real one. We use <strong>it</strong> for weather, time, and opinions, and <strong>there</strong> to say that something exists.",
            tableHead: ["Use", "Example"],
            table: [
              ["Weather", "<strong>It</strong> is raining."],
              ["Time", "<strong>It</strong> is 8 o'clock."],
              ["Opinion + infinitive", "<strong>It</strong> is important to study."],
              ["Existence", "<strong>There</strong> are three students in the class."]
            ],
            tip: "In questions the subject goes <strong>after the auxiliary</strong> (<em>Does Maria study?</em>), and in commands the subject <em>you</em> is understood (<em>Close the door.</em>)."
          }
        ],
        commonMistakes: [
          ["Is raining today.", "It is raining today."],
          ["Is important to study every day.", "It is important to study every day."],
          ["Have three students in the class.", "There are three students in the class."]
        ],
        commonMistakesNote: "In Spanish we can drop the subject (<em>Llueve</em>, <em>Es importante</em>), but in English the sentence needs a subject: <strong>it</strong> or <strong>there</strong>.",
        quickReferenceHead: ["Question", "Subject"],
        quickReference: [
          ["The students study English.", "The students"],
          ["John and Mary work together.", "John and Mary"],
          ["Learning English takes time.", "Learning English"],
          ["Close the door.", "you (understood)"],
          ["It is raining.", "It (dummy subject)"]
        ],
        memoryTipsTitle: "Quick Review",
        memoryTips: [
          "Subject = <strong>who or what</strong> does the action or is described.",
          "Statements need a subject: use <strong>it</strong> or <strong>there</strong> when there is no real one.",
          "A compound subject (<em>John and Mary</em>) is still part of a <strong>simple sentence</strong>."
        ]
      }
    ],
    practice: [
      {
        id: "sentence-quiz-subject",
        short: "Subject",
        type: "mc",
        title: "Quiz — Identify the Subject",
        instructions: "Choose the correct answer for each sentence, then check your results.",
        questions: [
          { text: "What is the subject of “The young students study English”?", options: ["The young students", "study English", "English", "young"], correct: 0 },
          { text: "What is the subject of “John and Mary work together”?", options: ["work together", "John and Mary", "Mary", "together"], correct: 1 },
          { text: "Complete the sentence: “___ is raining today.”", options: ["It", "There", "He"], correct: 0 },
          { text: "What is the subject of “Learning English takes time”?", options: ["takes time", "English", "Learning English", "time"], correct: 2 },
          { text: "Who is the understood subject of “Close the door”?", options: ["you", "the door", "I", "nobody"], correct: 0 },
          { text: "Which word is a dummy subject in “There are three books on the table”?", options: ["There", "books", "table", "three"], correct: 0 }
        ]
      }
    ]
  };

  /* ---------------------------------------------------------- VERB */
  GRAMMAR_CONTENT.sentenceverb = {
    label: "Verb",
    eyebrowPrefix: "Sentence Structure",
    definitionTitle: "The Verb in the Sentence",
    definition: "The <strong>verb</strong> expresses an <strong>action</strong> or a <strong>state</strong>. It is the core of the predicate, and every clause needs one. The kind of verb decides which other parts the sentence can have: an object, a complement, or neither.",
    definitionExamples: [
      "Maria <strong>studies</strong> English.",
      "She <strong>is</strong> intelligent.",
      "She <strong>has been working</strong> here since 2020."
    ],
    modules: [
      {
        title: "Verbs and Sentence Patterns",
        objectives: [
          "Identify the verb or verb phrase in a sentence.",
          "Distinguish action verbs from linking verbs.",
          "Match a verb with the sentence pattern it creates."
        ],
        rules: [
          {
            number: 1,
            title: "Action and State",
            desc: "An <strong>action verb</strong> tells what someone does. A <strong>state</strong> verb tells how someone or something is, thinks, or feels.",
            tableHead: ["Type", "Example"],
            table: [
              ["<strong>Action</strong>", "Maria <strong>studies</strong> English. · Birds <strong>fly</strong>."],
              ["<strong>State</strong>", "I <strong>know</strong> the answer. · She <strong>loves</strong> music."],
              ["<strong>Linking</strong> (be, seem, become…)", "He <strong>is</strong> a doctor. · The soup <strong>smells</strong> good."]
            ]
          },
          {
            number: 2,
            title: "Main Verb and Auxiliary Verbs",
            desc: "The verb can be one word or a <strong>verb phrase</strong>: auxiliary verbs (<em>be, have, do, will, can…</em>) + the main verb.",
            tableHead: ["Verb phrase", "Auxiliary", "Main verb"],
            table: [
              ["is studying", "is", "studying"],
              ["has finished", "has", "finished"],
              ["has been working", "has been", "working"],
              ["will arrive", "will", "arrive"]
            ]
          },
          {
            number: 3,
            title: "Three Basic Sentence Patterns",
            desc: "The verb decides what comes after it.",
            tableHead: ["Pattern", "Verb type", "Example"],
            table: [
              ["Subject + Verb", "Intransitive", "Birds <strong>fly</strong>."],
              ["Subject + Verb + Object", "Transitive", "Sarah <strong>reads</strong> books."],
              ["Subject + Linking Verb + Complement", "Linking", "My brother <strong>is</strong> intelligent."]
            ],
            tip: "Some verbs can have more than one pattern: <em>She <strong>runs</strong>.</em> (no object) and <em>She <strong>runs</strong> a company.</em> (object)."
          }
        ],
        commonMistakes: [
          ["She intelligent.", "She is intelligent."],
          ["My brother very tall.", "My brother is very tall."],
          ["They happy today.", "They are happy today."]
        ],
        commonMistakesNote: "English sentences cannot drop the verb <em>be</em>. A subject plus an adjective or noun is not enough.",
        quickReferenceHead: ["Sentence", "Verb"],
        quickReference: [
          ["Maria studies English.", "studies"],
          ["She has been working here.", "has been working"],
          ["The food smells good.", "smells (linking)"],
          ["Birds fly.", "fly (intransitive)"]
        ],
        memoryTipsTitle: "Quick Review",
        memoryTips: [
          "Find the <strong>verb first</strong>: it is the easiest way to find the other parts of the sentence.",
          "A verb phrase = <strong>auxiliary + main verb</strong>.",
          "<strong>Linking verbs</strong> connect the subject with a description; they do not show an action."
        ]
      }
    ],
    practice: [
      {
        id: "sentence-quiz-verb",
        short: "Verb",
        type: "mc",
        title: "Quiz — Identify the Verb and Its Pattern",
        instructions: "Choose the correct answer for each sentence, then check your results.",
        questions: [
          { text: "What is the verb in “Maria studies English”?", options: ["Maria", "studies", "English"], correct: 1 },
          { text: "What is the verb phrase in “She has been working here since 2020”?", options: ["has been working", "working here", "She has", "since 2020"], correct: 0 },
          { text: "What type of verb is “smells” in “The soup smells delicious”?", options: ["Action verb", "Linking verb", "Auxiliary verb"], correct: 1 },
          { text: "Which pattern does “Birds fly” follow?", options: ["Subject + Verb", "Subject + Verb + Object", "Subject + Linking Verb + Complement"], correct: 0 },
          { text: "Which pattern does “She sent an email” follow?", options: ["Subject + Verb", "Subject + Verb + Object", "Subject + Linking Verb + Complement"], correct: 1 },
          { text: "Which pattern does “He became a doctor” follow?", options: ["Subject + Verb", "Subject + Verb + Object", "Subject + Linking Verb + Complement"], correct: 2 }
        ]
      }
    ]
  };

  /* ---------------------------------------------------------- OBJECT */
  GRAMMAR_CONTENT.sentenceobject = {
    label: "Object",
    eyebrowPrefix: "Sentence Structure",
    definitionTitle: "What Is an Object?",
    definition: "The <strong>object</strong> is the part of the sentence that <strong>receives the action</strong> of the verb. It usually comes right after the verb and answers <strong>What?</strong> or <strong>Whom?</strong>. Only <strong>transitive verbs</strong> take an object.",
    definitionExamples: [
      "Maria studies <strong>English</strong>.",
      "I love <strong>music</strong>.",
      "She gave <strong>Tom</strong> a <strong>gift</strong>."
    ],
    modules: [
      {
        title: "Direct and Indirect Objects",
        objectives: [
          "Find the direct object by asking “verb + what or whom?”.",
          "Recognize the indirect object and its two patterns.",
          "Use object pronouns correctly."
        ],
        rules: [
          {
            number: 1,
            title: "Direct Object",
            desc: "The direct object is the person or thing that receives the action directly. Ask <strong>verb + what / whom?</strong>",
            structure: "Subject + Verb + Direct Object",
            examples: [
              "Sarah reads <strong>books</strong>. <em>(Reads what? → books)</em>",
              "The students completed <strong>their assignments</strong>.",
              "She called <strong>him</strong>. <em>(Called whom? → him)</em>"
            ]
          },
          {
            number: 2,
            title: "Indirect Object",
            desc: "The indirect object tells <strong>to whom or for whom</strong> the action is done. It appears with verbs such as <em>give, send, show, buy, tell, teach</em>.",
            tableHead: ["Pattern", "Example"],
            table: [
              ["Subject + Verb + <strong>Indirect Object</strong> + Direct Object", "She gave <strong>Tom</strong> a gift."],
              ["Subject + Verb + Direct Object + <strong>to / for</strong> + Indirect Object", "She gave a gift <strong>to Tom</strong>."],
              ["Subject + Verb + <strong>Indirect Object</strong> + Direct Object", "He bought <strong>me</strong> a coffee."],
              ["Subject + Verb + Direct Object + <strong>to / for</strong> + Indirect Object", "He bought a coffee <strong>for me</strong>."]
            ]
          },
          {
            number: 3,
            title: "Object Pronouns",
            desc: "When the object is a pronoun, use the <strong>object form</strong>.",
            tableHead: ["Subject pronoun", "Object pronoun", "Example"],
            table: [
              ["I", "me", "Call <strong>me</strong> tomorrow."],
              ["you", "you", "I know <strong>you</strong>."],
              ["he / she / it", "him / her / it", "The teacher helped <strong>him</strong>."],
              ["we", "us", "She invited <strong>us</strong>."],
              ["they", "them", "I saw <strong>them</strong> yesterday."]
            ],
            tip: "Not every verb takes an object. <em>Birds fly.</em> has no object, and in <em>She is a teacher.</em> the words <em>a teacher</em> are a <strong>complement</strong>, not an object."
          }
        ],
        commonMistakes: [
          ["She called he yesterday.", "She called him yesterday."],
          ["Give I the book, please.", "Give me the book, please."],
          ["He told to me a story.", "He told me a story."]
        ],
        commonMistakesNote: "Use object pronouns (<em>me, him, her, us, them</em>) after the verb. With <em>tell</em> and <em>give</em>, the indirect object can go right after the verb without <em>to</em>.",
        quickReferenceHead: ["Sentence", "Direct object", "Indirect object"],
        quickReference: [
          ["I love music.", "music", "—"],
          ["She gave Tom a gift.", "a gift", "Tom"],
          ["He sent an email to his boss.", "an email", "his boss"],
          ["Birds fly.", "—", "—"]
        ],
        memoryTipsTitle: "Quick Review",
        memoryTips: [
          "Direct object = <strong>what / whom</strong> receives the action.",
          "Indirect object = <strong>to / for whom</strong> the action is done.",
          "Verbs like <em>fly, sleep, arrive</em> never take an object."
        ]
      }
    ],
    practice: [
      {
        id: "sentence-quiz-object",
        short: "Object",
        type: "mc",
        title: "Quiz — Identify the Object",
        instructions: "Choose the correct answer for each sentence, then check your results.",
        questions: [
          { text: "What is the object in “I love music”?", options: ["I", "love", "music"], correct: 2 },
          { text: "In “She gave Tom a gift”, which word is the indirect object?", options: ["She", "Tom", "gift", "gave"], correct: 1 },
          { text: "What is the direct object in “The students completed their assignments”?", options: ["The students", "completed", "their assignments"], correct: 2 },
          { text: "Complete the sentence: “She called ___ yesterday.”", options: ["he", "him", "his"], correct: 1 },
          { text: "Which sentence has NO object?", options: ["Sarah reads books.", "Birds fly.", "I love music.", "He opened the door."], correct: 1 },
          { text: "In “She is a teacher”, what is “a teacher”?", options: ["Direct object", "Indirect object", "Complement"], correct: 2 }
        ]
      }
    ]
  };

  /* ---------------------------------------------------------- COMPLEMENT */
  GRAMMAR_CONTENT.sentencecomplement = {
    label: "Complement",
    eyebrowPrefix: "Sentence Structure",
    definitionTitle: "What Is a Complement?",
    definition: "A <strong>complement</strong> <strong>completes the meaning</strong> of the subject or the object. A <strong>subject complement</strong> follows a linking verb and describes or identifies the subject. An <strong>object complement</strong> follows the object and describes or renames it.",
    definitionExamples: [
      "My brother is <strong>intelligent</strong>.",
      "She became <strong>a doctor</strong>.",
      "The news made her <strong>happy</strong>."
    ],
    modules: [
      {
        title: "Subject and Object Complements",
        objectives: [
          "Identify a subject complement after a linking verb.",
          "Identify an object complement after an object.",
          "Distinguish a complement from an object."
        ],
        rules: [
          {
            number: 1,
            title: "Subject Complement",
            desc: "It follows a <strong>linking verb</strong> and tells us <strong>who or what the subject is</strong>, or what it is like. It can be an adjective or a noun. Common linking verbs: <strong>be, seem, become, look, feel, sound, taste, smell, remain, appear</strong>.",
            structure: "Subject + Linking Verb + Complement",
            tableHead: ["Complement type", "Example"],
            table: [
              ["Adjective", "My brother is <strong>intelligent</strong>."],
              ["Noun", "She became <strong>a doctor</strong>."],
              ["Adjective", "The food smells <strong>good</strong>."],
              ["Adjective", "He seems <strong>tired</strong>."]
            ]
          },
          {
            number: 2,
            title: "Object Complement",
            desc: "It comes <strong>after the object</strong> and describes or renames it. It is common with verbs like <em>make, find, call, elect, consider, keep</em>.",
            structure: "Subject + Verb + Object + Complement",
            examples: [
              "They elected <strong>him</strong> <strong>president</strong>.",
              "The news made <strong>her</strong> <strong>happy</strong>.",
              "I find <strong>this exercise</strong> <strong>easy</strong>."
            ]
          },
          {
            number: 3,
            title: "Complement or Object?",
            desc: "Ask whether the second part is the <strong>same person or thing</strong> as the subject.",
            tableHead: ["Sentence", "Test", "Function"],
            table: [
              ["She is <strong>a teacher</strong>.", "She = a teacher", "<strong>Complement</strong>"],
              ["She called <strong>a teacher</strong>.", "She ≠ a teacher", "<strong>Object</strong>"],
              ["He became <strong>angry</strong>.", "angry describes He", "<strong>Complement</strong>"],
              ["He hit <strong>the wall</strong>.", "the wall receives the action", "<strong>Object</strong>"]
            ]
          }
        ],
        commonMistakes: [
          ["She looks tiredly.", "She looks tired."],
          ["The soup tastes well.", "The soup tastes good."],
          ["He became angrily.", "He became angry."]
        ],
        commonMistakesNote: "After linking verbs use an <strong>adjective</strong>, not an adverb. We describe the subject, not the action.",
        quickReferenceHead: ["Sentence", "Complement", "Type"],
        quickReference: [
          ["My brother is intelligent.", "intelligent", "Subject complement"],
          ["She became a doctor.", "a doctor", "Subject complement"],
          ["They elected him president.", "president", "Object complement"],
          ["The news made her happy.", "happy", "Object complement"]
        ],
        memoryTipsTitle: "Quick Review",
        memoryTips: [
          "Linking verb + <strong>complement</strong> = describes or renames the <strong>subject</strong>.",
          "Object + <strong>complement</strong> = describes or renames the <strong>object</strong>.",
          "If the second part is the same person or thing as the subject, it is a <strong>complement</strong>, not an object."
        ]
      }
    ],
    practice: [
      {
        id: "sentence-quiz-complement",
        short: "Complement",
        type: "mc",
        title: "Quiz — Identify the Complement",
        instructions: "Choose the correct answer for each sentence, then check your results.",
        questions: [
          { text: "What is the complement in “My brother is intelligent”?", options: ["My brother", "is", "intelligent"], correct: 2 },
          { text: "What is the complement in “She became a doctor”?", options: ["She", "became", "a doctor"], correct: 2 },
          { text: "Complete the sentence: “The soup tastes ___.”", options: ["good", "well", "goodly"], correct: 0 },
          { text: "What is the object complement in “They elected him president”?", options: ["They", "him", "president", "elected"], correct: 2 },
          { text: "In “She called a teacher”, what is “a teacher”?", options: ["Subject complement", "Direct object", "Object complement"], correct: 1 },
          { text: "What is the object complement in “The news made her happy”?", options: ["The news", "her", "happy", "made"], correct: 2 }
        ]
      }
    ]
  };

  /* ---------------------------------------------------------- MODIFIER */
  GRAMMAR_CONTENT.sentencemodifier = {
    label: "Modifier",
    eyebrowPrefix: "Sentence Structure",
    definitionTitle: "What Is a Modifier?",
    definition: "A <strong>modifier</strong> is a word, phrase, or clause that <strong>adds descriptive information</strong> to another part of the sentence. Adjectives modify nouns; adverbs modify verbs, adjectives, or other adverbs. Modifiers add detail, but the sentence still works without most of them.",
    definitionExamples: [
      "Maria <strong>carefully</strong> studies English <strong>every morning</strong>.",
      "The <strong>tall</strong> student arrived <strong>yesterday</strong>.",
      "The book <strong>on the table</strong> is mine."
    ],
    modules: [
      {
        title: "Adjective and Adverbial Modifiers",
        objectives: [
          "Identify adjective modifiers and adverbial modifiers.",
          "Classify adverbials of manner, time, place, frequency, and degree.",
          "Place modifiers correctly in a sentence."
        ],
        rules: [
          {
            number: 1,
            title: "Adjective Modifiers",
            desc: "They answer <strong>Which? What kind? How many?</strong> about a noun. They usually go <strong>before the noun</strong>, or as a phrase or clause after it.",
            examples: [
              "The <strong>tall</strong> student arrived.",
              "She bought a <strong>red</strong> car.",
              "The book <strong>on the table</strong> is mine. <em>(prepositional phrase)</em>",
              "The woman <strong>who teaches English</strong> is my friend. <em>(relative clause)</em>"
            ]
          },
          {
            number: 2,
            title: "Adverbial Modifiers",
            desc: "They modify a <strong>verb, an adjective, or another adverb</strong> and give extra information about the action.",
            tableHead: ["Type", "Answers", "Example"],
            table: [
              ["<strong>Manner</strong>", "How?", "Maria <strong>carefully</strong> studies English."],
              ["<strong>Time</strong>", "When?", "She studies <strong>every morning</strong>. · I arrived <strong>yesterday</strong>."],
              ["<strong>Place</strong>", "Where?", "They play soccer <strong>at the park</strong>."],
              ["<strong>Frequency</strong>", "How often?", "He <strong>always</strong> arrives early."],
              ["<strong>Degree</strong>", "How much?", "He drives <strong>very</strong> fast."]
            ]
          },
          {
            number: 3,
            title: "Where to Place Modifiers",
            desc: "Do not put an adverb between a verb and its object. The usual order at the end of a sentence is <strong>manner → place → time</strong>.",
            structure: "Subject + Verb + Object + Manner + Place + Time",
            examples: [
              "She studies English <strong>carefully</strong> <strong>at home</strong> <strong>every morning</strong>.",
              "Maria <strong>carefully</strong> studies English. <em>(also correct: before the verb)</em>"
            ],
            tip: "Modifiers can make a sentence <strong>long</strong>, but they do not change its type. A sentence with many modifiers and only one independent clause is still a <strong>simple sentence</strong>."
          }
        ],
        commonMistakes: [
          ["She studies carefully English.", "She studies English carefully."],
          ["I very like music.", "I like music very much."],
          ["He drives very fastly.", "He drives very fast."]
        ],
        commonMistakesNote: "Keep the verb and its object together, and use <em>very much</em> (not <em>very</em>) to modify a verb. <em>Fast</em> is both an adjective and an adverb.",
        quickReferenceHead: ["Modifier", "Type", "Modifies"],
        quickReference: [
          ["carefully", "Manner", "studies"],
          ["every morning", "Time", "studies"],
          ["tall", "Adjective", "student"],
          ["on the table", "Prepositional phrase", "book"],
          ["very", "Degree", "fast"]
        ],
        memoryTipsTitle: "Quick Review",
        memoryTips: [
          "Modifier = <strong>extra information</strong> about a noun (adjective) or about a verb, adjective, or adverb (adverbial).",
          "Usual order of adverbials at the end: <strong>manner, place, time</strong>.",
          "Modifiers do not change the <strong>sentence type</strong>; the number of clauses does."
        ]
      }
    ],
    practice: [
      {
        id: "sentence-quiz-modifier",
        short: "Modifier",
        type: "mc",
        title: "Quiz — Identify the Modifier",
        instructions: "Choose the correct answer for each sentence, then check your results.",
        questions: [
          { text: "Which word is an adverb of manner in “Maria carefully studies English every morning”?", options: ["Maria", "carefully", "English", "morning"], correct: 1 },
          { text: "Which word is an adjective modifier in “The tall student arrived”?", options: ["tall", "student", "arrived", "The"], correct: 0 },
          { text: "In “She studies every morning”, what does “every morning” tell us?", options: ["Manner", "Place", "Time", "Degree"], correct: 2 },
          { text: "Which sentence has the correct word order?", options: ["She studies carefully English.", "She studies English carefully.", "She carefully English studies."], correct: 1 },
          { text: "In “The book on the table is mine”, what does “on the table” modify?", options: ["the noun “book”", "the verb “is”", "the pronoun “mine”"], correct: 0 },
          { text: "In “He drives very fast”, what does “very” modify?", options: ["the verb “drives”", "the adverb “fast”", "the subject “He”"], correct: 1 }
        ]
      }
    ]
  };
