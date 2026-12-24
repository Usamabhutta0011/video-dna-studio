"use client";
import { useEffect, useState } from "react";

const slides = [
  {
    src: "/showcase/bakery-night.jpg",
    title: "Blocky 3D story scenes",
    text: "Warm interior light against a deep-blue night street, expressive blocky characters, bold yellow outlined captions — extracted from a reference video, recreated as original scenes.",
    chips: ["Blocky low-poly 3D", "Night palette", "Yellow captions"],
  },
  {
    src: "/showcase/anubis-temple.jpg",
    title: "Cinematic world-building",
    text: "Monumental black-and-gold guardian, moonlit desert city, torch-lit temples — the same Skill rules scale from a bakery interior to an ancient Egyptian epic.",
    chips: ["Black & gold", "Moonlit epic", "Isometric world"],
  },
];

export default function Showcase() {
  const [i, setI] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setI((v) => (v + 1) % slides.length), 4500);
    return () => clearInterval(t);
  }, []);
  const s = slides[i];
  return (
    <section className="showcase" id="showcase">
      <h2>Made with extracted Skills</h2>
      <p className="muted">Real output from Skills generated here. Give a reference video, get visuals like these.</p>
      <div className="carousel">
        <img key={s.src} src={s.src} alt={s.title} className="carousel-img" />
        <div className="carousel-caption">
          <h3>{s.title}</h3>
          <p>{s.text}</p>
          <div className="chips">
            {s.chips.map((c) => <span className="chip" key={c}>{c}</span>)}
          </div>
        </div>
        <button className="carousel-btn prev" aria-label="Previous" onClick={() => setI((i - 1 + slides.length) % slides.length)}>‹</button>
        <button className="carousel-btn next" aria-label="Next" onClick={() => setI((i + 1) % slides.length)}>›</button>
        <div className="carousel-dots">
          {slides.map((_, d) => (
            <button key={d} aria-label={`Slide ${d + 1}`} className={d === i ? "dot on" : "dot"} onClick={() => setI(d)} />
          ))}
        </div>
      </div>
    </section>
  );
}
