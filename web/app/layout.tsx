import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: "Video DNA Studio — Turn any reference video into a reusable AI Skill",
  description:
    "Upload a reference video, extract its Visual DNA, and download a SKILL.md package for your AI agent.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body
        style={{
          margin: 0,
          fontFamily: "system-ui, -apple-system, Segoe UI, Roboto, sans-serif",
          background: "#0b1026",
          color: "#eef1ff",
          lineHeight: 1.6,
        }}
      >
        {children}
      </body>
    </html>
  );
}
