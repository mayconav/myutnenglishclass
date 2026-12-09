"use strict";
/* Contenido de gramatica: PHRASAL VERBS (guia "Phrasal Verbs", del profesor Miguel Angel Aguilar).
   Registra 6 temas en GRAMMAR_CONTENT (phrasaldefinition, phrasalseparable, phrasalinseparable,
   phrasaltransitive, phrasalintransitive, phrasalcommon), asi que desbloquean los temas de la
   categoria VIII del menu (partials/recursos.html, atributo data-topic).
   El quiz de 10 preguntas de la guia va completo en "Most Common Phrasal Verbs" (tema que cierra el bloque).
   Campos que renderiza js/app/grammar-render.js: ver grammar-verbs-content.js. */

  /* ----------------------------------------------------------- DEFINITION */
  GRAMMAR_CONTENT.phrasaldefinition = {
    label: "Phrasal Verbs: Definition",
    eyebrowPrefix: "Phrasal Verbs",
    definitionTitle: "What Are Phrasal Verbs?",
    definition: "A <strong>phrasal verb</strong> is a combination of a <strong>verb and one or more particles</strong> (usually an adverb or a preposition) that creates a particular meaning. Phrasal verbs are especially common in spoken and informal English. Their meanings are sometimes literal, but often idiomatic and not predictable from the individual words.",
    definitionExamples: [
      "<strong>Give up</strong> = rendirse / abandonar",
      "<strong>Look after</strong> = cuidar",
      "<strong>Take off</strong> = quitarse / despegar",
      "<strong>Get along with</strong> = llevarse bien con"
    ],
    modules: [
      {
        title: "Phrasal Verbs: Definition",
        objectives: [
          "Define what a phrasal verb is and how it is formed.",
          "Recognize two-word and three-word phrasal verbs.",
          "Understand the general idea that common particles add to a verb.",
          "Tell phrasal verbs apart from prepositional verbs."
        ],
        rules: [
          {
            number: 1,
            title: "A Verb Plus a Particle Changes the Meaning",
            desc: "The verb alone and the phrasal verb often have very different meanings.",
            tableHead: ["Verb", "Phrasal verb"],
            table: [
              ["Give = entregar", "Give up = rendirse / abandonar"],
              ["Look = mirar", "Look after = cuidar"],
              ["Take = tomar", "Take off = quitarse / despegar"]
            ]
          },
          {
            number: 2,
            title: "Structure of Phrasal Verbs",
            desc: "A phrasal verb is formed with <strong>Verb + Particle</strong>. It can contain two words or three words.",
            structure: "Verb + Particle",
            tableHead: ["Words", "Examples"],
            table: [
              ["Two words", "wake up, turn off, look for<br>Look + After = <strong>Look after</strong><br>Give + Up = <strong>Give up</strong>"],
              ["Three words", "look forward to, get along with, put up with<br>Get + Along + With = <strong>Get along with</strong>"]
            ]
          },
          {
            number: 3,
            title: "Common Particles and Their Meanings",
            desc: "Particles often contribute a general idea, although their meanings vary between phrasal verbs.",
            tableHead: ["Particle", "General idea", "Examples"],
            table: [
              ["UP", "Completion, increase, appearance", "Eat up, Grow up, Give up, Set up"],
              ["OUT", "Removal, discovery, exhaustion", "Find out, Run out, Work out, Take out"],
              ["OFF", "Separation, cancellation, departure", "Take off, Call off, Turn off, Set off"],
              ["ON", "Continuation, activation", "Carry on, Turn on, Keep on, Put on"],
              ["DOWN", "Reduction, decline", "Sit down, Turn down, Cut down, Break down"],
              ["AWAY", "Distance, disappearance", "Go away, Run away, Give away, Throw away"]
            ],
            tip: "Don't assume a particle always has the same meaning. Learn each phrasal verb <strong>in context</strong>."
          },
          {
            number: 4,
            title: "Phrasal Verbs vs. Prepositional Verbs",
            desc: "Strictly speaking, grammar distinguishes these structures. A phrasal verb usually combines a verb with an adverbial particle; a prepositional verb takes a preposition that introduces its complement. Three-word combinations often include both types.",
            tableHead: ["Type", "Example"],
            table: [
              ["Phrasal verb", "Turn off the light."],
              ["Prepositional verb", "Look at the picture."],
              ["Phrasal-prepositional verb", "Put up with the noise."]
            ],
            tip: "For everyday teaching, the broad term <strong>phrasal verbs</strong> is often used for multi-word verbs generally."
          }
        ],
        commonMistakes: [
          ["I look forward to meet you.", "I look forward to meeting you."],
          ["We ran out time.", "We ran out of time."]
        ],
        commonMistakesNote: "Learn the whole phrasal verb, including every particle. Missing or changing a particle changes the meaning or makes the sentence incorrect.",
        memoryTipsTitle: "Memory Tips",
        memoryTips: [
          "Phrasal verb = <strong>verb + particle</strong> with a new meaning: <em>give up</em> ≠ <em>give</em>.",
          "Two words (<em>wake up</em>) or three words (<em>put up with</em>).",
          "Learn phrasal verbs in context, not word by word."
        ]
      }
    ]
  };

  /* ------------------------------------------------------------ SEPARABLE */
  GRAMMAR_CONTENT.phrasalseparable = {
    label: "Phrasal Verbs: Separable",
    eyebrowPrefix: "Phrasal Verbs",
    definitionTitle: "Separable Phrasal Verbs",
    definition: "With <strong>separable phrasal verbs</strong>, the object can appear <strong>between the verb and the particle</strong> or after the complete phrasal verb. When the object is a <strong>pronoun</strong>, it <strong>must</strong> go between the verb and the particle.",
    definitionExamples: [
      "Turn <strong>off</strong> the light. / Turn the light <strong>off</strong>.",
      "Pick <strong>up</strong> the phone. / Pick the phone <strong>up</strong>.",
      "Turn <strong>it</strong> off. &#9989;",
      "Turn off <strong>it</strong>. &#10060;"
    ],
    modules: [
      {
        title: "Separable Phrasal Verbs",
        objectives: [
          "Recognize separable phrasal verbs.",
          "Place a noun object before or after the particle.",
          "Always place a pronoun object between the verb and the particle."
        ],
        rules: [
          {
            number: 1,
            title: "Separable Phrasal Verbs",
            desc: "The object can appear between the verb and particle or after the complete phrasal verb.",
            tableHead: ["Object after the phrasal verb", "Object between verb and particle"],
            table: [
              ["Turn off the light.", "Turn the light off."],
              ["Pick up the phone.", "Pick the phone up."]
            ]
          },
          {
            number: 2,
            title: "Important Rule: Pronouns",
            desc: "When the object is a <strong>pronoun</strong>, it must go <strong>between</strong> the verb and the particle.",
            tableHead: ["Correct", "Incorrect"],
            table: [
              ["Turn <strong>it</strong> off.", "Turn off it."],
              ["Pick <strong>it</strong> up.", "Pick up it."],
              ["Fill <strong>it</strong> out.", "Fill out it."]
            ],
            tip: "These distinctions are essential for correct word order."
          }
        ],
        commonMistakes: [
          ["Turn off it.", "Turn it off."],
          ["Pick up them.", "Pick them up."]
        ],
        commonMistakesNote: "With a pronoun (<em>it, them, him, her, me, us, you</em>) never put the particle before the object.",
        memoryTipsTitle: "Memory Tips",
        memoryTips: [
          "Noun object: <strong>both</strong> positions work.",
          "Pronoun object: <strong>always in the middle</strong>: <em>turn it off</em>."
        ]
      }
    ]
  };

  /* ---------------------------------------------------------- INSEPARABLE */
  GRAMMAR_CONTENT.phrasalinseparable = {
    label: "Phrasal Verbs: Inseparable",
    eyebrowPrefix: "Phrasal Verbs",
    definitionTitle: "Inseparable Phrasal Verbs",
    definition: "With <strong>inseparable phrasal verbs</strong>, the verb and the particle <strong>cannot be separated</strong>. You cannot insert the object between the verb and the particle, not even a pronoun. <strong>Three-word phrasal verbs</strong> (verb + two particles) are generally inseparable.",
    definitionExamples: [
      "Look <strong>after</strong> your brother. / Look after <strong>him</strong>.",
      "Run <strong>into</strong> an old friend. / Run into <strong>her</strong>.",
      "Get <strong>over</strong> a difficult experience. / Get over <strong>it</strong>."
    ],
    modules: [
      {
        title: "Inseparable Phrasal Verbs",
        objectives: [
          "Recognize inseparable phrasal verbs.",
          "Place the object after the complete phrasal verb.",
          "Use common three-word phrasal verbs."
        ],
        rules: [
          {
            number: 1,
            title: "Inseparable Phrasal Verbs",
            desc: "The verb and particle cannot be separated, so the object always goes <strong>after</strong> the phrasal verb.",
            tableHead: ["With a noun", "With a pronoun"],
            table: [
              ["Look after your brother.", "Look after him."],
              ["Run into an old friend.", "Run into her."],
              ["Get over a difficult experience.", "Get over it."]
            ],
            tip: "You cannot insert the object between the verb and particle."
          },
          {
            number: 2,
            title: "Three-Word Phrasal Verbs",
            desc: "These consist of a verb and two particles and are generally inseparable.",
            tableHead: ["Phrasal verb", "Meaning"],
            table: [
              ["Look forward to", "Anticipar con gusto"],
              ["Get along with", "Llevarse bien con"],
              ["Put up with", "Tolerar"],
              ["Come up with", "Idear"],
              ["Run out of", "Quedarse sin"],
              ["Look down on", "Menospreciar"],
              ["Get away with", "Salirse con la suya"],
              ["Keep up with", "Mantener el ritmo de"]
            ],
            examples: [
              "I <strong>look forward to</strong> seeing you.",
              "She <strong>gets along with</strong> her coworkers.",
              "I can't <strong>put up with</strong> this noise.",
              "We <strong>came up with</strong> a solution."
            ]
          }
        ],
        commonMistakes: [
          ["She looks her brother after.", "She looks after her brother."],
          ["I can't put up this noise with.", "I can't put up with this noise."],
          ["We ran out time.", "We ran out of time."],
          ["I look forward to meet you.", "I look forward to meeting you."]
        ],
        commonMistakesNote: "Keep every word of an inseparable phrasal verb together. In <em>look forward to</em>, <em>to</em> is a preposition, so a verb after it takes <em>-ing</em>.",
        memoryTipsTitle: "Memory Tips",
        memoryTips: [
          "Inseparable: the object <strong>always goes after</strong> the whole phrasal verb.",
          "Three-word phrasal verbs are generally inseparable: <em>look forward to, get along with, put up with, come up with, run out of</em>."
        ]
      }
    ]
  };

  /* ----------------------------------------------------------- TRANSITIVE */
  GRAMMAR_CONTENT.phrasaltransitive = {
    label: "Phrasal Verbs: Transitive",
    eyebrowPrefix: "Phrasal Verbs",
    definitionTitle: "Transitive Phrasal Verbs",
    definition: "<strong>Transitive phrasal verbs</strong> require a <strong>direct object</strong>. To find the object, ask <strong>What?</strong> or <strong>Whom?</strong> after the phrasal verb. A transitive phrasal verb can be separable or inseparable.",
    definitionExamples: [
      "Turn off the <strong>television</strong>.",
      "Pick up your <strong>backpack</strong>.",
      "Give up <strong>smoking</strong>.",
      "Look after the <strong>children</strong>."
    ],
    modules: [
      {
        title: "Transitive Phrasal Verbs",
        objectives: [
          "Recognize phrasal verbs that need a direct object.",
          "Find the object by asking What? or Whom?"
        ],
        rules: [
          {
            number: 1,
            title: "Transitive Phrasal Verbs",
            desc: "These phrasal verbs <strong>require a direct object</strong>.",
            tableHead: ["Example", "Object"],
            table: [
              ["Turn off the television.", "the television"],
              ["Pick up your backpack.", "your backpack"],
              ["Give up smoking.", "smoking"],
              ["Look after the children.", "the children"]
            ]
          },
          {
            number: 2,
            title: "Find the Object: What? or Whom?",
            desc: "Ask the question after the phrasal verb.",
            examples: [
              "She <strong>turned off</strong> the computer. &rarr; Turned off <strong>what</strong>? The computer."
            ],
            tip: "A transitive phrasal verb can be <strong>separable</strong> (<em>turn it off</em>) or <strong>inseparable</strong> (<em>look after him</em>)."
          }
        ],
        commonMistakes: [
          ["He gave up to smoke.", "He gave up smoking."],
          ["She turned off.", "She turned off the computer."]
        ],
        commonMistakesNote: "After a phrasal verb such as <em>give up</em>, use a noun or a gerund (<em>-ing</em>), not a to-infinitive. A transitive phrasal verb needs its object.",
        memoryTipsTitle: "Memory Tips",
        memoryTips: [
          "Transitive = needs an object. Ask <strong>What?</strong> or <strong>Whom?</strong>.",
          "Transitive phrasal verbs can be separable or inseparable."
        ]
      }
    ]
  };

  /* --------------------------------------------------------- INTRANSITIVE */
  GRAMMAR_CONTENT.phrasalintransitive = {
    label: "Phrasal Verbs: Intransitive",
    eyebrowPrefix: "Phrasal Verbs",
    definitionTitle: "Intransitive Phrasal Verbs",
    definition: "<strong>Intransitive phrasal verbs</strong> do <strong>not take a direct object</strong>. The sentence is complete with the subject and the phrasal verb.",
    definitionExamples: [
      "<strong>Wake up</strong>.",
      "<strong>Get up</strong>.",
      "<strong>Sit down</strong>.",
      "My car <strong>broke down</strong>."
    ],
    modules: [
      {
        title: "Intransitive Phrasal Verbs",
        objectives: [
          "Recognize phrasal verbs that do not take an object.",
          "Use common intransitive phrasal verbs in complete sentences."
        ],
        rules: [
          {
            number: 1,
            title: "Intransitive Phrasal Verbs",
            desc: "These phrasal verbs <strong>do not take a direct object</strong>.",
            tableHead: ["Phrasal verb", "Example"],
            table: [
              ["Wake up", "I wake up at six every morning."],
              ["Get up", "She gets up early."],
              ["Sit down", "Please sit down."],
              ["Break down", "My car broke down."],
              ["Show up", "He showed up late."],
              ["Grow up", "They grew up in Mexico."]
            ],
            tip: "<em>My car broke down.</em> There is no direct object after <em>broke down</em>."
          }
        ],
        commonMistakes: [
          ["My car broke down it.", "My car broke down."]
        ],
        commonMistakesNote: "Do not add an object after an intransitive phrasal verb.",
        memoryTipsTitle: "Memory Tips",
        memoryTips: [
          "Intransitive = <strong>no object</strong>: <em>wake up, get up, sit down, break down, show up, grow up</em>."
        ]
      }
    ]
  };

  /* --------------------------------------------------------------- COMMON */
  GRAMMAR_CONTENT.phrasalcommon = {
    label: "Most Common Phrasal Verbs",
    eyebrowPrefix: "Phrasal Verbs",
    definitionTitle: "The 50 Most Useful Phrasal Verbs",
    definition: "A practical selection of the <strong>50 most useful phrasal verbs</strong> for everyday English and university learners, grouped by situation. Some phrasal verbs also have <strong>several meanings</strong>, so always learn them in context.",
    definitionExamples: [
      "<strong>Give up</strong>: Never give up.",
      "<strong>Come up with</strong>: She came up with an idea.",
      "<strong>Get along with</strong>: I get along with my colleagues.",
      "<strong>Look forward to</strong>: I look forward to meeting you."
    ],
    modules: [
      {
        title: "Most Common Phrasal Verbs",
        objectives: [
          "Learn 50 useful phrasal verbs grouped by everyday situations.",
          "Recognize phrasal verbs with more than one meaning.",
          "Use the phrasal verbs correctly in example sentences."
        ],
        rules: [
          {
            number: 1,
            title: "Everyday Routines",
            desc: "Phrasal verbs for your daily life.",
            tableHead: ["Phrasal verb", "Meaning", "Example"],
            table: [
              ["1. <strong>Wake up</strong>", "Despertarse", "I wake up at six every morning."],
              ["2. <strong>Get up</strong>", "Levantarse", "She gets up early."],
              ["3. <strong>Put on</strong>", "Ponerse ropa", "Put on your jacket."],
              ["4. <strong>Take off</strong>", "Quitarse", "He took off his shoes."],
              ["5. <strong>Go to bed</strong>", "Irse a dormir", "I go to bed at ten."]
            ]
          },
          {
            number: 2,
            title: "Communication",
            desc: "Phrasal verbs for talking, calling and sharing information.",
            tableHead: ["Phrasal verb", "Meaning", "Example"],
            table: [
              ["6. <strong>Call back</strong>", "Devolver una llamada", "I'll call you back."],
              ["7. <strong>Speak up</strong>", "Hablar más fuerte", "Please speak up."],
              ["8. <strong>Bring up</strong>", "Mencionar un tema", "She brought up an issue."],
              ["9. <strong>Find out</strong>", "Averiguar", "I found out the truth."],
              ["10. <strong>Point out</strong>", "Señalar", "He pointed out a mistake."],
              ["11. <strong>Write down</strong>", "Anotar", "Write down your name."],
              ["12. <strong>Talk over</strong>", "Discutir / analizar", "Let's talk it over."],
              ["13. <strong>Hang up</strong>", "Colgar el teléfono", "She hung up."]
            ]
          },
          {
            number: 3,
            title: "Work and University",
            desc: "Phrasal verbs for school, studies and your job.",
            tableHead: ["Phrasal verb", "Meaning", "Example"],
            table: [
              ["14. <strong>Hand in</strong>", "Entregar", "Hand in your assignment."],
              ["15. <strong>Carry out</strong>", "Llevar a cabo", "We carried out research."],
              ["16. <strong>Set up</strong>", "Establecer / configurar", "They set up a business."],
              ["17. <strong>Deal with</strong>", "Lidiar con", "I deal with complaints."],
              ["18. <strong>Look into</strong>", "Investigar", "We are looking into it."],
              ["19. <strong>Come up with</strong>", "Idear", "She came up with an idea."],
              ["20. <strong>Take over</strong>", "Tomar el control", "He took over the company."],
              ["21. <strong>Fill out</strong>", "Llenar un formulario", "Fill out this form."],
              ["22. <strong>Go over</strong>", "Repasar", "Let's go over the lesson."],
              ["23. <strong>Put off</strong>", "Posponer", "Don't put off your work."]
            ]
          },
          {
            number: 4,
            title: "Relationships and Social Life",
            desc: "Phrasal verbs for friends, family and going out.",
            tableHead: ["Phrasal verb", "Meaning", "Example"],
            table: [
              ["24. <strong>Get along with</strong>", "Llevarse bien con", "I get along with my colleagues."],
              ["25. <strong>Look after</strong>", "Cuidar", "She looks after her son."],
              ["26. <strong>Ask out</strong>", "Invitar a salir", "He asked her out."],
              ["27. <strong>Break up</strong>", "Terminar una relación", "They broke up last year."],
              ["28. <strong>Make up</strong>", "Reconciliarse", "They made up after the argument."],
              ["29. <strong>Hang out</strong>", "Pasar el rato", "We hang out on weekends."],
              ["30. <strong>Get together</strong>", "Reunirse", "Let's get together tomorrow."]
            ]
          },
          {
            number: 5,
            title: "Problems and Solutions",
            desc: "Phrasal verbs for facing difficulties.",
            tableHead: ["Phrasal verb", "Meaning", "Example"],
            table: [
              ["31. <strong>Give up</strong>", "Rendirse / abandonar", "Never give up."],
              ["32. <strong>Work out</strong>", "Resolver / hacer ejercicio", "We worked out the problem."],
              ["33. <strong>Figure out</strong>", "Comprender / encontrar solución", "I figured it out."],
              ["34. <strong>Get over</strong>", "Superar", "She got over her illness."],
              ["35. <strong>Break down</strong>", "Descomponerse", "My car broke down."],
              ["36. <strong>Run out of</strong>", "Quedarse sin", "We ran out of time."],
              ["37. <strong>Put up with</strong>", "Tolerar", "I can't put up with it."],
              ["38. <strong>Cut down on</strong>", "Reducir", "I need to cut down on sugar."]
            ]
          },
          {
            number: 6,
            title: "Travel and Movement",
            desc: "Phrasal verbs for trips and getting around.",
            tableHead: ["Phrasal verb", "Meaning", "Example"],
            table: [
              ["39. <strong>Set off</strong>", "Emprender el viaje", "We set off early."],
              ["40. <strong>Check in</strong>", "Registrarse", "We checked in at the hotel."],
              ["41. <strong>Get in</strong>", "Llegar (vehículo pequeño)", "What time did you get in?"],
              ["42. <strong>Get on</strong>", "Subir a (bus, tren, avión)", "Get on the bus."],
              ["43. <strong>Get off</strong>", "Bajar de", "Get off the train."],
              ["44. <strong>Pick up</strong>", "Recoger", "I'll pick you up."],
              ["45. <strong>Drop off</strong>", "Dejar a alguien", "She dropped me off at school."]
            ]
          },
          {
            number: 7,
            title: "Other Essential Phrasal Verbs",
            desc: "Five more you will hear all the time.",
            tableHead: ["Phrasal verb", "Meaning", "Example"],
            table: [
              ["46. <strong>Turn down</strong>", "Rechazar / bajar volumen", "He turned down the offer."],
              ["47. <strong>Turn up</strong>", "Aparecer / subir volumen", "She turned up late."],
              ["48. <strong>Take up</strong>", "Empezar una actividad", "I took up photography."],
              ["49. <strong>Look for</strong>", "Buscar", "I'm looking for my keys."],
              ["50. <strong>Look forward to</strong>", "Esperar con ilusión", "I look forward to meeting you."]
            ]
          },
          {
            number: 8,
            title: "Phrasal Verbs with Multiple Meanings",
            desc: "Some phrasal verbs have several meanings depending on context.",
            tableHead: ["Phrasal verb", "Meaning 1", "Meaning 2"],
            table: [
              ["Take off", "Remove clothes", "An airplane leaves the ground"],
              ["Turn up", "Increase volume", "Arrive unexpectedly"],
              ["Turn down", "Reduce volume", "Reject an offer"],
              ["Break down", "Stop functioning", "Become emotionally overwhelmed"],
              ["Make up", "Invent a story", "Reconcile"],
              ["Pick up", "Collect someone", "Learn informally"],
              ["Give in", "Surrender", "Yield to pressure"],
              ["Work out", "Exercise", "Solve / understand"],
              ["Come across", "Find accidentally", "Seem / give an impression"],
              ["Go off", "Explode / sound an alarm", "Become bad (food)"]
            ],
            examples: [
              "The plane <strong>took off</strong> at 8 a.m.",
              "<strong>Take off</strong> your shoes.",
              "I <strong>picked up</strong> some English while living abroad.",
              "I <strong>picked up</strong> my son at the station.",
              "The alarm <strong>went off</strong>.",
              "The milk has <strong>gone off</strong>."
            ]
          }
        ],
        commonMistakes: [
          ["Turn off it.", "Turn it off."],
          ["She looks her brother after.", "She looks after her brother."],
          ["I look forward to meet you.", "I look forward to meeting you."],
          ["He gave up to smoke.", "He gave up smoking."],
          ["We ran out time.", "We ran out of time."],
          ["I can't put up this noise with.", "I can't put up with this noise."]
        ],
        commonMistakesNote: "Check the word order, keep all the particles, and use <em>-ing</em> after a preposition or after <em>give up</em>.",
        memoryTipsTitle: "Memory Tips",
        memoryTips: [
          "Learn phrasal verbs <strong>in context</strong> and in groups by situation.",
          "Many phrasal verbs have <strong>more than one meaning</strong>: <em>take off, turn up, pick up, work out</em>.",
          "Pronoun objects go in the middle of separable phrasal verbs: <em>turn it off</em>."
        ]
      }
    ]
  };

  GRAMMAR_CONTENT.phrasalcommon.practice = [
    {
      id: "phrasal-verbs-quiz",
      short: "Phrasal Verbs Test",
      type: "mc",
      title: "Phrasal Verbs Test",
      instructions: "Choose the correct answer (A, B, C, or D). Ten questions.",
      questions: [
        { text: "What does \"give up\" mean?", options: ["Continue", "Surrender or quit", "Collect", "Discover"], correct: 1, explain: "Give up = rendirse / abandonar." },
        { text: "Please _____ the lights before leaving.", options: ["turn off", "turn them off", "turn off them", "Both A and B"], correct: 3, explain: "Turn off is separable: with a noun both positions work; with a pronoun it must be turn them off." },
        { text: "I really _____ seeing you next week.", options: ["look forward to", "look forward", "look forward for", "look forward at"], correct: 0, explain: "Look forward to + gerund." },
        { text: "She _____ her little brother when her parents work.", options: ["looks up", "looks after", "looks into", "looks over"], correct: 1, explain: "Look after = cuidar." },
        { text: "We have _____ milk. Can you buy some?", options: ["run out", "run out of", "run into", "run over"], correct: 1, explain: "Run out of = quedarse sin." },
        { text: "The plane will _____ at 6:30.", options: ["take off", "take up", "take after", "take in"], correct: 0, explain: "Take off = an airplane leaves the ground." },
        { text: "They _____ a brilliant solution to the problem.", options: ["came across", "came up with", "came over", "came out"], correct: 1, explain: "Come up with = idear." },
        { text: "I _____ an old friend at the supermarket yesterday.", options: ["ran out", "ran over", "ran into", "ran away"], correct: 2, explain: "Run into = encontrarse con alguien por casualidad." },
        { text: "Please _____ your assignment by Friday.", options: ["hand in", "hand out", "hand over", "hand up"], correct: 0, explain: "Hand in = entregar." },
        { text: "He couldn't _____ the loud music any longer.", options: ["put up", "put up with", "put away", "put on"], correct: 1, explain: "Put up with = tolerar." }
      ]
    }
  ];

  GRAMMAR_CONTENT.phrasaldefinition.practice = [
  {
      id: "phrasal-definition-quiz",
      short: "Definition",
      type: "mc",
      title: "Quiz — Phrasal Verbs: Definition",
      instructions: "Choose the correct answer (A, B, C, or D).",
      questions: [
        { text: "A phrasal verb is formed with...", options: ["Verb + Particle", "Noun + Verb", "Adjective + Verb", "Two nouns"], correct: 0, explain: "Verb + Particle (an adverb or a preposition)." },
        { text: "\"Look after\" means...", options: ["mirar", "cuidar", "olvidar", "romper"], correct: 1, explain: "Look after = cuidar." },
        { text: "Which one is a three-word phrasal verb?", options: ["wake up", "turn off", "put up with", "sit down"], correct: 2, explain: "Put up with = verb + two particles." },
        { text: "Which particle often suggests removal, discovery or exhaustion?", options: ["UP", "OUT", "ON", "DOWN"], correct: 1, explain: "OUT: find out, run out, work out, take out." },
        { text: "\"Look at the picture\" is an example of a...", options: ["phrasal verb", "prepositional verb", "phrasal-prepositional verb", "modal verb"], correct: 1, explain: "A prepositional verb takes a preposition that introduces its complement." }
      ]
    }
  ];

  GRAMMAR_CONTENT.phrasalseparable.practice = [
  {
      id: "phrasal-separable-quiz",
      short: "Separable",
      type: "mc",
      title: "Quiz — Separable Phrasal Verbs",
      instructions: "Choose the correct answer (A, B, C, or D).",
      questions: [
        { text: "Choose the correct sentence.", options: ["Pick up it.", "Pick it up.", "Up pick it.", "Pick it to up."], correct: 1, explain: "With a pronoun, the object goes between the verb and the particle." },
        { text: "Which sentence is NOT correct?", options: ["Turn the light off.", "Turn off the light.", "Turn it off.", "Turn off it."], correct: 3, explain: "A pronoun cannot go after the particle of a separable phrasal verb." },
        { text: "I need to fill out this form. → I need to fill _____ out.", options: ["it", "them", "they", "its"], correct: 0, explain: "Form is singular, so the pronoun is it." },
        { text: "Put on your jacket. → Put your jacket _____.", options: ["on", "up", "at", "to"], correct: 0, explain: "Put your jacket on." },
        { text: "I picked up the kids. → I picked _____ up.", options: ["them", "they", "their", "it"], correct: 0, explain: "Kids is plural, so the pronoun is them." }
      ]
    }
  ];

  GRAMMAR_CONTENT.phrasalinseparable.practice = [
  {
      id: "phrasal-inseparable-quiz",
      short: "Inseparable",
      type: "mc",
      title: "Quiz — Inseparable Phrasal Verbs",
      instructions: "Choose the correct answer (A, B, C, or D).",
      questions: [
        { text: "She _____ her coworkers.", options: ["gets along with", "gets with along", "gets along", "gets on with along"], correct: 0, explain: "Get along with is a three-word inseparable phrasal verb." },
        { text: "Choose the correct sentence.", options: ["I ran into her.", "I ran her into.", "I ran into she.", "I into ran her."], correct: 0, explain: "Inseparable: the object goes after the whole phrasal verb." },
        { text: "We need to come up _____ a plan.", options: ["for", "with", "at", "to"], correct: 1, explain: "Come up with = idear." },
        { text: "He looks down _____ people who don't study.", options: ["at", "on", "in", "to"], correct: 1, explain: "Look down on = menospreciar." },
        { text: "Study every day to keep up _____ the class.", options: ["with", "for", "on", "at"], correct: 0, explain: "Keep up with = mantener el ritmo de." }
      ]
    }
  ];

  GRAMMAR_CONTENT.phrasaltransitive.practice = [
  {
      id: "phrasal-transitive-quiz",
      short: "Transitive",
      type: "mc",
      title: "Quiz — Transitive Phrasal Verbs",
      instructions: "Choose the correct answer (A, B, C, or D).",
      questions: [
        { text: "In \"She turned off the computer\", the object is...", options: ["She", "turned off", "the computer", "computer off"], correct: 2, explain: "Turned off what? The computer." },
        { text: "Which phrasal verb needs an object?", options: ["wake up", "sit down", "pick up", "show up"], correct: 2, explain: "Pick up + something or someone." },
        { text: "Choose the correct sentence.", options: ["He gave up smoking.", "He gave up to smoke.", "He gave smoking up to.", "He gave up smoke."], correct: 0, explain: "Give up + gerund." },
        { text: "Which question helps you find the object?", options: ["What? or Whom?", "When?", "Where?", "Why?"], correct: 0, explain: "Ask What? or Whom? after the phrasal verb." },
        { text: "Which sentence has a transitive phrasal verb?", options: ["The plane took off.", "My car broke down.", "Look after the children.", "They grew up."], correct: 2, explain: "Look after needs an object: the children." }
      ]
    }
  ];

  GRAMMAR_CONTENT.phrasalintransitive.practice = [
  {
      id: "phrasal-intransitive-quiz",
      short: "Intransitive",
      type: "mc",
      title: "Quiz — Intransitive Phrasal Verbs",
      instructions: "Choose the correct answer (A, B, C, or D).",
      questions: [
        { text: "Which phrasal verb does not take an object?", options: ["pick up", "break down", "fill out", "look after"], correct: 1, explain: "My car broke down. There is no object." },
        { text: "Choose the correct sentence.", options: ["My car broke down it.", "My car broke down.", "My broke car down.", "Down my car broke."], correct: 1, explain: "Do not add an object after an intransitive phrasal verb." },
        { text: "Please _____. The class is starting.", options: ["sit down", "sit down it", "sit it down", "sit up it"], correct: 0, explain: "Sit down is intransitive." },
        { text: "She _____ at six every morning.", options: ["wakes up", "wakes it up", "wakes up it", "wake it"], correct: 0, explain: "Wake up is intransitive here." },
        { text: "We were late because he didn't _____.", options: ["show up", "show up us", "show it up", "shows up"], correct: 0, explain: "Show up = aparecer, with no object." }
      ]
    }
  ];
