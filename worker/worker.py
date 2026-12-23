#!/usr/bin/env python3
"""Video DNA Studio worker (beta): runs on GitHub Actions schedule.

Polls Supabase `jobs` for queued extract jobs, downloads the video from
Supabase Storage, probes it with ffprobe, extracts frames with ffmpeg,
optionally asks OpenAI vision for Visual DNA (if OPENAI_API_KEY set),
stores dna_results and marks the project complete/failed.

Env: SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, OPENAI_API_KEY (optional)
"""
import base64
import json
import os
import subprocess
import sys
import tempfile
import urllib.request

SUPABASE_URL = os.environ["SUPABASE_URL"].rstrip("/")
SERVICE_KEY = os.environ["SUPABASE_SERVICE_ROLE_KEY"]
OPENAI_KEY = os.environ.get("OPENAI_API_KEY", "")


def req(method, path, body=None, headers=None):
    data = json.dumps(body).encode() if body is not None else None
    r = urllib.request.Request(
        f"{SUPABASE_URL}{path}",
        data=data,
        method=method,
        headers={
            "apikey": SERVICE_KEY,
            "Authorization": f"Bearer {SERVICE_KEY}",
            "Content-Type": "application/json",
            **(headers or {}),
        },
    )
    with urllib.request.urlopen(r, timeout=120) as resp:
        raw = resp.read()
        return json.loads(raw) if raw else None


def patch(table, row_id, body):
    req("PATCH", f"/rest/v1/{table}?id=eq.{row_id}", body,
        {"Prefer": "return=minimal"})


def probe(path):
    out = subprocess.run(
        ["ffprobe", "-v", "quiet", "-print_format", "json",
         "-show_format", "-show_streams", path],
        capture_output=True, text=True, check=True,
    )
    return json.loads(out.stdout)


def extract_frames(path, workdir, count=6):
    frames = []
    for i in range(count):
        fp = os.path.join(workdir, f"frame_{i}.jpg")
        subprocess.run(
            ["ffmpeg", "-y", "-v", "error", "-i", path,
             "-vf", f"select='eq(n\\,{i * 30})',scale=384:-1",
             "-frames:v", "1", fp],
            capture_output=True,
        )
        if os.path.exists(fp) and os.path.getsize(fp) > 0:
            frames.append(fp)
    return frames


def openai_dna(frames, meta):
    content = [{
        "type": "text",
        "text": (
            "Analyse these frames from a reference video. Return JSON with keys: "
            "visual_style, characters, environment, camera, lighting, colors "
            "(hex list), motion, editing, subtitles, story, unknowns. "
            "Only state what the frames establish; put the rest in unknowns. "
            f"Metadata: {json.dumps(meta)[:2000]}"
        ),
    }]
    for fp in frames[:6]:
        b64 = base64.b64encode(open(fp, "rb").read()).decode()
        content.append({
            "type": "image_url",
            "image_url": {"url": f"data:image/jpeg;base64,{b64}"},
        })
    r = urllib.request.Request(
        "https://api.openai.com/v1/chat/completions",
        data=json.dumps({
            "model": os.environ.get("OPENAI_MODEL", "gpt-4o-mini"),
            "messages": [{"role": "user", "content": content}],
            "response_format": {"type": "json_object"},
        }).encode(),
        headers={
            "Authorization": f"Bearer {OPENAI_KEY}",
            "Content-Type": "application/json",
        },
    )
    with urllib.request.urlopen(r, timeout=300) as resp:
        data = json.loads(resp.read())
    return json.loads(data["choices"][0]["message"]["content"])


def process(job):
    project = req("GET", f"/rest/v1/projects?id=eq.{job['project_id']}&select=*")[0]
    patch("jobs", job["id"], {"status": "running"})
    patch("projects", project["id"], {"status": "processing"})
    with tempfile.TemporaryDirectory() as td:
        video = os.path.join(td, "video.mp4")
        url = f"{SUPABASE_URL}/storage/v1/object/videos/{project['source_key']}"
        r = urllib.request.Request(
            url, headers={"Authorization": f"Bearer {SERVICE_KEY}"})
        with urllib.request.urlopen(r, timeout=300) as resp, open(video, "wb") as f:
            f.write(resp.read())
        meta = probe(video)
        frames = extract_frames(video, td)
        if OPENAI_KEY and frames:
            dna = openai_dna(frames, meta)
            dna["_source"] = "openai-vision"
        else:
            dna = {"_source": "measured-only",
                   "unknowns": ["AI analysis not configured on worker"]}
        dna["_metadata"] = meta
        req("POST", "/rest/v1/dna_results",
            {"project_id": project["id"], "dna": dna},
            {"Prefer": "return=minimal"})
    patch("jobs", job["id"], {"status": "complete"})
    patch("projects", project["id"], {"status": "complete"})


def main():
    jobs = req("GET", "/rest/v1/jobs?status=eq.queued&order=created_at&limit=3")
    print(f"queued jobs: {len(jobs)}")
    for job in jobs:
        try:
            process(job)
            print(f"job {job['id']} complete")
        except Exception as e:  # noqa: BLE001
            print(f"job {job['id']} failed: {e}", file=sys.stderr)
            patch("jobs", job["id"], {"status": "failed", "error": str(e)[:500]})
            patch("projects", job["project_id"], {"status": "failed"})


if __name__ == "__main__":
    main()
