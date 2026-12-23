# Video DNA Studio

Turn any reference video into a reusable AI Skill.

Upload a reference video → extract its Visual DNA (style, characters, camera,
lighting, colour, editing, subtitles, audio, storytelling) → download a
SKILL.md package for Claude Code / Google Antigravity / other coding agents →
create original videos in that style.

## Status

Beta build in progress. Landing page live; app (auth, upload, worker pipeline,
billing) under construction.

## Architecture (locked)

- GitHub — code + auto-deploy
- Vercel — frontend + small API routes
- Cloudflare R2 — direct signed-URL video uploads (50 MB)
- Separate worker — FFmpeg/OpenCV/scene/audio/AI analysis (free-tier server
  first, paid VPS when scale demands)
- Postgres — users, projects, jobs

## Pricing

Free 2 projects/mo · Creator $9/20 · Pro $19/60

Built for faceless YouTube creators. Create original videos — style inspired,
never copied.

Analysis uses OPENAI_API_KEY (Vercel env, server-only).

Analysis prefers GEMINI_API_KEY (free tier), OpenAI fallback.
