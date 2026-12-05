import "./env.js";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { createServer } from "node:http";
import express from "express";
import { servePages } from "./pages.js";
import { createApp } from "./app.js";
import { openPostgresDatabase } from "./postgres.js";
const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const production = process.env.NODE_ENV === "production";
const { app, db } = createApp(
  process.env.DATABASE_URL
    ? openPostgresDatabase(process.env.DATABASE_URL)
    : process.env.DATABASE_PATH || resolve(root, "data/medicare.sqlite"),
  {
    origin: process.env.APP_ORIGIN,
    secureCookies: process.env.COOKIE_SECURE
      ? process.env.COOKIE_SECURE !== "false"
      : production,
  },
);
const server = createServer(app);
let vite:
  Awaited<ReturnType<(typeof import("vite"))["createServer"]>> | undefined;
if (production) {
  app.use(express.static(resolve(root, "dist"), { index: false }));
  servePages(app, resolve(root, "dist/index.html"));
} else {
  const { createServer: createVite } = await import("vite");
  vite = await createVite({
    root,
    server: { middlewareMode: true, hmr: { server } },
    appType: "spa",
  });
  app.use(vite.middlewares);
}
const port = Number(process.env.PORT || 4173);
server.listen(port, process.env.HOST || "127.0.0.1", () =>
  console.log(`MedicareIndia ready at http://localhost:${port}`),
);
let closing = false;
async function shutdown() {
  if (closing) return;
  closing = true;
  await vite?.close();
  server.close(async () => {
    await db.close();
    process.exit(0);
  });
  setTimeout(() => process.exit(1), 5000).unref();
}
process.once("SIGINT", shutdown);
process.once("SIGTERM", shutdown);
