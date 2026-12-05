import { attachDatabasePool } from "@vercel/functions";
import { fileURLToPath } from "node:url";
import { createApp } from "../server/app.js";
import { openPostgresDatabase } from "../server/postgres.js";
import { servePages } from "../server/pages.js";

if (!process.env.DATABASE_URL)
  throw new Error(
    "Configure DATABASE_URL with a Neon PostgreSQL database. Vercel cannot persist a local SQLite file.",
  );
const { app } = createApp(
  openPostgresDatabase(process.env.DATABASE_URL, attachDatabasePool),
  {
    origin: process.env.APP_ORIGIN,
    secureCookies: true,
  },
);
// Vercel terminates TLS and overwrites forwarding headers at its proxy.
app.set("trust proxy", 1);
servePages(app, fileURLToPath(new URL("../dist/index.html", import.meta.url)));
export default app;
