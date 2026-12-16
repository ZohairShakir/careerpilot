const RESEND_API = "https://api.resend.com/emails";
const ROADMAP_URL = "https://www.careerpilot.store/bundles/job-search#personalised-roadmap";

type WelcomePurchase = {
  paymentId: string;
  name: string | null;
  email: string | null;
};

function escapeHtml(value: string) {
  return value.replace(/[&<>"']/gu, character => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;" })[character] || character);
}

export async function sendPurchaseWelcome({ paymentId, name, email }: WelcomePurchase) {
  if (!email || !/^\S+@\S+\.\S+$/u.test(email)) throw new Error("Verified purchase has no welcome email recipient");
  const apiKey = process.env.RESEND_API_KEY?.trim();
  const from = process.env.RESEND_FROM_EMAIL?.trim();
  const replyTo = process.env.RESEND_REPLY_TO?.trim();
  if (!apiKey || !from) throw new Error("Welcome email is not configured");

  const firstName = name?.trim().split(/\s+/u)[0] || "there";
  const safeName = escapeHtml(firstName);
  const subject = "A personal thank you from CareerPilot";
  const text = `Hi ${firstName},\n\nThank you for choosing CareerPilot. It means a lot to us that you trusted us with a small part of your job search.\n\nWe built these resources because searching for a job can feel overwhelming, especially when you are just starting out. Our hope is that they help you take one clear step at a time and feel more confident about what comes next.\n\nThere is no need to do everything at once. Start with one role you care about, use the Quick Start guide for your first application, and build from there.\n\nIf you have a question or want to tell us how it is going, just reply to this email. We would love to hear from you.\n\nThank you again for being here. We are rooting for you.\n\nFounder, CareerPilot\n\nP.S. If you would like a plan shaped around your own background and goals, our optional Personalised Career Roadmap could be a helpful next step. It is a separate ₹199 service, and you can explore it whenever you are ready: ${ROADMAP_URL}`;
  const html = `<div style="max-width:600px;margin:0 auto;padding:36px 24px;color:#171916;font-family:Arial,sans-serif;line-height:1.7"><p style="color:#365846;font-size:13px;font-weight:700;letter-spacing:.08em;text-transform:uppercase">CareerPilot</p><h1 style="margin:18px 0;color:#17382b;font-family:Georgia,serif;font-size:40px;line-height:1.05;font-weight:400">A personal thank you.</h1><p>Hi ${safeName},</p><p>Thank you for choosing CareerPilot. It means a lot to us that you trusted us with a small part of your job search.</p><p>We built these resources because searching for a job can feel overwhelming, especially when you are just starting out. Our hope is that they help you take one clear step at a time and feel more confident about what comes next.</p><p>There is no need to do everything at once. Start with one role you care about, use the Quick Start guide for your first application, and build from there.</p><p>If you have a question or want to tell us how it is going, just reply to this email. We would love to hear from you.</p><p>Thank you again for being here. We are rooting for you.</p><p style="margin-top:32px;font-weight:700;color:#17382b">Founder, CareerPilot</p><p style="margin-top:28px;padding-top:20px;border-top:1px solid #e5e9e2;font-size:14px;color:#525a52"><strong>P.S.</strong> If you would like a plan shaped around your own background and goals, our optional <a href="${ROADMAP_URL}" style="color:#365846;font-weight:700">Personalised Career Roadmap</a> could be a helpful next step. It is a separate ₹199 service, and you can explore it whenever you are ready.</p></div>`;
  const response = await fetch(RESEND_API, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
      "Idempotency-Key": `careerpilot-founder-welcome/${paymentId}`,
    },
    body: JSON.stringify({ from, to: [email], subject, text, html, ...(replyTo ? { reply_to: replyTo } : {}) }),
    signal: AbortSignal.timeout(3_000),
  });
  const result = await response.json().catch(() => ({})) as { id?: string; message?: string; error?: { message?: string } };
  if (!response.ok || !result.id) throw new Error(result.message || result.error?.message || `Resend rejected welcome email (${response.status})`);
  return result.id;
}
