import { NextResponse, type NextRequest } from "next/server";
import { addDays, nowInZurich } from "@/lib/booking";
import { sendReservationMail } from "@/lib/server/email";
import { dueReminders, markReminded } from "@/lib/server/reservations";

export const dynamic = "force-dynamic";

// Läuft täglich (vercel.json): schickt eine Erinnerung an alle Gäste von morgen.
export async function GET(req: NextRequest) {
  const secret = process.env.CRON_SECRET;
  if (!secret || req.headers.get("authorization") !== `Bearer ${secret}`) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }
  const tomorrow = addDays(nowInZurich().date, 1);
  let sent = 0;
  for (const r of await dueReminders(tomorrow)) {
    if (await sendReservationMail(r, "reminder")) { await markReminded(r.id); sent++; }
  }
  return NextResponse.json({ date: tomorrow, sent });
}
