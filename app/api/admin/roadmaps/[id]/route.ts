import { NextResponse } from "next/server";
import { requireAdmin } from "../../../../../lib/admin-route";
import { deliverRoadmap } from "../../../../../lib/roadmap-delivery";
import { ROADMAP_DELIVERABLE_BUCKET, roadmapOrder, safeRoadmapPath, uploadRoadmapFile } from "../../../../../lib/roadmap";
import { supabaseRequest } from "../../../../../lib/supabase";

export const runtime = "nodejs";

export async function POST(request: Request, context: { params: Promise<{ id: string }> }) {
  const denied = await requireAdmin();
  if (denied) return denied;
  const { id } = await context.params;
  const order = await roadmapOrder(id);
  if (!order) return NextResponse.json({ error: "Roadmap order not found." }, { status: 404 });
  try {
    const form = await request.formData();
    const action = String(form.get("action") || "");
    if (action === "deliver") {
      await deliverRoadmap(id);
      return NextResponse.redirect(new URL(`/admin/roadmaps?message=delivered`, request.url), 303);
    }
    if (action === "status") {
      const status = String(form.get("status") || "");
      if (status !== "in_progress" || !["paid", "in_progress"].includes(order.status)) return NextResponse.json({ error: "Invalid roadmap status change." }, { status: 400 });
      await supabaseRequest(`roadmap_orders?id=eq.${encodeURIComponent(id)}`, { method: "PATCH", body: JSON.stringify({ status, updated_at: new Date().toISOString() }) });
      return NextResponse.redirect(new URL(`/admin/roadmaps?message=status`, request.url), 303);
    }
    if (action !== "upload") return NextResponse.json({ error: "Invalid roadmap action." }, { status: 400 });
    if (!["paid", "in_progress", "completed"].includes(order.status)) return NextResponse.json({ error: "Only paid roadmap orders can be fulfilled." }, { status: 409 });
    const file = form.get("file");
    if (!(file instanceof File) || !file.size || file.size > 15 * 1024 * 1024 || file.type !== "application/pdf") return NextResponse.json({ error: "Upload a completed PDF under 15MB." }, { status: 400 });
    const path = safeRoadmapPath(order.order_reference, file.name);
    await uploadRoadmapFile(ROADMAP_DELIVERABLE_BUCKET, path, file);
    await supabaseRequest(`roadmap_orders?id=eq.${encodeURIComponent(id)}`, { method: "PATCH", body: JSON.stringify({ deliverable_path: path, status: "completed", completed_at: new Date().toISOString(), delivery_error: null, updated_at: new Date().toISOString() }) });
    return NextResponse.redirect(new URL(`/admin/roadmaps?message=uploaded`, request.url), 303);
  } catch (error) {
    console.error("Roadmap admin action failed", error instanceof Error ? error.message : error);
    return NextResponse.json({ error: "The roadmap action could not be completed." }, { status: 503 });
  }
}
