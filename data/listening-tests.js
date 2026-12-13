// Original IELTS Listening Practice Sections (4 Progressive Sections)
// Supports real audio files in /assets/audio/section-N.mp3 OR interactive Demo Mode
// powered by browser Speech Synthesis + real transcript & full question types:
// form_completion, multiple_choice, map_labelling, matching, note_completion, sentence_completion, short_answer

export const LISTENING_SECTIONS = [
  {
    id: 'list-sec-1',
    sectionNumber: 1,
    title: 'Section 1: University Sports & Wellness Centre Membership',
    context: 'Everyday Social Dialogue — A postgraduate student calls the campus sports centre receptionist to enquire about membership plans and swimming sessions.',
    difficulty: 'Part 1 (Foundational)',
    audioSrc: '/assets/audio/section-1.mp3',
    recommendedMinutes: 8,
    transcript: [
      { speaker: 'Receptionist', text: 'Good morning, Westwood Campus Sports Centre. Maya speaking. How can I help you today?' },
      { speaker: 'Student', text: 'Hi Maya. I just moved into graduate housing this week and I would like to register for an off-peak membership.' },
      { speaker: 'Receptionist', text: 'Certainly! May I take a few details first? What is your surname, please?' },
      { speaker: 'Student', text: 'Sure, it is Chowdhury. That is spelled C-H-O-W-D-H-U-R-Y.' },
      { speaker: 'Receptionist', text: 'Got it. And which halls of residence are you staying in?' },
      { speaker: 'Student', text: 'Maple Court, Room 214.' },
      { speaker: 'Receptionist', text: 'Great. Our off-peak student plan costs 28 pounds per month, or 290 pounds if paid annually. It grants full access to the gym and lap pool from 6:30 a.m. until 4:00 p.m. on weekdays, plus all day Sunday.' },
      { speaker: 'Student', text: 'That fits my morning timetable well. Does the fee include badminton court bookings?' },
      { speaker: 'Receptionist', text: 'Court hire is separate, though members pay a discounted rate of 6 pounds per hour. Also, please remember you need a brief equipment induction on Tuesday or Thursday before using the free-weights room, and bring a padlock for the changing-room lockers.' }
    ],
    groups: [
      {
        type: 'form_completion',
        title: 'Questions 1–4: Membership Registration Form',
        instruction: 'Complete the form below. Write ONE WORD AND/OR A NUMBER for each answer.',
        fields: [
          { id: 'l1-q1', label: 'Applicant Surname', prefix: 'Arif', suffix: '', answer: ['Chowdhury'], explanation: 'Spelled out clearly by the caller: C-H-O-W-D-H-U-R-Y.' },
          { id: 'l1-q2', label: 'Campus Residence', prefix: '', suffix: 'Court (Room 214)', answer: ['Maple'], explanation: 'Caller states: "Maple Court, Room 214."' },
          { id: 'l1-q3', label: 'Monthly Off-Peak Fee', prefix: '£', suffix: 'per month', answer: ['28', '28 pounds'], explanation: 'Receptionist states: "28 pounds per month, or 290 pounds annually."' },
          { id: 'l1-q4', label: 'Discounted Badminton Hire', prefix: '£', suffix: 'per hour', answer: ['6', '6 pounds'], explanation: 'Members pay a discounted rate of £6 per hour.' }
        ]
      },
      {
        type: 'multiple_choice',
        title: 'Questions 5–6: Multiple Choice',
        instruction: 'Choose the correct option.',
        questions: [
          {
            id: 'l1-q5',
            prompt: '5. When can off-peak members use the swimming pool on weekends?',
            options: ['A. Saturday mornings only', 'B. All day Sunday', 'C. Both Saturday and Sunday'],
            answer: 'B. All day Sunday',
            explanation: 'Receptionist mentions access until 4 p.m. on weekdays, "plus all day Sunday".'
          },
          {
            id: 'l1-q6',
            prompt: '6. What item does the receptionist remind the student to bring?',
            options: ['A. A towel', 'B. A padlock', 'C. A student ID card'],
            answer: 'B. A padlock',
            explanation: 'Receptionist: "bring a padlock for the changing-room lockers."'
          }
        ]
      }
    ]
  },
  {
    id: 'list-sec-2',
    sectionNumber: 2,
    title: 'Section 2: Riverbank Botanic Gardens Visitor Briefing',
    context: 'Everyday Monologue — A volunteer guide introduces new visitors to the garden layout and seasonal events.',
    difficulty: 'Part 2 (Intermediate)',
    audioSrc: '/assets/audio/section-2.mp3',
    recommendedMinutes: 9,
    mapSvg: `
      <svg viewBox="0 0 520 280" style="width:100%;max-width:520px;height:auto;border-radius:12px;border:1px solid var(--border-strong);background:var(--bg-surface)">
        <rect x="0" y="0" width="520" height="280" fill="var(--bg-surface-muted)" rx="12"/>
        <path d="M0 55 Q180 35 330 60 T520 45 L520 0 L0 0 Z" fill="rgba(14,165,233,0.22)"/>
        <text x="260" y="26" text-anchor="middle" font-size="12" font-weight="700" fill="var(--color-info)">NORTH RIVERFRONT PATH</text>
        <rect x="215" y="230" width="90" height="32" rx="6" fill="var(--color-primary)" />
        <text x="260" y="250" text-anchor="middle" font-size="11" font-weight="700" fill="#FFFFFF">MAIN GATE</text>
        <rect x="42" y="88" width="95" height="54" rx="8" fill="var(--bg-surface)" stroke="var(--color-secondary)" stroke-width="2"/>
        <text x="90" y="120" text-anchor="middle" font-size="15" font-weight="800" fill="var(--color-secondary)">Zone A</text>
        <rect x="210" y="82" width="100" height="56" rx="8" fill="var(--bg-surface)" stroke="var(--color-secondary)" stroke-width="2"/>
        <text x="260" y="114" text-anchor="middle" font-size="15" font-weight="800" fill="var(--color-secondary)">Zone B</text>
        <rect x="380" y="88" width="98" height="54" rx="8" fill="var(--bg-surface)" stroke="var(--color-secondary)" stroke-width="2"/>
        <text x="429" y="120" text-anchor="middle" font-size="15" font-weight="800" fill="var(--color-secondary)">Zone C</text>
        <rect x="52" y="172" width="110" height="46" rx="8" fill="var(--bg-surface)" stroke="var(--color-accent)" stroke-width="2"/>
        <text x="107" y="200" text-anchor="middle" font-size="15" font-weight="800" fill="var(--color-accent)">Zone D</text>
        <rect x="360" y="172" width="112" height="46" rx="8" fill="var(--bg-surface)" stroke="var(--color-accent)" stroke-width="2"/>
        <text x="416" y="200" text-anchor="middle" font-size="15" font-weight="800" fill="var(--color-accent)">Zone E</text>
      </svg>
    `,
    transcript: [
      { speaker: 'Guide', text: 'Welcome everyone to Riverbank Botanic Gardens! Before you set off from the Main Gate at the south entrance, let me point out five key stops on your visitor map.' },
      { speaker: 'Guide', text: 'Immediately to your left inside the gate, in Zone D, is the Visitor Information Barn where you can pick up trail leaflets and umbrellas. Directly across on the right-hand side, Zone E houses our Bamboo Café, famous for iced herbal teas.' },
      { speaker: 'Guide', text: 'Walking north into the central lawn, Zone B right in the middle holds the Tropical Glasshouse—look for the curved glass dome. To the west of the glasshouse in Zone A is the Alpine Rockery, whereas to the east in Zone C beside the river path sits our Sensory Herb Trail.' },
      { speaker: 'Guide', text: 'Please note two safety reminders: photography tripods are welcome on outdoor paths, though drone flying is strictly prohibited to protect nesting herons. Finally, the Saturday seed-swap workshop begins at 2:15 p.m. near the glasshouse.' }
    ],
    groups: [
      {
        type: 'map_labelling',
        title: 'Questions 1–4: Map Labelling',
        instruction: 'Label the map zones (A–E) for each facility described by the guide.',
        options: ['Zone A', 'Zone B', 'Zone C', 'Zone D', 'Zone E'],
        questions: [
          { id: 'l2-q1', prompt: '1. Tropical Glasshouse', answer: 'Zone B', explanation: 'Guide: "Zone B right in the middle holds the Tropical Glasshouse."' },
          { id: 'l2-q2', prompt: '2. Sensory Herb Trail', answer: 'Zone C', explanation: 'Guide: "to the east in Zone C beside the river path sits our Sensory Herb Trail."' },
          { id: 'l2-q3', prompt: '3. Visitor Information Barn', answer: 'Zone D', explanation: 'Guide: "Immediately to your left inside the gate, in Zone D, is the Visitor Information Barn."' },
          { id: 'l2-q4', prompt: '4. Alpine Rockery', answer: 'Zone A', explanation: 'Guide: "To the west of the glasshouse in Zone A is the Alpine Rockery."' }
        ]
      },
      {
        type: 'short_answer',
        title: 'Questions 5–6: Short Answer',
        instruction: 'Write NO MORE THAN TWO WORDS AND/OR A NUMBER.',
        questions: [
          { id: 'l2-q5', prompt: '5. Which flying device is prohibited inside the gardens?', answer: ['drones', 'drone', 'drone flying'], explanation: 'Guide: "drone flying is strictly prohibited to protect nesting herons."' },
          { id: 'l2-q6', prompt: '6. At what time does the Saturday seed-swap workshop start?', answer: ['2:15 p.m.', '2:15 pm', '2:15'], explanation: 'Guide: "begins at 2:15 p.m. near the glasshouse."' }
        ]
      }
    ]
  },
  {
    id: 'list-sec-3',
    sectionNumber: 3,
    title: 'Section 3: Academic Tutorial on Urban Pollinator Research',
    context: 'Academic Discussion — Two biology undergraduates, Nabila and Leo, review their field survey methodology with Dr Evans.',
    difficulty: 'Part 3 (Upper-Intermediate)',
    audioSrc: '/assets/audio/section-3.mp3',
    recommendedMinutes: 10,
    transcript: [
      { speaker: 'Dr Evans', text: 'Come in, Nabila and Leo. I’ve read your draft proposal comparing wild bee diversity on rooftop gardens versus ground-level parks. How did your pilot counts go?' },
      { speaker: 'Nabila', text: 'Quite promising, though we hit one snag. On high-rise rooftops above the sixth floor, strong afternoon gusts made net-sweeping inaccurate, so we switched to timed flower-patch observations instead.' },
      { speaker: 'Leo', text: 'Right—and I was surprised that rooftop plots planted with native clover attracted nearly as many solitary bees as large parks, whereas manicured ornamental lawns had almost none.' },
      { speaker: 'Dr Evans', text: 'Good observation. Before next week’s fieldwork, standardize your sampling duration at 20 minutes per plot, and avoid recording when wind speeds exceed 25 kilometres per hour. Also, Leo, let’s assign specific focus areas for the final report: you handle statistical charts, Nabila writes the literature review, and I’ll verify species taxonomy.' }
    ],
    groups: [
      {
        type: 'multiple_choice',
        title: 'Questions 1–2: Multiple Choice',
        instruction: 'Choose the correct option based on the discussion.',
        questions: [
          {
            id: 'l3-q1',
            prompt: '1. Why did the students abandon net-sweeping on high rooftops?',
            options: ['A. Rooftop security banned nets', 'B. Afternoon winds distorted sampling accuracy', 'C. Not enough bees visited rooftops'],
            answer: 'B. Afternoon winds distorted sampling accuracy',
            explanation: 'Nabila notes strong afternoon gusts made net-sweeping inaccurate.'
          },
          {
            id: 'l3-q2',
            prompt: '2. Which habitat showed the lowest solitary bee activity?',
            options: ['A. Native clover rooftops', 'B. Ground-level parks', 'C. Manicured ornamental lawns'],
            answer: 'C. Manicured ornamental lawns',
            explanation: 'Leo observed manicured ornamental lawns had almost none.'
          }
        ]
      },
      {
        type: 'matching',
        title: 'Questions 3–5: Matching Team Responsibilities',
        instruction: 'Match each task to the person assigned.',
        options: ['Leo', 'Nabila', 'Dr Evans'],
        questions: [
          { id: 'l3-q3', prompt: '3. Producing statistical charts', answer: 'Leo', explanation: 'Dr Evans assigns Leo to handle statistical charts.' },
          { id: 'l3-q4', prompt: '4. Writing the literature review', answer: 'Nabila', explanation: 'Dr Evans confirms Nabila writes the literature review.' },
          { id: 'l3-q5', prompt: '5. Verifying insect taxonomy', answer: 'Dr Evans', explanation: 'Dr Evans states: "I’ll verify species taxonomy."' }
        ]
      },
      {
        type: 'sentence_completion',
        title: 'Question 6: Sentence Completion',
        instruction: 'Write ONE NUMBER ONLY.',
        questions: [
          { id: 'l3-q6', prompt: '6. Each flower-patch observation session will last exactly _____ minutes.', answer: ['20'], explanation: 'Dr Evans asks them to standardize sampling duration at 20 minutes per plot.' }
        ]
      }
    ]
  },
  {
    id: 'list-sec-4',
    sectionNumber: 4,
    title: 'Section 4: Lecture on Coastal Mangrove Restoration',
    context: 'Academic Monologue — An environmental engineering lecturer outlines how mangrove wetlands protect delta coastlines and store carbon.',
    difficulty: 'Part 4 (Advanced)',
    audioSrc: '/assets/audio/section-4.mp3',
    recommendedMinutes: 10,
    transcript: [
      { speaker: 'Lecturer', text: 'In today’s environmental engineering lecture, we turn to mangrove restoration across tropical deltas. Unlike concrete seawalls—which reflect wave energy and frequently scour adjacent beaches—dense mangrove root networks dissipate up to 65 percent of incoming wave height over a 100-metre forest belt.' },
      { speaker: 'Lecturer', text: 'Equally remarkable is their role as "blue carbon" sinks. Because waterlogged coastal mud lacks oxygen, fallen leaves decompose slowly, allowing mangrove soils to lock away up to four times more carbon per hectare than terrestrial rainforests.' },
      { speaker: 'Lecturer', text: 'Early restoration drives in the 1990s often failed because volunteers planted single species directly onto exposed mudflats where tidal currents uprooted young seedlings. Modern hydrological restoration succeeds by first reopening blocked tidal channels, enabling natural sediment elevation before diverse native saplings take root.' },
      { speaker: 'Lecturer', text: 'At the pilot site, first-year seedling survival was 82 percent in the sheltered creek, 67 percent beside the restored channel, and 31 percent on the exposed mudflat.' },
      { speaker: 'Lecturer', text: 'The current restoration sequence is to map blocked channels, remove barriers, monitor sediment levels, and plant diverse native saplings only where natural regeneration is insufficient.' },
      { speaker: 'Lecturer', text: 'Beyond storm safety, restored fringes revive crab and juvenile shrimp nurseries, proving that ecological engineering delivers both climate resilience and coastal livelihoods.' }
    ],
    groups: [
      {
        type: 'note_completion',
        title: 'Questions 1–4: Lecture Notes Completion',
        instruction: 'Complete the lecture notes below. Write ONE WORD OR A NUMBER for each answer.',
        notes: [
          'A 100-metre belt of mangrove roots reduces incoming wave height by up to {{l4-q1}}%.',
          'Waterlogged mud slows decay because it lacks {{l4-q2}}, boosting long-term carbon storage.',
          'Early 1990s plantings failed partly because workers planted only a {{l4-q3}} species.',
          'Modern projects succeed by reopening blocked tidal {{l4-q4}} so native saplings establish naturally.'
        ],
        questions: [
          { id: 'l4-q1', prompt: 'Blank 1', answer: ['65'], explanation: 'Lecturer: "dissipate up to 65 percent of incoming wave height".' },
          { id: 'l4-q2', prompt: 'Blank 2', answer: ['oxygen'], explanation: 'Lecturer: "Because waterlogged coastal mud lacks oxygen..."' },
          { id: 'l4-q3', prompt: 'Blank 3', answer: ['single'], explanation: 'Lecturer: "volunteers planted single species directly onto exposed mudflats".' },
          { id: 'l4-q4', prompt: 'Blank 4', answer: ['channels'], explanation: 'Lecturer: "by first reopening blocked tidal channels".' }
        ]
      },
      {
        type: 'sentence_completion',
        title: 'Questions 5–6: Sentence Completion',
        instruction: 'Complete each sentence with ONE WORD ONLY from the lecture.',
        questions: [
          { id: 'l4-q5', prompt: '5. Unlike rigid concrete seawalls, mangrove belts do not _____ nearby sandy beaches.', answer: ['scour'], explanation: 'Lecturer: "concrete seawalls—which reflect wave energy and frequently scour adjacent beaches".' },
          { id: 'l4-q6', prompt: '6. Restored coastal fringes support local fishing incomes by sheltering crabs and juvenile _____.', answer: ['shrimp'], explanation: 'Lecturer: "revive crab and juvenile shrimp nurseries".' }
        ]
      },
      {
        type: 'summary_completion',
        title: 'Questions 7–9: Summary Completion',
        instruction: 'Complete the summary. Write ONE WORD for each answer.',
        summary: 'Early projects planted a {{l4-q7}} species on exposed {{l4-q8}}. Modern restoration starts by reopening tidal {{l4-q9}}.',
        questions: [
          { id: 'l4-q7', prompt: 'Blank 7', answer: ['single'], explanation: 'Early projects planted single species.' },
          { id: 'l4-q8', prompt: 'Blank 8', answer: ['mudflats'], explanation: 'The plants were placed directly onto exposed mudflats.' },
          { id: 'l4-q9', prompt: 'Blank 9', answer: ['channels'], explanation: 'Modern projects first reopen tidal channels.' }
        ]
      },
      {
        type: 'table_completion',
        title: 'Questions 10–12: Table Completion',
        instruction: 'Complete the table. Write ONE NUMBER for each answer.',
        headers: ['Pilot-site location', 'Seedling survival after one year'],
        rows: [
          { cells: ['Sheltered creek', '{{l4-q10}}%'] },
          { cells: ['Restored channel', '{{l4-q11}}%'] },
          { cells: ['Exposed mudflat', '{{l4-q12}}%'] }
        ],
        questions: [
          { id: 'l4-q10', prompt: 'Sheltered creek survival', answer: ['82'], explanation: 'First-year survival in the sheltered creek was 82 percent.' },
          { id: 'l4-q11', prompt: 'Restored channel survival', answer: ['67'], explanation: 'First-year survival beside the restored channel was 67 percent.' },
          { id: 'l4-q12', prompt: 'Exposed mudflat survival', answer: ['31'], explanation: 'First-year survival on the exposed mudflat was 31 percent.' }
        ]
      },
      {
        type: 'flowchart_completion',
        title: 'Questions 13–15: Restoration Sequence',
        instruction: 'Complete the flow chart. Write ONE WORD for each answer.',
        steps: [
          'Map blocked channels',
          'Remove {{l4-q13}}',
          'Monitor {{l4-q14}} levels',
          'Plant diverse native {{l4-q15}} where natural regeneration is insufficient',
          'Restore coastal habitat'
        ],
        questions: [
          { id: 'l4-q13', prompt: 'Step 2', answer: ['barriers'], explanation: 'After mapping blocked channels, restoration teams remove barriers.' },
          { id: 'l4-q14', prompt: 'Step 3', answer: ['sediment'], explanation: 'Teams monitor sediment levels before planting.' },
          { id: 'l4-q15', prompt: 'Step 4', answer: ['saplings'], explanation: 'Teams plant diverse native saplings only where needed.' }
        ]
      }
    ]
  }
];
