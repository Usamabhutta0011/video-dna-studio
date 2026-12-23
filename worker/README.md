# Worker (separate service — never runs on Vercel)

Responsibilities:
1. Poll `jobs` (or Redis queue) for queued work.
2. Download original video from Cloudflare R2.
3. FFprobe metadata, FFmpeg frame extraction (max 19 frames, downscaled),
   PySceneDetect scene cuts, audio peaks/loudness (clamped 0–1, dB kept).
4. AI vision analysis on max 6 representative frames (~384px), retry with 4,
   else clearly-labelled measured-only DNA fallback.
5. Generate Skill package (SKILL.md standalone + JSON rule files +
   ASSUMPTIONS.md), validate (pass/warn/fail), upload ZIP to R2.
6. Update project status at every step; failures state what was saved.

Runtime: Python 3.12, FFmpeg, OpenCV. Host: free-tier ARM server first
(Oracle Always Free), paid VPS when scale demands. Secrets via environment
variables only — never in code or chat.

Status: skeleton. Pipeline port from the Muse space implementation next.
