"use client";

import { useEffect } from "react";
import { track } from "../analytics";

type Download = { label: string; url: string };

export default function PurchaseSuccess({ paymentId, orderId, value, priceTier, downloads, deliveryStatus, isBook, isTwoBooks }: {
  paymentId: string;
  orderId: string;
  value: number;
  priceTier: string;
  downloads: Download[];
  deliveryStatus: "sent" | "processing";
  isBook: boolean;
  isTwoBooks: boolean;
}) {
  useEffect(() => {
    const key = `careerpilot_purchase_tracked_${orderId}`;
    if (localStorage.getItem(key)) return;
    track("payment_captured", { paymentId, orderId, value, price_tier: priceTier, product: isTwoBooks ? "careerpilot_two_books" : isBook ? "beyond_the_prompt" : "job_search_bundle" });
    localStorage.setItem(key, "1");
  }, [paymentId, orderId, value, priceTier, isBook, isTwoBooks]);

  const primary = downloads[0];
  return <section className="purchase-complete" data-clarity-mask="true">
    <div className="purchase-complete-intro">
      <span className="purchase-complete-mark" aria-hidden="true">✓</span>
      <p>Payment successful</p>
      <h1>Your {isTwoBooks ? "books are" : isBook ? "book is" : "bundle is"} ready to download.</h1>
      <span>Verified payment · ₹{value}</span>
    </div>

    <section className="purchase-download-card" aria-labelledby="instant-download-title">
      <div>
        <p>Instant access</p>
        <h2 id="instant-download-title">Download {isTwoBooks ? "your two books" : isBook ? "Beyond the Prompt" : "the complete bundle"}</h2>
        <span>{isTwoBooks ? "Both digital books are ready as separate PDFs." : isBook ? "Your 212-page digital book is ready as a PDF." : "The complete ZIP includes all six CareerPilot resources."}</span>
      </div>
      <div className={isTwoBooks ? "purchase-book-downloads" : "purchase-single-download"}><a className="bundle-download" href={primary.url} onClick={() => track(isBook ? "product_downloaded" : "bundle_downloaded", { file: isBook ? "beyond_the_prompt" : "complete_bundle" })}>
        Download {isBook ? "Beyond the Prompt" : "ZIP"} <span aria-hidden="true">↓</span>
      </a>{isTwoBooks && downloads[1] ? <a className="bundle-download" href={downloads[1].url} onClick={() => track("product_downloaded", { file: "ai_job_search_blueprint" })}>Download AI Job Search Blueprint <span aria-hidden="true">↓</span></a> : null}</div>
      <small>{isTwoBooks ? "These private links expire" : "This private link expires"} in 15 minutes.</small>
    </section>

    <section className="purchase-delivery-status" aria-label="Order delivery status">
      <article><span aria-hidden="true">1</span><div><b>Payment verified</b><p>Razorpay confirmed your payment securely.</p></div></article>
      <article><span aria-hidden="true">2</span><div><b>Download ready</b><p>Your {isTwoBooks ? "PDFs are" : isBook ? "PDF is" : "complete ZIP is"} available above now.</p></div></article>
      <article><span aria-hidden="true">3</span><div><b>{deliveryStatus === "sent" ? "Backup email sent" : "Backup email processing"}</b><p>{deliveryStatus === "sent" ? "A seven-day backup link was sent to your email." : "We’re preparing a seven-day backup link for your email."}</p></div></article>
    </section>

    {!isBook ? <details className="individual-downloads">
      <summary>Need a single file instead? <span aria-hidden="true">+</span></summary>
      <div>{downloads.slice(1).map((item) => <a key={item.label} href={item.url} onClick={() => track("bundle_downloaded", { file: item.label })}>{item.label}<span aria-hidden="true">↓</span></a>)}</div>
    </details> : null}
    <p className="purchase-help">Keep this page open until your download starts. Need help? <a href="mailto:getcareerpilot@gmail.com">Contact support</a>.</p>
  </section>;
}
