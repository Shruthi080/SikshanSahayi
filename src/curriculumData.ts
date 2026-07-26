// src/curriculumData.ts
// State Board Curriculum Data
// Supports: Karnataka KSEEB, CBSE, and extensible to other state boards
// This replaces hardcoded NCERT with structured, queryable curriculum

export interface Chapter {
  id: string;
  number: number;
  title: string;
  titleKannada?: string;
  titleHindi?: string;
  summary: string;
  learningObjectives: string[];
  keyConcepts: string[];
  suggestedActivities: string[];
  assessmentIdeas: string[];
}

export interface StateBoardBook {
  id: string;
  board: string; // "KSEEB", "CBSE", "TN-Samacheer", etc.
  grade: number;
  subject: string;
  subjectKannada?: string;
  subjectHindi?: string;
  language: string; // Primary medium
  chapters: Chapter[];
}

// ============================================================
// KARNATAKA KSEEB - Grade 8 Science (Kannada/English medium)
// ============================================================
export const KSEEB_GRADE8_SCIENCE: StateBoardBook = {
  id: "kseeb-g8-sci",
  board: "KSEEB",
  grade: 8,
  subject: "Science",
  subjectKannada: "ವಿಜ್ಞಾನ",
  language: "kannada",
  chapters: [
    {
      id: "kseeb-g8-sci-c1",
      number: 1,
      title: "Force and Pressure",
      titleKannada: "ಬಲ ಮತ್ತು ಒತ್ತಡ",
      summary: "Understanding push and pull forces, types of forces, and pressure as force per unit area. Applications in daily life including tools, transport, and nature.",
      learningObjectives: [
        "Define force and identify different types (contact and non-contact)",
        "Explain pressure and its relationship with area",
        "Apply concepts to real-life situations in rural settings",
        "Design simple experiments to demonstrate force and pressure",
      ],
      keyConcepts: [
        "Contact forces (muscular, friction)",
        "Non-contact forces (magnetic, gravitational)",
        "Pressure = Force / Area",
        "Applications: sharp knives, broad feet of camels, tractor tyres",
        "Atmospheric pressure",
      ],
      suggestedActivities: [
        "Press a pencil from both ends and observe which end hurts more",
        "Use a blunt and sharp nail on a wooden board to compare pressure",
        "Observe and discuss why tractors have broad tyres",
        "Demonstrate atmospheric pressure using a glass of water and cardboard",
        "Compare footprints of different animals/birds in soft mud",
      ],
      assessmentIdeas: [
        "Why do tractors have broad tyres? Explain using pressure concept.",
        "Calculate pressure when 20N force acts on 4 square meter area.",
        "Identify force types in given scenarios (throwing ball, magnet attracting iron, pushing cart)",
        "Why does a sharp knife cut better than a blunt one?",
        "Design an experiment to show that pressure increases when area decreases",
      ],
    },
    {
      id: "kseeb-g8-sci-c2",
      number: 2,
      title: "Friction",
      titleKannada: "ಘರ್ಷಣೆ",
      summary: "Types of friction, factors affecting friction, methods to increase and decrease friction. Importance in daily life, transport, and machinery.",
      learningObjectives: [
        "Define friction and identify its types",
        "List factors affecting friction (surface, weight, lubrication)",
        "Suggest methods to increase or decrease friction as needed",
        "Explain importance of friction in walking, vehicles, and machines",
      ],
      keyConcepts: [
        "Static friction",
        "Sliding friction",
        "Rolling friction",
        "Fluid friction",
        "Lubrication",
        "Tread patterns on tyres",
      ],
      suggestedActivities: [
        "Slide a book on different surfaces (rough ground, smooth floor, oiled surface)",
        "Roll a ball vs slide a block on an inclined wooden plank",
        "Observe and compare tread patterns of bicycle, motorcycle, and tractor tyres",
        "Sprinkle powder on a surface and observe change in friction",
        "Discuss why it is difficult to walk on slippery surfaces",
      ],
      assessmentIdeas: [
        "Why are grooves made on tyres? Explain with friction concept.",
        "Why do we sprinkle powder on a carrom board before playing?",
        "Explain why it is difficult to walk on ice or oily floor.",
        "List three ways to reduce friction and three ways to increase it.",
        "Why do sports shoes have studs on their soles?",
      ],
    },
    {
      id: "kseeb-g8-sci-c3",
      number: 3,
      title: "Sound",
      titleKannada: "ಧ್ವನಿ",
      summary: "Production of sound through vibration, propagation through different media, characteristics of sound (pitch, loudness, quality), and noise pollution prevention.",
      learningObjectives: [
        "Explain how sound is produced through vibration",
        "Describe sound propagation through solids, liquids, and gases",
        "Identify characteristics of sound: pitch, loudness, and quality",
        "Suggest ways to reduce noise pollution in the community",
      ],
      keyConcepts: [
        "Vibration",
        "Medium required for sound propagation",
        "Amplitude (loudness)",
        "Frequency (pitch)",
        "Quality/timbre",
        "Noise pollution and its effects",
      ],
      suggestedActivities: [
        "Pluck a rubber band and observe vibration while sound is produced",
        "Listen to a ticking clock through air, water (in bucket), and wood (table)",
        "Make a simple string telephone using two cups and a thread",
        "Observe how pitch changes when blowing across bottles with different water levels",
        "Identify sources of noise pollution in the village and discuss solutions",
      ],
      assessmentIdeas: [
        "Why can\'t we hear sound on the moon?",
        "What determines the pitch of a sound? Give an example from daily life.",
        "Suggest three ways to reduce noise pollution in your village.",
        "Why does a tabla produce different sounds when different parts are struck?",
        "Explain why sound travels faster through solids than gases.",
      ],
    },
    {
      id: "kseeb-g8-sci-c4",
      number: 4,
      title: "Chemical Effects of Electric Current",
      titleKannada: "ವಿದ್ಯುತ್ ಪ್ರವಾಹದ ರಸಾಯನಿಕ ಪರಿಣಾಮಗಳು",
      summary: "Conductors and insulators, electrolysis, electroplating, and chemical effects of electric current in daily life. Safety with electricity.",
      learningObjectives: [
        "Distinguish between conductors and insulators with examples",
        "Explain electrolysis with practical examples",
        "Describe electroplating process and its applications",
        "Demonstrate LED test for conductivity",
      ],
      keyConcepts: [
        "Conductors (metals, graphite, salt water)",
        "Insulators (rubber, plastic, wood, air)",
        "Electrolysis of water",
        "Electroplating (coating with metal)",
        "LED conductivity test",
        "Safety with electrical appliances",
      ],
      suggestedActivities: [
        "Test various materials (coin, rubber, wood, salt water) with battery and LED",
        "Perform electrolysis of water using iron nails and 9V battery",
        "Simple electroplating: coat an iron nail with copper using copper sulphate solution",
        "Classify household items as conductors or insulators",
        "Discuss why electrical wires have plastic coating",
      ],
      assessmentIdeas: [
        "Why are handles of electric irons made of plastic?",
        "What happens during electroplating? Name two objects that are electroplated.",
        "Name two conductors and two insulators found in your home.",
        "Why do we add salt to water during electrolysis?",
        "Explain the LED test for checking conductivity.",
      ],
    },
    {
      id: "kseeb-g8-sci-c5",
      number: 5,
      title: "Some Natural Phenomena",
      titleKannada: "ಕೆಲವು ನೈಸರ್ಗಿಕ ಘಟನೆಗಳು",
      summary: "Lightning, earthquakes, and safety measures. Understanding causes, effects, and precautions during natural disasters.",
      learningObjectives: [
        "Explain causes of lightning and thunderstorms",
        "Describe earthquake causes and safety measures",
        "List precautions to take during natural disasters",
        "Understand the working of a lightning conductor",
      ],
      keyConcepts: [
        "Electric discharge",
        "Thunderstorms",
        "Seismograph",
        "Richter scale",
        "Lightning conductor",
        "Earthquake safety measures",
      ],
      suggestedActivities: [
        "Demonstrate static electricity by rubbing a comb on hair and attracting paper bits",
        "Discuss village experiences with lightning and traditional safety practices",
        "Map safe spots in the school building for earthquake evacuation",
        "Observe clouds before rain and discuss thunderstorm formation",
        "Role-play earthquake safety drill",
      ],
      assessmentIdeas: [
        "Why is it safer to sit inside a car during lightning?",
        "What should you do during an earthquake? List five safety measures.",
        "Explain the working of a lightning conductor on tall buildings.",
        "Why do we hear thunder after seeing lightning?",
        "What is the Richter scale? How does it measure earthquakes?",
      ],
    },
    {
      id: "kseeb-g8-sci-c6",
      number: 6,
      title: "Light",
      titleKannada: "ಬೆಳಕು",
      summary: "Nature of light, reflection, laws of reflection, regular and diffused reflection, multiple images, and sunlight composition.",
      learningObjectives: [
        "Explain that light travels in straight lines",
        "State and demonstrate laws of reflection",
        "Distinguish between regular and diffused reflection",
        "Explain formation of multiple images and dispersion of light",
      ],
      keyConcepts: [
        "Rectilinear propagation",
        "Laws of reflection",
        "Regular vs diffused reflection",
        "Multiple images (periscope, kaleidoscope)",
        "Dispersion of light (VIBGYOR)",
        "Human eye structure",
      ],
      suggestedActivities: [
        "Use two mirrors to create multiple images and observe patterns",
        "Make a simple periscope using mirrors and cardboard tube",
        "Observe rainbow formation using a prism or water spray in sunlight",
        "Test which materials reflect light best (mirror, aluminium foil, white paper, black cloth)",
        "Discuss why we see our reflection in still water but not in flowing water",
      ],
      assessmentIdeas: [
        "State two laws of reflection with a diagram.",
        "Why can we see our face in a mirror but not in a wall?",
        "Explain why a kaleidoscope produces beautiful patterns.",
        "What is dispersion of light? Name the seven colours.",
        "Why do we see a rainbow after rain?",
      ],
    },
    {
      id: "kseeb-g8-sci-c7",
      number: 7,
      title: "Stars and the Solar System",
      titleKannada: "ನಕ್ಷತ್ರಗಳು ಮತ್ತು ಸೌರ ಕುಟುಂಬ",
      summary: "Celestial objects, phases of the moon, constellations, solar system planets, and artificial satellites.",
      learningObjectives: [
        "Identify different celestial objects",
        "Explain phases of the moon",
        "Recognize major constellations",
        "Describe the solar system and its components",
      ],
      keyConcepts: [
        "Moon phases (new moon, full moon, crescent)",
        "Constellations (Ursa Major, Orion, Cassiopeia)",
        "Planets and their characteristics",
        "Asteroids, comets, meteors",
        "Artificial satellites (INSAT, IRS)",
        "Light year",
      ],
      suggestedActivities: [
        "Observe moon phases for one month and maintain a diary",
        "Identify Ursa Major (Saptarishi) and Orion constellations in the night sky",
        "Create a scale model of the solar system using beads and string",
        "Discuss how farmers traditionally used moon phases for agriculture",
        "Research Indian satellites and their purposes",
      ],
      assessmentIdeas: [
        "Why do we see different phases of the moon?",
        "Name any three constellations visible from India.",
        "Why is Pluto no longer considered a planet?",
        "What is a light year? Why is it used to measure stellar distances?",
        "Name two Indian artificial satellites and their uses.",
      ],
    },
    {
      id: "kseeb-g8-sci-c8",
      number: 8,
      title: "Pollution of Air and Water",
      titleKannada: "ವಾಯು ಮತ್ತು ನೀರಿನ ಮಾಲಿನ್ಯ",
      summary: "Air pollution causes and effects, water pollution, purification methods, and individual responsibility for environmental protection.",
      learningObjectives: [
        "Identify major air and water pollutants",
        "Explain effects of pollution on health and environment",
        "Describe methods of water purification",
        "Suggest ways to reduce pollution at individual and community level",
      ],
      keyConcepts: [
        "Air pollutants (CO, SO2, NO2, particulate matter)",
        "Greenhouse effect and global warming",
        "Water pollutants (sewage, industrial waste, agricultural runoff)",
        "Water purification (filtration, chlorination, boiling)",
        "Ganga Action Plan",
        "Rainwater harvesting",
      ],
      suggestedActivities: [
        "Test water from different sources (well, tap, pond) for clarity and smell",
        "Observe and document sources of air pollution in the village",
        "Make a simple water filter using sand, gravel, and charcoal",
        "Discuss traditional rainwater harvesting methods in Karnataka",
        "Create posters on reducing pollution for community awareness",
      ],
      assessmentIdeas: [
        "Name three air pollutants and their sources.",
        "What is the greenhouse effect? How does it cause global warming?",
        "Describe three methods to purify drinking water in rural areas.",
        "Why is rainwater harvesting important? Explain with local examples.",
        "Suggest five ways students can help reduce pollution in their village.",
      ],
    },
  ],
};

// ============================================================
// KARNATAKA KSEEB - Grade 8 Mathematics (Kannada/English medium)
// ============================================================
export const KSEEB_GRADE8_MATH: StateBoardBook = {
  id: "kseeb-g8-math",
  board: "KSEEB",
  grade: 8,
  subject: "Mathematics",
  subjectKannada: "ಗಣಿತ",
  language: "kannada",
  chapters: [
    {
      id: "kseeb-g8-math-c1",
      number: 1,
      title: "Rational Numbers",
      titleKannada: "ಪರಿಮೇಯ ಸಂಖ್ಯೆಗಳು",
      summary: "Properties of rational numbers, representation on number line, operations (addition, subtraction, multiplication, division), and finding rational numbers between two given numbers.",
      learningObjectives: [
        "Define rational numbers and identify their properties",
        "Represent rational numbers on a number line",
        "Perform operations on rational numbers",
        "Find rational numbers between two given rational numbers",
      ],
      keyConcepts: [
        "Closure property",
        "Commutativity",
        "Associativity",
        "Distributivity",
        "Additive inverse",
        "Multiplicative inverse (reciprocal)",
        "Rational numbers on number line",
      ],
      suggestedActivities: [
        "Represent fractions on a number line using a rope with markings",
        "Group activity: Verify properties with different rational number examples",
        "Real-life problems: Sharing food equally, dividing land among family members",
        "Find 5 rational numbers between 1/2 and 3/4",
        "Use a number line to compare rational numbers",
      ],
      assessmentIdeas: [
        "Find the additive inverse of -3/7.",
        "Verify commutativity for addition with two rational numbers of your choice.",
        "Word problem: Divide 5 rotis equally among 4 children. How much does each get?",
        "Find three rational numbers between 2/5 and 3/5.",
        "Simplify: (-3/4) × (2/-9) + (5/6)",
      ],
    },
    {
      id: "kseeb-g8-math-c2",
      number: 2,
      title: "Linear Equations in One Variable",
      titleKannada: "ಒಂದು ಚರರೇಖೀಯ ಸಮೀಕರಣಗಳು",
      summary: "Solving linear equations with variables on one or both sides, word problems, reducing equations to simpler form, and equations reducible to linear form.",
      learningObjectives: [
        "Solve linear equations with variables on one/both sides",
        "Formulate equations from word problems",
        "Reduce complex equations to linear form",
        "Apply linear equations to real-life situations",
      ],
      keyConcepts: [
        "Variable",
        "Equation",
        "Transposition",
        "Reducing equations",
        "Equations with variables on both sides",
        "Word problem formulation",
      ],
      suggestedActivities: [
        "Balance scale activity: Use stones and weights to demonstrate equation solving",
        "Create equations from village market scenarios (price of vegetables, wages)",
        "Peer teaching: Explain solution steps to a partner",
        "Solve age-related problems using family members\' ages",
        "Frame equations from pictures (balance puzzles)",
      ],
      assessmentIdeas: [
        "Solve: 3x + 5 = 20",
        "A farmer has 50 chickens and ducks. Ducks are 10 more than chickens. Find the numbers.",
        "Create a word problem for the equation: 2(x - 3) = 10",
        "Solve: (3x + 1)/2 = (2x - 1)/3",
        "The sum of three consecutive multiples of 8 is 888. Find the multiples.",
      ],
    },
    {
      id: "kseeb-g8-math-c3",
      number: 3,
      title: "Understanding Quadrilaterals",
      titleKannada: "ಚತುರ್ಭುಜಗಳ ಅರ್ಥೈಸುವಿಕೆ",
      summary: "Types of quadrilaterals, properties of parallelograms, rectangles, rhombuses, squares, and trapeziums. Angle sum property and diagonal properties.",
      learningObjectives: [
        "Classify quadrilaterals based on their properties",
        "Prove angle sum property of quadrilaterals",
        "Identify special quadrilaterals in surroundings",
        "Apply properties to solve problems",
      ],
      keyConcepts: [
        "Parallelogram (opposite sides parallel and equal)",
        "Rectangle (parallelogram with right angles)",
        "Rhombus (parallelogram with equal sides)",
        "Square (rectangle with equal sides)",
        "Trapezium (one pair of parallel sides)",
        "Angle sum property (360 degrees)",
        "Properties of diagonals",
      ],
      suggestedActivities: [
        "Collect quadrilateral-shaped items from surroundings (slate, book, door, window)",
        "Paper folding to demonstrate angle sum property",
        "Draw diagonals of different quadrilaterals and observe properties",
        "Make quadrilaterals using matchsticks and compare properties",
        "Identify quadrilateral types in the classroom and school building",
      ],
      assessmentIdeas: [
        "Find the angles of a parallelogram if one angle is 70 degrees.",
        "Why is a square a special type of rectangle? Explain.",
        "The diagonals of a rhombus measure 10 cm and 12 cm. Find its area.",
        "Identify quadrilateral types in your classroom with reasons.",
        "Prove that opposite angles of a parallelogram are equal.",
      ],
    },
    {
      id: "kseeb-g8-math-c4",
      number: 4,
      title: "Practical Geometry",
      titleKannada: "ವ್ಯಾವಹಾರಿಕ ರೇಖಾಗಣಿತ",
      summary: "Constructing quadrilaterals with given measurements using compass and ruler. Understanding when sufficient information is available for construction.",
      learningObjectives: [
        "Construct quadrilaterals with given data",
        "Understand necessity of sufficient information for construction",
        "Verify constructions by measurement",
        "Identify impossible constructions",
      ],
      keyConcepts: [
        "Construction steps",
        "Verification by measurement",
        "Compass and ruler usage",
        "Sufficient data for construction",
        "Special cases (square, rectangle, rhombus)",
      ],
      suggestedActivities: [
        "Construct a quadrilateral with 4 sides and 1 diagonal given",
        "Group challenge: Construct with minimal information and justify",
        "Peer verification: Exchange constructions and verify measurements",
        "Construct a rhombus with given side and one diagonal",
        "Discuss why certain combinations of data cannot construct a unique quadrilateral",
      ],
      assessmentIdeas: [
        "Construct quadrilateral ABCD with AB=4cm, BC=5cm, CD=4.5cm, DA=6cm, and diagonal AC=7cm.",
        "Why can\'t we construct a unique quadrilateral with only 3 sides given?",
        "Construct a rectangle with sides 5 cm and 3 cm. Measure its diagonals.",
        "Construct a rhombus with side 4.5 cm and one diagonal 6 cm.",
        "What minimum information is needed to construct a square?",
      ],
    },
    {
      id: "kseeb-g8-math-c5",
      number: 5,
      title: "Data Handling",
      titleKannada: "ದತ್ತಾಂಶ ನಿರ್ವಹಣೆ",
      summary: "Organizing data, pictographs, bar graphs, double bar graphs, pie charts, and basic probability. Interpreting data from real-life situations.",
      learningObjectives: [
        "Organize raw data into frequency tables",
        "Create and interpret bar graphs, double bar graphs, and pie charts",
        "Understand basic probability concepts",
        "Apply data handling to real-life situations",
      ],
      keyConcepts: [
        "Frequency distribution",
        "Bar graph",
        "Double bar graph",
        "Pie chart",
        "Probability (chance)",
        "Data organization and representation",
      ],
      suggestedActivities: [
        "Survey: Favorite fruits in class and create a bar graph",
        "Collect rainfall data from village elders and make a chart",
        "Coin toss experiment: Record 50 tosses and calculate probability",
        "Create a pie chart showing time spent on different activities in a day",
        "Compare heights of boys and girls using a double bar graph",
      ],
      assessmentIdeas: [
        "Create a pie chart for given data on village crop production.",
        "What is the probability of getting a head when a coin is tossed?",
        "Interpret the bar graph showing school attendance over a week.",
        "A bag has 3 red, 2 blue, and 5 green marbles. What is the probability of drawing a red marble?",
        "Collect data on vehicles passing your village road in 30 minutes and represent it.",
      ],
    },
    {
      id: "kseeb-g8-math-c6",
      number: 6,
      title: "Squares and Square Roots",
      titleKannada: "ವರ್ಗಗಳು ಮತ್ತು ವರ್ಗಮೂಲಗಳು",
      summary: "Properties of square numbers, finding squares and square roots, methods of finding square roots (prime factorization, division method), and applications.",
      learningObjectives: [
        "Identify properties of square numbers",
        "Find squares of numbers using patterns",
        "Find square roots by prime factorization and division method",
        "Apply square roots to real-life problems",
      ],
      keyConcepts: [
        "Properties of square numbers (ends with 0,1,4,5,6,9)",
        "Sum of consecutive odd numbers",
        "Pythagorean triplets",
        "Prime factorization method for square root",
        "Division method for square root",
        "Estimating square roots",
      ],
      suggestedActivities: [
        "Find squares of numbers from 1 to 30 and observe patterns",
        "Use unit squares to form perfect squares and verify",
        "Find square roots using prime factorization (grouping method)",
        "Apply Pythagoras theorem to find diagonal of a rectangular field",
        "Estimate square roots of non-perfect squares using number line",
      ],
      assessmentIdeas: [
        "Find the square root of 1764 using prime factorization.",
        "Find the smallest number by which 180 must be multiplied to make it a perfect square.",
        "A gardener has 1000 plants. He wants to plant them in such a way that the number of rows equals the number of columns. Find the minimum number of additional plants needed.",
        "Find the square root of 2304 by division method.",
        "Check whether 90 is a perfect square. If not, find the nearest perfect squares.",
      ],
    },
    {
      id: "kseeb-g8-math-c7",
      number: 7,
      title: "Cubes and Cube Roots",
      titleKannada: "ಘನಗಳು ಮತ್ತು ಘನಮೂಲಗಳು",
      summary: "Properties of cube numbers, finding cubes and cube roots, prime factorization method for cube roots, and applications in volume calculations.",
      learningObjectives: [
        "Identify properties of cube numbers",
        "Find cubes of numbers",
        "Find cube roots by prime factorization",
        "Apply cubes and cube roots to volume problems",
      ],
      keyConcepts: [
        "Properties of cube numbers",
        "Cube root by prime factorization",
        "Estimating cube roots",
        "Volume of cube = side³",
        "Perfect cubes",
      ],
      suggestedActivities: [
        "Make cubes using unit cubes and verify volume formula",
        "Find cube roots using prime factorization grouping",
        "Calculate volume of a cubical water tank in the village",
        "Find which numbers from 1 to 100 are perfect cubes",
        "Estimate cube roots of non-perfect cubes",
      ],
      assessmentIdeas: [
        "Find the cube root of 3375 using prime factorization.",
        "Find the smallest number by which 256 must be divided to make it a perfect cube.",
        "A cubical box has volume 216 cubic cm. Find the length of its side.",
        "Is 243 a perfect cube? If not, find the nearest perfect cubes.",
        "Find the cube root of 5832.",
      ],
    },
    {
      id: "kseeb-g8-math-c8",
      number: 8,
      title: "Comparing Quantities",
      titleKannada: "ಪ್ರಮಾಣಗಳನ್ನು ಹೋಲಿಸುವುದು",
      summary: "Ratios, percentages, profit and loss, simple interest, compound interest, and applications in daily financial transactions.",
      learningObjectives: [
        "Convert ratios to percentages and vice versa",
        "Calculate profit, loss, and discount",
        "Compute simple interest and compound interest",
        "Apply to real-life financial situations",
      ],
      keyConcepts: [
        "Ratio and proportion",
        "Percentage",
        "Profit and loss percentage",
        "Discount",
        "Simple Interest (SI = PRT/100)",
        "Compound Interest",
        "Sales tax and VAT",
      ],
      suggestedActivities: [
        "Visit a local shop and calculate profit/loss on items sold",
        "Calculate simple interest on a farmer\'s loan from village money lender",
        "Compare prices during sale season and calculate discount percentage",
        "Calculate compound interest on a fixed deposit for 2 years",
        "Prepare a budget for a village festival using percentages",
      ],
      assessmentIdeas: [
        "A shopkeeper buys a radio for Rs. 800 and sells it for Rs. 950. Find profit percentage.",
        "Calculate simple interest on Rs. 5000 at 8% per annum for 3 years.",
        "The population of a village increases by 10% every year. If current population is 2000, what will it be after 2 years?",
        "An article marked at Rs. 800 is sold for Rs. 680. Find discount percentage.",
        "Calculate compound interest on Rs. 10000 for 2 years at 10% per annum compounded annually.",
      ],
    },
  ],
};

// ============================================================
// KARNATAKA KSEEB - Grade 5 Environmental Studies (Primary)
// ============================================================
export const KSEEB_GRADE5_SCIENCE: StateBoardBook = {
  id: "kseeb-g5-sci",
  board: "KSEEB",
  grade: 5,
  subject: "Environmental Studies",
  subjectKannada: "ಪರಿಸರ ಅಧ್ಯಯನ",
  language: "kannada",
  chapters: [
    {
      id: "kseeb-g5-sci-c1",
      number: 1,
      title: "Super Senses",
      titleKannada: "ಅದ್ಭುತ ಇಂದ್ರಿಯಗಳು",
      summary: "How animals use their senses for survival, adaptation, and communication. Comparing human and animal senses.",
      learningObjectives: [
        "Identify different senses in animals",
        "Explain how animals use senses for survival",
        "Compare human and animal senses",
        "Appreciate diversity in sensory abilities",
      ],
      keyConcepts: [
        "Senses (sight, hearing, smell, touch, taste)",
        "Adaptation",
        "Survival strategies",
        "Communication in animals",
        "Echolocation in bats",
        "Antennae in insects",
      ],
      suggestedActivities: [
        "Blindfold walk to understand importance of sight",
        "Listen to sounds in school ground and identify sources",
        "Observe ants and discuss their sensing abilities (antennae)",
        "Discuss how dogs use smell for tracking",
        "Compare human night vision with owl\'s vision",
      ],
      assessmentIdeas: [
        "How does a mosquito find you in the dark?",
        "Why do snakes flick their tongues?",
        "Name an animal with each super sense and explain.",
        "How do bats navigate in complete darkness?",
        "Why can\'t humans hear sounds that dogs can hear?",
      ],
    },
    {
      id: "kseeb-g5-sci-c2",
      number: 2,
      title: "A Snake Charmer\'s Story",
      titleKannada: "ಹಾವು ಆಟಗಾರನ ಕಥೆ",
      summary: "Understanding snakes, their importance in ecosystem, dispelling myths, and conservation. Traditional knowledge and modern science.",
      learningObjectives: [
        "Describe characteristics of snakes",
        "Explain role of snakes in ecosystem",
        "Dispel common myths about snakes",
        "Appreciate need for snake conservation",
      ],
      keyConcepts: [
        "Ecosystem balance",
        "Food chain (snakes eat rats)",
        "Myths vs facts about snakes",
        "Snake identification (venomous vs non-venomous)",
        "Conservation",
        "Traditional snake charming",
      ],
      suggestedActivities: [
        "Discuss village stories about snakes and separate myths from facts",
        "Create poster: \'Snakes are friends, not enemies\'",
        "Interview village elder about snake encounters and traditional knowledge",
        "Research which snakes are found in Karnataka and which are venomous",
        "Discuss what to do if someone is bitten by a snake",
      ],
      assessmentIdeas: [
        "Why should we not kill snakes?",
        "What do snakes eat? How does this help farmers?",
        "Name three myths about snakes and correct them with facts.",
        "How can you tell if a snake is venomous or not? (General guidelines)",
        "What is the role of snakes in controlling rat population?",
      ],
    },
    {
      id: "kseeb-g5-sci-c3",
      number: 3,
      title: "From Tasting to Digesting",
      titleKannada: "ರುಚಿ ನೋಡುವುದರಿಂದ ಜೀರ್ಣಕ್ರಿಯೆಯವರೆಗೆ",
      summary: "Human digestive system, food journey from mouth to stomach, and healthy eating habits. Traditional foods and nutrition.",
      learningObjectives: [
        "Trace food journey through digestive system",
        "Identify organs involved in digestion",
        "Suggest healthy eating habits",
        "Appreciate traditional nutritious foods",
      ],
      keyConcepts: [
        "Mouth (chewing, saliva)",
        "Oesophagus",
        "Stomach (acid, churning)",
        "Small intestine (nutrient absorption)",
        "Large intestine (water absorption)",
        "Digestion and nutrition",
        "Balanced diet",
      ],
      suggestedActivities: [
        "Chew bread slowly and observe taste change (starch to sugar by saliva)",
        "Draw and label digestive system on chart paper",
        "Discuss traditional healthy foods in village (ragi, jowar, greens)",
        "Prepare a balanced meal chart for a day using local foods",
        "Discuss why we should not eat too fast or talk while eating",
      ],
      assessmentIdeas: [
        "Why do we chew food properly?",
        "Name organs of digestive system in order from mouth to exit.",
        "Suggest three healthy eating habits for your family.",
        "What happens to food in the stomach?",
        "Why is ragi considered a nutritious food in Karnataka?",
      ],
    },
    {
      id: "kseeb-g5-sci-c4",
      number: 4,
      title: "Mangoes Round the Year",
      titleKannada: "ವರ್ಷ ಪೂರ್ತಿ ಮಾವು",
      summary: "Seasonal fruits, food preservation methods, and importance of eating seasonal foods. Traditional preservation techniques.",
      learningObjectives: [
        "Identify seasonal and non-seasonal fruits",
        "Explain methods of food preservation",
        "Appreciate importance of eating seasonal foods",
        "Describe traditional preservation methods",
      ],
      keyConcepts: [
        "Seasonal fruits",
        "Food preservation (drying, pickling, jam making)",
        "Nutritional value of seasonal foods",
        "Traditional methods (sun drying, salt preservation)",
        "Storage methods",
      ],
      suggestedActivities: [
        "List fruits available in each season in your village",
        "Observe and document traditional mango preservation (pickle, papad)",
        "Make a simple sun-dried fruit at home",
        "Discuss why grandmother\'s pickles last long without refrigerator",
        "Compare nutritional value of fresh vs preserved foods",
      ],
      assessmentIdeas: [
        "Why should we eat seasonal fruits?",
        "Name three methods of food preservation used in your home.",
        "Why do we add salt and oil while making pickles?",
        "What are the advantages and disadvantages of preserved foods?",
        "How did people preserve food before refrigerators?",
      ],
    },
    {
      id: "kseeb-g5-sci-c5",
      number: 5,
      title: "Seeds and Seeds",
      titleKannada: "ಬೀಜಗಳು ಮತ್ತು ಬೀಜಗಳು",
      summary: "Structure of seeds, germination process, seed dispersal methods, and importance of seeds in agriculture.",
      learningObjectives: [
        "Identify parts of a seed",
        "Explain germination process",
        "Describe different seed dispersal methods",
        "Appreciate importance of seed preservation",
      ],
      keyConcepts: [
        "Seed structure (cotyledon, embryo, seed coat)",
        "Germination (conditions: water, air, warmth)",
        "Seed dispersal (wind, water, animals, explosion)",
        "Seed banks",
        "Agricultural importance",
      ],
      suggestedActivities: [
        "Soak seeds overnight and observe germination over a week",
        "Dissect a soaked seed and identify parts",
        "Collect seeds with different dispersal mechanisms and classify",
        "Discuss how farmers select and preserve seeds for next season",
        "Grow a small plant in a pot and observe growth stages",
      ],
      assessmentIdeas: [
        "What are the conditions necessary for germination?",
        "Name three ways seeds are dispersed and give examples.",
        "Why do some seeds not germinate even when conditions are right?",
        "What is the role of cotyledons in a seed?",
        "Why is it important for farmers to preserve good quality seeds?",
      ],
    },
  ],
};

// ============================================================
// CBSE books (for comparison/secondary use)
// ============================================================
export const CBSE_BOOKS: StateBoardBook[] = [
  {
    id: "cbse-g8-sci",
    board: "CBSE",
    grade: 8,
    subject: "Science",
    language: "english",
    chapters: [
      {
        id: "cbse-g8-sci-c1",
        number: 1,
        title: "Crop Production and Management",
        summary: "Agricultural practices, crop production techniques, and management for sustainable farming.",
        learningObjectives: [
          "Understand agricultural practices",
          "Identify types of crops (Kharif and Rabi)",
          "Explain management techniques",
        ],
        keyConcepts: ["Kharif crops", "Rabi crops", "Irrigation", "Fertilizers", "Pest control", "Crop rotation"],
        suggestedActivities: [
          "Visit nearby farm and observe agricultural practices",
          "Identify crop types grown in the village",
          "Discuss traditional vs modern farming methods",
        ],
        assessmentIdeas: [
          "Difference between Kharif and Rabi crops with examples.",
          "Why is crop rotation important?",
          "Name two modern irrigation methods and explain.",
        ],
      },
      {
        id: "cbse-g8-sci-c2",
        number: 2,
        title: "Microorganisms: Friend and Foe",
        summary: "Types of microorganisms, beneficial and harmful effects, food preservation, and nitrogen cycle.",
        learningObjectives: [
          "Classify microorganisms",
          "Explain beneficial and harmful effects",
          "Describe food preservation methods",
        ],
        keyConcepts: ["Bacteria", "Fungi", "Virus", "Antibiotics", "Fermentation", "Nitrogen fixation"],
        suggestedActivities: [
          "Observe curd formation and discuss role of bacteria",
          "Grow bread mould and observe under magnifying glass",
          "Discuss traditional food preservation methods",
        ],
        assessmentIdeas: [
          "Name two diseases caused by microorganisms.",
          "How do bacteria help in nitrogen fixation?",
          "Why do we refrigerate food?",
        ],
      },
    ],
  },
];

// ============================================================
// Aggregate all books
// ============================================================
export const KSEEB_BOOKS: StateBoardBook[] = [
  KSEEB_GRADE8_SCIENCE,
  KSEEB_GRADE8_MATH,
  KSEEB_GRADE5_SCIENCE,
];

export const ALL_BOOKS: StateBoardBook[] = [...KSEEB_BOOKS, ...CBSE_BOOKS];
