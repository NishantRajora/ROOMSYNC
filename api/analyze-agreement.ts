declare const process: { env: Record<string, string | undefined> };

const SYSTEM_PROMPT = `Analyze the supplied residential tenancy agreement for unfair or risky clauses. This is informational screening, not legal advice.
Return only JSON with this shape:
{
  "overallRiskScore": 0,
  "riskCategory": "Low Risk",
  "summaryNote": "Two concise sentences.",
  "depositSafetyRating": "Informational screening only",
  "clauses": [{
    "id": "clause-1",
    "title": "Short title",
    "originalClause": "Exact short excerpt",
    "clauseType": "deposit",
    "riskLevel": "medium",
    "plainExplanation": "One concise sentence.",
    "fairerSuggestion": "Balanced alternative wording.",
    "isFlagged": true
  }]
}
Use only clause types deposit, lockin, notice, escalation, entry, maintenance, arbitrary; risk levels low, medium, high; risk categories Low Risk, Moderate Concern, Severe Predatory Clauses. Do not treat absence of detected problems as proof a contract is safe.`;

const jsonResponse = (status: number, body: Record<string, unknown>) =>
  new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json',
      'Cache-Control': 'no-store',
    },
  });

export default async function handler(request: Request): Promise<Response> {
  if (request.method !== 'POST') return jsonResponse(405, { error: 'Method not allowed.' });

  const supabaseUrl = process.env.SUPABASE_URL;
  const supabaseAnonKey = process.env.SUPABASE_ANON_KEY;
  const groqApiKey = process.env.GROQ_API_KEY;
  if (!supabaseUrl || !supabaseAnonKey || !groqApiKey) {
    return jsonResponse(503, { error: 'Secure analysis is unavailable.' });
  }

  const token = request.headers.get('authorization')?.replace(/^Bearer\s+/i, '');
  if (!token) return jsonResponse(401, { error: 'Sign in to use AI analysis.' });

  const authResponse = await fetch(`${supabaseUrl.replace(/\/+$/, '')}/auth/v1/user`, {
    headers: {
      apikey: supabaseAnonKey,
      Authorization: `Bearer ${token}`,
    },
  });
  if (!authResponse.ok) return jsonResponse(401, { error: 'Your session is invalid or expired.' });

  let contractText: unknown;
  try {
    ({ contractText } = await request.json());
  } catch {
    return jsonResponse(400, { error: 'Invalid request body.' });
  }
  if (typeof contractText !== 'string' || !contractText.trim() || contractText.length > 100_000) {
    return jsonResponse(400, { error: 'Contract text must contain 1–100,000 characters.' });
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 30_000);
  try {
    const aiResponse = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${groqApiKey}`,
      },
      body: JSON.stringify({
        model: process.env.GROQ_MODEL || 'openai/gpt-oss-20b',
        messages: [
          { role: 'system', content: SYSTEM_PROMPT },
          { role: 'user', content: contractText },
        ],
        response_format: { type: 'json_object' },
        temperature: 0.1,
      }),
      signal: controller.signal,
    });
    if (!aiResponse.ok) return jsonResponse(502, { error: 'AI analysis service returned an error.' });

    const payload = await aiResponse.json();
    const content = payload.choices?.[0]?.message?.content;
    if (typeof content !== 'string') return jsonResponse(502, { error: 'AI analysis returned no result.' });
    const cleaned = content.trim().replace(/^```(?:json)?\s*/, '').replace(/\s*```$/, '');
    const result = JSON.parse(cleaned);
    if (!result || typeof result !== 'object' || Array.isArray(result)) {
      return jsonResponse(502, { error: 'AI analysis returned an invalid result.' });
    }
    return jsonResponse(200, { result });
  } catch {
    return jsonResponse(502, { error: 'AI analysis is temporarily unavailable.' });
  } finally {
    clearTimeout(timeout);
  }
}
