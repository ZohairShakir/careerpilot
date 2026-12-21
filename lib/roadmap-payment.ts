import { supabaseRequest } from "./supabase";
import type { capturedRoadmapPayment } from "./razorpay";

type CapturedRoadmapPayment = NonNullable<Awaited<ReturnType<typeof capturedRoadmapPayment>>>;

export async function recordRoadmapCapture(payment: CapturedRoadmapPayment) {
  if (!payment.roadmapId) throw new Error("Roadmap payment has no order reference");
  const filter = `roadmap_orders?id=eq.${encodeURIComponent(payment.roadmapId)}&razorpay_order_id=eq.${encodeURIComponent(payment.orderId)}`;
  const updated = await supabaseRequest<unknown[]>(`${filter}&status=eq.pending_payment`, {
    method: "PATCH",
    body: JSON.stringify({ razorpay_payment_id: payment.paymentId, status: "paid", paid_at: new Date().toISOString(), updated_at: new Date().toISOString() }),
  }, "return=representation");
  if (updated?.length) return;
  const existing = await supabaseRequest<Array<{ razorpay_payment_id: string | null; status: string }>>(`${filter}&select=razorpay_payment_id,status&limit=1`);
  if (existing?.[0]?.razorpay_payment_id !== payment.paymentId || existing[0].status === "pending_payment") {
    throw new Error("Roadmap order could not be recorded");
  }
}
