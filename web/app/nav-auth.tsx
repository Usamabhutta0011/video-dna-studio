"use client";

import { useEffect, useState } from "react";
import { supabaseBrowser } from "../lib/supabase";

export default function NavAuth() {
  const [email, setEmail] = useState<string | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const supabase = supabaseBrowser();
    supabase.auth.getUser().then(({ data }) => {
      setEmail(data.user?.email ?? null);
      setReady(true);
    });
    const { data: sub } = supabase.auth.onAuthStateChange((_e, session) => {
      setEmail(session?.user?.email ?? null);
      setReady(true);
    });
    return () => sub.subscription.unsubscribe();
  }, []);

  async function signOut() {
    await supabaseBrowser().auth.signOut();
    window.location.href = "/";
  }

  if (!ready) return <span className="navlinks" />;
  if (!email)
    return (
      <span className="navlinks">
        <a href="/dashboard">Dashboard</a>
        <a className="btn" href="/login">Sign in</a>
      </span>
    );
  return (
    <span className="navlinks">
      <a href="/dashboard">Dashboard</a>
      <span className="muted" style={{ fontSize: 14 }}>{email}</span>
      <button className="btn ghost" onClick={signOut} style={{ padding: "10px 18px" }}>
        Sign out
      </button>
    </span>
  );
}
