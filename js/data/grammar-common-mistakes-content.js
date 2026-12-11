"use strict";
/* Contenido de gramatica: COMMON GRAMMAR MISTAKES (categoria XII del menu).
   Se registra en GRAMMAR_CONTENT con un slug por tema; cada slug se activa al poner
   data-topic="<slug>" en partials/recursos.html. Usa los mismos campos que los demas
   temas (rules, commonMistakes, memoryTips, practice). Contenido redactado para
   revision del profesor. */

  var CGM_EYEBROW = "Common Grammar Mistakes";

  /* ============ FALSE FRIENDS ============ */
  GRAMMAR_CONTENT["false-friends"] = {
    label: "False Friends",
    eyebrowPrefix: CGM_EYEBROW,
    definitionTitle: "What Are False Friends?",
    definition: "False friends are English words that look or sound like a Spanish word but have a <strong>different meaning</strong>. They cause some of the most common mistakes for Spanish speakers.",
    definitionExamples: ["<strong>actually</strong> ≠ actualmente", "<strong>library</strong> ≠ librería", "<strong>embarrassed</strong> ≠ embarazada"],
    modules: [{
      title: "Watch Out for These Words",
      objectives: ["Recognize the most common English–Spanish false friends.", "Choose the correct English word for the Spanish meaning."],
      rules: [
        { number: 1, title: "Same Look, Different Meaning", desc: "These English words resemble Spanish words, but they do not mean the same thing.",
          tableHead: ["English word", "Looks like", "Real meaning"],
          table: [["actually", "actualmente", "in fact, really"], ["embarrassed", "embarazada", "ashamed, uncomfortable"], ["library", "librería", "a place to borrow books"], ["assist", "asistir", "to help"], ["sensible", "sensible", "practical, reasonable"], ["carpet", "carpeta", "a rug on the floor"], ["realize", "realizar", "to understand suddenly"], ["fabric", "fábrica", "cloth, material"]],
          examples: ["<strong>Actually</strong>, I don't like coffee. <em>(= in fact)</em>", "She was <strong>embarrassed</strong> when she forgot his name."] },
        { number: 2, title: "How to Say the Spanish Meaning", desc: "When you want to say the Spanish word, use these English words instead.",
          tableHead: ["Spanish", "Correct English"],
          table: [["actualmente", "currently, nowadays"], ["embarazada", "pregnant"], ["librería", "bookstore"], ["asistir (a clase)", "to attend"], ["sensible", "sensitive"], ["carpeta", "folder"], ["realizar", "to do, to carry out"], ["fábrica", "factory"]],
          examples: ["<strong>Currently</strong>, I live in Mexico City.", "I <strong>attend</strong> English class on Mondays."],
          tip: "If an English word looks too easy because it is almost the same in Spanish, check a dictionary before you use it." }
      ],
      commonMistakes: [["I went to the library to buy a book.", "I went to the bookstore to buy a book."], ["I assisted the class yesterday.", "I attended the class yesterday."], ["He is very sensible. (= sensitive)", "He is very sensitive."], ["I saved it in a carpet.", "I saved it in a folder."], ["Actually I live in Toluca. (= currently)", "Currently I live in Toluca."], ["She is embarrassed. (= pregnant)", "She is pregnant."]],
      memoryTips: ["<strong>Library</strong> = borrow books. <strong>Bookstore</strong> = buy books.", "<strong>Attend</strong> = go to an event or class. <strong>Assist</strong> = help.", "<strong>Actually</strong> adds a surprise; it does not mean “now”.", "<strong>Pregnant</strong> is the word for embarazada."]
    }],
    practice: [{
      id: "false-friends-quiz-1", short: "False Friends", type: "mc", title: "Quiz 1 — Choose the Right Word",
      instructions: "Choose the correct answer for each question.",
      questions: [
        { text: "How do you say “Estoy embarazada” in English?", options: ["I am embarrassed.", "I am pregnant.", "I am sensitive."], correct: 1 },
        { text: "Where can you buy books?", options: ["At a library", "At a bookstore", "At a carpet"], correct: 1 },
        { text: "Which sentence means “Asisto a clase todos los días”?", options: ["I assist class every day.", "I attend class every day.", "I assistance class every day."], correct: 1 },
        { text: "“Actualmente vivo en Puebla” is…", options: ["Actually I live in Puebla.", "Currently I live in Puebla.", "Actual I live in Puebla."], correct: 1 },
        { text: "Where do you save files on a computer?", options: ["In a folder", "In a carpet", "In a fabric"], correct: 0 }
      ]
    }]
  };

  /* ============ SPANISH INTERFERENCE ============ */
  GRAMMAR_CONTENT["spanish-interference"] = {
    label: "Spanish Interference",
    eyebrowPrefix: CGM_EYEBROW,
    definitionTitle: "What Is Spanish Interference?",
    definition: "Spanish interference happens when we apply Spanish grammar to English. Some Spanish patterns simply do not work in English, so learning them helps you avoid mistakes.",
    definitionExamples: ["<strong>It</strong> is raining", "a <strong>red</strong> car", "I <strong>am</strong> 20 years old"],
    modules: [{
      title: "Four Spanish Habits to Change",
      objectives: ["Use a subject in every English sentence.", "Put adjectives before the noun, in singular form.", "Use be, not have, for age and feelings."],
      rules: [
        { number: 1, title: "Always Use a Subject", desc: "In Spanish the subject can be omitted. In English, almost every sentence needs a subject, even <strong>it</strong>.", examples: ["<strong>It</strong> is raining. <em>(not: Is raining)</em>", "<strong>I</strong> am tired. <em>(not: Am tired)</em>"] },
        { number: 2, title: "Adjective + Noun, Never Plural", desc: "Adjectives go <strong>before</strong> the noun and never take -s.", examples: ["a <strong>red</strong> car <em>(not: a car red)</em>", "<strong>red</strong> cars <em>(not: reds cars)</em>"] },
        { number: 3, title: "Age and Feelings Use “Be”", desc: "Spanish uses <em>tener</em>; English uses <strong>to be</strong>.", examples: ["I <strong>am</strong> 20 years old. <em>(not: I have 20 years)</em>", "I <strong>am</strong> hungry. <em>(not: I have hungry)</em>"] },
        { number: 4, title: "Use My/Your for Body and Clothes", desc: "English uses a possessive adjective, not “the”.", examples: ["I washed <strong>my</strong> hands. <em>(not: the hands)</em>", "She put on <strong>her</strong> jacket."] }
      ],
      commonMistakes: [["Is cold today.", "It is cold today."], ["Am a student.", "I am a student."], ["I have a car blue.", "I have a blue car."], ["I have 19 years.", "I am 19 years old."], ["I have cold.", "I am cold."], ["He brushed the teeth.", "He brushed his teeth."]],
      memoryTips: ["No subject? Add <strong>I, he, she, it, we, they</strong>.", "<strong>Adjective first, noun second.</strong>", "<strong>Age = be.</strong> Feelings = be.", "Body and clothes: <strong>my, your, his, her</strong>."]
    }],
    practice: [{
      id: "spanish-interference-quiz-1", short: "Spanish Interference", type: "mc", title: "Quiz 1 — Find the Correct Sentence",
      instructions: "Choose the correct answer for each question.",
      questions: [
        { text: "Which sentence is correct?", options: ["Is raining.", "It is raining.", "Raining is."], correct: 1 },
        { text: "Which sentence is correct?", options: ["She has a dress green.", "She has a green dress.", "She has a greens dress."], correct: 1 },
        { text: "How do you say “Tengo 25 años”?", options: ["I have 25 years.", "I am 25 years old.", "I am 25 years."], correct: 1 },
        { text: "Which sentence is correct?", options: ["I have thirsty.", "I am thirsty.", "I has thirsty."], correct: 1 },
        { text: "Which sentence is correct?", options: ["She washed the face.", "She washed her face.", "She washed face."], correct: 1 }
      ]
    }]
  };

  /* ============ SUBJECT-VERB AGREEMENT ============ */
  GRAMMAR_CONTENT["subject-verb-agreement"] = {
    label: "Subject-Verb Agreement",
    eyebrowPrefix: CGM_EYEBROW,
    definitionTitle: "What Is Subject-Verb Agreement?",
    definition: "The verb must <strong>agree</strong> with its subject: a singular subject takes a singular verb, and a plural subject takes a plural verb.",
    definitionExamples: ["She <strong>works</strong>", "Everyone <strong>is</strong>", "The people <strong>are</strong>"],
    modules: [{
      title: "Making the Verb Agree",
      objectives: ["Add -s to the verb with he, she, and it in the present simple.", "Recognize nouns and pronouns that are singular or plural in English."],
      rules: [
        { number: 1, title: "He / She / It + Verb-s", desc: "In the present simple, add <strong>-s</strong> (or -es) to the verb with a third-person singular subject.", examples: ["She <strong>works</strong> in a bank.", "My brother <strong>watches</strong> TV."] },
        { number: 2, title: "Everyone, Someone, Nobody = Singular", desc: "Indefinite pronouns ending in -one, -body, and -thing take a <strong>singular</strong> verb.", examples: ["Everyone <strong>is</strong> ready.", "Nobody <strong>knows</strong> the answer."] },
        { number: 3, title: "People, Children, Police = Plural", desc: "These nouns have no -s, but they take a <strong>plural</strong> verb.", examples: ["The people <strong>are</strong> friendly.", "The children <strong>play</strong> outside."] },
        { number: 4, title: "News, Information, Furniture = Singular", desc: "Uncountable nouns take a <strong>singular</strong> verb.", examples: ["The news <strong>is</strong> good.", "The information <strong>is</strong> useful."], tip: "With there is / there are, the verb agrees with the noun after it: <strong>There are</strong> two chairs." }
      ],
      commonMistakes: [["She work in a bank.", "She works in a bank."], ["Everyone are ready.", "Everyone is ready."], ["The people is angry.", "The people are angry."], ["The news are bad.", "The news is bad."], ["There is two chairs.", "There are two chairs."], ["My friends is nice.", "My friends are nice."]],
      memoryTips: ["<strong>He, she, it</strong> → verb + s.", "<strong>Every-, some-, no-</strong> + one/body/thing → singular.", "<strong>People, children, police</strong> → plural.", "<strong>News, information, furniture</strong> → singular."]
    }],
    practice: [{
      id: "subject-verb-agreement-quiz-1", short: "Agreement", type: "mc", title: "Quiz 1 — Choose the Correct Verb",
      instructions: "Choose the correct answer for each question.",
      questions: [
        { text: "My sister ___ English every day.", options: ["study", "studies", "studys"], correct: 1 },
        { text: "Everybody ___ here.", options: ["is", "are", "be"], correct: 0 },
        { text: "The police ___ at the door.", options: ["is", "are", "was"], correct: 1 },
        { text: "The news ___ very interesting.", options: ["are", "is", "were"], correct: 1 },
        { text: "There ___ three books on the table.", options: ["is", "are", "be"], correct: 1 }
      ]
    }]
  };

  /* ============ ARTICLES, COUNTABLE NOUNS AND QUANTIFIERS ============ */
  GRAMMAR_CONTENT["cgm-articles"] = {
    label: "Articles",
    eyebrowPrefix: CGM_EYEBROW,
    definitionTitle: "Articles, Countable Nouns and Quantifiers",
    definition: "Many mistakes with <strong>a, an, the</strong> and with words like <strong>much</strong> and <strong>many</strong> happen because Spanish and English handle nouns differently. This topic shows the three most common problems.",
    definitionExamples: ["She is <strong>a</strong> teacher", "some <strong>information</strong>", "<strong>fewer</strong> people"],
    modules: [
      {
        title: "Incorrect Use of Articles (a, an, the)",
        objectives: ["Use a or an before a singular, countable noun.", "Choose a or an by pronunciation, not by spelling.", "Know when to use the and when to use no article."],
        rules: [
          { number: 1, title: "A Singular Noun Needs an Article", desc: "A singular countable noun usually needs <strong>a</strong>, <strong>an</strong> or <strong>the</strong>. This is very important with jobs.",
            examples: ["She is <strong>a</strong> teacher. <em>(not: She is teacher.)</em>", "He is <strong>an</strong> engineer."] },
          { number: 2, title: "A or An? Listen to the Sound", desc: "Use <strong>a</strong> before a consonant <em>sound</em> and <strong>an</strong> before a vowel <em>sound</em>. The choice depends on pronunciation, not spelling.",
            tableHead: ["Word", "Article", "Why"],
            table: [["university", "a university", "starts with the sound /j/"], ["hour", "an hour", "the h is silent"], ["engineer", "an engineer", "starts with a vowel sound"], ["book", "a book", "starts with a consonant sound"]] },
          { number: 3, title: "The = Something Specific", desc: "Use <strong>the</strong> for something specific or identifiable.", examples: ["<strong>The</strong> book on the table is mine."] },
          { number: 4, title: "No Article for General Plural and Uncountable Nouns", desc: "When you talk about things in general, do not normally use an article with plural or uncountable nouns.", examples: ["Dogs are friendly animals.", "Water is essential for life."] }
        ],
        commonMistakes: [["She is teacher.", "She is a teacher."], ["He is a engineer.", "He is an engineer."], ["I study in a hour.", "I study for an hour."], ["The dogs are friendly. (in general)", "Dogs are friendly."]],
        memoryTips: ["<strong>Singular job</strong> = a / an before it.", "<strong>Sound, not spelling</strong>: a university, an hour.", "<strong>The</strong> = both people know which one.", "<strong>In general</strong> with plural or uncountable = no article."]
      },
      {
        title: "Countable and Uncountable Nouns",
        objectives: ["Recognize common uncountable nouns that never take -s.", "Use pieces of, items of to count them."],
        rules: [
          { number: 1, title: "Uncountable Nouns Do Not Take -s", desc: "Certain English nouns are <strong>uncountable</strong>. They do not normally take a plural ending, even if their Spanish translation is plural.",
            tableHead: ["Incorrect", "Correct"],
            table: [["Advices", "Advice"], ["Furnitures", "Furniture"], ["Homeworks", "Homework"], ["Equipments", "Equipment"], ["Informations", "Information"], ["Researches (general meaning)", "Research"]],
            examples: ["I need some <strong>information</strong>. <em>(not: informations)</em>"] },
          { number: 2, title: "How to Count Them", desc: "Use an expression such as <strong>a piece of</strong> or <strong>an item of</strong> to express quantity.", examples: ["A <strong>piece of</strong> advice.", "Two <strong>pieces of</strong> information.", "Three <strong>items of</strong> equipment."] }
        ],
        commonMistakes: [["I need some informations.", "I need some information."], ["She gave me an advice.", "She gave me some advice."], ["I have a good news.", "I have good news."], ["I did my homeworks.", "I did my homework."]],
        memoryTips: ["<strong>Advice, information, furniture, homework, equipment</strong> = no -s.", "No <strong>a / an</strong> before them: use <strong>some</strong> or <strong>a piece of</strong>."]
      },
      {
        title: "Much, Many, Few, Little, Fewer and Less",
        objectives: ["Match many / few / fewer with countable nouns.", "Match much / little / less with uncountable nouns."],
        rules: [
          { number: 1, title: "Countable or Uncountable?", desc: "The quantifier must match the type of noun.",
            tableHead: ["Incorrect", "Correct"],
            table: [["Much students", "Many students"], ["Many money", "Much money"], ["Few water", "Little water"], ["Less people", "Fewer people"]] },
          { number: 2, title: "The Rule", desc: "Use the pairs below.",
            tableHead: ["Word", "Use with", "Example"],
            table: [["many / few", "countable plural nouns", "How many books do you have?"], ["much / little", "uncountable nouns", "How much time do we need?"], ["fewer", "countable quantities", "There are fewer cars today."], ["less", "uncountable quantities", "We have less money this month."]] }
        ],
        commonMistakes: [["Much students came.", "Many students came."], ["I don't have many money.", "I don't have much money."], ["There is few water.", "There is little water."], ["I have less friends.", "I have fewer friends."]],
        memoryTips: ["<strong>Many / few / fewer</strong> → things you can count.", "<strong>Much / little / less</strong> → things you cannot count."]
      }
    ],
    practice: [
      {
        id: "cgm-articles-quiz-1", short: "A / An / The", type: "mc", title: "Quiz 1 — Choose the Right Article",
        instructions: "Choose the correct answer for each question.",
        questions: [
          { text: "She is ___ teacher.", options: ["a", "an", "—"], correct: 0 },
          { text: "He is ___ engineer.", options: ["a", "an", "the"], correct: 1 },
          { text: "I study at ___ university.", options: ["a", "an", "the"], correct: 0 },
          { text: "I will be back in ___ hour.", options: ["a", "an", "the"], correct: 1 },
          { text: "Choose the correct sentence (talking about dogs in general).", options: ["The dogs are friendly animals.", "Dogs are friendly animals.", "A dogs are friendly animals."], correct: 1 }
        ]
      },
      {
        id: "cgm-articles-quiz-2", short: "Quantifiers", type: "mc", title: "Quiz 2 — Countable, Uncountable and Quantifiers",
        instructions: "Choose the correct answer for each question.",
        questions: [
          { text: "Which sentence is correct?", options: ["I need some informations.", "I need some information.", "I need an information."], correct: 1 },
          { text: "She gave me two pieces of ___.", options: ["advices", "advice", "an advice"], correct: 1 },
          { text: "How ___ students are in your class?", options: ["much", "little", "many"], correct: 2 },
          { text: "We have ___ money this month.", options: ["fewer", "many", "less"], correct: 2 },
          { text: "There are ___ cars today.", options: ["less", "fewer", "much"], correct: 1 }
        ]
      }
    ]
  };

  /* ============ PREPOSITIONS ============ */
  GRAMMAR_CONTENT["cgm-prepositions"] = {
    label: "Prepositions",
    eyebrowPrefix: CGM_EYEBROW,
    definitionTitle: "Prepositions: Learn Complete Expressions",
    definition: "Prepositions are often decided by <strong>fixed combinations</strong>. Translating word for word from Spanish usually gives the wrong preposition, so study them as complete expressions.",
    definitionExamples: ["interested <strong>in</strong>", "married <strong>to</strong>", "for <strong>five years</strong>"],
    modules: [
      {
        title: "Common Preposition Combinations",
        objectives: ["Use the correct preposition after common adjectives and verbs.", "Recognize verbs that do not take a preposition in English."],
        rules: [
          { number: 1, title: "Fixed Combinations", desc: "Learn the whole expression, not only the preposition.",
            tableHead: ["Incorrect", "Correct"],
            table: [["Interested on", "Interested in"], ["Married with", "Married to"], ["Depend of", "Depend on"], ["Good in mathematics", "Good at mathematics"], ["Listen music", "Listen to music"], ["Explain me", "Explain to me"], ["Arrive to home", "Arrive home"], ["Discuss about something", "Discuss something"]],
            examples: ["I am interested <strong>in</strong> psychology.", "It depends <strong>on</strong> the weather."],
            tip: "Do not translate word for word. Learn each verb or adjective together with its preposition." }
        ],
        commonMistakes: [["I am interested on psychology.", "I am interested in psychology."], ["He is married with Ana.", "He is married to Ana."], ["I am good in English.", "I am good at English."], ["We discussed about the issue.", "We discussed the issue."], ["I went to home.", "I went home."], ["He explained me the problem.", "He explained the problem to me."]],
        memoryTips: ["<strong>Interested in, good at, married to, depend on.</strong>", "<strong>Listen to</strong> music, but <strong>discuss</strong> and <strong>arrive home</strong> need no extra word."]
      },
      {
        title: "Since and For",
        objectives: ["Use since with a starting point.", "Use for with a duration."],
        rules: [
          { number: 1, title: "Since = Starting Point, For = Duration", desc: "Both are common with the present perfect.",
            tableHead: ["Word", "Use", "Examples"],
            table: [["since", "starting point", "since 2021 · since Monday"], ["for", "duration", "for three months · for ten years"]],
            examples: ["I have lived here <strong>for</strong> five years. <em>(not: since five years)</em>", "I have worked here <strong>since</strong> 2020."] }
        ],
        commonMistakes: [["I have lived here since five years.", "I have lived here for five years."], ["I am here since Monday.", "I have been here since Monday."], ["I live here since 2020.", "I have lived here since 2020."]],
        memoryTips: ["<strong>Since</strong> = a point in time (2021, Monday).", "<strong>For</strong> = an amount of time (five years)."]
      }
    ],
    practice: [
      {
        id: "cgm-prepositions-quiz-1", short: "Fixed Combos", type: "mc", title: "Quiz 1 — Fixed Combinations",
        instructions: "Choose the correct answer for each question.",
        questions: [
          { text: "I am interested ___ psychology.", options: ["on", "in", "at"], correct: 1 },
          { text: "She is married ___ a doctor.", options: ["with", "to", "of"], correct: 1 },
          { text: "It depends ___ the weather.", options: ["on", "of", "from"], correct: 0 },
          { text: "I am good ___ mathematics.", options: ["in", "on", "at"], correct: 2 },
          { text: "Which sentence is correct?", options: ["Explain me the rule.", "Explain the rule to me.", "Explain at me the rule."], correct: 1 }
        ]
      },
      {
        id: "cgm-prepositions-quiz-2", short: "Since / For", type: "mc", title: "Quiz 2 — Since, For and Verbs Without Prepositions",
        instructions: "Choose the correct answer for each question.",
        questions: [
          { text: "I have lived here ___ five years.", options: ["since", "for", "from"], correct: 1 },
          { text: "She has worked here ___ 2019.", options: ["since", "for", "during"], correct: 0 },
          { text: "We have been friends ___ Monday.", options: ["in", "for", "since"], correct: 2 },
          { text: "Which sentence is correct?", options: ["I arrived home late.", "I arrived to home late.", "I arrived at to home late."], correct: 0 },
          { text: "Which sentence is correct?", options: ["We discussed about the plan.", "We discussed of the plan.", "We discussed the plan."], correct: 2 }
        ]
      }
    ]
  };

  /* ============ WORD ORDER (COMMON MISTAKES) ============ */
  GRAMMAR_CONTENT["cgm-word-order"] = {
    label: "Word Order",
    eyebrowPrefix: CGM_EYEBROW,
    definitionTitle: "Word Order Mistakes",
    definition: "English has a fairly fixed order: <strong>Subject + Verb + Object + Place + Time</strong>. Spanish is more flexible, so learners often move words to the wrong position, especially in questions.",
    definitionExamples: ["I go to university <strong>every day</strong>", "<strong>Where do you</strong> live?", "where <strong>the bank is</strong>"],
    modules: [
      {
        title: "Basic Sentence Order",
        objectives: ["Follow Subject + Verb + Object + Place + Time.", "Place adverbs such as always and very much correctly."],
        rules: [
          { number: 1, title: "Typical English Sentence Structure", desc: "Put the parts of the sentence in this order.",
            structure: "Subject + Verb + Object + Place + Time",
            examples: ["She studies English <strong>at home</strong> <strong>every evening</strong>.", "I go to university <strong>every day</strong>. <em>(not: I every day go to university.)</em>"] },
          { number: 2, title: "Other Common Mistakes", desc: "Adverbs also have a fixed place.",
            tableHead: ["Incorrect", "Correct"],
            table: [["I like very much pizza.", "I like pizza very much."], ["He always is late.", "He is always late."], ["She speaks English very good.", "She speaks English very well."]],
            tip: "Frequency adverbs (always, never) go <strong>after</strong> the verb be but <strong>before</strong> other main verbs." }
        ],
        commonMistakes: [["I every day go to university.", "I go to university every day."], ["I like very much pizza.", "I like pizza very much."], ["He always is late.", "He is always late."], ["She speaks English very good.", "She speaks English very well."]],
        memoryTips: ["<strong>S + V + O + Place + Time.</strong>", "Do not put an adverb between the verb and its object.", "<strong>Be + always</strong>, but <strong>always + other verbs</strong>."]
      },
      {
        title: "Questions",
        objectives: ["Use do, does or did in present and past simple questions.", "Invert the subject and verb with be and modal verbs."],
        rules: [
          { number: 1, title: "Use Do, Does or Did", desc: "Present simple and past simple questions generally need an auxiliary verb: <strong>do</strong>, <strong>does</strong> or <strong>did</strong>.",
            tableHead: ["Incorrect", "Correct"],
            table: [["Where you live?", "Where do you live?"], ["What you want?", "What do you want?"], ["Where she works?", "Where does she work?"], ["Why he left?", "Why did he leave?"]],
            tip: "After do, does or did, the main verb goes back to the base form: <strong>Why did he leave?</strong> (not: left)." },
          { number: 2, title: "Exception: Be and Modal Verbs", desc: "With the verb <strong>be</strong> and with modal verbs, we normally invert the subject and the verb. We do not use do.", examples: ["Are you happy?", "Can you swim?", "Where is she?"] }
        ],
        commonMistakes: [["Where you live?", "Where do you live?"], ["Where she works?", "Where does she work?"], ["Why he left?", "Why did he leave?"], ["Do you can swim?", "Can you swim?"]],
        memoryTips: ["<strong>Question word + do/does/did + subject + base verb.</strong>", "<strong>Be</strong> and <strong>can, must, should</strong>: just swap subject and verb."]
      },
      {
        title: "Indirect Questions",
        objectives: ["Use statement word order inside an indirect question."],
        rules: [
          { number: 1, title: "Indirect Questions Use Statement Order", desc: "After phrases like <em>Could you tell me…</em> or <em>Do you know…</em>, the order is the same as in a normal sentence: subject + verb. Do not use do, does or did.",
            tableHead: ["Incorrect", "Correct"],
            table: [["Could you tell me where is the bank?", "Could you tell me where the bank is?"], ["Do you know where does he live?", "Do you know where he lives?"], ["Can you tell me what time is it?", "Can you tell me what time it is?"]] }
        ],
        commonMistakes: [["Could you tell me where is the bank?", "Could you tell me where the bank is?"], ["Do you know where does he live?", "Do you know where he lives?"], ["Can you tell me what time is it?", "Can you tell me what time it is?"]],
        memoryTips: ["Direct question: <strong>Where is the bank?</strong>", "Indirect question: <strong>…where the bank is.</strong> (a statement)"]
      }
    ],
    practice: [
      {
        id: "cgm-word-order-quiz-1", short: "Sentence Order", type: "mc", title: "Quiz 1 — Sentence Order",
        instructions: "Choose the correct answer for each question.",
        questions: [
          { text: "Which sentence is correct?", options: ["I every day go to university.", "I go to university every day.", "I go every day to university."], correct: 1 },
          { text: "Which sentence is correct?", options: ["He always is late.", "Always he is late.", "He is always late."], correct: 2 },
          { text: "Which sentence is correct?", options: ["I like very much pizza.", "I like pizza very much.", "Pizza like I very much."], correct: 1 },
          { text: "Which sentence is correct?", options: ["She speaks English very good.", "She speaks very well English.", "She speaks English very well."], correct: 2 },
          { text: "Which sentence is correct?", options: ["She studies English at home every evening.", "She studies at home English every evening.", "She every evening studies English at home."], correct: 0 }
        ]
      },
      {
        id: "cgm-word-order-quiz-2", short: "Questions", type: "mc", title: "Quiz 2 — Questions and Indirect Questions",
        instructions: "Choose the correct answer for each question.",
        questions: [
          { text: "Which question is correct?", options: ["Where you live?", "Where do you live?", "Where does you live?"], correct: 1 },
          { text: "Which question is correct?", options: ["Where she works?", "Where works she?", "Where does she work?"], correct: 2 },
          { text: "Which question is correct?", options: ["Why did he leave?", "Why he left?", "Why did he left?"], correct: 0 },
          { text: "Could you tell me ___?", options: ["where is the bank", "where the bank is", "where does the bank be"], correct: 1 },
          { text: "Do you know ___?", options: ["where does he live", "where lives he", "where he lives"], correct: 2 }
        ]
      }
    ]
  };

  /* ============ VERB FORMS ============ */
  GRAMMAR_CONTENT["cgm-verb-forms"] = {
    label: "Verb Forms",
    eyebrowPrefix: CGM_EYEBROW,
    definitionTitle: "Verb Form Mistakes",
    definition: "Learners often choose the wrong <strong>tense</strong>, add <strong>to</strong> after a modal, or mix gerunds and infinitives. This topic reviews the verb mistakes that appear most often.",
    definitionExamples: ["Yesterday I <strong>went</strong>", "She can <strong>swim</strong>", "I enjoy <strong>reading</strong>"],
    modules: [
      {
        title: "Verb Tenses",
        objectives: ["Use the past simple for finished past actions.", "Tell present simple (habits) from present continuous (now).", "Use the present perfect with since and for."],
        rules: [
          { number: 1, title: "Past Simple for Completed Past Actions", desc: "Use the <strong>past simple</strong> for completed actions in the past, especially with a finished time such as <em>yesterday</em>.",
            tableHead: ["Incorrect", "Correct"],
            table: [["Yesterday, I go to school.", "Yesterday, I went to school."], ["I have seen him yesterday.", "I saw him yesterday."], ["She is work now.", "She is working now."], ["I live here since 2020.", "I have lived here since 2020."]] },
          { number: 2, title: "Present Simple or Present Continuous?", desc: "<strong>Present simple</strong>: habits, routines, facts. <strong>Present continuous</strong>: actions happening now or temporary situations.",
            examples: ["She <strong>works</strong> at a bank. <em>(regular job)</em>", "She <strong>is working</strong> right now. <em>(in progress)</em>", "I <strong>study</strong> English every day. <em>(regular habit)</em>"],
            tip: "“I am studying English every day” can be correct if you want to emphasize a temporary routine or a current period, but for a regular habit use the present simple." }
        ],
        commonMistakes: [["Yesterday, I go to school.", "Yesterday, I went to school."], ["I have seen him yesterday.", "I saw him yesterday."], ["She is work now.", "She is working now."], ["I am studying English every day.", "I study English every day."]],
        memoryTips: ["<strong>Yesterday / last week</strong> → past simple.", "<strong>Every day, always</strong> → present simple.", "<strong>Now, right now</strong> → present continuous.", "<strong>Since / for</strong> → present perfect."]
      },
      {
        title: "Modal Verbs",
        objectives: ["Use the base form after a modal verb.", "Remember the exceptions: ought to and have to."],
        rules: [
          { number: 1, title: "Modal + Base Verb, Without To", desc: "Modal verbs are followed by the <strong>base form</strong> of the main verb, without <strong>to</strong>.",
            tableHead: ["Incorrect", "Correct"],
            table: [["She can to swim.", "She can swim."], ["He must studies.", "He must study."], ["They should to leave.", "They should leave."], ["I might went.", "I might go."], ["She could speaks.", "She could speak."]],
            tip: "Exception: <strong>ought to</strong> and <strong>have to</strong> contain to. <em>You ought to apologize. I have to work.</em>" }
        ],
        commonMistakes: [["She can to swim.", "She can swim."], ["He must studies.", "He must study."], ["I might went.", "I might go."], ["I can to help you.", "I can help you."]],
        memoryTips: ["<strong>Can, could, must, should, might</strong> + base verb. No to, no -s, no -ed."]
      },
      {
        title: "Conditionals",
        objectives: ["Build the first, second and third conditionals correctly."],
        rules: [
          { number: 1, title: "First Conditional: No Will in the If-Clause", desc: "In ordinary first conditional sentences, use the <strong>present simple</strong> in the if-clause and <strong>will + base verb</strong> in the main clause.",
            structure: "If + present simple, will + base verb",
            examples: ["If it <strong>rains</strong>, I <strong>will stay</strong> home. <em>(not: If it will rain)</em>"] },
          { number: 2, title: "Second and Third Conditionals", desc: "Do not use <em>would</em> in the if-clause.",
            tableHead: ["Incorrect", "Correct"],
            table: [["If I would have money, I would travel.", "If I had money, I would travel."], ["If I had studied, I would pass.", "If I had studied, I would have passed."]] }
        ],
        commonMistakes: [["If it will rain, I will stay home.", "If it rains, I will stay home."], ["If I would have money, I would travel.", "If I had money, I would travel."], ["If I will see him, I'll call you.", "If I see him, I'll call you."]],
        memoryTips: ["<strong>If + will</strong> and <strong>if + would</strong> are almost always wrong.", "Third conditional: <strong>had + past participle … would have + past participle</strong>."]
      },
      {
        title: "Gerunds and Infinitives",
        objectives: ["Use a gerund after enjoy, avoid and finish.", "Use an infinitive after decide, want and hope."],
        rules: [
          { number: 1, title: "Verb Patterns", desc: "Some verbs are followed by the <strong>-ing</strong> form, and others by <strong>to + base verb</strong>.",
            tableHead: ["Verb", "Correct pattern"],
            table: [["Enjoy", "Enjoy + gerund"], ["Avoid", "Avoid + gerund"], ["Finish", "Finish + gerund"], ["Decide", "Decide + infinitive"], ["Want", "Want + infinitive"], ["Hope", "Hope + infinitive"]],
            examples: ["I avoid <strong>driving</strong> at night.", "She decided <strong>to study</strong> abroad.", "We hope <strong>to see</strong> you soon."] }
        ],
        commonMistakes: [["I enjoy to read.", "I enjoy reading."], ["I look forward to see you.", "I look forward to seeing you."], ["I want that you come.", "I want you to come."], ["She decided studying abroad.", "She decided to study abroad."]],
        memoryTips: ["<strong>Enjoy, avoid, finish</strong> + -ing.", "<strong>Decide, want, hope</strong> + to + verb.", "<strong>Look forward to</strong> + -ing (here <em>to</em> is a preposition)."]
      },
      {
        title: "The Passive Voice",
        objectives: ["Build the passive with be + past participle."],
        rules: [
          { number: 1, title: "Be + Past Participle", desc: "The passive voice requires the right form of <strong>be</strong> plus the <strong>past participle</strong>.",
            tableHead: ["Incorrect", "Correct"],
            table: [["The project was complete yesterday.", "The project was completed yesterday."], ["The letter was wrote.", "The letter was written."], ["The building is construct.", "The building is constructed."], ["The homework has finished.", "The homework has been finished."]] }
        ],
        commonMistakes: [["The project was complete yesterday.", "The project was completed yesterday."], ["The letter was wrote.", "The letter was written."], ["The building is construct.", "The building is constructed."]],
        memoryTips: ["Passive = <strong>be + past participle</strong>. Check both parts.", "Present perfect passive: <strong>has / have been + participle</strong>."]
      },
      {
        title: "Say / Tell, Make / Do and Borrow / Lend",
        objectives: ["Choose between say and tell.", "Choose between make and do.", "Tell borrow from lend."],
        rules: [
          { number: 1, title: "Say or Tell?", desc: "<strong>Say</strong> something (to someone). <strong>Tell</strong> someone something, or tell someone to do something.",
            tableHead: ["Incorrect", "Correct"],
            table: [["She told that she was tired.", "She said that she was tired."], ["He said me the truth.", "He told me the truth."], ["I told to him hello.", "I said hello to him."]],
            examples: ["She <strong>told</strong> me to wait.", "He <strong>said</strong> he was busy.", "They <strong>told</strong> us the news."] },
          { number: 2, title: "Make or Do?", desc: "<strong>Make</strong> is usually for creating, producing or causing something. <strong>Do</strong> is usually for tasks, activities and work.",
            tableHead: ["MAKE", "DO"],
            table: [["make a decision", "do homework"], ["make a mistake", "do exercise"], ["make dinner", "do the dishes"], ["make progress", "do your best"]],
            examples: ["I <strong>made</strong> a mistake. <em>(not: I did a mistake.)</em>"] },
          { number: 3, title: "Borrow or Lend?", desc: "<strong>Borrow</strong> = receive something temporarily. <strong>Lend</strong> = give something temporarily.",
            examples: ["Can you <strong>lend</strong> me your pen? <em>(not: borrow me)</em>", "Can I <strong>borrow</strong> your pen?"] }
        ],
        commonMistakes: [["He said me the truth.", "He told me the truth."], ["I did a mistake.", "I made a mistake."], ["I made my homework.", "I did my homework."], ["Can you borrow me your pen?", "Can you lend me your pen?"]],
        memoryTips: ["<strong>Tell + person</strong>: tell me, tell us. <strong>Say</strong> goes straight to the words.", "<strong>Make</strong> = create. <strong>Do</strong> = perform a task.", "<strong>Lend</strong> = I give. <strong>Borrow</strong> = I take."]
      }
    ],
    practice: [
      {
        id: "cgm-verb-forms-quiz-1", short: "Tenses & Modals", type: "mc", title: "Quiz 1 — Tenses and Modal Verbs",
        instructions: "Choose the correct answer for each question.",
        questions: [
          { text: "Yesterday, I ___ to school.", options: ["go", "went", "gone"], correct: 1 },
          { text: "I ___ him yesterday.", options: ["saw", "have seen", "see"], correct: 0 },
          { text: "She ___ right now.", options: ["works", "is work", "is working"], correct: 2 },
          { text: "I ___ English every day. (habit)", options: ["am studying", "study", "studies"], correct: 1 },
          { text: "She can ___.", options: ["swims", "to swim", "swim"], correct: 2 },
          { text: "I ___ here since 2020.", options: ["live", "have lived", "lived"], correct: 1 }
        ]
      },
      {
        id: "cgm-verb-forms-quiz-2", short: "Conditionals & More", type: "mc", title: "Quiz 2 — Conditionals, Gerunds, Infinitives and Passive",
        instructions: "Choose the correct answer for each question.",
        questions: [
          { text: "If it ___ tomorrow, I will stay home.", options: ["will rain", "rains", "would rain"], correct: 1 },
          { text: "If I ___ money, I would travel.", options: ["will have", "would have", "had"], correct: 2 },
          { text: "I enjoy ___.", options: ["to read", "read", "reading"], correct: 2 },
          { text: "She decided ___ abroad.", options: ["to study", "studying", "study"], correct: 0 },
          { text: "The letter was ___.", options: ["wrote", "written", "write"], correct: 1 },
          { text: "The project was ___ yesterday.", options: ["completed", "complete", "completing"], correct: 0 }
        ]
      },
      {
        id: "cgm-verb-forms-quiz-3", short: "Verb Pairs", type: "mc", title: "Quiz 3 — Say / Tell, Make / Do, Borrow / Lend",
        instructions: "Choose the correct answer for each question.",
        questions: [
          { text: "He ___ me the truth.", options: ["told", "said", "spoke"], correct: 0 },
          { text: "She ___ that she was tired.", options: ["told", "said", "telled"], correct: 1 },
          { text: "I ___ a mistake.", options: ["made", "did", "maked"], correct: 0 },
          { text: "I need to ___ my homework.", options: ["make", "do", "made"], correct: 1 },
          { text: "Can you ___ me your pen?", options: ["borrow", "lent", "lend"], correct: 2 },
          { text: "Can I ___ your pen?", options: ["borrow", "lend", "lent"], correct: 0 }
        ]
      }
    ]
  };

  /* ============ DOUBLE NEGATIVES ============ */
  GRAMMAR_CONTENT["cgm-double-negatives"] = {
    label: "Double Negatives",
    eyebrowPrefix: CGM_EYEBROW,
    definitionTitle: "What Are Double Negatives?",
    definition: "A double negative uses <strong>two negative words</strong> to express one negation. In Spanish this is normal (<em>no sé nada</em>), but standard English generally uses only <strong>one</strong> negative construction.",
    definitionExamples: ["I don't know <strong>anything</strong>", "I didn't see <strong>anybody</strong>", "She doesn't have <strong>any</strong> money"],
    modules: [{
      title: "One Negative Is Enough",
      objectives: ["Avoid two negatives in the same clause.", "Change nothing, nobody and no into anything, anybody and any."],
      rules: [
        { number: 1, title: "Use One Negative Construction", desc: "In standard English, keep the negative with the verb and use <strong>any-</strong> words afterwards.",
          tableHead: ["Incorrect in standard English", "Correct"],
          table: [["I don't know nothing.", "I don't know anything."], ["I didn't see nobody.", "I didn't see anybody."], ["She doesn't have no money.", "She doesn't have any money."]] },
        { number: 2, title: "Negative Words and Their Partners", desc: "Replace the second negative with its <strong>any</strong> form.",
          tableHead: ["Instead of", "Use"],
          table: [["nothing", "anything"], ["nobody / no one", "anybody / anyone"], ["no (+ noun)", "any (+ noun)"], ["nowhere", "anywhere"]],
          tip: "Double negatives occur naturally in some dialects and varieties of English. They are not universally considered errors in every linguistic context, but they are not accepted in standard English or in exams." }
      ],
      commonMistakes: [["I don't know nothing.", "I don't know anything."], ["I didn't see nobody.", "I didn't see anybody."], ["She doesn't have no money.", "She doesn't have any money."], ["He can't go nowhere.", "He can't go anywhere."]],
      memoryTips: ["<strong>Not + any-</strong>: don't know anything.", "Or use one negative word alone: <strong>I know nothing.</strong>", "Two negatives in a row? Remove one."]
    }],
    practice: [{
      id: "cgm-double-negatives-quiz-1", short: "Double Negatives", type: "mc", title: "Quiz 1 — Fix the Double Negative",
      instructions: "Choose the correct answer for each question.",
      questions: [
        { text: "I don't know ___.", options: ["nothing", "anything", "nobody"], correct: 1 },
        { text: "I didn't see ___.", options: ["anybody", "nobody", "none"], correct: 0 },
        { text: "She doesn't have ___ money.", options: ["no", "none", "any"], correct: 2 },
        { text: "Which sentence is standard English?", options: ["I can't find it nowhere.", "I can't find it anywhere.", "I don't can find it nowhere."], correct: 1 },
        { text: "He never says ___.", options: ["anything", "nothing", "none"], correct: 0 }
      ]
    }]
  };

  /* ============ ADJECTIVES, ADVERBS AND COMPARISONS ============ */
  GRAMMAR_CONTENT["cgm-adjectives-adverbs"] = {
    label: "Adjectives & Adverbs",
    eyebrowPrefix: CGM_EYEBROW,
    definitionTitle: "Adjectives, Adverbs and Comparisons",
    definition: "Adjectives describe <strong>nouns</strong>; adverbs usually modify <strong>verbs</strong>, adjectives or other adverbs. Mixing them, or building comparatives the wrong way, is a very common error.",
    definitionExamples: ["a <strong>careful</strong> driver", "drives <strong>carefully</strong>", "<strong>better</strong> than"],
    modules: [
      {
        title: "Adjective Versus Adverb",
        objectives: ["Use an adverb after an action verb.", "Know special cases such as hard and hardly."],
        rules: [
          { number: 1, title: "Adjectives Describe Nouns, Adverbs Describe Verbs", desc: "Adjectives generally describe nouns; adverbs commonly modify verbs, adjectives or other adverbs. Many adverbs add <strong>-ly</strong>.",
            tableHead: ["Adjective", "Adverb"],
            table: [["quick", "quickly"], ["careful", "carefully"], ["beautiful", "beautifully"], ["slow", "slowly"]],
            examples: ["He is a <strong>careful</strong> driver.", "He drives <strong>carefully</strong>.", "She speaks English <strong>fluently</strong>. <em>(not: fluent)</em>"] },
          { number: 2, title: "Special Cases", desc: "Some words change meaning with -ly.",
            examples: ["He looks <strong>happy</strong>. <em>(adjective after look)</em>", "He looks <strong>happily</strong> at the picture. <em>(adverb)</em>", "She works <strong>hard</strong>.", "She <strong>hardly</strong> works. <em>(almost never)</em>"] }
        ],
        commonMistakes: [["She speaks English fluent.", "She speaks English fluently."], ["He drives careful.", "He drives carefully."], ["She sings good.", "She sings well."]],
        memoryTips: ["Noun → <strong>adjective</strong>. Verb → <strong>adverb</strong>.", "<strong>Hard</strong> = with effort. <strong>Hardly</strong> = almost never."]
      },
      {
        title: "Good Versus Well",
        objectives: ["Use good as an adjective and well as an adverb."],
        rules: [
          { number: 1, title: "Good = Adjective, Well = Adverb", desc: "<strong>Good</strong> is usually an adjective; <strong>well</strong> is usually an adverb.",
            tableHead: ["Incorrect", "Correct"],
            table: [["I speak English good.", "I speak English well."]],
            examples: ["She is a <strong>good</strong> student.", "She studies <strong>well</strong>.", "I feel <strong>good</strong>. <em>(feeling or condition)</em>", "I did <strong>well</strong> on the exam. <em>(performance)</em>"] }
        ],
        commonMistakes: [["I speak English good.", "I speak English well."], ["I did good on the exam.", "I did well on the exam."], ["She is a well student.", "She is a good student."]],
        memoryTips: ["<strong>Good student</strong> (noun), <strong>studies well</strong> (verb)."]
      },
      {
        title: "Comparatives and Superlatives",
        objectives: ["Form comparatives and superlatives of short, long and irregular adjectives."],
        rules: [
          { number: 1, title: "Do Not Double the Comparison", desc: "Short adjectives use <strong>-er / -est</strong>. Longer adjectives use <strong>more / most</strong>. Irregular adjectives have special forms.",
            tableHead: ["Incorrect", "Correct"],
            table: [["More better", "Better"], ["The most easiest", "The easiest"], ["Beautifuler", "More beautiful"], ["The goodest", "The best"], ["More cheaper", "Cheaper"]],
            examples: ["Tall → taller → tallest.", "Interesting → more interesting → most interesting.", "Bad → worse → worst."] }
        ],
        commonMistakes: [["She is more tall.", "She is taller."], ["This is more better.", "This is better."], ["The most easiest test.", "The easiest test."]],
        memoryTips: ["<strong>Short = -er / -est</strong>; <strong>long = more / most</strong>.", "Never use <strong>-er</strong> and <strong>more</strong> together.", "<strong>Good → better → best</strong>; <strong>bad → worse → worst</strong>."]
      },
      {
        title: "Another, Other, Others and The Other",
        objectives: ["Choose the right form of other."],
        rules: [
          { number: 1, title: "Four Forms", desc: "Each form has its own grammar.",
            tableHead: ["Word", "Usage", "Example"],
            table: [["Another", "One more / an additional singular item", "I need another book."], ["Other", "Additional or different nouns", "Other students arrived."], ["Others", "Pronoun, without a noun following", "Some stayed; others left."], ["The other", "The remaining one of two or a defined set", "One is red; the other is blue."]],
            examples: ["I need <strong>another</strong> one. <em>(not: other one)</em>"] }
        ],
        commonMistakes: [["I need other one.", "I need another one."], ["Some stayed; other left.", "Some stayed; others left."]],
        memoryTips: ["<strong>Another</strong> = an + other (singular).", "<strong>Others</strong> has no noun after it."]
      }
    ],
    practice: [
      {
        id: "cgm-adjectives-adverbs-quiz-1", short: "Adj / Adv", type: "mc", title: "Quiz 1 — Adjective, Adverb, Good and Well",
        instructions: "Choose the correct answer for each question.",
        questions: [
          { text: "She speaks English ___.", options: ["fluent", "fluently", "fluentness"], correct: 1 },
          { text: "He drives ___.", options: ["careful", "care", "carefully"], correct: 2 },
          { text: "I speak English ___.", options: ["well", "good", "goodly"], correct: 0 },
          { text: "She is a ___ student.", options: ["well", "goodly", "good"], correct: 2 },
          { text: "I did ___ on the exam.", options: ["good", "well", "best"], correct: 1 }
        ]
      },
      {
        id: "cgm-adjectives-adverbs-quiz-2", short: "Comparisons", type: "mc", title: "Quiz 2 — Comparatives and Other",
        instructions: "Choose the correct answer for each question.",
        questions: [
          { text: "This book is ___ than that one.", options: ["better", "more good", "gooder"], correct: 0 },
          { text: "She is ___ than her sister. (tall)", options: ["more tall", "taller", "tallest"], correct: 1 },
          { text: "It is the ___ test. (easy)", options: ["most easiest", "most easy", "easiest"], correct: 2 },
          { text: "I need ___ book.", options: ["another", "other", "others"], correct: 0 },
          { text: "Some stayed; ___ left.", options: ["another", "other", "others"], correct: 2 }
        ]
      }
    ]
  };

  /* ============ QUICK REFERENCE AND FINAL QUIZ ============ */
  GRAMMAR_CONTENT["cgm-final-review"] = {
    label: "Quick Reference & Final Quiz",
    eyebrowPrefix: CGM_EYEBROW,
    definitionTitle: "What Are Common Grammar Mistakes?",
    definition: "Common grammar mistakes are errors learners frequently make in English because of incorrect grammatical structures, misunderstanding rules, or <strong>transferring patterns from their native language</strong>.",
    definitionExamples: ["Verb tenses", "Subject–verb agreement", "Word order", "Articles", "Prepositions", "Pronouns", "Countable / uncountable nouns", "Questions and negatives", "Comparatives and superlatives", "Modal verbs"],
    modules: [{
      title: "30 Common Mistakes at a Glance",
      objectives: ["Review the 30 most frequent learner mistakes in one table.", "Check your knowledge with the 20-question final quiz."],
      quickReferenceHead: ["Incorrect", "Correct"],
      quickReference: [
        ["He don't know.", "He doesn't know."], ["I didn't went.", "I didn't go."], ["She have a car.", "She has a car."], ["I am agree.", "I agree."], ["I have 25 years.", "I am 25 years old."],
        ["I married with her.", "I married her."], ["I am boring. (meaning I feel bored)", "I am bored."], ["I look forward to see you.", "I look forward to seeing you."], ["He explained me the problem.", "He explained the problem to me."], ["I am here since Monday.", "I have been here since Monday."],
        ["I very like it.", "I like it very much."], ["She is more tall.", "She is taller."], ["I want that you come.", "I want you to come."], ["He suggested me to go.", "He suggested that I go."], ["I have a good news.", "I have good news."],
        ["I went to home.", "I went home."], ["We discussed about the issue.", "We discussed the issue."], ["She is teacher.", "She is a teacher."], ["He drives careful.", "He drives carefully."], ["I can to help you.", "I can help you."],
        ["I didn't see nobody.", "I didn't see anybody."], ["She gave me an advice.", "She gave me some advice."], ["I have less friends.", "I have fewer friends."], ["He is married with Ana.", "He is married to Ana."], ["I am good in English.", "I am good at English."],
        ["I made my homework.", "I did my homework."], ["She said me a secret.", "She told me a secret."], ["If I will see him, I'll call you.", "If I see him, I'll call you."], ["I am interesting in music.", "I am interested in music."], ["The people is happy.", "The people are happy."]
      ],
      memoryTips: ["Read the table out loud: your ear learns the correct version.", "Pick the 5 mistakes you make most often and write one new sentence for each.", "Then take the 20-question final quiz below."]
    }],
    practice: [{
      id: "cgm-final-quiz", short: "Final Quiz (20)", type: "mc", title: "Final Quiz — 20 Multiple-Choice Questions",
      instructions: "Choose the grammatically correct option for each question.",
      questions: [
        { text: "She ___ to work every day.", options: ["go", "goes", "going", "is go"], correct: 1 },
        { text: "I ___ him yesterday.", options: ["have seen", "see", "saw", "seen"], correct: 2 },
        { text: "Where ___ your brother live?", options: ["do", "is", "does", "did"], correct: 2 },
        { text: "I don't have ___ information.", options: ["many", "a", "some pieces of", "much"], correct: 3 },
        { text: "She is ___ engineer.", options: ["a", "an", "the", "—"], correct: 1 },
        { text: "He speaks English ___.", options: ["fluent", "fluently", "good", "goodly"], correct: 1 },
        { text: "I enjoy ___ novels.", options: ["to read", "read", "reading", "reads"], correct: 2 },
        { text: "If it rains, we ___ home.", options: ["stay", "will stay", "would stayed", "stayed"], correct: 1 },
        { text: "I have worked here ___ 2020.", options: ["for", "during", "since", "from"], correct: 2 },
        { text: "There ___ two chairs in the room.", options: ["is", "are", "was", "has"], correct: 1 },
        { text: "She can ___ very well.", options: ["swims", "to swim", "swim", "swimming"], correct: 2 },
        { text: "Could you tell me where ___?", options: ["is the station", "the station is", "does the station", "station"], correct: 1 },
        { text: "I made ___ mistake.", options: ["a", "an", "the", "—"], correct: 0 },
        { text: "He didn't ___ yesterday.", options: ["came", "comes", "come", "coming"], correct: 2 },
        { text: "This book is ___ than that one.", options: ["more good", "best", "better", "gooder"], correct: 2 },
        { text: "Can you ___ me your pencil?", options: ["borrow", "lend", "lent", "borrowing"], correct: 1 },
        { text: "I am interested ___ history.", options: ["on", "at", "in", "for"], correct: 2 },
        { text: "She gave me two pieces of ___.", options: ["advices", "advice", "an advice", "advises"], correct: 1 },
        { text: "My parents ___ at home now.", options: ["is", "be", "are", "was"], correct: 2 },
        { text: "I look forward to ___ you.", options: ["see", "seeing", "saw", "seen"], correct: 1 }
      ]
    }]
  };
