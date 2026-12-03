import { NextResponse } from "next/server";
import { requireAdmin } from "../../../../../../lib/admin-route";
import { ROADMAP_BUCKET, roadmapOrder, readRoadmapFile } from "../../../../../../lib/roadmap";

export const runtime = "nodejs";

export async function GET(request: Request, context: { params: Promise<{ id: string }> }) {
  const denied = await requireAdmin();
  if (denied) return denied;
  const { id } = await context.params;
  const order = await roadmapOrder(id);
  if (!order?.resume_path) return NextResponse.json({ error: "No resume was uploaded for this order." }, { status: 404 });
  try {
    const data = await readRoadmapFile(ROADMAP_BUCKET, order.resume_path);
    if (!data) return NextResponse.json({ error: "Resume file unavailable." }, { status: 404 });
    return new NextResponse(data as ArrayBuffer, { headers: { "Content-Type": order.resume_path.endsWith(".docx") ? "application/vnd.openxmlformats-officedocument.wordprocessingml.document" : "application/pdf", "Content-Disposition": `attachment; filename="${order.order_reference}-resume${order.resume_path.endsWith(".docx") ? ".docx" : ".pdf"}"`, "Cache-Control": "private, no-store" } });
  } catch { return NextResponse.json({ error: "Resume file unavailable." }, { status: 503 }); }
}
