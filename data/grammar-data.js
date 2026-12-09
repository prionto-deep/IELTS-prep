// Comprehensive IELTS Grammar Academy: 14 Core Lessons + 6 Scored Practice Quizzes

export const GRAMMAR_LESSONS = [
  {
    id: 'gr-pos',
    title: 'Parts of Speech & Word Form Precision',
    category: 'Foundations',
    bandTarget: 'Band 6.5+',
    summary: 'Distinguishing nouns, verbs, adjectives, and adverbs accurately in Task 1 descriptions and gap-fill answers.',
    explanation: 'Many IELTS Listening and Reading completion errors happen because a learner knows the root word but writes the wrong grammatical part of speech (e.g., writing "pollute" instead of "pollution"). Recognizing suffixes (-tion, -ment, -ive, -ly) prevents unnecessary marks lost.',
    examples: [
      'Noun: Industrialization accelerated urban migration. | Verb: Authorities aim to industrialize rural corridors.',
      'Adjective: There was a significant rise in solar capacity. | Adverb: Solar capacity rose significantly.'
    ],
    commonMistakes: [
      { wrong: 'The economy showed a dramatically improvement.', right: 'The economy showed a dramatic improvement. (Adjective modifies noun "improvement")' },
      { wrong: 'Strict laws help to protection the ecosystem.', right: 'Strict laws help to protect the ecosystem. (Infinitive requires base verb)' }
    ],
    exercise: {
      prompt: 'Choose the grammatically accurate form: "Coastal wetlands provide _____ protection against storm surges."',
      options: ['nature', 'natural', 'naturally', 'naturalize'],
      answer: 'natural',
      explanation: '"Protection" is a noun, so it requires the adjective "natural" before it.'
    }
  },
  {
    id: 'gr-tenses',
    title: 'Tenses for Data Trends & Narratives',
    category: 'Verbs & Time',
    bandTarget: 'Band 7.0+',
    summary: 'Choosing accurately between Past Simple, Present Perfect, Present Simple, and Future projections.',
    explanation: 'In Academic Task 1, historical charts require Past Simple (1995–2010), timeless processes use Present Simple passive, recent continuing trends use Present Perfect, and projected years (e.g., 2035) require "is projected to / is forecast to".',
    examples: [
      'Between 2005 and 2015, rail ridership climbed steadily from 1.2m to 2.8m. (Past Simple)',
      'Over the past decade, remote enrolment has risen substantially. (Present Perfect for ongoing period up to now)'
    ],
    commonMistakes: [
      { wrong: 'In 2010, household expenditure has peaked at 42%.', right: 'In 2010, household expenditure peaked at 42%. (Finished past year uses Past Simple)' },
      { wrong: 'By 2040, electricity demand increases by 30%.', right: 'By 2040, electricity demand is projected to increase by 30%.' }
    ],
    exercise: {
      prompt: 'Complete the sentence: "Since 2018, public investment in cycling lanes _____ dramatically."',
      options: ['rose', 'has risen', 'had rise', 'is rise'],
      answer: 'has risen',
      explanation: '"Since 2018" connects a past starting point to the present, requiring Present Perfect ("has risen").'
    }
  },
  {
    id: 'gr-sva',
    title: 'Subject-Verb Agreement with Complex Subjects',
    category: 'Sentence Accuracy',
    bandTarget: 'Band 7.0+',
    summary: 'Avoiding agreement errors when prepositional phrases, "the number of", or gerund phrases separate subject and verb.',
    explanation: 'Examiners look closely at subject-verb agreement in long academic noun phrases. Identify the head noun before prepositions like "of", "in", or "among": "The proportion of graduates" takes a singular verb because "proportion" is singular. Note also: "The number of" = singular; "A number of" = plural.',
    examples: [
      'The percentage of commuters using electric buses has doubled.',
      'A growing number of researchers are investigating urban microclimates.'
    ],
    commonMistakes: [
      { wrong: 'The cost of renewable panels have fallen sharply.', right: 'The cost of renewable panels has fallen sharply. (Head noun = "cost")' },
      { wrong: 'Learning multiple languages open diverse career doors.', right: 'Learning multiple languages opens diverse career doors. (Gerund subject = singular)' }
    ],
    exercise: {
      prompt: 'Select the correct verb: "A large proportion of agricultural exports _____ transported by river barges."',
      options: ['is', 'are', 'were being', 'have'],
      answer: 'is',
      explanation: 'The head noun is singular ("proportion"), even though "exports" is plural.'
    }
  },
  {
    id: 'gr-articles',
    title: 'Articles (a / an / the / zero article)',
    category: 'Determiners',
    bandTarget: 'Band 7.0+',
    summary: 'Using definite, indefinite, and zero articles correctly for generalizations vs specific references.',
    explanation: 'Uncountable nouns and plural countable nouns in general statements take NO article ("Education empowers societies", "Technology transforms workplaces"). Use "the" when referring to a specific group ("The proportion of elderly citizens in Japan") or unique entities ("the atmosphere").',
    examples: [
      'Access to clean water remains an urgent priority. (General uncountable "access", singular countable "priority")',
      'The figures illustrated in the chart cover five European cities.'
    ],
    commonMistakes: [
      { wrong: 'The modern technology has transformed the education.', right: 'Modern technology has transformed education. (General abstract concepts take zero article)' },
      { wrong: 'Graph compares energy consumption in three nations.', right: 'The graph compares energy consumption in three nations.' }
    ],
    exercise: {
      prompt: 'Choose the best option: "_____ public healthcare plays an indispensable role in economic stability."',
      options: ['The', 'A', 'An', '(No article)'],
      answer: '(No article)',
      explanation: 'General uncountable concept "public healthcare" requires zero article.'
    }
  },
  {
    id: 'gr-prepositions',
    title: 'Prepositions in Data Reports & Academic Prose',
    category: 'Precision',
    bandTarget: 'Band 7.0+',
    summary: 'Mastering "by", "to", "of", "at", and "between...and" for accurate Task 1 reporting.',
    explanation: 'Small preposition changes alter mathematical meaning in Task 1! "Rose BY 20%" states the amount of change; "rose TO 20%" states the final value. "Peaked AT 65%" marks a static peak point.',
    examples: [
      'Enrollment rose from 40% to 55% — an increase of 15 percentage points.',
      'Consumption peaked at 840 megawatts in August before levelling off at 600 megawatts.'
    ],
    commonMistakes: [
      { wrong: 'Sales increased from 100 units to 150 units, rising to 50 units.', right: 'Sales increased from 100 units to 150 units, rising by 50 units.' },
      { wrong: 'Unemployment stood on 6.2% in 2022.', right: 'Unemployment stood at 6.2% in 2022.' }
    ],
    exercise: {
      prompt: 'Pick the accurate preposition: "Coal usage dropped from 60% in 2000 to 25% in 2020, falling _____ 35 percentage points."',
      options: ['to', 'at', 'by', 'of'],
      answer: 'by',
      explanation: 'The difference between 60% and 25% is 35 points, so "falling by" expresses the magnitude of decline.'
    }
  },
  {
    id: 'gr-conditionals',
    title: 'Conditionals (Zero, 1st, 2nd, 3rd & Mixed)',
    category: 'Complex Structures',
    bandTarget: 'Band 7.5+',
    summary: 'Building hypothetical and policy-consequence arguments for Writing Task 2 and Speaking Part 3.',
    explanation: 'Using 2nd conditionals ("Were governments to invest...") and 3rd/mixed conditionals demonstrates high Grammatical Range. First conditionals discuss likely outcomes; second conditionals explore hypothetical policy scenarios.',
    examples: [
      'First: If municipal authorities subsidize rail fares, commuters will switch from private cars.',
      'Second (Inverted): Were cities to restrict single-occupant vehicles, air quality would improve markedly.'
    ],
    commonMistakes: [
      { wrong: 'If the government would invest more, schools will improve.', right: 'If the government invested more, schools would improve.' },
      { wrong: 'If they had preserved the marshland, flooding would not occur last year.', right: 'If they had preserved the marshland, flooding would not have occurred last year.' }
    ],
    exercise: {
      prompt: 'Complete the 2nd conditional: "If renewable storage _____ cheaper, fewer regions would rely on coal."',
      options: ['becomes', 'became', 'will become', 'had become'],
      answer: 'became',
      explanation: 'Second conditional pairs Past Simple in the if-clause ("became") with "would + verb" in the main clause.'
    }
  },
  {
    id: 'gr-passive',
    title: 'Active and Passive Voice (Process Diagrams & Formal Tone)',
    category: 'Voice & Style',
    bandTarget: 'Band 7.5+',
    summary: 'Using passive constructions appropriately for Task 1 process diagrams and objective academic reports.',
    explanation: 'In process diagrams (manufacturing paper, recycling glass, water purification), the agent is irrelevant, so Present Simple Passive ("is sorted", "are compressed") keeps the report objective and natural. Avoid overusing passive when an active verb is clearer.',
    examples: [
      'Once harvested, the cocoa beans are fermented under banana leaves for up to six days.',
      'Subsequently, the filtered liquid is heated in pressurized chambers.'
    ],
    commonMistakes: [
      { wrong: 'Then the bottles are wash and crush into small pieces.', right: 'Then the bottles are washed and crushed into small pieces. (Requires past participles)' },
      { wrong: 'The chart is shown that tourism increased.', right: 'The chart shows that tourism increased. (Charts actively show data)' }
    ],
    exercise: {
      prompt: 'Choose the correct passive form: "After collection, plastic bottles _____ by colour before shredding."',
      options: ['sort', 'are sorted', 'are sorting', 'have sort'],
      answer: 'are sorted',
      explanation: 'Bottles receive the action in a recurring process, requiring Present Simple Passive ("are sorted").'
    }
  },
  {
    id: 'gr-speech',
    title: 'Direct and Indirect (Reported) Speech',
    category: 'Reporting Ideas',
    bandTarget: 'Band 7.0+',
    summary: 'Paraphrasing viewpoints smoothly in Reading attribution, Task 2 arguments, and Speaking Part 2/3.',
    explanation: 'When reporting expert opinions or past conversations, shift tense back where appropriate (or keep Present Simple if reporting an enduring scientific claim) and adjust pronouns/time markers ("yesterday" → "the previous day").',
    examples: [
      'Direct: Dr Patel said, "Urban wetlands absorb excess rainfall."',
      'Reported: Dr Patel noted that urban wetlands absorb excess rainfall.'
    ],
    commonMistakes: [
      { wrong: 'She told me that where did I study.', right: 'She asked me where I studied. (Reported questions use statement word order, no "did")' },
      { wrong: 'Critics said the law is failing last year.', right: 'Critics argued that the law had failed the previous year.' }
    ],
    exercise: {
      prompt: 'Select the accurate reported question: "The interviewer asked me _____."',
      options: ['why did I choose architecture', 'why I had chosen architecture', 'why had I chosen architecture', 'that why I chose architecture'],
      answer: 'why I had chosen architecture',
      explanation: 'Reported wh-questions keep subject-before-verb word order without auxiliary inversion.'
    }
  },
  {
    id: 'gr-relative',
    title: 'Defining & Non-Defining Relative Clauses',
    category: 'Complex Structures',
    bandTarget: 'Band 7.5+',
    summary: 'Embedding extra detail smoothly with "which", "who", "whose", "where", and sentential "which".',
    explanation: 'Non-defining relative clauses (separated by commas) add non-essential context and NEVER use "that". Sentential ", which..." refers back to an entire preceding clause — a signature Band 7.5+ technique in Task 2.',
    examples: [
      'Defining: Policies that prioritize preventive nutrition yield long-term savings.',
      'Sentential: Remote work reduces daily commuting, which in turn lowers transport emissions.'
    ],
    commonMistakes: [
      { wrong: 'Solar panels, that are installed on rooftops, cut utility bills.', right: 'Solar panels, which are installed on rooftops, cut utility bills. (No "that" after a comma)' },
      { wrong: 'The researcher which led the study resigned.', right: 'The researcher who led the study resigned.' }
    ],
    exercise: {
      prompt: 'Choose the right connector: "The port expanded rapidly, _____ boosted regional trade volumes."',
      options: ['that', 'which', 'what', 'whom'],
      answer: 'which',
      explanation: 'After a comma referring to the whole previous clause, only "which" is grammatically valid.'
    }
  },
  {
    id: 'gr-complex',
    title: 'Complex Sentences & Subordination',
    category: 'Sentence Variety',
    bandTarget: 'Band 7.5+',
    summary: 'Combining main and subordinate clauses with "although", "whereas", "provided that", and "despite".',
    explanation: 'Complex sentences show logical hierarchy (concession, contrast, cause, condition). Remember the structural difference: "Although / Even though" + Clause (Subject + Verb); "Despite / In spite of" + Noun Phrase or -ing verb.',
    examples: [
      'Although initial installation costs remain high, geothermal systems reduce heating bills over decades.',
      'Whereas nuclear output remained static, wind capacity quadrupled.'
    ],
    commonMistakes: [
      { wrong: 'Although the high cost, many commuters prefer rail.', right: 'Despite the high cost, many commuters prefer rail. (OR: Although the cost is high...)' },
      { wrong: 'Although it rained heavily, but the tournament continued.', right: 'Although it rained heavily, the tournament continued. (Never pair "Although" with "but")' }
    ],
    exercise: {
      prompt: 'Complete correctly: "_____ stringent fuel standards, urban air pollution persisted in older districts."',
      options: ['Although', 'Even though', 'Despite', 'Whereas'],
      answer: 'Despite',
      explanation: '"Stringent fuel standards" is a noun phrase without a finite verb, so it requires the preposition "Despite".'
    }
  },
  {
    id: 'gr-compound',
    title: 'Compound Sentences & Parallel Coordination',
    category: 'Sentence Variety',
    bandTarget: 'Band 7.0+',
    summary: 'Linking balanced independent clauses cleanly using FANBOYS, semicolons, and conjunctive adverbs.',
    explanation: 'Avoid comma splices! Two complete independent clauses cannot be joined with just a comma — use a comma + coordinating conjunction (, and / , yet / , so) or a semicolon (;). Conjunctive adverbs like "however" and "therefore" need a semicolon or period before them.',
    examples: [
      'Digital textbooks lower printing waste, yet many students still prefer physical margins for annotation.',
      'Public transit saves commuters time; consequently, productivity across the city improves.'
    ],
    commonMistakes: [
      { wrong: 'Housing prices surged, however, wages remained stagnant.', right: 'Housing prices surged; however, wages remained stagnant.' },
      { wrong: 'Solar energy is clean, it also creates local maintenance jobs.', right: 'Solar energy is clean, and it also creates local maintenance jobs.' }
    ],
    exercise: {
      prompt: 'Fix the punctuation: "Library attendance rose by 18% _____ digital e-book borrowing fell slightly."',
      options: [', however,', '; whereas,', ', whereas', '; and'],
      answer: ', whereas',
      explanation: 'A comma + subordinator "whereas" cleanly contrasts the two clauses without creating a comma splice.'
    }
  },
  {
    id: 'gr-modals',
    title: 'Modal Verbs & Hedging in Academic Writing',
    category: 'Academic Tone',
    bandTarget: 'Band 7.5+',
    summary: 'Expressing probability, obligation, and cautious academic hedging ("may", "could", "ought to", "might have").',
    explanation: 'IELTS Band 8 Task 2 essays avoid sweeping overgeneralizations ("Technology always destroys communication"). Hedging modals like "can", "may", and "might" convey balanced academic judgment, while "must" vs "should" distinguishes strict necessity from recommendation.',
    examples: [
      'Excessive screen exposure may impair sleep quality among adolescents.',
      'Municipalities ought to prioritize flood-plain zoning before approving new estates.'
    ],
    commonMistakes: [
      { wrong: 'Governments must to enforce stricter emissions limits.', right: 'Governments must enforce stricter emissions limits. (Modal verbs never take "to")' },
      { wrong: 'Automation definitely eliminates every single job.', right: 'Automation could displace certain routine occupations.' }
    ],
    exercise: {
      prompt: 'Which modal sentence uses appropriate academic hedging?',
      options: [
        'Rising tuition fees always stop every student from graduating.',
        'Rising tuition fees may deter applicants from low-income backgrounds.',
        'Rising tuition fees must to be banned globally.',
        'Rising tuition fees can preventing social mobility.'
      ],
      answer: 'Rising tuition fees may deter applicants from low-income backgrounds.',
      explanation: '"May deter" expresses realistic likelihood cautiously without overgeneralizing or breaking modal syntax.'
    }
  },
  {
    id: 'gr-punctuation',
    title: 'Punctuation Mastery (Commas, Semicolons, Colons & Apostrophes)',
    category: 'Mechanics',
    bandTarget: 'Band 7.0+',
    summary: 'Using punctuation to clarify complex clauses and elevate Grammatical Range and Accuracy.',
    explanation: 'Set off introductory adverbial phrases and non-defining clauses with commas. Use a colon (:) after a complete clause to introduce an explanation or list. Never confuse "its" (possessive) with "it’s" (it is).',
    examples: [
      'In addition to cutting emissions, electrified buses reduce street-level noise.',
      'Urban planners face a dual challenge: accommodating population growth while preserving arable land.'
    ],
    commonMistakes: [
      { wrong: 'The university expanded it’s engineering campus in 2021.', right: 'The university expanded its engineering campus in 2021.' },
      { wrong: 'There are three key drivers such as: cost, speed, and reliability.', right: 'There are three key drivers: cost, speed, and reliability.' }
    ],
    exercise: {
      prompt: 'Select the correctly punctuated sentence:',
      options: [
        'Its clear that the city’s rail network exceeded its capacity.',
        'It’s clear that the city’s rail network exceeded its capacity.',
        'It’s clear that the cities rail network exceeded it’s capacity.',
        'Its clear that the citys rail network exceeded its capacity.'
      ],
      answer: 'It’s clear that the city’s rail network exceeded its capacity.',
      explanation: '"It’s" = "It is"; "city’s" = possessive singular; "its" = possessive pronoun.'
    }
  },
  {
    id: 'gr-structure',
    title: 'Sentence Structure, Inversion & Participle Clauses',
    category: 'Band 8+ Style',
    bandTarget: 'Band 8.0+',
    summary: 'Eliminating fragments/run-ons and introducing Band 8+ participle clauses and negative inversion.',
    explanation: 'Every sentence needs at least one finite verb and complete subject. Beyond accuracy, participle clauses ("Faced with rising energy costs, firms...") and inversion ("Not only does cycling improve health, but it also...") demonstrate Band 8+ syntactic control.',
    examples: [
      'Participle clause: Equipped with satellite sensors, farmers can irrigate fields precisely.',
      'Inversion: Not only does early literacy raise academic achievement, but it also boosts lifelong earnings.'
    ],
    commonMistakes: [
      { wrong: 'Because public funding declined significantly over five years.', right: 'Public funding declined significantly over five years. (Avoid subordinate clause fragments)' },
      { wrong: 'Not only it saves money, it saves time.', right: 'Not only does it save money, but it also saves time.' }
    ],
    exercise: {
      prompt: 'Choose the grammatically well-formed inverted sentence:',
      options: [
        'Not only green spaces cool cities, they also absorb rainwater.',
        'Not only do green spaces cool cities, but they also absorb rainwater.',
        'Not only does green spaces cool cities, they absorb rainwater.',
        'Not only green spaces do cool cities, and absorb rainwater.'
      ],
      answer: 'Not only do green spaces cool cities, but they also absorb rainwater.',
      explanation: '"Not only" at the start triggers subject-auxiliary inversion ("do green spaces cool").'
    }
  }
];

export const GRAMMAR_QUIZZES = [
  {
    id: 'gq-1',
    title: 'Quiz 1: Data Reporting Accuracy (Task 1 Essentials)',
    level: 'Intermediate — Band 6.5–7.5',
    description: 'Test tenses, prepositions, and subject-verb agreement commonly checked in Academic Task 1.',
    questions: [
      {
        q: 'Between 2000 and 2010, household recycling rates _____ from 14% to 38%.',
        options: ['have risen', 'rose', 'had rise', 'are rising'],
        answer: 'rose',
        explanation: 'A finished past time period (2000–2010) requires Past Simple.'
      },
      {
        q: 'The proportion of students enrolling in STEM degrees _____ increased steadily since 2019.',
        options: ['have', 'has', 'were', 'are'],
        answer: 'has',
        explanation: 'Head noun "proportion" is singular and pairs with "has".'
      },
      {
        q: 'Wheat production peaked _____ 4.8 million tonnes in July.',
        options: ['on', 'in', 'at', 'to'],
        answer: 'at',
        explanation: 'Static maximum values always take "peaked at".'
      },
      {
        q: 'Electricity prices climbed from $80 to $100, representing an increase _____ $20.',
        options: ['by', 'of', 'at', 'to'],
        answer: 'of',
        explanation: 'After the noun "an increase", state the difference with "of" ("an increase of $20").'
      },
      {
        q: 'By 2050, urban populations in the region _____ to surpass 75%.',
        options: ['forecasted', 'are forecast', 'are forecasting', 'will forecasting'],
        answer: 'are forecast',
        explanation: 'Future chart projections use passive reporting structures like "are forecast to".'
      }
    ]
  },
  {
    id: 'gq-2',
    title: 'Quiz 2: Complex Clauses & Linking Precision',
    level: 'Upper-Intermediate — Band 7.0–8.0',
    description: 'Master relative clauses, subordination, and avoiding comma splices.',
    questions: [
      {
        q: '_____ significant investment in broadband, rural connectivity still lags behind major cities.',
        options: ['Although', 'Even though', 'Despite', 'However'],
        answer: 'Despite',
        explanation: 'Followed by a noun phrase ("significant investment"), so "Despite" is required.'
      },
      {
        q: 'Public libraries offer quiet study spaces, _____ benefits students from crowded households.',
        options: ['that', 'what', 'which', 'whom'],
        answer: 'which',
        explanation: 'A sentential relative clause after a comma uses "which", never "that".'
      },
      {
        q: 'Electric buses produce zero tailpipe emissions_____ they are much quieter than diesel fleets.',
        options: [', moreover,', '; moreover,', ', therefore', 'however'],
        answer: '; moreover,',
        explanation: 'Conjunctive adverbs like "moreover" joining two clauses require a semicolon before them.'
      },
      {
        q: 'Dr Khan, _____ longitudinal research transformed coastal planning, delivered the keynote.',
        options: ['who', 'whom', 'whose', 'which'],
        answer: 'whose',
        explanation: 'Possessive relationship ("Dr Khan’s longitudinal research") requires "whose".'
      },
      {
        q: 'Not only _____ traffic congestion, but congestion pricing also funds cleaner buses.',
        options: ['it reduces', 'reduces it', 'does it reduce', 'did it reduced'],
        answer: 'does it reduce',
        explanation: 'Fronted "Not only" requires auxiliary inversion: "does it reduce".'
      }
    ]
  },
  {
    id: 'gq-3',
    title: 'Quiz 3: Conditionals & Passive Voice',
    level: 'Upper-Intermediate — Band 7.0–8.0',
    description: 'Practice process passives and hypothetical policy conditionals.',
    questions: [
      {
        q: 'Once the timber is felled, the logs _____ to a processing mill along the river.',
        options: ['transport', 'are transported', 'transporting', 'have transport'],
        answer: 'are transported',
        explanation: 'Process description with inanimate subject requires Present Simple Passive.'
      },
      {
        q: 'Were local councils _____ pedestrian zones, retail footfall would likely increase.',
        options: ['expand', 'to expand', 'expanding', 'expanded'],
        answer: 'to expand',
        explanation: 'Formal inverted 2nd conditional follows the pattern: "Were + subject + to-infinitive".'
      },
      {
        q: 'If municipal planners had preserved the flood basin in 2010, last autumn’s damage _____ less severe.',
        options: ['would be', 'would have been', 'will be', 'had been'],
        answer: 'would have been',
        explanation: 'Past unreal outcome ("last autumn") uses 3rd conditional: "would have been".'
      },
      {
        q: 'Glass bottles are crushed into cullet and _____ in a high-temperature furnace.',
        options: ['melt', 'melted', 'melting', 'are melt'],
        answer: 'melted',
        explanation: 'Parallel past participle sharing the auxiliary "are": "are crushed... and [are] melted".'
      },
      {
        q: 'Provided that farmers _____ drought-tolerant seeds, yields can stabilize.',
        options: ['adopt', 'adopted', 'will adopt', 'adopting'],
        answer: 'adopt',
        explanation: '"Provided that" acts like "if" in a 1st conditional and takes Present Simple.'
      }
    ]
  },
  {
    id: 'gq-4',
    title: 'Quiz 4: Articles, Modals & Academic Hedging',
    level: 'Intermediate to Advanced — Band 6.5–8.0',
    description: 'Eliminate article slips and strengthen academic tone.',
    questions: [
      {
        q: '_____ lifelong education enables workers to adapt to emerging technologies.',
        options: ['The', 'A', 'An', '(No article)'],
        answer: '(No article)',
        explanation: 'Uncountable abstract nouns used generally take zero article.'
      },
      {
        q: 'Which sentence demonstrates sound academic hedging?',
        options: [
          'Remote work definitely ruins company culture in every firm.',
          'Remote work may weaken informal mentorship unless managers schedule regular check-ins.',
          'Managers must to ban remote work immediately.',
          'The remote work can lowering productivity always.'
        ],
        answer: 'Remote work may weaken informal mentorship unless managers schedule regular check-ins.',
        explanation: 'Balanced claim using hedging modal "may" and conditional caveat.'
      },
      {
        q: '_____ University of Dhaka is among the oldest institutions in the region.',
        options: ['(No article)', 'A', 'The', 'An'],
        answer: 'The',
        explanation: 'Institution names structured with "University of + Place" take "The".'
      },
      {
        q: 'Strict safety audits _____ prevent avoidable workplace accidents.',
        options: ['ought', 'can', 'must to', 'could to'],
        answer: 'can',
        explanation: '"Can" cleanly takes the bare infinitive "prevent"; "ought" requires "to" and "must to" is ungrammatical.'
      },
      {
        q: 'The committee published _____ annual climate assessment yesterday.',
        options: ['it’s', 'its', 'its’', 'their’s'],
        answer: 'its',
        explanation: 'Possessive determiner for singular collective noun "committee" is "its".'
      }
    ]
  },
  {
    id: 'gq-5',
    title: 'Quiz 5: Punctuation, Parallelism & Word Forms',
    level: 'Band 7.5–8.5 Diagnostic',
    description: 'Spot subtle mechanical, parallel-structure, and morphology errors.',
    questions: [
      {
        q: 'Expanding rail corridors reduces road congestion, lowers emissions, and _____ regional commerce.',
        options: ['stimulating', 'to stimulate', 'stimulates', 'stimulate'],
        answer: 'stimulates',
        explanation: 'Parallel 3rd-person singular verbs: "reduces..., lowers..., and stimulates...".'
      },
      {
        q: 'Identify the sentence WITHOUT a comma splice or fragment:',
        options: [
          'Because renewable battery prices fell rapidly over five years.',
          'Urban parks improve mental wellbeing, they also cool crowded streets.',
          'Urban parks improve mental wellbeing; moreover, they cool crowded streets.',
          'Although tuition rose steeply, however enrollment stayed high.'
        ],
        answer: 'Urban parks improve mental wellbeing; moreover, they cool crowded streets.',
        explanation: 'Semicolon + conjunctive adverb joins two independent clauses properly.'
      },
      {
        q: 'Air quality improved _____ after old diesel buses were retired.',
        options: ['noticeable', 'noticeably', 'notice', 'noticing'],
        answer: 'noticeably',
        explanation: 'Modifies the verb "improved", requiring the adverb "noticeably".'
      },
      {
        q: 'The municipality faces three urgent priorities_____ drainage, transit, and affordable housing.',
        options: [';', ':', ',', '—;'],
        answer: ':',
        explanation: 'A colon introduces an explanatory list following an independent clause.'
      },
      {
        q: '_____ with reliable weather forecasts, coastal fishers can avoid dangerous squalls.',
        options: ['Equipping', 'Equipped', 'Having equip', 'Equip'],
        answer: 'Equipped',
        explanation: 'Passive participle clause: "(Being) equipped with...", referring to "coastal fishers".'
      }
    ]
  },
  {
    id: 'gq-6',
    title: 'Quiz 6: Reported Speech & Mixed IELTS Review',
    level: 'All Bands Comprehensive',
    description: 'Final cross-topic grammar check across all 14 IELTS grammar foundations.',
    questions: [
      {
        q: 'A growing number of graduates _____ pursuing vocational certifications alongside degrees.',
        options: ['is', 'are', 'was', 'has'],
        answer: 'are',
        explanation: '"A number of + plural noun" takes a plural verb ("are").'
      },
      {
        q: 'The examiner asked the candidate what _____ most challenging about academic writing.',
        options: ['did she find', 'she found', 'found she', 'had found she'],
        answer: 'she found',
        explanation: 'Indirect questions maintain declarative subject-verb order ("she found").'
      },
      {
        q: 'Investment in vocational labs grew from $2m to $5m — a rise _____ 150%.',
        options: ['by', 'at', 'of', 'to'],
        answer: 'of',
        explanation: 'Noun phrase "a rise" takes "of" before the percentage change.'
      },
      {
        q: 'Neither the textbook nor the supplementary worksheets _____ updated since 2017.',
        options: ['has been', 'have been', 'was', 'is'],
        answer: 'have been',
        explanation: 'With "neither...nor", the verb agrees with the nearer noun ("worksheets" -> plural "have been").'
      },
      {
        q: 'Clean-cooking subsidies can substantially _____ indoor respiratory illnesses.',
        options: ['mitigate', 'mitigation', 'mitigating', 'mitigated'],
        answer: 'mitigate',
        explanation: 'Modal "can" requires the base verb "mitigate".'
      }
    ]
  }
];
