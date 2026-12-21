import crypto from "node:crypto";
import { analyticsConfigured, supabaseRequest } from "./supabase";
import type { CheckoutItem } from "./checkout-cart";

const API = "https://api.razorpay.com/v1";
export type BookOffer = "solo" | "two-books";
const bookOffers = {
  solo: { amount: 29900, productNote: "careerpilot-beyond-the-prompt" },
  "two-books": { amount: 34900, productNote: "careerpilot-two-books" },
} as const;

export const beyondThePromptItems: CheckoutItem[] = [{
  kind: "book", title: "Beyond the Prompt", price: 299, downloadProduct: "beyondThePrompt",
}];
export const twoBookItems: CheckoutItem[] = [
  beyondThePromptItems[0],
  { kind: "book", title: "The AI Job Search Blueprint", price: 50, downloadProduct: "blueprint" },
];

function authorization() {
  const id = process.env.RAZORPAY_KEY_ID;
  const secret = process.env.RAZORPAY_KEY_SECRET;
  if (!id || !secret) throw new Error("Razorpay is not configured");
  return `Basic ${Buffer.from(`${id}:${secret}`).toString("base64")}`;
}

export async function createBookOrder(name: string, email: string, offer: BookOffer) {
  if (!analyticsConfigured()) throw new Error("Purchase recording is not configured");
  const selected = bookOffers[offer];
  const response = await fetch(`${API}/orders`, {
    method: "POST",
    headers: { Authorization: authorization(), "Content-Type": "application/json" },
    body: JSON.stringify({
      amount: selected.amount, currency: "INR", receipt: `cp_btp_${crypto.randomBytes(10).toString("hex")}`,
      notes: { product: selected.productNote, name, email },
    }),
    cache: "no-store",
  });
  if (!response.ok) throw new Error("Could not create book order");
  const order = await response.json() as { id: string; amount: number; currency: string };
  if (order.amount !== selected.amount || order.currency !== "INR") throw new Error("Unexpected book order amount");
  await supabaseRequest("checkout_attempts", {
    method: "POST",
    body: JSON.stringify({ name, email, razorpay_order_id: order.id, amount: selected.amount, currency: "INR" }),
  }, "return=minimal");
  return { orderId: order.id, amount: order.amount, currency: order.currency, keyId: process.env.RAZORPAY_KEY_ID };
}

export async function capturedBookPayment(paymentId: string, expectedOrderId?: string) {
  const headers = { Authorization: authorization() };
  const paymentResponse = await fetch(`${API}/payments/${encodeURIComponent(paymentId)}`, { headers, cache: "no-store" });
  if (!paymentResponse.ok) throw new Error("Could not fetch book payment");
  const payment = await paymentResponse.json() as { status?: string; amount?: number; currency?: string; order_id?: string; email?: string };
  if (payment.status !== "captured" || payment.currency !== "INR" || !payment.order_id || (expectedOrderId && expectedOrderId !== payment.order_id)) return null;
  const orderResponse = await fetch(`${API}/orders/${encodeURIComponent(payment.order_id)}`, { headers, cache: "no-store" });
  if (!orderResponse.ok) throw new Error("Could not verify book order");
  const order = await orderResponse.json() as { amount?: number; currency?: string; notes?: Record<string, string> };
  const offer = (Object.keys(bookOffers) as BookOffer[]).find((key) => bookOffers[key].productNote === order.notes?.product);
  if (!offer || order.amount !== bookOffers[offer].amount || payment.amount !== bookOffers[offer].amount || order.currency !== "INR") return null;
  return { paymentId, orderId: payment.order_id, amount: bookOffers[offer].amount, name: order.notes?.name || null, email: order.notes?.email || payment.email || null, offer, items: offer === "two-books" ? twoBookItems : beyondThePromptItems };
}

export async function recordBookCapture(payment: NonNullable<Awaited<ReturnType<typeof capturedBookPayment>>>) {
  if (!analyticsConfigured()) throw new Error("Purchase recording is not configured");
  const attempts = await supabaseRequest<Array<{ id: string }>>(`checkout_attempts?razorpay_order_id=eq.${encodeURIComponent(payment.orderId)}&select=id&limit=1`);
  const attempt = attempts?.[0];
  if (!attempt) throw new Error("Book checkout attempt was not recorded");
  await supabaseRequest(`checkout_attempts?id=eq.${attempt.id}`, {
    method: "PATCH", body: JSON.stringify({ status: "captured", updated_at: new Date().toISOString() }),
  });
  await supabaseRequest("purchases?on_conflict=razorpay_payment_id", {
    method: "POST",
    body: JSON.stringify({ checkout_attempt_id: attempt.id, razorpay_order_id: payment.orderId, razorpay_payment_id: payment.paymentId, email: payment.email, amount: payment.amount, currency: "INR", status: "captured" }),
  }, "resolution=ignore-duplicates,return=minimal");
}
