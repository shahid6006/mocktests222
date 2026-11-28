import { CompactQuestion } from '../../types/exam';

/**
 * Numerical & Reasoning Ability Expansion (+60 Questions: 20 Easy, 20 Medium, 20 Hard)
 * Eliminates syllabus bottlenecks identified in the audit:
 * - Sequential Output Tracing (present in every mock test across Easy, Medium, Hard)
 * - Statements & Conclusions
 * - Assertions & Reasons
 * - Trigonometry / Decimals & Fractions / Simplification
 * - Supplementary Reasoning (Analogies, Classification, Ranking & Ordering) clearly tagged
 */

export const EXPANSION_NUM_REASON_EASY: CompactQuestion[] = [
  // Test 1 (+2)
  [
    'Sequential Output Tracing',
    'direct',
    'A word-sorting machine rearranges an input line step-by-step alphabetically from left to right, moving the alphabetically earliest remaining word to the next left slot in each step. Input: "delta alpha charlie bravo". What is Step II?',
    [
      'alpha bravo delta charlie',
      'alpha charlie delta bravo',
      'alpha bravo charlie delta',
      'bravo alpha delta charlie',
    ],
    0,
    'Input: "delta alpha charlie bravo". Step I moves "alpha" to slot 1 -> "alpha delta charlie bravo". Step II moves the next earliest remaining word ("bravo") to slot 2 -> "alpha bravo delta charlie". "alpha bravo charlie delta" is Step III (final output), while the other orders misplace words. Revision Recap: Trace exactly one word or number shift per machine step.',
  ],
  [
    'Statements & Conclusions',
    'statement',
    'Examine the logical conclusions regarding morning endurance runs by police cadets:',
    [
      'Only Conclusion I follows',
      'Only Conclusion II follows',
      'Both Conclusions I and II follow',
      'Neither Conclusion I nor II follows',
    ],
    0,
    'Since Arif belongs to the set of police cadets and every cadet runs 1,600 m, Conclusion I follows necessarily. Conclusion II commits an invalid converse ("All A are B" never implies "Only A are B"). Revision Recap: Universal affirmative "All A are B" transfers properties to members without implying exclusivity.',
    [
      'Statement 1: All police cadets run 1,600 metres every morning.',
      'Statement 2: Arif is a police cadet.',
      'Conclusion I: Arif runs 1,600 metres every morning.',
      'Conclusion II: Only police cadets run in the morning.',
    ],
  ],

  // Test 2 (+2)
  [
    'Sequential Output Tracing',
    'direct',
    'A number-rearranging machine moves the LARGEST remaining number to the leftmost available position in each step. Input: "18 45 27 63 36". How many total steps are required to arrange the sequence in strictly descending order?',
    ['4 steps', '2 steps', '1 step', '6 steps'],
    0,
    'Trace from "18 45 27 63 36": Step I moves 63 -> "63 18 45 27 36". Step II moves 45 -> "63 45 18 27 36". Step III moves 36 -> "63 45 36 18 27". Step IV moves 27 -> "63 45 36 27 18" (fully descending). Hence 4 steps are required. Revision Recap: Always verify the final trailing numbers before stopping step count.',
  ],
  [
    'Assertions & Reasons',
    'statement',
    'Evaluate the Assertion (A) and Reason (R) concerning tarnishing on brass musical instruments:',
    [
      'Both A and R are true, and R is the correct explanation of A',
      'Both A and R are true, but R is not the correct explanation of A',
      'A is true, but R is false',
      'A is false, but R is true',
    ],
    0,
    'Both statements are true, and surface oxidation/tarnishing of copper-zinc alloy in moist air directly explains why periodic polishing restores metallic brightness. Revision Recap: Verify both statement truth values first, then test causal linkage.',
    [
      'Assertion (A): Brass musical instruments require periodic polishing to stay bright.',
      'Reason (R): Brass is an alloy of copper and zinc that slowly develops surface tarnish upon exposure to humid air.',
    ],
  ],

  // Test 3 (+2)
  [
    'Sequential Output Tracing',
    'direct',
    'An input device arranges words in reverse alphabetical order (Z to A), shifting one word to the left end per step. Input: "kite zebra mango apple". What is Step I?',
    [
      'zebra kite mango apple',
      'zebra mango kite apple',
      'apple kite mango zebra',
      'mango zebra kite apple',
    ],
    0,
    'In reverse alphabetical order (Z -> A), "zebra" ranks highest and moves to the leftmost slot in Step I while keeping "kite mango apple" in their original sequence -> "zebra kite mango apple". "zebra mango kite apple" is Step II. Revision Recap: Step I moves only the first qualifying element.',
  ],
  [
    'Statements & Conclusions',
    'statement',
    'Test the syllogistic validity of these claims about glacier-fed rivers in Jammu & Kashmir:',
    [
      'Only Conclusion I follows',
      'Only Conclusion II follows',
      'Both Conclusions I and II follow',
      'Neither Conclusion I nor II follows',
    ],
    0,
    'Because at least some J&K rivers are glacier-fed and none of those dry in May, Conclusion I ("Some J&K rivers do not dry in May") is guaranteed. Conclusion II overgeneralizes "some" to "all/no river". Revision Recap: "Some A are B + No B are C" yields "Some A are not C".',
    [
      'Statement 1: Some rivers in Jammu & Kashmir are glacier-fed.',
      'Statement 2: No glacier-fed river dries completely in May.',
      'Conclusion I: Some rivers in Jammu & Kashmir do not dry completely in May.',
      'Conclusion II: No river in Jammu & Kashmir dries in May.',
    ],
  ],

  // Test 4 (+2)
  [
    'Sequential Output Tracing',
    'direct',
    'A sorting machine arranges numbers in ascending order by moving the smallest remaining number to the leftmost slot in each step (skipping numbers already in place). Input: "12 58 24 39 45". Which step produces the sorted output "12 24 39 45 58"?',
    ['Step III', 'Step I', 'Step II', 'Step IV'],
    0,
    '12 is already at slot 1, so Step I moves 24 -> "12 24 58 39 45". Step II moves 39 -> "12 24 39 58 45". Step III moves 45 -> "12 24 39 45 58" (58 automatically lands last). Thus Step III completes sorting. Revision Recap: Skip elements already standing in their target slot without wasting a step.',
  ],
  [
    'Trigonometry',
    'direct',
    'If 15 cot A = 8 for an acute angle A inside a right-angled triangle, what is the exact value of cosec A?',
    ['17/15', '17/8', '15/17', '8/17'],
    0,
    'From 15 cot A = 8, we get cot A = adjacent / opposite = 8/15. By the 8-15-17 Pythagorean triple, hypotenuse = √(8² + 15²) = √289 = 17. Therefore cosec A = hypotenuse / opposite = 17/15 (whereas 17/8 is sec A, 15/17 is sin A, and 8/17 is cos A). Revision Recap: Know standard triples (3-4-5, 5-12-13, 8-15-17) to read trig ratios instantly.',
  ],

  // Test 5 (+2)
  [
    'Sequential Output Tracing',
    'direct',
    'A dual-end batch sorter alternates: Odd steps place the smallest remaining number at the left end; Even steps place the largest remaining number at the right end. Input: "40 15 80 25 60". What is Step II?',
    [
      '15 40 25 60 80',
      '15 40 80 25 60',
      '15 25 40 60 80',
      '80 40 25 60 15',
    ],
    0,
    'Input: 40 15 80 25 60. Step I (smallest to left) moves 15 -> "15 40 80 25 60". Step II (largest to right) moves 80 -> "15 40 25 60 80". "15 40 80 25 60" is Step I, "15 25 40 60 80" jumps ahead, and "80 40 25 60 15" reverses ends. Revision Recap: Track left-fixed and right-fixed boundaries carefully in alternating sorters.',
  ],
  [
    'Assertions & Reasons',
    'statement',
    'Assess the Assertion (A) and Reason (R) on high-altitude cooking speed in Leh and Gulmarg:',
    [
      'Both A and R are true, and R is the correct explanation of A',
      'Both A and R are true, but R is not the correct explanation of A',
      'A is true, but R is false',
      'A is false, but R is true',
    ],
    0,
    'Higher trapped vapour pressure raises boiling temperature above 100 °C (counteracting lower ambient pressure on mountains), directly cooking food faster. Revision Recap: Boiling point rises with vessel pressure.',
    [
      'Assertion (A): Pressure cookers boil pulses faster at high altitudes like Leh and Gulmarg than open pots.',
      'Reason (R): Sealed steam inside a pressure cooker raises internal pressure and elevates water’s boiling point above 100 °C.',
    ],
  ],

  // Test 6 (+2)
  [
    'Sequential Output Tracing',
    'direct',
    'If Step II of an alphabetical left-shift sorter (moving one earliest word per step) is "ant bat zebra owl dog", which of the following CANNOT be the original Input?',
    [
      'dog zebra ant owl bat',
      'zebra ant owl bat dog',
      'zebra bat ant owl dog',
      'zebra owl ant dog bat',
    ],
    0,
    'In Step II ("ant bat zebra owl dog"), "ant" and "bat" were placed in Steps I–II, meaning the remaining unmoved words ("zebra owl dog") MUST preserve their original relative input order. In "dog zebra ant owl bat", "dog" precedes "zebra", so moving "ant" and "bat" would yield "ant bat dog zebra owl", NOT "ant bat zebra owl dog". All other three inputs preserve "zebra ... owl ... dog" order cleanly. Revision Recap: Unmoved elements in any step retain their exact original relative order.',
  ],
  [
    'Decimals & Fractions',
    'direct',
    'Compute the exact decimal value of (0.125 × 8) + (0.45 ÷ 0.15) − 1.25:',
    ['2.75', '3.00', '2.25', '1.75'],
    0,
    'Evaluate term-by-term: 0.125 × 8 = 1.00; 0.45 ÷ 0.15 = 3.00. Adding and subtracting gives 1.00 + 3.00 − 1.25 = 2.75. Revision Recap: Convert familiar decimal fractions (0.125 = 1/8) to simplify mental arithmetic.',
  ],

  // Test 7 (+2)
  [
    'Sequential Output Tracing',
    'direct',
    'A number-transform machine updates every number in each step simultaneously: add 5 to odd numbers and subtract 2 from even numbers. Input: "11 20 15 8". What is Step II?',
    ['14 16 18 4', '16 18 20 6', '21 16 25 4', '16 20 22 6'],
    0,
    'Input: 11(odd), 20(even), 15(odd), 8(even). Step I: 11+5=16, 20−2=18, 15+5=20, 8−2=6 -> "16 18 20 6". Now all four entries in Step I are even, so Step II subtracts 2 from every number: 16−2=14, 18−2=16, 20−2=18, 6−2=4 -> "14 16 18 4". Revision Recap: Re-evaluate odd/even parity fresh at every step!',
  ],
  [
    'Statements & Conclusions',
    'statement',
    'Examine the deductive conclusions regarding cyber cells and encrypted servers:',
    [
      'Only Conclusion I follows',
      'Only Conclusion II follows',
      'Both Conclusions I and II follow',
      'Neither Conclusion I nor II follows',
    ],
    0,
    'From "All cyber cells use encrypted servers" and "No encrypted server runs outdated software", every cyber cell is strictly excluded from outdated software -> Conclusion I follows. Conclusion II is uncertain because all encrypted servers could theoretically belong to cyber cells. Revision Recap: "All A are B + No B are C" guarantees "No A are C".',
    [
      'Statement 1: All cyber cells use encrypted servers.',
      'Statement 2: No encrypted server runs outdated unpatched software.',
      'Conclusion I: No cyber cell runs outdated unpatched software.',
      'Conclusion II: Some encrypted servers are not cyber cells.',
    ],
  ],

  // Test 8 (+2)
  [
    'Sequential Output Tracing',
    'direct',
    'An alternating word-number sorter places the alphabetically earliest word in odd steps and the smallest number in even steps from left to right. Input: "cat 42 ant 19". What is Step II?',
    ['ant 19 cat 42', 'ant cat 42 19', '19 ant cat 42', 'ant 42 cat 19'],
    0,
    'Step I (earliest word -> slot 1): "ant" moves front -> "ant cat 42 19". Step II (smallest number -> slot 2): "19" moves after "ant" -> "ant 19 cat 42", completing the alternating sort. Revision Recap: Track word slots vs number slots separately in alternating machines.',
  ],
  [
    'Supplementary Reasoning (Ranking)',
    'direct',
    'Seven patrol vehicles are parked in one row facing north: Bus stands at the extreme left end and Truck at the extreme right end. Van sits strictly between Bus and Jeep; Tractor is immediately right of Jeep; Car is immediately left of Truck with Scooter immediately left of Car. Which vehicle sits strictly in the middle (4th from left)?',
    ['Tractor', 'Jeep', 'Scooter', 'Van'],
    0,
    'Fix outer ends first: [1: Bus, ..., 7: Truck]. From the right: Car is at 6 and Scooter is at 5. From the left: Van is between Bus (1) and Jeep (3), putting Van at 2 and Jeep at 3. Tractor sits immediately right of Jeep at position 4 -> [Bus, Van, Jeep, Tractor, Scooter, Car, Truck]. Hence Tractor is 4th from left. Revision Recap: Anchor extreme endpoints first, then chain adjacent pairs inward.',
  ],

  // Test 9 (+2)
  [
    'Sequential Output Tracing',
    'direct',
    'A dual-end sorter shifts the smallest number to the left end on Step I and the largest number to the right end on Step II (skipping already placed boundaries). Input: "70 25 55 10". What is Step II?',
    ['10 25 55 70', '10 70 25 55', '25 10 55 70', '10 55 25 70'],
    0,
    'Input: "70 25 55 10". Step I moves smallest (10) to left -> "10 70 25 55". Step II moves largest (70) to right -> "10 25 55 70". "10 70 25 55" is Step I only. Revision Recap: Dual-end left/right shifts often resolve adjacent middle pairs cleanly.',
  ],
  [
    'Simplification',
    'direct',
    'Evaluate accurately using BODMAS/PEMDAS: 48 ÷ 6 × 2 + (18 − 12 ÷ 3)',
    ['30', '18', '22', '34'],
    0,
    'First inside brackets: 12 ÷ 3 = 4 -> (18 − 4) = 14. Left-to-right division/multiplication: 48 ÷ 6 × 2 = 8 × 2 = 16. Finally 16 + 14 = 30. Performing multiplication before division (48 ÷ 12 = 4) wrongly yields 4 + 14 = 18. Revision Recap: Division and multiplication share equal precedence evaluated strictly left to right.',
  ],

  // Test 10 (+2)
  [
    'Sequential Output Tracing',
    'direct',
    'A word sorter shifts one word per step to the left in alphabetical order. Input: "rose lily iris". What is Step II?',
    ['iris lily rose', 'iris rose lily', 'lily iris rose', 'rose iris lily'],
    0,
    'Input: "rose lily iris". Step I moves earliest ("iris") to slot 1 -> "iris rose lily". Step II moves next earliest ("lily") to slot 2 -> "iris lily rose". Revision Recap: Even short 3-word inputs follow strict single-element-per-step rules.',
  ],
  [
    'Assertions & Reasons',
    'statement',
    'Evaluate the Assertion (A) and Reason (R) explaining why copper serves as electrical wiring instead of rubber:',
    [
      'Both A and R are true, and R is the correct explanation of A',
      'Both A and R are true, but R is not the correct explanation of A',
      'A is true, but R is false',
      'A is false, but R is true',
    ],
    0,
    'Both statements are true, and copper’s low electrical resistivity / abundant free conduction electrons directly explains why it serves as a conductor rather than insulating rubber. Revision Recap: Free electron mobility explains metallic electrical conductivity.',
    [
      'Assertion (A): Copper is preferred over rubber for electrical transmission wires.',
      'Reason (R): Copper has high electrical conductivity due to abundant free electrons, whereas rubber is an insulator.',
    ],
  ],
];

export const EXPANSION_NUM_REASON_MEDIUM: CompactQuestion[] = [
  // Test 1 (+2)
  [
    'Sequential Output Tracing',
    'direct',
    'A machine arranges an alphanumeric input in alternating left-to-right order: alphabetically earliest word in Step I, largest number in Step II, next earliest word in Step III, next largest number in Step IV. Input: "watch 24 lamp 68 kite 45". What is Step III?',
    [
      'kite 68 lamp watch 24 45',
      'kite 68 lamp 45 watch 24',
      'kite watch 24 lamp 68 45',
      'kite 68 24 lamp 45 watch',
    ],
    0,
    'Input: "watch 24 lamp 68 kite 45". Step I (earliest word "kite" to pos 1): "kite watch 24 lamp 68 45". Step II (largest num "68" to pos 2): "kite 68 watch 24 lamp 45". Step III (next word "lamp" to pos 3): "kite 68 lamp watch 24 45". "kite 68 lamp 45 watch 24" is Step IV. Revision Recap: Keep track of remaining unmoved elements in exact input order.',
  ],
  [
    'Statements & Conclusions',
    'statement',
    'Check which conclusions follow logically from the checkpoint equipment premises:',
    [
      'Only Conclusion I follows',
      'Only Conclusion II follows',
      'Both Conclusions I and II follow',
      'Neither Conclusion I nor II follows',
    ],
    0,
    'Since some checkpoints have thermal scanners and all scanners require backup batteries, Conclusion I follows validly. Conclusion II fails because checkpoints may also possess non-scanner equipment whose battery life is unknown. Revision Recap: Never extend a constraint from one subset ("thermal scanners") to all items at a checkpoint.',
    [
      'Statement 1: Some checkpoints are equipped with thermal scanners.',
      'Statement 2: All thermal scanners require backup batteries.',
      'Statement 3: No backup battery lasts beyond 12 hours without charging.',
      'Conclusion I: Some checkpoints have equipment requiring backup batteries.',
      'Conclusion II: No checkpoint equipment lasts beyond 12 hours without charging.',
    ],
  ],

  // Test 2 (+2)
  [
    'Sequential Output Tracing',
    'direct',
    'In each step, a dual-end machine shifts the smallest remaining number to the left end AND the alphabetically last remaining word to the right end simultaneously (building inward). Input: "ant 52 owl 19 bat 34". What is Step II?',
    [
      '19 34 ant 52 bat owl',
      '19 ant 52 bat 34 owl',
      '19 34 52 ant bat owl',
      '19 34 ant bat 52 owl',
    ],
    0,
    'Input: "ant 52 owl 19 bat 34". Step I moves smallest number (19) to far left AND last word ("owl") to far right -> "19 ant 52 bat 34 owl". Step II moves next smallest remaining number (34) into slot 2 AND next last word ("bat") before "owl" (slot 5) -> "19 34 ant 52 bat owl". Unmoved "ant 52" remain in the middle. Revision Recap: Simultaneous two-end rules build inward from both outer boundaries step-by-step.',
  ],
  [
    'Assertions & Reasons',
    'statement',
    'Examine the Assertion (A) and Reason (R) regarding winter freezing on Dal Lake in Srinagar:',
    [
      'Both A and R are true, and R is the correct explanation of A',
      'Both A and R are true, but R is not the correct explanation of A',
      'A is true, but R is false',
      'A is false, but R is true',
    ],
    0,
    'Water reaches maximum density at 4 °C (sinking to the lakebed) while colder water (0–4 °C) and ice (~0.917 g/cm³) float on top, insulating aquatic life below. R directly explains A. Revision Recap: Water’s maximum density occurs at 4 °C.',
    [
      'Assertion (A): During winter mornings on Srinagar’s Dal Lake, ice forms on the water surface while fish survive beneath in liquid water.',
      'Reason (R): Water exhibits anomalous thermal expansion between 4 °C and 0 °C, making ice less dense than liquid water at 4 °C.',
    ],
  ],

  // Test 3 (+2)
  [
    'Sequential Output Tracing',
    'direct',
    'A number-pair machine adds +3 to numbers at odd 1-based positions (1st, 3rd) and doubles numbers at even 1-based positions (2nd, 4th) in each step. Input: "4 5 7 3". What is Step II?',
    ['10 20 13 12', '7 10 10 6', '13 20 13 12', '10 10 13 6'],
    0,
    'Input: pos1=4, pos2=5, pos3=7, pos4=3. Step I (odd pos +3, even pos ×2): 4+3=7, 5×2=10, 7+3=10, 3×2=6 -> "7 10 10 6". Step II (odd pos +3, even pos ×2 again): 7+3=10, 10×2=20, 10+3=13, 6×2=12 -> "10 20 13 12". Notice "7 10 10 6" is Step I. Revision Recap: Distinguish position-based rules (odd/even index) from value-based rules (odd/even number).',
  ],
  [
    'Trigonometry',
    'direct',
    'Using complementary-angle identities, find the value of (sin 27° / cos 63°)² + (cos 41° / sin 49°)² − sec² 45°:',
    ['0', '1', '2', '−1'],
    0,
    'Since 27° + 63° = 90°, cos 63° = sin 27°, making the first ratio 1. Since 41° + 49° = 90°, sin 49° = cos 41°, making the second ratio 1. Also sec 45° = √2, so sec² 45° = 2. Total = 1² + 1² − 2 = 0. Revision Recap: Complementary pairs (θ and 90° − θ) convert sin ↔ cos cleanly.',
  ],

  // Test 4 (+2)
  [
    'Sequential Output Tracing',
    'direct',
    'Step I of a sorting machine (which places the alphabetically earliest word at left AND largest number at right per step, building inward) is: "able 28 star 14 42 65". Which of the following MUST be the original Input?',
    [
      'Cannot be uniquely determined from Step I alone',
      '28 able star 65 14 42',
      '65 able 28 star 14 42',
      'able 28 star 14 42 65',
    ],
    0,
    'In Step I ("able 28 star 14 42 65"), "able" moved to far left and "65" moved to far right—meaning "able" and "65" could originally have occupied ANY two slots around "28 star 14 42" (such as `28 able star 65 14 42`, `28 star 14 able 42 65`, or `65 28 able star 14 42`) and still produced identical Step I! Thus, original Input cannot be uniquely determined backwards. Revision Recap: In shift-sorting machines, backward recovery of original input is indeterminate.',
  ],
  [
    'Statements & Conclusions',
    'statement',
    'Analyze the deductive statements concerning Sub-Inspector eligibility and academy training:',
    [
      'Neither Conclusion I nor II follows',
      'Only Conclusion I follows',
      'Only Conclusion II follows',
      'Both Conclusions I and II follow',
    ],
    0,
    'Statement 2 says all Sub-Inspectors undergo 11 months training, NOT that ONLY Sub-Inspectors do—other cadres might also train 11 months, so Vikram is not guaranteed to be an SI or graduate (I fails). Statement 1 ("Only graduates...") means all SI applicants are graduates, NOT that every graduate applies (II fails). Revision Recap: Check converse traps carefully even when "Only" appears in one premise.',
    [
      'Statement 1: Only graduates can apply for the Sub-Inspector post.',
      'Statement 2: All Sub-Inspectors undergo 11 months of academy training.',
      'Statement 3: Vikram is currently undergoing 11 months of academy training.',
      'Conclusion I: Vikram is a graduate.',
      'Conclusion II: Every graduate applies for the Sub-Inspector post.',
    ],
  ],

  // Test 5 (+2)
  [
    'Sequential Output Tracing',
    'direct',
    'A word-length sorter moves the LONGEST remaining word to the left end in each step (breaking ties alphabetically). Input: "ice storm glacier fog mountain". What is Step II?',
    [
      'mountain glacier ice storm fog',
      'mountain ice storm glacier fog',
      'mountain glacier storm ice fog',
      'glacier mountain ice storm fog',
    ],
    0,
    'Word lengths: ice(3), storm(5), glacier(7), fog(3), mountain(8). Step I moves longest (8 = "mountain") to front -> "mountain ice storm glacier fog". Step II moves next longest (7 = "glacier") to slot 2 -> "mountain glacier ice storm fog". "mountain glacier storm ice fog" is Step III. Revision Recap: Count character lengths accurately when sorting by length.',
  ],
  [
    'Assertions & Reasons',
    'statement',
    'Evaluate the Assertion (A) and Reason (R) about stepping off an unanchored rowboat onto a pier:',
    [
      'Both A and R are true, and R is the correct explanation of A',
      'Both A and R are true, but R is not the correct explanation of A',
      'A is true, but R is false',
      'A is false, but R is true',
    ],
    0,
    'Action-reaction forces act on two separate interacting bodies (person vs boat), driving the light boat backward when the person pushes forward to step off. Revision Recap: Newton’s Third Law pairs act on distinct objects.',
    [
      'Assertion (A): A person stepping onto an unanchored rowboat from a pier pushes the boat backwards into the lake.',
      'Reason (R): According to Newton’s Third Law, the forward force exerted by the boat on the person is matched by an equal and opposite backward force on the boat.',
    ],
  ],

  // Test 6 (+2)
  [
    'Sequential Output Tracing',
    'direct',
    'A cipher machine arranges words alphabetically left-to-right, moving one word per step (skipping words already sitting in their final alphabetical slot). Input: "amber coral bronze ebony diamond". What exact arrangement appears at Step I?',
    [
      'amber bronze coral ebony diamond',
      'amber bronze coral diamond ebony',
      'bronze amber coral ebony diamond',
      'amber coral bronze diamond ebony',
    ],
    0,
    'Target alphabetical order: amber, bronze, coral, diamond, ebony. Input: "amber coral bronze ebony diamond". Since "amber" is already sitting at slot 1, Step I skips "amber" and shifts the next earliest word ("bronze") into slot 2 -> "amber bronze coral ebony diamond". Step II then skips "coral" (auto-aligned at slot 3) and moves "diamond" before "ebony" to finish sorting. Revision Recap: Watch for already-aligned leading entries before selecting which element shifts in Step I.',
  ],
  [
    'Decimals & Fractions',
    'direct',
    'Simplify cleanly without long multiplication: (0.64 × 0.64 − 0.36 × 0.36) / (0.64 − 0.36)',
    ['1.00', '0.28', '0.50', '1.28'],
    0,
    'Using (a² − b²) / (a − b) = a + b with a = 0.64 and b = 0.36, the expression simplifies immediately to 0.64 + 0.36 = 1.00. 0.28 equals a − b. Revision Recap: Difference of squares cancels decimal denominators cleanly.',
  ],

  // Test 7 (+2)
  [
    'Sequential Output Tracing',
    'direct',
    'A number machine shifts the number with the LARGEST digit sum to the left end in each step. Input: "43 29 51 82". What is Step II?',
    ['29 82 43 51', '29 43 51 82', '82 29 43 51', '29 82 51 43'],
    0,
    'Digit sums: 43 -> 7; 29 -> 11; 51 -> 6; 82 -> 10. Step I moves largest digit sum (29, sum=11) to front -> "29 43 51 82". Step II moves next largest digit sum (82, sum=10) to slot 2 -> "29 82 43 51". Revision Recap: Compute secondary sorting keys (digit sums) carefully before tracing.',
  ],
  [
    'Statements & Conclusions',
    'statement',
    'Assess the logical conclusions connecting Pir Panjal hills, winter snow, and deserts:',
    [
      'Both Conclusions I and II follow',
      'Only Conclusion I follows',
      'Only Conclusion II follows',
      'Neither Conclusion I nor II follows',
    ],
    0,
    'Since all Pir Panjal hills receive snow and zero deserts receive snow, Pir Panjal hills and deserts are disjoint (Conclusion I follows). Furthermore, "All hills -> receive snow" converts validly to "Some snow-receiving areas are hills in Pir Panjal" (Conclusion II follows). Revision Recap: "All A are B" validly converts to "Some B are A".',
    [
      'Statement 1: All hills in Pir Panjal receive winter snow.',
      'Statement 2: No desert receives winter snow.',
      'Conclusion I: No hill in Pir Panjal is a desert.',
      'Conclusion II: Some areas receiving winter snow are hills in Pir Panjal.',
    ],
  ],

  // Test 8 (+2)
  [
    'Sequential Output Tracing',
    'direct',
    'A word-number machine arranges left-to-right: Odd steps place the smallest remaining number; Even steps place the alphabetically first remaining word. Input: "zebra 45 mango 12 oak 30". What is Step IV?',
    [
      '12 mango 30 oak zebra 45',
      '12 mango 30 zebra 45 oak',
      '12 30 mango oak zebra 45',
      '12 mango oak 30 zebra 45',
    ],
    0,
    'Input: "zebra 45 mango 12 oak 30". Step I (smallest num -> pos 1): "12 zebra 45 mango oak 30". Step II (earliest word -> pos 2): "12 mango zebra 45 oak 30". Step III (next smallest num -> pos 3): "12 mango 30 zebra 45 oak". Step IV (next earliest word -> pos 4): "12 mango 30 oak zebra 45". "12 mango 30 zebra 45 oak" is Step III. Revision Recap: Track position indices 1, 2, 3, 4 strictly step-by-step.',
  ],
  [
    'Supplementary Reasoning (Classification)',
    'direct',
    'Four letter clusters follow an identical positional gap rule except ONE odd-one-out. Identify the odd cluster: JLN, PRT, BDF, KMP',
    ['KMP', 'JLN', 'PRT', 'BDF'],
    0,
    'Alphabetical positions: J(10)-L(12)-N(14) (+2, +2); P(16)-R(18)-T(20) (+2, +2); B(2)-D(4)-F(6) (+2, +2); whereas K(11)-M(13)-P(16) jumps (+2, +3), making KMP the odd-one-out. Revision Recap: Convert letters to A=1..Z=26 numbers to spot subtle step breaks.',
  ],

  // Test 9 (+2)
  [
    'Sequential Output Tracing',
    'direct',
    'A dual-transform machine halves every even number and adds +1 to every odd number in each step simultaneously. Input: "16 7 12 9". What is Step III?',
    ['2 2 4 6', '8 8 6 10', '4 4 3 5', '2 2 3 5'],
    0,
    'Input: 16 (even), 7 (odd), 12 (even), 9 (odd). Step I: 16/2 = 8, 7 + 1 = 8, 12/2 = 6, 9 + 1 = 10 -> "8 8 6 10". Step II (all even, divide by 2): 4, 4, 3, 5 -> "4 4 3 5". Step III (4 even -> 2, 4 even -> 2, 3 odd -> 4, 5 odd -> 6) -> "2 2 4 6". "8 8 6 10" is Step I and "4 4 3 5" is Step II. Revision Recap: Re-evaluate odd/even parity fresh at every step.',
  ],
  [
    'Trigonometry',
    'direct',
    'When the sun’s angle of elevation decreases from 45° to 30°, the horizontal shadow cast by a vertical signal mast on level ground increases by 20(√3 − 1) metres. What is the height of the mast?',
    ['20 m', '20√3 m', '10√3 m', '40 m'],
    0,
    'Let mast height be h. At 45°, shadow = h·cot 45° = h. At 30°, shadow = h·cot 30° = h√3. Their difference is h(√3 − 1) = 20(√3 − 1), which immediately yields h = 20 metres. Revision Recap: Shadow difference between 30° and 45° elevations is always h(√3 − 1).',
  ],

  // Test 10 (+2)
  [
    'Sequential Output Tracing',
    'direct',
    'A batch sorter moves numbers ONLY by placing the smallest number at the far left in Step I, largest at far right in Step II, second smallest at slot 2 in Step III, and second largest at second-from-right in Step IV. Input: "55 12 88 34 71 23". What sits at the 4th position from the left in Step III?',
    ['88', '55', '34', '71'],
    2,
    'Input: "55 12 88 34 71 23". Step I (smallest = 12 to far left): "12 55 88 34 71 23". Step II (largest = 88 to far right): "12 55 34 71 23 88". Step III (second smallest = 23 to slot 2): "12 23 55 34 71 88". Counting from the left in Step III: 1st = 12, 2nd = 23, 3rd = 55, 4th = 34. Revision Recap: Reconstruct the full array at the requested step before reading off positional indices.',
  ],
  [
    'Supplementary Reasoning (Analogy)',
    'direct',
    'Select the number pair sharing the exact mathematical relationship as 12 : 156 :: 15 : ?',
    ['240', '225', '210', '255'],
    0,
    'Notice the pattern n : n(n + 1) = n² + n: 12 × 13 = 156 (144 + 12). Applying the same rule to 15 gives 15 × 16 = 240 (225 + 15). 225 is n², 210 is 15 × 14, and 255 is 15 × 17. Revision Recap: Test n² ± n and n(n ± 1) on near-square number analogies.',
  ],
];

export const EXPANSION_NUM_REASON_HARD: CompactQuestion[] = [
  // Test 1 (+2)
  [
    'Sequential Output Tracing',
    'direct',
    'A dual-shift machine operates as follows on an alphanumeric string: in each step, it simultaneously places the smallest remaining number into the next inward slot from the left AND the alphabetically earliest remaining word into the next inward slot from the right (filling slots (1, N) in Step I, (2, N−1) in Step II, and so on). Input: "pearl 72 amber 18 coral 45". What is Step II?',
    [
      '18 45 pearl 72 coral amber',
      '18 72 pearl 45 coral amber',
      '18 45 72 pearl coral amber',
      '18 pearl 72 45 coral amber',
    ],
    0,
    'Input: "pearl 72 amber 18 coral 45". Step I moves smallest number (18) to slot 1 and earliest word ("amber") to slot 6 -> "18 pearl 72 coral 45 amber". Step II moves next smallest remaining number (45) to slot 2 and next earliest remaining word ("coral") to slot 5 -> "18 45 pearl 72 coral amber". Unmoved "pearl 72" remain in slots 3–4. Revision Recap: Inward-building two-end machines fill slots (1, N), then (2, N−1), preserving middle elements.',
  ],
  [
    'Statements & Conclusions',
    'statement',
    'Evaluate the multi-premise syllogism involving patrol drones, GPS beacons, and underwater sealing:',
    [
      'Both Conclusions I and III follow',
      'Only Conclusion I follows',
      'Only Conclusions II and III follow',
      'All three Conclusions follow',
    ],
    0,
    '"Only a few patrols carry drones" means some patrols carry drones and some do not; combined with "All drones -> GPS beacons", Conclusion I ("Some patrols carry equipment with GPS beacons") follows. Since "All drones -> GPS beacons" and "No GPS beacon works underwater unsealed", ALL drones (hence "Some drones" too!) fail underwater without sealing (III follows—remember in standard syllogisms, "All A are not B" entails "Some A are not B" when A exists!). Conclusion II contradicts "Only a few..." possibility/funding assumption outside premises. Revision Recap: "Only a few A are B" means BOTH "Some A are B" and "Some A are not B".',
    [
      'Statement 1: Only a few patrols carry drones.',
      'Statement 2: All drones contain GPS beacons.',
      'Statement 3: No GPS beacon works underwater without sealing.',
      'Conclusion I: Some patrols carry equipment containing GPS beacons.',
      'Conclusion II: All patrols can carry drones if funded.',
      'Conclusion III: Some drones do not work underwater without sealing.',
    ],
  ],

  // Test 2 (+2)
  [
    'Sequential Output Tracing',
    'direct',
    'A cipher sorter replaces each 2-digit number with its reversed digits in Step I, sorts the resulting numbers in ascending order (moving one smallest remaining number to left per step) in Steps II+, stopping once sorted. Input: "41 29 53 18". What is Step II?',
    ['14 92 35 81', '14 35 92 81', '35 14 92 81', '14 35 81 92'],
    1,
    'Input: "41 29 53 18". Step I reverses digits of each number: 41 -> 14, 29 -> 92, 53 -> 35, 18 -> 81 -> "14 92 35 81". Step II begins ascending sorting by moving one smallest unaligned number to the left: since 14 is already at slot 1, it skips 14 and moves the next smallest (35) to slot 2 -> "14 35 92 81". ("14 92 35 81" is Step I, and "14 35 81 92" is Step III.) Revision Recap: After applying a transformation step, inspect already-aligned slots before executing the first shift.',
  ],
  [
    'Assertions & Reasons',
    'statement',
    'Test the Assertion (A) and Reason (R) comparing concave inspection mirrors against convex rear-view mirrors:',
    [
      'Both A and R are true, and R is the correct explanation of A',
      'Both A and R are true, but R is not the correct explanation of A',
      'A is true, but R is false',
      'A is false, but R is true',
    ],
    0,
    'Both optical facts hold: objects inside a concave mirror’s focal length appear upright and enlarged (helpful for close inspection), while convex mirrors diverge rays outward to compress a broad traffic vista upright into a compact frame. Revision Recap: Concave (inside F) -> erect magnified; Convex (anywhere) -> erect diminished wide-angle.',
    [
      'Assertion (A): A concave mirror is preferred as a shaving or dentist’s inspection mirror, whereas a convex mirror is used as a vehicle rear-view mirror.',
      'Reason (R): A concave mirror forms an erect, magnified virtual image when an object sits within its focal length, while a convex mirror always forms an erect, diminished image offering a wide field of view.',
    ],
  ],

  // Test 3 (+2)
  [
    'Sequential Output Tracing',
    'direct',
    'A machine sorts mixed words and numbers in alternating order (smallest number at left, alphabetically last word next, and so on) moving ONE item per step (skipping already aligned items). Input: "zenith 31 alpha 14 maple 56". What exact intermediate string is produced at Step II?',
    [
      '14 zenith 31 maple alpha 56',
      '14 zenith 31 alpha maple 56',
      '14 zenith 31 maple 56 alpha',
      '14 alpha zenith 31 maple 56',
    ],
    0,
    'Target pattern: "14 zenith 31 maple 56 alpha". Input: "zenith 31 alpha 14 maple 56". Step I moves "14" to slot 1 -> "14 zenith 31 alpha maple 56". Since "zenith" is ALREADY at slot 2 and "31" is ALREADY at slot 3, Step II skips both and moves "maple" into slot 4 -> "14 zenith 31 maple alpha 56". (Step III then completes sorting by moving "56" before "alpha".) Revision Recap: Always recheck whether adjacent elements auto-align into target slots after each move.',
  ],
  [
    'Trigonometry',
    'direct',
    'From the top of a 60-metre observation tower on level ground, the angle of depression of a parked patrol jeep is 30°. How far is the jeep from the base of the tower?',
    ['60√3 m', '20√3 m', '60 / √3 m', '120 m'],
    0,
    'By alternate interior angles, the angle of elevation from the jeep to the tower top equals 30°. Thus tan 30° = height / distance -> 1/√3 = 60 / d -> d = 60√3 metres (~103.9 m). 60/√3 (= 20√3) would apply if the angle were 60°, and 120 m equals slant line-of-sight (60 / sin 30°). Revision Recap: Angle of depression from top = angle of elevation from ground target.',
  ],

  // Test 4 (+2)
  [
    'Sequential Output Tracing',
    'direct',
    'In a number-transform pipeline, Step I replaces each number n with (2n − 3); Step II reverses the order of elements from Step I; Step III adds +4 only to odd values and halves even values. Input: "5 8 4 7". What is Step III?',
    ['15 9 17 11', '7 13 5 11', '11 5 13 7', '15 5 17 11'],
    0,
    'Input: "5 8 4 7". Step I (2n − 3): 5 -> 7, 8 -> 13, 4 -> 5, 7 -> 11 -> "7 13 5 11". Step II (reverse order): "11 5 13 7". Step III (odd +4, even /2): since 11, 5, 13, and 7 are all odd, add +4 to each: 11 + 4 = 15, 5 + 4 = 9, 13 + 4 = 17, 7 + 4 = 11 -> "15 9 17 11". Revision Recap: Execute multi-stage pipeline rules sequentially and check parity on the intermediate array.',
  ],
  [
    'Statements & Conclusions',
    'statement',
    'Determine which conclusions follow from the Zojila winter weather and flight restrictions:',
    [
      'Only Conclusions I and II follow',
      'Only Conclusion I follows',
      'Only Conclusions II and III follow',
      'All three Conclusions follow',
    ],
    0,
    'Red-alert blizzard at Zojila directly entails I (no convoy crossed Zojila today); zero visibility entails II (medical helicopters grounded today). Conclusion III brings in "ground rescue teams everywhere in the valley", which lies outside the premises. Revision Recap: Restrict deductions strictly to entities and conditions mentioned in the statements.',
    [
      'Statement 1: No convoy crosses Zojila during red-alert blizzards.',
      'Statement 2: All medical helicopters are grounded during zero visibility.',
      'Statement 3: Today Zojila experienced a red-alert blizzard with zero visibility.',
      'Conclusion I: No convoy crossed Zojila today.',
      'Conclusion II: No medical helicopter flew today.',
      'Conclusion III: Ground rescue teams also halted everywhere in the valley.',
    ],
  ],

  // Test 5 (+2)
  [
    'Sequential Output Tracing',
    'direct',
    'A dual-rule word-number machine arranges: Step I puts the largest number at the far left (slot 1); Step II puts the alphabetically earliest word at the far right (slot 8); Step III puts the second largest number at slot 2; Step IV puts the second earliest word at slot 7 (just before Step II’s word), and so on. Input: "oak 91 ash 34 elm 67 pine 18". What sits THIRD from the right end in Step IV?',
    ['18', 'pine', 'elm', '34'],
    0,
    'Input: "oak 91 ash 34 elm 67 pine 18". Step I (91 to slot 1): "91 oak ash 34 elm 67 pine 18". Step II ("ash" to slot 8): "91 oak 34 elm 67 pine 18 ash". Step III (67 to slot 2): "91 67 oak 34 elm pine 18 ash". Step IV ("elm" to slot 7, just before "ash"): "91 67 oak 34 pine 18 elm ash". Reading from the right end: 1st = ash, 2nd = elm, 3rd = 18. Revision Recap: Build outer slots strictly step-by-step before reading positional indices from either end.',
  ],
  [
    'Assertions & Reasons',
    'statement',
    'Verify the Assertion (A) and Reason (R) contrasting carbon allotropes diamond and graphite:',
    [
      'Both A and R are true, and R is the correct explanation of A',
      'Both A and R are true, but R is not the correct explanation of A',
      'A is true, but R is false',
      'A is false, but R is true',
    ],
    0,
    'Carbon allotrope bonding explains both properties: diamond’s tight sp³ C–C network transfers phonons at unmatched thermal conductivity while locking all valence electrons, whereas graphite’s sp² sheets host mobile delocalized π-electrons. Revision Recap: Diamond = sp³ (thermal conductor, electrical insulator); Graphite = sp² (electrical conductor).',
    [
      'Assertion (A): Diamond conducts heat exceptionally well despite being an electrical insulator, whereas graphite conducts electricity cleanly along its planes.',
      'Reason (R): Diamond’s rigid 3D sp³ tetrahedral lattice transmits lattice vibrations (phonons) rapidly with no free electrons, whereas graphite’s layered sp² structure contains delocalized π-electrons.',
    ],
  ],

  // Test 6 (+2)
  [
    'Sequential Output Tracing',
    'direct',
    'A sorting machine operates on pairs: Step I swaps 1st & 2nd, 3rd & 4th, 5th & 6th; Step II sorts the first three elements ascending while leaving the last three untouched; Step III sorts the last three elements descending. Input: "40 10 30 20 50 60". What is Step III?',
    ['10 20 40 60 50 30', '10 40 20 30 60 50', '10 20 30 60 50 40', '20 10 40 50 60 30'],
    0,
    'Trace step by step on "40 10 30 20 50 60": Step I (swap adjacent pairs 1-2, 3-4, 5-6) -> "10 40 20 30 60 50". Step II (sort first three [10, 40, 20] ascending -> [10, 20, 40], keep [30, 60, 50]) -> "10 20 40 30 60 50". Step III (sort last three [30, 60, 50] descending -> [60, 50, 30]) -> "10 20 40 60 50 30"! Revision Recap: Apply segmented array operations strictly to the exact index ranges specified at each step.',
  ],
  [
    'Decimals & Fractions',
    'direct',
    'Find the exact sum of the infinite converging geometric series: 0.5 + 0.05 + 0.005 + 0.0005 + ...',
    ['5/9', '1/2', '5/11', '9/10'],
    0,
    'The sum is 0.5555... (repeating decimal 0.5 bar), or geometric series a / (1 − r) = 0.5 / (1 − 0.1) = 0.5 / 0.9 = 5/9. Revision Recap: 0.aaaa... = a/9.',
  ],

  // Test 7 (+2)
  [
    'Sequential Output Tracing',
    'direct',
    'In a coding machine, each step rotates the entire 5-word sequence ONE slot to the right, and reverses the spelling of the word that just landed at slot 1. Input: "ant bat cat dog elk". What is Step II?',
    ['god kle ant bat cat', 'god ant bat cat elk', 'kle dog ant bat cat', 'dog kle ant bat cat'],
    0,
    'Input: "ant bat cat dog elk". Step I: rotate 1 slot right -> "elk ant bat cat dog", then reverse the new slot-1 word ("elk" -> "kle") -> "kle ant bat cat dog". Step II: rotate 1 slot right -> "dog kle ant bat cat", then reverse the new slot-1 word ("dog" -> "god") -> "god kle ant bat cat". Revision Recap: Apply cyclic rotation first and string reversal to slot 1 second at every step.',
  ],
  [
    'Trigonometry',
    'direct',
    'If sin θ − cos θ = 1/5 for an acute angle θ (with sin θ > cos θ), what is the exact value of sin θ + cos θ?',
    ['7/5', '6/5', '√47 / 5', '9/5'],
    0,
    'Square both sides and add to (sin θ + cos θ)²: (sin θ − cos θ)² + (sin θ + cos θ)² = 2(sin²θ + cos²θ) = 2. Substituting (1/5)² = 1/25 gives (sin θ + cos θ)² = 2 − 1/25 = 49/25, so for acute θ, sin θ + cos θ = 7/5. (Matches the 3-4-5 triangle with sin θ = 4/5, cos θ = 3/5.) Revision Recap: (sin θ + cos θ)² + (sin θ − cos θ)² = 2 always holds.',
  ],

  // Test 8 (+2)
  [
    'Sequential Output Tracing',
    'direct',
    'A word-number arrangement rule outputs final order in Step IV by: Step I puts highest number at left; Step II puts alphabetically earliest word next; continuing until alternating descending-numbers and ascending-words complete. Input: "zinc 18 echo 64 beta 42". How many elements change their original positions in Step I alone?',
    ['Four elements', 'Two elements', 'Six elements', 'One element'],
    0,
    'Input: [zinc, 18, echo, 64, beta, 42] at positions 1 to 6. Step I moves only "64" (originally at position 4) to position 1, shifting [zinc, 18, echo] one slot right to positions 2, 3, and 4 while [beta, 42] remain fixed at positions 5 and 6 -> [64, zinc, 18, echo, beta, 42]. Comparing element-by-element against the Input: positions 1, 2, 3, and 4 changed, whereas positions 5 and 6 ("beta" and "42") stayed unchanged. Therefore, strictly four elements changed position. Revision Recap: Shifting a single element from position k to position 1 displaces all elements in positions 1..k.',
  ],
  [
    'Statements & Conclusions',
    'statement',
    'Judge which conclusions follow strictly regarding audited cyber forensic kits and QR tags:',
    [
      'Only Conclusions I and III follow',
      'Only Conclusion I follows',
      'Only Conclusions II and III follow',
      'All three Conclusions follow',
    ],
    0,
    'From (1) and (3), all cyber forensic kits are audited and therefore carry QR tags (III follows). Since some biometric scanners are cyber forensic kits, those carry QR tags too (I follows). Conclusion II commits the converse error since non-forensic items may also be audited and tagged. Revision Recap: Chain "All A -> B -> C" entails "All A -> C", never "All C -> A".',
    [
      'Statement 1: All cyber forensic kits are audited quarterly.',
      'Statement 2: Some biometric scanners are cyber forensic kits.',
      'Statement 3: Every audited item carries a QR tag.',
      'Conclusion I: Some biometric scanners carry a QR tag.',
      'Conclusion II: Every item carrying a QR tag is a cyber forensic kit.',
      'Conclusion III: All cyber forensic kits carry a QR tag.',
    ],
  ],

  // Test 9 (+2)
  [
    'Sequential Output Tracing',
    'direct',
    'A binary-gate machine reads a 5-digit sequence and in each step simultaneously replaces each element x_i with (x_i + x_{i+1}) mod 2 (wrapping x_5 with x_1). Input: "1 0 1 1 0". What is Step II?',
    ['0 1 1 0 0', '1 1 0 1 1', '1 0 1 0 1', '0 1 0 0 1'],
    0,
    'Applying cyclic XOR ((a + b) mod 2) on Input "1 0 1 1 0": Step I yields (1+0)%2=1, (0+1)%2=1, (1+1)%2=0, (1+0)%2=1, (0+1)%2=1 -> "1 1 0 1 1". Step II on "1 1 0 1 1" yields (1+1)%2=0, (1+0)%2=1, (0+1)%2=1, (1+1)%2=0, (1+1)%2=0 -> "0 1 1 0 0". ("1 1 0 1 1" is Step I.) Revision Recap: Compute every cyclic pair using the values from the immediate preceding step only.',
  ],
  [
    'Supplementary Reasoning (Ranking)',
    'direct',
    'In a queue of 50 candidates awaiting biometric capture, Riya stands 19th from the front and Kabir stands 22nd from the rear. How many candidates stand strictly BETWEEN Riya and Kabir?',
    ['9 candidates', '10 candidates', '11 candidates', '8 candidates'],
    0,
    'Since Riya’s front rank (19) + Kabir’s rear rank (22) = 41 < Total (50), there is NO overlap! Number strictly between them = Total − (Front + Rear) = 50 − (19 + 22) = 50 − 41 = 9 candidates. (Confirm: Kabir is 50 − 22 + 1 = 29th from front; positions 20..28 inclusive = 9 candidates!). Revision Recap: Non-overlapping rank gap = Total − (r_front + r_rear).',
  ],

  // Test 10 (+2)
  [
    'Sequential Output Tracing',
    'direct',
    'A sorting machine arranges 6 numbers by shifting ONE number per step so that odd numbers sit first in ascending order followed by even numbers in descending order (skipping numbers already in place). Input: "24 19 42 7 36 13". What is Step III?',
    [
      '7 13 19 42 36 24',
      '7 13 19 24 42 36',
      '7 19 13 24 42 36',
      '7 13 42 19 36 24',
    ],
    1,
    'Target order: odd numbers ascending (7, 13, 19) followed by even numbers descending (42, 36, 24). Input: "24 19 42 7 36 13". Step I moves smallest odd (7) to slot 1 -> "7 24 19 42 36 13". Step II moves next odd (13) to slot 2 -> "7 13 24 19 42 36". Step III moves next odd (19) to slot 3 -> "7 13 19 24 42 36". (Step IV moves 42 before 24 and Step V moves 36 before 24 to reach "7 13 19 42 36 24".) Revision Recap: Stop at the exact step asked rather than jumping to the final sorted output.',
  ],
  [
    'Assertions & Reasons',
    'statement',
    'Analyze the Assertion (A) and Reason (R) explaining optical fibre signal propagation in CCTV networks:',
    [
      'Both A and R are true, and R is the correct explanation of A',
      'Both A and R are true, but R is not the correct explanation of A',
      'A is true, but R is false',
      'A is false, but R is true',
    ],
    0,
    'Total Internal Reflection (requiring n_core > n_cladding and angle > critical angle) traps light inside ultra-pure silica core with minimal loss and zero electromagnetic interference, directly explaining superior long-haul performance. Revision Recap: Optical fibres work by Total Internal Reflection (core n > cladding n).',
    [
      'Assertion (A): Optical fibre cables carry police CCTV network signals over tens of kilometres with minimal attenuation compared to copper twisted pairs.',
      'Reason (R): Optical fibres guide modulated light pulses through a high-refractive-index glass core surrounded by lower-refractive-index cladding via Total Internal Reflection.',
    ],
  ],
];
