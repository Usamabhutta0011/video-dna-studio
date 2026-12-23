"use client";

import { useState } from "react";

const MAX_BYTES = 50 * 1024 * 1024;

export default function Dashboard() {
  const [status, setStatus] = useState("");

  function onFile(file: File | undefined) {
    if (!file) return;
    const mb = (file.size / 1048576).toFixed(1);
    if (file.size > MAX_BYTES) {
      setStatus(`${file.name} is ${mb} MB — over the 50 MB limit.`);
      return;
    }
    // Next: request signed R2 upload URL from /api/uploads, PUT file directly
    // to storage, then create project + job rows in Supabase.
    setStatus(`${file.name} (${mb} MB) selected. Upload wiring in progress.`);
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
