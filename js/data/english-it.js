/* English for IT (A1). Unidades y Unidad 1: material del profesor Miguel Angel Aguilar.
   Unidades 2 a 6: el profesor compartio el tema y la gramatica; las lecciones (palabras, lectura, dialogo,
   preguntas y escritura) las redacto el equipo con el mismo formato que la Unidad 1. */
var EIT_UNITS = [
  { title: "Computer Basics", topics: ["Computer parts", "Basic devices", "Describing objects"], grammar: ["Verb to be", "Articles", "Plurals"] },
  { title: "Software and Applications", topics: ["Software types", "Apps and programs", "Basic functions"], grammar: ["Present simple", "Basic verbs"] },
  { title: "Internet and Communication", topics: ["Websites and browsers", "Email and messaging", "Online activities"], grammar: ["Present simple", "Wh- questions"] },
  { title: "Introduction to Programming", topics: ["Code", "Programs and languages", "Simple processes"], grammar: ["Imperatives", "Sequencing"] },
  { title: "Networks and Connectivity", topics: ["Wi-Fi", "Routers", "Connection problems"], grammar: ["There is / there are", "Prepositions"] },
  { title: "Digital Safety", topics: ["Passwords", "Accounts", "Personal information"], grammar: ["Can / can't", "Imperatives"] }
];
/* words: "palabra|espanol|definicion|imagen|pronunciacion|oracion de ejemplo"
   match: indices de las palabras que se usan en "Match the picture"
   quiz: [pregunta, opciones, indice correcto]; vocabulary se genera solo si no se escribe */
var EIT_LESSONS = [
  { /* Unidad 1 (profesor) */
    words: ["Monitor|pantalla|A screen for a computer.|🖥️|/ˈmɑːnɪtər/|The monitor is big.", "Keyboard|teclado|A device for typing.|⌨️|/ˈkiːbɔːrd/|I type on the keyboard.", "Mouse|ratón|A device for moving the cursor.|🖱️|/maʊs/|My mouse is black.", "Computer|computadora|An electronic machine.|🖥️⌨️|/kəmˈpjuːtər/|I use my computer every day.", "Laptop|computadora portátil|A portable computer.|💻|/ˈlæptɑːp/|My laptop is small.", "Printer|impresora|A device for printing.|🖨️|/ˈprɪntər/|The printer is new."],
    match: [4, 2, 5, 1, 0],
    reading: "Hello! My name is Alex. I am a computer science student. I have a laptop and a mouse. My laptop is black. It has a keyboard and a screen. I use my computer every day. I study English and write simple programs.",
    dialog: ["Is this your computer?", "Yes, it is.", "Is it new?", "Yes, it is. It is very fast.", "Do you use it for programming?", "Yes, I do. I also use it for English."],
    gaps: [["Is this your ___?", "computer"], ["It is very ___.", "fast"], ["Do you use it for ___?", "programming"]],
    speakQ: ["What is your device?", "What color is it?", "What do you use it for?"],
    model: "This is my laptop. It is black. It is small and fast. I use it for studying. I use it for programming.",
    prompt: "Describe your computer. What is it? What color is it? Is it big or small, fast or slow? What do you use it for?",
    example: "This is my laptop. It is black. It is small and fast. I use it for studying. I use it for programming.",
    quiz: {
      reading: [["What color is Alex's laptop?", ["Blue", "Black", "White"], 1], ["True or false: Alex is a teacher.", ["True", "False"], 1], ["How often does Alex use his computer?", ["Every day", "Once a week"], 0]],
      listening: [["Is the computer new?", ["Yes", "No"], 0], ["The computer is very...", ["slow", "big", "fast"], 2], ["The speaker uses it for programming and...", ["English", "games"], 0]],
      vocabulary: [["A device for typing", ["Mouse", "Keyboard", "Printer"], 1], ["A portable computer", ["Laptop", "Monitor"], 0], ["A device for printing", ["Monitor", "Printer"], 1]]
    }
  },
  { /* Unidad 2 */
    words: ["Software|software|The programs on a computer.|💿|/ˈsɔːftwer/|The software is new.", "App|aplicación|A program for a phone or computer.|📱|/æp/|I open the app.", "Program|programa|A set of instructions for a task.|⚙️|/ˈproʊɡræm/|This program is useful.", "Browser|navegador|A program for visiting websites.|🧭|/ˈbraʊzər/|I use a browser every day.", "File|archivo|Information with a name.|📄|/faɪl/|I save the file.", "Folder|carpeta|A place for files.|📁|/ˈfoʊldər/|The folder is empty."],
    match: [1, 2, 3, 4, 5],
    reading: "Sara is a university student. She uses many programs every day. She opens a text editor to write her homework. She saves every file in a folder called Class. She uses a browser to search for information. Sometimes she installs a new app on her phone. She never closes her work without saving it.",
    dialog: ["Hi Leo! What program do you use for your homework?", "I use a text editor. It is simple and fast.", "Does it save your files automatically?", "No, it doesn't. I save them with the keyboard. I press Control and S.", "Where do you save your files?", "I save them in a folder called Homework.", "Do you use a browser too?", "Yes, I do. I open the browser every day to search for information.", "Do you install many apps on your laptop?", "No, I don't. I install only the useful apps. My laptop is old.", "That is a good idea. I want a new app for notes.", "The app store has many notes apps. Search for one and install it."],
    gaps: [["I use a text ___.", "editor"], ["I save them in a ___ called Homework.", "folder"], ["I install only the ___ apps.", "useful"]],
    speakQ: ["What is your favorite app or program?", "What does it do?", "When do you use it?"],
    model: "My favorite app is a browser. I use it every day. It opens websites. I search for information with it.",
    prompt: "Describe your favorite app or program. What is it? What does it do? When do you use it? Why do you like it?",
    example: "My favorite app is a text editor. I use it every day. I write my homework and my notes with it. It saves my files in a folder. It is simple and fast. I like it because it is easy to use.",
    quiz: {
      reading: [["Where does Sara save her files?", ["In a folder called Class", "On a printer", "In the browser"], 0], ["What does Sara use to search for information?", ["A browser", "A text editor"], 0], ["True or false: Sara closes her work without saving it.", ["True", "False"], 1]],
      listening: [["What does Leo use for his homework?", ["A text editor", "A game"], 0], ["How does Leo save his files?", ["With the keyboard", "Automatically"], 0], ["Why does Leo install only useful apps?", ["His laptop is old", "Apps are expensive"], 0]]
    }
  },
  { /* Unidad 3 */
    words: ["Browser|navegador|A program for visiting websites.|🧭|/ˈbraʊzər/|I use a browser every day.", "Website|sitio web|A group of pages on the internet.|🌐|/ˈwebsaɪt/|This website is useful.", "Email|correo electrónico|A digital letter you send online.|📧|/ˈiːmeɪl/|I send an email to my teacher.", "Message|mensaje|A short text for a person.|💬|/ˈmesɪdʒ/|I read a message from my friend.", "Link|enlace|A word or button that opens a page.|🔗|/lɪŋk/|Click the link.", "Download|descargar|To get a file from the internet.|📥|/ˈdaʊnloʊd/|I download the file."],
    match: [1, 2, 3, 4, 5],
    reading: "Luis is online every day. In the morning, he reads his email. He answers messages from his teacher and his friends. Then he opens his browser and visits a website for his class. He clicks a link and downloads a file. At night, he watches videos and chats with his friends.",
    dialog: ["Hi Ana! What do you do online every day?", "I read my email and I chat with my friends.", "Who do you write to?", "I write to my teacher and my family.", "When do you check your email?", "I check it in the morning and at night.", "Where do you search for information?", "I search on Google. I open my browser and type a question.", "How do you save a useful page?", "I copy the link and send it in a message.", "Why do you download so many files?", "Because my classes need them. I download them from the school website."],
    gaps: [["I read my ___ and I chat with my friends.", "email"], ["I open my ___ and type a question.", "browser"], ["I copy the ___ and send it in a message.", "link"]],
    speakQ: ["What do you do online every day?", "Who do you write to?", "When do you use the internet?"],
    model: "I use the internet every day. I read my email in the morning. I send messages to my friends. I search for information for my classes.",
    prompt: "Describe what you do online. Which websites do you visit? Who do you write to? When do you use the internet?",
    example: "I use the internet every day. In the morning I read my email. I write messages to my friends and my teacher. I visit websites for my classes. I download files for my homework. At night I watch videos. I like the internet because it is useful.",
    quiz: {
      reading: [["When does Luis read his email?", ["In the morning", "At night"], 0], ["What does Luis download?", ["A file", "A game"], 0], ["True or false: Luis watches videos in the morning.", ["True", "False"], 1]],
      listening: [["Who does Ana write to?", ["Her teacher and her family", "Only her friends"], 0], ["Where does Ana search for information?", ["On Google", "On the radio"], 0], ["Why does Ana download files?", ["Her classes need them", "She likes games"], 0]]
    }
  },
  { /* Unidad 4 */
    words: ["Code|código|Instructions that a computer reads.|🧑‍💻|/koʊd/|I write code every day.", "Program|programa|A set of instructions for a task.|⚙️|/ˈproʊɡræm/|This program is simple.", "Language|lenguaje|A way to write code.|🔤|/ˈlæŋɡwɪdʒ/|Python is a programming language.", "Run|ejecutar|To start a program.|▶️|/rʌn/|Run the program.", "Error|error|A problem in the code.|❌|/ˈerər/|The error is in line two.", "Save|guardar|To keep your work.|💾|/seɪv/|Save your file."],
    match: [0, 1, 3, 4, 5],
    reading: "How do you make a simple program? Follow these steps. First, open the code editor. Then, write your code. Next, save the file. After that, run the program. Finally, check for errors and fix them. Do not forget to save your work again.",
    dialog: ["Teacher, how do I make my first program?", "First, open the code editor.", "Okay, it is open. What do I do next?", "Write your code. Use the Python language.", "I wrote two lines. Now what?", "Save the file. Give it a name.", "Done. How do I start the program?", "Click the Run button.", "Oh no! I see a red message. It says error.", "Don't worry. Read the message carefully. It shows the line with the problem.", "The problem is a missing quote.", "Good. Fix it, save the file and run the program again.", "It works! Thank you, teacher.", "Great job. Finally, always save your work."],
    gaps: [["Write your code. Use the ___ language.", "Python"], ["Save the file. Give it a ___.", "name"], ["Fix it, save the file and ___ the program again.", "run"]],
    speakQ: ["What do you do first when you program?", "What do you do next?", "What do you do at the end?"],
    model: "I am learning to program. First, I open the editor. Then, I write the code. Next, I save the file. Finally, I run the program.",
    prompt: "Explain a simple process, for example how to make a program or how to send an email. Use First, Then, Next and Finally.",
    example: "How to send an email. First, open your email app. Then, click New message. Next, write the address and your text. After that, click Send. Finally, check that the message is in the Sent folder. It is easy!",
    quiz: {
      reading: [["What do you do first?", ["Open the code editor", "Run the program"], 0], ["What do you do after you write your code?", ["Save the file", "Close the computer"], 0], ["True or false: You check for errors after you run the program.", ["True", "False"], 0]],
      listening: [["What language does the student use?", ["Python", "Spanish"], 0], ["What does the red message say?", ["Error", "Save"], 0], ["What is the problem in the code?", ["A missing quote", "A missing file"], 0]]
    }
  },
  { /* Unidad 5 */
    words: ["Network|red|Devices that are connected.|🕸️|/ˈnetwɜːrk/|The network is fast.", "Router|enrutador|A device that shares the internet.|📡|/ˈraʊtər/|The router is on the desk.", "Wi-Fi|Wi-Fi|Internet without cables.|📶|/ˈwaɪfaɪ/|There is free Wi-Fi here.", "Cable|cable|A wire that connects devices.|🔌|/ˈkeɪbəl/|The cable is under the table.", "Server|servidor|A computer that gives information to other computers.|🗄️|/ˈsɜːrvər/|The server is in another room.", "Connection|conexión|A link between devices or to the internet.|🔗|/kəˈnekʃən/|My connection is slow."],
    match: [0, 1, 2, 3, 4],
    reading: "There is a small computer lab at our school. There are ten computers and one printer. The router is on the shelf, next to the window. There are two cables under the desk. Today the Wi-Fi is slow because there are many students in the lab. The teacher is near the router and she checks the connection.",
    dialog: ["Excuse me, is there Wi-Fi in this room?", "Yes, there is. The network is called UTN-Student.", "It doesn't work on my laptop. Is the router on?", "Let me check. There is a router on the shelf, next to the window.", "Oh yes, I see it. There is a green light.", "Good. Is your laptop near the router?", "No, it is at the back of the room.", "The signal is weak there. Move your laptop closer.", "Is there a cable I can use?", "Yes, there are two cables under the desk.", "Great! I connect the cable to my laptop. Now there is a connection.", "Perfect. Are there any other problems?", "No, there aren't. Thank you!"],
    gaps: [["Is there ___ in this room?", "Wi-Fi"], ["The router is on the ___, next to the window.", "shelf"], ["There are two cables ___ the desk.", "under"]],
    speakQ: ["Is there Wi-Fi in your house?", "Where is the router?", "How many devices are in your network?"],
    model: "There is a router in my house. It is in the living room. There are three devices in my network. The Wi-Fi is fast.",
    prompt: "Describe the network in your house or at school. Is there Wi-Fi? Where is the router? How many devices are there? Is the connection fast or slow?",
    example: "There is Wi-Fi in my house. The router is in the living room, near the television. There are five devices in my network. There are two phones, two laptops and a tablet. The connection is fast in the morning. It is slow at night because everybody is online.",
    quiz: {
      reading: [["Where is the router?", ["On the shelf", "Under the desk"], 0], ["How many computers are in the lab?", ["Ten", "Two"], 0], ["Why is the Wi-Fi slow today?", ["Many students are in the lab", "The router is off"], 0]],
      listening: [["What is the name of the network?", ["UTN-Student", "UTN-Teacher"], 0], ["Where are the cables?", ["Under the desk", "On the shelf"], 0], ["Why is the signal weak?", ["The laptop is far from the router", "The cable is broken"], 0]]
    }
  },
  { /* Unidad 6 */
    words: ["Password|contraseña|A secret word to enter an account.|🔑|/ˈpæswɜːrd/|My password is long.", "Account|cuenta|Your personal profile in a service.|👤|/əˈkaʊnt/|I have an email account.", "Virus|virus|A harmful program.|🦠|/ˈvaɪrəs/|The file has a virus.", "Lock|bloquear|To close with security.|🔒|/lɑːk/|Lock your screen.", "Privacy|privacidad|Keeping your personal data safe.|🛡️|/ˈpraɪvəsi/|Privacy is important.", "Update|actualizar|To install a new version.|🔄|/ʌpˈdeɪt/|Update your software."],
    match: [0, 1, 2, 3, 5],
    reading: "Stay safe online. Use a long password with letters and numbers. You can't share your password with other people. You can use a different password for each account. Lock your screen when you leave your computer. Don't open strange links, because they can have a virus. Update your software often.",
    dialog: ["Can I use my name as my password?", "No, you can't. It isn't safe.", "What can I use?", "You can use a long phrase with numbers and symbols.", "Can I use the same password for all my accounts?", "No, you can't. Use a different password for each account.", "Can I tell my best friend my password?", "No, never share it. Keep it secret.", "What can I do when I leave the room?", "Lock your screen first.", "I received a strange link. Can I open it?", "No, don't open it. It can have a virus. Delete the message.", "Can I update my software today?", "Yes, you can. Update it now. It makes your computer safer."],
    gaps: [["Can I use my name as my ___?", "password"], ["Use a different password for each ___.", "account"], ["Lock your ___ first.", "screen"]],
    speakQ: ["What do you use to protect your account?", "What can't you share with other people?", "What do you do when you leave your computer?"],
    model: "I protect my account. I use a long password. I don't share it with other people. I lock my screen and I update my software.",
    prompt: "Write safety tips for students. What can they do? What can't they do? Use can, can't and commands.",
    example: "Use a long password. You can use letters, numbers and symbols. You can't share your password with other people. Lock your screen when you leave your computer. Don't open strange links. Update your software often.",
    quiz: {
      reading: [["What kind of password is safe?", ["A long password with letters and numbers", "Your own name"], 0], ["True or false: You can share your password with friends.", ["True", "False"], 1], ["Why can't you open strange links?", ["They can have a virus", "They are very long"], 0]],
      listening: [["Can the student use his name as a password?", ["No, he can't", "Yes, he can"], 0], ["What can he do when he leaves the room?", ["Lock the screen", "Turn off the Wi-Fi"], 0], ["What must he do with the strange link?", ["Delete the message", "Open it"], 0]]
    }
  }
];
/* Criterios de revision de Writing (del profesor) */
var EIT_CRITERIA = ["Vocabulary", "Grammar", "Sentence structure", "Task completion"];
