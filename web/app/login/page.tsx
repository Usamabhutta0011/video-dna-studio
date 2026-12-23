"use client";

import { useState } from "react";
import { supabaseBrowser } from "../../lib/supabase";

export default function Login() {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState("");

  async function sendMagicLink() {
    if (!email.includes("@")) {
      setStatus("Enter a valid email address.");
      return;
    }
    setStatus("Sending sign-in link…");
    const supabase = supabaseBrowser();
    const { error } = await supabase.auth.signInWithOtp({
      email,
      options: { emailRedirectTo: `${window.location.origin}/dashboard` },
    });
    setStatus(
      error
        ? `Could not send link: ${error.message}`
        : "Check your email — we sent you a sign-in link."
    );
  }

  return (
    <main style={{ maxWidth: 440, margin: "0 auto", padding: "64px 20px" }}>
      <h1>Sign in</h1>
      <p>No password needed. We email you a secure sign-in link.</p>
      <input
        type="email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        placeholder="you@example.com"
        style={{ width: "100%", padding: 12, margin: "16px 0", borderRadius: 8 }}
      />
      <button
        onClick={sendMagicLink}
        style={{
          width: "100%",
          padding: 12,
          borderRadius: 8,
          border: 0,
          background: "#f5c542",
          color: "#1a1400",
          fontWeight: 700,
          cursor: "pointer",
        }}
      >
        Email me a sign-in link
      </button>
      <p>{status}</p>
    </main>
  );
}
