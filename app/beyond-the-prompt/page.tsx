import type { Metadata } from "next";
import Link from "next/link";
import BeyondGallery from "./gallery";
import OfferPicker from "./offer-picker";
import { ResourceFooter, ResourceHeader } from "../site-chrome";

export const metadata: Metadata = {
  title: "Beyond the Prompt | Generative AI Guide",
  description: "Explore Beyond the Prompt, CareerPilot's practical guide to understanding, using, and building with Generative AI. Book ₹299; Gen AI bundle ₹399.",
  alternates: { canonical: "/beyond-the-prompt" },
  openGraph: { title: "Beyond the Prompt | CareerPilot", description: "A practical guide to understanding, using, and building with Generative AI.", images: [{ url: "/assets/beyond-the-prompt-full-cover-no-isbn.png", width: 1536, height: 1024, alt: "Beyond the Prompt full cover" }] },
};

const topics = [
  ["01", "Understand", "Build a useful foundation in Generative AI, LLMs, and the ideas behind the tools."],
  ["02", "Use", "Work with prompts, practical workflows, and responsible AI habits."],
  ["03", "Build", "Explore RAG, agents, integrations, and hands-on project ideas."],
] as const;

export default function BeyondThePromptPage() {
  return <><ResourceHeader /><main className="beyond-page">
    <section className="beyond-hero shell" aria-labelledby="beyond-title">
      <div className="beyond-hero-copy">
        <Link className="beyond-back" href="/">← CareerPilot books</Link>
        <h1 id="beyond-title">Beyond <em>the</em> <span>Prompt</span></h1>
        <p className="beyond-subtitle">A practical guide to understanding, using, and building with Generative AI.</p>
        <p className="beyond-intro">Go beyond asking questions. Learn the concepts behind Generative AI, put the tools to work, and explore how intelligent solutions are built.</p>
        <OfferPicker />
        <div className="beyond-quick-details">
          <details><summary>What the book covers <span aria-hidden="true">+</span></summary><p>Generative AI fundamentals, prompts and workflows, RAG, agents, integrations, projects, and responsible use.</p></details>
          <details><summary>Digital delivery <span aria-hidden="true">+</span></summary><p>The book is planned as a downloadable PDF. Downloads will open when the final files are ready.</p></details>
          <details><summary>About the bundle <span aria-hidden="true">+</span></summary><p>The ₹399 Gen AI bundle will include the book and additional files. We will list every file before checkout opens.</p></details>
        </div>
      </div>
      <BeyondGallery />
    </section>

    <section className="beyond-topics" aria-labelledby="beyond-topics-title"><div className="shell">
      <div className="beyond-topics-heading"><h2 id="beyond-topics-title">Go beyond asking<br /><em>better questions.</em></h2><p>From core ideas to practical use and projects, the guide gives you a path through Generative AI.</p></div>
      <ol>{topics.map(([number, title, description]) => <li key={number}><span>{number}</span><h3>{title}</h3><p>{description}</p></li>)}</ol>
    </div></section>

    <section className="beyond-story shell" aria-labelledby="beyond-story-title">
      <div className="beyond-story-art"><img src="/assets/beyond-the-prompt-full-cover-no-isbn.png" alt="Full Beyond the Prompt cover, showing the back, spine, and front" /></div>
      <div className="beyond-story-copy"><span>INSIDE THE GUIDE</span><h2 id="beyond-story-title">Understand.<br />Use. <em>Build.</em></h2><p>The cover lays out the journey: get to grips with the fundamentals, improve your prompt workflows, explore RAG and agents, then bring those ideas into real projects.</p><ul><li>Generative AI fundamentals</li><li>Prompt engineering and practical workflows</li><li>RAG, agents, and integrations</li><li>Projects and responsible AI use</li></ul></div>
    </section>

    <section className="beyond-choose shell" aria-labelledby="beyond-choose-title">
      <div className="beyond-choose-heading"><h2 id="beyond-choose-title">Choose how you want<br />to learn.</h2><p>Pick the guide on its own, or choose the Gen AI bundle when the full set is ready.</p></div>
      <div className="beyond-offers">
        <article><div><span>01 / DIGITAL BOOK</span><h3>Beyond the Prompt</h3><strong>₹299</strong></div><p>The complete Generative AI guide as a downloadable PDF.</p><button type="button" disabled aria-label="Beyond the Prompt book coming soon">Coming soon</button></article>
        <article><div><span>02 / GEN AI BUNDLE</span><h3>The Gen AI bundle</h3><strong>₹399</strong></div><p>Bundle contents will be announced when the additional files are ready.</p><button type="button" disabled aria-label="Gen AI bundle coming soon">Coming soon</button></article>
      </div>
      <p className="beyond-offer-note">No payment will be collected until the digital files and delivery are ready.</p>
    </section>
  </main><ResourceFooter /></>;
}
