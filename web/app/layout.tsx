import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";
import NavAuth from "./nav-auth";

const SITE = "https://video-dna-studio-gold.vercel.app";
export const metadata: Metadata = {
  metadataBase: new URL(SITE),
  title: { default: "Video DNA Studio — Turn Any Reference Video Into a Reusable AI Skill", template: "%s | Video DNA Studio" },
  description: "Upload a reference video, extract its Visual DNA — characters, camera, lighting, colours, motion, editing and subtitles — and download a SKILL.md package your AI agent can follow to make original videos in that style.",
  keywords: ["video style extractor","visual DNA","SKILL.md generator","AI video style","faceless YouTube","reference video analysis","Claude Code skill","AI agent skill"],
  alternates: { canonical: "/" },
  openGraph: {
    type: "website", siteName: "Video DNA Studio", url: SITE,
    title: "Video DNA Studio — Reference Video In, Reusable AI Skill Out",
    description: "Extract the Visual DNA of any reference video and generate a SKILL.md package for Claude Code, Antigravity or ChatGPT.",
    images: [{ url: "/showcase/anubis-temple.jpg", width: 720, height: 1280, alt: "Blocky 3D Anubis temple scene made with an extracted Skill" }],
  },
  twitter: { card: "summary_large_image", title: "Video DNA Studio", description: "Turn any reference video into a reusable AI Skill.", images: ["/showcase/bakery-night.jpg"] },
  robots: { index: true, follow: true },
};

const jsonLd = {
  "@context": "https://schema.org", "@type": "SoftwareApplication",
  name: "Video DNA Studio", applicationCategory: "MultimediaApplication", operatingSystem: "Web",
  url: SITE, description: metadata.description,
  offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
        <a className="skip" href="#main">Skip to content</a>
        <div className="wrap">
          <nav className="nav" aria-label="Main">
            <a className="logo" href="/">Video <span>DNA</span> Studio</a>
            <NavAuth />
          </nav>
        </div>
        <div id="main">{children}</div>
        <footer>
          <div className="wrap">
            Video DNA Studio — reference video in, reusable AI Skill out.
            <nav aria-label="Footer" style={{ marginTop: 10, display: "flex", gap: 18, flexWrap: "wrap" }}>
              <a href="/dashboard">Dashboard</a><a href="/login">Sign in</a><a href="/#showcase">Showcase</a>
            </nav>
          </div>
        </footer>
      </body>
    </html>
  );
}
