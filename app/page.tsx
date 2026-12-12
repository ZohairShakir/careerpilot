import Image from "next/image";
import Link from "next/link";
import { ResourceFooter, ResourceHeader } from "./site-chrome";

const resources = [
  { number: "01", title: "AI Job Search Blueprint", detail: "A 67-page guide with 50 prompts for choosing roles, improving your résumé, and preparing to interview." },
  { number: "02", title: "Quick Start guide", detail: "A step-by-step route to one tailored application in about 75 minutes." },
  { number: "03", title: "30-Day Implementation Plan", detail: "A daily schedule that turns the guide into work you can actually do." },
  { number: "04", title: "Editable ATS Resume Template", detail: "A clean Word template for presenting your real experience clearly." },
  { number: "05", title: "Job Search Checklist", detail: "The details to check before you send each application." },
  { number: "06", title: "Job Application Tracker", detail: "One place for applications, contacts, follow-ups, and outcomes." },
];
const otherTools = [
  { label: "FREE TOOL", title: "Resume Match", description: "Compare your résumé with a job description and see which requirements you demonstrate.", href: "/job-fit-check", action: "Try it free" },
  { label: "DIGITAL DOWNLOADS", title: "Career planners", description: "Focused planners for applications, interviews, and your daily search.", href: "/planners", action: "See planners" },
  { label: "PERSONALISED SERVICE", title: "Career Roadmap", description: "A plan built around your background, goals, and next 30 days.", href: "/bundle#personalised-roadmap", action: "See the roadmap" },
];
const homeSchema = { "@context": "https://schema.org", "@graph": [
  { "@type": "Organization", "@id": "https://careerpilot.store/#organization", name: "CareerPilot", url: "https://careerpilot.store", email: "getcareerpilot@gmail.com" },
  { "@type": "WebSite", "@id": "https://careerpilot.store/#website", name: "CareerPilot", url: "https://careerpilot.store", publisher: { "@id": "https://careerpilot.store/#organization" } },
] };

export default function Home() {
  return <main className="brand-home">
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(homeSchema).replace(/</g, "\\u003c") }} />
    <section className="brand-hero" aria-labelledby="brand-hero-title">
      <picture className="brand-hero-picture"><source media="(max-width: 700px)" srcSet="/assets/careerpilot-home-hero-mobile.webp" /><img src="/assets/careerpilot-home-hero-desktop.webp" alt="Young Indian professionals walking through a sunlit campus corridor" fetchPriority="high" /></picture>
      <div className="brand-hero-shade" aria-hidden="true" />
      <ResourceHeader variant="overlay" />
      <div className="brand-hero-content">
        <h1 id="brand-hero-title" className="brand-visually-hidden">The CareerPilot AI Job Search Blueprint</h1>
        <div className="brand-book-stage" role="img" aria-label="A three-dimensional CareerPilot Blueprint book rotating to show its cover, spine, and back">
          <span className="brand-book-floor-shadow" aria-hidden="true" />
          <div className="brand-book" aria-hidden="true">
            <div className="brand-book-face brand-book-front"><Image src="/assets/book-cover.jpeg" alt="" width={1054} height={1492} sizes="(max-width: 700px) 220px, 320px" priority /></div>
            <div className="brand-book-face brand-book-back" />
            <div className="brand-book-face brand-book-spine" />
            <div className="brand-book-face brand-book-pages" />
            <div className="brand-book-face brand-book-top" />
            <div className="brand-book-face brand-book-bottom" />
          </div>
        </div>
        <Link className="brand-hero-cta" href="/bundle">Explore the bundle <span aria-hidden="true">↗</span></Link>
      </div>
    </section>

    <section className="brand-intro brand-section" aria-labelledby="intro-title">
      <div className="brand-intro-copy">
        <p className="brand-index">01 / THE BUNDLE</p>
        <h2 id="intro-title">One application.<br /><em>Start to finish.</em></h2>
        <p>The ₹49 CareerPilot bundle brings the search into one place: decide which roles to target, tailor your résumé, send a stronger application, and keep track of what happens next.</p>
        <Link className="brand-inline-link" href="/bundle">See the bundle <span aria-hidden="true">↗</span></Link>
      </div>
      <div className="brand-intro-art"><Image src="/assets/ai-job-search-blueprint-orange.webp" alt="The AI Job Search Blueprint cover from the CareerPilot bundle" width={1254} height={1254} sizes="(max-width: 800px) 100vw, 48vw" /></div>
    </section>

    <section className="brand-contents brand-section" aria-labelledby="contents-title">
      <div className="brand-contents-heading"><p className="brand-index">02 / WHAT'S INCLUDED</p><h2 id="contents-title">Six files.<br /><em>One working system.</em></h2><p>All six resources arrive together as a downloadable ZIP after purchase.</p></div>
      <ol className="brand-resource-list">{resources.map((resource) => <li key={resource.number}><span>{resource.number}</span><div><h3>{resource.title}</h3><p>{resource.detail}</p></div></li>)}</ol>
    </section>

    <section className="brand-pages brand-section" aria-labelledby="pages-title">
      <div className="brand-pages-heading"><p className="brand-index">03 / INSIDE THE PAGES</p><h2 id="pages-title">Take a look before you buy.</h2><Link className="brand-inline-link" href="/bundle">See more previews <span aria-hidden="true">↗</span></Link></div>
      <div className="brand-pages-grid">
        <figure><div><Image src="/assets/samples/blueprint-resume-match.png" alt="Actual Blueprint page with a prompt to compare a résumé against a job description" width={692} height={1080} sizes="(max-width: 700px) 85vw, 36vw" /></div><figcaption><span>THE BLUEPRINT / PAGE 22</span><strong>A prompt you can use with a real role.</strong></figcaption></figure>
        <figure><div><Image src="/assets/samples/30-day-plan.png" alt="Actual 30-Day Implementation Plan page with daily job-search actions" width={1072} height={1516} sizes="(max-width: 700px) 85vw, 36vw" /></div><figcaption><span>THE 30-DAY PLAN / PAGE 3</span><strong>Specific work for each day.</strong></figcaption></figure>
      </div>
    </section>

    <section className="brand-other brand-section" aria-labelledby="other-title">
      <div className="brand-other-heading"><p className="brand-index">04 / MORE FROM CAREERPILOT</p><h2 id="other-title">Start where you need to.</h2></div>
      <div className="brand-other-list">{otherTools.map((tool) => <Link href={tool.href} key={tool.title}><span className="brand-other-label">{tool.label}</span><div><h3>{tool.title}</h3><p>{tool.description}</p></div><span className="brand-other-action">{tool.action} <span aria-hidden="true">↗</span></span></Link>)}</div>
    </section>
    <ResourceFooter />
  </main>;
}
