import { NextResponse } from "next/server";
import { capturedBookPayment, recordBookCapture } from "../../../../lib/book-checkout";
import { deliverVerifiedPurchase } from "../../../../lib/purchase-delivery";
import { verifyPaymentSignature } from "../../../../lib/razorpay";
import { createPurchaseReceipt, RECEIPT_COOKIE } from "../../../../lib/purchase-receipt";
import { downloadProductsForItems } from "../../../../lib/checkout-cart";
import { sendPurchaseWelcome } from "../../../../lib/purchase-welcome";

export async function POST(request: Request) {
  try {
    const body = await request.json() as Record<string, unknown>;
    const orderId = body.razorpay_order_id;
    const paymentId = body.razorpay_payment_id;
    const signature = body.razorpay_signature;
    if (typeof orderId !== "string" || typeof paymentId !== "string" || typeof signature !== "string" || !verifyPaymentSignature(orderId, paymentId, signature)) {
      return NextResponse.json({ error: "Payment verification failed." }, { status: 400 });
    }
    const payment = await capturedBookPayment(paymentId, orderId);
    if (!payment) return NextResponse.json({ error: "Your payment is verified but capture is still pending. Please try again shortly." }, { status: 409 });
    await recordBookCapture(payment);
    let emailDelivery: "sent" | "processing" = "processing";
    try {
      const delivery = await deliverVerifiedPurchase({ ...payment, priceTier: "legacy", requestUrl: request.url });
      emailDelivery = delivery.status;
    } catch (error) {
      console.error("Book delivery email is pending", error instanceof Error ? error.message : error);
    }
    try {
      await sendPurchaseWelcome({ paymentId, name: payment.name, email: payment.email, product: payment.offer === "two-books" ? "two-books" : "gen-ai-book" });
    } catch (error) {
      console.error("Founder welcome email is pending", error instanceof Error ? error.message : error);
    }
    const expiresAt = Date.now() + 15 * 60 * 1000;
    const response = NextResponse.json({ emailDelivery, thankYouUrl: "/thank-you" });
    response.cookies.set(RECEIPT_COOKIE, createPurchaseReceipt({ paymentId, orderId, amount: payment.amount, priceTier: "legacy", downloadProducts: downloadProductsForItems(payment.items), deliveryStatus: emailDelivery, expiresAt }), {
      httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/thank-you", maxAge: 15 * 60,
    });
    response.headers.set("Cache-Control", "no-store");
    return response;
  } catch (error) {
    console.error("Book payment verification failed", error instanceof Error ? error.message : error);
    return NextResponse.json({ error: "We could not confirm the payment. Contact support with your payment ID." }, { status: 500 });
  }
}
