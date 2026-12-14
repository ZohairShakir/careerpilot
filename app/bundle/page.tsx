import type { Metadata } from "next";
import Image from "next/image";
import BundleGallery from "./bundle-gallery";
import BundleOffer from "./bundle-offer";
import { BundleReviews, BundleVideos } from "./bundle-proof";
import BundleStickyBar from "./bundle-sticky-bar";
import BundlePlannerUpsell from "./bundle-planner-upsell";
import RoadmapUpgrade from "./roadmap-upgrade";
import PurchaseButton from "../purchase-button";
import { ResourceFooter, ResourceHeader } from "../site-chrome";
import { initialDisplayOfferStatus } from "../../lib/launch-offer";
import { planners } from "../../lib/planners";

export const metadata: Metadata = {
  title: "CareerPilot AI Job Search Bundle",
  description: "Get the six-resource CareerPilot AI Job Search Bundle: a 67-page Blueprint, tailored-application guide, 30-day plan, editable resume template, checklist, and tracker.",
  alternates: { canonical: "/bundle" },
  openGraph: {
    type: "website",
    url: "/bundle",
    title: "CareerPilot AI Job Search Bundle",
    description: "Six connected digital resources for a clearer, more intentional job search.",
    images: [{ url: "/assets/ai-job-search-blueprint-promo.webp", width: 1254, height: 1254, alt: "The AI Job Search Blueprint with practical job-search outcomes" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "CareerPilot AI Job Search Bundle",
    description: "Six connected digital resources for a clearer, more intentional job search.",
    images: ["/assets/ai-job-search-blueprint-promo.webp"],
  },
};

const faqs = [
  ["What do I get in the bundle?", "You get the AI Job Search Blueprint, Quick Start Application guide, 30-Day Implementation Plan, AI-Ready Resume Template, Job Search Checklist, and Job Application Tracker."],
  ["Who is CareerPilot for?", "It is designed for freshers, career switchers, and non-technical professionals who want a clearer, more repeatable job-search process."],
  ["Is the resume template editable?", "Yes. The bundle includes an editable, ATS-friendly Word template along with a PDF reference version."],
  ["How will I receive my files?", "After Razorpay confirms payment, you can download the resources immediately and we send the delivery links to your email."],
  ["Do I need a paid AI tool?", "No. The prompts work with general-purpose AI assistants, including free plans where available."],
  ["What if it is not right for me?", "You can request a refund within 7 days of your purchase. Email support with your Razorpay payment ID and purchase email."],
] as const;

const trustAvatars = [
  ["/assets/testimonial-sarah-v2.webp", ""],
  ["/assets/testimonial-david-v2.webp", ""],
] as const;

const inside = [
  ["The AI Job Search Blueprint", "Choose a clearer target role, understand your value, and use practical prompts to move from ideas to applications."],
  ["Quick Start Application guide", "Turn one job description into a tailored, properly optimized application in about 75 minutes."],
  ["30-Day Implementation Plan", "Know what to do each day, keep momentum, and build a repeatable search routine instead of applying at random."],
  ["AI-Ready Resume Template", "Start from an editable ATS-friendly structure and make your experience easier for recruiters to scan."],
  ["Job Search Checklist", "Catch the small application and follow-up details that are easy to miss when you are moving quickly."],
  ["Job Application Tracker", "See every application, next action, and follow-up in one place so your search stays organized."],
] as const;

const steps = [
  ["Get instant access", "Pay securely with Razorpay and download your files right away."],
  ["Do the 75-minute Quick Start", "Finish one properly tailored application in a single sitting."],
  ["Run the 30-day plan", "One clear job each day, until your search runs on its own."],
] as const;

function structuredDataFor(price: number) {
  const url = "https://careerpilot.store/bundle";
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Product",
        "@id": `${url}#product`,
        name: "CareerPilot AI Job Search Bundle",
        description: "A six-resource digital job-search system with a 67-page Blueprint, Quick Start Application guide, 30-Day Implementation Plan, AI-Ready Resume Template, Job Search Checklist, and Job Application Tracker.",
        image: "https://careerpilot.store/assets/ai-job-search-blueprint-promo.webp",
        sku: "careerpilot-ai-job-search-bundle",
        brand: { "@type": "Brand", name: "CareerPilot" },
        category: "Career development digital resources",
        offers: {
          "@type": "Offer",
          url,
          priceCurrency: "INR",
          price: String(price),
          availability: "https://schema.org/InStock",
          itemCondition: "https://schema.org/NewCondition",
        },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: "https://careerpilot.store/" },
          { "@type": "ListItem", position: 2, name: "CareerPilot AI Job Search Bundle", item: url },
        ],
      },
      {
        "@type": "FAQPage",
        mainEntity: faqs.map(([name, text]) => ({ "@type": "Question", name, acceptedAnswer: { "@type": "Answer", text } })),
      },
    ],
  };
}

export default function BundlePage() {
  const offer = initialDisplayOfferStatus();

  return <main className="bundle-page">
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredDataFor(offer.currentPrice)).replace(/</g, "\\u003c") }} />
    <ResourceHeader />

    <section className="bundle-product bundle-shell">
      <BundleGallery />
      <div className="bundle-summary">
        <p className="bundle-eyebrow">For freshers, career switchers and non-tech professionals</p>
        <div className="bundle-product-rating" aria-label="Rated 4.5 out of 5"><span aria-hidden="true">★★★★★</span><small>4.5 · Practical six-resource system</small></div>
        <h1>The AI Job Search<br /><span>Bundle.</span></h1>
        <p className="bundle-subtitle">Six practical resources. One clearer path to your next role.</p>
        <p className="bundle-hook">Turn a vague job search into a repeatable application system: choose better-fit roles, tailor your resume to each job, and know what to do next for 30 days.</p>
        <BundleOffer />
        <PurchaseButton className="bundle-primary-cta" label="Get instant access" placement="bundle_product" />
        <RoadmapUpgrade />
        <p className="bundle-cta-note">One-time payment · Download links on screen + by email after payment · Request a refund within 7 days</p>
        <div className="bundle-social-proof" aria-label="100+ students trust CareerPilot">
          <span className="bundle-social-avatars" aria-hidden="true">
            {trustAvatars.map(([src], index) => <Image key={src} src={src} alt="" width={30} height={30} style={{ zIndex: trustAvatars.length - index }} />)}
          </span>
          <span>100+ students trust CareerPilot</span>
        </div>
        <ul className="bundle-trust" aria-label="Purchase assurances">
          <li><ShieldIcon /><span><b>Secure payment</b><small>Powered by Razorpay</small></span></li>
          <li><RefundIcon /><span><b>7-day refund</b><small>Request by email within 7 days</small></span></li>
          <li><DownloadIcon /><span><b>Instant downloads</b><small>Links on screen + by email</small></span></li>
        </ul>
        <BundleProductPreview />
        <BundleVideos />
        <section className="bundle-more-for-you bundle-inline-upsell" aria-label="More CareerPilot planners">
          <header><h2>Planners to ace your search</h2></header>
          <BundlePlannerUpsell planners={planners.slice(0, 2).map((planner) => ({ ...planner, cover: planner.slug === "daily-job-search-planner" ? "/assets/planners/daily-job-search-planner-yellow.png" : "/assets/planners/14-day-job-search-sprint-yellow.png" }))} />
        </section>
      </div>
    </section>

    <section className="bundle-compare bundle-shell" aria-labelledby="bundle-compare-title">
      <header><p>Why a system helps</p><h2 id="bundle-compare-title">Free advice gives you ideas. This gives you a next move.</h2><span>Generic AI tools and online career advice are useful starting points. CareerPilot connects the decisions, drafts and follow-ups into one practical flow.</span></header>
      <div className="bundle-compare-grid">
        <article className="is-negative"><span className="bundle-compare-kicker">One-off help</span><h3>Generic AI tools</h3><dl><div><dt>You bring</dt><dd>A question, job description or rough draft.</dd></div><div><dt>You leave with</dt><dd>One answer or draft to organise yourself.</dd></div><div><dt>Next move</dt><dd>Decide what to ask and do next.</dd></div></dl></article>
        <article className="is-negative"><span className="bundle-compare-kicker">Scattered learning</span><h3>Online career advice</h3><dl><div><dt>You bring</dt><dd>Time to search through advice and examples.</dd></div><div><dt>You leave with</dt><dd>Ideas that may not match your target role.</dd></div><div><dt>Next move</dt><dd>Translate the advice into your own system.</dd></div></dl></article>
        <article className="is-highlighted is-positive"><span className="bundle-compare-kicker">Connected workflow</span><h3>CareerPilot bundle</h3><dl><div><dt>You bring</dt><dd>One realistic role and its job description.</dd></div><div><dt>You leave with</dt><dd>A tailored application, tracker and follow-up plan.</dd></div><div><dt>Next move</dt><dd>Run the next step in the 30-day plan.</dd></div></dl></article>
      </div>
    </section>

    <div className="bundle-after-upsell-testimonials bundle-shell"><BundleReviews /></div>

    <section className="bundle-application-example bundle-shell" aria-labelledby="bundle-application-example-title">
      <header className="bundle-application-example-heading">
        <p>From a basic resume to a better application.</p>
        <h2 id="bundle-application-example-title">You don’t need more job-search advice. You need to know what to actually do with it.</h2>
        <span>Here’s a simple example of how CareerPilot helps you approach a job application differently.</span>
      </header>
      <div className="bundle-application-steps">
        <article className="bundle-application-step bundle-application-step-start">
          <div className="bundle-application-step-label"><b>01</b><span>Start with the job</span></div>
          <p>Junior Data Analyst · Job requirement</p>
          <blockquote>“Proficiency in Microsoft Excel, data cleaning and reporting.”</blockquote>
        </article>
        <article className="bundle-application-step bundle-application-step-before">
          <div className="bundle-application-step-label"><b>02</b><span>Your starting point</span></div>
          <p>An ordinary resume bullet</p>
          <blockquote>“Worked with Excel and analysed data.”</blockquote>
        </article>
        <article className="bundle-application-step bundle-application-step-after">
          <div className="bundle-application-step-label"><b>03</b><span>Make your experience count</span></div>
          <p>An improved, more relevant version</p>
          <blockquote>“Used Microsoft Excel to organise datasets, perform data cleaning and support data analysis for clearer reporting.”</blockquote>
        </article>
        <article className="bundle-application-step bundle-application-step-help">
          <div className="bundle-application-step-label"><b>04</b><span>Here’s how CareerPilot helps</span></div>
          <p>You don’t have to figure this out alone.</p>
          <ul>
            <li><strong>AI Job Search Blueprint</strong><span>Identify relevant skills and tailor your application.</span></li>
            <li><strong>Ready-to-use AI prompts</strong><span>Improve your resume using your actual experience.</span></li>
            <li><strong>Quick Start Application Guide</strong><span>Follow a structured process instead of staring at a blank document.</span></li>
          </ul>
        </article>
      </div>
      <div className="bundle-application-footer">
        <p><strong>You bring your experience.</strong> CareerPilot helps you present it better.</p>
        <PurchaseButton label="Get the complete bundle" placement="bundle_application_example" />
      </div>
    </section>

    <section className="bundle-included" aria-labelledby="bundle-inside-title">
      <div className="bundle-shell">
        <header>
          <h2 id="bundle-inside-title">Everything<br />inside</h2>
          <p>Six connected resources that work together, so you always know the next step.</p>
        </header>
        <ol>{inside.map(([title, text], index) => <li key={title}><span>{String(index + 1).padStart(2, "0")}</span><div><h3>{title}</h3><p>{text}</p></div></li>)}</ol>
      </div>
    </section>

    <section className="bundle-steps bundle-shell" aria-labelledby="bundle-steps-title">
      <header><p>How it works</p><h2 id="bundle-steps-title">From download to your<br />first application today</h2></header>
      <ol>{steps.map(([title, text], index) => <li key={title}><span aria-hidden="true">{index + 1}</span><h3>{title}</h3><p>{text}</p></li>)}</ol>
    </section>

    <section className="bundle-faq bundle-shell" id="faq">
      <header><p>CareerPilot answers</p><h2>Frequently asked<br />questions</h2></header>
      <div>{faqs.map(([question, answer], index) => <details key={question} open={index === 0}><summary>{question}<span aria-hidden="true">+</span></summary><p>{answer}</p></details>)}</div>
    </section>

    <section className="bundle-close" aria-label="Get the bundle"><div className="bundle-shell">
      <div><p className="bundle-close-eyebrow">Ready when you are</p><h2>Apply with a system,<br />not a guess.</h2><p>Six resources. One-time payment. Instant download, with a 7-day refund if it is not right for you.</p></div>
      <PurchaseButton label="Get instant access" placement="bundle_close" />
    </div></section>

    <ResourceFooter />
    <BundleStickyBar />
  </main>;
}

function ShieldIcon() { return <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3 5 6v5.5c0 4.2 2.8 7.6 7 9 4.2-1.4 7-4.8 7-9V6z" /><path d="m9 12 2.2 2.2L15.5 10" /></svg>; }
function RefundIcon() { return <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4.5 12a7.5 7.5 0 0 1 13-5.1M19.5 12a7.5 7.5 0 0 1-13 5.1" /><path d="M17.8 3.5v3.7h-3.7M6.2 20.5v-3.7h3.7" /></svg>; }
function DownloadIcon() { return <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4v10" /><path d="m7.5 10.5 4.5 4.5 4.5-4.5" /><path d="M5 19h14" /></svg>; }

function BundleProductPreview() {
  return <section className="bundle-product-preview" aria-labelledby="bundle-preview-title">
    <header><span>See inside before you buy</span><h2 id="bundle-preview-title">Real pages. Real workflow. No guesswork.</h2><p>Here is a look at the pages and tools included in the ₹149 bundle.</p></header>
    <div className="bundle-preview-grid">
      <figure><Image src="/assets/samples/blueprint-page-16.png" alt="A real page from The AI Job Search Blueprint showing a resume audit prompt" width={640} height={1000} /><figcaption><strong>The AI Job Search Blueprint</strong><span>A real prompt page from the 67-page guide.</span></figcaption></figure>
      <figure><Image src="/assets/samples/ats-resume-template.png" alt="A real page from the editable ATS resume template" width={993} height={1404} /><figcaption><strong>Editable ATS resume template</strong><span>A clean starting point you can edit in Word or Google Docs.</span></figcaption></figure>
      <figure><Image src="/assets/samples/30-day-plan.png" alt="A real page from the 30-day AI job search implementation plan" width={1072} height={1516} /><figcaption><strong>30-day implementation plan</strong><span>Daily actions to keep the search moving.</span></figcaption></figure>
    </div>
  </section>;
}
