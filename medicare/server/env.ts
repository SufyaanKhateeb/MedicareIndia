import { existsSync } from "node:fs";
import { loadEnvFile } from "node:process";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";

// Local files stay on the server. Explicit process environment values win.
const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
for (const name of [".env.local", ".env"]) {
  const path = resolve(root, name);
  if (existsSync(path)) loadEnvFile(path);
}
