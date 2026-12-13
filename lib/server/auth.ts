import "server-only";
import { createHmac, timingSafeEqual } from "crypto";
import { cookies } from "next/headers";

// Einfacher Passwortschutz für die Küchenliste: ein Passwort (ADMIN_PASSWORD), ein signiertes Cookie.
export const COOKIE = "sofra_kueche";
const sign = (pw: string) => createHmac("sha256", pw).update("kueche-v1").digest("hex");

const same = (a: string, b: string) => {
  const x = Buffer.from(a), y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
};

export function passwordOk(input: string): boolean {
  const pw = process.env.ADMIN_PASSWORD;
  return Boolean(pw) && same(input, pw!);
}

export function cookieValue(): string {
  return sign(process.env.ADMIN_PASSWORD!);
}

export async function isAuthed(): Promise<boolean> {
  const pw = process.env.ADMIN_PASSWORD;
  if (!pw) return false;
  const c = (await cookies()).get(COOKIE)?.value ?? "";
  return same(c, sign(pw));
}
