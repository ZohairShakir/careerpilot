const RESEND_API = "https://api.resend.com/emails";
const ROADMAP_URL = "https://www.careerpilot.store/bundles/job-search#personalised-roadmap";

export type WelcomeProduct = "job-search-bundle" | "gen-ai-book" | "two-books" | "gen-ai-bundle";
type WelcomePurchase = { paymentId: string; name: string | null; email: string | null; product: WelcomeProduct };

function escapeHtml(value: string) {
  return value.replace(/[&<>"']/gu, character => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;" })[character] || character);
}

export function buildPurchaseWelcome(name: string | null, product: WelcomeProduct) {
  const firstName = name?.trim().split(/\s+/u)[0] || "there";
  const hasRoadmapPostscript = product === "job-search-bundle" || product === "two-books";
  const sharedEnding = [
    "If you have a question or want to tell us how it is going, just reply to this email. We would love to hear from you.",
    "Thank you again for being here. We are rooting for you.",
  ];
  const paragraphs = product === "job-search-bundle" ? [
    `Hi ${firstName},`,
    "Thank you for choosing CareerPilot. It means a lot to us that you trusted us with a small part of your job search.",
    "We built these resources because searching for a job can feel overwhelming, especially when you are just starting out. Our hope is that they help you take one clear step at a time and feel more confident about what comes next.",
    "There is no need to do everything at once. Start with one role you care about, use the Quick Start guide for your first application, and build from there.",
    ...sharedEnding,
  ] : product === "two-books" ? [
    `Hi ${firstName},`,
    "Thank you for choosing CareerPilot. It means a lot to us that you trusted us with a small part of your learning journey.",
    "We created these books to help you use AI with more clarity and confidence, whether you are exploring what it can do or putting it to work in your job search. Our hope is that they give you practical ideas you can use right away.",
    "There is no need to do everything at once. Start with one chapter that speaks to what you need today, try one idea, and build from there.",
    ...sharedEnding,
  ] : [
    `Hi ${firstName},`,
    "Thank you for choosing CareerPilot. It means a lot to us that you trusted us with a small part of your learning journey.",
    product === "gen-ai-bundle"
      ? "We built this Gen AI collection to help you understand the ideas, use the tools with confidence, and turn what you learn into something practical. We hope it gives you a clear place to start."
      : "We wrote Beyond the Prompt to help you understand Generative AI, use it with confidence, and build something practical. We hope it gives you a clear place to start.",
    product === "gen-ai-bundle"
      ? "There is no need to do everything at once. Start with the book, choose one exercise that interests you, and build from there."
      : "There is no need to do everything at once. Start with one chapter that interests you, try an idea, and build from there.",
    ...sharedEnding,
  ];
  const postscript = `P.S. If you would like a plan shaped around your own background and goals, our optional Personalised Career Roadmap could be a helpful next step. It is a separate ₹199 service, and you can explore it whenever you are ready: ${ROADMAP_URL}`;
  const text = [...paragraphs, "Founder, CareerPilot", ...(hasRoadmapPostscript ? [postscript] : [])].join("\n\n");
  const html = `<div style="max-width:600px;margin:0 auto;padding:36px 24px;color:#171916;font-family:Arial,sans-serif;line-height:1.7"><p style="color:#365846;font-size:13px;font-weight:700;letter-spacing:.08em;text-transform:uppercase">CareerPilot</p><h1 style="margin:18px 0;color:#17382b;font-family:Georgia,serif;font-size:40px;line-height:1.05;font-weight:400">A personal thank you.</h1>${paragraphs.map(paragraph => `<p>${escapeHtml(paragraph)}</p>`).join("")}<p style="margin-top:32px;font-weight:700;color:#17382b">Founder, CareerPilot</p>${hasRoadmapPostscript ? `<p style="margin-top:28px;padding-top:20px;border-top:1px solid #e5e9e2;font-size:14px;color:#525a52"><strong>P.S.</strong> If you would like a plan shaped around your own background and goals, our optional <a href="${ROADMAP_URL}" style="color:#365846;font-weight:700">Personalised Career Roadmap</a> could be a helpful next step. It is a separate ₹199 service, and you can explore it whenever you are ready.</p>` : ""}</div>`;
  return { subject: "A personal thank you from CareerPilot", text, html };
}

export async function sendPurchaseWelcome({ paymentId, name, email, product }: WelcomePurchase) {
  if (!email || !/^\S+@\S+\.\S+$/u.test(email)) throw new Error("Verified purchase has no welcome email recipient");
  const apiKey = process.env.RESEND_API_KEY?.trim();
  const from = process.env.RESEND_FROM_EMAIL?.trim();
  const replyTo = process.env.RESEND_REPLY_TO?.trim();
  if (!apiKey || !from) throw new Error("Welcome email is not configured");
  const response = await fetch(RESEND_API, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
      "Idempotency-Key": `careerpilot-founder-welcome/${paymentId}`,
    },
    body: JSON.stringify({ from, to: [email], ...buildPurchaseWelcome(name, product), ...(replyTo ? { reply_to: replyTo } : {}) }),
    signal: AbortSignal.timeout(3_000),
  });
  const result = await response.json().catch(() => ({})) as { id?: string; message?: string; error?: { message?: string } };
  if (!response.ok || !result.id) throw new Error(result.message || result.error?.message || `Resend rejected welcome email (${response.status})`);
  return result.id;
}
