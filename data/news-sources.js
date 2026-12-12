// Configurable News-Source Registry (Bangladesh & International)
// Note: Publishers without reliable open RSS feeds or behind paywalls are explicitly marked
// so the UI directs learners to the publisher's official website without fabricating news.

export const NEWS_CATEGORIES = [
  'All',
  'World',
  'Politics',
  'Business',
  'Technology',
  'Science',
  'Education',
  'Environment',
  'Health',
  'Culture',
  'Sports'
];

export const NEWS_SOURCES = [
  // Bangladesh
  {
    id: 'the-business-standard',
    name: 'The Business Standard',
    monogram: 'TBS',
    region: 'Bangladesh',
    websiteUrl: 'https://www.tbsnews.net',
    accessType: 'rss',
    feedNote: 'Uses The Business Standard’s current Bangladesh RSS feed; opens full reports on tbsnews.net.',
    ieltsFocus: 'Economics, Trade, Bangladesh Development & Policy'
  },
  {
    id: 'the-daily-star',
    name: 'The Daily Star',
    monogram: 'TDS',
    region: 'Bangladesh',
    websiteUrl: 'https://www.thedailystar.net',
    accessType: 'rss',
    feedNote: 'Uses The Daily Star’s current news RSS feed; opens full reports on thedailystar.net.',
    ieltsFocus: 'Society, Education, Governance & Opinion Editorials'
  },
  {
    id: 'dhaka-tribune',
    name: 'Dhaka Tribune',
    monogram: 'DT',
    region: 'Bangladesh',
    websiteUrl: 'https://www.dhakatribune.com',
    accessType: 'rss',
    feedNote: 'Uses Dhaka Tribune’s official RSS feed; opens full reports on dhakatribune.com.',
    ieltsFocus: 'National Affairs, Climate & Urban Issues'
  },
  {
    id: 'prothom-alo-english',
    name: 'Prothom Alo English',
    monogram: 'PA',
    region: 'Bangladesh',
    websiteUrl: 'https://en.prothomalo.com',
    accessType: 'rss',
    feedNote: 'Attempts official Atom/RSS feed; opens full articles on en.prothomalo.com.',
    ieltsFocus: 'South Asia, Culture, Youth & Sports'
  },

  // International
  {
    id: 'bbc-news',
    name: 'BBC News',
    monogram: 'BBC',
    region: 'International',
    websiteUrl: 'https://www.bbc.com/news',
    accessType: 'rss',
    feedNote: 'Uses official BBC News public RSS summaries; click through for full stories.',
    ieltsFocus: 'Global Affairs, Science, Environment & Academic Vocabulary'
  },
  {
    id: 'the-guardian',
    name: 'The Guardian',
    monogram: 'GDN',
    region: 'International',
    websiteUrl: 'https://www.theguardian.com',
    accessType: 'api_or_rss',
    feedNote: 'Supports official Guardian RSS and optional GUARDIAN_API_KEY in Netlify.',
    ieltsFocus: 'Environment, Education, Culture & Long-Form Essays'
  },
  {
    id: 'al-jazeera',
    name: 'Al Jazeera',
    monogram: 'AJ',
    region: 'International',
    websiteUrl: 'https://www.aljazeera.com',
    accessType: 'rss',
    feedNote: 'Uses official Al Jazeera public RSS feed summaries.',
    ieltsFocus: 'Geopolitics, Humanitarian & Global Perspectives'
  },
  {
    id: 'nyt',
    name: 'The New York Times',
    monogram: 'NYT',
    region: 'International',
    websiteUrl: 'https://www.nytimes.com',
    accessType: 'api_or_rss',
    feedNote: 'Uses permitted NYT RSS/API metadata headlines & abstracts with official links only (respects subscription boundaries).',
    ieltsFocus: 'Science, Technology, Global Policy & High-Register Prose'
  },
  {
    id: 'cnn',
    name: 'CNN',
    monogram: 'CNN',
    region: 'International',
    websiteUrl: 'https://edition.cnn.com',
    accessType: 'rss',
    feedNote: 'Attempts official CNN RSS feeds; some sections may require opening edition.cnn.com directly.',
    ieltsFocus: 'World Events, Health & Technology'
  },
  {
    id: 'washington-post',
    name: 'The Washington Post',
    monogram: 'WP',
    region: 'International',
    websiteUrl: 'https://www.washingtonpost.com',
    accessType: 'rss',
    feedNote: 'Attempts official RSS metadata feeds; full articles open on washingtonpost.com (subscription may apply).',
    ieltsFocus: 'Politics, Climate Policy & Society'
  },
  {
    id: 'reuters',
    name: 'Reuters',
    monogram: 'RTR',
    region: 'International',
    websiteUrl: 'https://www.reuters.com',
    accessType: 'external_only',
    feedNote: 'Reuters discontinued public RSS feeds and restricts automated scraping. Open official site directly (or configure authorized NEWSAPI_KEY on Netlify).',
    ieltsFocus: 'Global Markets, Business & Objective Reporting'
  },
  {
    id: 'financial-times',
    name: 'Financial Times',
    monogram: 'FT',
    region: 'International',
    websiteUrl: 'https://www.ft.com',
    accessType: 'external_only',
    feedNote: 'Financial Times content is subscription-gated; live feed unavailable without enterprise license. Open ft.com directly.',
    ieltsFocus: 'Economics, Finance & Corporate Strategy'
  },
  {
    id: 'the-economist',
    name: 'The Economist',
    monogram: 'ECO',
    region: 'International',
    websiteUrl: 'https://www.economist.com',
    accessType: 'external_only',
    feedNote: 'The Economist requires a subscription and restricts automated feeds. Open economist.com directly for full essays.',
    ieltsFocus: 'Band 8.5+ Argumentation, Economics & Global Analysis'
  }
];
