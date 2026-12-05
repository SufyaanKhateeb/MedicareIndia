import "./env.js";
import { Client } from "pg";
import { schema } from "./db.js";
import { postgresConnectionString } from "./postgres.js";

const url = process.env.DATABASE_URL_UNPOOLED || process.env.DATABASE_URL;
if (!url)
  throw new Error(
    "Set DATABASE_URL_UNPOOLED to the direct Neon connection string before running migrations.",
  );
const client = new Client({
  connectionString: postgresConnectionString(url),
  connectionTimeoutMillis: 15000,
});
try {
  await client.connect();
  await client.query("BEGIN");
  for (const statement of schema) await client.query(statement);
  await client.query("COMMIT");
  console.log(
    "PostgreSQL schema ready (users, sessions, favorites, plans, shared rate limits).",
  );
} catch (error) {
  await client.query("ROLLBACK").catch(() => {});
  throw error;
} finally {
  await client.end();
}
