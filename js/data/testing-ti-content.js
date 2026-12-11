"use strict";
/* Testing TI: ingles orientado a Tecnologias de la Informacion, por niveles A1-C2.
   Cada nivel: terminos clave [termino, significado] + 6 preguntas (la primera opcion es la correcta; se mezclan al mostrarlas). */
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
