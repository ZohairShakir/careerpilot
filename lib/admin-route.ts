import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { adminSessionCookieName, verifyAdminSession } from "./admin-session";

export async function requireAdmin() {
  const session = (await cookies()).get(adminSessionCookieName())?.value;
  if (!await verifyAdminSession(session)) return NextResponse.json({ error: "Admin authentication required." }, { status: 401 });
  return null;
}
