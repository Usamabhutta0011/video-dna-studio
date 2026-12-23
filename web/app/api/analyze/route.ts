export const maxDuration = 60;

// Frames -> Visual DNA. Gemini (free tier) first, OpenAI fallback.
// Env: GEMINI_API_KEY and/or OPENAI_API_KEY (server-only).
const PROMPT =
  "Analyse these frames from a reference video in order. Return ONLY JSON with keys: " +
  "visual_style, characters, environment, camera, lighting, colors (hex list), " +
  "motion, editing, subtitles, story, skill_rules (array of concrete rules an AI agent " +
  "must follow to recreate this style), unknowns. Only state what frames establish; " +
  "put the rest in unknowns.";

async function gemini(frames: string[], meta: any) {
  const key = process.env.GEMINI_API_KEY;
  if (!key) return null;
  const parts: any[] = [{ text: `${PROMPT} Metadata: ${JSON.stringify(meta ?? {}).slice(0, 1500)}` }];
  for (const f of frames.slice(0, 6)) {
    const m = f.match(/^data:(.+?);base64,(.*)$/);
    if (m) parts.push({ inline_data: { mime_type: m[1], data: m[2] } });
  }
  const models = [process.env.GEMINI_MODEL, "gemini-flash-latest", "gemini-2.5-flash", "gemini-2.0-flash-001"].filter(Boolean) as string[];
  let res: Response | null = null;
  let lastErr = "";
  for (const model of models) {
    res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${key}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ parts }],
          generationConfig: { responseMimeType: "application/json" },
        }),
      }
    );
    if (res.ok) break;
    lastErr = `${model} ${res.status} ${(await res.text()).slice(0, 200)}`;
  }
  if (!res || !res.ok) throw new Error(`Gemini failed: ${lastErr}`);
  const data = await res.json();
  const text = data.candidates?.[0]?.content?.parts?.[0]?.text;
  return JSON.parse(text);
}

async function openai(frames: string[], meta: any) {
  const key = process.env.OPENAI_API_KEY;
  if (!key) return null;
  const content: any[] = [
    { type: "text", text: `${PROMPT} Metadata: ${JSON.stringify(meta ?? {}).slice(0, 1500)}` },
    ...frames.slice(0, 6).map((f) => ({ type: "image_url", image_url: { url: f } })),
  ];
  const res = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      model: process.env.OPENAI_MODEL || "gpt-4o-mini",
      messages: [{ role: "user", content }],
      response_format: { type: "json_object" },
    }),
  });
  if (!res.ok) throw new Error(`OpenAI failed (${res.status})`);
  const data = await res.json();
  return JSON.parse(data.choices[0].message.content);
}

export async function POST(request: Request) {
  const { frames, meta } = await request.json().catch(() => ({}));
  if (!Array.isArray(frames) || frames.length === 0) {
    return Response.json({ error: "frames required" }, { status: 400 });
  }
  const errors: string[] = [];
  for (const fn of [gemini, openai]) {
    try {
      const dna = await fn(frames, meta);
      if (dna) return Response.json({ dna });
    } catch (e: any) {
      errors.push(e.message);
    }
  }
  return Response.json(
    { error: errors.join("; ") || "AI not configured yet" },
    { status: 502 }
  );
}
