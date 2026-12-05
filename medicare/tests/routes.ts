import assert from "node:assert/strict";
import {
  hospitals,
  doctors,
  treatments,
  resources,
} from "../shared/catalog.ts";
const base = process.env.MEDICARE_TEST_URL || "http://localhost:4174";
const pages = [
  "/",
  "/hospitals",
  "/doctors",
  "/treatments",
  "/stays",
  "/resources",
  "/journey",
  "/saved",
  "/account",
  "/about",
  "/privacy",
  ...hospitals.map((h) => "/hospitals/" + h.id),
  ...doctors.map((d) => "/doctors/" + d.id),
  ...treatments.map((t) => "/treatments/" + t.id),
  ...resources.map((r) => "/resources/" + r.id),
];
for (const path of pages) {
  const r = await fetch(base + path);
  assert.equal(r.status, 200, path);
  assert.ok(
    (await r.text()).includes('id="root"'),
    path + " includes the application shell",
  );
  assert.ok(
    r.headers.get("content-security-policy"),
    "Production CSP on " + path,
  );
}
for (const path of [
  "/not-a-page",
  "/hospitals/not-a-hospital",
  "/doctors/no-such-doctor",
  "/api/no-such-endpoint",
])
  assert.equal((await fetch(base + path)).status, 404, path);
assert.equal((await fetch(base + "/api/health")).status, 200);
assert.equal((await fetch(base + "/api/plans")).status, 401);
assert.equal((await fetch(base + "/api/favorites")).status, 401);
const html = await (await fetch(base)).text();
for (const match of html.matchAll(/(?:src|href)="(\/assets\/[^"]+)"/g)) {
  const r = await fetch(base + match[1]);
  assert.equal(r.status, 200, match[1]);
  assert.ok(!r.headers.get("content-type")?.includes("text/html"));
}
console.log(
  `${pages.length} application routes, 4 missing routes, protected APIs, health, CSP and built assets passed.`,
);
