import Link from "next/link";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { addDays, nowInZurich } from "@/lib/booking";
import { waLink } from "@/lib/calendar";
import { COOKIE, cookieValue, isAuthed, passwordOk } from "@/lib/server/auth";
import { DatabaseNotConfigured } from "@/lib/server/db";
import { listReservations, type ListedReservation } from "@/lib/server/reservations";
import AutoRefresh from "./AutoRefresh";
import Orders from "./Orders";

export const dynamic = "force-dynamic";

const VIEWS = {
  kommend: { label: "Ab heute", range: (d: string) => [d, addDays(d, 30)] },
  heute: { label: "Heute", range: (d: string) => [d, d] },
  vergangen: { label: "Vergangene 30 Tage", range: (d: string) => [addDays(d, -30), addDays(d, -1)] },
} as const;
type View = keyof typeof VIEWS;

const LANG: Record<string, string> = { de: "DE", en: "EN", tr: "TR", rm: "RM" };
const dayTitle = (d: string) => new Intl.DateTimeFormat("de-CH", { weekday: "long", day: "numeric", month: "long", timeZone: "UTC" }).format(new Date(d + "T12:00:00Z"));

async function login(form: FormData) {
  "use server";
  if (passwordOk(String(form.get("password") ?? ""))) {
    (await cookies()).set(COOKIE, cookieValue(), { httpOnly: true, secure: true, sameSite: "lax", path: "/kueche", maxAge: 60 * 60 * 24 * 30 });
    redirect("/kueche");
  }
  redirect("/kueche?falsch=1");
}

async function logout() {
  "use server";
  (await cookies()).delete({ name: COOKIE, path: "/kueche" });
  redirect("/kueche");
}

export default async function KuechePage({ searchParams }: { searchParams: Promise<{ ansicht?: string; falsch?: string; liste?: string }> }) {
  const { ansicht, falsch, liste } = await searchParams;
  const isOrders = liste === "bestellungen";
  const q = (v: string) => `/kueche?${isOrders ? "liste=bestellungen&" : ""}ansicht=${v}`;

  if (!process.env.ADMIN_PASSWORD) {
    return <main className="container" style={{ padding: "48px 24px" }}><div className="notice"><h1 style={{ fontSize: 28 }}>Küche</h1><p>ADMIN_PASSWORD ist noch nicht gesetzt.</p></div></main>;
  }

  if (!(await isAuthed())) {
    return (
      <main className="container" style={{ padding: "48px 24px" }}>
        <form action={login} className="notice booking" style={{ maxWidth: 420 }}>
          <h1 style={{ fontSize: 30 }}>Sofra · Küche</h1>
          <p className="muted">Reservierungsliste für Küche und Service.</p>
          {falsch && <p className="form-error" role="alert">Falsches Passwort.</p>}
          <label style={{ width: "100%" }}>Passwort<input type="password" name="password" required autoComplete="current-password" autoFocus /></label>
          <button className="btn btn-primary" type="submit">Anmelden</button>
        </form>
      </main>
    );
  }

  const view: View = ansicht && ansicht in VIEWS ? (ansicht as View) : "kommend";
  const today = nowInZurich().date;
  const [from, to] = VIEWS[view].range(today);

  let rows: ListedReservation[] = [];
  try { rows = await listReservations(from, to); }
  catch (e) {
    if (e instanceof DatabaseNotConfigured) return <main className="container" style={{ padding: 48 }}><p>Datenbank ist nicht eingerichtet.</p></main>;
    throw e;
  }
  if (view === "vergangen") rows.reverse();

  const days = new Map<string, ListedReservation[]>();
  for (const r of rows) days.set(r.date, [...(days.get(r.date) ?? []), r]);
  if (view === "vergangen") for (const [k, v] of days) days.set(k, [...v].reverse());

  const active = rows.filter((r) => r.status === "confirmed");
  const newSince = new Date(Date.now() - 24 * 3600_000);

  return (
    <main className="container kueche" style={{ paddingTop: 24, paddingBottom: 64 }}>
      <header className="k-head">
        <div>
          <h1 style={{ fontSize: 32 }}>{isOrders ? "Take-away-Bestellungen" : "Reservierungen"}</h1>
          <AutoRefresh />
        </div>
        <div className="btn-row">
          {!isOrders && <a className="btn btn-outline" href={`/kueche/export?ansicht=${view}`}>Excel (CSV)</a>}
          <form action={logout}><button className="btn btn-outline" type="submit">Abmelden</button></form>
        </div>
      </header>

      <nav className="k-switch" aria-label="Liste">
        <Link href={`/kueche?ansicht=${view}`} aria-current={!isOrders ? "page" : undefined}>Reservierungen</Link>
        <Link href={`/kueche?liste=bestellungen&ansicht=${view}`} aria-current={isOrders ? "page" : undefined}>Bestellungen</Link>
      </nav>

      <nav className="tabs" aria-label="Ansicht" style={{ position: "static" }}>
        {(Object.keys(VIEWS) as View[]).map((v) => (
          <Link key={v} href={q(v)} aria-current={v === view ? "page" : undefined} className={v === view ? "tab-on" : ""}>{VIEWS[v].label}</Link>
        ))}
      </nav>

      {isOrders ? <Orders from={from} to={to} today={today} dayTitle={dayTitle} reverse={view === "vergangen"} /> : <>
      <p className="muted" style={{ margin: "14px 0 8px" }}>
        {active.length} aktive Reservierungen · {active.reduce((s, r) => s + r.guests, 0)} Gäste
        {rows.length > active.length && ` · ${rows.length - active.length} storniert`}
      </p>

      {days.size === 0 && <div className="notice"><p>Keine Reservierungen in diesem Zeitraum.</p></div>}

      {[...days.entries()].map(([date, list]) => {
        const ok = list.filter((r) => r.status === "confirmed");
        return (
          <section key={date} className="k-day">
            <h2>
              {date === today ? "Heute · " : date === addDays(today, 1) ? "Morgen · " : ""}{dayTitle(date)}
              <span className="k-sum">{ok.reduce((s, r) => s + r.guests, 0)} Gäste · {ok.length} {ok.length === 1 ? "Tisch" : "Tische"}</span>
            </h2>
            <div className="k-table" role="table" aria-label={dayTitle(date)}>
              <div className="k-row k-th" role="row">
                <span role="columnheader">Zeit</span><span role="columnheader">P.</span><span role="columnheader">Gast</span>
                <span role="columnheader">Kontakt</span><span role="columnheader">Notiz</span>
              </div>
              {list.map((r) => {
                const cancelled = r.status !== "confirmed";
                const isNew = new Date(r.created_at) > newSince;
                return (
                  <div key={r.id} className={cancelled ? "k-row k-cancelled" : "k-row"} role="row">
                    <span role="cell" className="k-time">{r.time}</span>
                    <span role="cell" className="k-guests">{r.guests}</span>
                    <span role="cell">
                      <b>{r.name}</b> <span className="k-lang">{LANG[r.lang] ?? r.lang}</span>
                      {cancelled && <span className="k-badge k-badge-red">storniert</span>}
                      {!cancelled && isNew && <span className="k-badge">neu</span>}
                    </span>
                    <span role="cell" className="k-contact">
                      <a href={`tel:${r.phone.replace(/\s/g, "")}`}>{r.phone}</a>
                      {" · "}<a href={waLink(r.phone, `Grüezi ${r.name}, hier ist Sofra.`)} target="_blank" rel="noopener noreferrer">WhatsApp</a>
                    </span>
                    <span role="cell" className="k-note">{r.note ?? ""}</span>
                  </div>
                );
              })}
            </div>
          </section>
        );
      })}
      </>}
    </main>
  );
}
