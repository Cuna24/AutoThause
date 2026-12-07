import { drizzle } from "drizzle-orm/libsql";
import { createClient } from "@libsql/client";
import * as schema from "./schema";
import "dotenv/config";

// Localmente usa o ficheiro sqlite.db.
// Online (Turso): DATABASE_URL=libsql://... e DATABASE_AUTH_TOKEN=...
export const client = createClient({
  url: process.env.DATABASE_URL || "file:sqlite.db",
  authToken: process.env.DATABASE_AUTH_TOKEN || undefined,
});

export const db = drizzle(client, { schema });

/**
 * Garante que as tabelas e colunas existem.
 * Corre sempre que o servidor arranca, por isso não precisas de
 * correr migrações à mão: bases de dados antigas são atualizadas.
 */
export async function ensureSchema() {
  await client.execute(`
    CREATE TABLE IF NOT EXISTS cars (
      id            INTEGER PRIMARY KEY AUTOINCREMENT,
      name          TEXT NOT NULL,
      model         TEXT NOT NULL,
      price         INTEGER NOT NULL,
      image         TEXT NOT NULL,
      description   TEXT NOT NULL,
      year          TEXT,
      transmission  TEXT,
      mileage       TEXT,
      fuel          TEXT,
      status        TEXT NOT NULL DEFAULT 'disponivel',
      is_popular    INTEGER DEFAULT 0,
      created_at    TEXT DEFAULT (CURRENT_TIMESTAMP)
    )`);

  await client.execute(`
    CREATE TABLE IF NOT EXISTS leads (
      id          INTEGER PRIMARY KEY AUTOINCREMENT,
      car_id      INTEGER,
      name        TEXT NOT NULL,
      email       TEXT NOT NULL,
      phone       TEXT,
      message     TEXT NOT NULL,
      status      TEXT DEFAULT 'new',
      created_at  TEXT DEFAULT (CURRENT_TIMESTAMP)
    )`);

  // Colunas novas que bases de dados antigas ainda não têm
  await addColumnIfMissing("cars", "fuel", "TEXT");
  await addColumnIfMissing("cars", "status", "TEXT NOT NULL DEFAULT 'disponivel'");
  await addColumnIfMissing("leads", "car_id", "INTEGER");
}

async function addColumnIfMissing(table: string, column: string, type: string) {
  const info = await client.execute(`PRAGMA table_info(${table})`);
  const exists = info.rows.some((row) => row.name === column);
  if (!exists) {
    await client.execute(`ALTER TABLE ${table} ADD COLUMN ${column} ${type}`);
    console.log(`[db] coluna ${table}.${column} adicionada`);
  }
}
