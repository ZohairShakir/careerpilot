"use client";

import { FormEvent, useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { track } from "./analytics";
import { loadRazorpayCheckout } from "./razorpay-client";
import { useGenBookOffer } from "./gen-book-offer";
import BookTestimonials from "./book-testimonials";

type PaymentResponse = { razorpay_order_id: string; razorpay_payment_id: string; razorpay_signature: string };

export default function BookPurchase() {
  const { selected, setSelected } = useGenBookOffer();
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [pendingPayment, setPendingPayment] = useState<PaymentResponse | null>(null);
  const nameRef = useRef<HTMLInputElement>(null);
  const price = selected === "two-books" ? 349 : 299;
  const productName = selected === "two-books" ? "Beyond the Prompt + AI Job Search Blueprint" : "Beyond the Prompt";
  const analyticsProduct = selected === "two-books" ? "careerpilot_two_books" : "beyond_the_prompt";

  function openCheckout(placement: string) {
    setOpen(true);
    track("checkout_opened", { product: analyticsProduct, value: price, placement });
  }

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
      const response = await fetch("/api/razorpay/book-order", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ name, email, offer: selected }) });
      const order = await response.json();
      if (!response.ok) throw new Error(order.error || "Checkout is unavailable");
      await checkoutReady;
      if (!window.Razorpay) throw new Error("Secure checkout could not load");
      track("checkout_details_submitted", { product: analyticsProduct, value: order.amount / 100, placement: "gen_book_page" });
      const checkout = new window.Razorpay({
        key: order.keyId, amount: order.amount, currency: order.currency, name: "CareerPilot", description: `${productName} · Digital PDF${selected === "two-books" ? "s" : ""}`, order_id: order.orderId,
        prefill: { name, email }, theme: { color: "#0d32a9" },
        handler: (payment: PaymentResponse) => { void verify(payment); },
        modal: { ondismiss: () => { track("checkout_dismissed", { orderId: order.orderId, product: analyticsProduct }); setLoading(false); } },
      });
      checkout.on("payment.failed", result => {
        track("payment_failed", { orderId: result.error?.metadata?.order_id || order.orderId, product: analyticsProduct });
        setError(result.error?.description || "Payment failed. Please try another payment method.");
        setLoading(false);
      });
      track("razorpay_opened", { orderId: order.orderId, product: analyticsProduct, value: order.amount / 100 });
      checkout.open();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Checkout is unavailable");
      setLoading(false);
    }
  }

  return <>
    <p className="cp-product-choice-label">Choose your books:</p>
    <div className="cp-product-options cp-book-options" role="group" aria-label="Choose your book purchase">
      <button type="button" aria-pressed={selected === "solo"} disabled={loading || Boolean(pendingPayment)} onClick={() => setSelected("solo")}><span className="cp-book-option-art"><Image src="/assets/beyond-the-prompt-cutout-thumb.webp" alt="" width={54} height={54} unoptimized sizes="54px" /></span><span className="cp-book-option-copy"><span>Beyond the Prompt</span><strong>₹299</strong><small>Gen AI book</small></span></button>
      <button type="button" aria-pressed={selected === "two-books"} disabled={loading || Boolean(pendingPayment)} onClick={() => setSelected("two-books")}><span className="cp-book-option-art cp-book-option-art--pair"><Image src="/assets/beyond-the-prompt-cutout-thumb.webp" alt="" width={54} height={54} unoptimized sizes="54px" /><Image src="/assets/ai-job-search-blueprint-cutout-thumb.webp" alt="" width={54} height={54} unoptimized sizes="54px" /></span><span className="cp-book-option-copy"><span>Both books</span><strong>₹349</strong><small>+ AI Job Search Blueprint · Save ₹50</small></span></button>
    </div>
    <div className="cp-product-price"><strong>₹{price}</strong></div>
    <button type="button" className="cp-product-buy" onClick={() => openCheckout("gen_book_page")}>Get {selected === "two-books" ? "both books" : "instant access"} — ₹{price}</button>
    <p className="cp-book-delivery-note">Secure payment · Immediate PDF {selected === "two-books" ? "downloads" : "download"} · Email backup</p>
    <BookTestimonials />
    {!open ? <button type="button" className="cp-book-sticky-bar" onClick={() => openCheckout("gen_book_sticky_bar")} aria-label={`Get ${productName} for ₹${price}`}><span className="cp-book-sticky-product"><span className={`cp-book-sticky-art${selected === "two-books" ? " cp-book-sticky-art--pair" : ""}`}><Image src="/assets/beyond-the-prompt-cutout-thumb.webp" alt="" width={54} height={60} unoptimized sizes="54px" />{selected === "two-books" ? <Image src="/assets/ai-job-search-blueprint-cutout-thumb.webp" alt="" width={54} height={60} unoptimized sizes="54px" /> : null}</span><span className="cp-book-sticky-copy"><strong>{selected === "two-books" ? "Both CareerPilot books" : "Beyond the Prompt"}</strong><small>Digital PDF{selected === "two-books" ? "s" : ""}</small><em>₹{price}</em></span></span><span className="cp-book-sticky-cta" aria-hidden="true">Get it now</span></button> : null}
    {open ? <div className="cp-book-checkout-overlay" role="presentation" onMouseDown={event => { if (event.target === event.currentTarget && !loading) setOpen(false); }}>
      <div className="cp-book-checkout" role="dialog" aria-modal="true" aria-labelledby="cp-book-checkout-title">
        <header><div><span>CAREERPILOT DIGITAL BOOKS</span><h2 id="cp-book-checkout-title">{selected === "two-books" ? "Both books, ready to read." : "Your book, ready to read."}</h2></div><button type="button" aria-label="Close checkout" onClick={() => setOpen(false)} disabled={loading}>×</button></header>
        <div className="cp-book-checkout-summary"><span>{productName}{selected === "two-books" ? " · 2 PDFs" : " · 212-page PDF"}</span><strong>₹{price}</strong></div>
        <form onSubmit={submit}>
          <label>Full name<input ref={nameRef} name="name" autoComplete="name" required minLength={2} maxLength={120} disabled={Boolean(pendingPayment)} /></label>
          <label>Email for your download<input name="email" type="email" autoComplete="email" required maxLength={160} disabled={Boolean(pendingPayment)} /></label>
          <p>Your {selected === "two-books" ? "PDFs will" : "PDF will"} be available right after verified payment. We’ll send seven-day backup {selected === "two-books" ? "links" : "link"} to this email.</p>
          <button type="submit" disabled={loading}>{loading ? "Confirming securely…" : pendingPayment ? "Retry payment confirmation" : "Continue to secure payment →"}</button>
          {error ? <p className="cp-book-checkout-error" role="alert">{error}</p> : null}
          <small>By continuing, you agree to our <Link href="/terms">terms</Link> and <Link href="/digital-delivery">digital delivery policy</Link>.</small>
        </form>
      </div>
    </div> : null}
  </>;
}
