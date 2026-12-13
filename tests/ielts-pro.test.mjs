import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);

import { NEWS_SOURCES, NEWS_CATEGORIES } from '../data/news-sources.js';
import { INITIAL_VOCABULARY, VOCABULARY_CATEGORIES } from '../data/vocabulary-data.js';
import { GRAMMAR_LESSONS, GRAMMAR_QUIZZES } from '../data/grammar-data.js';
import { READING_PASSAGES } from '../data/reading-tests.js';
import { LISTENING_SECTIONS } from '../data/listening-tests.js';
import { WRITING_PROMPTS } from '../data/writing-prompts.js';
import { SPEAKING_PART1_TOPICS, SPEAKING_CUE_CARDS } from '../data/speaking-topics.js';
import { createInitialState } from '../js/storage.js';
import {
  convertRawScoreToBand,
  isAnswerCorrect,
  roundToHalfBand,
  countWords,
  csvEscape
} from '../js/utils.js';

const healthFn = require('../netlify/functions/health.js');
const newsFn = require('../netlify/functions/news.js');
const evalWritingFn = require('../netlify/functions/evaluate-writing.js');
const evalSpeakingFn = require('../netlify/functions/evaluate-speaking.js');

test('Educational datasets meet minimum content counts and cover all required types', () => {
  assert.equal(NEWS_SOURCES.length, 13);
  assert.ok(NEWS_CATEGORIES.length >= 11);

  assert.ok(INITIAL_VOCABULARY.length >= 30, 'At least 30 vocabulary entries');
  const vocabCats = new Set(INITIAL_VOCABULARY.map((v) => v.category));
  for (const cat of VOCABULARY_CATEGORIES) {
    assert.ok(vocabCats.has(cat), `Vocabulary should cover category: ${cat}`);
  }
  for (const v of INITIAL_VOCABULARY) {
    assert.ok(v.word && v.definition && v.bengali && v.example && v.ieltsUsage);
  }

  assert.ok(GRAMMAR_LESSONS.length >= 14, 'All 14 grammar lessons present');
  assert.ok(GRAMMAR_QUIZZES.length >= 5, 'At least 5 grammar quizzes present');

  assert.ok(READING_PASSAGES.length >= 5, 'At least 5 reading passages');
  const readingTypes = new Set(READING_PASSAGES.flatMap((p) => p.groups.map((g) => g.type)));
  const expectedReadingTypes = [
    'multiple_choice',
    'tfng',
    'ynng',
    'matching_headings',
    'matching_information',
    'matching_features',
    'sentence_completion',
    'summary_completion',
    'note_completion',
    'table_completion',
    'flowchart_completion',
    'short_answer'
  ];
  for (const t of expectedReadingTypes) {
    assert.ok(readingTypes.has(t), `Reading must include question type: ${t}`);
  }

  assert.equal(LISTENING_SECTIONS.length, 4);
  const listeningTypes = new Set(LISTENING_SECTIONS.flatMap((s) => s.groups.map((g) => g.type)));
  for (const lt of ['multiple_choice', 'matching', 'map_labelling', 'form_completion', 'note_completion', 'summary_completion', 'table_completion', 'flowchart_completion', 'sentence_completion', 'short_answer']) {
    assert.ok(listeningTypes.has(lt), `Listening must include question type: ${lt}`);
  }

  assert.ok(WRITING_PROMPTS.length >= 10, 'At least 10 writing prompts');
  assert.ok(SPEAKING_CUE_CARDS.length >= 10, 'At least 10 speaking cue cards');
  assert.ok(SPEAKING_PART1_TOPICS.length >= 5);
});

test('Speaking recordings are not persisted by default', () => {
  assert.equal(createInitialState().speaking.saveRecordingsLocally, false);
});

test('Netlify news parser cleanly parses RSS 2.0 and Atom XML and sanitizes HTML', () => {
  const { parseRssOrAtomXml } = newsFn._internals;

  const rssXml = `<?xml version="1.0" encoding="UTF-8"?>
    <rss version="2.0"><channel><title>Sample Feed</title>
      <item>
        <title><![CDATA[Climate &amp; Urban Cooling <script>alert(1)</script>]]></title>
        <link>https://www.bbc.com/news/world-123</link>
        <pubDate>Tue, 08 Dec 2026 10:00:00 GMT</pubDate>
        <category>Environment</category>
        <description>&lt;p&gt;Cities expand green canopies to lower heat.&lt;/p&gt;</description>
      </item>
    </channel></rss>`;

  const rssParsed = parseRssOrAtomXml(rssXml, 'bbc-news', 'BBC News', 'All');
  assert.equal(rssParsed.length, 1);
  assert.equal(rssParsed[0].title, 'Climate & Urban Cooling');
  assert.equal(rssParsed[0].link, 'https://www.bbc.com/news/world-123');
  assert.equal(rssParsed[0].category, 'Environment');
  assert.ok(!rssParsed[0].excerpt.includes('<p>'));

  const atomXml = `<?xml version="1.0" encoding="UTF-8"?>
    <feed xmlns="http://www.w3.org/2005/Atom">
      <entry>
        <title>Digital Pedagogy Report</title>
        <link rel="alternate" href="https://www.theguardian.com/education/123" />
        <updated>2026-12-08T12:00:00Z</updated>
        <summary>Universities evaluate hybrid lecture tools.</summary>
      </entry>
    </feed>`;

  const atomParsed = parseRssOrAtomXml(atomXml, 'the-guardian', 'The Guardian', 'Education');
  assert.equal(atomParsed.length, 1);
  assert.equal(atomParsed[0].link, 'https://www.theguardian.com/education/123');
  assert.equal(atomParsed[0].category, 'Education');
});

test('Bangladesh publishers use their current RSS endpoints and return live-feed articles', async () => {
  const { SOURCE_CONFIG } = newsFn._internals;
  assert.equal(SOURCE_CONFIG['the-business-standard'].feeds.All[0], 'https://www.tbsnews.net/bangladesh/rss.xml');
  assert.equal(SOURCE_CONFIG['the-daily-star'].feeds.All[0], 'https://www.thedailystar.net/news/rss.xml');
  assert.equal(SOURCE_CONFIG['dhaka-tribune'].feeds.All[0], 'https://www.dhakatribune.com/feed/');

  const originalFetch = global.fetch;
  const requestedUrls = [];
  global.fetch = async (url) => {
    requestedUrls.push(url);
    if (url.endsWith('/world/rss.xml')) return new Response('', { status: 404 });
    return new Response(
      '<rss><channel><item><title>Current publisher headline</title><link>https://publisher.example/news/1</link><pubDate>Sat, 12 Dec 2026 12:00:00 GMT</pubDate><category>Business</category></item></channel></rss>',
      { status: 200, headers: { 'Content-Type': 'application/rss+xml' } }
    );
  };

  try {
    for (const [publisher, expectedUrl] of [
      ['the-business-standard', 'https://www.tbsnews.net/bangladesh/rss.xml'],
      ['the-daily-star', 'https://www.thedailystar.net/news/rss.xml'],
      ['dhaka-tribune', 'https://www.dhakatribune.com/feed/']
    ]) {
      const response = await newsFn.handler({
        httpMethod: 'GET',
        queryStringParameters: { publisher, category: 'All', refresh: '1' }
      });
      const payload = JSON.parse(response.body);
      assert.equal(response.statusCode, 200);
      assert.equal(payload.status, 'ok');
      assert.equal(payload.articles[0].title, 'Current publisher headline');
      assert.equal(requestedUrls.at(-1), expectedUrl);
    }

    const worldFeed = await newsFn.handler({
      httpMethod: 'GET',
      queryStringParameters: { publisher: 'the-daily-star', category: 'World', refresh: '1' }
    });
    const worldPayload = JSON.parse(worldFeed.body);
    assert.equal(worldPayload.status, 'ok');
    assert.equal(worldPayload.articles[0].category, 'Business');
    assert.deepEqual(requestedUrls.slice(-2), [
      'https://www.thedailystar.net/world/rss.xml',
      'https://www.thedailystar.net/news/rss.xml'
    ]);
  } finally {
    global.fetch = originalFetch;
  }
});

test('Netlify news handler safely handles external-only publishers without inventing news', async () => {
  for (const pub of ['reuters', 'financial-times', 'the-economist']) {
    const res = await newsFn.handler({
      httpMethod: 'GET',
      queryStringParameters: { publisher: pub, category: 'All' }
    });
    assert.equal(res.statusCode, 200);
    const body = JSON.parse(res.body);
    assert.equal(body.status, 'unavailable');
    assert.equal(body.articles.length, 0);
    assert.ok(body.officialUrl.startsWith('https://'));
  }

  const badRes = await newsFn.handler({
    httpMethod: 'GET',
    queryStringParameters: { publisher: 'nonexistent-paper' }
  });
  assert.equal(badRes.statusCode, 400);
});

test('Health and AI evaluators handle missing keys gracefully', async () => {
  const savedGemini = process.env.GEMINI_API_KEY;
  const savedOpenAi = process.env.OPENAI_API_KEY;
  delete process.env.GEMINI_API_KEY;
  delete process.env.OPENAI_API_KEY;

  try {
    const hRes = await healthFn.handler({});
    assert.equal(hRes.statusCode, 200);
    const hBody = JSON.parse(hRes.body);
    assert.equal(hBody.ok, true);
    assert.equal(hBody.capabilities.aiConfigured, false);

    const wShort = await evalWritingFn.handler({
      httpMethod: 'POST',
      body: JSON.stringify({ essayText: 'Too short' })
    });
    assert.equal(wShort.statusCode, 400);

    const wUnconf = await evalWritingFn.handler({
      httpMethod: 'POST',
      body: JSON.stringify({ essayText: 'This is a sufficiently long test essay paragraph to test unconfigured response handling.' })
    });
    assert.equal(wUnconf.statusCode, 200);
    assert.equal(JSON.parse(wUnconf.body).status, 'unconfigured');

    const sUnconf = await evalSpeakingFn.handler({
      httpMethod: 'POST',
      body: JSON.stringify({ transcriptText: 'In my opinion, public libraries remain indispensable for communities.' })
    });
    assert.equal(sUnconf.statusCode, 200);
    assert.equal(JSON.parse(sUnconf.body).status, 'unconfigured');
  } finally {
    if (savedGemini !== undefined) process.env.GEMINI_API_KEY = savedGemini;
    if (savedOpenAi !== undefined) process.env.OPENAI_API_KEY = savedOpenAi;
  }
});

test('Scoring, answer normalization, word counting, and CSV escaping work accurately', () => {
  assert.equal(convertRawScoreToBand(11, 11, 'Academic Reading'), 9.0);
  assert.equal(convertRawScoreToBand(9, 11, 'Academic Reading'), 7.5);
  assert.equal(convertRawScoreToBand(0, 11, 'Academic Reading'), 0);
  assert.equal(convertRawScoreToBand(7, 8, 'General Training Reading'), 7.0);

  assert.equal(isAnswerCorrect('  Thermal Mass! ', ['thermal mass']), true);
  assert.equal(isAnswerCorrect('150 meters', ['150 metres', '150 meters']), true);
  assert.equal(isAnswerCorrect('wrong answer', ['thermal mass']), false);

  assert.equal(roundToHalfBand(6.74), 6.5);
  assert.equal(roundToHalfBand(6.76), 7.0);
  assert.equal(countWords('  This is a   five word   sentence. '), 6);
  assert.equal(csvEscape('hello, "world"'), '"hello, ""world"""');
});
