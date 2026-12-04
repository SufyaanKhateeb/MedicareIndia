import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { createServer } from "node:http";
import express from "express";
import {
  hospitals,
  doctors,
  treatments,
  resources,
} from "../shared/catalog.ts";
import { createApp } from "./app.ts";
const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const production = process.env.NODE_ENV === "production";
const { app, db } = createApp(
  process.env.DATABASE_PATH || resolve(root, "data/medicare.sqlite"),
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
  app.get("/{*path}", (req, res) => {
    const parts = req.path.split("/").filter(Boolean);
    const collection = { hospitals, doctors, treatments, resources }[parts[0]];
    const known =
      /^\/$|^\/(hospitals|doctors|treatments|stays|resources|journey|saved|account|about|privacy)\/?$/.test(
        req.path,
      ) ||
      (parts.length === 2 && collection?.some((r) => r.id === parts[1]));
    res.status(known ? 200 : 404).sendFile(resolve(root, "dist/index.html"));
  });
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
  server.close(() => {
    db.close();
    process.exit(0);
  });
  setTimeout(() => process.exit(1), 5000).unref();
}
process.once("SIGINT", shutdown);
process.once("SIGTERM", shutdown);
