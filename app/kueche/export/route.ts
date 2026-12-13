import { NextResponse, type NextRequest } from "next/server";
import { addDays, nowInZurich } from "@/lib/booking";
import { isAuthed } from "@/lib/server/auth";
import { listReservations } from "@/lib/server/reservations";

export const dynamic = "force-dynamic";

// CSV für Excel: Semikolon als Trenner und BOM, damit Umlaute in Excel (Schweiz) richtig erscheinen.
export async function GET(req: NextRequest) {
  if (!(await isAuthed())) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const today = nowInZurich().date;
  const view = req.nextUrl.searchParams.get("ansicht");
  const [from, to] = view === "heute" ? [today, today] : view === "vergangen" ? [addDays(today, -30), addDays(today, -1)] : [today, addDays(today, 30)];
  const rows = await listReservations(from, to);
  const cell = (v: unknown) => `"${String(v ?? "").replace(/"/g, '""')}"`;
  const lines = [
    ["Datum", "Zeit", "Personen", "Name", "Telefon", "E-Mail", "Notiz", "Sprache", "Status", "Erstellt"],
    ...rows.map((r) => [r.date, r.time, r.guests, r.name, r.phone, r.email, r.note, r.lang, r.status === "confirmed" ? "bestätigt" : "storniert",
      new Date(r.created_at).toLocaleString("de-CH", { timeZone: "Europe/Zurich" })]),
  ].map((l) => l.map(cell).join(";"));
  return new NextResponse("﻿" + lines.join("\r\n"), {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="sofra-reservierungen-${from}-bis-${to}.csv"`,
    },
  });
}
