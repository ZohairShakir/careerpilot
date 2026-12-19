"use client";

import { pixel } from "./meta-pixel";
import { OFFER_CONFIG } from "../lib/offer-config";

export type FunnelEvent =
  | "page_view"
  | "bundle_cta_clicked"
  | "checkout_opened"
  | "checkout_details_submitted"
  | "razorpay_opened"
  | "checkout_dismissed"
  | "payment_failed"
  | "payment_captured"
  | "bundle_downloaded"
  | "product_downloaded"
  | "job_fit_viewed"
  | "job_fit_started"
  | "resume_uploaded"
  | "job_fit_completed"
  | "job_fit_failed"
  | "job_fit_bundle_cta_clicked"
  | "role_title_analysis_used"
  | "job_description_analysis_used"
  | "result_viewed"
  | "paid_offer_viewed"
  | "discount_clicked"
  | "checkout_clicked"
  | "lead_modal_viewed"
  | "job_fit_lead_submitted"
  | "marketing_consent_given"
  | "lead_modal_abandoned"
  | "result_revealed"
  | "offer_viewed_after_lead"
  | "offer_clicked_after_lead"
  | "lead_to_purchase"
  | "readiness_assessment_started"
  | "readiness_assessment_completed"
  | "roadmap_questionnaire_started"
  | "roadmap_questionnaire_completed"
  | "roadmap_checkout_opened";

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

const SESSION_KEY = "careerpilot_session_v1";
const ATTRIBUTION_KEY = "careerpilot_attribution_v1";

type Attribution = { source: string; medium: string; campaign: string; content: string; term: string; referrer: string };

function sessionId() {
  let id = localStorage.getItem(SESSION_KEY);
  if (!id) { id = crypto.randomUUID(); localStorage.setItem(SESSION_KEY, id); }
  return id;
}

function attribution(): Attribution {
  const existing = localStorage.getItem(ATTRIBUTION_KEY);
  const params = new URLSearchParams(location.search);
  if (existing && !["utm_source", "utm_medium", "utm_campaign"].some(key => params.has(key))) {
    try { return JSON.parse(existing) as Attribution; } catch { /* Replace invalid saved attribution. */ }
  }
  const value = {
    source: params.get("utm_source") || "",
    medium: params.get("utm_medium") || "",
    campaign: params.get("utm_campaign") || "",
    content: params.get("utm_content") || "",
    term: params.get("utm_term") || "",
    referrer: document.referrer || "",
  };
  localStorage.setItem(ATTRIBUTION_KEY, JSON.stringify(value));
  return value;
}

export function analyticsContext() {
  return { sessionId: sessionId(), attribution: attribution() };
}

export function track(event: FunnelEvent, metadata: Record<string, string | number | boolean> = {}) {
  const isRoadmap = metadata.product === "personalised_roadmap";
  const isBook = metadata.product === "beyond_the_prompt";
  if (event === "page_view") {
    pixel("PageView");
    if (location.pathname === "/") pixel("ViewContent", Number(metadata.value ?? OFFER_CONFIG.POST_LAUNCH_PRICE));
  }
  if (event === "bundle_cta_clicked") pixel("AddToCart", Number(metadata.value ?? OFFER_CONFIG.POST_LAUNCH_PRICE));
  if (event === "razorpay_opened" || event === "roadmap_checkout_opened") pixel("InitiateCheckout", Number(metadata.value ?? OFFER_CONFIG.POST_LAUNCH_PRICE));
  if (event === "payment_captured") pixel("Purchase", Number(metadata.value), String(metadata.paymentId));
  const context = analyticsContext();
  const payload = JSON.stringify({ event, ...context, pagePath: location.pathname, metadata });
  if (navigator.sendBeacon) navigator.sendBeacon("/api/analytics/event", payload);
  else void fetch("/api/analytics/event", { method: "POST", headers: { "Content-Type": "application/json" }, body: payload, keepalive: true });

  window.gtag?.("event", event === "payment_captured" ? "purchase" : event === "checkout_details_submitted" ? "begin_checkout" : event, {
    page_location: location.href,
    page_path: location.pathname,
    currency: "INR",
    value: metadata.value ?? (event === "payment_captured" || event === "checkout_details_submitted" ? OFFER_CONFIG.POST_LAUNCH_PRICE : undefined),
    transaction_id: metadata.paymentId,
    items: [{ item_id: isRoadmap ? "personalised-career-roadmap" : isBook ? "beyond-the-prompt" : "career-pilot-bundle", item_name: isRoadmap ? "Personalised Career Roadmap" : isBook ? "Beyond the Prompt" : "Career Pilot AI Job Search Bundle", price: metadata.value ?? OFFER_CONFIG.POST_LAUNCH_PRICE, quantity: 1 }],
    ...metadata,
  });
}
