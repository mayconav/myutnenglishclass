/* English for IT (A1). Material del profesor Miguel Angel Aguilar.
   Solo la Unidad 1 tiene leccion completa; de las Unidades 2 a 6 el profesor compartio unicamente
   el tema y la gramatica. Las lecciones de esas unidades se agregan cuando el envie sus textos. */
var EIT_UNITS = [
  { title: "Computer Basics", topics: ["Computer parts", "Basic devices", "Describing objects"], grammar: ["Verb to be", "Articles", "Plurals"] },
  { title: "Software and Applications", topics: ["Software types", "Apps and programs", "Basic functions"], grammar: ["Present simple", "Basic verbs"] },
  { title: "Internet and Communication", topics: ["Websites and browsers", "Email and messaging", "Online activities"], grammar: ["Present simple", "Wh- questions"] },
  { title: "Introduction to Programming", topics: ["Code", "Programs and languages", "Simple processes"], grammar: ["Imperatives", "Sequencing"] },
  { title: "Networks and Connectivity", topics: ["Wi-Fi", "Routers", "Connection problems"], grammar: ["There is / there are", "Prepositions"] },
  { title: "Digital Safety", topics: ["Passwords", "Accounts", "Personal information"], grammar: ["Can / can't", "Imperatives"] }
];
/* [palabra, espanol, definicion] */
var EIT_WORDS = [
  ["Monitor", "pantalla", "A screen for a computer."],
  ["Keyboard", "teclado", "A device for typing."],
  ["Mouse", "ratón", "A device for moving the cursor."],
  ["Computer", "computadora", "An electronic machine."],
  ["Laptop", "computadora portátil", "A portable computer."],
  ["Printer", "impresora", "A device for printing."]
];
var EIT_READING = "Hello! My name is Alex. I am a computer science student. I have a laptop and a mouse. My laptop is black. It has a keyboard and a screen. I use my computer every day. I study English and write simple programs.";
var EIT_DIALOG = ["Is this your computer?", "Yes, it is.", "Is it new?", "Yes, it is. It is very fast.", "Do you use it for programming?", "Yes, I do. I also use it for English."];
var EIT_MODEL = "This is my laptop. It is black. It is small and fast. I use it for studying. I use it for programming.";
var EIT_DEVICE_Q = ["What is your device?", "What color is it?", "What do you use it for?"];
var EIT_CRITERIA = ["Vocabulary", "Grammar", "Sentence structure", "Task completion"];
/* [pregunta, opciones, indice correcto] */
var EIT_QUIZ = {
  reading: [["What color is Alex's laptop?", ["Blue", "Black", "White"], 1], ["True or false: Alex is a teacher.", ["True", "False"], 1], ["How often does Alex use his computer?", ["Every day", "Once a week"], 0]],
  listening: [["Is the computer new?", ["Yes", "No"], 0], ["The computer is very...", ["slow", "big", "fast"], 2], ["The speaker uses it for programming and...", ["English", "games"], 0]],
  vocabulary: [["A device for typing", ["Mouse", "Keyboard", "Printer"], 1], ["A portable computer", ["Laptop", "Monitor"], 0], ["A device for printing", ["Monitor", "Printer"], 1]]
};
/* Para revision del profesor: imagen, pronunciacion y oracion de ejemplo de cada palabra (mismo orden que EIT_WORDS) */
var EIT_EXTRA = [["🖥️","/ˈmɑːnɪtər/","The monitor is big."],["⌨️","/ˈkiːbɔːrd/","I type on the keyboard."],["🖱️","/maʊs/","My mouse is black."],["🖥️⌨️","/kəmˈpjuːtər/","I use my computer every day."],["💻","/ˈlæptɑːp/","My laptop is small."],["🖨️","/ˈprɪntər/","The printer is new."]];
/* [frase con hueco, respuesta] tomadas del dialogo */
var EIT_GAPS = [["Is this your ___?", "computer"], ["It is very ___.", "fast"], ["Do you use it for ___?", "programming"]];
