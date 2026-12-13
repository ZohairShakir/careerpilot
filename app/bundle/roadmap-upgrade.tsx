"use client";

import { FormEvent, useEffect, useState } from "react";
import { analyticsContext, track } from "../analytics";

type Values = Record<string, string>;
type RazorpayInstance = { open(): void; on(name: string, callback: (response: { error?: { description?: string; metadata?: { order_id?: string; payment_id?: string } } }) => void): void };
declare global { interface Window { Razorpay?: new (options: Record<string, unknown>) => RazorpayInstance } }

let checkoutScriptPromise: Promise<void> | null = null;
function loadCheckout() {
  if (window.Razorpay) return Promise.resolve();
  if (checkoutScriptPromise) return checkoutScriptPromise;
  checkoutScriptPromise = new Promise<void>((resolve, reject) => {
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.async = true;
    script.onload = () => resolve();
    script.onerror = () => { checkoutScriptPromise = null; script.remove(); reject(new Error("Could not load secure checkout")); };
    document.head.appendChild(script);
  });
  return checkoutScriptPromise;
}

const steps = [
  ["currentStatus", "Where are you right now?", ["Student", "Recent graduate", "Working professional", "Career switcher", "Unemployed"]],
  ["educationalBackground", "What is your educational background?", ["10th / 12th", "Diploma", "Undergraduate", "Postgraduate", "Other"]],
  ["targetField", "Which field are you targeting?", ["Software / IT", "Data / Analytics", "Business / Management", "Design", "Marketing / Sales", "Finance", "Other"]],
  ["targetRoleType", "What best describes your target role?", ["I have a specific role", "I am unsure", "I am open to recommendations"]],
  ["experience", "How much experience do you have?", ["No experience", "Under 1 year", "1–3 years", "3–5 years", "5+ years"]],
  ["biggestChallenge", "What is your biggest challenge right now?", ["Resume", "Finding jobs", "Getting interviews", "Career switching", "Learning skills", "Interview preparation"]],
  ["immediateGoal", "What is your immediate goal?", ["First job", "Better job", "Industry switch", "Internship", "Return to work"]],
] as const;

export default function RoadmapUpgrade() {
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState(0);
  const [values, setValues] = useState<Values>({});
  const [resume, setResume] = useState<File | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [confirmation, setConfirmation] = useState<{ reference: string; email: string } | null>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => { if (event.key === "Escape" && !loading) setOpen(false); };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    document.querySelector<HTMLInputElement>('input[name="discountCode"]')?.removeAttribute("placeholder");
    void loadCheckout().catch(() => undefined);
    return () => { document.removeEventListener("keydown", onKey); document.body.style.overflow = ""; };
  }, [open, loading]);

  function begin() { setOpen(true); setStep(0); setError(""); track("roadmap_questionnaire_started"); }
  function update(field: string, value: string) { setValues(previous => ({ ...previous, [field]: value })); setError(""); }
  function next() {
    const [field] = steps[step];
    if (!values[field]) { setError("Choose one option to continue."); return; }
    if (field === "targetRoleType" && values[field] === "I have a specific role" && !values.targetRoleDetails?.trim()) { setError("Tell us the role you want to target."); return; }
    setStep(current => current + 1); setError("");
  }
  function back() { setStep(current => Math.max(0, current - 1)); setError(""); }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const name = String(form.get("name") || "").trim();
    const email = String(form.get("email") || "").trim();
    if (name.length < 2 || !/^\S+@\S+\.\S+$/.test(email)) { setError("Enter a valid name and email address."); return; }
    setLoading(true); setError("");
    const context = analyticsContext();
    for (const [field, value] of Object.entries(values)) form.set(field, value);
    form.set("name", name); form.set("email", email); form.set("sessionId", context.sessionId); if (resume) form.set("resume", resume);
    try {
      const response = await fetch("/api/roadmap/create", { method: "POST", body: form });
      const order = await response.json();
      if (!response.ok) throw new Error(order.error || "Roadmap checkout is unavailable");
      track("roadmap_questionnaire_completed", { value: order.amount / 100, product: "personalised_roadmap" });
      await loadCheckout();
      const checkout = new window.Razorpay!({
        key: order.keyId, amount: order.amount, currency: order.currency, name: "Career Pilot",
        description: order.discountCode ? "Personalised Career Roadmap — 50% off" : "Personalised Career Roadmap",
        order_id: order.orderId, prefill: { name, email }, theme: { color: "#2457FF" },
        handler: async (payment: Record<string, string>) => {
          const verified = await fetch("/api/roadmap/verify", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payment) });
          const result = await verified.json();
          if (!verified.ok) { setError(result.error || "Payment confirmation is pending. Please contact support."); setLoading(false); return; }
          track("payment_captured", { value: order.amount / 100, paymentId: payment.razorpay_payment_id, product: "personalised_roadmap" });
          setConfirmation({ reference: result.reference, email: result.email || email }); setLoading(false);
        },
        modal: { ondismiss: () => setLoading(false) },
      });
      checkout.on("payment.failed", response => { setError(response.error?.description || "The payment failed. Please try again."); setLoading(false); });
      track("roadmap_checkout_opened", { value: order.amount / 100, product: "personalised_roadmap" });
      checkout.open();
    } catch (submitError) { setError(submitError instanceof Error ? submitError.message : "Something went wrong."); setLoading(false); }
  }

  return <>
    <section id="personalised-roadmap" className="roadmap-upgrade bundle-shell" aria-labelledby="roadmap-upgrade-title"><div className="roadmap-upgrade-copy"><p className="roadmap-kicker">Optional one-to-one upgrade</p><h2 id="roadmap-upgrade-title">Want a career plan built around <em>YOU?</em></h2><p>Not sure which roles to target or where to start? Tell us about your background and goals, and we’ll create a personalised career roadmap designed around your situation.</p><button type="button" className="roadmap-cta" onClick={() => { setOpen(true); setStep(0); setError(""); track("roadmap_questionnaire_started"); }}>Get My Personalised Roadmap <span>₹199</span></button><small>PDF delivered to your email within 48 hours of successful payment.</small></div><div className="roadmap-upgrade-card"><div className="roadmap-card-top"><span>Personalised Career Roadmap</span><strong>₹199</strong></div><p>One-time payment · A practical plan built around your situation.</p><ul><li>Personalised career assessment</li><li>2–3 suitable target job roles</li><li>Skill gaps, resume suggestions and role-specific AI prompts</li><li>Personalised 30-day action plan</li></ul><small>Separate from the ₹149 bundle. Fulfilled manually within 48 hours.</small></div></section>
    {open ? <div className="roadmap-modal" role="dialog" aria-modal="true" aria-labelledby="roadmap-modal-title" onMouseDown={(event) => event.target === event.currentTarget && !loading && setOpen(false)}><section className="roadmap-modal-panel"><header><div><p className="roadmap-kicker">Personalised roadmap · ₹199</p><h2 id="roadmap-modal-title">Tell us where you want to go.</h2></div><button type="button" aria-label="Close questionnaire" onClick={() => !loading && setOpen(false)}>×</button></header>{confirmation ? <div className="roadmap-confirmation"><span>✓</span><h3>Your personalised roadmap is in the works!</h3><p>Thank you for sharing your career goals with us. We’ve received your details and will prepare your personalised roadmap. Expect it in your inbox within 48 hours.</p><dl><div><dt>Order reference</dt><dd>{confirmation.reference}</dd></div><div><dt>Registered email</dt><dd>{confirmation.email}</dd></div></dl><button type="button" className="roadmap-cta" onClick={() => setOpen(false)}>Done</button></div> : <form onSubmit={submit}><div className="roadmap-progress"><span>Step {step + 1} of {steps.length + 1}</span><i><b style={{ width: `${((step + 1) / (steps.length + 1)) * 100}%` }} /></i></div>{step < steps.length ? <fieldset><legend>{steps[step][1]}</legend><div className="roadmap-options">{steps[step][2].map(option => <label key={option} className={values[steps[step][0]] === option ? "is-selected" : ""}><input type="radio" name={steps[step][0]} value={option} checked={values[steps[step][0]] === option} onChange={(event) => update(steps[step][0], event.target.value)} />{option}</label>)}</div>{steps[step][0] === "targetRoleType" && values.targetRoleType === "I have a specific role" ? <input className="roadmap-inline-input" value={values.targetRoleDetails || ""} onChange={(event) => update("targetRoleDetails", event.target.value)} placeholder="e.g. Product Designer" maxLength={180} /> : null}<div className="roadmap-form-actions"><button type="button" className="roadmap-back" onClick={back} disabled={step === 0}>Back</button><button type="button" className="roadmap-next" onClick={next}>Continue</button></div></fieldset> : <fieldset><legend>Where should we send your roadmap?</legend><label className="roadmap-field">Full name<input name="name" autoComplete="name" required maxLength={120} /></label><label className="roadmap-field">Email address<input name="email" type="email" autoComplete="email" required maxLength={160} /></label><label className="roadmap-field">LinkedIn URL <span>optional</span><input name="linkedinUrl" type="url" placeholder="https://linkedin.com/in/…" /></label><label className="roadmap-field">Resume <span>optional · PDF or DOCX, max 5MB</span><input type="file" accept="application/pdf,.pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document,.docx" onChange={(event) => setResume(event.target.files?.[0] || null)} /></label><label className="roadmap-field">Discount code <span>optional · roadmap only</span><input name="discountCode" autoCapitalize="characters" autoComplete="off" placeholder="e.g. SANJEEV50" maxLength={40} /></label><label className="roadmap-field">Anything else we should know? <span>optional</span><textarea name="additionalContext" rows={4} maxLength={2500} placeholder="Share context about your goals, constraints or past applications." /></label><div className="roadmap-form-actions"><button type="button" className="roadmap-back" onClick={back}>Back</button><button type="submit" className="roadmap-next" disabled={loading}>{loading ? "Opening secure payment…" : "Continue to payment"}</button></div></fieldset>}{error ? <p className="roadmap-error" role="alert">{error}</p> : null}</form>}</section></div> : null}
  </>;
}
