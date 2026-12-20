export type ProductKey = "jobBundle" | "genBundle" | "jobBook" | "genBook";
export type ProductImage = { src: string; alt: string; label: string };
export type Product = {
  key: ProductKey; href: string; kind: "book" | "bundle"; eyebrow: string; title: string; description: string;
  price: number; status: "available" | "preview"; image: string; gallery: ProductImage[];
  chips: string[]; includes: string[]; details: [string, string][]; related: ProductKey;
  storyTitle: string; story: string;
};

const jobGallery: ProductImage[] = [
  { src: "/assets/ai-job-search-blueprint-promo.webp", alt: "AI Job Search Blueprint and outcomes", label: "Overview" },
  { src: "/assets/ai-job-search-blueprint-orange.webp", alt: "AI Job Search Blueprint book mockup", label: "The book" },
  { src: "/assets/samples/quick-start.png", alt: "Quick Start Application guide sample", label: "Quick Start" },
  { src: "/assets/samples/30-day-plan.png", alt: "30-Day Implementation Plan sample", label: "30-day plan" },
  { src: "/assets/samples/blueprint-resume-match.png", alt: "Blueprint resume match prompt sample", label: "Inside page" },
];
const genGallery: ProductImage[] = [
  { src: "/assets/beyond-the-prompt-front-mockup.png", alt: "Beyond the Prompt front cover book mockup", label: "Front cover" },
  { src: "/assets/beyond-the-prompt-full-cover-no-isbn.png", alt: "Beyond the Prompt complete cover artwork", label: "Full cover" },
  { src: "/assets/beyond-the-prompt-back-mockup-no-isbn.png", alt: "Beyond the Prompt back cover book mockup", label: "Back cover" },
];
const genBookGallery: ProductImage[] = [
  { src: "/assets/beyond-the-prompt-outcomes.webp", alt: "Beyond the Prompt book with four learning outcomes: Gen AI fundamentals, workflows, RAG and agents, and hands-on projects", label: "Overview" },
  genGallery[0],
  { src: "/assets/samples/beyond-the-prompt-contents.png", alt: "Beyond the Prompt table of contents", label: "Contents" },
  { src: "/assets/samples/beyond-the-prompt-prompting.png", alt: "Chapter 4 on prompt engineering", label: "Prompting" },
  { src: "/assets/samples/beyond-the-prompt-rag.png", alt: "Chapter 8 on retrieval-augmented generation", label: "RAG" },
  { src: "/assets/samples/beyond-the-prompt-project.png", alt: "Project 1: prompt engineering playground", label: "Project" },
  genGallery[1],
  genGallery[2],
];

export const products: Record<ProductKey, Product> = {
  jobBundle: {
    key: "jobBundle", href: "/bundles/job-search", kind: "bundle", eyebrow: "CAREERPILOT DIGITAL BUNDLE", title: "The AI Job Search Bundle",
    description: "A practical system to choose better roles, tailor each application, and know what to do next. Six connected digital resources in one bundle.",
    price: 149, status: "available", image: jobGallery[0].src, gallery: jobGallery,
    chips: ["6 digital resources", "Instant access", "30-day plan"],
    includes: ["AI Job Search Blueprint", "Quick Start Application guide", "30-Day Implementation Plan", "Editable ATS resume template", "Job Search Checklist", "Job Application Tracker"],
    details: [["Tell me more", "The six files take you from choosing a target role to writing a tailored application, tracking it, and following up."], ["What is included", "You receive the Blueprint, Quick Start guide, 30-day plan, editable resume template, checklist, and tracker."], ["How delivery works", "After payment, download links appear on screen and are also sent to your email."], ["Refunds", "You can request a refund within seven days of purchase. See the refund policy for details."]],
    related: "jobBook", storyTitle: "Make every application more intentional.", story: "Use a real job description, identify the experience that matters, and turn one clear next step into a repeatable search routine.",
  },
  genBundle: {
    key: "genBundle", href: "/bundle/gen-ai", kind: "bundle", eyebrow: "CAREERPILOT GEN AI BUNDLE", title: "The Gen AI Bundle",
    description: "Start with Beyond the Prompt, then go further with a connected set of Generative AI learning resources. Full bundle details are coming soon.",
    price: 399, status: "preview", image: genGallery[0].src, gallery: genGallery,
    chips: ["Generative AI", "Learn · Use · Build", "Digital resources"],
    includes: ["Beyond the Prompt digital book", "Additional bundle resources to be announced"],
    details: [["Tell me more", "The Gen AI bundle will bring the book together with additional practical learning files. We will list every file before checkout opens."], ["What the book covers", "Generative AI fundamentals, prompts and workflows, RAG, agents, projects, and responsible use."], ["Digital delivery", "The bundle will be delivered digitally when the final files are ready."]],
    related: "genBook", storyTitle: "Understand the technology. Then put it to work.", story: "Build a useful foundation in Generative AI before exploring workflows, integrations, and real project ideas.",
  },
  jobBook: {
    key: "jobBook", href: "/books/ai-job-search-blueprint", kind: "book", eyebrow: "CAREERPILOT DIGITAL BOOK", title: "The AI Job Search Blueprint",
    description: "A 67-page practical guide with 50 prompts to help you choose roles, improve your résumé, and prepare for interviews.",
    price: 100, status: "preview", image: "/assets/ai-job-search-blueprint-orange.webp",
    gallery: [jobGallery[1], jobGallery[4], { src: "/assets/samples/blueprint-page-16.png", alt: "A sample page from the AI Job Search Blueprint", label: "Sample page" }, jobGallery[0]],
    chips: ["67-page PDF", "50 AI prompts", "Job-search guide"],
    includes: ["The AI Job Search Blueprint PDF", "Prompts for roles, résumés, and interviews"],
    details: [["Tell me more", "The Blueprint helps you clarify the roles you want, communicate your value, and use AI prompts thoughtfully throughout your search."], ["What is inside", "The 67-page book includes 50 practical prompts for job search, résumé work, and interview preparation."], ["Book or bundle", "Choose the book alone for ₹100, or explore the ₹149 bundle for the book plus five supporting resources."], ["Delivery", "The standalone book checkout will open when its delivery flow is ready. The book is available now as part of the Job Search Bundle."]],
    related: "jobBundle", storyTitle: "A clearer job search starts with a better question.", story: "The Blueprint turns scattered advice into a guide you can work through with your own experience and target roles.",
  },
  genBook: {
    key: "genBook", href: "/books/beyond-the-prompt", kind: "book", eyebrow: "CAREERPILOT DIGITAL BOOK", title: "Beyond the Prompt",
    description: "A 212-page guide to understanding, using, and building with Generative AI, with 13 chapters and seven practical projects.",
    price: 299, status: "available", image: genGallery[0].src, gallery: genBookGallery,
    chips: ["212-page PDF", "13 chapters", "7 practical projects"],
    includes: ["212-page Beyond the Prompt digital PDF", "AI fundamentals, prompting, workflows, APIs, RAG and agents", "Seven practical projects and suggested solutions", "Reliability, privacy, security and responsible AI"],
    details: [["Tell me more", "Beyond the Prompt starts with plain-language foundations, then moves through everyday workflows to building and checking useful AI systems."], ["What is inside", "The book has 13 chapters across five parts, seven Python-based projects, review questions, exercises, suggested solutions, a glossary and references."], ["Two-book offer", "Choose Beyond the Prompt for ₹299, or get it with The AI Job Search Blueprint for ₹349 total. Both books are delivered as separate PDFs after payment."], ["Digital delivery", "After verified payment, download your PDF or PDFs immediately. Secure backup links are sent to your email and expire after seven days."]],
    related: "genBundle", storyTitle: "Go beyond asking better questions.", story: "Learn the ideas behind the tools, apply them to practical workflows, and explore what you can build next.",
  },
};
