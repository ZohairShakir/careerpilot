import { createRoadmapSignedUrl, roadmapOrder } from "./roadmap";
import { supabaseRequest } from "./supabase";

const RESEND_API = "https://api.resend.com/emails";

function escapeHtml(value: string) {
  return value.replace(/[&<>"']/gu, character => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;" })[character] || character);
}

export async function deliverRoadmap(id: string) {
  const order = await roadmapOrder(id);
  if (!order || !order.deliverable_path || !["completed", "delivered"].includes(order.status)) throw new Error("Upload the completed roadmap before sending it");
  if (order.status === "delivered") return { status: "delivered" as const };
  const apiKey = process.env.RESEND_API_KEY?.trim();
  const from = process.env.RESEND_FROM_EMAIL?.trim();
  if (!apiKey || !from) throw new Error("Email delivery is not configured");
  const link = await createRoadmapSignedUrl(order.deliverable_path);
  const firstName = order.name.trim().split(/\s+/u)[0] || order.name;
  const safeName = escapeHtml(firstName);
  const safeReference = escapeHtml(order.order_reference);
  const safeLink = escapeHtml(link);
  const subject = "Your Personalised Career Roadmap is Ready!";
  const response = await fetch(RESEND_API, {
    method: "POST",
    headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json", "Idempotency-Key": `careerpilot-roadmap/${order.id}` },
    body: JSON.stringify({
      from,
      to: [order.email],
      subject,
      text: `Hi ${firstName},\n\nYour Personalised Career Roadmap is ready.\n\nOrder reference: ${order.order_reference}\nDownload your roadmap: ${link}\n\nIf you have any questions, reply to this email or contact arkzlab@gmail.com.`,
      html: `<div style="max-width:600px;margin:0 auto;padding:36px 24px;color:#171916;font-family:Arial,sans-serif;line-height:1.6"><p style="color:#2457ff;font-size:13px;font-weight:700;letter-spacing:.08em;text-transform:uppercase">CareerPilot</p><h1 style="margin:18px 0;color:#0a1633;font-size:34px;line-height:1.08">Your Personalised Career Roadmap is Ready!</h1><p>Hi ${safeName}, your roadmap has been prepared around the goals and background you shared with us.</p><p style="font-size:13px;color:#66758f">Order reference: <strong>${safeReference}</strong></p><p><a href="${safeLink}" style="display:block;margin:28px 0;padding:16px 20px;background:#2457ff;color:#fff;text-align:center;text-decoration:none;font-weight:700">Download your roadmap</a></p><p style="font-size:13px;color:#66758f">This secure link is private to your order. Need help? Reply to this email or contact arkzlab@gmail.com.</p></div>`,
    }),
    signal: AbortSignal.timeout(5000),
  });
  const result = await response.json().catch(() => ({})) as { id?: string; message?: string; error?: { message?: string } };
  if (!response.ok || !result.id) {
    const message = result.message || result.error?.message || `Resend rejected delivery (${response.status})`;
    await supabaseRequest(`roadmap_orders?id=eq.${encodeURIComponent(id)}`, { method: "PATCH", body: JSON.stringify({ delivery_error: message.slice(0, 500), updated_at: new Date().toISOString() }) });
    throw new Error(message);
  }
  await supabaseRequest(`roadmap_orders?id=eq.${encodeURIComponent(id)}&status=eq.completed`, { method: "PATCH", body: JSON.stringify({ status: "delivered", delivered_at: new Date().toISOString(), delivery_message_id: result.id, delivery_error: null, updated_at: new Date().toISOString() }) });
  return { status: "delivered" as const, messageId: result.id };
}
