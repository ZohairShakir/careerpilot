import { NextResponse } from "next/server";
import { createBookOrder } from "../../../../lib/book-checkout";

export async function POST(request: Request) {
  try {
    const { name, email, offer } = await request.json() as { name?: unknown; email?: unknown; offer?: unknown };
    if (typeof name !== "string" || name.trim().length < 2 || name.length > 120 || typeof email !== "string" || email.length > 160 || !/^\S+@\S+\.\S+$/.test(email) || (offer !== "solo" && offer !== "two-books")) {
      return NextResponse.json({ error: "Enter a valid name and email." }, { status: 400 });
    }
    const order = await createBookOrder(name.trim(), email.trim().toLowerCase(), offer);
    return NextResponse.json(order, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    console.error("Book order creation failed", error instanceof Error ? error.message : error);
    return NextResponse.json({ error: "Secure checkout is temporarily unavailable. Please try again shortly." }, { status: 503 });
  }
}
