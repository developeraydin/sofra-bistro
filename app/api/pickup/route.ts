import { NextResponse, type NextRequest } from "next/server";
import { isDate } from "@/lib/booking";
import { isPickupSlotOpen, MAX_ORDERS_PER_SLOT, PICKUP_SLOTS } from "@/lib/ordering";
import { DatabaseNotConfigured } from "@/lib/server/db";
import { pickupLoad } from "@/lib/server/orders";

export const dynamic = "force-dynamic";

// GET /api/pickup?date=2026-12-19 → freie Abholzeiten
export async function GET(req: NextRequest) {
  const date = req.nextUrl.searchParams.get("date") ?? "";
  if (!isDate(date)) return NextResponse.json({ error: "invalid" }, { status: 400 });
  try {
    const load = await pickupLoad(date);
    return NextResponse.json({ date, slots: PICKUP_SLOTS.map((time) => ({ time, available: isPickupSlotOpen(date, time) && (load.get(time) ?? 0) < MAX_ORDERS_PER_SLOT })) });
  } catch (e) {
    if (e instanceof DatabaseNotConfigured) return NextResponse.json({ error: "not_configured" }, { status: 503 });
    console.error(e);
    return NextResponse.json({ error: "server" }, { status: 500 });
  }
}
