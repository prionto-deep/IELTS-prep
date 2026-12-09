// Netlify Function: AI IELTS Speaking Evaluator
// Supports Gemini multimodal audio analysis when audioBase64 + GEMINI_API_KEY are available.
// Strictly refuses to pretend pronunciation can be scored from text transcription alone.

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

  const transcriptText = String(body.transcriptText || '').trim();
  const audioBase64 = body.audioBase64 ? String(body.audioBase64) : '';
  const audioMimeType = body.audioMimeType ? String(body.audioMimeType) : 'audio/webm';

  if (!transcriptText && !audioBase64) {
    return {
      statusCode: 400,
      headers,
      body: JSON.stringify({
        error: 'Provide an audio recording or spoken response notes/transcript to evaluate.'
      })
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
          'AI Speaking Evaluator requires GEMINI_API_KEY (recommended for audio pronunciation analysis) or OPENAI_API_KEY in Netlify Environment Variables.'
      })
    };
  }

  const canEvaluateAudio = Boolean(hasGemini && audioBase64);

  const instruction = `You are an IELTS Speaking practice coach providing UNOFFICIAL feedback.
Part: ${body.part || 'Part 2'}
Topic / Prompt: ${body.promptText || ''}
${transcriptText ? `Candidate Transcript / Notes:\n${transcriptText}` : 'Candidate submitted an audio recording.'}

Return ONLY valid JSON:
{
  "fluencyCoherence": { "estimatedBand": 6.5, "feedback": "string" },
  "lexicalResource": { "estimatedBand": 6.5, "feedback": "string" },
  "grammaticalRange": { "estimatedBand": 6.5, "feedback": "string" },
  "pronunciation": {
    "evaluated": ${canEvaluateAudio},
    "estimatedBand": ${canEvaluateAudio ? '6.5' : 'null'},
    "feedback": "${
      canEvaluateAudio
        ? 'Comment specifically on clarity, word stress, intonation, and connected speech heard in the audio.'
        : 'Pronunciation cannot be evaluated accurately from text alone; submit an audio recording with multimodal audio enabled.'
    }"
  },
  "overallEstimatedBand": 6.5,
  "actionableAdvice": ["Tip 1", "Tip 2", "Tip 3"]
}`;

  try {
    let feedback;

    if (hasGemini) {
      const apiKey = process.env.GEMINI_API_KEY;
      const model = process.env.GEMINI_MODEL || 'gemini-2.5-flash';
      const parts = [{ text: instruction }];
      if (canEvaluateAudio) {
        parts.push({
          inlineData: {
            mimeType: audioMimeType,
            data: audioBase64
          }
        });
      }

      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [{ parts }],
            generationConfig: { temperature: 0.3, responseMimeType: 'application/json' }
          })
        }
      );

      if (!res.ok) {
        const err = await res.text();
        throw new Error(`Gemini API error (${res.status}): ${err.slice(0, 200)}`);
      }
      const data = await res.json();
      feedback = JSON.parse(data?.candidates?.[0]?.content?.parts?.[0]?.text || '{}');
    } else {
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
          messages: [{ role: 'user', content: instruction }]
        })
      });
      if (!res.ok) {
        const err = await res.text();
        throw new Error(`OpenAI API error (${res.status}): ${err.slice(0, 200)}`);
      }
      const data = await res.json();
      feedback = JSON.parse(data?.choices?.[0]?.message?.content || '{}');
    }

    // Enforce truthfulness invariant: never report pronunciation band if no audio was analyzed
    if (!canEvaluateAudio && feedback?.pronunciation) {
      feedback.pronunciation.evaluated = false;
      feedback.pronunciation.estimatedBand = null;
      feedback.pronunciation.feedback =
        'Not evaluated — pronunciation cannot be evaluated accurately from text transcription alone.';
    }

    return {
      statusCode: 200,
      headers,
      body: JSON.stringify({
        status: 'ok',
        audioAnalyzed: canEvaluateAudio,
        disclaimer: 'Unofficial AI speaking practice feedback only — not an official IELTS test result.',
        feedback
      })
    };
  } catch (err) {
    return {
      statusCode: 502,
      headers,
      body: JSON.stringify({
        status: 'error',
        error: `Speaking evaluation failed: ${err.message}`
      })
    };
  }
};
