"use strict";
/* Testing TI: ingles orientado a Tecnologias de la Informacion, por niveles A1-C2.
   Cada nivel: terminos clave [termino, significado] + banco de preguntas (la primera opcion es la correcta; se mezclan al mostrarlas). */
  var TI_PASS = 4;   // respuestas correctas (de 6) para aprobar un nivel
  var TI_TESTS = {
    A1: { title: "Computer Basics", desc: "Hardware, files, passwords, and the internet.",
      terms: [["keyboard", "teclado"], ["password", "contraseña"], ["folder", "carpeta"], ["screen", "pantalla"], ["internet", "internet"], ["save", "guardar"]],
      qs: [
        { q: "You type text with the ___.", o: ["keyboard", "screen", "printer"] },
        { q: "A secret word to enter your account is a ___.", o: ["password", "folder", "cable"] },
        { q: "You keep your documents in a ___.", o: ["folder", "mouse", "speaker"] },
        { q: "Which one is hardware?", o: ["A keyboard", "Excel", "Chrome"] },
        { q: "Which button keeps your work?", o: ["Save", "Delete", "Cancel"] },
        { q: "I ___ the internet to send emails.", o: ["use", "uses", "using"] }] },
    A2: { title: "Software & Apps", desc: "Apps, updates, databases, and websites.",
      terms: [["bug", "error en un programa"], ["update", "actualización"], ["database", "base de datos"], ["install", "instalar"], ["download", "descargar"], ["user", "usuario"]],
      qs: [
        { q: "A mistake in a program is called a ___.", o: ["bug", "icon", "screen"] },
        { q: "Please ___ the latest update of the app.", o: ["install", "paint", "cook"] },
        { q: "A database is used to ___ information.", o: ["store", "print", "draw"] },
        { q: "Last week, we ___ a new website.", o: ["launched", "launch", "launches"] },
        { q: "Where do users type their name and password?", o: ["On the login page", "In the footer", "On the logo"] },
        { q: "What does 'download' mean?", o: ["Copy a file from the internet to your device", "Send an email", "Delete an app"] }] },
    B1: { title: "Software Testing", desc: "Test cases, bug reports, and QA vocabulary.",
      terms: [["test case", "caso de prueba"], ["expected result", "resultado esperado"], ["actual result", "resultado real"], ["reproduce", "reproducir (un error)"], ["bug report", "reporte de error"], ["fix", "corregir"]],
      qs: [
        { q: "The ___ result is what should happen; the actual result is what really happened.", o: ["expected", "hidden", "final"] },
        { q: "To ___ a bug means to make it happen again by following steps.", o: ["reproduce", "ignore", "celebrate"] },
        { q: "A good bug report includes the steps to ___ the problem.", o: ["reproduce", "forget", "decorate"] },
        { q: "Yesterday the tester ___ a critical bug.", o: ["found", "finds", "finding"] },
        { q: "What is a test case?", o: ["A set of steps and expected results to check a feature", "A box for the laptop", "A programming language"] },
        { q: "Why is 'The login does not work' a weak bug report?", o: ["It has no details or steps", "It is too long", "It uses technical words"] }] },
    B2: { title: "Agile & Teamwork", desc: "Sprints, code reviews, releases, and deadlines.",
      terms: [["sprint", "ciclo corto de trabajo"], ["backlog", "lista de tareas pendientes"], ["code review", "revisión de código"], ["deadline", "fecha límite"], ["release", "versión liberada"], ["roll back", "volver a la versión anterior"]],
      qs: [
        { q: "If we had tested the code earlier, we ___ found the bug.", o: ["would have", "will have", "had"] },
        { q: "A code review is when...", o: ["teammates check your code before it is merged", "you delete old code", "you install a new server"] },
        { q: "The team must ___ the feature before Friday's deadline.", o: ["deliver", "delivers", "delivering"] },
        { q: "The bug ___ by the QA team before the release.", o: ["was detected", "detected", "was detect"] },
        { q: "A product backlog is...", o: ["a prioritized list of pending tasks", "a crashed server", "a type of test"] },
        { q: "'We need to roll back the release' means we must...", o: ["return to the previous stable version", "publish it again faster", "cancel the project"] }] },
    C1: { title: "Technical Writing & Security", desc: "Formal documentation, regression, and security.",
      terms: [["regression", "falla en algo que ya funcionaba"], ["vulnerability", "vulnerabilidad"], ["encryption", "cifrado"], ["scalability", "escalabilidad"], ["mitigate", "reducir el impacto"], ["compliance", "cumplimiento normativo"]],
      qs: [
        { q: "Regression testing verifies that new changes have not ___ existing features.", o: ["broken", "created", "documented"] },
        { q: "Encryption protects data by...", o: ["converting it into unreadable code", "deleting it", "making it faster"] },
        { q: "Which sentence fits formal documentation?", o: ["The system shall validate user input before processing.", "The system should totally check stuff.", "Check input, ok?"] },
        { q: "To 'mitigate' a risk is to...", o: ["reduce its impact", "ignore it", "increase it"] },
        { q: "'The system must keep working under heavy load' refers to...", o: ["scalability", "compliance", "encryption"] },
        { q: "The security patch ___ a critical vulnerability.", o: ["addresses", "ignores", "invents"] }] },
    C2: { title: "Professional IT Communication", desc: "Trade-offs, root causes, and stakeholder talk.",
      terms: [["technical debt", "costo futuro de una solución rápida"], ["root cause", "causa raíz"], ["trade-off", "compromiso entre opciones"], ["SLA", "acuerdo de nivel de servicio"], ["stakeholder", "parte interesada"], ["scope", "alcance"]],
      qs: [
        { q: "'Technical debt' is...", o: ["the future cost of choosing a quick solution now", "money owed to a vendor", "a broken laptop"] },
        { q: "Root cause analysis aims to...", o: ["find the underlying reason for an incident", "blame a person", "restart the server"] },
        { q: "To explain a trade-off to non-technical stakeholders, you should...", o: ["focus on impact, cost, and time in simple terms", "use as much jargon as possible", "avoid giving options"] },
        { q: "An SLA specifies...", o: ["the agreed level of service, such as uptime", "the color of the interface", "the programming language"] },
        { q: "Which phrasing is the most diplomatic?", o: ["I'd suggest we revisit the estimate, as the scope has grown.", "Your estimate is wrong.", "Whatever, just do it."] },
        { q: "'We need to prioritize ruthlessly' means we must...", o: ["decide what matters most and drop the rest", "work faster without a plan", "add more features"] }] }
  };

  /* Banco ampliado: cada nivel tiene 15 preguntas (6 base + 9 extra). Cada intento sortea TI_RUN_SIZE de ellas.
     La primera opcion es la correcta; se mezclan al mostrarlas. */
  var TI_RUN_SIZE = 6;
  var TI_EXTRA = {
    A1: [
      { q: "The ___ shows pictures and text.", o: ["screen", "password", "cable"] },
      { q: "You move the cursor with the ___.", o: ["mouse", "printer", "speaker"] },
      { q: "A laptop is a small, portable ___.", o: ["computer", "folder", "website"] },
      { q: "Which one is software?", o: ["A game app", "A mouse", "A screen"] },
      { q: "To connect to the internet at home, you need ___.", o: ["Wi-Fi", "a pencil", "a folder"] },
      { q: "She ___ her password every month.", o: ["changes", "change", "changing"] },
      { q: "What does 'delete' mean?", o: ["Remove a file", "Create a file", "Open a file"] },
      { q: "Please ___ your name in the box.", o: ["type", "eat", "drink"] },
      { q: "We send and receive messages by ___.", o: ["email", "monitor", "charger"] },
    ],
    A2: [
      { q: "An app is a ___ you use on your phone.", o: ["program", "cable", "desk"] },
      { q: "Before you install an app, you ___ it.", o: ["download", "draw", "wash"] },
      { q: "What is an 'update'?", o: ["A new version with improvements", "A way to delete everything", "A type of screen"] },
      { q: "I ___ my files to the cloud yesterday.", o: ["uploaded", "upload", "uploading"] },
      { q: "A web ___ shows you websites, like Chrome.", o: ["browser", "charger", "folder"] },
      { q: "The new app is ___ than the old version.", o: ["faster", "fast", "more fastest"] },
      { q: "If the app closes by itself, you can report a ___.", o: ["bug", "wallpaper", "sticker"] },
      { q: "A ___ stores many tables of information.", o: ["database", "keyboard", "speaker"] },
      { q: "Which sentence is correct?", o: ["The users are logging in now.", "The users is logging in now.", "The users logging in now."] },
    ],
    B1: [
      { q: "A ___ bug stops the whole system from working.", o: ["critical", "tiny", "happy"] },
      { q: "If the actual result is different from the expected result, the test ___.", o: ["fails", "passes", "sleeps"] },
      { q: "The developer has just ___ the bug, so please test it again.", o: ["fixed", "fix", "fixes"] },
      { q: "What is QA?", o: ["Quality assurance: making sure the product works well", "A type of keyboard", "A programming language"] },
      { q: "A bug report should say on which ___ the error happened.", o: ["screen or page", "favorite color", "coffee brand"] },
      { q: "'The app crashes when I tap Save' describes...", o: ["a bug", "a new feature", "a user manual"] },
      { q: "Which is a clear test step?", o: ["Click 'Login' after typing a valid email.", "Do login stuff.", "Maybe try it."] },
      { q: "The team ___ test the app again after every change.", o: ["should", "should to", "shoulds"] },
      { q: "A ___ is a small problem that does not stop the app, like a typo.", o: ["minor bug", "major crash", "backup"] },
    ],
    B2: [
      { q: "A sprint usually lasts...", o: ["one to four weeks", "ten years", "one second"] },
      { q: "In the daily stand-up, each person ___ what they did yesterday.", o: ["explains", "explain", "explaining"] },
      { q: "The release was ___ because of a critical bug.", o: ["postponed", "postpone", "postponing"] },
      { q: "To 'merge' a branch means to...", o: ["combine its changes into the main code", "delete it forever", "rename the server"] },
      { q: "If the deadline ___ moved, we would have more time.", o: ["were", "is", "will be"] },
      { q: "The ___ decides the priorities of the product backlog.", o: ["product owner", "keyboard", "compiler"] },
      { q: "'Let's touch base tomorrow' means...", o: ["let's talk briefly tomorrow", "let's break the base", "let's delete the files"] },
      { q: "The feature ___ by two developers right now.", o: ["is being developed", "is developing", "developed"] },
      { q: "A retrospective is a meeting to...", o: ["discuss what went well and what to improve", "install the servers", "announce the deadline only"] },
    ],
    C1: [
      { q: "A security ___ is a weakness that attackers can exploit.", o: ["vulnerability", "feature", "wallpaper"] },
      { q: "Two-factor authentication adds an extra ___ of security.", o: ["layer", "color", "price"] },
      { q: "Technical documentation should be concise and ___.", o: ["unambiguous", "confusing", "decorative"] },
      { q: "Which word is typical in technical specifications to state a requirement?", o: ["shall", "maybe", "wish"] },
      { q: "'The new module is backward compatible' means it...", o: ["still works with older versions", "cannot run anymore", "is written backwards"] },
      { q: "Although the update improves performance, it ___ introduce new risks.", o: ["may", "are", "did"] },
      { q: "A ___ attack tries many passwords until one works.", o: ["brute-force", "paper", "cloud"] },
      { q: "Scalability means the system can ___ as demand grows.", o: ["handle more users", "become smaller", "lose data"] },
      { q: "In a changelog, 'deprecated' means a feature...", o: ["will be removed in the future", "is brand new", "is perfectly secure"] },
    ],
    C2: [
      { q: "'Let's circle back to this' means...", o: ["let's return to this topic later", "let's stop the project", "let's draw a circle"] },
      { q: "To 'manage expectations' is to...", o: ["be honest about what can be delivered and when", "promise everything", "avoid the client"] },
      { q: "A post-mortem report analyzes...", o: ["what went wrong in an incident and how to prevent it", "the salary of the team", "the design of the logo"] },
      { q: "'The project is at risk of scope creep' means...", o: ["requirements keep growing beyond the plan", "the scope is shrinking", "the team is creeping"] },
      { q: "Which sentence is most appropriate in an email to a client?", o: ["We have identified the issue and expect to resolve it by 5 p.m.", "Our bad, the thing broke lol.", "It's not our fault."] },
      { q: "A ___ is a measurable value used to evaluate success, such as response time.", o: ["KPI", "cable", "sprint"] },
      { q: "'We should mitigate the single point of failure' means we should...", o: ["reduce the risk of depending on one component", "add more single components", "remove all backups"] },
      { q: "To 'escalate' an incident is to...", o: ["report it to a higher level of responsibility", "ignore it", "close it quietly"] },
      { q: "'Given the constraints, this is the best viable option' implies...", o: ["we accept limits like time and budget", "there are no limits", "nothing is possible"] },
    ],
  };
  Object.keys(TI_EXTRA).forEach(function (c) { TI_TESTS[c].qs = TI_TESTS[c].qs.concat(TI_EXTRA[c]); });
