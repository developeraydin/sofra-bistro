import { NextResponse, type NextRequest } from "next/server";
import { isDate, MAX_GUESTS_ONLINE } from "@/lib/booking";
import { DatabaseNotConfigured } from "@/lib/server/db";
import { availability } from "@/lib/server/reservations";

export const dynamic = "force-dynamic";

// GET /api/availability?date=2026-12-18&guests=2 → freie Startzeiten
export async function GET(req: NextRequest) {
  const date = req.nextUrl.searchParams.get("date") ?? "";
  const guests = Number(req.nextUrl.searchParams.get("guests") ?? "1");
  if (!isDate(date) || !Number.isInteger(guests) || guests < 1 || guests > MAX_GUESTS_ONLINE) {
    return NextResponse.json({ error: "invalid" }, { status: 400 });
  }
  try {
    return NextResponse.json({ date, slots: await availability(date, guests) });
  } catch (e) {
    if (e instanceof DatabaseNotConfigured) return NextResponse.json({ error: "not_configured" }, { status: 503 });
    console.error(e);
    return NextResponse.json({ error: "server" }, { status: 500 });
  }
}
