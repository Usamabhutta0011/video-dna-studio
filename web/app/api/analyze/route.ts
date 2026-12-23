export const maxDuration = 60;

// Receives extracted frames (data URLs) + metadata from the browser,
// asks OpenAI vision for Visual DNA, returns dna JSON.
// Env: OPENAI_API_KEY (server-only), OPENAI_MODEL optional.
export async function POST(request: Request) {
  const key = process.env.OPENAI_API_KEY;
  if (!key) {
    return Response.json(
      { error: "AI not configured yet (OPENAI_API_KEY missing)", code: "AI_NOT_CONFIGURED" },
      { status: 503 }
    );
  }
  const { frames, meta } = await request.json().catch(() => ({}));
  if (!Array.isArray(frames) || frames.length === 0) {
    return Response.json({ error: "frames required" }, { status: 400 });
  }
  const content: any[] = [
    {
      type: "text",
      text:
        "Analyse these frames from a reference video in order. Return JSON with keys: " +
        "visual_style, characters, environment, camera, lighting, colors (hex list), " +
        "motion, editing, subtitles, story, skill_rules (array of concrete rules an AI agent " +
        "must follow to recreate this style), unknowns. Only state what frames establish; " +
        `put the rest in unknowns. Metadata: ${JSON.stringify(meta ?? {}).slice(0, 1500)}`,
    },
    ...frames.slice(0, 6).map((f: string) => ({
      type: "image_url",
      image_url: { url: f },
    })),
  ];
  const res = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${key}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: process.env.OPENAI_MODEL || "gpt-4o-mini",
      messages: [{ role: "user", content }],
      response_format: { type: "json_object" },
    }),
  });
  if (!res.ok) {
    return Response.json(
      { error: `AI request failed (${res.status})` },
      { status: 502 }
    );
  }
  const data = await res.json();
  try {
    const dna = JSON.parse(data.choices[0].message.content);
    return Response.json({ dna });
  } catch {
    return Response.json({ error: "AI returned invalid JSON" }, { status: 502 });
  }
}
