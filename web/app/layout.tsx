import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";

export const metadata: Metadata = {
  title: "Video DNA Studio — Turn any reference video into a reusable AI Skill",
  description:
    "Upload a reference video, extract its Visual DNA, and download a SKILL.md package for your AI agent.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>
        <div className="wrap">
          <nav className="nav">
            <a className="logo" href="/">Video <span>DNA</span> Studio</a>
            <span>
              <a href="/dashboard" style={{ marginRight: 18 }}>Dashboard</a>
              <a className="btn" href="/login">Sign in</a>
            </span>
          </nav>
        </div>
        {children}
        <footer>
          <div className="wrap">Video DNA Studio — reference video in, reusable AI Skill out.</div>
        </footer>
      </body>
    </html>
  );
}
