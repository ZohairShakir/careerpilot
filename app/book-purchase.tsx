"use client";

import { FormEvent, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { track } from "./analytics";
import { loadRazorpayCheckout } from "./razorpay-client";

type PaymentResponse = { razorpay_order_id: string; razorpay_payment_id: string; razorpay_signature: string };

export default function BookPurchase() {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [pendingPayment, setPendingPayment] = useState<PaymentResponse | null>(null);
  const nameRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!open) return;
    nameRef.current?.focus();
    const onKeyDown = (event: KeyboardEvent) => { if (event.key === "Escape" && !loading) setOpen(false); };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, loading]);

  async function verify(payment: PaymentResponse) {
    setLoading(true);
    setError("");
    setPendingPayment(payment);
    try {
      const response = await fetch("/api/razorpay/book-verify", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payment) });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Payment confirmation is pending. Please retry confirmation.");
      window.location.assign(result.thankYouUrl);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Payment confirmation is pending. Please retry confirmation.");
      setLoading(false);
    }
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pendingPayment) return void verify(pendingPayment);
    setLoading(true);
    setError("");
    const data = new FormData(event.currentTarget);
    const name = String(data.get("name") || "").trim();
    const email = String(data.get("email") || "").trim();
    try {
      const checkoutReady = loadRazorpayCheckout();
      const response = await fetch("/api/razorpay/book-order", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ name, email }) });
      const order = await response.json();
      if (!response.ok) throw new Error(order.error || "Checkout is unavailable");
      await checkoutReady;
      if (!window.Razorpay) throw new Error("Secure checkout could not load");
      track("checkout_details_submitted", { product: "beyond_the_prompt", value: order.amount / 100, placement: "gen_book_page" });
      const checkout = new window.Razorpay({
        key: order.keyId, amount: order.amount, currency: order.currency, name: "CareerPilot", description: "Beyond the Prompt · Digital PDF", order_id: order.orderId,
        prefill: { name, email }, theme: { color: "#0d32a9" },
        handler: (payment: PaymentResponse) => { void verify(payment); },
        modal: { ondismiss: () => { track("checkout_dismissed", { orderId: order.orderId, product: "beyond_the_prompt" }); setLoading(false); } },
      });
      checkout.on("payment.failed", result => {
        track("payment_failed", { orderId: result.error?.metadata?.order_id || order.orderId, product: "beyond_the_prompt" });
        setError(result.error?.description || "Payment failed. Please try another payment method.");
        setLoading(false);
      });
      track("razorpay_opened", { orderId: order.orderId, product: "beyond_the_prompt", value: order.amount / 100 });
      checkout.open();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Checkout is unavailable");
      setLoading(false);
    }
  }

  return <>
    <button type="button" className="cp-product-buy" onClick={() => { setOpen(true); track("checkout_opened", { product: "beyond_the_prompt", value: 299, placement: "gen_book_page" }); }}>Get instant access — ₹299</button>
    <p className="cp-book-delivery-note">Secure payment · Immediate PDF download · Email backup</p>
    {open ? <div className="cp-book-checkout-overlay" role="presentation" onMouseDown={event => { if (event.target === event.currentTarget && !loading) setOpen(false); }}>
      <div className="cp-book-checkout" role="dialog" aria-modal="true" aria-labelledby="cp-book-checkout-title">
        <header><div><span>BEYOND THE PROMPT</span><h2 id="cp-book-checkout-title">Your book, ready to read.</h2></div><button type="button" aria-label="Close checkout" onClick={() => setOpen(false)} disabled={loading}>×</button></header>
        <div className="cp-book-checkout-summary"><span>212-page digital PDF</span><strong>₹299</strong></div>
        <form onSubmit={submit}>
          <label>Full name<input ref={nameRef} name="name" autoComplete="name" required minLength={2} maxLength={120} disabled={Boolean(pendingPayment)} /></label>
          <label>Email for your download<input name="email" type="email" autoComplete="email" required maxLength={160} disabled={Boolean(pendingPayment)} /></label>
          <p>Your PDF will be available right after verified payment. We’ll send a seven-day backup link to this email.</p>
          <button type="submit" disabled={loading}>{loading ? "Confirming securely…" : pendingPayment ? "Retry payment confirmation" : "Continue to secure payment →"}</button>
          {error ? <p className="cp-book-checkout-error" role="alert">{error}</p> : null}
          <small>By continuing, you agree to our <Link href="/terms">terms</Link> and <Link href="/digital-delivery">digital delivery policy</Link>.</small>
        </form>
      </div>
    </div> : null}
  </>;
}
