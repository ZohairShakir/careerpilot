import { NextResponse } from "next/server";
import { capturedRoadmapPayment, verifyPaymentSignature } from "../../../../lib/razorpay";
import { recordRoadmapCapture } from "../../../../lib/roadmap-payment";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const orderId = typeof body.razorpay_order_id === "string" ? body.razorpay_order_id : "";
    const paymentId = typeof body.razorpay_payment_id === "string" ? body.razorpay_payment_id : "";
    const signature = typeof body.razorpay_signature === "string" ? body.razorpay_signature : "";
    if (!orderId || !paymentId || !signature || !verifyPaymentSignature(orderId, paymentId, signature)) return NextResponse.json({ error: "Payment verification failed." }, { status: 400 });
    const payment = await capturedRoadmapPayment(paymentId, orderId);
    if (!payment?.roadmapId) return NextResponse.json({ error: "This payment is not a valid roadmap order." }, { status: 400 });
    await recordRoadmapCapture(payment);
    return NextResponse.json({ verified: true, reference: payment.reference, email: payment.email }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    console.error("Roadmap payment verification failed", error instanceof Error ? error.message : error);
    return NextResponse.json({ error: "We could not confirm the roadmap payment." }, { status: 500 });
  }
}
