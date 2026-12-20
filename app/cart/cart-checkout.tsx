"use client";

import { FormEvent, useEffect, useState } from "react";
import { analyticsContext, track } from "../analytics";
import { useOffer } from "../offer-provider";
import { loadRazorpayCheckout } from "../razorpay-client";

export default function CartCheckout({ placement, source, plannerSlugs = [], totalPrice }: { placement?: string; source?: "job_fit_offer"; plannerSlugs?: string[]; totalPrice?: number }) {
  const { offer, refresh } = useOffer();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [quotedPrice, setQuotedPrice] = useState<number | null>(null);
  const [pendingPayment, setPendingPayment] = useState<{ payment: Record<string, string>; amount: number; priceTier: string } | null>(null);
  const checkoutPrice = quotedPrice ?? totalPrice ?? offer.currentPrice;
  const savings = Math.max(0, offer.regularPrice - checkoutPrice);

  useEffect(() => { track("checkout_opened", { placement: placement || "cart", value: offer.currentPrice }); void loadRazorpayCheckout().catch(() => undefined); }, [placement, offer.currentPrice]);

  async function verify(pending: NonNullable<typeof pendingPayment>) {
    setPendingPayment(pending);
    setLoading(true);
    setError("");
    try {
      const verified = await fetch("/api/razorpay/verify", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(pending.payment) });
      const result = await verified.json();
      if (!verified.ok) throw new Error(result.error || "Payment confirmation is pending. Please retry confirmation.");
      if (source === "job_fit_offer") track("lead_to_purchase", { paymentId: pending.payment.razorpay_payment_id, value: pending.amount / 100, price_tier: pending.priceTier });
      window.location.assign(result.thankYouUrl);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Payment confirmation is pending. Please retry confirmation.");
      setLoading(false);
    }
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pendingPayment) return void verify(pendingPayment);
    setLoading(true); setError("");
    const data = new FormData(event.currentTarget);
    const name = String(data.get("name") || "");
    const email = String(data.get("email") || "");
    const context = analyticsContext();
    const checkoutReady = loadRazorpayCheckout();
    try {
      const response = await fetch("/api/razorpay/order", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ name, email, plannerSlugs, ...context }) });
      const order = await response.json();
      if (!response.ok) throw new Error(order.error || "Checkout is unavailable");
      setQuotedPrice(order.amount / 100);
      void refresh();
      track("checkout_details_submitted", { value: order.amount / 100, placement: placement || "cart", price_tier: order.priceTier });
      await checkoutReady;
      if (!window.Razorpay) throw new Error("Secure checkout could not load");
      const checkout = new window.Razorpay!({
        key: order.keyId, amount: order.amount, currency: order.currency, name: "Career Pilot", description: plannerSlugs.length ? "CareerPilot bundle and planner" : "AI Job Search Bundle", order_id: order.orderId, prefill: { name, email }, theme: { color: "#365846" },
        handler: (payment: Record<string, string>) => { void verify({ payment: { ...payment, sessionId: context.sessionId }, amount: order.amount, priceTier: order.priceTier }); },
        modal: { ondismiss: () => { track("checkout_dismissed", { orderId: order.orderId }); setLoading(false); } },
      });
      checkout.on("payment.failed", response => { track("payment_failed", { orderId: response.error?.metadata?.order_id || order.orderId, reason: response.error?.description || "unknown" }); setError(response.error?.description || "The payment failed. Please try another payment method."); setLoading(false); });
      track("razorpay_opened", { orderId: order.orderId, value: order.amount / 100, price_tier: order.priceTier });
      checkout.open();
    } catch (err) { setError(err instanceof Error ? err.message : "Something went wrong"); setLoading(false); }
  }

  return <form className="cart-checkout-form" onSubmit={submit}><div className="cart-price"><span>{savings > 0 ? <del>₹{offer.regularPrice}</del> : null} {plannerSlugs.length ? "CareerPilot bundle + planner" : "CareerPilot AI Job Search Bundle"} <em>{savings > 0 ? `You save ₹${savings}` : "One-time payment"}</em></span><strong>₹{checkoutPrice}</strong></div><label>Your full name<input name="name" autoComplete="name" required minLength={2} maxLength={120} disabled={Boolean(pendingPayment)} /></label><label>Email<input name="email" type="email" autoComplete="email" required maxLength={160} disabled={Boolean(pendingPayment)} /></label><p className="cart-email-note">Please double-check your email address before continuing. Your delivery links will be sent there after payment verification.</p><button className="buy-button" disabled={loading}>{loading ? "Confirming securely…" : pendingPayment ? "Retry payment confirmation →" : "Proceed to secure payment →"}</button>{error ? <p className="form-error" role="alert">{error}</p> : null}<small>By continuing, you agree to our <a href="/terms">terms</a> and <a href="/digital-delivery">digital delivery policy</a>.</small></form>;
}
