import type { Metadata } from "next";
import { cookies } from "next/headers";
import Link from "next/link";
import { createDownloadToken, products } from "../../lib/downloads";
import { bundleDownloadProducts } from "../../lib/checkout-cart";
import { readPurchaseReceipt, RECEIPT_COOKIE } from "../../lib/purchase-receipt";
import PurchaseSuccess from "./purchase-success";
import { ResourceFooter, ResourceHeader } from "../site-chrome";

export const metadata: Metadata = { title: "Thank you", robots: { index: false, follow: false }, alternates: { canonical: "/thank-you" } };
export const dynamic = "force-dynamic";
export const revalidate = 0;

export default async function ThankYouPage() {
  const receipt = readPurchaseReceipt((await cookies()).get(RECEIPT_COOKIE)?.value);
  if (!receipt) return <><ResourceHeader /><main className="shell thank-you-page"><h1>Your purchase downloads</h1><p>A recent verified purchase is required to access this page. If your download links expired, contact <a href="mailto:getcareerpilot@gmail.com">getcareerpilot@gmail.com</a> with your Razorpay payment ID.</p><Link className="text-link" href="/">Return to Career Pilot →</Link></main><ResourceFooter /></>;
  const downloadProducts = receipt.downloadProducts?.length ? receipt.downloadProducts : bundleDownloadProducts;
  const downloads = downloadProducts.map((key) => ({ label: products[key].downloadName, url: `/api/download?token=${encodeURIComponent(createDownloadToken(receipt.paymentId, key, receipt.expiresAt))}` }));
  const isBook = downloadProducts[0] === "beyondThePrompt";
  return <><ResourceHeader announcement={isBook ? "gen-ai" : "job-search"} /><main className="thank-you-page"><PurchaseSuccess paymentId={receipt.paymentId} orderId={receipt.orderId} value={receipt.amount / 100} priceTier={receipt.priceTier || "legacy"} downloads={downloads} deliveryStatus={receipt.deliveryStatus} isBook={isBook} isTwoBooks={isBook && downloadProducts.includes("blueprint")} /><Link className="thank-you-return" href="/">Return to Career Pilot →</Link></main><ResourceFooter /></>;
}
