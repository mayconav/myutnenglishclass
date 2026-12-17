/* English for IT (A1). Material del profesor Miguel Angel Aguilar. */
var EIT_UNITS = [
  ["Computer Basics", "Computer parts, basic devices, describing objects. Grammar: verb to be, articles, plurals."],
  ["Software and Applications", "Software types, apps and programs, basic functions. Grammar: present simple, basic verbs."],
  ["Internet and Communication", "Websites and browsers, email and messaging, online activities. Grammar: present simple, Wh- questions."],
  ["Introduction to Programming", "Code, programs and languages, simple processes. Grammar: imperatives and sequencing."],
  ["Networks and Connectivity", "Wi-Fi, routers, connection problems. Grammar: there is / there are, prepositions."],
  ["Digital Safety", "Passwords, accounts, personal information. Grammar: can / can't, imperatives."]
];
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
/* [pregunta, opciones, indice correcto] */
var EIT_QUIZ = {
  reading: [["What color is Alex's laptop?", ["Blue", "Black", "White"], 1], ["True or false: Alex is a teacher.", ["True", "False"], 1], ["How often does Alex use his computer?", ["Every day", "Once a week"], 0]],
  listening: [["Is the computer new?", ["Yes", "No"], 0], ["The computer is very...", ["slow", "big", "fast"], 2], ["Mark uses it for programming and...", ["English", "games"], 0]],
  vocabulary: [["A device for typing", ["Mouse", "Keyboard", "Printer"], 1], ["A portable computer", ["Laptop", "Monitor"], 0], ["A device for printing", ["Monitor", "Printer"], 1]]
};

/* Imagen, pronunciacion y ejemplo por palabra, en el orden de EIT_WORDS */
var EIT_EXTRA = [["🖥️","/ˈmɑːnɪtər/","The monitor is big."],["⌨️","/ˈkiːbɔːrd/","I type on the keyboard."],["🖱️","/maʊs/","My mouse is black."],["💻🖥️","/kəmˈpjuːtər/","I use my computer every day."],["💻","/ˈlæptɑːp/","My laptop is small."],["🖨️","/ˈprɪntər/","The printer is new."]];
/* [frase con hueco, respuesta] */
var EIT_GAPS = [["Is this your ___?", "computer"], ["It is very ___.", "fast"], ["Do you use it for ___?", "programming"]];
var EIT_DEVICE_Q = ["What is your device?", "What color is it?", "What do you use it for?"];
