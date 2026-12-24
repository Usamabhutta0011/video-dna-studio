"use client";

import { useEffect, useState } from "react";
import { supabaseBrowser } from "../../lib/supabase";

const MAX_BYTES = 50 * 1024 * 1024;

export default function Dashboard() {
  const [status, setStatus] = useState("");
  const [projects, setProjects] = useState<any[]>([]);
  const [signedIn, setSignedIn] = useState<boolean | null>(null);
  const [lastSkill, setLastSkill] = useState<{ title: string; dna: any } | null>(null);
  const [progress, setProgress] = useState(0);
  const [drag, setDrag] = useState(false);

  async function loadProjects() {
    const supabase = supabaseBrowser();
    const { data: { user } } = await supabase.auth.getUser();
    setSignedIn(!!user);
    if (!user) return;
    const { data } = await supabase.from("projects").select("*").order("created_at", { ascending: false });
    setProjects(data ?? []);
  }
  useEffect(() => { loadProjects(); }, []);


  async function extractFrames(file: File): Promise<{ frames: string[]; meta: any }> {
    const url = URL.createObjectURL(file);
    const video = document.createElement("video");
    video.src = url; video.muted = true; video.playsInline = true;
    await new Promise((res, rej) => { video.onloadedmetadata = res; video.onerror = rej; });
    const meta = { duration: video.duration, width: video.videoWidth, height: video.videoHeight, name: file.name, sizeBytes: file.size };
    const frames: string[] = [];
    const canvas = document.createElement("canvas");
    const scale = Math.min(1, 320 / (video.videoWidth || 320));
    canvas.width = Math.round((video.videoWidth || 384) * scale);
    canvas.height = Math.round((video.videoHeight || 384) * scale);
    const ctx = canvas.getContext("2d")!;
    for (let i = 0; i < 6; i++) {
      video.currentTime = Math.min(video.duration - 0.1, (video.duration * (i + 0.5)) / 6);
      await new Promise((res) => { video.onseeked = res; });
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
      frames.push(canvas.toDataURL("image/jpeg", 0.6));
    }
    URL.revokeObjectURL(url);
    return { frames, meta };
  }

  function skillMarkdown(title: string, dna: any): string {
    const sec = (name: string, v: any) =>
      `## ${name}\n${Array.isArray(v) ? v.map((x) => `- ${x}`).join("\n") : v ?? "Unknown"}\n`;
    return `# SKILL — ${title}\n\nRecreate the visual style of the reference video. Follow every rule below.\n\n` +
      sec("Visual Style", dna.visual_style) + sec("Characters", dna.characters) +
      sec("Environment", dna.environment) + sec("Camera", dna.camera) +
      sec("Lighting", dna.lighting) + sec("Colours (hex)", dna.colors) +
      sec("Motion", dna.motion) + sec("Editing", dna.editing) +
      sec("Subtitles", dna.subtitles) + sec("Story", dna.story) +
      sec("Skill Rules (must follow)", dna.skill_rules) + sec("Unknowns", dna.unknowns);
  }

  function saveSkillFile(title: string, dna: any) {
    const blob = new Blob([skillMarkdown(title, dna)], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "SKILL.md";
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
  }

  async function downloadSkill(project: any) {
    if (lastSkill && lastSkill.title === project.title) { saveSkillFile(project.title, lastSkill.dna); return; }
    const supabase = supabaseBrowser();
    const { data, error } = await supabase.from("dna_results").select("dna").eq("project_id", project.id).order("created_at", { ascending: false }).limit(1).maybeSingle();
    if (error || !data) { setStatus(`Could not load DNA for this project${error ? `: ${error.message}` : ""}. Re-upload to retry.`); return; }
    saveSkillFile(project.title, data.dna);
  }

  async function onFile(file: File | undefined) {
    if (!file) return;
    const mb = (file.size / 1048576).toFixed(1);
    if (file.size > MAX_BYTES) {
      setStatus(`${file.name} is ${mb} MB — over the 50 MB limit.`);
      return;
    }
    const supabase = supabaseBrowser();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) {
      setStatus("Please sign in first — go to /login.");
      return;
    }
    const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_");
    const key = `${user.id}/${crypto.randomUUID()}-${safeName}`;
    setProgress(15); setStatus(`Uploading ${file.name} (${mb} MB)…`);
    const { error } = await supabase.storage
      .from("videos")
      .upload(key, file, { contentType: file.type || "video/mp4" });
    if (error) {
      setStatus(`Upload failed: ${error.message}`);
      return;
    }
    const { data: project, error: projectError } = await supabase
      .from("projects")
      .insert({
        user_id: user.id,
        title: file.name,
        status: "queued",
        source_key: key,
        source_size_bytes: file.size,
      })
      .select("id")
      .single();
    if (projectError) {
      setStatus(`Uploaded, but project save failed: ${projectError.message}`);
      return;
    }
    await supabase
      .from("jobs")
      .insert({ project_id: project.id, kind: "extract", status: "running" });
    await supabase.from("projects").update({ status: "processing" }).eq("id", project.id);
    setProgress(55); setStatus("Uploaded. Extracting frames and analysing Visual DNA…");
    loadProjects();
    try {
      const { frames, meta } = await extractFrames(file);
      const res = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ frames, meta }),
      });
      const out = await res.json().catch(() => ({ error: `Server error (${res.status}) — please retry` }));
      if (!res.ok) throw new Error(out.error || "Analysis failed");
      await supabase.from("dna_results").insert({ project_id: project.id, dna: out.dna });
      await supabase.from("projects").update({ status: "complete" }).eq("id", project.id);
      await supabase.from("jobs").update({ status: "complete" }).eq("project_id", project.id);
      setProgress(100); setLastSkill({ title: file.name, dna: out.dna });
      setStatus("Done. Your SKILL.md is ready — tap the button below to download.");
    } catch (e: any) {
      await supabase.from("projects").update({ status: "failed" }).eq("id", project.id);
      setProgress(0); setStatus(`Analysis failed: ${e.message}. Video is saved; try again.`);
    }
    loadProjects();
  }

  return (
    <main className="wrap" style={{ paddingTop: 32 }}>
      <h1>Dashboard {signedIn && <span className="badge">PRO · Unlimited</span>}</h1>
      {signedIn === false && (
        <div className="card">
          <h3>Sign in to analyse a video</h3>
          <p className="muted">Unlimited testing access is enabled during beta — no packages, no limits.</p>
          <a className="btn" href="/login">Sign in with email</a>
        </div>
      )}
      {signedIn && (<>
      <div className="card" style={{ marginTop: 16 }}>
        <h3>New analysis</h3>
        <p className="muted">Upload a reference video up to 50 MB. MP4, MOV or WebM.</p>
        <div className={drag ? "dropzone drag" : "dropzone"}
          onDragOver={(e) => { e.preventDefault(); setDrag(true); }}
          onDragLeave={() => setDrag(false)}
          onDrop={(e) => { e.preventDefault(); setDrag(false); onFile(e.dataTransfer.files?.[0]); }}>
          <p className="muted" style={{ marginTop: 0 }}>Drag &amp; drop your reference video here, or</p>
          <input type="file" accept="video/*" aria-label="Choose reference video" onChange={(e) => onFile(e.target.files?.[0])} />
        </div>
        {progress > 0 && progress < 100 && (
          <div className="progress" role="progressbar" aria-valuenow={progress} aria-valuemin={0} aria-valuemax={100}><i style={{ width: `${progress}%` }} /></div>
        )}
        <p className="status">{status}</p>
        {lastSkill && (
          <button className="btn" style={{ marginTop: 12 }} onClick={() => saveSkillFile(lastSkill.title, lastSkill.dna)}>
            Download SKILL.md
          </button>
        )}
      </div>
      <h2 style={{ marginTop: 36 }}>My projects</h2>
      {projects.length === 0 ? (
        <p className="muted">No projects yet — upload your first reference video above.</p>
      ) : (
        <div className="grid">
          {projects.map((p) => (
            <div className="card" key={p.id}>
              <h3>{p.title}</h3>
              <p className="muted">Status: <strong>{p.status}</strong><br />
              {p.source_size_bytes ? `${(p.source_size_bytes / 1048576).toFixed(1)} MB · ` : ""}
              {new Date(p.created_at).toLocaleString()}</p>
              {p.status === "complete" ? (
                <button className="btn" onClick={() => downloadSkill(p)}>Get MD Skill</button>
              ) : (
                <span className="muted">{p.status === "failed" ? "Analysis failed — re-upload to retry" : "Processing…"}</span>
              )}
            </div>
          ))}
        </div>
      )}
      </>)}
    </main>
  );
}
