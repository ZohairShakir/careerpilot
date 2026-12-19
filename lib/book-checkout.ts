import crypto from "node:crypto";
import { analyticsConfigured, supabaseRequest } from "./supabase";
import type { CheckoutItem } from "./checkout-cart";

const API = "https://api.razorpay.com/v1";
const BOOK_AMOUNT = 29900;
const PRODUCT_NOTE = "careerpilot-beyond-the-prompt";

export const beyondThePromptItems: CheckoutItem[] = [{
  kind: "book", title: "Beyond the Prompt", price: BOOK_AMOUNT / 100, downloadProduct: "beyondThePrompt",
}];

function authorization() {
  const id = process.env.RAZORPAY_KEY_ID;
  const secret = process.env.RAZORPAY_KEY_SECRET;
  if (!id || !secret) throw new Error("Razorpay is not configured");
  return `Basic ${Buffer.from(`${id}:${secret}`).toString("base64")}`;
}

export async function createBookOrder(name: string, email: string) {
  if (!analyticsConfigured()) throw new Error("Purchase recording is not configured");
  const response = await fetch(`${API}/orders`, {
    method: "POST",
    headers: { Authorization: authorization(), "Content-Type": "application/json" },
    body: JSON.stringify({
      amount: BOOK_AMOUNT, currency: "INR", receipt: `cp_btp_${crypto.randomBytes(10).toString("hex")}`,
      notes: { product: PRODUCT_NOTE, name, email },
    }),
    cache: "no-store",
  });
  if (!response.ok) throw new Error("Could not create book order");
  const order = await response.json() as { id: string; amount: number; currency: string };
  if (order.amount !== BOOK_AMOUNT || order.currency !== "INR") throw new Error("Unexpected book order amount");
  await supabaseRequest("checkout_attempts", {
    method: "POST",
    body: JSON.stringify({ name, email, razorpay_order_id: order.id, amount: BOOK_AMOUNT, currency: "INR" }),
  }, "return=minimal");
  return { orderId: order.id, amount: order.amount, currency: order.currency, keyId: process.env.RAZORPAY_KEY_ID };
}

export async function capturedBookPayment(paymentId: string, expectedOrderId?: string) {
  const headers = { Authorization: authorization() };
  const paymentResponse = await fetch(`${API}/payments/${encodeURIComponent(paymentId)}`, { headers, cache: "no-store" });
  if (!paymentResponse.ok) throw new Error("Could not fetch book payment");
  const payment = await paymentResponse.json() as { status?: string; amount?: number; currency?: string; order_id?: string; email?: string };
  if (payment.status !== "captured" || payment.amount !== BOOK_AMOUNT || payment.currency !== "INR" || !payment.order_id || (expectedOrderId && expectedOrderId !== payment.order_id)) return null;
  const orderResponse = await fetch(`${API}/orders/${encodeURIComponent(payment.order_id)}`, { headers, cache: "no-store" });
  if (!orderResponse.ok) throw new Error("Could not verify book order");
  const order = await orderResponse.json() as { amount?: number; currency?: string; notes?: Record<string, string> };
  if (order.amount !== BOOK_AMOUNT || order.currency !== "INR" || order.notes?.product !== PRODUCT_NOTE) return null;
  return { paymentId, orderId: payment.order_id, amount: BOOK_AMOUNT, name: order.notes.name || null, email: order.notes.email || payment.email || null, items: beyondThePromptItems };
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
    body: JSON.stringify({ checkout_attempt_id: attempt.id, razorpay_order_id: payment.orderId, razorpay_payment_id: payment.paymentId, email: payment.email, amount: BOOK_AMOUNT, currency: "INR", status: "captured" }),
  }, "resolution=ignore-duplicates,return=minimal");
}
