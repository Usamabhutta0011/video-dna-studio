"use client";

import { useEffect, useState } from "react";
import { supabaseBrowser } from "../../lib/supabase";

const MAX_BYTES = 50 * 1024 * 1024;

export default function Dashboard() {
  const [status, setStatus] = useState("");
  const [projects, setProjects] = useState<any[]>([]);
  const [signedIn, setSignedIn] = useState<boolean | null>(null);

  async function loadProjects() {
    const supabase = supabaseBrowser();
    const { data: { user } } = await supabase.auth.getUser();
    setSignedIn(!!user);
    if (!user) return;
    const { data } = await supabase.from("projects").select("*").order("created_at", { ascending: false });
    setProjects(data ?? []);
  }
  useEffect(() => { loadProjects(); }, []);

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
    setStatus(`Uploading ${file.name} (${mb} MB)…`);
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
      .insert({ project_id: project.id, kind: "extract", status: "queued" });
    setStatus(`Uploaded and queued for analysis. Project ID: ${project.id}.`);
    loadProjects();
  }

  return (
    <main className="wrap" style={{ paddingTop: 32 }}>
      <h1>Dashboard</h1>
      {signedIn === false && (
        <div className="card">
          <h3>Sign in to analyse a video</h3>
          <p className="muted">Free plan includes 2 projects a month.</p>
          <a className="btn" href="/login">Sign in with email</a>
        </div>
      )}
      <div className="card" style={{ marginTop: 16 }}>
        <h3>New analysis</h3>
        <p className="muted">Upload a reference video up to 50 MB. MP4, MOV or WebM.</p>
        <input type="file" accept="video/*" onChange={(e) => onFile(e.target.files?.[0])} />
        <p className="status">{status}</p>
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
            </div>
          ))}
        </div>
      )}
    </main>
  );
}
