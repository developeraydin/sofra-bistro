import "server-only";

// Datenbankzugang.
// - Produktion (Vercel): Neon Postgres über DATABASE_URL.
// - Lokal ohne DATABASE_URL: PGlite, eine Postgres-Datenbank im Arbeitsspeicher (nur zum Testen).

type Row = Record<string, unknown>;
type Query = (text: string, params?: unknown[]) => Promise<Row[]>;

let queryFn: Query | null = null;
let schemaReady: Promise<void> | null = null;

export class DatabaseNotConfigured extends Error {}

async function getQuery(): Promise<Query> {
  if (queryFn) return queryFn;
  const url = process.env.DATABASE_URL ?? process.env.POSTGRES_URL;
  if (url) {
    const { neon } = await import("@neondatabase/serverless");
    const sql = neon(url);
    queryFn = async (text, params = []) => (await sql.query(text, params)) as Row[];
  } else if (process.env.NODE_ENV !== "production") {
    const { PGlite } = await import("@electric-sql/pglite");
    // Eine gemeinsame Test-Datenbank für alle Teile der App (Seiten und API teilen sich so die Daten).
    const g = globalThis as unknown as { __sofraPglite?: InstanceType<typeof PGlite> };
    const db = (g.__sofraPglite ??= new PGlite());
    queryFn = async (text, params = []) => (await db.query<Row>(text, params)).rows;
  } else {
    throw new DatabaseNotConfigured("DATABASE_URL fehlt");
  }
  return queryFn;
}

async function ensureSchema(q: Query) {
  await q(`
    CREATE TABLE IF NOT EXISTS reservations (
      id            BIGSERIAL PRIMARY KEY,
      date          DATE NOT NULL,
      time          TEXT NOT NULL,
      guests        INT  NOT NULL CHECK (guests BETWEEN 1 AND 7),
      name          TEXT NOT NULL,
      phone         TEXT NOT NULL,
      email         TEXT NOT NULL,
      note          TEXT,
      lang          TEXT NOT NULL DEFAULT 'de',
      status        TEXT NOT NULL DEFAULT 'confirmed',
      cancel_token  TEXT NOT NULL UNIQUE,
      reminder_sent BOOLEAN NOT NULL DEFAULT FALSE,
      created_at    TIMESTAMPTZ NOT NULL DEFAULT now()
    )`);
  await q(`CREATE INDEX IF NOT EXISTS reservations_date_idx ON reservations (date, time)`);
  await q(`
    CREATE TABLE IF NOT EXISTS orders (
      id                BIGSERIAL PRIMARY KEY,
      code              TEXT NOT NULL UNIQUE,
      items             JSONB NOT NULL,
      total_cents       INT  NOT NULL,
      pickup_date       DATE NOT NULL,
      pickup_time       TEXT NOT NULL,
      fulfillment       TEXT NOT NULL DEFAULT 'pickup',
      name              TEXT NOT NULL,
      phone             TEXT NOT NULL,
      email             TEXT NOT NULL,
      note              TEXT,
      lang              TEXT NOT NULL DEFAULT 'de',
      status            TEXT NOT NULL DEFAULT 'pending_payment',
      stripe_session_id TEXT UNIQUE,
      created_at        TIMESTAMPTZ NOT NULL DEFAULT now(),
      paid_at           TIMESTAMPTZ
    )`);
  await q(`CREATE INDEX IF NOT EXISTS orders_pickup_idx ON orders (pickup_date, pickup_time)`);
}

export async function db(): Promise<Query> {
  const q = await getQuery();
  if (!schemaReady) schemaReady = ensureSchema(q).catch((e) => { schemaReady = null; throw e; });
  await schemaReady;
  return q;
}
