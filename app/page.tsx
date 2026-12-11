import Image from "next/image";
import Link from "next/link";
import { ResourceFooter, ResourceHeader } from "./site-chrome";

const paths = [
  { number: "01", label: "THE COMPLETE SYSTEM", title: "The CareerPilot Bundle", description: "Six connected resources to find the right roles, tailor your applications, and stay on track.", price: "₹49, one time", href: "/bundle" },
  { number: "02", label: "FOCUSED DAILY TOOLS", title: "Career planners", description: "Simple, practical planners for the small actions that move your search forward.", price: "Digital downloads", href: "/planners" },
  { number: "03", label: "MADE FOR YOUR SITUATION", title: "Personalised Career Roadmap", description: "A tailored plan for your background, goals, and next 30 days.", price: "₹199, one time", href: "/bundle#personalised-roadmap" },
];
const steps = [
  { number: "01", title: "Find your direction", text: "Understand which roles fit your experience and what employers are asking for." },
  { number: "02", title: "Build a stronger application", text: "Show genuine skills clearly and tailor each application with purpose." },
  { number: "03", title: "Keep moving", text: "Use a simple plan to apply, follow up, and learn from each step." },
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
        <p className="brand-hero-kicker">YOUR CAREER, WITH DIRECTION</p>
        <h1 id="brand-hero-title"><span aria-hidden="true">✦</span>careerpilot</h1>
        <p className="brand-hero-line">A clearer way forward.</p>
        <p className="brand-hero-description">Practical career tools for India’s next generation.</p>
        <div className="brand-hero-actions"><Link href="/job-fit-check">Start free <span aria-hidden="true">↗</span></Link><Link href="/bundle">Explore the bundle <span aria-hidden="true">↗</span></Link></div>
      </div>
      <a className="brand-hero-scroll" href="#next-step">Discover CareerPilot <span aria-hidden="true">↓</span></a>
    </section>

    <section className="brand-paths brand-section" id="next-step" aria-labelledby="paths-title">
      <div className="brand-section-heading"><p className="brand-eyebrow">A GOOD PLACE TO BEGIN</p><h2 id="paths-title">Find your <em>next step.</em></h2><p>Whether you need a starting point, a complete system, or a plan made for you, there’s a way forward here.</p></div>
      <div className="brand-paths-grid">
        <Link className="brand-feature-card" href="/job-fit-check">
          <div className="brand-feature-top"><span>FREE CAREER TOOL</span><span aria-hidden="true">↗</span></div>
          <div className="brand-feature-preview" aria-hidden="true"><div className="brand-preview-document"><span className="brand-preview-rule brand-preview-rule--short" /><span className="brand-preview-rule" /><span className="brand-preview-rule" /><span className="brand-preview-rule brand-preview-rule--medium" /><span className="brand-preview-rule" /><span className="brand-preview-rule brand-preview-rule--short" /></div><div className="brand-preview-match"><span>RESUME</span><i>✦</i><span>JOB ROLE</span></div></div>
          <div className="brand-feature-copy"><h3>See where your résumé stands.</h3><p>Compare your résumé with a real job description. See the evidence you show, what needs clarity, and what’s missing.</p><span>Try Resume Match for free <b aria-hidden="true">↗</b></span></div>
        </Link>
        <div className="brand-path-list">{paths.map((path) => <Link className="brand-path-row" href={path.href} key={path.number}><span className="brand-path-number">{path.number}</span><div><span className="brand-path-label">{path.label}</span><h3>{path.title}</h3><p>{path.description}</p><span className="brand-path-meta">{path.price}</span></div><span className="brand-path-arrow" aria-hidden="true">↗</span></Link>)}</div>
      </div>
    </section>

    <section className="brand-steps brand-section" aria-labelledby="steps-title"><div className="brand-steps-inner"><div className="brand-steps-heading"><p className="brand-eyebrow">THE CAREERPILOT APPROACH</p><h2 id="steps-title">Less guessing.<br /><em>More going forward.</em></h2></div><ol>{steps.map((step) => <li key={step.number}><span>{step.number}</span><h3>{step.title}</h3><p>{step.text}</p></li>)}</ol></div></section>

    <section className="brand-proof brand-section" aria-labelledby="proof-title"><div className="brand-proof-heading"><p className="brand-eyebrow">PRACTICAL BY DESIGN</p><h2 id="proof-title">Real tools for <em>real applications.</em></h2><p>CareerPilot is built around useful steps you can take today, not vague motivation.</p></div><div className="brand-proof-grid"><figure><div><Image src="/assets/samples/blueprint-resume-match.png" alt="A real page from the AI Job Search Blueprint showing a résumé comparison prompt" width={692} height={1080} sizes="(max-width: 700px) 78vw, 29vw" /></div><figcaption><span>01 / GET CLEAR</span><h3>Choose roles with intent.</h3><p>Use guided prompts to compare your experience with the roles you want.</p></figcaption></figure><figure><div><Image src="/assets/samples/quick-start.png" alt="A real page from the Quick Start guide" width={1072} height={1516} sizes="(max-width: 700px) 78vw, 29vw" /></div><figcaption><span>02 / APPLY WELL</span><h3>Make each application count.</h3><p>Build a tailored application using a practical, repeatable process.</p></figcaption></figure><figure><div><Image src="/assets/samples/30-day-plan.png" alt="A real page from the 30-Day Implementation Plan" width={1072} height={1516} sizes="(max-width: 700px) 78vw, 29vw" /></div><figcaption><span>03 / STAY ON TRACK</span><h3>Keep your momentum.</h3><p>Turn your search into focused actions, one day at a time.</p></figcaption></figure></div><Link className="brand-text-link" href="/bundle">Take a closer look at the bundle <span aria-hidden="true">↗</span></Link></section>

    <section className="brand-mission brand-section" aria-labelledby="mission-title"><div className="brand-mission-inner"><p className="brand-eyebrow">WHY WE’RE HERE</p><h2 id="mission-title">Built for the job search <em>you actually face.</em></h2><div><p>Starting a career can feel like being told to “just apply” without ever being shown how. CareerPilot brings the tools, structure, and clarity together so your next step feels possible.</p><Link href="/about">Get to know CareerPilot <span aria-hidden="true">↗</span></Link></div></div></section>

    <section className="brand-end brand-section" aria-labelledby="end-title"><p className="brand-eyebrow">YOUR NEXT STEP STARTS HERE</p><h2 id="end-title">Ready to move <em>with direction?</em></h2><p>Begin with a free résumé check, or explore the complete CareerPilot system.</p><div><Link href="/job-fit-check">Start free <span aria-hidden="true">↗</span></Link><Link href="/bundle">Explore the bundle <span aria-hidden="true">↗</span></Link></div></section>
    <ResourceFooter />
  </main>;
}
