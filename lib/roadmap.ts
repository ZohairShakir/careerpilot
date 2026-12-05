import crypto from "node:crypto";
import { supabaseRequest, supabaseStorageRequest } from "./supabase";

export const ROADMAP_PRICE = 199;
export const ROADMAP_AMOUNT = ROADMAP_PRICE * 100;
export const ROADMAP_BUCKET = process.env.ROADMAP_RESUME_BUCKET?.trim() || "roadmap-resumes";
export const ROADMAP_DELIVERABLE_BUCKET = process.env.ROADMAP_DELIVERABLE_BUCKET?.trim() || "roadmap-deliverables";

export type RoadmapAnswers = {
  currentStatus: string;
  educationalBackground: string;
  targetField: string;
  targetRoleType: string;
  targetRoleDetails: string;
  experience: string;
  biggestChallenge: string;
  immediateGoal: string;
};

export type RoadmapOrder = {
  id: string;
  order_reference: string;
  name: string;
  email: string;
  linkedin_url: string | null;
  answers: RoadmapAnswers;
  additional_context: string | null;
  resume_path: string | null;
  razorpay_order_id: string;
  razorpay_payment_id: string | null;
  amount: number;
  discount_code: string | null;
  discount_amount: number;
  currency: string;
  status: "pending_payment" | "paid" | "in_progress" | "completed" | "delivered";
  deliverable_path: string | null;
  delivery_message_id: string | null;
  delivery_error: string | null;
  paid_at: string | null;
  completed_at: string | null;
  delivered_at: string | null;
  created_at: string;
  updated_at: string;
};

export function roadmapReference() {
  return `CPR-${Date.now().toString(36).toUpperCase()}-${crypto.randomBytes(2).toString("hex").toUpperCase()}`;
}

export function safeRoadmapPath(reference: string, filename: string) {
  const extension = filename.toLowerCase().endsWith(".docx") ? "docx" : "pdf";
  return `${reference}/${crypto.randomUUID()}.${extension}`;
}

export async function uploadRoadmapFile(bucket: string, path: string, file: File) {
  await supabaseStorageRequest(`object/${bucket}/${path}`, {
    method: "POST",
    headers: { "Content-Type": file.type || "application/octet-stream", "x-upsert": "true" },
    body: file,
  });
}

export async function readRoadmapFile(bucket: string, path: string) {
  return supabaseStorageRequest<ArrayBuffer>(`object/${bucket}/${path}`, { method: "GET" });
}

export async function createRoadmapSignedUrl(path: string, expiresIn = 7 * 24 * 60 * 60) {
  const result = await supabaseStorageRequest<{ signedURL?: string }>(`object/sign/${ROADMAP_DELIVERABLE_BUCKET}/${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ expiresIn }),
  });
  if (!result?.signedURL) throw new Error("Could not create a secure roadmap link");
  const origin = process.env.SUPABASE_URL?.trim();
  return origin ? `${origin}/storage/v1${result.signedURL}` : result.signedURL;
}

export async function roadmapOrder(id: string) {
  const result = await supabaseRequest<RoadmapOrder[]>(`roadmap_orders?id=eq.${encodeURIComponent(id)}&limit=1`);
  return result?.[0] || null;
}
