// Original IELTS Writing Prompts (16 Prompts covering Academic Task 1 visuals,
// General Training Letters, and all 6 Task 2 essay structures)

export const WRITING_CRITERIA = [
  {
    name: 'Task Achievement / Task Response',
    weight: '25%',
    desc: 'Academic T1: clear overview + accurate key data comparisons. GT T1: appropriate tone + all 3 bullet points. T2: clear position, fully developed arguments, relevant examples.'
  },
  {
    name: 'Coherence and Cohesion',
    weight: '25%',
    desc: 'Logical paragraphing, clear central topic per paragraph, smooth referencing (this/such/these), and natural linking without mechanical overuse.'
  },
  {
    name: 'Lexical Resource',
    weight: '25%',
    desc: 'Topic-appropriate vocabulary, natural collocations, effective paraphrasing, and minimal spelling or word-choice slips.'
  },
  {
    name: 'Grammatical Range and Accuracy',
    weight: '25%',
    desc: 'Mix of simple, compound, and complex structures (subordination, relative clauses, conditionals, passive where natural) with high error-free sentence accuracy.'
  }
];

export const WRITING_PROMPTS = [
  // Academic Task 1 (7 types)
  {
    id: 'w-ac1-line',
    module: 'Writing Task 1 – Academic',
    subtype: 'Line Graph',
    recommendedMinutes: 20,
    minWords: 150,
    title: 'Solar & Wind Share in National Electricity Generation (2005–2025)',
    prompt: 'The line graph below compares the percentage of national electricity generated from solar and wind sources in three countries (Nordland, Veridia, and Solaria) between 2005 and 2025. Summarise the information by selecting and reporting the main features, and make comparisons where relevant.',
    visualSvg: `
      <svg viewBox="0 0 540 270" style="width:100%;height:auto;background:var(--bg-surface);border:1px solid var(--border-color);border-radius:12px">
        <text x="270" y="24" text-anchor="middle" font-size="13" font-weight="700" fill="var(--text-primary)">Renewable Share of Electricity (%)</text>
        <line x1="55" y1="45" x2="55" y2="220" stroke="var(--border-strong)"/>
        <line x1="55" y1="220" x2="500" y2="220" stroke="var(--border-strong)"/>
        <g font-size="10" fill="var(--text-muted)" text-anchor="end">
          <text x="48" y="223">0%</text><text x="48" y="180">20%</text><text x="48" y="136">40%</text><text x="48" y="92">60%</text><text x="48" y="49">80%</text>
        </g>
        <g stroke="var(--border-color)" stroke-dasharray="3 3">
          <line x1="55" y1="176" x2="500" y2="176"/><line x1="55" y1="132" x2="500" y2="132"/><line x1="55" y1="88" x2="500" y2="88"/><line x1="55" y1="45" x2="500" y2="45"/>
        </g>
        <g font-size="10" fill="var(--text-muted)" text-anchor="middle">
          <text x="75" y="236">2005</text><text x="175" y="236">2010</text><text x="275" y="236">2015</text><text x="375" y="236">2020</text><text x="475" y="236">2025</text>
        </g>
        <!-- Nordland: 18, 28, 42, 58, 72 -->
        <polyline fill="none" stroke="#2563EB" stroke-width="3" points="75,181 175,159 275,128 375,93 475,62"/>
        <!-- Veridia: 8, 12, 22, 39, 54 -->
        <polyline fill="none" stroke="#14B8A6" stroke-width="3" points="75,202 175,194 275,172 375,134 475,102"/>
        <!-- Solaria: 5, 7, 10, 18, 31 -->
        <polyline fill="none" stroke="#F59E0B" stroke-width="3" stroke-dasharray="6 3" points="75,209 175,205 275,198 375,181 475,152"/>
        <g font-size="11" font-weight="600">
          <circle cx="95" cy="256" r="5" fill="#2563EB"/><text x="105" y="260" fill="var(--text-primary)">Nordland (18%→72%)</text>
          <circle cx="245" cy="256" r="5" fill="#14B8A6"/><text x="255" y="260" fill="var(--text-primary)">Veridia (8%→54%)</text>
          <circle cx="385" cy="256" r="5" fill="#F59E0B"/><text x="395" y="260" fill="var(--text-primary)">Solaria (5%→31%)</text>
        </g>
      </svg>
    `
  },
  {
    id: 'w-ac1-bar',
    module: 'Writing Task 1 – Academic',
    subtype: 'Bar Chart',
    recommendedMinutes: 20,
    minWords: 150,
    title: 'Postgraduate Career Destinations by Discipline (2024)',
    prompt: 'The bar chart shows the percentage of university graduates entering full-time employment, further academic study, or self-employment within six months of graduation across four disciplines in 2024. Summarise the information by selecting and reporting the main features, and make comparisons where relevant.',
    visualSvg: `
      <svg viewBox="0 0 540 270" style="width:100%;height:auto;background:var(--bg-surface);border:1px solid var(--border-color);border-radius:12px">
        <text x="270" y="24" text-anchor="middle" font-size="13" font-weight="700" fill="var(--text-primary)">Graduate Destinations Within 6 Months (%)</text>
        <line x1="55" y1="45" x2="55" y2="215" stroke="var(--border-strong)"/>
        <line x1="55" y1="215" x2="505" y2="215" stroke="var(--border-strong)"/>
        <g font-size="10" fill="var(--text-muted)" text-anchor="end">
          <text x="48" y="218">0%</text><text x="48" y="175">25%</text><text x="48" y="133">50%</text><text x="48" y="90">75%</text><text x="48" y="48">100%</text>
        </g>
        <!-- Engineering: 76, 16, 8 -->
        <rect x="75" y="86" width="22" height="129" fill="#2563EB" rx="3"/><rect x="100" y="188" width="22" height="27" fill="#14B8A6" rx="3"/><rect x="125" y="201" width="22" height="14" fill="#F59E0B" rx="3"/>
        <text x="111" y="232" text-anchor="middle" font-size="10" fill="var(--text-secondary)">Engineering</text>
        <!-- Medicine: 64, 32, 4 -->
        <rect x="185" y="106" width="22" height="109" fill="#2563EB" rx="3"/><rect x="210" y="161" width="22" height="54" fill="#14B8A6" rx="3"/><rect x="235" y="208" width="22" height="7" fill="#F59E0B" rx="3"/>
        <text x="221" y="232" text-anchor="middle" font-size="10" fill="var(--text-secondary)">Health Sci</text>
        <!-- Humanities: 48, 34, 18 -->
        <rect x="295" y="133" width="22" height="82" fill="#2563EB" rx="3"/><rect x="320" y="157" width="22" height="58" fill="#14B8A6" rx="3"/><rect x="345" y="184" width="22" height="31" fill="#F59E0B" rx="3"/>
        <text x="331" y="232" text-anchor="middle" font-size="10" fill="var(--text-secondary)">Humanities</text>
        <!-- Design: 52, 18, 30 -->
        <rect x="405" y="127" width="22" height="88" fill="#2563EB" rx="3"/><rect x="430" y="184" width="22" height="31" fill="#14B8A6" rx="3"/><rect x="455" y="164" width="22" height="51" fill="#F59E0B" rx="3"/>
        <text x="441" y="232" text-anchor="middle" font-size="10" fill="var(--text-secondary)">Design &amp; Arts</text>
        <g font-size="11" font-weight="600">
          <rect x="85" y="248" width="10" height="10" fill="#2563EB"/><text x="100" y="257" fill="var(--text-primary)">Full-time Job</text>
          <rect x="215" y="248" width="10" height="10" fill="#14B8A6"/><text x="230" y="257" fill="var(--text-primary)">Further Study</text>
          <rect x="355" y="248" width="10" height="10" fill="#F59E0B"/><text x="370" y="257" fill="var(--text-primary)">Self-employed</text>
        </g>
      </svg>
    `
  },
  {
    id: 'w-ac1-pie',
    module: 'Writing Task 1 – Academic',
    subtype: 'Pie Charts',
    recommendedMinutes: 20,
    minWords: 150,
    title: 'Municipal Freshwater Allocation (2000 vs 2024)',
    prompt: 'The two pie charts compare how freshwater was allocated across four sectors in Riverdale City in 2000 and 2024. Summarise the information by selecting and reporting the main features, and make comparisons where relevant.',
    visualSvg: `
      <svg viewBox="0 0 540 250" style="width:100%;height:auto;background:var(--bg-surface);border:1px solid var(--border-color);border-radius:12px">
        <text x="145" y="26" text-anchor="middle" font-size="13" font-weight="700" fill="var(--text-primary)">Year 2000</text>
        <text x="395" y="26" text-anchor="middle" font-size="13" font-weight="700" fill="var(--text-primary)">Year 2024</text>
        <!-- Left Donut/Pie 2000: Agriculture 52%, Industry 24%, Domestic 18%, Parks 6% -->
        <circle cx="145" cy="118" r="70" fill="#2563EB"/>
        <path d="M145,118 L145,48 A70,70 0 0,1 214,126 Z" fill="#14B8A6"/>
        <path d="M145,118 L214,126 A70,70 0 0,1 145,188 Z" fill="#F59E0B"/>
        <path d="M145,118 L145,188 A70,70 0 0,1 120,183 Z" fill="#64748B"/>
        <text x="98" y="115" font-size="11" font-weight="700" fill="#FFF">Agri 52%</text>
        <text x="165" y="95" font-size="10" font-weight="700" fill="#FFF">Ind 24%</text>
        <text x="162" y="152" font-size="10" font-weight="700" fill="#FFF">Dom 18%</text>
        <!-- Right Pie 2024: Agriculture 34%, Industry 28%, Domestic 30%, Parks 8% -->
        <circle cx="395" cy="118" r="70" fill="#2563EB"/>
        <path d="M395,118 L395,48 A70,70 0 0,1 458,150 Z" fill="#14B8A6"/>
        <path d="M395,118 L458,150 A70,70 0 0,1 345,168 Z" fill="#F59E0B"/>
        <path d="M395,118 L345,168 A70,70 0 0,1 331,148 Z" fill="#64748B"/>
        <text x="348" y="102" font-size="11" font-weight="700" fill="#FFF">Agri 34%</text>
        <text x="415" y="102" font-size="10" font-weight="700" fill="#FFF">Ind 28%</text>
        <text x="378" y="165" font-size="10" font-weight="700" fill="#FFF">Dom 30%</text>
        <g font-size="11" font-weight="600">
          <rect x="65" y="216" width="10" height="10" fill="#2563EB"/><text x="80" y="225" fill="var(--text-primary)">Agriculture (52%→34%)</text>
          <rect x="210" y="216" width="10" height="10" fill="#14B8A6"/><text x="225" y="225" fill="var(--text-primary)">Industry (24%→28%)</text>
          <rect x="345" y="216" width="10" height="10" fill="#F59E0B"/><text x="360" y="225" fill="var(--text-primary)">Domestic (18%→30%)</text>
          <rect x="468" y="216" width="10" height="10" fill="#64748B"/><text x="483" y="225" fill="var(--text-primary)">Parks (6%→8%)</text>
        </g>
      </svg>
    `
  },
  {
    id: 'w-ac1-table',
    module: 'Writing Task 1 – Academic',
    subtype: 'Table',
    recommendedMinutes: 20,
    minWords: 150,
    title: 'Urban Rail Networks Across Four Metropolitan Cities',
    prompt: 'The table below presents statistics about metro rail systems in four cities, including opening year, track length, stations, and annual ridership. Summarise the information by selecting and reporting the main features, and make comparisons where relevant.',
    visualHtml: `
      <table class="exam-table">
        <thead>
          <tr><th>City</th><th>Opened</th><th>Route Length (km)</th><th>Stations</th><th>Annual Passengers (millions)</th></tr>
        </thead>
        <tbody>
          <tr><td><strong>Metro North</strong></td><td>1904</td><td>398</td><td>424</td><td>1,650</td></tr>
          <tr><td><strong>Eastgate</strong></td><td>1987</td><td>230</td><td>142</td><td>1,180</td></tr>
          <tr><td><strong>Port Aurora</strong></td><td>2006</td><td>118</td><td>84</td><td>490</td></tr>
          <tr><td><strong>Riverbay</strong></td><td>2022</td><td>42</td><td>31</td><td>185</td></tr>
        </tbody>
      </table>
    `
  },
  {
    id: 'w-ac1-maps',
    module: 'Writing Task 1 – Academic',
    subtype: 'Maps',
    recommendedMinutes: 20,
    minWords: 150,
    title: 'Harbourside Industrial Wharf Redevelopment (2005 vs Present)',
    prompt: 'The two maps below show changes to the Harbourside Wharf area between 2005 and the present day. Summarise the information by selecting and reporting the main features, and make comparisons where relevant.',
    visualSvg: `
      <svg viewBox="0 0 540 240" style="width:100%;height:auto;background:var(--bg-surface);border:1px solid var(--border-color);border-radius:12px">
        <text x="135" y="22" text-anchor="middle" font-size="13" font-weight="700" fill="var(--text-primary)">Harbourside 2005</text>
        <text x="405" y="22" text-anchor="middle" font-size="13" font-weight="700" fill="var(--text-primary)">Harbourside Present</text>
        <rect x="20" y="34" width="230" height="190" rx="8" fill="var(--bg-surface-muted)" stroke="var(--border-strong)"/>
        <rect x="20" y="178" width="230" height="46" rx="4" fill="rgba(14,165,233,0.28)"/><text x="135" y="206" text-anchor="middle" font-size="11" font-weight="700" fill="var(--color-info)">HARBOUR BAY</text>
        <rect x="35" y="48" width="90" height="50" rx="4" fill="#94A3B8"/><text x="80" y="77" text-anchor="middle" font-size="10" fill="#FFF">Cargo Warehouse</text>
        <rect x="145" y="48" width="85" height="50" rx="4" fill="#64748B"/><text x="187" y="77" text-anchor="middle" font-size="10" fill="#FFF">Lorry Park</text>
        <rect x="35" y="114" width="195" height="40" rx="4" fill="#475569"/><text x="132" y="138" text-anchor="middle" font-size="10" fill="#FFF">Freight Rail Yard</text>

        <rect x="290" y="34" width="230" height="190" rx="8" fill="var(--bg-surface-muted)" stroke="var(--border-strong)"/>
        <rect x="290" y="178" width="230" height="46" rx="4" fill="rgba(14,165,233,0.28)"/><text x="405" y="206" text-anchor="middle" font-size="11" font-weight="700" fill="var(--color-info)">HARBOUR BAY &amp; FERRY PIER</text>
        <rect x="305" y="48" width="90" height="50" rx="4" fill="#2563EB"/><text x="350" y="77" text-anchor="middle" font-size="10" fill="#FFF">Maritime Museum</text>
        <rect x="415" y="48" width="85" height="50" rx="4" fill="#14B8A6"/><text x="457" y="77" text-anchor="middle" font-size="10" fill="#FFF">Public Park</text>
        <rect x="305" y="114" width="195" height="22" rx="4" fill="#0EA5E9"/><text x="402" y="129" text-anchor="middle" font-size="9.5" fill="#FFF">Pedestrian Promenade &amp; Bike Lane</text>
        <rect x="305" y="144" width="195" height="22" rx="4" fill="#F59E0B"/><text x="402" y="159" text-anchor="middle" font-size="9.5" fill="#FFF">Waterfront Cafes &amp; Tram Stop</text>
      </svg>
    `
  },
  {
    id: 'w-ac1-process',
    module: 'Writing Task 1 – Academic',
    subtype: 'Process Diagram',
    recommendedMinutes: 20,
    minWords: 150,
    title: 'Closed-Loop Glass Bottle Recycling Process',
    prompt: 'The diagram below illustrates the stages involved in collecting, processing, and remanufacturing recycled glass bottles. Summarise the information by selecting and reporting the main features.',
    visualSvg: `
      <svg viewBox="0 0 540 220" style="width:100%;height:auto;background:var(--bg-surface);border:1px solid var(--border-color);border-radius:12px">
        <g font-size="10.5" font-weight="600" text-anchor="middle">
          <rect x="20" y="30" width="105" height="52" rx="8" fill="var(--color-secondary-soft)" stroke="#2563EB"/><text x="72" y="53" fill="var(--text-primary)">1. Kerbside</text><text x="72" y="68" fill="var(--text-primary)">Collection</text>
          <path d="M128 56 H148" stroke="#2563EB" stroke-width="2"/>
          <rect x="152" y="30" width="105" height="52" rx="8" fill="var(--color-secondary-soft)" stroke="#2563EB"/><text x="204" y="53" fill="var(--text-primary)">2. Washing &amp;</text><text x="204" y="68" fill="var(--text-primary)">Colour Sorting</text>
          <path d="M260 56 H280" stroke="#2563EB" stroke-width="2"/>
          <rect x="284" y="30" width="105" height="52" rx="8" fill="var(--color-secondary-soft)" stroke="#2563EB"/><text x="336" y="53" fill="var(--text-primary)">3. Crushing</text><text x="336" y="68" fill="var(--text-primary)">into Cullet</text>
          <path d="M392 56 H412" stroke="#2563EB" stroke-width="2"/>
          <rect x="416" y="30" width="104" height="52" rx="8" fill="var(--color-accent-soft)" stroke="#14B8A6"/><text x="468" y="53" fill="var(--text-primary)">4. Furnace Melt</text><text x="468" y="68" fill="var(--text-primary)">(1,500°C)</text>

          <path d="M468 85 V125" stroke="#14B8A6" stroke-width="2"/>
          <rect x="370" y="130" width="140" height="52" rx="8" fill="var(--color-accent-soft)" stroke="#14B8A6"/><text x="440" y="153" fill="var(--text-primary)">5. Moulding New</text><text x="440" y="168" fill="var(--text-primary)">Glass Bottles</text>
          <path d="M366 156 H335" stroke="#14B8A6" stroke-width="2"/>
          <rect x="195" y="130" width="136" height="52" rx="8" fill="var(--color-warning-soft)" stroke="#F59E0B"/><text x="263" y="153" fill="var(--text-primary)">6. Filling, Labelling</text><text x="263" y="168" fill="var(--text-primary)">&amp; Retail Sale</text>
          <path d="M191 156 H72 V86" fill="none" stroke="#F59E0B" stroke-width="2" stroke-dasharray="4 3"/>
          <text x="128" y="148" fill="var(--text-muted)" font-size="9.5">Consumer Return Cycle</text>
        </g>
      </svg>
    `
  },
  {
    id: 'w-ac1-mixed',
    module: 'Writing Task 1 – Academic',
    subtype: 'Mixed Chart',
    recommendedMinutes: 20,
    minWords: 150,
    title: 'Global E-Book Market Share & Average Annual Reader Spending',
    prompt: 'The table and summary chart compare global digital reading format shares and average annual expenditure per reader across three age brackets in 2024. Summarise the main features and make relevant comparisons.',
    visualHtml: `
      <div class="grid grid-2" style="gap:12px">
        <table class="exam-table">
          <thead><tr><th>Reading Format</th><th>Market Share (%)</th></tr></thead>
          <tbody>
            <tr><td>Print Books</td><td>58%</td></tr>
            <tr><td>E-Books</td><td>24%</td></tr>
            <tr><td>Audiobooks</td><td>18%</td></tr>
          </tbody>
        </table>
        <table class="exam-table">
          <thead><tr><th>Age Group</th><th>Avg Annual Spend ($)</th></tr></thead>
          <tbody>
            <tr><td>18–29</td><td>$92</td></tr>
            <tr><td>30–49</td><td>$146</td></tr>
            <tr><td>50+</td><td>$118</td></tr>
          </tbody>
        </table>
      </div>
    `
  },

  // General Training Task 1 (3 letter types)
  {
    id: 'w-gt1-formal',
    module: 'Writing Task 1 – General Training',
    subtype: 'Formal Letter',
    recommendedMinutes: 20,
    minWords: 150,
    title: 'Complaint About Late-Night Construction Noise',
    prompt: 'Building contractors working on a municipal road project near your apartment have been operating heavy machinery after midnight for two weeks. Write a formal letter to the local City Council. In your letter:\n• Describe the problem and how it affects residents\n• Mention what steps you have already tried\n• Explain what action you expect the council to take.'
  },
  {
    id: 'w-gt1-semiformal',
    module: 'Writing Task 1 – General Training',
    subtype: 'Semi-formal Letter',
    recommendedMinutes: 20,
    minWords: 150,
    title: 'Requesting Flexible Hours for a Postgraduate Course',
    prompt: 'You have been accepted into an evening university certificate programme that begins one hour before your regular office finish time twice a week. Write a letter to your line manager. In your letter:\n• Give details about the course and its benefits for your team\n• Explain your proposed schedule adjustment\n• Reassure your manager that your workload will remain on track.'
  },
  {
    id: 'w-gt1-informal',
    module: 'Writing Task 1 – General Training',
    subtype: 'Informal Letter',
    recommendedMinutes: 20,
    minWords: 150,
    title: 'Inviting an Overseas Friend to Your Hometown',
    prompt: 'A close friend from abroad is planning a five-day visit to your city next month, and you cannot meet them at the airport on arrival day because of a work commitment. Write a letter to your friend. In your letter:\n• Apologize and explain how they can reach your home easily\n• Suggest places you plan to visit together\n• Ask what local dishes or activities they would like to try.'
  },

  // Writing Task 2 (6 essay types)
  {
    id: 'w-t2-opinion',
    module: 'Writing Task 2',
    subtype: 'Opinion Essay',
    recommendedMinutes: 40,
    minWords: 250,
    title: 'Free Public Transport vs Congestion Charges',
    prompt: 'Making public transport completely free for all passengers is the most effective way to reduce urban traffic congestion and air pollution. To what extent do you agree or disagree?'
  },
  {
    id: 'w-t2-discussion',
    module: 'Writing Task 2',
    subtype: 'Discussion Essay',
    recommendedMinutes: 40,
    minWords: 250,
    title: 'Broad Curriculum vs Early Career Specialization',
    prompt: 'Some educators believe secondary schools should require students to study a wide range of arts and science subjects until age 18, while others argue students should specialize early in subjects linked to their future careers. Discuss both views and give your own opinion.'
  },
  {
    id: 'w-t2-advdis',
    module: 'Writing Task 2',
    subtype: 'Advantages & Disadvantages',
    recommendedMinutes: 40,
    minWords: 250,
    title: 'Short-Form Video Learning Platforms',
    prompt: 'Increasing numbers of students now rely on short-form online videos rather than textbooks to learn complex academic subjects. What are the advantages and disadvantages of this trend?'
  },
  {
    id: 'w-t2-probsol',
    module: 'Writing Task 2',
    subtype: 'Problem & Solution',
    recommendedMinutes: 40,
    minWords: 250,
    title: 'Declining Long-Form Reading Habits Among Youth',
    prompt: 'In many countries, fewer young adults read long-form books or in-depth journalism compared with previous generations. What are the main causes of this decline, and what measures can schools and society take to address it?'
  },
  {
    id: 'w-t2-direct',
    module: 'Writing Task 2',
    subtype: 'Direct Question Essay',
    recommendedMinutes: 40,
    minWords: 250,
    title: 'Artificial Intelligence in Daily Decision-Making',
    prompt: 'Automated software systems increasingly influence hiring decisions, loan approvals, and medical screening. Should human oversight remain legally mandatory in such decisions, and how can societies build trust in these technologies?'
  },
  {
    id: 'w-t2-twopart',
    module: 'Writing Task 2',
    subtype: 'Two-Part Question',
    recommendedMinutes: 40,
    minWords: 250,
    title: 'Delayed Home Ownership in Major Cities',
    prompt: 'In many major cities worldwide, young professionals are delaying buying a home until much later in life than their parents did. Why is this happening, and is this overall a positive or negative development for urban communities?'
  }
];
