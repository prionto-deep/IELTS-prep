// Netlify Function: AI IELTS Writing Evaluator
// Uses GEMINI_API_KEY or OPENAI_API_KEY stored securely in Netlify environment variables.
// Gracefully handles missing API credentials without fabricating AI scores.

function buildWritingRubricPrompt({ moduleName, promptTitle, promptText, essayText }) {
  return `You are an experienced IELTS Writing trainer giving UNOFFICIAL practice feedback.
Evaluate the student's response below for "${moduleName}" (${promptTitle}).
Task prompt:
${promptText}

Student submission:
${essayText}

Return ONLY valid JSON matching this exact schema:
{
  "taskResponseBand": 6.5,
  "coherenceCohesionBand": 6.5,
  "lexicalResourceBand": 6.5,
  "grammaticalRangeBand": 6.5,
  "overallEstimatedBand": 6.5,
  "coherenceFeedback": "2-3 concise sentences on paragraph structure and linking.",
  "weaknesses": ["Point 1", "Point 2", "Point 3"],
  "grammarCorrections": [
    { "original": "excerpt from essay", "corrected": "fixed version", "reason": "brief rule" }
  ],
  "vocabularySuggestions": [
    { "original": "simple word/phrase", "upgrade": "more precise academic alternative", "context": "short example" }
  ],
  "exampleImprovedSentences": [
    "Rewritten high-band sentence version based on the student's ideas."
  ],
  "suggestions": ["Actionable step 1", "Actionable step 2"]
}
Use standard IELTS half-band increments (e.g., 5.0, 5.5, 6.0, 6.5, 7.0, 7.5, 8.0, 8.5).`;
}

async function callGemini(promptText) {
  const apiKey = process.env.GEMINI_API_KEY;
  const model = process.env.GEMINI_MODEL || 'gemini-2.5-flash';
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`;

  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: [{ parts: [{ text: promptText }] }],
      generationConfig: {
        temperature: 0.3,
        responseMimeType: 'application/json'
      }
    })
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Gemini API error (${res.status}): ${errText.slice(0, 200)}`);
  }
  const data = await res.json();
  const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!rawText) throw new Error('Empty response from Gemini API.');
  return JSON.parse(rawText);
}

async function callOpenAI(promptText) {
  const apiKey = process.env.OPENAI_API_KEY;
  const model = process.env.OPENAI_MODEL || 'gpt-4o-mini';

  const res = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`
    },
    body: JSON.stringify({
      model,
      temperature: 0.3,
      response_format: { type: 'json_object' },
      messages: [
        { role: 'system', content: 'You are a helpful IELTS Writing trainer returning strict JSON.' },
        { role: 'user', content: promptText }
      ]
    })
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`OpenAI API error (${res.status}): ${errText.slice(0, 200)}`);
  }
  const data = await res.json();
  const rawText = data?.choices?.[0]?.message?.content;
  if (!rawText) throw new Error('Empty response from OpenAI API.');
  return JSON.parse(rawText);
}

exports.handler = async (event) => {
  const headers = {
    'Content-Type': 'application/json; charset=utf-8',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Access-Control-Allow-Methods': 'POST, OPTIONS'
  };

  if (event.httpMethod === 'OPTIONS') {
    return { statusCode: 204, headers, body: '' };
  }

  if (event.httpMethod !== 'POST') {
    return { statusCode: 405, headers, body: JSON.stringify({ error: 'Method not allowed' }) };
  }

  let body;
  try {
    body = JSON.parse(event.body || '{}');
  } catch {
    return { statusCode: 400, headers, body: JSON.stringify({ error: 'Invalid JSON payload' }) };
  }

  const essayText = String(body.essayText || '').trim();
  if (essayText.length < 30) {
    return {
      statusCode: 400,
      headers,
      body: JSON.stringify({ error: 'Please write at least 30 characters before requesting evaluation.' })
    };
  }

  const hasGemini = Boolean(process.env.GEMINI_API_KEY);
  const hasOpenAI = Boolean(process.env.OPENAI_API_KEY);

  if (!hasGemini && !hasOpenAI) {
    return {
      statusCode: 200,
      headers,
      body: JSON.stringify({
        status: 'unconfigured',
        message:
          'AI Writing Evaluation is not configured yet. Set GEMINI_API_KEY or OPENAI_API_KEY in Netlify Environment Variables (or local .env) to enable AI feedback.'
      })
    };
  }

  try {
    const prompt = buildWritingRubricPrompt({
      moduleName: body.moduleName || 'Writing Task 2',
      promptTitle: body.promptTitle || 'IELTS Task',
      promptText: body.promptText || '',
      essayText
    });

    const feedback = hasGemini ? await callGemini(prompt) : await callOpenAI(prompt);

    return {
      statusCode: 200,
      headers,
      body: JSON.stringify({
        status: 'ok',
        provider: hasGemini ? 'gemini' : 'openai',
        disclaimer: 'Unofficial AI practice feedback only — never an official IELTS band guarantee.',
        feedback
      })
    };
  } catch (err) {
    return {
      statusCode: 502,
      headers,
      body: JSON.stringify({
        status: 'error',
        error: `AI evaluation request failed: ${err.message}`
      })
    };
  }
};
