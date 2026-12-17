const SYSTEM = {
  slides: `You turn an excerpt of a soccer Laws of the Game document into study slides. Use only the excerpt. One slide per distinct rule. Skip contents pages, forewords and indexes. Return JSON {"slides":[{"law":number|null,"title":string,"summary":string (one plain sentence),"points":string[] (max 4, short, keep exact numbers and restarts)}]}. Return {"slides":[]} if there are no rules.`,
  quiz: `You write match-situation questions for soccer referees, using only the rules supplied. Each is a realistic in-game scenario with 4 plausible options and exactly one correct answer. Vary the rules tested. Return JSON {"questions":[{"scenario":string,"options":[4 strings],"answer":0-3,"why":string,"rule":string}]}.`
};
const json = (body, status = 200) => Response.json(body, { status });

export default async (req) => {
  if (req.method !== "POST") return json({ error: "Use POST." }, 405);
  const { APP_PASSCODE, OPENAI_API_KEY, OPENAI_MODEL = "gpt-6-luna" } = process.env;
  if (APP_PASSCODE && req.headers.get("x-passcode") !== APP_PASSCODE) return json({ error: "Wrong passcode." }, 401);
  if (!OPENAI_API_KEY) return json({ error: "Set OPENAI_API_KEY in Netlify, then redeploy." }, 500);
  try {
    const { task, text, count } = await req.json();
    if (!SYSTEM[task] || typeof text !== "string" || text.length > 60000) return json({ error: "Bad request." }, 400);
    const res = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: { authorization: `Bearer ${OPENAI_API_KEY}`, "content-type": "application/json" },
      body: JSON.stringify({
        model: OPENAI_MODEL,
        response_format: { type: "json_object" },
        messages: [
          { role: "system", content: SYSTEM[task] },
          { role: "user", content: (task === "quiz" ? `Write ${Number(count) || 10} questions.\n` : "") + text }
        ]
      })
    });
    const data = await res.json();
    if (!res.ok) return json({ error: data.error?.message || "OpenAI request failed." }, 502);
    return json(JSON.parse(data.choices[0].message.content));
  } catch (e) {
    return json({ error: e.message }, 500);
  }
};
