"use strict";
/* Contenido de gramatica: SENTENCE STRUCTURE (guia "The sentence's structure", del profesor Miguel Angel Aguilar, 8/12/2026).
   Registra 6 temas en GRAMMAR_CONTENT, asi que desbloquean los chips de la categoria IX del menu
   (partials/recursos.html, atributo data-topic):
     sentencecomponents (secc. 1) · clauses (secc. 2) · simplesentence (secc. 4 y 9) ·
     compoundsentence (secc. 5 y 9) · complexsentence (secc. 6 y 9) · compoundcomplex (secc. 7 y 9).
   Components y Clauses traen un quiz propio de 6 preguntas (redactado aparte; la guia no los trae).
   La seccion 3 (las 4 estructuras) y la 8 (comparacion) se reparten como tabla de referencia rapida.
   El quiz de 10 preguntas de la seccion 10 se reparte por tema segun su respuesta
   (Simple: 1, 5, 9 · Compound: 2, 6 · Complex: 3, 7 · Compound-complex: 4, 8, 10) y ademas queda completo
   como quiz "Mixed" dentro de Compound-Complex. El documento no trae clave de respuestas: se calcularon
   contando clausulas (IC = independiente, DC = dependiente).
   Se omitieron los enlaces e imagenes de internet que traia el documento (no son contenido de la guia).
   Campos que renderiza js/app/grammar-render.js: ver grammar-verbs-content.js. */

  var SENTENCE_TYPES_HEAD = ["Sentence type", "Independent clauses", "Dependent clauses", "Example"];
  var SENTENCE_TYPES = [
    ["<strong>Simple</strong>", "1", "0", "She smiled."],
    ["<strong>Compound</strong>", "2 or more", "0", "She smiled, and I laughed."],
    ["<strong>Complex</strong>", "1", "1 or more", "She smiled because she was happy."],
    ["<strong>Compound-complex</strong>", "2 or more", "1 or more", "She smiled because she was happy, and I laughed."]
  ];

  var SENTENCE_QUIZ_OPTIONS = ["Simple", "Compound", "Complex", "Compound-complex"];
  var SENTENCE_QUIZ_ALL = [
    { text: "1. The children played in the park.", correct: 0 },
    { text: "2. I wanted to call you, but I lost my phone.", correct: 1 },
    { text: "3. Because it was cold, we stayed inside.", correct: 2 },
    { text: "4. Although she was nervous, she gave her presentation, and everyone applauded.", correct: 3 },
    { text: "5. My brother and I cooked dinner.", correct: 0 },
    { text: "6. He studied hard; therefore, he passed.", correct: 1 },
    { text: "7. The man who lives next door is a doctor.", correct: 2 },
    { text: "8. I went home, and I rested because I was exhausted.", correct: 3 },
    { text: "9. She sings and dances beautifully.", correct: 0 },
    { text: "10. We can go to the beach, or we can stay home if it rains.", correct: 3 }
  ];

  /* Devuelve las preguntas de la guia con los numeros indicados (1-10), con el mismo conjunto de opciones. */
  function sentenceQuizQuestions(numbers) {
    return numbers.map(function (n) {
      var q = SENTENCE_QUIZ_ALL[n - 1];
      return { text: q.text.replace(/^\d+\.\s*/, ""), options: SENTENCE_QUIZ_OPTIONS.slice(), correct: q.correct };
    });
  }

  /* ---------------------------------------------------------- SENTENCE COMPONENTS */
  GRAMMAR_CONTENT.sentencecomponents = {
    label: "Sentence Components",
    eyebrowPrefix: "Sentence Structure",
    definitionTitle: "What Is a Sentence?",
    definition: "A <strong>sentence</strong> is a grammatical unit that expresses a <strong>complete thought</strong>. It typically contains a <strong>subject</strong> and a <strong>predicate</strong> and follows grammatical rules that allow it to communicate an idea.",
    definitionExamples: [
      "<strong>The students</strong> (subject) <strong>study English</strong> (predicate)."
    ],
    modules: [
      {
        title: "Subject, Predicate and Other Components",
        objectives: [
          "Explain what a sentence is.",
          "Identify the subject and the predicate of a sentence.",
          "Recognize the subject, verb, object, complement, and modifier in a sentence."
        ],
        rules: [
          {
            number: 1,
            title: "Subject and Predicate",
            desc: "The <strong>subject</strong> tells us who or what the sentence is about. The <strong>predicate</strong> tells us something about the subject.",
            tableHead: ["Part", "Function", "Example"],
            table: [
              ["<strong>Subject</strong>", "Who or what the sentence is about", "The students"],
              ["<strong>Predicate</strong>", "What we say about the subject", "study English"]
            ],
            examples: [
              "<strong>The students</strong> | study English."
            ]
          },
          {
            number: 2,
            title: "Other Important Sentence Components",
            desc: "A sentence can be analyzed into smaller functions.",
            tableHead: ["Component", "Function", "Example"],
            table: [
              ["<strong>Subject</strong>", "Performs or experiences the action", "Maria"],
              ["<strong>Verb</strong>", "Expresses an action or state", "studies"],
              ["<strong>Object</strong>", "Receives the action", "English"],
              ["<strong>Complement</strong>", "Completes the meaning of a subject or object", "intelligent"],
              ["<strong>Modifier</strong>", "Adds descriptive information", "carefully, yesterday"]
            ]
          },
          {
            number: 3,
            title: "Analyzing a Full Sentence",
            desc: "Let's break down one sentence into its components.",
            structure: "Maria carefully studies English every morning.",
            examples: [
              "<strong>Subject:</strong> Maria",
              "<strong>Verb:</strong> studies",
              "<strong>Object:</strong> English",
              "<strong>Adverbial modifier:</strong> carefully",
              "<strong>Time modifier:</strong> every morning"
            ],
            tip: "Find the <strong>verb</strong> first, then ask “who or what does it?” to find the subject."
          }
        ],
        memoryTipsTitle: "Quick Review",
        memoryTips: [
          "A sentence = <strong>subject + predicate</strong> and expresses a complete thought.",
          "The <strong>verb</strong> is the core of the predicate.",
          "<strong>Modifiers</strong> (like <em>carefully</em> or <em>every morning</em>) add information but are not always required."
        ]
      }
    ],
    practice: [
      {
        id: "sentence-quiz-components",
        short: "Components",
        type: "mc",
        title: "Quiz — Sentence Components",
        instructions: "Choose the correct answer for each question, then check your results.",
        questions: [
          { text: "What are the two main parts of a sentence?", options: ["Subject and predicate", "Noun and adjective", "Clause and phrase"], correct: 0 },
          { text: "What is the predicate of “The students study English”?", options: ["The students", "study English", "English"], correct: 1 },
          { text: "Which group of words is a complete sentence?", options: ["Because she was tired", "The students completed their assignments", "Every morning at home"], correct: 1 },
          { text: "In “Maria carefully studies English every morning”, which word is the object?", options: ["Maria", "studies", "English", "carefully"], correct: 2 },
          { text: "In the same sentence, which word is a modifier?", options: ["carefully", "Maria", "English"], correct: 0 },
          { text: "What does the predicate always contain?", options: ["A verb", "An object", "A modifier"], correct: 0 }
        ]
      }
    ]
  };

  /* ---------------------------------------------------------- CLAUSES */
  GRAMMAR_CONTENT.clauses = {
    label: "Clauses",
    eyebrowPrefix: "Sentence Structure",
    definitionTitle: "What Is a Clause?",
    definition: "A <strong>clause</strong> is a group of words containing a <strong>subject</strong> and a <strong>verb</strong>. Clauses are the building blocks of sentences, and there are two major types: <strong>independent</strong> and <strong>dependent</strong>.",
    definitionExamples: [
      "<strong>She works.</strong> (independent)",
      "<strong>Because she was tired</strong>… (dependent)"
    ],
    modules: [
      {
        title: "Independent and Dependent Clauses",
        objectives: [
          "Define a clause.",
          "Distinguish an independent clause (complete thought) from a dependent clause (incomplete thought).",
          "Turn a dependent clause into a complete sentence."
        ],
        rules: [
          {
            number: 1,
            title: "Independent Clause — Complete Thought",
            desc: "An independent clause expresses a <strong>complete idea</strong> and can stand alone as a sentence.",
            structure: "Subject + Verb + (Complement / Object)",
            examples: [
              "She works.",
              "They play soccer.",
              "My brother is intelligent.",
              "The students completed their assignments."
            ]
          },
          {
            number: 2,
            title: "Dependent Clause — Incomplete Thought",
            desc: "A dependent clause contains a subject and a verb but <strong>cannot normally stand alone</strong>. It depends on an independent clause to complete its meaning.",
            tableHead: ["Dependent clause (incomplete)", "Complete sentence"],
            table: [
              ["Because she was tired…", "Because she was tired, she went to bed."],
              ["Although he studied hard…", "Although he studied hard, he failed the exam."],
              ["When the class finished…", "When the class finished, the students left."],
              ["If you need help…", "If you need help, call me."]
            ],
            tip: "A dependent clause is <strong>not necessarily a short clause</strong>. It may contain several words and modifiers."
          }
        ],
        quickReferenceHead: ["Clause", "Complete thought?", "Can stand alone?"],
        quickReference: [
          ["<strong>Independent clause</strong>", "Yes", "Yes"],
          ["<strong>Dependent clause</strong>", "No", "No — it needs an independent clause"]
        ],
        memoryTipsTitle: "Quick Review",
        memoryTips: [
          "Every clause has a <strong>subject + verb</strong>.",
          "Independent = can be a sentence by itself. Dependent = starts with a word like <em>because, although, when, if</em> and needs help.",
          "Understanding clauses is the key to the <strong>four sentence structures</strong>: simple, compound, complex, and compound-complex."
        ]
      }
    ],
    practice: [
      {
        id: "sentence-quiz-clauses",
        short: "Clauses",
        type: "mc",
        title: "Quiz — Independent and Dependent Clauses",
        instructions: "Choose the correct answer for each question, then check your results.",
        questions: [
          { text: "What does every clause contain?", options: ["A subject and a verb", "Only a verb", "An object and a complement"], correct: 0 },
          { text: "Which one is an independent clause?", options: ["Because she was tired", "She works", "Although he studied hard"], correct: 1 },
          { text: "Which one is a dependent clause?", options: ["They play soccer", "When the class finished", "My brother is intelligent"], correct: 1 },
          { text: "Why can “If you need help” not stand alone as a sentence?", options: ["It has no subject", "It does not express a complete thought", "It has no verb"], correct: 1 },
          { text: "Which option turns “Although he studied hard” into a complete sentence?", options: ["Although he studied hard, he failed the exam.", "Although he studied hard and the exam.", "Although he studied hard very much."], correct: 0 },
          { text: "Which words usually begin a dependent clause?", options: ["because, although, when, if", "and, but, or", "the, a, an"], correct: 0 }
        ]
      }
    ]
  };

  /* ---------------------------------------------------------- SIMPLE */
  GRAMMAR_CONTENT.simplesentence = {
    label: "Simple Sentences",
    eyebrowPrefix: "Sentence Structure",
    definitionTitle: "Simple Sentences",
    definition: "English sentences are traditionally classified into <strong>four structures</strong>: simple, compound, complex, and compound-complex. The classification depends on the <strong>number and types of clauses</strong>, not on the length of the sentence. A <strong>simple sentence</strong> contains <strong>one independent clause</strong> and expresses a complete thought.",
    definitionExamples: [
      "Birds <strong>fly</strong>.",
      "Sarah <strong>reads</strong> books.",
      "I <strong>love</strong> music."
    ],
    modules: [
      {
        title: "Simple Sentences",
        objectives: [
          "Recognize a simple sentence: one independent clause and no dependent clause.",
          "Identify compound subjects and compound verbs inside a simple sentence.",
          "Avoid confusing a long sentence with a compound sentence."
        ],
        rules: [
          {
            number: 1,
            title: "Structure",
            desc: "A simple sentence may contain a single subject and verb, or multiple subjects and verbs.",
            tableHead: ["Example", "Components"],
            table: [
              ["Birds fly.", "Subject + Verb"],
              ["Sarah reads books.", "Subject + Verb + Object"],
              ["John and Mary work together.", "Compound Subject + Verb"],
              ["The students studied and passed.", "Subject + Compound Verb"],
              ["My professor is intelligent and creative.", "Subject + Linking Verb + Compound Complement"]
            ],
            examples: [
              "I love music.",
              "The dog barked loudly.",
              "My friends and I went to the beach.",
              "She opened the door and entered the room.",
              "The university offers several academic programs."
            ]
          },
          {
            number: 2,
            title: "Important Characteristics",
            desc: "What a simple sentence can and cannot have.",
            examples: [
              "Contains <strong>only one</strong> independent clause.",
              "Does <strong>not</strong> require a dependent clause.",
              "Can contain compound subjects.",
              "Can contain compound verbs.",
              "Can include many modifiers.",
              "Can be long or short."
            ],
            tip: "A simple sentence is <strong>not necessarily a short sentence</strong>."
          },
          {
            number: 3,
            title: "A Long Simple Sentence",
            desc: "This sentence is long, but it is still simple because it contains only one independent clause.",
            examples: [
              "<em>The young students from the engineering department enthusiastically participated in the international academic competition last Friday.</em>"
            ]
          }
        ],
        commonMistakes: [
          ["“The students in my class studied English all afternoon” is compound.", "It is simple: only one independent clause."],
          ["“John and Mary went to school” is compound.", "It is simple: one independent clause with a compound subject."],
          ["“She opened the door and walked inside” is compound because it has “and”.", "It is simple: one subject and a compound predicate."]
        ],
        commonMistakesNote: "Long ≠ compound, and “and” does not always make a compound sentence. Count <strong>independent clauses</strong> (each with its own subject and verb).",
        quickReferenceHead: SENTENCE_TYPES_HEAD,
        quickReference: SENTENCE_TYPES,
        memoryTipsTitle: "Quick Review",
        memoryTips: [
          "Simple = <strong>1 independent clause</strong>, 0 dependent clauses (<strong>IC</strong>).",
          "Compound subjects (<em>John and Mary</em>) and compound verbs (<em>studied and passed</em>) are still simple.",
          "Length does not decide the type: the <strong>number of clauses</strong> does."
        ]
      }
    ],
    practice: [
      {
        id: "sentence-quiz-simple",
        short: "Simple",
        type: "mc",
        title: "Quiz — Identify the Sentence Type (Simple)",
        instructions: "Choose the structure of each sentence, then check your results.",
        questions: sentenceQuizQuestions([1, 5, 9])
      }
    ]
  };

  /* ---------------------------------------------------------- COMPOUND */
  GRAMMAR_CONTENT.compoundsentence = {
    label: "Compound Sentences",
    eyebrowPrefix: "Sentence Structure",
    definitionTitle: "Compound Sentences",
    definition: "A <strong>compound sentence</strong> contains <strong>two or more independent clauses</strong> connected grammatically to express related ideas. Each independent clause could stand alone as a complete sentence.",
    definitionExamples: [
      "I wanted to go out, <strong>but</strong> it was raining.",
      "She studied hard, <strong>and</strong> she passed."
    ],
    modules: [
      {
        title: "Compound Sentences",
        objectives: [
          "Form compound sentences with a coordinating conjunction (FANBOYS).",
          "Join independent clauses with a semicolon or with a semicolon and a conjunctive adverb.",
          "Avoid the comma splice."
        ],
        rules: [
          {
            number: 1,
            title: "Structure",
            desc: "Two independent clauses are joined by a coordinating conjunction.",
            structure: "Independent Clause + Coordinating Conjunction + Independent Clause",
            examples: [
              "<em>I wanted to go out, but it was raining.</em>",
              "<strong>Independent clause 1:</strong> I wanted to go out.",
              "<strong>Coordinating conjunction:</strong> but",
              "<strong>Independent clause 2:</strong> It was raining."
            ]
          },
          {
            number: 2,
            title: "Coordinating Conjunctions: FANBOYS",
            desc: "Remember the seven coordinating conjunctions with the word <strong>FANBOYS</strong>.",
            tableHead: ["Conjunction", "Example", "Relationship"],
            table: [
              ["<strong>F</strong> — For", "I stayed home, for I was sick.", "Reason"],
              ["<strong>A</strong> — And", "She studied hard, and she passed.", "Addition"],
              ["<strong>N</strong> — Nor", "He didn't call, nor did he text.", "Negative addition"],
              ["<strong>B</strong> — But", "I was tired, but I continued working.", "Contrast"],
              ["<strong>O</strong> — Or", "We can walk, or we can take a taxi.", "Alternative"],
              ["<strong>Y</strong> — Yet", "He is young, yet he is very experienced.", "Contrast (unexpected)"],
              ["<strong>S</strong> — So", "It was late, so we went home.", "Result"]
            ],
            tip: "When a coordinating conjunction connects two independent clauses, use a <strong>comma before the conjunction</strong> in standard formal writing."
          },
          {
            number: 3,
            title: "Other Ways to Form Compound Sentences",
            desc: "You can also join closely related independent clauses without a coordinating conjunction.",
            tableHead: ["Method", "Example"],
            table: [
              ["<strong>Semicolon</strong> (closely related clauses)", "I love teaching; my students inspire me."],
              ["<strong>Semicolon + conjunctive adverb</strong>", "She studied hard; therefore, she passed the exam."]
            ],
            examples: [
              "Other conjunctive adverbs: <strong>however, moreover, nevertheless, consequently, furthermore, instead, otherwise</strong>."
            ]
          }
        ],
        commonMistakes: [
          ["I was tired, I went to bed. (comma splice)", "I was tired, so I went to bed."],
          ["I was tired, I went to bed.", "I was tired; I went to bed."],
          ["I was tired, I went to bed.", "I was tired. I went to bed."]
        ],
        commonMistakesNote: "A <strong>comma splice</strong> happens when two independent clauses are joined by only a comma. Fix it with a conjunction, a semicolon, or a period.",
        quickReferenceHead: SENTENCE_TYPES_HEAD,
        quickReference: SENTENCE_TYPES,
        memoryTipsTitle: "Quick Review",
        memoryTips: [
          "Compound = <strong>2 or more independent clauses</strong>, 0 dependent clauses (<strong>IC + IC</strong>).",
          "Join them with <strong>, + FANBOYS</strong>, a <strong>semicolon</strong>, or <strong>; + conjunctive adverb + comma</strong>.",
          "Never join two independent clauses with only a comma."
        ]
      }
    ],
    practice: [
      {
        id: "sentence-quiz-compound",
        short: "Compound",
        type: "mc",
        title: "Quiz — Identify the Sentence Type (Compound)",
        instructions: "Choose the structure of each sentence, then check your results.",
        questions: sentenceQuizQuestions([2, 6])
      }
    ]
  };

  /* ---------------------------------------------------------- COMPLEX */
  GRAMMAR_CONTENT.complexsentence = {
    label: "Complex Sentences",
    eyebrowPrefix: "Sentence Structure",
    definitionTitle: "Complex Sentences",
    definition: "A <strong>complex sentence</strong> contains <strong>one independent clause and at least one dependent clause</strong>. The dependent clause adds information about time, reason, condition, contrast, purpose, or another relationship.",
    definitionExamples: [
      "I stayed home <strong>because I was sick</strong>.",
      "<strong>Because I was sick</strong>, I stayed home."
    ],
    modules: [
      {
        title: "Complex Sentences",
        objectives: [
          "Form complex sentences with an independent and a dependent clause.",
          "Recognize adverbial, relative, and noun clauses.",
          "Punctuate a complex sentence correctly."
        ],
        rules: [
          {
            number: 1,
            title: "Structure",
            desc: "The dependent clause can come after or before the independent clause. Both sentences below are complex.",
            structure: "Independent Clause + Dependent Clause  ·  Dependent Clause + Independent Clause",
            examples: [
              "I stayed home <strong>because I was sick</strong>.",
              "<strong>Because I was sick</strong>, I stayed home."
            ]
          },
          {
            number: 2,
            title: "A. Adverbial Clauses",
            desc: "They provide information about the circumstances of an action.",
            tableHead: ["Relationship", "Common subordinators", "Example"],
            table: [
              ["<strong>Time</strong>", "when, while, before, after, until", "I called her when I arrived."],
              ["<strong>Reason</strong>", "because, since, as", "She stayed home because she was sick."],
              ["<strong>Condition</strong>", "if, unless, provided that", "If you study, you will succeed."],
              ["<strong>Contrast</strong>", "although, even though, whereas", "Although it was raining, we went out."],
              ["<strong>Purpose</strong>", "so that, in order that", "He spoke slowly so that everyone could understand."],
              ["<strong>Result</strong>", "so…that, such…that", "It was so cold that we stayed inside."]
            ]
          },
          {
            number: 3,
            title: "B. Relative Clauses",
            desc: "These clauses describe or identify a noun. Common relative pronouns: <strong>who, whom, whose, which, that</strong>.",
            examples: [
              "The woman <strong>who teaches English</strong> is my friend.",
              "The book <strong>that I bought</strong> is expensive.",
              "The student <strong>whose laptop broke</strong> needs help.",
              "The car <strong>which belongs to my brother</strong> is new."
            ]
          },
          {
            number: 4,
            title: "C. Noun Clauses",
            desc: "A noun clause functions as a <strong>noun</strong> within a sentence.",
            examples: [
              "I know <strong>that she is honest</strong>.",
              "<strong>What he said</strong> surprised everyone.",
              "She believes <strong>that education changes lives</strong>.",
              "I don't know <strong>whether he will come</strong>."
            ]
          },
          {
            number: 5,
            title: "Punctuation",
            desc: "When the dependent clause comes <strong>first</strong>, a comma is generally used. When the independent clause comes first, a comma is generally not needed.",
            examples: [
              "Although he was tired, he continued working.",
              "He continued working although he was tired."
            ]
          }
        ],
        commonMistakes: [
          ["Although I studied hard. (fragment)", "Although I studied hard, I failed the exam."]
        ],
        commonMistakesNote: "A dependent clause cannot stand alone as a complete sentence. It needs an independent clause.",
        quickReferenceHead: SENTENCE_TYPES_HEAD,
        quickReference: SENTENCE_TYPES,
        memoryTipsTitle: "Quick Review",
        memoryTips: [
          "Complex = <strong>1 independent clause + 1 or more dependent clauses</strong> (<strong>IC + DC</strong>).",
          "Three kinds of dependent clauses: <strong>adverbial</strong>, <strong>relative</strong>, and <strong>noun</strong>.",
          "Dependent clause first → <strong>comma</strong>. Independent clause first → usually no comma."
        ]
      }
    ],
    practice: [
      {
        id: "sentence-quiz-complex",
        short: "Complex",
        type: "mc",
        title: "Quiz — Identify the Sentence Type (Complex)",
        instructions: "Choose the structure of each sentence, then check your results.",
        questions: sentenceQuizQuestions([3, 7])
      }
    ]
  };

  /* ---------------------------------------------------------- COMPOUND-COMPLEX */
  GRAMMAR_CONTENT.compoundcomplex = {
    label: "Compound-Complex Sentences",
    eyebrowPrefix: "Sentence Structure",
    definitionTitle: "Compound-Complex Sentences",
    definition: "A <strong>compound-complex sentence</strong> contains <strong>at least two independent clauses</strong> and <strong>at least one dependent clause</strong>. It combines the characteristics of compound and complex sentences.",
    definitionExamples: [
      "<strong>Although it was raining</strong>, we went outside, and we played soccer.",
      "She wanted to travel abroad, but she stayed home <strong>because she had no money</strong>."
    ],
    modules: [
      {
        title: "Compound-Complex Sentences",
        objectives: [
          "Recognize a compound-complex sentence: 2+ independent clauses and 1+ dependent clause.",
          "Label each clause in a compound-complex sentence.",
          "Compare the four sentence structures."
        ],
        rules: [
          {
            number: 1,
            title: "Structure",
            desc: "The dependent clause can appear at the <strong>beginning, middle, or end</strong> of the sentence.",
            structure: "Independent Clause + Independent Clause + Dependent Clause"
          },
          {
            number: 2,
            title: "Examples, Clause by Clause",
            desc: "Break each sentence into its clauses.",
            tableHead: ["Sentence", "Dependent clause", "Independent clauses"],
            table: [
              ["Although it was raining, we went outside, and we played soccer.", "Although it was raining.", "1) We went outside. 2) We played soccer."],
              ["I finished my homework, and I watched television after my parents arrived.", "after my parents arrived.", "1) I finished my homework. 2) I watched television."],
              ["When the professor entered the classroom, the students stood up, and the class began.", "When the professor entered the classroom.", "1) The students stood up. 2) The class began."],
              ["She wanted to travel abroad, but she stayed home because she had no money.", "because she had no money.", "1) She wanted to travel abroad. 2) She stayed home."]
            ]
          },
          {
            number: 3,
            title: "Visual Comparison",
            desc: "<strong>IC</strong> = Independent Clause · <strong>DC</strong> = Dependent Clause.",
            tableHead: ["Type", "Pattern", "Example"],
            table: [
              ["<strong>Simple</strong>", "IC", "She smiled."],
              ["<strong>Compound</strong>", "IC + IC", "She smiled, and I laughed."],
              ["<strong>Complex</strong>", "IC + DC", "She smiled because she was happy."],
              ["<strong>Compound-complex</strong>", "IC + IC + DC", "She smiled because she was happy, and I laughed."]
            ]
          }
        ],
        commonMistakes: [
          ["“She opened the door and walked inside” is compound.", "It is simple (one subject, compound predicate)."],
          ["“John and Mary went to school” is compound.", "It is simple (compound subject)."]
        ],
        commonMistakesNote: "Before choosing compound or compound-complex, check that each part really has <strong>its own subject and verb</strong>.",
        quickReferenceHead: SENTENCE_TYPES_HEAD,
        quickReference: SENTENCE_TYPES,
        memoryTipsTitle: "Quick Review",
        memoryTips: [
          "Compound-complex = <strong>2+ independent</strong> and <strong>1+ dependent</strong> clauses.",
          "Count the clauses first, then name the structure.",
          "The classification depends on the <strong>number and types of clauses</strong>, not on length."
        ]
      }
    ],
    practice: [
      {
        id: "sentence-quiz-compoundcomplex",
        short: "Compound-Complex",
        type: "mc",
        title: "Quiz 1 — Identify the Sentence Type (Compound-Complex)",
        instructions: "Choose the structure of each sentence, then check your results.",
        questions: sentenceQuizQuestions([4, 8, 10])
      },
      {
        id: "sentence-quiz-mixed",
        short: "Mixed (all 10)",
        type: "mc",
        title: "Quiz 2 — Sentence Structure Practice (Mixed)",
        instructions: "Identify the sentence type of each of the 10 sentences: simple, compound, complex, or compound-complex.",
        questions: sentenceQuizQuestions([1, 2, 3, 4, 5, 6, 7, 8, 9, 10])
      }
    ]
  };
