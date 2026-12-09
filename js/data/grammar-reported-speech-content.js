"use strict";
/* Contenido de gramatica: REPORTED SPEECH (guia "Reported Speech — Complete Grammar Guide",
   material del profesor Miguel Angel Aguilar, 30/11/2026).
   Se registra en GRAMMAR_CONTENT.reportedspeech, asi que desbloquea el tema
   "Reported Speech" del menu (partials/recursos.html, data-topic="reportedspeech").
   Estructura: 5 modulos (basics, backshift, pronombres/tiempo/lugar, estatutos-preguntas-ordenes,
   verbos de reporte) + 3 quizzes (opcion multiple).
   Campos que renderiza js/app/grammar-render.js: ver grammar-verbs-content.js. */

  GRAMMAR_CONTENT.reportedspeech = {
    label: "Reported Speech",
    eyebrowPrefix: "Direct & Indirect Speech",
    definitionTitle: "Reported Speech",
    definition: "<strong>Reported Speech</strong> (also called <strong>Indirect Speech</strong>) is used to communicate what another person said <strong>without repeating their exact words</strong>. The verb usually moves one step back in time (<strong>backshift</strong>), and pronouns, time, and place expressions change.",
    definitionExamples: [
      "Mary said that she <strong>was</strong> tired.",
      "John said that he <strong>loved</strong> English.",
      "She said that she <strong>would call</strong> me the following day.",
      "He asked me <strong>if I spoke</strong> English."
    ],
    modules: [
      {
        title: "Reported Speech Basics",
        objectives: [
          "Tell the difference between direct speech and reported speech.",
          "Explain why we use reported speech.",
          "Build a basic reported sentence: subject + reporting verb + (that) + clause."
        ],
        rules: [
          {
            number: 1,
            title: "Direct Speech vs Reported Speech",
            desc: "<strong>Direct speech</strong> repeats the exact words of the speaker and uses quotation marks. <strong>Reported speech</strong> communicates the meaning without the exact quotation.",
            tableHead: ["Direct speech", "Reported speech"],
            table: [
              ["Mary said, “I am tired.”", "Mary said that she was tired."],
              ["John said, “I love English.”", "John said that he loved English."],
              ["The teacher said, “You have an exam tomorrow.”", "The teacher said that we had an exam the following day."]
            ],
            table2Label: "Main difference",
            table2Head: ["Direct speech", "Reported speech"],
            table2: [
              ["Exact words", "Reported meaning"],
              ["Quotation marks", "No quotation marks"],
              ["Original speaker's perspective", "Reporting speaker's perspective"],
              ["“I am happy.”", "She said that she was happy."]
            ]
          },
          {
            number: 2,
            title: "Purpose of Reported Speech",
            desc: "We use reported speech for several reasons.",
            tableHead: ["Purpose", "Example"],
            table: [
              ["To communicate information from another person", "Sarah said that she was studying."],
              ["To report conversations", "He told me that he needed help."],
              ["To explain what someone asked", "The teacher asked if we understood the lesson."],
              ["To report instructions and orders", "The manager told the employees to finish the project."],
              ["To report advice, suggestions, and promises", "My father advised me to study harder."],
              ["To summarize information without repeating exact words", "The director explained that the company was growing."]
            ]
          },
          {
            number: 3,
            title: "The Basic Structure",
            desc: "The most common structure has three parts. <strong>That</strong> is optional in many reported statements.",
            structure: "SUBJECT + REPORTING VERB + (THAT) + REPORTED CLAUSE",
            tableHead: ["Subject", "Reporting verb", "Reported clause"],
            table: [
              ["Mary", "said", "(that) she was tired."]
            ],
            examples: [
              "<strong>Mary said (that) she was tired.</strong>",
              "Reporting verbs: <em>said, told, explained, mentioned…</em>"
            ]
          }
        ],
        memoryTips: [
          "Direct speech = <strong>exact words + quotation marks</strong>. Reported speech = <strong>meaning only</strong>.",
          "Basic pattern: <strong>said (that) + clause</strong>.",
          "<em>That</em> is optional: <em>She said she was tired.</em>"
        ]
      },
      {
        title: "Backshift: Tense and Modal Changes",
        objectives: [
          "Apply backshift when the reporting verb is in the past.",
          "Change modal verbs correctly in reported speech.",
          "Recognize when the tense does not need to change."
        ],
        rules: [
          {
            number: 1,
            title: "Tense Changes (Backshift)",
            desc: "When the reporting verb is in the past (<em>said, told, explained…</em>), we usually move the original verb <strong>one step back</strong> into the past. This process is called <strong>backshift</strong>.",
            tableHead: ["Direct speech", "Reported speech"],
            table: [
              ["Present Simple", "Past Simple"],
              ["Present Continuous", "Past Continuous"],
              ["Present Perfect", "Past Perfect"],
              ["Present Perfect Continuous", "Past Perfect Continuous"],
              ["Past Simple", "Past Perfect"],
              ["Past Continuous", "Past Perfect Continuous"],
              ["Past Perfect", "Past Perfect (no change)"],
              ["Past Perfect Continuous", "Past Perfect Continuous (no change)"],
              ["Future Simple (will)", "would"],
              ["Future Continuous", "would be + verb-ing"],
              ["Future Perfect", "would have + V3"],
              ["Be going to", "was/were going to"]
            ]
          },
          {
            number: 2,
            title: "Backshift Examples",
            desc: "The most common transformations, one by one.",
            tableHead: ["Change", "Direct speech", "Reported speech"],
            table: [
              ["Present Simple → Past Simple", "She said, “I work at a university.”<br>“I speak English.”<br>“My father works in a bank.”", "She said that she worked at a university.<br>He said that he spoke English.<br>She said that her father worked in a bank."],
              ["Present Continuous → Past Continuous", "Mary said, “I am studying English.”<br>“They are watching TV.”", "Mary said that she was studying English.<br>She said that they were watching TV."],
              ["Present Perfect → Past Perfect", "John said, “I have finished my homework.”<br>“We have completed the project.”", "John said that he had finished his homework.<br>They said that they had completed the project."],
              ["Present Perfect Continuous → Past Perfect Continuous", "Peter said, “I have been studying for three hours.”<br>“We have been waiting for you.”", "Peter said that he had been studying for three hours.<br>They said that they had been waiting for me."],
              ["Past Simple → Past Perfect", "Sarah said, “I bought a new computer.”<br>“I lost my keys.”", "Sarah said that she had bought a new computer.<br>He said that he had lost his keys."],
              ["Past Continuous → Past Perfect Continuous", "He said, “I was working all morning.”<br>“They were playing soccer.”", "He said that he had been working all morning.<br>He said that they had been playing soccer."],
              ["Future Simple → would", "Mary said, “I will call you tomorrow.”<br>“We will travel next week.”", "Mary said that she would call me the following day.<br>They said that they would travel the following week."],
              ["Future Continuous → would be + -ing", "He said, “I will be working tomorrow.”", "He said that he would be working the following day."],
              ["Future Perfect → would have + V3", "She said, “I will have finished the project by Friday.”", "She said that she would have finished the project by Friday."],
              ["Be going to → was/were going to", "They said, “We are going to buy a new car.”", "They said that they were going to buy a new car."]
            ]
          },
          {
            number: 3,
            title: "Changes in Modal Verbs",
            desc: "Modal verbs also change in reported speech.",
            tableHead: ["Direct speech", "Reported speech"],
            table: [
              ["Will", "Would"],
              ["Can", "Could"],
              ["May", "Might"],
              ["Must", "Had to (obligation)"],
              ["Shall", "Would / should (depending on meaning)"],
              ["Could", "Could (no change)"],
              ["Should", "Should (no change)"],
              ["Would", "Would (no change)"],
              ["Might", "Might (no change)"],
              ["Ought to", "Ought to (no change)"]
            ],
            table2Label: "Examples",
            table2Head: ["Direct speech", "Reported speech"],
            table2: [
              ["“I can swim.”", "He said that he could swim."],
              ["“I may travel.”", "She said that she might travel."],
              ["“You must study.”", "The teacher said that we had to study."],
              ["“You should exercise.”", "He said that I should exercise."],
              ["“I could help you.”", "She said that she could help me."]
            ],
            tip: "<strong>Must</strong> does not always become <em>had to</em>. When it expresses a logical conclusion it can stay <em>must</em>: “He must be tired.” → She said that he must be tired."
          },
          {
            number: 4,
            title: "When Do We NOT Change the Tense?",
            desc: "Backshift is common, but it is <strong>not compulsory</strong> in every situation.",
            tableHead: ["Situation", "Direct speech", "Reported speech"],
            table: [
              ["Universal truths", "The teacher said, “The Earth revolves around the Sun.”", "The teacher said that the Earth revolves around the Sun."],
              ["Scientific facts", "The scientist said, “Water boils at 100°C at standard atmospheric pressure.”", "The scientist said that water boils at 100°C at standard atmospheric pressure."],
              ["Information that is still true", "John said, “I live in Mexico.”", "John said that he lives in Mexico."],
              ["Reporting verb in the present", "Mary says, “I am tired.”", "Mary says that she is tired."],
              ["Information reported immediately", "Peter says, “I need help.”", "Peter says that he needs help."]
            ],
            tip: "Ask yourself whether the information is still valid and whether the reporting context requires a change."
          }
        ],
        memoryTips: [
          "Backshift: <strong>one step back</strong>. Present → Past, Past → Past Perfect.",
          "<strong>Will → would, can → could, may → might, must → had to.</strong>",
          "Past Perfect stays <strong>Past Perfect</strong>. <em>could, should, would, might, ought to</em> do not change.",
          "No backshift for <strong>universal truths</strong>, facts still true, or a <strong>present</strong> reporting verb."
        ]
      },
      {
        title: "Pronouns, Time and Place Expressions",
        objectives: [
          "Change pronouns so the reference stays clear.",
          "Change time and place expressions when the context changes.",
          "Know when these changes are not needed."
        ],
        rules: [
          {
            number: 1,
            title: "Changes in Pronouns",
            desc: "Pronouns usually change according to the person who originally spoke and the person reporting the message.",
            tableHead: ["Direct speech", "Reported speech"],
            table: [
              ["I", "He / She"],
              ["We", "They"],
              ["My", "His / Her"],
              ["Our", "Their"],
              ["Me", "Him / Her"],
              ["Us", "Them"],
              ["Mine", "His / Hers"],
              ["Ours", "Theirs"],
              ["You", "I / We / He / She / They (depending on context)"]
            ],
            table2Label: "Examples",
            table2Head: ["Direct", "Reported"],
            table2: [
              ["Mary said, “I love my family.”", "Mary said that she loved her family."],
              ["John said, “We are doing our homework.”", "John said that they were doing their homework."],
              ["Peter told me, “I will help you.”", "Peter told me that he would help me."]
            ],
            tip: "Pronouns do not change mechanically. Their reference must remain clear."
          },
          {
            number: 2,
            title: "Changes in Time and Place",
            desc: "When we report something at a different time or place, certain expressions usually change.",
            tableHead: ["Direct speech", "Reported speech"],
            table: [
              ["Now", "Then"],
              ["Today", "That day"],
              ["Yesterday", "The day before"],
              ["Tomorrow", "The following day"],
              ["Last night", "The night before"],
              ["Last week", "The previous week"],
              ["Next week", "The following week"],
              ["Last year", "The previous year"],
              ["Next year", "The following year"],
              ["A week ago", "A week before"],
              ["Here", "There"],
              ["This", "That"],
              ["These", "Those"],
              ["Tonight", "That night"],
              ["This morning", "That morning"]
            ],
            table2Label: "Examples",
            table2Head: ["Direct speech", "Reported speech"],
            table2: [
              ["“I am busy today.”", "She said that she was busy that day."],
              ["“I saw him yesterday.”", "He said that he had seen him the day before."],
              ["“I will travel tomorrow.”", "She said that she would travel the following day."],
              ["“I live here.”", "He said that he lived there."],
              ["“These books are mine.”", "She said that those books were hers."]
            ],
            tip: "These changes are <strong>not automatic</strong>. If you report on the same day, or the speaker is still in the same place, words like <em>today, tomorrow, here</em>, and <em>this</em> may stay unchanged. Context decides."
          }
        ],
        memoryTips: [
          "Pronouns follow <strong>who is speaking and who is reporting</strong>: I → he/she, we → they, my → his/her.",
          "<strong>Tomorrow → the following day</strong>, <strong>yesterday → the day before</strong>, <strong>here → there</strong>.",
          "If the time or place is still the same, you may keep the original words."
        ]
      },
      {
        title: "Reported Statements, Questions and Commands",
        objectives: [
          "Report statements with say and tell correctly.",
          "Report yes/no questions and Wh- questions with the right word order.",
          "Report commands and requests with told/asked + person + to + infinitive."
        ],
        rules: [
          {
            number: 1,
            title: "Reported Statements",
            desc: "Statements are the easiest form of reported speech.",
            structure: "SUBJECT + SAID / TOLD + (THAT) + CLAUSE",
            tableHead: ["Direct speech", "Reported speech"],
            table: [
              ["“I am happy.”", "She said that she was happy."],
              ["“I work here.”", "He said that he worked there."],
              ["“We have finished.”", "They said that they had finished."],
              ["“I will call you.”", "She said that she would call me."],
              ["“I bought a car.”", "He said that he had bought a car."]
            ],
            table2Label: "SAY vs TELL",
            table2Head: ["Rule", "Examples"],
            table2: [
              ["SAY + something", "She said that she was tired.<br>She said to me that she was tired."],
              ["TELL + someone + something", "She told me that she was tired."],
              ["✗ Incorrect", "She said me that she was tired.<br>She told that she was tired."]
            ]
          },
          {
            number: 2,
            title: "Reported Yes/No Questions",
            desc: "Questions that can be answered with yes or no. Use <strong>if</strong> or <strong>whether</strong>.",
            structure: "SUBJECT + ASKED + IF / WHETHER + SUBJECT + VERB",
            tableHead: ["Direct question", "Reported question"],
            table: [
              ["“Are you a student?”", "He asked me if I was a student."],
              ["“Do you speak English?”", "She asked me if I spoke English."],
              ["“Are you working?”", "He asked if I was working."],
              ["“Have you finished your homework?”", "She asked if I had finished my homework."],
              ["“Will you come tomorrow?”", "He asked if I would come the following day."]
            ]
          },
          {
            number: 3,
            title: "Reported Wh- Questions",
            desc: "Questions that begin with <em>what, where, when, why, who, which, how</em>.",
            structure: "SUBJECT + ASKED + WH-WORD + SUBJECT + VERB",
            tableHead: ["Direct question", "Reported question"],
            table: [
              ["“Where do you live?”", "He asked me where I lived."],
              ["“What is your name?”", "He asked what my name was."],
              ["“Where are you going?”", "She asked where I was going."],
              ["“Why did you leave?”", "He asked why I had left."],
              ["“When will you arrive?”", "She asked when I would arrive."],
              ["“How do you study?”", "He asked how I studied."],
              ["“What have you done?”", "She asked what I had done."]
            ],
            tip: "Three golden rules: (1) do not use question word order, (2) do not use <em>do, does, did</em> as question auxiliaries, (3) do not use a question mark in an ordinary reported question. Incorrect: He asked me where did I live? Correct: He asked me where I lived."
          },
          {
            number: 4,
            title: "Reported Commands and Instructions",
            desc: "Use <strong>told + person + to + infinitive</strong>. For negative commands use <strong>not to</strong>.",
            structure: "SUBJECT + TOLD + PERSON + (NOT) TO + INFINITIVE",
            tableHead: ["Direct speech", "Reported speech"],
            table: [
              ["The teacher said, “Open your books.”", "The teacher told the students to open their books."],
              ["“Close the door.”", "He told me to close the door."],
              ["“Listen carefully.”", "The teacher told us to listen carefully."],
              ["“Finish your homework.”", "My mother told me to finish my homework."],
              ["“Don't smoke.”", "The doctor told him not to smoke."],
              ["“Don't be late.”", "The teacher told us not to be late."],
              ["“Don't touch that.”", "She told me not to touch that."]
            ]
          },
          {
            number: 5,
            title: "Reported Requests",
            desc: "Requests are usually reported with <strong>ask + object + to + infinitive</strong>.",
            structure: "SUBJECT + ASKED + PERSON + (NOT) TO + INFINITIVE",
            tableHead: ["Direct speech", "Reported speech"],
            table: [
              ["“Please help me.”", "She asked me to help her."],
              ["“Please open the window.”", "He asked me to open the window."],
              ["“Please don't make noise.”", "The teacher asked us not to make noise."]
            ],
            table2Label: "Order, request or advice?",
            table2Head: ["Direct speech", "Reported speech"],
            table2: [
              ["“Close the door!”", "He ordered me to close the door."],
              ["“Please close the door.”", "He asked me to close the door."],
              ["“You should close the door.”", "He advised me to close the door."]
            ]
          }
        ],
        commonMistakes: [
          ["She said me that she was tired.", "She told me that she was tired."],
          ["He asked where did I live.", "He asked where I lived."],
          ["She told that she was happy.", "She said that she was happy."],
          ["He said that I am tired.", "He said that he was tired."],
          ["She told me don't go.", "She told me not to go."],
          ["He asked me where was I going.", "He asked me where I was going."],
          ["She suggested me to study.", "She suggested studying."],
          ["He said that he will help me.", "He said that he would help me."]
        ],
        commonMistakesNote: "The table shows the conventional backshift forms. Some examples can be correct without backshift when the context justifies it.",
        memoryTipsTitle: "Important Notes — Statements, Questions and Commands",
        memoryTips: [
          "<strong>SAY</strong> + something. <strong>TELL</strong> + someone + something.",
          "Reported questions use <strong>statement word order</strong> and no do/does/did: <em>He asked where I lived.</em>",
          "Yes/no questions use <strong>if / whether</strong>.",
          "Commands: <strong>told + person + (not) to + verb</strong>."
        ]
      },
      {
        title: "Reporting Verbs, Suggestions and Exclamations",
        objectives: [
          "Report suggestions, advice, and offers with the right structure.",
          "Use a wider range of reporting verbs and their patterns.",
          "Report exclamations and wishes."
        ],
        rules: [
          {
            number: 1,
            title: "Suggestions, Advice and Offers",
            desc: "Different reporting verbs need different structures.",
            tableHead: ["Type", "Structure", "Direct speech", "Reported speech"],
            table: [
              ["Suggestion", "suggested + verb-ing", "“Let's go to the cinema.”", "She suggested going to the cinema."],
              ["Suggestion", "suggested that + subject + base verb", "“Why don't we study together?”", "He suggested that we study together."],
              ["Advice", "advised + person + to + infinitive", "“You should exercise.”", "The doctor advised me to exercise."],
              ["Advice", "advised + person + not to + infinitive", "“You shouldn't drink too much coffee.”", "He advised me not to drink too much coffee."],
              ["Offer", "offered + to + infinitive", "“I will help you.”", "She offered to help me."],
              ["Offer", "offered + to + infinitive", "“I can carry your bag.”", "He offered to carry my bag."]
            ],
            tip: "Do not say <em>suggested me to study</em>. Say <em>suggested studying</em> or <em>suggested that I study</em>."
          },
          {
            number: 2,
            title: "Common Reporting Verbs",
            desc: "English has many reporting verbs that show the speaker's intention more precisely than <em>say, tell,</em> and <em>ask</em>.",
            tableHead: ["Reporting verb", "Meaning", "Example"],
            table: [
              ["Admit", "Recognize something", "He admitted making a mistake."],
              ["Agree", "Express agreement", "She agreed to help me."],
              ["Apologize", "Express regret", "He apologized for being late."],
              ["Promise", "Make a commitment", "She promised to call me."],
              ["Deny", "Say something is not true", "He denied stealing the money."],
              ["Explain", "Make something clear", "She explained that she was busy."],
              ["Warn", "Alert someone", "He warned me not to drive fast."],
              ["Recommend", "Suggest something", "She recommended studying English."],
              ["Encourage", "Give support", "He encouraged me to continue."],
              ["Refuse", "Say no", "She refused to answer."],
              ["Remind", "Help someone remember", "He reminded me to study."],
              ["Suggest", "Propose an idea", "She suggested going home."],
              ["Complain", "Express dissatisfaction", "He complained about working late."],
              ["Insist", "Demand strongly", "She insisted on paying."],
              ["Invite", "Ask someone to attend", "They invited us to join them."]
            ]
          },
          {
            number: 3,
            title: "Reporting Verb Patterns",
            desc: "Each reporting verb follows a pattern. Learn the verb together with its pattern.",
            tableHead: ["Pattern", "Verbs", "Examples"],
            table: [
              ["Verb + to + infinitive", "agree, promise, offer, refuse, threaten", "He promised to help me.<br>She refused to participate.<br>They agreed to organize the event."],
              ["Verb + object + to + infinitive", "advise, encourage, invite, remind, warn (not to)", "The teacher advised us to study.<br>My parents encouraged me to continue.<br>He reminded me to call my mother."],
              ["Verb + gerund (-ing)", "admit, deny, suggest, recommend", "She admitted making a mistake.<br>He denied taking the money.<br>They suggested visiting the museum."],
              ["Verb + preposition + gerund", "apologize for, insist on, complain about", "He apologized for arriving late.<br>She insisted on paying the bill.<br>They complained about working overtime."],
              ["Verb + that + clause", "explain, admit, claim, promise, insist", "He explained that he was sick.<br>She claimed that she was innocent.<br>They promised that they would finish the project."]
            ]
          },
          {
            number: 4,
            title: "Reporting Exclamations and Wishes",
            desc: "We can report emotional expressions such as surprise, happiness, sadness, and congratulations. We often use a verb that describes the <strong>communicative purpose</strong> instead of repeating the words.",
            tableHead: ["Direct speech", "Reported speech"],
            table: [
              ["“What a beautiful day!”", "She exclaimed that it was a beautiful day."],
              ["“How wonderful!”", "He exclaimed that it was wonderful."],
              ["“Congratulations!”", "She congratulated me."],
              ["“Thank you!”", "He thanked me."],
              ["“I'm sorry!”", "She apologized."],
              ["“Good luck!”", "He wished me good luck."]
            ]
          }
        ],
        memoryTips: [
          "<strong>Suggest + -ing</strong> (never <em>suggest me to</em>).",
          "<strong>Advise / remind / warn / invite + person + to + verb</strong>.",
          "<strong>Promise, offer, refuse, agree + to + verb</strong>.",
          "<strong>Admit, deny + -ing</strong>. <strong>Apologize for, insist on, complain about + -ing</strong>.",
          "For exclamations, use the verb that shows the purpose: <em>exclaimed, congratulated, thanked, apologized</em>."
        ]
      }
    ]
  };

  /* Practice quizzes: Quiz 1 (forms), Quiz 2 (direct → reported), Quiz 3 (identify the structure). */
  GRAMMAR_CONTENT.reportedspeech.practice = [
    {
      id: "reported-quiz-1",
      short: "Choose the form",
      type: "mc",
      title: "Quiz 1 — Choose the Correct Reported Speech",
      instructions: "Select one answer for each question.",
      questions: [
        { text: "Mary said, “I am studying English.”", options: ["Mary said that she is studying English.", "Mary said that she was studying English.", "Mary said that she had studied English."], correct: 1 },
        { text: "John said, “I have finished my homework.”", options: ["John said he had finished his homework.", "John said he has finished his homework.", "John said he finished his homework."], correct: 0 },
        { text: "Peter said, “I will call you tomorrow.”", options: ["Peter said he will call me tomorrow.", "Peter said he would call me the following day.", "Peter said he called me the following day."], correct: 1 },
        { text: "She asked, “Do you speak English?”", options: ["She asked if I spoke English.", "She asked do I speak English.", "She asked if did I speak English."], correct: 0 },
        { text: "The teacher said, “Open your books.”", options: ["The teacher said us open our books.", "The teacher told us to open our books.", "The teacher told us opening our books."], correct: 1 },
        { text: "He said, “I bought a new car.”", options: ["He said he had bought a new car.", "He said he has bought a new car.", "He said he buys a new car."], correct: 0 },
        { text: "She asked, “Where do you live?”", options: ["She asked where did I live.", "She asked where I lived.", "She asked where do I live."], correct: 1 },
        { text: "My mother said, “Don't be late.”", options: ["My mother told me don't be late.", "My mother told me to not late.", "My mother told me not to be late."], correct: 2 },
        { text: "He said, “I can swim.”", options: ["He said that he could swim.", "He said that he can swimming.", "He said that he had swum."], correct: 0 },
        { text: "She said, “Let's go to the cinema.”", options: ["She suggested to go to the cinema.", "She suggested going to the cinema.", "She suggested us go to the cinema."], correct: 1 }
      ]
    },
    {
      id: "reported-quiz-2",
      short: "Direct → Reported",
      type: "mc",
      title: "Quiz 2 — Transform Direct Speech into Reported Speech",
      instructions: "Choose the best reported sentence. Pay attention to tense, pronouns, and time expressions.",
      questions: [
        { text: "Mary said, “I work at a university.”", options: ["Mary said that she works at a university.", "Mary said that she worked at a university.", "Mary said that I worked at a university.", "Mary said that she had worked at a university."], correct: 1 },
        { text: "Peter said, “I am learning English.”", options: ["Peter said that he was learning English.", "Peter said that he is learning English.", "Peter said that he learned English.", "Peter said that I was learning English."], correct: 0 },
        { text: "The students said, “We have completed our assignments.”", options: ["The students said that we had completed our assignments.", "The students said that they have completed their assignments.", "The students said that they completed their assignments.", "The students said that they had completed their assignments."], correct: 3 },
        { text: "John said, “I bought a new computer yesterday.”", options: ["John said that he had bought a new computer the day before.", "John said that he bought a new computer yesterday.", "John said that he had bought a new computer the following day.", "John said that I had bought a new computer the day before."], correct: 0 },
        { text: "My mother said, “I will visit you tomorrow.”", options: ["My mother said that she will visit me tomorrow.", "My mother said that she would visit you the following day.", "My mother said that she would visit me the following day.", "My mother said that she visited me the following day."], correct: 2 },
        { text: "The teacher said, “You must study for the exam.”", options: ["The teacher said that we must to study for the exam.", "The teacher said that we had to study for the exam.", "The teacher said that you had to study for the exam.", "The teacher said that we have to study for the exam."], correct: 1 },
        { text: "Sarah asked, “Do you like mathematics?”", options: ["Sarah asked if did I like mathematics.", "Sarah asked do I like mathematics.", "Sarah asked if I liked mathematics.", "Sarah asked that I liked mathematics."], correct: 2 },
        { text: "The manager asked, “Where do you work?”", options: ["The manager asked where did I work.", "The manager asked where I worked.", "The manager asked where do I work.", "The manager asked where I work?"], correct: 1 },
        { text: "The teacher said, “Don't use your phones during the exam.”", options: ["The teacher told us don't use our phones during the exam.", "The teacher told us to not using our phones during the exam.", "The teacher told us not use our phones during the exam.", "The teacher told us not to use our phones during the exam."], correct: 3 },
        { text: "My friend said, “Let's organize a party next week.”", options: ["My friend suggested organizing a party the following week.", "My friend suggested me to organize a party next week.", "My friend suggested to organizing a party the following week.", "My friend told that we organize a party the following week."], correct: 0 }
      ]
    },
    {
      id: "reported-quiz-3",
      short: "Identify the structure",
      type: "mc",
      title: "Quiz 3 — Identify the Reporting Structure",
      instructions: "Decide what each sentence reports: a statement, question, command, request, suggestion, advice, or promise.",
      questions: [
        { text: "She told me to close the window.", options: ["Question", "Command", "Suggestion", "Statement"], correct: 1 },
        { text: "He asked whether I was married.", options: ["Question", "Statement", "Advice", "Promise"], correct: 0 },
        { text: "The teacher explained that the exam was difficult.", options: ["Command", "Question", "Statement", "Suggestion"], correct: 2 },
        { text: "My father advised me to save money.", options: ["Command", "Advice", "Promise", "Question"], correct: 1 },
        { text: "They suggested going to the beach.", options: ["Suggestion", "Statement", "Command", "Question"], correct: 0 },
        { text: "She asked me where I lived.", options: ["Statement", "Advice", "Question", "Request"], correct: 2 },
        { text: "He promised to help me.", options: ["Statement", "Question", "Suggestion", "Promise"], correct: 3 },
        { text: "The manager ordered the employees to leave.", options: ["Advice", "Question", "Statement", "Command"], correct: 3 }
      ]
    }
  ];
