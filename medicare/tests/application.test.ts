import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { once } from "node:events";
import { createApp } from "../server/app.ts";
import {
  emptyPlan,
  planSchema,
  budgetTotal,
  checklist,
} from "../shared/plans.ts";
import {
  hospitals,
  doctors,
  stays,
  treatments,
  resources,
} from "../shared/catalog.ts";
import { searchHospitals, directoryPage } from "../shared/hospital-search.ts";

test("budget uses actual nights, one accommodation unit and an explicit contingency", () => {
  const p = emptyPlan();
  p.arrival = "2027-01-10";
  p.departure = "2027-01-20";
  p.budget = {
    treatment: 200000,
    nightly: 4000,
    flights: 90000,
    transport: 5000,
    other: 5000,
    contingency: 10,
  };
  assert.deepEqual(budgetTotal(p), {
    nights: 10,
    base: 340000,
    contingency: 34000,
    total: 374000,
  });
  assert.equal(budgetTotal(emptyPlan()).total, 0);
  p.departure = "2027-01-10";
  assert.equal(budgetTotal(p).nights, 0);
});
test("travel plan validation rejects impossible dates, negative amounts, duplicate tasks and inverted dates", () => {
  for (const change of [
    { arrival: "2027-02-30" },
    { arrival: "2027-02-20", departure: "2027-01-01" },
    { budget: { ...emptyPlan().budget, nightly: -1 } },
    { completed: ["visa", "visa"] },
    { travelers: 0 },
  ])
    assert.equal(
      planSchema.safeParse({ ...emptyPlan(), ...change }).success,
      false,
    );
  assert.equal(planSchema.safeParse(emptyPlan()).success, true);
  assert.equal(checklist.length, 10);
});
test("catalog records have traceable sources, unique IDs and valid references", () => {
  for (const collection of [hospitals, doctors, treatments, stays, resources]) {
    assert.equal(new Set(collection.map((r) => r.id)).size, collection.length);
    for (const r of collection) {
      assert.ok(r.source.url.startsWith("https://"));
      assert.match(r.source.checkedAt, /^\d{4}-\d{2}-\d{2}$/);
    }
  }
  for (const h of hospitals) {
    assert.ok(h.id.length <= 80, "Hospital IDs must fit saved plan references");
    assert.ok(h.state.trim() && h.hospitalGroup.trim());
  }
  for (const d of doctors)
    assert.ok(hospitals.some((h) => h.id === d.hospitalId));
});
test("hospital search handles city aliases, combined filters, words and stable sorting", () => {
  assert.deepEqual(
    searchHospitals(hospitals, { query: "  APOLLO  bangalore " }).map(
      (h) => h.id,
    ),
    ["apollo-bengaluru"],
  );
  assert.ok(
    searchHospitals(hospitals, {
      city: "Gurgaon",
      specialty: "Cardiology",
    }).some((h) => h.id === "medanta-gurugram"),
  );
  assert.ok(
    searchHospitals(hospitals, {
      query: "heart Delhi",
      group: "Apollo Hospitals",
      state: "Delhi",
    }).some((h) => h.id === "apollo-delhi"),
  );
  assert.equal(
    searchHospitals(hospitals, { city: "Bengaluru", state: "Haryana" }).length,
    0,
  );
  assert.equal(
    searchHospitals(hospitals, { query: "unlisted-provider-xyz" }).length,
    0,
  );
  const sorted = searchHospitals(hospitals, { sort: "az" }).map((h) => h.name);
  assert.deepEqual(
    sorted,
    [...sorted].sort((a, b) => a.localeCompare(b)),
  );
});
test("directory pagination handles empty results and clamps stale or invalid page numbers", () => {
  assert.deepEqual(directoryPage(65, "2"), {
    page: 2,
    pages: 6,
    start: 12,
    end: 24,
  });
  assert.deepEqual(directoryPage(13, "99"), {
    page: 2,
    pages: 2,
    start: 12,
    end: 13,
  });
  assert.deepEqual(directoryPage(0, "4"), {
    page: 1,
    pages: 1,
    start: 0,
    end: 0,
  });
  for (const invalid of [null, "x", "0", "-2", "1.5"])
    assert.equal(directoryPage(65, invalid).page, 1);
});
test("accounts, sessions, private data and plan persistence", async (t) => {
  const dir = mkdtempSync(join(tmpdir(), "medicare-test-"));
  const database = join(dir, "db.sqlite");
  let instance = createApp(database, {
    rateLimit: false,
    origin: "http://localhost",
    secureCookies: false,
  });
  let server = instance.app.listen(0, "127.0.0.1");
  await once(server, "listening");
  const base = () =>
    `http://127.0.0.1:${(server.address() as { port: number }).port}/api`;
  async function request(
    path: string,
    method = "GET",
    body?: unknown,
    cookie = "",
    origin = "http://localhost",
  ) {
    const res = await fetch(base() + path, {
      method,
      headers: {
        ...(body === undefined ? {} : { "Content-Type": "application/json" }),
        ...(cookie ? { Cookie: cookie } : {}),
        Origin: origin,
      },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
    const data = await res.json();
    return {
      res,
      data,
      cookie: res.headers.get("set-cookie")?.split(";")[0] || "",
    };
  }
  let alice = "",
    bob = "",
    planId = "",
    version = 1;
  const plan = {
    ...emptyPlan(),
    city: "Gurugram",
    hospitalId: "medanta-gurugram",
    doctorId: "naresh-trehan",
    name: "January care journey",
  };
  try {
    await t.test(
      "directory is public; saved data requires authentication",
      async () => {
        assert.equal(
          (await request("/catalog")).data.hospitals.length,
          hospitals.length,
        );
        assert.equal((await request("/plans")).res.status, 401);
        assert.equal((await request("/favorites")).res.status, 401);
        assert.equal((await request("/auth/me")).data.user, null);
      },
    );
    await t.test(
      "registration validates passwords and sets a protected session cookie",
      async () => {
        assert.equal(
          (
            await request("/auth/register", "POST", {
              name: "Alice",
              email: "alice@example.com",
              password: "weak",
            })
          ).res.status,
          400,
        );
        const a = await request("/auth/register", "POST", {
          name: "Alice",
          email: "Alice@example.com",
          password: "a-unique-password-123",
        });
        assert.equal(a.res.status, 200);
        alice = a.cookie;
        assert.ok(a.res.headers.get("set-cookie")?.includes("HttpOnly"));
        assert.ok(a.res.headers.get("set-cookie")?.includes("SameSite=Lax"));
        assert.equal(a.data.user.email, "alice@example.com");
        assert.equal(a.data.user.password, undefined);
        assert.equal(
          (
            await request("/auth/register", "POST", {
              name: "Alice",
              email: "alice@example.com",
              password: "a-unique-password-123",
            })
          ).res.status,
          409,
        );
        bob = (
          await request("/auth/register", "POST", {
            name: "Bob",
            email: "bob@example.com",
            password: "another-unique-password",
          })
        ).cookie;
      },
    );
    await t.test(
      "cross-site writes and non-JSON form requests are rejected",
      async () => {
        assert.equal(
          (
            await request(
              "/plans",
              "POST",
              { data: plan },
              alice,
              "https://attacker.example",
            )
          ).res.status,
          403,
        );
        const r = await fetch(base() + "/auth/logout", {
          method: "POST",
          headers: {
            Cookie: alice,
            "Content-Type": "application/x-www-form-urlencoded",
          },
          body: "x=1",
        });
        assert.equal(r.status, 415);
      },
    );
    await t.test(
      "favorites are idempotent, validated and isolated by account",
      async () => {
        assert.equal(
          (
            await request(
              "/favorites",
              "PUT",
              { kind: "hospital", id: "does-not-exist" },
              alice,
            )
          ).res.status,
          404,
        );
        await request(
          "/favorites",
          "PUT",
          { kind: "hospital", id: "medanta-gurugram" },
          alice,
        );
        await request(
          "/favorites",
          "PUT",
          { kind: "hospital", id: "medanta-gurugram" },
          alice,
        );
        assert.equal(
          (await request("/favorites", "GET", undefined, alice)).data.favorites
            .length,
          1,
        );
        assert.equal(
          (await request("/favorites", "GET", undefined, bob)).data.favorites
            .length,
          0,
        );
      },
    );
    await t.test(
      "saved journeys validate relationships and preserve optimistic versions",
      async () => {
        assert.equal(
          (await request("/plans", "POST", null, alice)).res.status,
          400,
        );
        assert.equal(
          (
            await request(
              "/plans",
              "POST",
              { data: { ...plan, city: "Delhi" } },
              alice,
            )
          ).res.status,
          400,
        );
        assert.equal(
          (
            await request(
              "/plans",
              "POST",
              { data: { ...plan, city: "", stayId: "ibis-delhi" } },
              alice,
            )
          ).res.status,
          400,
        );
        const r = await request("/plans", "POST", { data: plan }, alice);
        assert.equal(r.res.status, 201);
        planId = r.data.plan.id;
        assert.equal(
          (await request("/plans", "GET", undefined, bob)).data.plans.length,
          0,
        );
        assert.equal(
          (
            await request(
              "/plans/" + planId,
              "PUT",
              { data: plan, version },
              bob,
            )
          ).res.status,
          404,
        );
        assert.equal(
          (await request("/plans/" + planId, "DELETE", {}, bob)).res.status,
          404,
        );
        const updated = await request(
          "/plans/" + planId,
          "PUT",
          { data: { ...plan, completed: ["visa"] }, version },
          alice,
        );
        assert.equal(updated.data.plan.version, 2);
        version = 2;
        assert.equal(
          (
            await request(
              "/plans/" + planId,
              "PUT",
              { data: plan, version: 1 },
              alice,
            )
          ).res.status,
          409,
        );
      },
    );
    await t.test(
      "database and session persist across server restarts",
      async () => {
        await new Promise<void>((resolve) => server.close(() => resolve()));
        instance.db.close();
        instance = createApp(database, {
          rateLimit: false,
          origin: "http://localhost",
          secureCookies: false,
        });
        server = instance.app.listen(0, "127.0.0.1");
        await once(server, "listening");
        const r = await request("/plans", "GET", undefined, alice);
        assert.equal(r.data.plans[0].id, planId);
        assert.equal(r.data.plans[0].version, version);
        assert.deepEqual(r.data.plans[0].completed, ["visa"]);
      },
    );
    await t.test(
      "export excludes hashes and sessions; account deletion cascades owned records",
      async () => {
        const r = await request("/account/export", "GET", undefined, alice);
        assert.equal(r.data.plans.length, 1);
        assert.equal(r.data.user.password, undefined);
        assert.equal(r.data.sessions, undefined);
        assert.equal(
          (
            await request(
              "/auth/account",
              "DELETE",
              { password: "wrong" },
              alice,
            )
          ).res.status,
          401,
        );
        assert.equal(
          (
            await request(
              "/auth/account",
              "DELETE",
              { password: "a-unique-password-123" },
              alice,
            )
          ).res.status,
          200,
        );
        assert.equal(
          (await request("/plans", "GET", undefined, alice)).res.status,
          401,
        );
        assert.equal(
          (await instance.db.prepare("SELECT COUNT(*) AS n FROM plans").get())
            ?.n,
          0,
        );
        assert.equal(
          (
            await instance.db
              .prepare("SELECT COUNT(*) AS n FROM favorites")
              .get()
          )?.n,
          0,
        );
      },
    );
    await t.test(
      "login verifies passwords and logout revokes server-side sessions",
      async () => {
        assert.equal(
          (
            await request("/auth/login", "POST", {
              email: "bob@example.com",
              password: "wrong-but-long-enough",
            })
          ).res.status,
          401,
        );
        const login = await request("/auth/login", "POST", {
          email: "bob@example.com",
          password: "another-unique-password",
        });
        assert.equal(login.res.status, 200);
        bob = login.cookie;
        await request("/auth/logout", "POST", {}, bob);
        assert.equal(
          (await request("/auth/me", "GET", undefined, bob)).data.user,
          null,
        );
      },
    );
  } finally {
    await new Promise<void>((resolve) => server.close(() => resolve()));
    instance.db.close();
    rmSync(dir, { recursive: true, force: true });
  }
});
