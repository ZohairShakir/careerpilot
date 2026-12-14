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
    <ResourceHeader />
    <section className="brand-hero" aria-labelledby="brand-hero-title">
      <picture className="brand-hero-picture"><source media="(max-width: 700px)" srcSet="/assets/careerpilot-home-hero-mobile.webp" /><img src="/assets/careerpilot-home-hero-desktop.webp" alt="Young Indian professionals walking through a sunlit campus corridor" fetchPriority="high" /></picture>
      <div className="brand-hero-shade" aria-hidden="true" />
      <div className="brand-hero-content">
        <h1 id="brand-hero-title">A clearer way to<br />move forward.</h1>
        <p>Check your job fit, sharpen your application, and build real skills for what comes next.</p>
        <div className="brand-hero-actions"><Link className="brand-hero-cta" href="/job-fit-check">Check my job fit — free <span aria-hidden="true">↗</span></Link><a className="brand-hero-secondary" href="#careerpilot-books">Explore the books ↓</a></div>
      </div>
    </section>

    <section className="brand-books brand-section" id="careerpilot-books" aria-labelledby="brand-books-title">
      <h2 id="brand-books-title">Two books. <em>More ways forward.</em></h2>
      <div className="brand-books-grid">
        <article className="brand-book-feature">
          <div className="brand-book-feature-art brand-book-feature-art--orange"><Image src="/assets/ai-job-search-blueprint-orange.webp" alt="CareerPilot AI Job Search Blueprint cover" width={1254} height={1254} sizes="(max-width: 700px) 90vw, 30vw" /></div>
          <div className="brand-book-feature-copy"><span>JOB SEARCH</span><h3>AI Job Search<br />Blueprint</h3><p>Build a clearer target, tailor each application, and keep your search moving with one connected system.</p><Link href="/bundle">Explore job search <span aria-hidden="true">↗</span></Link></div>
        </article>
        <article className="brand-book-feature">
          <div className="brand-book-feature-art"><Image src="/assets/beyond-the-prompt-front-mockup.png" alt="Beyond the Prompt Generative AI book cover" width={1254} height={1254} sizes="(max-width: 700px) 90vw, 30vw" /></div>
          <div className="brand-book-feature-copy"><span>GENERATIVE AI</span><h3>Beyond the<br />Prompt</h3><p>Understand the ideas behind Generative AI, use the tools well, and explore what you can build.</p><Link href="/beyond-the-prompt">Explore Generative AI <span aria-hidden="true">↗</span></Link></div>
        </article>
      </div>
    </section>

    <section className="brand-contents brand-section" aria-labelledby="contents-title">
      <div className="brand-contents-heading"><p className="brand-index">INSIDE THE JOB SEARCH BUNDLE</p><h2 id="contents-title">Six files.<br /><em>One working system.</em></h2><p>All six resources arrive together as a downloadable ZIP after purchase.</p></div>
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
