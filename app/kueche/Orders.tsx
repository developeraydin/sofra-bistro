import { revalidatePath } from "next/cache";
import { waLink } from "@/lib/calendar";
import { isAuthed } from "@/lib/server/auth";
import { sendOrderMail } from "@/lib/server/email";
import { listOrders, setOrderStatus, type Order } from "@/lib/server/orders";

const STATUS: Record<string, { label: string; cls: string }> = {
  paid: { label: "bezahlt · in Arbeit", cls: "k-badge" },
  ready: { label: "bereit", cls: "k-badge k-badge-green" },
  picked_up: { label: "abgeholt", cls: "k-badge k-badge-grey" },
  cancelled: { label: "storniert", cls: "k-badge k-badge-red" },
};
const chf = (c: number) => `CHF ${(c / 100).toFixed(2)}`;

async function changeStatus(form: FormData) {
  "use server";
  if (!(await isAuthed())) return;
  const id = Number(form.get("id"));
  const status = String(form.get("status")) as "ready" | "picked_up" | "paid";
  if (!["ready", "picked_up", "paid"].includes(status)) return;
  const { order, changed } = await setOrderStatus(id, status);
  if (order && changed && status === "ready") await sendOrderMail(order, "ready"); // Gast bekommt "abholbereit"
  revalidatePath("/kueche");
}

export default async function Orders({ from, to, today, dayTitle, reverse }: { from: string; to: string; today: string; dayTitle: (d: string) => string; reverse: boolean }) {
  let rows: Order[] = await listOrders(from, to);
  if (reverse) rows = rows.reverse();
  const days = new Map<string, Order[]>();
  for (const o of rows) days.set(o.pickup_date, [...(days.get(o.pickup_date) ?? []), o]);
  const open = rows.filter((o) => o.status === "paid" || o.status === "ready");

  return (
    <>
      <p className="muted" style={{ margin: "14px 0 8px" }}>
        {rows.length} Bestellungen · {open.length} offen · {chf(rows.filter((o) => o.status !== "cancelled").reduce((s, o) => s + o.total_cents, 0))} Umsatz
      </p>
      {days.size === 0 && <div className="notice"><p>Keine Bestellungen in diesem Zeitraum.</p></div>}
      {[...days.entries()].map(([date, list]) => (
        <section key={date} className="k-day">
          <h2>{date === today ? "Heute · " : ""}{dayTitle(date)}<span className="k-sum">{list.length} Bestellungen</span></h2>
          {list.map((o) => {
            const done = o.status === "picked_up" || o.status === "cancelled";
            return (
              <article key={o.id} className={done ? "k-order k-done" : "k-order"}>
                <div className="k-order-head">
                  <span className="k-time">{o.pickup_time}</span>
                  <span className="k-code">{o.code}</span>
                  <b>{o.name}</b>
                  <span className={STATUS[o.status]?.cls ?? "k-badge"}>{STATUS[o.status]?.label ?? o.status}</span>
                </div>
                <ul className="k-items">{o.items.map((i) => <li key={i.id}><b>{i.qty}×</b> {i.name}</li>)}</ul>
                {o.note && <p className="k-note-box">Notiz: {o.note}</p>}
                <div className="k-order-foot">
                  <span className="k-contact"><a href={`tel:${o.phone.replace(/\s/g, "")}`}>{o.phone}</a> · <a href={waLink(o.phone, `Grüezi ${o.name}, hier ist Sofra.`)} target="_blank" rel="noopener noreferrer">WhatsApp</a> · {chf(o.total_cents)}</span>
                  <div className="k-actions">
                    {(o.status === "paid" ? [["ready", "Bereit ✓", "btn-gold"]] : o.status === "ready" ? [["picked_up", "Abgeholt", "btn-primary"], ["paid", "Zurück", "btn-outline"]] : []).map(([st, lbl, cls]) => (
                      <form key={st} action={changeStatus}>
                        <input type="hidden" name="id" value={o.id} />
                        <input type="hidden" name="status" value={st} />
                        <button className={`btn ${cls}`} type="submit">{lbl}</button>
                      </form>
                    ))}
                  </div>
                </div>
              </article>
            );
          })}
        </section>
      ))}
    </>
  );
}
