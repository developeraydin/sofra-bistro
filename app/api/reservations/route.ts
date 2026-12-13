import { NextResponse, type NextRequest } from "next/server";
import { DatabaseNotConfigured } from "@/lib/server/db";
import { notifyRestaurant, sendReservationMail } from "@/lib/server/email";
import { createReservation, findByToken, validate } from "@/lib/server/reservations";

export const dynamic = "force-dynamic";

// POST /api/reservations → neue Reservierung
export async function POST(req: NextRequest) {
  let body: Record<string, unknown>;
  try { body = await req.json(); } catch { return NextResponse.json({ error: "invalid" }, { status: 400 }); }

  // Honigtopf gegen Spam-Bots: Menschen sehen dieses Feld nicht und lassen es leer.
  if (typeof body.website === "string" && body.website !== "") return NextResponse.json({ ok: true });

  const input = {
    date: body.date, time: body.time, guests: Number(body.guests), name: body.name,
    phone: body.phone, email: body.email, note: body.note || undefined, lang: body.lang,
  } as Record<string, unknown>;
  if (!validate(input)) return NextResponse.json({ error: "invalid" }, { status: 400 });

  try {
    const result = await createReservation(input);
    if (!result.ok) return NextResponse.json({ error: result.error }, { status: 409 });
    const saved = await findByToken(result.cancelToken);
    const mailed = saved ? await sendReservationMail(saved, "confirm") : false;
    if (saved) await notifyRestaurant(saved, "new");
    return NextResponse.json({ ok: true, id: result.id, mailed });
  } catch (e) {
    if (e instanceof DatabaseNotConfigured) return NextResponse.json({ error: "not_configured" }, { status: 503 });
    console.error(e);
    return NextResponse.json({ error: "server" }, { status: 500 });
  }
}
