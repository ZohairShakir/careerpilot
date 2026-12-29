import Image from "next/image";
import Link from "next/link";
import { ResourceFooter, ResourceHeader } from "./site-chrome";
import { RotatingBook } from "./rotating-book";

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
  { label: "PERSONALISED SERVICE", title: "Career Roadmap", description: "A plan built around your background, goals, and next 30 days.", href: "/bundles/job-search#personalised-roadmap", action: "See the roadmap" },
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
        <h1 id="brand-hero-title" className="brand-visually-hidden">CareerPilot books for job search and Generative AI</h1>
        <div className="brand-hero-books">
          <div className="brand-hero-book"><RotatingBook variant="job" /><p className="brand-hero-book-name">AI Job Search Blueprint</p><Link className="brand-hero-cta" href="/books/ai-job-search-blueprint">Explore book · ₹100 <span aria-hidden="true">↗</span></Link></div>
          <div className="brand-hero-book"><RotatingBook variant="gen" /><p className="brand-hero-book-name">Beyond the Prompt</p><Link className="brand-hero-cta" href="/books/beyond-the-prompt">Get the book · ₹299 <span aria-hidden="true">↗</span></Link></div>
        </div>
      </div>
    </section>

    <section className="brand-books brand-section" id="careerpilot-books" aria-labelledby="brand-books-title">
      <p className="brand-index">01 / THE BOOKS</p>
      <h2 id="brand-books-title">Two books. <em>More ways forward.</em></h2>
      <div className="brand-books-grid">
        <article className="brand-book-feature">
          <div className="brand-book-feature-art brand-book-feature-art--orange"><Image src="/assets/ai-job-search-blueprint-orange.webp" alt="CareerPilot AI Job Search Blueprint cover" width={1254} height={1254} sizes="(max-width: 700px) 90vw, 30vw" /></div>
          <div className="brand-book-feature-copy"><span>JOB SEARCH</span><h3>AI Job Search<br />Blueprint</h3><p>67 pages and 50 prompts to help you choose roles, strengthen your résumé, and prepare for interviews.</p><Link href="/books/ai-job-search-blueprint">Explore book · ₹100 <span aria-hidden="true">↗</span></Link><Link href="/bundles/job-search">See bundle · ₹149 <span aria-hidden="true">↗</span></Link></div>
        </article>
        <article className="brand-book-feature">
          <div className="brand-book-feature-art"><Image src="/assets/beyond-the-prompt-front-mockup.png" alt="Beyond the Prompt Generative AI book cover" width={1254} height={1254} sizes="(max-width: 700px) 90vw, 30vw" /></div>
          <div className="brand-book-feature-copy"><span>GENERATIVE AI</span><h3>Beyond the<br />Prompt</h3><p>212 pages, 13 chapters, and seven projects to help you understand, use, and build with AI.</p><Link href="/books/beyond-the-prompt">Get the book · ₹299 <span aria-hidden="true">↗</span></Link><Link href="/books/beyond-the-prompt?offer=two-books">Get both books · ₹349 <span aria-hidden="true">↗</span></Link></div>
        </article>
      </div>
    </section>

    <section className="brand-contents brand-section" aria-labelledby="contents-title">
      <div className="brand-contents-heading"><p className="brand-index">02 / WHAT'S INCLUDED</p><h2 id="contents-title">Six files.<br /><em>One working system.</em></h2><p>All six resources arrive together as a downloadable ZIP after purchase.</p></div>
      <ol className="brand-resource-list">{resources.map((resource) => <li key={resource.number}><span>{resource.number}</span><div><h3>{resource.title}</h3><p>{resource.detail}</p></div></li>)}</ol>
    </section>

    <section className="brand-pages brand-section" aria-labelledby="pages-title">
      <div className="brand-pages-heading"><p className="brand-index">03 / INSIDE THE PAGES</p><h2 id="pages-title">Take a look before you buy.</h2><Link className="brand-inline-link" href="/bundles/job-search">See more previews <span aria-hidden="true">↗</span></Link></div>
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
