"use client";

import { useState } from "react";

const steps = [
  {
    title: "Know your audience",
    description: "Identify your ideal customer.",
    label: "Customer profile",
    example: [
      ["Business", "Local florist"],
      ["Ideal customer", "Someone planning a meaningful celebration"],
      ["What matters", "Flowers that feel personal, thoughtful and right for the occasion"],
    ],
  },
  {
    title: "Find the right opening",
    description: "Get 10 opening lines tailored to your audience.",
    label: "Example opening lines",
    example: [
      ["01", "Choosing flowers for an event? Start with the feeling you want to create."],
      ["02", "The details that make an arrangement special start long before the event."],
      ["03", "Here’s how we choose flowers that work together."],
    ],
  },
  {
    title: "Make it your own",
    description: "Choose your hooks and calls to action.",
    label: "Example selection",
    example: [
      ["Selected hook", "Here’s how we choose flowers that work together."],
      ["Selected call to action", "Tell us about your upcoming celebration."],
      ["Your choice", "Use the lines that sound like your business."],
    ],
  },
  {
    title: "Get ready to film",
    description: "Choose 1–5 scripts per generation, with video lengths from 15 to 90 seconds.",
    label: "Example educational script",
    example: [
      ["Hook", "Here’s how we choose flowers that work together."],
      ["Insight", "We start with the occasion, not just the colors."],
      ["Breakdown", "Then we look at texture, shape and how the flowers will feel in the space."],
      ["CTA", "Tell us about your upcoming celebration."],
    ],
  },
];

export default function MethodPreview() {
  const [active, setActive] = useState(0);
  const step = steps[active];
  return (
    <section className="landing-benefits method-preview" aria-labelledby="benefits-heading">
      <div className="heading">
        <p className="landing-eyebrow">HOW IT WORKS</p>
        <h2 id="benefits-heading">Know who to target. Know what to say.</h2>
      </div>
      <div className="demo">
        <div className="steps" aria-label="Explore the four steps">
          {steps.map((item, i) => (
            <button type="button" key={item.title} aria-pressed={active === i} className={active === i ? "selected" : ""} onClick={() => setActive(i)}>
              <span className="number">0{i + 1}</span>
              <span><strong>{item.title}</strong><small>{item.description}</small></span>
            </button>
          ))}
        </div>
        <div className="preview">
          <div className="preview-top">
            <span>MHC SCRIPTS / DEMO</span>
            <span>0{active + 1} / 04</span>
          </div>
          <div className="progress" aria-hidden="true">
            {steps.map((item, i) => <span key={item.title} className={i <= active ? "filled" : ""} />)}
          </div>
          <div className="preview-content" key={active} aria-live="polite">
            <h3>{step.label}</h3>
            <span className="sample">Illustrative example · Local florist</span>
            <dl>{step.example.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>
          </div>
          <div className="demo-footer">
            <button type="button" disabled={active === 0} onClick={() => setActive(i => i - 1)}>Previous</button>
            <button type="button" className="next" onClick={() => setActive(i => (i + 1) % steps.length)}>{active === steps.length - 1 ? "Start again" : "Next step"} <span aria-hidden="true">→</span></button>
          </div>
        </div>
      </div>
      <style jsx>{`
        .method-preview { margin: 0 0 36px; }
        .heading { margin-bottom: 18px; text-align: left; }
        .heading h2 { text-align: left; font-size: clamp(1.3rem, 3vw, 2rem); margin: 0; letter-spacing: -.035em; }
        .demo { display: grid; grid-template-columns: minmax(0, .9fr) minmax(0, 1.1fr); border: 1px solid #dce1eb; border-radius: 20px; overflow: hidden; background: #fff; text-align: left; }
        .steps { display: flex; flex-direction: column; gap: 5px; padding: 14px; background: #f6f7fa; border-right: 1px solid #e2e5eb; }
        .steps button { display: flex; gap: 12px; text-align: left; align-items: flex-start; width: 100%; border: 1px solid transparent; border-radius: 12px; padding: 15px 12px; background: transparent; color: #141516; font: inherit; cursor: pointer; transition: background .2s, border-color .2s; }
        .steps button:hover { background: #fff; }
        .steps button.selected { background: #fff; border-color: #b7c5fa; }
        .number { flex: 0 0 30px; height: 30px; display: grid; place-items: center; border-radius: 8px; background: #e5e8ef; font-size: .75rem; font-weight: 700; font-variant-numeric: tabular-nums; }
        .selected .number { color: white; background: #2d57e5; }
        strong { display: block; font-size: .96rem; line-height: 1.4; }
        small { display: block; margin-top: 5px; color: #565d6c; line-height: 1.5; font-size: .82rem; }
        .preview { min-width: 0; padding: 24px; display: flex; flex-direction: column; min-height: 390px; }
        .preview-top { display: flex; justify-content: space-between; gap: 10px; color: #525b6b; font-size: .7rem; letter-spacing: .08em; font-weight: 700; font-variant-numeric: tabular-nums; }
        .progress { display: flex; gap: 5px; margin: 14px 0 24px; }
        .progress span { flex: 1; height: 3px; border-radius: 4px; background: #e3e7ef; transition: background .2s; }
        .progress .filled { background: #2d57e5; }
        .preview-content { flex: 1; animation: arrive .22s ease-out both; }
        .preview h3 { margin: 0 0 2px; font-size: 1.3rem; letter-spacing: -.035em; }
        .sample { color: #626a78; font-size: .75rem; }
        dl { margin: 15px 0 20px; }
        dl div { padding: 9px 0; border-bottom: 1px solid #ebedf2; }
        dt { font-size: .7rem; text-transform: uppercase; letter-spacing: .06em; font-weight: 700; color: #2d57e5; }
        dd { margin: 3px 0 0; font-size: .91rem; line-height: 1.5; }
        .demo-footer { display: flex; justify-content: space-between; gap: 8px; }
        .demo-footer button { border: 1px solid #dce1eb; background: #fff; border-radius: 8px; padding: 9px 12px; color: #141516; font: inherit; font-size: .85rem; font-weight: 600; cursor: pointer; }
        .demo-footer button:disabled { opacity: .45; cursor: default; }
        .demo-footer .next { color: #fff; background: #2d57e5; border-color: #2d57e5; }
        button:focus-visible { outline: 3px solid #2d57e5; outline-offset: 3px; }
        @keyframes arrive { from { opacity: 0; transform: translateY(4px); } to { opacity: 1; transform: translateY(0); } }
        @media (max-width: 740px) { .demo { grid-template-columns: 1fr; } .steps { border-right: 0; border-bottom: 1px solid #e2e5eb; display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); padding: 10px; } .steps button { flex-direction: column; gap: 6px; padding: 10px; } .preview { padding: 18px; min-height: 380px; } }
        @media (prefers-reduced-motion: reduce) { *, *::before, *::after { animation: none !important; transition: none !important; } }
      `}</style>
    </section>
  );
}
