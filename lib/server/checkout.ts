import "server-only";
import { notifyRestaurantOrder, sendOrderMail } from "./email";
import { markPaidBySession, type Order } from "./orders";
import { retrieveSession } from "./stripe";

/** Nach erfolgreicher Zahlung: Bestellung als bezahlt markieren und E-Mails genau einmal senden. */
export async function finalizePaid(sessionId: string): Promise<Order | null> {
  const s = await retrieveSession(sessionId);
  if (s.payment_status !== "paid") return null;
  const { order, changed } = await markPaidBySession(sessionId);
  if (order && changed) {
    await sendOrderMail(order, "paid");
    await notifyRestaurantOrder(order);
  }
  return order;
}
