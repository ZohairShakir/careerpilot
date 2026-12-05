import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { createRoadmapOrder } from "../../../../lib/razorpay";
import { ROADMAP_BUCKET, roadmapReference, safeRoadmapPath, uploadRoadmapFile, type RoadmapAnswers } from "../../../../lib/roadmap";
import { analyticsConfigured, supabaseRequest } from "../../../../lib/supabase";
import { roadmapAmountForCoupon, roadmapCoupon } from "../../../../lib/roadmap-coupon";

export const runtime = "nodejs";

const EMAIL = /^\S+@\S+\.\S+$/;
const LINKEDIN = /^https?:\/\/(www\.)?linkedin\.com\//i;
const fields = ["currentStatus", "educationalBackground", "targetField", "targetRoleType", "experience", "biggestChallenge", "immediateGoal"] as const;

function text(value: FormDataEntryValue | null, max: number) { return typeof value === "string" ? value.trim().slice(0, max) : ""; }

export async function POST(request: Request) {
  try {
    if (!analyticsConfigured()) return NextResponse.json({ error: "Roadmap checkout is not configured yet." }, { status: 503 });
    const form = await request.formData();
    const name = text(form.get("name"), 120);
    const email = text(form.get("email"), 160).toLowerCase();
    const linkedinUrl = text(form.get("linkedinUrl"), 300);
    const additionalContext = text(form.get("additionalContext"), 2500);
    const enteredDiscountCode = text(form.get("discountCode"), 40);
    const discountCode = roadmapCoupon(enteredDiscountCode);
    if (enteredDiscountCode && !discountCode) return NextResponse.json({ error: "That discount code is not valid for this roadmap." }, { status: 400 });
    if (name.length < 2 || !EMAIL.test(email)) return NextResponse.json({ error: "Enter a valid name and email address." }, { status: 400 });
    if (linkedinUrl && !LINKEDIN.test(linkedinUrl)) return NextResponse.json({ error: "Enter a valid LinkedIn URL or leave it blank." }, { status: 400 });

    const answers = Object.fromEntries(fields.map((field) => [field, text(form.get(field), 180)])) as RoadmapAnswers;
    if (fields.some((field) => !answers[field])) return NextResponse.json({ error: "Please complete each required question." }, { status: 400 });
    answers.targetRoleDetails = text(form.get("targetRoleDetails"), 180);
    if (answers.targetRoleType === "I have a specific role" && !answers.targetRoleDetails) return NextResponse.json({ error: "Tell us the specific role you want to target." }, { status: 400 });

    const fileValue = form.get("resume");
    const resume = fileValue instanceof File && fileValue.size > 0 ? fileValue : null;
    if (resume && (resume.size > 5 * 1024 * 1024 || !["application/pdf", "application/vnd.openxmlformats-officedocument.wordprocessingml.document"].includes(resume.type))) return NextResponse.json({ error: "Upload a PDF or DOCX resume under 5MB." }, { status: 400 });

    const id = crypto.randomUUID();
    const reference = roadmapReference();
    let resumePath: string | null = null;
    if (resume) {
      resumePath = safeRoadmapPath(reference, resume.name);
      await uploadRoadmapFile(ROADMAP_BUCKET, resumePath, resume);
    }
    const amount = roadmapAmountForCoupon(discountCode);
    const order = await createRoadmapOrder(name, email, id, reference, amount, discountCode);
    await supabaseRequest("roadmap_orders", {
      method: "POST",
      body: JSON.stringify({ id, order_reference: reference, name, email, linkedin_url: linkedinUrl || null, answers, additional_context: additionalContext || null, resume_path: resumePath, razorpay_order_id: order.id, amount: order.amount, currency: order.currency, discount_code: discountCode, discount_amount: discountCode ? 9950 : 0 }),
    }, "return=minimal");
    return NextResponse.json({ roadmapId: id, reference, orderId: order.id, amount: order.amount, currency: order.currency, discountCode, keyId: process.env.RAZORPAY_KEY_ID }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    console.error("Roadmap order creation failed", error instanceof Error ? error.message : error);
    return NextResponse.json({ error: "We could not start the roadmap checkout. Please try again." }, { status: 503 });
  }
}
