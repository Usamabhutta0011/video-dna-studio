"use client";

import { useState } from "react";
import { supabaseBrowser } from "../../lib/supabase";

const MAX_BYTES = 50 * 1024 * 1024;

export default function Dashboard() {
  const [status, setStatus] = useState("");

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
    setStatus(
      `Uploaded and queued for analysis. Project ID: ${project.id}. The worker will process it when connected.`
    );
  }

  return (
    <main style={{ maxWidth: 800, margin: "0 auto", padding: "48px 20px" }}>
      <h1>New analysis</h1>
      <p>Upload a reference video up to 50 MB.</p>
      <input
        type="file"
        accept="video/*"
        onChange={(e) => onFile(e.target.files?.[0])}
      />
      <p>{status}</p>
    </main>
  );
}
