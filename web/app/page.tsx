import Showcase from "./showcase";
export default function Home() {
  return (
    <main className="wrap">
      <section className="hero">
        <span className="badge">For faceless YouTube creators</span>
        <h1>Turn any reference video into a reusable <em>AI Skill</em></h1>
        <p>
          Upload a video whose style you love. Video DNA Studio extracts its
          Visual DNA — characters, camera, lighting, colours, motion, editing
          and subtitles — and generates a SKILL.md package your AI agent can
          follow to make original videos in that style.
        </p>
        <a className="btn" href="/dashboard">Analyse a video</a>{" "}
        <a className="btn ghost" href="/dashboard">Open dashboard</a>
        <div className="mock">
          <div className="bar"><i /><i /><i /></div>
          <p className="muted" style={{ marginTop: 0 }}>Extracted Visual DNA</p>
          <div className="chips">
            <span className="chip">Blocky low-poly 3D</span>
            <span className="chip">Champagne gold palette</span>
            <span className="chip">Gold guardian character</span>
            <span className="chip">Slow push-in camera</span>
            <span className="chip">Yellow outlined captions</span>
            <span className="chip">Pastel dawn finale</span>
          </div>
          <div className="swatches">
            <div className="sw" style={{ background: "#14110c" }} />
            <div className="sw" style={{ background: "#d4af37" }} />
            <div className="sw" style={{ background: "#ff7a45" }} />
            <div className="sw" style={{ background: "#faf6ec" }} />
            <div className="sw" style={{ background: "#7a6a4a" }} />
          </div>
        </div>
      </section>

      <Showcase />
      <div className="marquee"><div className="marquee-track"><span className="chip">Visual DNA</span><span className="chip">Camera Moves</span><span className="chip">Colour Palette</span><span className="chip">Character Rules</span><span className="chip">Subtitle Style</span><span className="chip">Editing Rhythm</span><span className="chip">Lighting Design</span><span className="chip">Story Beats</span><span className="chip">Visual DNA</span><span className="chip">Camera Moves</span><span className="chip">Colour Palette</span><span className="chip">Character Rules</span><span className="chip">Subtitle Style</span><span className="chip">Editing Rhythm</span><span className="chip">Lighting Design</span><span className="chip">Story Beats</span></div></div>
      <section className="stats">
        <div className="stat"><b>13</b><span className="muted">analysis engines</span></div>
        <div className="stat"><b>50 MB</b><span className="muted">max video size</span></div>
        <div className="stat"><b>12</b><span className="muted">files per Skill package</span></div>
        <div className="stat"><b>$0</b><span className="muted">to start</span></div>
      </section>
      <section className="grid">
        <div className="card"><div className="num">Step 01</div><h3>Upload</h3><p className="muted">Drop a reference video up to 50 MB. It stays private to your account.</p></div>
        <div className="card"><div className="num">Step 02</div><h3>Extract DNA</h3><p className="muted">Frames, scenes, audio and subtitles are measured, then AI reads the visual style.</p></div>
        <div className="card"><div className="num">Step 03</div><h3>Download Skill</h3><p className="muted">Get a SKILL.md package for Claude Code, Antigravity or ChatGPT — standalone, ready to run.</p></div>
      </section>

      <section>
        <h2>What gets extracted</h2>
        <div className="grid">
          <div className="card"><h3>Visual style</h3><p className="muted">Rendering type, line work, shading, texture and exact colour palette with hex codes.</p></div>
          <div className="card"><h3>Characters &amp; world</h3><p className="muted">Character design rules, environments, props and recurring motifs.</p></div>
          <div className="card"><h3>Camera &amp; editing</h3><p className="muted">Shot types, movement, pacing, cuts, transitions and title moments.</p></div>
          <div className="card"><h3>Subtitles &amp; audio</h3><p className="muted">Caption style and position, loudness, music and voice notes.</p></div>
        </div>
      </section>
            <section>
        <h2>Frequently asked questions</h2>
        <div className="grid">
          <div className="card"><h3>What is Visual DNA?</h3><p className="muted">The measurable style of a video: character design, environments, camera moves, lighting, exact colours, motion, editing rhythm and subtitle style.</p></div>
          <div className="card"><h3>What do I download?</h3><p className="muted">A standalone SKILL.md with concrete rules an AI agent follows to recreate the style with original scenes — for Claude Code, Antigravity or ChatGPT.</p></div>
          <div className="card"><h3>Who is it for?</h3><p className="muted">Faceless YouTube creators who found a style that works and want to produce in it consistently, without copying anyone's video.</p></div>
          <div className="card"><h3>How big can my video be?</h3><p className="muted">Up to 50 MB, MP4, MOV or WebM. Analysis takes seconds, not hours.</p></div>
        </div>
      </section>
      <section><h2>Beta access</h2><p className="muted">Unlimited testing access is enabled during beta — no packages, no limits.</p></section>
    </main>
  );
}
