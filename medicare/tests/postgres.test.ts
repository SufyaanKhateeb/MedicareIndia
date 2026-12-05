import { test } from "node:test";
import assert from "node:assert/strict";
import { once } from "node:events";
import { randomUUID } from "node:crypto";
import { createApp } from "../server/app.ts";
import { openPostgresDatabase } from "../server/postgres.ts";
import { DatabaseRateLimitStore } from "../server/rate-limit-store.ts";
import { emptyPlan } from "../shared/plans.ts";

test(
  "Neon: accounts, ownership, concurrent journeys, shared limits and persistence across application instances",
  { skip: process.env.MEDICARE_POSTGRES_TEST !== "1" },
  async () => {
    await import("../server/env.ts");
    assert.ok(
      process.env.DATABASE_URL,
      "Link an isolated Neon test branch first",
    );
    const url = process.env.DATABASE_URL;
    const databases = [openPostgresDatabase(url), openPostgresDatabase(url)];
    const servers = databases.map((db) =>
      createApp(db, {
        origin: "http://localhost",
        secureCookies: false,
        rateLimit: false,
      }).app.listen(0, "127.0.0.1"),
    );
    await Promise.all(servers.map((s) => once(s, "listening")));
    const prefix = "medicare-qa-" + randomUUID();
    const aliceEmail = prefix + "-alice@example.invalid",
      bobEmail = prefix + "-bob@example.invalid";
    const password = randomUUID() + "-test";
    async function request(
      index: number,
      path: string,
      method = "GET",
      body?: unknown,
      cookie = "",
      origin = "http://localhost",
    ) {
      const port = (servers[index].address() as { port: number }).port;
      const res = await fetch(`http://127.0.0.1:${port}/api${path}`, {
        method,
        headers: {
          Origin: origin,
          ...(body === undefined ? {} : { "Content-Type": "application/json" }),
          ...(cookie ? { Cookie: cookie } : {}),
        },
        body: body === undefined ? undefined : JSON.stringify(body),
      });
      return {
        status: res.status,
        data: await res.json(),
        cookie: res.headers.get("set-cookie")?.split(";")[0] || "",
      };
    }
    try {
      assert.equal((await request(0, "/health")).status, 200);
      const alice = await request(0, "/auth/register", "POST", {
        name: "QA Alice",
        email: aliceEmail,
        password,
      });
      const bob = await request(1, "/auth/register", "POST", {
        name: "QA Bob",
        email: bobEmail,
        password,
      });
      assert.equal(alice.status, 200);
      assert.equal(bob.status, 200);
      assert.equal(
        (await request(1, "/auth/me", "GET", undefined, alice.cookie)).data.user
          .id,
        alice.data.user.id,
      );
      assert.equal(
        (
          await request(1, "/auth/register", "POST", {
            name: "QA Alice",
            email: aliceEmail,
            password,
          })
        ).status,
        409,
      );
      assert.equal((await request(0, "/plans")).status, 401);
      assert.equal(
        (
          await request(
            0,
            "/favorites",
            "PUT",
            { kind: "hospital", id: "medanta-gurugram" },
            alice.cookie,
            "https://other.example",
          )
        ).status,
        403,
      );
      for (const index of [0, 1])
        assert.equal(
          (
            await request(
              index,
              "/favorites",
              "PUT",
              { kind: "hospital", id: "medanta-gurugram" },
              alice.cookie,
            )
          ).status,
          200,
        );
      assert.equal(
        (await request(1, "/favorites", "GET", undefined, alice.cookie)).data
          .favorites.length,
        1,
      );
      assert.equal(
        (await request(0, "/favorites", "GET", undefined, bob.cookie)).data
          .favorites.length,
        0,
      );
      const plan = {
        ...emptyPlan(),
        name: "Neon verification",
        city: "Gurugram",
        hospitalId: "medanta-gurugram",
        doctorId: "naresh-trehan",
      };
      const created = await request(
        0,
        "/plans",
        "POST",
        { data: plan },
        alice.cookie,
      );
      assert.equal(created.status, 201);
      const id = created.data.plan.id;
      const updates = await Promise.all(
        [0, 1].map((index) =>
          request(
            index,
            "/plans/" + id,
            "PUT",
            { data: { ...plan, name: "Concurrent edit " + index }, version: 1 },
            alice.cookie,
          ),
        ),
      );
      assert.deepEqual(updates.map((r) => r.status).sort(), [200, 409]);
      const loaded = (
        await request(1, "/plans", "GET", undefined, alice.cookie)
      ).data.plans[0];
      assert.equal(loaded.version, 2);
      assert.ok(loaded.updatedAt);
      assert.equal(
        (await request(1, "/plans/" + id, "DELETE", {}, bob.cookie)).status,
        404,
      );
      const capped = await Promise.all(
        Array.from({ length: 21 }, (_, i) =>
          request(i % 2, "/plans", "POST", { data: plan }, bob.cookie),
        ),
      );
      assert.equal(capped.filter((r) => r.status === 201).length, 20);
      assert.equal(capped.filter((r) => r.status === 400).length, 1);
      const first = new DatabaseRateLimitStore(databases[0], prefix),
        second = new DatabaseRateLimitStore(databases[1], prefix);
      await first.resetKey("counter");
      const increments = await Promise.all([
        first.increment("counter"),
        second.increment("counter"),
      ]);
      assert.deepEqual(increments.map((r) => r.totalHits).sort(), [1, 2]);
      await first.resetKey("counter");
      await new Promise<void>((resolve) => servers[0].close(() => resolve()));
      await databases[0].close();
      databases[0] = openPostgresDatabase(url);
      servers[0] = createApp(databases[0], {
        origin: "http://localhost",
        secureCookies: false,
        rateLimit: false,
      }).app.listen(0, "127.0.0.1");
      await once(servers[0], "listening");
      const persisted = await request(
        0,
        "/account/export",
        "GET",
        undefined,
        alice.cookie,
      );
      assert.equal(persisted.data.plans[0].id, id);
      assert.equal(persisted.data.plans[0].version, 2);
      assert.equal(persisted.data.user.password, undefined);
      await request(0, "/auth/logout", "POST", {}, alice.cookie);
      assert.equal(
        (await request(1, "/auth/me", "GET", undefined, alice.cookie)).data
          .user,
        null,
      );
      const login = await request(1, "/auth/login", "POST", {
        email: aliceEmail,
        password,
      });
      assert.equal(login.status, 200);
      assert.equal(
        (
          await request(
            0,
            "/auth/account",
            "DELETE",
            { password },
            login.cookie,
          )
        ).status,
        200,
      );
      assert.equal(
        (await request(1, "/plans", "GET", undefined, login.cookie)).status,
        401,
      );
      const remaining = await databases[1]
        .prepare("SELECT COUNT(*) AS n FROM plans WHERE user_id=?")
        .get(alice.data.user.id);
      assert.equal(Number(remaining?.n), 0);
      console.log(
        "Neon HTTP E2E passed: registration/login, duplicate email, ownership, shortlist, atomic edits, 20-plan cap, shared counters, restart persistence, export, logout and cascading deletion.",
      );
    } finally {
      // Only remove this run's synthetic accounts. Never reset the supplied database.
      await databases[1]
        .prepare("DELETE FROM users WHERE email=? OR email=?")
        .run(aliceEmail, bobEmail);
      await databases[1]
        .prepare("DELETE FROM rate_limits WHERE key=?")
        .run(prefix + "counter");
      await Promise.all(
        servers.map(
          (s) => new Promise<void>((resolve) => s.close(() => resolve())),
        ),
      );
      await Promise.all(databases.map((db) => db.close()));
    }
  },
);
