// Original IELTS Reading Practice Passages (4 Academic + 2 General Training)
// Covers all 12 IELTS Reading question types:
// 1. multiple_choice 2. tfng 3. ynng 4. matching_headings 5. matching_information
// 6. matching_features 7. sentence_completion 8. summary_completion
// 9. note_completion 10. table_completion 11. flowchart_completion 12. short_answer

export const READING_PASSAGES = [
  {
    id: 'read-ac-1',
    track: 'Academic Reading',
    title: 'Reclaiming Cool Air: Passive Cooling in High-Density Cities',
    subtitle: 'How vernacular wind-catchers, reflective surfaces, and urban tree canopies counteract extreme urban heat.',
    difficulty: 'Band 6.5–8.0',
    recommendedMinutes: 20,
    paragraphs: [
      {
        label: 'A',
        text: 'As average summer temperatures climb across rapidly growing metropolitan hubs, mechanical air conditioning has become the default shield against indoor heat stress. Yet conventional cooling units carry a self-defeating paradox: while they lower indoor temperatures, their condenser fans expel waste heat directly into narrow streets, raising ambient evening temperatures by up to two degrees Celsius in dense neighbourhoods and placing enormous strain on regional electricity grids during peak afternoon demand.'
      },
      {
        label: 'B',
        text: 'Long before mechanical compressors existed, builders in arid and monsoon climates engineered structures that worked alongside local wind patterns rather than fighting them. Traditional wind-catchers in Yazd and ventilated courtyard residences across South Asia relied on thermal mass—thick brick or stone walls that absorb heat slowly during daylight—combined with high shaded openings that draw cooler night air across living quarters once outdoor temperatures drop.'
      },
      {
        label: 'C',
        text: 'Modern urban physicists are now adapting these passive cooling principles for twenty-first-century apartment blocks and transit corridors. Field measurements in Melbourne and Singapore demonstrate that coating flat dark roofs with barium-sulphate reflective paint lowers surface temperatures by more than 12 degrees Celsius. However, reflective roofs alone yield modest street-level relief in districts dominated by tall residential towers, where vertical glass facades trap solar radiation between buildings.'
      },
      {
        label: 'D',
        text: 'Street-level vegetation addresses that vertical heat trap more effectively than surface coatings alone. Mature broadleaf canopies intercept incoming sunlight before it hits asphalt pavements and release moisture through evapotranspiration. In a three-year study across twelve municipal districts, shaded avenues maintained afternoon surface temperatures 9 degrees cooler than treeless streets of identical width, although researchers cautioned that poorly irrigated saplings fail to deliver measurable cooling during severe droughts.'
      },
      {
        label: 'E',
        text: 'Ultimately, architects emphasize that no single intervention can eliminate urban heat islands on its own. Cities achieving the most durable reductions combine shading ordinances, permeable pavements that retain storm moisture, and building codes that orient new blocks to preserve coastal wind corridors. Without coordinated zoning, isolated green rooftops risk remaining attractive showcases rather than genuine public-health infrastructure.'
      }
    ],
    groups: [
      {
        type: 'matching_headings',
        title: 'Questions 1–5: Matching Headings',
        instruction: 'Choose the correct heading (i–vii) for each paragraph (A–E). Two headings are extra.',
        options: [
          'i. Limits of reflective coatings in high-rise districts',
          'ii. Why mechanical cooling worsens outdoor street heat',
          'iii. Prohibitive financial cost of painting roofs',
          'iv. Coordinating zoning, paving, and wind corridors',
          'v. How historical architecture harnessed natural airflow',
          'vi. Cooling benefits and watering limits of urban trees',
          'vii. Replacing public parks with underground garages'
        ],
        questions: [
          { id: 'r1-q1', prompt: 'Paragraph A', answer: 'ii. Why mechanical cooling worsens outdoor street heat', explanation: 'Paragraph A explains how condenser waste heat raises evening street temperatures and strains grids.' },
          { id: 'r1-q2', prompt: 'Paragraph B', answer: 'v. How historical architecture harnessed natural airflow', explanation: 'Paragraph B describes Yazd wind-catchers and South Asian courtyards using thermal mass and night airflow.' },
          { id: 'r1-q3', prompt: 'Paragraph C', answer: 'i. Limits of reflective coatings in high-rise districts', explanation: 'Paragraph C notes barium-sulphate paint helps roofs, yet yields modest street relief among tall glass towers.' },
          { id: 'r1-q4', prompt: 'Paragraph D', answer: 'vi. Cooling benefits and watering limits of urban trees', explanation: 'Paragraph D quantifies tree cooling (9°C) while warning that poorly irrigated saplings fail during droughts.' },
          { id: 'r1-q5', prompt: 'Paragraph E', answer: 'iv. Coordinating zoning, paving, and wind corridors', explanation: 'Paragraph E concludes that durable cooling requires combining shading, permeable paving, and wind corridors.' }
        ]
      },
      {
        type: 'tfng',
        title: 'Questions 6–8: True / False / Not Given',
        instruction: 'Do the following statements agree with the information in the passage?',
        options: ['TRUE', 'FALSE', 'NOT GIVEN'],
        questions: [
          {
            id: 'r1-q6',
            prompt: 'Conventional air conditioners help lower outdoor evening temperatures in dense cities.',
            answer: 'FALSE',
            explanation: 'Paragraph A explicitly states that condenser fans expel waste heat, raising evening temperatures by up to 2°C.'
          },
          {
            id: 'r1-q7',
            prompt: 'Barium-sulphate roof paint is more expensive to manufacture than traditional asphalt tiles.',
            answer: 'NOT GIVEN',
            explanation: 'Paragraph C mentions the cooling effect of barium-sulphate paint, but gives no cost comparison.'
          },
          {
            id: 'r1-q8',
            prompt: 'Tree canopies must receive adequate water to provide effective cooling during dry spells.',
            answer: 'TRUE',
            explanation: 'Paragraph D notes that poorly irrigated saplings fail to deliver measurable cooling during severe droughts.'
          }
        ]
      },
      {
        type: 'summary_completion',
        title: 'Questions 9–11: Summary Completion',
        instruction: 'Complete the summary below. Write NO MORE THAN TWO WORDS from the passage for each answer.',
        template: 'Traditional builders relied on thick stone or brick walls known as {{r1-q9}} to absorb heat slowly during the day. In contemporary cities, broad tree canopies lower pavement heat via shading and {{r1-q10}}. However, architects warn that green rooftops will not serve as meaningful public-health infrastructure without coordinated {{r1-q11}}.',
        questions: [
          { id: 'r1-q9', prompt: 'Blank 9', answer: ['thermal mass'], explanation: 'Paragraph B: "relied on thermal mass—thick brick or stone walls".' },
          { id: 'r1-q10', prompt: 'Blank 10', answer: ['evapotranspiration'], explanation: 'Paragraph D: "release moisture through evapotranspiration".' },
          { id: 'r1-q11', prompt: 'Blank 11', answer: ['zoning'], explanation: 'Paragraph E: "Without coordinated zoning, isolated green rooftops risk remaining attractive showcases..."' }
        ]
      }
    ]
  },
  {
    id: 'read-ac-2',
    track: 'Academic Reading',
    title: 'Cognitive Offloading: How Digital External Memory Reshapes Recall',
    subtitle: 'Psychologists examine whether relying on smartphones weakens human memory or frees mental bandwidth for deeper analysis.',
    difficulty: 'Band 7.0–8.5',
    recommendedMinutes: 20,
    paragraphs: [
      {
        label: 'A',
        text: 'Human beings have offloaded facts onto external surfaces ever since clay tablets and pocket notebooks replaced pure oral memorization. Psychologists term this habit "cognitive offloading"—using physical or digital tools to reduce the mental effort required to hold information internally. Today, cloud calendars, search engines, and instant translation tools have expanded cognitive offloading from occasional lists into virtually every waking hour.'
      },
      {
        label: 'B',
        text: 'Early media commentators feared that delegating facts to smartphones would induce widespread "digital amnesia". Controlled laboratory experiments by Dr Hannah Lindqvist paint a subtler picture. When volunteers knew a computer folder would remain accessible, they recalled significantly fewer trivia sentences themselves—yet they outperformed control groups at remembering exact folder filenames where those sentences were stored. Rather than erasing memory, digital habits appear to shift recall from content ("what") toward location ("where").'
      },
      {
        label: 'C',
        text: 'Professor Tariq Mansoor contends that such offloading can genuinely benefit complex problem-solving, provided users already possess strong foundational knowledge. In engineering workshops, apprentices who offloaded routine conversion formulas onto tablets solved multi-step design problems faster than peers forced to memorize tables. Crucially, however, apprentices who skipped mastering basic concepts entirely struggled to recognize when an automated spreadsheet returned an absurd figure.'
      },
      {
        label: 'D',
        text: 'Neuroimaging studies led by Dr Claire Okafor highlight an overlooked hazard of perpetual outsourcing: diminished cross-domain creativity. Deep conceptual breakthroughs frequently occur when disparate facts stored inside biological memory collide unexpectedly during rest or reflection. If facts are never encoded internally in the first place, those spontaneous neural associations have far less raw material to spark novel hypotheses.'
      },
      {
        label: 'E',
        text: 'Consequently, cognitive scientists increasingly reject simplistic bans on digital tools in favour of deliberate "encoding hygiene". Educators should encourage learners to rely on search tools for fleeting administrative details, while still committing core vocabulary, structural principles, and conceptual frameworks to long-term internal memory.'
      }
    ],
    groups: [
      {
        type: 'multiple_choice',
        title: 'Questions 1–3: Multiple Choice',
        instruction: 'Choose the correct letter, A, B, C, or D.',
        questions: [
          {
            id: 'r2-q1',
            prompt: 'According to Paragraph A, how does modern cognitive offloading differ from historical habits?',
            options: [
              'A. Early societies never used physical tools to store facts.',
              'B. Smartphones have eliminated oral communication completely.',
              'C. Digital tools have made external memory reliance nearly continuous.',
              'D. Clay tablets required greater mental effort than cloud storage.'
            ],
            answer: 'C. Digital tools have made external memory reliance nearly continuous.',
            explanation: 'Paragraph A states digital tools expanded offloading "from occasional lists into virtually every waking hour".'
          },
          {
            id: 'r2-q2',
            prompt: 'What did Dr Hannah Lindqvist’s experiment reveal about volunteers with computer folder access?',
            options: [
              'A. They remembered neither the trivia sentences nor where they were saved.',
              'B. They recalled storage locations better than the trivia facts themselves.',
              'C. They outperformed the control group on trivia memorization.',
              'D. They preferred paper notebooks over computer folders.'
            ],
            answer: 'B. They recalled storage locations better than the trivia facts themselves.',
            explanation: 'Paragraph B explains recall shifted from "what" to "where" (exact folder filenames).'
          },
          {
            id: 'r2-q3',
            prompt: 'Why did some engineering apprentices fail to spot spreadsheet errors in Paragraph C?',
            options: [
              'A. Their tablets suffered software bugs during the workshop.',
              'B. They had not learned fundamental concepts well enough to judge outputs.',
              'C. They spent too much time memorizing conversion tables.',
              'D. They worked too slowly compared with peers.'
            ],
            answer: 'B. They had not learned fundamental concepts well enough to judge outputs.',
            explanation: 'Apprentices who skipped basic concepts struggled to spot absurd automated results.'
          }
        ]
      },
      {
        type: 'matching_features',
        title: 'Questions 4–6: Matching Features',
        instruction: 'Match each research finding or argument (4–6) with the correct researcher (A–C).',
        options: [
          'A. Dr Hannah Lindqvist',
          'B. Professor Tariq Mansoor',
          'C. Dr Claire Okafor'
        ],
        questions: [
          { id: 'r2-q4', prompt: '4. Outsourcing facts can speed up advanced problem-solving when foundational concepts are mastered.', answer: 'B. Professor Tariq Mansoor', explanation: 'Paragraph C attributes the engineering workshop finding to Professor Tariq Mansoor.' },
          { id: 'r2-q5', prompt: '5. Relying exclusively on external memory may limit unexpected creative connections.', answer: 'C. Dr Claire Okafor', explanation: 'Paragraph D outlines Dr Claire Okafor’s neuroimaging warning on cross-domain creativity.' },
          { id: 'r2-q6', prompt: '6. People tend to remember where digital data is located rather than the exact text.', answer: 'A. Dr Hannah Lindqvist', explanation: 'Paragraph B reports Dr Lindqvist’s folder-filename experiment.' }
        ]
      },
      {
        type: 'ynng',
        title: 'Questions 7–9: Yes / No / Not Given',
        instruction: 'Do the following statements reflect the claims of the writer in the passage?',
        options: ['YES', 'NO', 'NOT GIVEN'],
        questions: [
          {
            id: 'r2-q7',
            prompt: 'Educational institutions should prohibit all digital search tools inside classrooms.',
            answer: 'NO',
            explanation: 'Paragraph E explicitly states scientists "reject simplistic bans on digital tools".'
          },
          {
            id: 'r2-q8',
            prompt: 'Learning core vocabulary internally remains valuable even when digital dictionaries exist.',
            answer: 'YES',
            explanation: 'Paragraph E urges learners to commit "core vocabulary, structural principles, and conceptual frameworks" to internal memory.'
          },
          {
            id: 'r2-q9',
            prompt: 'Older adults experience greater difficulty adapting to cloud calendars than teenagers.',
            answer: 'NOT GIVEN',
            explanation: 'No age-group comparison appears anywhere in the passage.'
          }
        ]
      }
    ]
  },
  {
    id: 'read-ac-3',
    track: 'Academic Reading',
    title: 'Harnessing the Tide: Engineered Tidal Lagoons & Estuarine Ecology',
    subtitle: 'Assessing how enclosed coastal basins generate predictable electricity while posing design challenges for marine habitats.',
    difficulty: 'Band 7.0–8.0',
    recommendedMinutes: 20,
    paragraphs: [
      {
        label: 'A',
        text: 'Unlike solar and wind energy, whose daily output fluctuates with cloud cover and atmospheric pressure, ocean tides follow gravitational rhythms calculated decades in advance. This unmatched predictability has renewed engineering interest in tidal lagoons—artificial U-shaped breakwaters extending out from coastlines to enclose vast shallow seawater basins.'
      },
      {
        label: 'B',
        text: 'Electricity generation within a tidal lagoon operates on a straightforward hydraulic cycle. As the coastal tide rises, sluice gates along the seawall remain closed, creating a height differential between the open sea and the enclosed basin. Once that difference reaches a calibrated threshold, gates open so seawater rushes inward through low-head bi-directional turbines. At high tide, gates seal again to trap water inside; as the sea recedes, trapped basin water flows outward through the same turbines to generate a second daily burst of power.'
      },
      {
        label: 'C',
        text: 'Marine ecologists scrutinize how these structures alter estuarine sediment movement. Because breakwaters slow local currents inside the lagoon, fine silt settles more quickly, potentially increasing water clarity for bottom-dwelling seagrasses while simultaneously starving neighbouring mudflats of nutrient-rich sand needed by wading birds.'
      },
      {
        label: 'D',
        text: 'To protect migratory fish populations such as Atlantic salmon, turbine manufacturers have redesigned rotor blades with slower rotational speeds and wider spacing between leading edges. Acoustic deterrent arrays placed 150 metres ahead of intake tunnels further steer fish away from active passages during peak generation windows.'
      },
      {
        label: 'E',
        text: 'Despite operational lifespans exceeding a century, few commercial lagoons have broken ground due to steep upfront construction capital. Private investors often hesitate when returns take twenty years to materialize, leading energy analysts to suggest sovereign green bonds or co-funded coastal flood-defence budgets as practical catalysts.'
      }
    ],
    groups: [
      {
        type: 'matching_information',
        title: 'Questions 1–4: Matching Information',
        instruction: 'Which paragraph (A–E) contains the following information?',
        options: ['A', 'B', 'C', 'D', 'E'],
        questions: [
          { id: 'r3-q1', prompt: '1. Why financial institutions are cautious about funding tidal lagoon projects', answer: 'E', explanation: 'Paragraph E discusses steep upfront capital and 20-year payback horizons.' },
          { id: 'r3-q2', prompt: '2. Engineering modifications designed to prevent harm to swimming wildlife', answer: 'D', explanation: 'Paragraph D details slower turbine blades and acoustic deterrent arrays for migratory fish.' },
          { id: 'r3-q3', prompt: '3. Contrasting positive and negative effects of calmer currents on coastal habitats', answer: 'C', explanation: 'Paragraph C contrasts clearer water for seagrasses with reduced silt for wading-bird mudflats.' },
          { id: 'r3-q4', prompt: '4. An advantage tidal power holds over weather-dependent renewable technologies', answer: 'A', explanation: 'Paragraph A highlights gravitational predictability decades ahead compared with sun/wind.' }
        ]
      },
      {
        type: 'flowchart_completion',
        title: 'Questions 5–7: Flowchart Completion',
        instruction: 'Complete the process flowchart using NO MORE THAN TWO WORDS from Paragraph B for each answer.',
        steps: [
          'Rising ocean tide meets closed {{r3-q5}} along the seawall to build a water-level difference.',
          'Gates open at the calibrated threshold; seawater flows inward spinning bi-directional {{r3-q6}}.',
          'At high tide, gates seal; as the outside sea {{r3-q7}}, basin water exits outward to generate a second pulse of electricity.'
        ],
        questions: [
          { id: 'r3-q5', prompt: 'Step 1 blank', answer: ['sluice gates'], explanation: 'Paragraph B: "sluice gates along the seawall remain closed".' },
          { id: 'r3-q6', prompt: 'Step 2 blank', answer: ['turbines'], explanation: 'Paragraph B: "through low-head bi-directional turbines".' },
          { id: 'r3-q7', prompt: 'Step 3 blank', answer: ['recedes'], explanation: 'Paragraph B: "as the sea recedes, trapped basin water flows outward".' }
        ]
      },
      {
        type: 'short_answer',
        title: 'Questions 8–9: Short Answer Questions',
        instruction: 'Answer the questions below using NO MORE THAN THREE WORDS OR A NUMBER from the passage.',
        questions: [
          { id: 'r3-q8', prompt: '8. How far ahead of intake tunnels are acoustic fish deterrents positioned?', answer: ['150 metres', '150 meters'], explanation: 'Paragraph D: "placed 150 metres ahead of intake tunnels".' },
          { id: 'r3-q9', prompt: '9. What financial instrument do analysts propose alongside flood-defence budgets to spur construction?', answer: ['sovereign green bonds', 'green bonds'], explanation: 'Paragraph E: "suggest sovereign green bonds or co-funded coastal flood-defence budgets".' }
        ]
      }
    ]
  },
  {
    id: 'read-ac-4',
    track: 'Academic Reading',
    title: 'Reading the Swell: Non-Instrument Navigation Across the Pacific',
    subtitle: 'How master wayfinders crossed thousands of kilometres of open ocean using star compasses, wave interference, and bird flight.',
    difficulty: 'Band 6.5–7.5',
    recommendedMinutes: 20,
    paragraphs: [
      {
        label: 'A',
        text: 'Long before European mariners ventured out of sight of land with magnetic compasses and sextants, Polynesian and Micronesian navigators systematically settled the vast Oceanic triangle stretching from Hawaii to Aotearoa (New Zealand) and Rapa Nui (Easter Island). Far from accidental drift voyages, modern computer simulations and experimental double-hulled canoe expeditions confirm deliberate two-way navigation.'
      },
      {
        label: 'B',
        text: 'At the foundation of non-instrument wayfinding sits the star compass—a mental map memorizing the rising and setting horizons of over two hundred stars. Because stars shift across the sky as night progresses, navigators memorize sequential pairs along a target bearing, switching from one rising star to its successor every hour. When cloud banks obscure the night sky, steering shifts to consistent ocean swells formed by persistent trade winds.'
      },
      {
        label: 'C',
        text: 'Detecting subtle changes in wave patterns requires extraordinary tactile sensitivity. Experienced navigators lie quietly against the wooden hull to feel "refraction"—swells bending around distant unseen islands—and "reflection", where waves bounce back off steep coral atolls. Combined with cloud formations that turn faintly greenish over shallow lagoons or linger stationary above volcanic peaks, these cues expand an island’s detectable target radius up to fifty kilometres.'
      },
      {
        label: 'D',
        text: 'Seabirds provide an equally dependable daytime homing beacon. Species such as white terns and brown noddies nest on land overnight and fly outward at dawn to fish, rarely straying more than forty kilometres from shore. Observing their flight direction at dusk reliably points a canoe crew straight toward dry ground long before palms break the horizon.'
      }
    ],
    groups: [
      {
        type: 'table_completion',
        title: 'Questions 1–4: Table Completion',
        instruction: 'Complete the table below using NO MORE THAN TWO WORDS AND/OR A NUMBER from the passage.',
        columns: ['Navigation Method', 'Primary Signal Used', 'Effective Condition / Range'],
        rows: [
          ['Star Compass', 'Rising & setting points of {{r4-q1}}', 'Clear night skies'],
          ['Swell Reading', 'Wave refraction and {{r4-q2}} off atolls', 'Works even beneath heavy {{r4-q3}}'],
          ['Seabird Observation', 'Dusk flight paths of terns and noddies', 'Up to {{r4-q4}} from shore']
        ],
        questions: [
          { id: 'r4-q1', prompt: 'Cell 1', answer: ['stars', '200 stars', 'over two hundred stars'], explanation: 'Paragraph B: "rising and setting horizons of over two hundred stars".' },
          { id: 'r4-q2', prompt: 'Cell 2', answer: ['reflection'], explanation: 'Paragraph C: "wave refraction... and reflection, where waves bounce back".' },
          { id: 'r4-q3', prompt: 'Cell 3', answer: ['cloud banks', 'clouds'], explanation: 'Paragraph B: "When cloud banks obscure the night sky, steering shifts to consistent ocean swells".' },
          { id: 'r4-q4', prompt: 'Cell 4', answer: ['forty kilometres', '40 kilometres', '40 km', 'forty kilometers'], explanation: 'Paragraph D: "rarely straying more than forty kilometres from shore".' }
        ]
      },
      {
        type: 'sentence_completion',
        title: 'Questions 5–7: Sentence Completion',
        instruction: 'Complete each sentence with ONE WORD ONLY from the passage.',
        questions: [
          { id: 'r4-q5', prompt: '5. Experimental expeditions and computer modelling disprove the idea that Pacific settlement occurred through accidental _____ voyages.', answer: ['drift'], explanation: 'Paragraph A: "Far from accidental drift voyages..."' },
          { id: 'r4-q6', prompt: '6. Wayfinders lie inside the wooden canoe _____ to sense faint wave disturbances.', answer: ['hull'], explanation: 'Paragraph C: "lie quietly against the wooden hull to feel refraction".' },
          { id: 'r4-q7', prompt: '7. Shallow island lagoons can cast a faint _____ reflection onto overhead clouds.', answer: ['greenish'], explanation: 'Paragraph C: "cloud formations that turn faintly greenish over shallow lagoons".' }
        ]
      },
      {
        type: 'multiple_choice',
        title: 'Question 8: Multiple Choice',
        instruction: 'Choose the best summary of the writer’s main purpose.',
        questions: [
          {
            id: 'r4-q8',
            prompt: 'What is the primary purpose of this passage?',
            options: [
              'A. To compare European sextant construction with modern GPS',
              'B. To explain the coordinated environmental techniques used in Pacific wayfinding',
              'C. To argue that seabird populations are declining near volcanic islands',
              'D. To trace how double-hulled canoes evolved for cargo trade'
            ],
            answer: 'B. To explain the coordinated environmental techniques used in Pacific wayfinding',
            explanation: 'The passage systematically details star compasses, ocean swells, cloud cues, and seabirds.'
          }
        ]
      }
    ]
  },
  {
    id: 'read-gt-1',
    track: 'General Training Reading',
    title: 'Northbridge Municipal Library: Creative Media Lab & Loan Guidelines',
    subtitle: 'Section 1/2 Everyday Informational Text — Equipment reservations, studio conduct, and late-return fees.',
    difficulty: 'Band 6.0–7.5',
    recommendedMinutes: 15,
    paragraphs: [
      {
        label: 'A',
        text: 'Registered Northbridge Library cardholders aged 16 and above may reserve audio recording booths, DSLR camera kits, and portable podcast microphones at no charge once they complete a 20-minute orientation session held every Wednesday at 5:30 p.m. Teens aged 13–15 are eligible to use the audio booths solely when accompanied by an adult cardholder.'
      },
      {
        label: 'B',
        text: 'Portable equipment kits may be borrowed for up to three consecutive days. Renewals are not available on camera or microphone kits so that weekend demand can be met fairly. Returning a kit late incurs a $5 daily fee, capped at $25; accounts accumulating $15 or more in unpaid charges are temporarily paused from digital media reservations.'
      },
      {
        label: 'C',
        text: 'Users must save all project files onto personal USB drives or cloud storage before signing out of studio workstations. Lab computers automatically wipe temporary user folders upon logout to protect privacy. The library cannot recover deleted recordings.'
      }
    ],
    groups: [
      {
        type: 'tfng',
        title: 'Questions 1–3: True / False / Not Given',
        instruction: 'Check whether each statement matches the library guidelines.',
        options: ['TRUE', 'FALSE', 'NOT GIVEN'],
        questions: [
          { id: 'r5-q1', prompt: '1. Cardholders must pay a $5 booking deposit before attending the Wednesday orientation.', answer: 'FALSE', explanation: 'Section A states equipment is reserved at no charge; $5 is only for late returns in Section B.' },
          { id: 'r5-q2', prompt: '2. Fourteen-year-old members may book an audio booth on their own after orientation.', answer: 'FALSE', explanation: 'Section A specifies teens 13–15 must be accompanied by an adult cardholder.' },
          { id: 'r5-q3', prompt: '3. Borrowers are unable to extend their three-day loan period on microphone kits.', answer: 'TRUE', explanation: 'Section B states renewals are not available on camera or microphone kits.' }
        ]
      },
      {
        type: 'note_completion',
        title: 'Questions 4–6: Note Completion',
        instruction: 'Complete the quick-reference notes using NO MORE THAN TWO WORDS AND/OR A NUMBER.',
        notes: [
          'Minimum age for solo equipment borrowing: {{r5-q4}}',
          'Charge threshold that pauses digital reservations: ${{r5-q5}}',
          'Important: Studio workstations erase temporary files automatically at {{r5-q6}}'
        ],
        questions: [
          { id: 'r5-q4', prompt: 'Note 4', answer: ['16', '16 and above'], explanation: 'Section A: "cardholders aged 16 and above".' },
          { id: 'r5-q5', prompt: 'Note 5', answer: ['15'], explanation: 'Section B: "accounts accumulating $15 or more... are temporarily paused".' },
          { id: 'r5-q6', prompt: 'Note 6', answer: ['logout'], explanation: 'Section C: "wipe temporary user folders upon logout".' }
        ]
      },
      {
        type: 'short_answer',
        title: 'Question 7: Short Answer',
        instruction: 'Write NO MORE THAN TWO WORDS.',
        questions: [
          { id: 'r5-q7', prompt: '7. On which weekday evening do mandatory orientation sessions take place?', answer: ['Wednesday'], explanation: 'Section A: "held every Wednesday at 5:30 p.m."' }
        ]
      }
    ]
  },
  {
    id: 'read-gt-2',
    track: 'General Training Reading',
    title: 'Designing Sustainable Hybrid Workplaces for Technical Teams',
    subtitle: 'Section 3 Workplace Policy & Organisational Culture Analysis.',
    difficulty: 'Band 6.5–8.0',
    recommendedMinutes: 20,
    paragraphs: [
      {
        label: 'A',
        text: 'When companies abruptly shifted software and design teams to remote arrangements, early productivity surveys looked remarkably encouraging: fewer interruptions boosted individual coding output. Over longer horizons, however, human-resources analysts detected a subtle erosion in spontaneous mentorship, particularly among junior hires who hesitated to schedule formal video calls for quick five-minute questions.'
      },
      {
        label: 'B',
        text: 'In response, many employers adopted rigid "three-days-in-office" mandates, only to discover widespread dissatisfaction when staff commuted an hour merely to attend video meetings with colleagues sitting in different cities. Workplace strategist Miriam Vance emphasizes that attendance policies succeed only when office days are structured around shared purpose—such as design critiques, onboarding pairing, and cross-team sprints—rather than arbitrary desk presence.'
      },
      {
        label: 'C',
        text: 'Documentation discipline proves equally decisive. Distributed teams that record architectural decisions in searchable written briefs eliminate timezone bottlenecks and prevent quiet burnout caused by endless synchronous status meetings. Conversely, relying solely on ephemeral chat channels leaves crucial reasoning buried within days.'
      },
      {
        label: 'D',
        text: 'Ultimately, hybrid work rewards deliberate coordination over nostalgia for pre-pandemic office routines. Organizations that invest in quiet acoustic booths alongside collaborative project tables allow employees to choose environments matching their immediate task.'
      }
    ],
    groups: [
      {
        type: 'matching_information',
        title: 'Questions 1–3: Matching Information',
        instruction: 'Which paragraph (A–D) covers each point?',
        options: ['A', 'B', 'C', 'D'],
        questions: [
          { id: 'r6-q1', prompt: '1. Why commuting just to join remote video meetings frustrates employees', answer: 'B', explanation: 'Paragraph B highlights dissatisfaction when commuting solely for video calls.' },
          { id: 'r6-q2', prompt: '2. How written decision logs reduce meeting fatigue across time zones', answer: 'C', explanation: 'Paragraph C explains searchable written briefs eliminate timezone bottlenecks.' },
          { id: 'r6-q3', prompt: '3. An unintended drawback remote work caused for newer staff members', answer: 'A', explanation: 'Paragraph A notes junior hires hesitated to request formal video calls for quick questions.' }
        ]
      },
      {
        type: 'ynng',
        title: 'Questions 4–6: Yes / No / Not Given',
        instruction: 'Do the statements match the writer’s views?',
        options: ['YES', 'NO', 'NOT GIVEN'],
        questions: [
          { id: 'r6-q4', prompt: '4. Counting how many days employees sit at desks is enough to make hybrid work succeed.', answer: 'NO', explanation: 'Paragraph B argues mandates fail when they lack shared collaborative purpose.' },
          { id: 'r6-q5', prompt: '5. Chat messages alone are an unreliable place to store long-term project decisions.', answer: 'YES', explanation: 'Paragraph C states relying solely on ephemeral chat leaves crucial reasoning buried.' },
          { id: 'r6-q6', prompt: '6. Smaller tech startups adopt hybrid schedules faster than multinational banks.', answer: 'NOT GIVEN', explanation: 'No comparison between startups and banks appears in the passage.' }
        ]
      },
      {
        type: 'sentence_completion',
        title: 'Questions 7–8: Sentence Completion',
        instruction: 'Write NO MORE THAN TWO WORDS from the passage.',
        questions: [
          { id: 'r6-q7', prompt: '7. Miriam Vance recommends designing office days around shared activities like onboarding pairing and _____ critiques.', answer: ['design'], explanation: 'Paragraph B: "such as design critiques, onboarding pairing..."' },
          { id: 'r6-q8', prompt: '8. Modern offices benefit from pairing open project tables with quiet _____ booths.', answer: ['acoustic'], explanation: 'Paragraph D: "quiet acoustic booths alongside collaborative project tables".' }
        ]
      }
    ]
  }
];
