/**
 * Grade 5 Python While Loop — Complete Educational Content:
 * - Phase 2: Wonder (5 interactive mystery discoveries)
 * - Phase 3: Story (8 illustrated slides) + Complete Theory Lab (9 Lessons + 13 Terms)
 * - Phase 6: Reflect (8 recap concepts + final coding challenge + confidence)
 */

export const WONDER_DISCOVERIES = [
  {
    id: 'wonder_1',
    chapter: 1,
    levelLabel: 'Level 1 · What Is a Loop?',
    title: 'Serve the Customers!',
    mayaIntro: 'Welcome to our snack shop! Three customers are waiting—help Byte serve them one by one!',
    reveal: 'A loop repeats the same instructions multiple times.',
  },
  {
    id: 'wonder_2',
    chapter: 2,
    levelLabel: 'Level 2 · What Is a While Loop?',
    title: 'Keep Serving While Customers Are Waiting!',
    mayaIntro: 'More customers are arriving! Keep serving customers while someone is waiting!',
    reveal: 'A while loop repeats instructions as long as a condition is True.',
  },
  {
    id: 'wonder_3',
    chapter: 3,
    levelLabel: 'Level 3 · Why Do We Need a While Loop?',
    title: 'The Busy Shop!',
    mayaIntro: "Byte, we don't know how many customers will arrive today! Let's test two ways to serve them.",
    reveal: 'While loops are useful when we want to repeat something until a condition changes.',
  },
  {
    id: 'wonder_4',
    chapter: 4,
    levelLabel: 'Level 4 · The Loop Challenge',
    title: 'Can Byte Run the Shop Correctly?',
    mayaIntro: 'Final shop test! Help Byte fix a never-ending loop and check an empty shop!',
    reveal: 'Excellent! You helped Byte understand how while loops work!',
  },
];

export const STORY_SLIDES = [
  {
    id: 1,
    title: 'The Mysterious Loop Laboratory',
    concept: 'Why Loops Matter',
    body: 'Maya and Byte step inside the glowing Loop Laboratory. Floating stars and humming machines surround a giant empty energy meter!',
    quote: 'Computers love repeating jobs without getting tired.',
    speaker: 'maya',
    mood: 'happy',
    bubble: 'Maya: "Whoa, Byte! Every machine in this lab repeats a helpful task!"',
  },
  {
    id: 2,
    title: "Byte's Star Collection Mission",
    concept: 'Unknown Repetition Count',
    body: 'A holographic screen gives Byte a mission: "Collect stars until the energy meter is full." Byte scratches his metal head.',
    quote: 'Sometimes we do not know the exact number of repeats ahead of time!',
    speaker: 'byte',
    mood: 'curious',
    bubble: 'Byte: "I do not know if I need 4 stars or 10! How will I know when to stop?"',
  },
  {
    id: 3,
    title: 'The Energy Meter Starts Rising',
    concept: 'Iteration (One Repeat at a Time)',
    body: 'Byte picks up the first star and drops it into the meter. Then another, and another! Each single repeat is called one iteration.',
    quote: 'One trip around a loop is called an iteration.',
    speaker: 'byte',
    mood: 'happy',
    bubble: 'Byte: "Iteration 1... Iteration 2... Watch the golden energy rise!"',
  },
  {
    id: 4,
    title: 'The Machine Checks the Condition',
    concept: 'Checking Before Repeating',
    body: 'Before Byte grabs another star, the glowing scanner asks: "Is energy still less than 5?" The machine checks this rule every round.',
    quote: 'A condition is a yes-or-no check before each repeat.',
    speaker: 'maya',
    mood: 'thinking',
    bubble: 'Maya: "Smart! The scanner checks the condition every single time!"',
  },
  {
    id: 5,
    title: 'Discovering True and False',
    concept: 'Boolean Values',
    body: 'Maya holds up two glowing crystals: True means "Yes, keep going!" and False means "No, time to stop!" Python calls these Booleans.',
    quote: 'Boolean values can only be True or False.',
    speaker: 'maya',
    mood: 'happy',
    bubble: 'Maya: "While the condition is True, the gate stays open for Byte!"',
  },
  {
    id: 6,
    title: 'Initialization and Updates',
    concept: 'Starting & Changing Variables',
    body: 'Byte sets the energy counter to 0 at the start (initialization). After every star, he adds 1 (an update) so the counter actually moves!',
    quote: 'Start your variable, then update it inside the loop!',
    speaker: 'byte',
    mood: 'excited',
    bubble: 'Byte: "If I forget energy += 1, I would collect stars forever!"',
  },
  {
    id: 7,
    title: 'Condition Turns False — Stop!',
    concept: 'Loop Termination',
    body: 'When energy reaches 5, the check "energy < 5" becomes False! The gate closes smoothly and Byte takes a happy bow. That is termination.',
    quote: 'When the condition becomes False, the while loop stops.',
    speaker: 'byte',
    mood: 'happy',
    bubble: 'Byte: "Energy is 5! 5 < 5 is False — mission safely complete!"',
  },
  {
    id: 8,
    title: 'Controlling Byte with Python!',
    concept: 'The Python while Loop',
    body: 'Maya opens the main coding console and shows Byte the real Python command: while! Just a few clean lines control the whole machine.',
    quote: 'while condition: lets Python repeat smartly!',
    speaker: 'maya',
    mood: 'happy',
    bubble: 'Maya: "Ready to open the While Loop Field Guide and master every piece of Python?"',
  },
];

export const THEORY_LESSONS = [
  {
    id: 'lesson_1',
    num: 1,
    title: 'What Is a Loop?',
    badge: 'Foundation',
    summary: 'A loop repeats the same instructions again and again.',
    explanation:
      'Byte repeats the cupcake pickup until the energy meter is full!',
    visualExample: {
      label: 'Byte Cupcake Collector',
      steps: [
        'Pick up a cupcake.',
        'Add the cupcake to the energy meter.',
        'Repeat until the meter is full!',
      ],
    },
    code: null,
    keyPoint: 'Use a loop whenever the same action needs to repeat!',
  },
  {
    id: 'lesson_2',
    num: 2,
    title: 'Why Do We Need Loops?',
    badge: 'Efficiency',
    summary: 'Loops save time, keep code short, and avoid repeating the same line over and over.',
    explanation:
      'Instead of typing print("Collect cupcake") 100 times, a short while loop collects cupcakes until the meter is full.',
    compare: {
      manualTitle: 'Manual Way (Repetitive!)',
      manualCode: [
        'print("Collect cupcake")',
        'print("Collect cupcake")',
        'print("Collect cupcake")',
        'print("Collect cupcake")',
        'print("Collect cupcake")',
      ],
      loopTitle: 'While Loop Way (Smart!)',
      loopCode: [
        'cupcakes = 1',
        '',
        'while cupcakes <= 5:',
        '    print("Collect cupcake")',
        '    cupcakes += 1',
      ],
    },
    keyPoint: 'This loop collects 5 cupcakes because cupcakes starts at 1 and increases by 1 each round until it reaches 6.',
  },
  {
    id: 'lesson_3',
    num: 3,
    title: 'What Is a While Loop?',
    badge: 'Core Idea',
    summary: 'A while loop repeats instructions as long as a condition is True.',
    explanation:
      'Byte checks if the meter needs cupcakes. While True, Byte adds a cupcake and updates the count. When full (False), Byte stops!',
    flowSteps: [
      { id: 'start', label: 'Start (Initialize)', detail: 'Set cupcakes = 0 before Byte starts collecting' },
      { id: 'check', label: 'Check Condition', detail: 'Is the energy meter still not full? (True or False)' },
      { id: 'true', label: 'If True → Run Loop Body', detail: 'Pick up a cupcake and add it to the energy meter' },
      { id: 'update', label: 'Update Variable', detail: 'Add 1 to cupcakes and check the meter again' },
      { id: 'false', label: 'If False → Stop!', detail: 'The energy meter is full—stop collecting!' },
    ],
    keyPoint: 'A while loop always checks the condition BEFORE collecting the next cupcake.',
  },
  {
    id: 'lesson_4',
    num: 4,
    title: 'While Loop Syntax',
    badge: 'Python Grammar',
    summary: 'Learn the exact punctuation and indentation Python expects.',
    explanation:
      'Write while, a condition, and a colon (:). Indent the repeated lines with 4 spaces.',
    syntaxCode: ['while condition:', '    # instructions to repeat'],
    code: [
      'cupcakes = 1',
      '',
      'while cupcakes <= 5:',
      '    print(cupcakes)',
      '    cupcakes += 1',
    ],
    lineNotes: [
      'cupcakes = 1 → Starts the cupcake counter at 1.',
      'while cupcakes <= 5: → Keeps collecting while cupcakes is 5 or less. Do not forget the colon (:)!',
      '    print(cupcakes) → Indented! Prints each cupcake number added to the meter.',
      '    cupcakes += 1 → Indented! Increases cupcakes by 1 each round.',
    ],
    expectedOutput: ['1', '2', '3', '4', '5'],
    keyPoint: 'Indentation (4 spaces) tells Python which cupcake-collection lines belong inside the loop body.',
  },
  {
    id: 'lesson_5',
    num: 5,
    title: 'Basic Terminology (13 Key Words)',
    badge: 'Vocabulary Vault',
    summary: 'Click any badge to inspect the 13 essential loop words—explained through Byte’s cupcake mission!',
    explanation:
      'Python does NOT need a separate declaration keyword! Writing cupcakes = 1 creates the variable and gives its starting value.',
    terms: [
      { term: '1. Variable', def: 'A named place in memory to store a value, like cupcakes or energy.' },
      { term: '2. Declaration', def: 'Introducing a variable name. In Python, writing cupcakes = 1 creates it automatically—no separate keyword needed!' },
      { term: '3. Initialization', def: 'Giving a variable its starting value before the loop begins (e.g., cupcakes = 0).' },
      { term: '4. Condition', def: 'A check that evaluates to either True or False (e.g., cupcakes < 5 while the meter is not full).' },
      { term: '5. Boolean', def: 'A value that is either True or False—like checking if the energy meter still needs cupcakes.' },
      { term: '6. Loop body', def: 'The indented instructions inside the while loop that repeat, such as adding a cupcake to the meter.' },
      { term: '7. Iteration', def: 'One single repetition—collecting and adding one cupcake.' },
      { term: '8. Update', def: 'Changing a variable’s value inside the loop so the energy meter moves closer to full.' },
      { term: '9. Increment', def: 'Increasing a variable’s value, such as cupcakes += 1 as each cupcake is added.' },
      { term: '10. Decrement', def: 'Decreasing a variable’s value, such as cupcakes_left -= 1 as cupcakes remaining decreases.' },
      { term: '11. Termination', def: 'When the condition becomes False (the energy meter is full) and the loop stops naturally.' },
      { term: '12. Infinite loop', def: 'A loop whose condition stays True forever so Byte never stops collecting cupcakes.' },
      { term: '13. Indentation', def: 'Spaces (usually 4) at the start of a line showing which steps belong inside Byte’s loop.' },
    ],
    keyPoint: 'Initialization sets the start value ONCE; Update changes the value EVERY iteration.',
  },
  {
    id: 'lesson_6',
    num: 6,
    title: 'The 4 Working Parts Together',
    badge: '4-Part Blueprint',
    summary: 'Every safe counting while loop has Initialization, Condition, Loop body, and Update.',
    explanation: 'Tap each part below to see how all four parts work together as Byte adds 3 cupcakes to the energy meter!',
    code: [
      'cupcakes = 1',
      '',
      'while cupcakes <= 3:',
      '    print("Add cupcake!")',
      '    cupcakes += 1',
    ],
    parts: [
      { label: 'Initialization', code: 'cupcakes = 1', color: 'sky', desc: 'Sets the starting value to 1 before Byte starts collecting.' },
      { label: 'Condition', code: 'cupcakes <= 3', color: 'purple', desc: 'Checked before each round. True for cupcakes 1, 2, 3; False at 4!' },
      { label: 'Loop Body', code: 'print("Add cupcake!")', color: 'amber', desc: 'The repeated action—adds a cupcake to the meter 3 times.' },
      { label: 'Update', code: 'cupcakes += 1', color: 'emerald', desc: 'Adds 1 to cupcakes (1 → 2 → 3 → 4) so the loop stops when full!' },
    ],
    expectedOutput: ['Add cupcake!', 'Add cupcake!', 'Add cupcake!'],
    keyPoint: 'All 4 parts work as a team: Start → Check → Collect Cupcake → Update!',
  },
  {
    id: 'lesson_7',
    num: 7,
    title: 'True and False (Booleans)',
    badge: 'Logic Lab',
    summary: 'A while loop runs ONLY while its condition evaluates to True.',
    explanation:
      'Comparisons like >, <, <=, >=, ==, and != produce True or False so Byte knows whether to keep collecting cupcakes or stop. Test the checks below!',
    booleanExamples: [
      { expr: '5 > 3', result: true, reason: '5 is bigger than 3, so this is True—Byte keeps collecting!' },
      { expr: '2 > 8', result: false, reason: '2 is NOT bigger than 8, so this is False—Byte stops!' },
      { expr: '4 <= 4', result: true, reason: '4 is equal to 4, so "less than or equal to" is True!' },
      { expr: '0 > 0', result: false, reason: '0 is not greater than 0, so this is False—the loop does not run!' },
    ],
    keyPoint: 'If a while condition starts out False (like an already-full meter), Byte collects 0 cupcakes!',
  },
  {
    id: 'lesson_8',
    num: 8,
    title: 'Infinite Loops (And How to Fix Them)',
    badge: 'Bug Shield',
    summary: 'Forgetting to update the cupcake count makes the condition stay True forever.',
    explanation:
      'If cupcakes never changes, cupcakes <= 5 stays True forever! Adding cupcakes += 1 updates it so the loop stops at 5.',
    compare: {
      manualTitle: 'Broken (Infinite Loop!)',
      manualCode: [
        'cupcakes = 1',
        '',
        'while cupcakes <= 5:',
        '    print("Collect cupcake", cupcakes)',
        '    # Missing update!',
      ],
      loopTitle: 'Fixed (Stops at 5!)',
      loopCode: [
        'cupcakes = 1',
        '',
        'while cupcakes <= 5:',
        '    print("Collect cupcake", cupcakes)',
        '    cupcakes += 1',
      ],
    },
    keyPoint: 'Always update the cupcake count so the condition eventually becomes False when the meter is full!',
  },
  {
    id: 'lesson_9',
    num: 9,
    title: 'While Loop vs For Loop (Quick Peek)',
    badge: 'Looking Ahead',
    summary: 'While loops repeat based on a condition; For loops repeat over a known sequence or count.',
    explanation:
      'You can also explore the For Loop module in the sidebar! Here is the quick difference:',
    comparisonCards: [
      {
        title: 'While Loop (This Module!)',
        accent: 'cyan',
        rule: 'Repeats WHILE a condition is True.',
        when: 'Best when you do not know how many repeats will happen—like Byte collecting cupcakes until the energy meter is full!',
      },
      {
        title: 'For Loop (For Loop Module)',
        accent: 'amber',
        rule: 'Repeats over a known list or set number of turns.',
        when: 'Best when you already know the exact list or repeat count ahead of time.',
      },
    ],
    keyPoint: 'Use a while loop whenever Byte must keep collecting until a condition changes!',
  },
];

export const KEY_TAKEAWAYS = [
  'A loop repeats instructions cleanly without copying code.',
  'A while loop runs its indented loop body while its condition is True.',
  'Initialization gives a variable its starting value; Python creates variables on assignment.',
  'Boolean conditions give True or False; when False, the loop stops.',
  'Always update your counter (like += 1 or -= 1) so the loop does not run forever!',
  'Real apps like dice games, billing systems, and quizzes use while loops until finished.',
];

export const REFLECT_RECAP_QUESTIONS = [
  {
    id: 'recap_1',
    topic: '1. What is a loop?',
    question: 'What is a loop in programming?',
    options: [
      'A structure that repeats instructions',
      'A variable that can never change',
      'A button that turns off the computer',
    ],
    correctIndex: 0,
  },
  {
    id: 'recap_2',
    topic: '2. What is a while loop?',
    question: 'When does a Python while loop keep running its loop body?',
    options: [
      'Only when the condition is False',
      'As long as its condition is True',
      'Only once, no matter the condition',
    ],
    correctIndex: 1,
  },
  {
    id: 'recap_3',
    topic: '3. Initialization',
    question: 'Why do we need initialization (like water = 0) before a while loop?',
    options: [
      'To give the variable a starting value before the condition checks it',
      'To skip the condition check completely',
      'To delete the variable after the program ends',
    ],
    correctIndex: 0,
  },
  {
    id: 'recap_4',
    topic: '4. Condition',
    question: 'What kind of answer does a while-loop condition give?',
    options: [
      'A random word',
      'True or False (a Boolean)',
      'A secret password',
    ],
    correctIndex: 1,
  },
  {
    id: 'recap_5',
    topic: '5. False Condition',
    question: 'What happens the moment a while loop’s condition becomes False?',
    options: [
      'The loop runs one extra mystery time',
      'The loop stops (terminates) and moves on',
      'Python erases the screen',
    ],
    correctIndex: 1,
  },
  {
    id: 'recap_6',
    topic: '6. Updating a Counter',
    question: 'Why do we update a counter (like count += 1 or count -= 1) inside a loop?',
    options: [
      'So the value changes each round and the condition can eventually become False',
      'To make the loop run slower',
      'Because Python refuses to print numbers otherwise',
    ],
    correctIndex: 0,
  },
  {
    id: 'recap_7',
    topic: '7. Infinite Loop',
    question: 'What causes an infinite loop?',
    options: [
      'Using a colon after while',
      'When the condition stays True forever (for example, forgetting the update)',
      'Having 4 spaces of indentation',
    ],
    correctIndex: 1,
  },
  {
    id: 'recap_8',
    topic: '8. Real Applications',
    question: 'Which real app is a great fit for a while loop?',
    options: [
      'A dice game or shop bill that keeps going while the user says "yes"',
      'Printing your name exactly one time',
      'Turning off a monitor',
    ],
    correctIndex: 0,
  },
];

export const REFLECT_CODE_CHALLENGE = {
  title: 'Final Coding Challenge: Power Up Byte to Level 3!',
  prompt: 'Complete the missing line so Byte prints 1, 2, 3 and then stops safely (no infinite loop!).',
  codePrefix: ['stars = 1', 'while stars <= 3:', '    print(stars)'],
  codeSuffix: ['print("Full Power!")'],
  options: [
    '    stars += 1',
    '    stars = 1',
    '    stars -= 1',
  ],
  correctIndex: 0,
  explanation: 'stars += 1 increases stars from 1 → 2 → 3 → 4. At 4, stars <= 3 is False, so the loop terminates and prints "Full Power!"',
};

export const CONFIDENCE_LEVELS = [
  { id: 'master', emoji: '🚀', label: 'Ready to code loops!' },
  { id: 'growing', emoji: '🌟', label: 'Getting confident!' },
  { id: 'practicing', emoji: '🧪', label: 'Want more practice!' },
];
