// Netlify Function: Health & Capability Check (never exposes secret values)

exports.handler = async () => {
  const aiProvider = process.env.GEMINI_API_KEY
    ? 'gemini'
    : process.env.OPENAI_API_KEY
      ? 'openai'
      : null;

  return {
    statusCode: 200,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store'
    },
    body: JSON.stringify({
      ok: true,
      timestamp: new Date().toISOString(),
      capabilities: {
        aiConfigured: Boolean(aiProvider),
        aiProvider,
        multimodalAudioConfigured: Boolean(process.env.GEMINI_API_KEY),
        nytApiConfigured: Boolean(process.env.NYT_API_KEY),
        guardianApiConfigured: Boolean(process.env.GUARDIAN_API_KEY),
        newsApiConfigured: Boolean(process.env.NEWSAPI_KEY)
      }
    })
  };
};
