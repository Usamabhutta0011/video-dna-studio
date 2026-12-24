"use client";

import { useState } from "react";
import { supabaseBrowser } from "../../lib/supabase";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [mode, setMode] = useState<"in" | "up">("in");
  const [status, setStatus] = useState("");

  async function submit() {
    if (!email.includes("@") || password.length < 6) {
      setStatus("Enter a valid email and a password of 6+ characters.");
      return;
    }
    const supabase = supabaseBrowser();
    setStatus(mode === "in" ? "Signing in…" : "Creating account…");
    const { error } =
      mode === "in"
        ? await supabase.auth.signInWithPassword({ email, password })
        : await supabase.auth.signUp({ email, password });
    if (error) {
      setStatus(error.message);
      return;
    }
    window.location.href = "/dashboard";
  }

  async function magicLink() {
    if (!email.includes("@")) {
      setStatus("Enter your email first.");
      return;
    }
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
    <main className="wrap" style={{ maxWidth: 480, paddingTop: 56 }}>
      <div className="card">
        <h1 style={{ marginTop: 0 }}>{mode === "in" ? "Sign in" : "Create account"}</h1>
        <p className="muted">Unlimited testing access is enabled during beta — no packages, no limits.</p>
        <input type="email" value={email} onChange={(e) => setEmail(e.target.value)}
          placeholder="you@example.com" style={{ margin: "10px 0" }} />
        <input type="password" value={password} onChange={(e) => setPassword(e.target.value)}
          placeholder="Password (6+ characters)" style={{ margin: "10px 0" }} />
        <button className="btn" onClick={submit} style={{ width: "100%", marginTop: 8 }}>
          {mode === "in" ? "Sign in" : "Create free account"}
        </button>
        <p className="muted" style={{ textAlign: "center" }}>
          {mode === "in" ? "New here? " : "Already have an account? "}
          <a href="#" onClick={(e) => { e.preventDefault(); setMode(mode === "in" ? "up" : "in"); }}>
            {mode === "in" ? "Create account" : "Sign in"}
          </a>
        </p>
        <button className="btn ghost" onClick={magicLink} style={{ width: "100%" }}>
          Email me a sign-in link instead
        </button>
        <p className="status">{status}</p>
      </div>
    </main>
  );
}
