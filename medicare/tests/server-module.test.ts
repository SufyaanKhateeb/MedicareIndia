import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { resolve, join } from "node:path";
import { pathToFileURL } from "node:url";
import { spawnSync } from "node:child_process";

test("Vercel entry point imports as compiled Node ESM without a TypeScript loader", () => {
  const directory = mkdtempSync(join(tmpdir(), "medicare-esm-"));
  try {
    const compiled = spawnSync(
      process.execPath,
      [
        resolve("node_modules/typescript/bin/tsc"),
        "--project",
        "tsconfig.server.json",
        "--outDir",
        directory,
      ],
      { encoding: "utf8" },
    );
    assert.equal(compiled.status, 0, compiled.stdout + compiled.stderr);
    writeFileSync(
      join(directory, "package.json"),
      JSON.stringify({ type: "module" }),
    );
    symlinkSync(
      resolve("node_modules"),
      join(directory, "node_modules"),
      "dir",
    );
    const imported = spawnSync(
      process.execPath,
      [
        "--input-type=module",
        "-e",
        `const app = (await import(${JSON.stringify(pathToFileURL(join(directory, "api/index.js")).href)})).default; if (typeof app !== 'function') throw Error('Missing Express export');`,
      ],
      {
        encoding: "utf8",
        env: {
          ...process.env,
          DATABASE_URL: "postgresql://unused:unused@localhost:5432/unused",
        },
      },
    );
    assert.equal(imported.status, 0, imported.stdout + imported.stderr);
  } finally {
    rmSync(directory, { recursive: true, force: true });
  }
});
