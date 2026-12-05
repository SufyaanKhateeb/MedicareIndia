import express, {
  type Request,
  type Response,
  type NextFunction,
} from "express";
import helmet from "helmet";
import { rateLimit } from "express-rate-limit";
import {
  randomBytes,
  randomUUID,
  scrypt,
  timingSafeEqual,
  createHash,
} from "node:crypto";
import { promisify } from "node:util";
import { z } from "zod";
import { openDatabase, type Database } from "./db.js";
import { DatabaseRateLimitStore } from "./rate-limit-store.js";
import {
  hospitals,
  doctors,
  treatments,
  stays,
  resources,
  cities,
  specialties,
  hospitalGroups,
  states,
} from "../shared/catalog.js";
import { planSchema, type PlanInput } from "../shared/plans.js";
const derive = promisify(scrypt);
const digest = (s: string) => createHash("sha256").update(s).digest("hex");
type User = { id: string; name: string; email: string; password: string };
const sessionAge = 7 * 24 * 60 * 60 * 1000;
export async function passwordHash(password: string) {
  const salt = randomBytes(16).toString("hex");
  return (
    salt + ":" + ((await derive(password, salt, 64)) as Buffer).toString("hex")
  );
}
async function matches(password: string, hash: string) {
  const [salt, key] = hash.split(":");
  const actual = (await derive(password, salt, 64)) as Buffer;
  return timingSafeEqual(actual, Buffer.from(key, "hex"));
}
const safeUser = (u: User) => ({ id: u.id, name: u.name, email: u.email });
export function createApp(
  databasePath: string | Database,
  options: {
    origin?: string;
    secureCookies?: boolean;
    rateLimit?: boolean;
  } = {},
) {
  const db =
    typeof databasePath === "string"
      ? openDatabase(databasePath)
      : databasePath;
  const app = express();
  app.disable("x-powered-by");
  if (process.env.TRUST_PROXY_HOPS)
    app.set("trust proxy", Number(process.env.TRUST_PROXY_HOPS));
  app.use(
    helmet({
      contentSecurityPolicy:
        process.env.NODE_ENV === "production"
          ? {
              directives: {
                defaultSrc: ["'self'"],
                scriptSrc: ["'self'"],
                styleSrc: ["'self'", "'unsafe-inline'"],
                imgSrc: ["'self'", "https:", "data:"],
                connectSrc: ["'self'"],
                fontSrc: ["'self'"],
                upgradeInsecureRequests:
                  options.secureCookies === false ? null : [],
              },
            }
          : false,
      strictTransportSecurity:
        options.secureCookies === false ? false : undefined,
    }),
  );
  app.use("/api", (_req, res, next) => {
    res.setHeader("Cache-Control", "no-store");
    next();
  });
  app.use("/api", (req, res, next) => {
    if (!["GET", "HEAD", "OPTIONS"].includes(req.method)) {
      const expected = options.origin || `${req.protocol}://${req.get("host")}`;
      if (
        req.get("sec-fetch-site") === "cross-site" ||
        (req.get("origin") && req.get("origin") !== expected)
      ) {
        res
          .status(403)
          .json({ error: "This request must come from MedicareIndia." });
        return;
      }
      if (!req.is("application/json")) {
        res.status(415).json({ error: "Send JSON content." });
        return;
      }
    }
    next();
  });
  app.use(express.json({ limit: "24kb" }));
  if (options.rateLimit !== false)
    app.use(
      "/api",
      rateLimit({
        windowMs: 60000,
        limit: 200,
        store:
          db.dialect === "postgres"
            ? new DatabaseRateLimitStore(db, "api:")
            : undefined,
        standardHeaders: "draft-8",
        legacyHeaders: false,
        message: { error: "Too many requests. Try again in a minute." },
      }),
    );
  function token(req: Request) {
    return (
      req.headers.cookie
        ?.split(";")
        .map((c) => c.trim())
        .find((c) => c.startsWith("medicare_session="))
        ?.slice("medicare_session=".length) || ""
    );
  }
  app.use("/api", async (req, res, next) => {
    const t = token(req);
    if (t) {
      const row = await db
        .prepare(
          "SELECT users.* FROM users JOIN sessions ON users.id=sessions.user_id WHERE sessions.token=? AND sessions.expires_at>?",
        )
        .get(digest(t), Date.now());
      if (row) res.locals.user = row;
    }
    next();
  });
  const requireUser = (_req: Request, res: Response, next: NextFunction) => {
    if (!res.locals.user) {
      res.status(401).json({ error: "Sign in to save your journey." });
      return;
    }
    next();
  };
  async function startSession(req: Request, res: Response, user: User) {
    await db
      .prepare("DELETE FROM sessions WHERE token=? OR expires_at<=?")
      .run(digest(token(req)), Date.now());
    const t = randomBytes(32).toString("hex");
    await db
      .prepare("INSERT INTO sessions VALUES(?,?,?)")
      .run(digest(t), user.id, Date.now() + sessionAge);
    res.cookie("medicare_session", t, {
      httpOnly: true,
      sameSite: "lax",
      secure: options.secureCookies ?? process.env.NODE_ENV === "production",
      maxAge: sessionAge,
      path: "/",
    });
    res.json({ user: safeUser(user) });
  }
  const authLimiter = rateLimit({
    windowMs: 15 * 60000,
    limit: 15,
    store:
      db.dialect === "postgres"
        ? new DatabaseRateLimitStore(db, "auth:")
        : undefined,
    standardHeaders: "draft-8",
    legacyHeaders: false,
    message: { error: "Too many sign-in attempts. Try again in 15 minutes." },
  });
  if (options.rateLimit !== false)
    app.use(["/api/auth/register", "/api/auth/login"], authLimiter);
  const credentials = z.object({
    email: z
      .email()
      .max(254)
      .transform((v) => v.toLowerCase()),
    password: z.string().min(12, "Use at least 12 characters").max(128),
  });
  app.post("/api/auth/register", async (req, res) => {
    const { name, ...input } = z
      .object({
        name: z.string().trim().min(2).max(80),
        email: z.string(),
        password: z.string(),
      })
      .parse(req.body);
    const creds = credentials.parse(input);
    const id = randomUUID();
    const hash = await passwordHash(creds.password);
    try {
      await db
        .prepare("INSERT INTO users VALUES(?,?,?,?,?)")
        .run(id, creds.email, name, hash, new Date().toISOString());
    } catch (e) {
      if (
        String(e).includes("UNIQUE") ||
        (e && typeof e === "object" && "code" in e && e.code === "23505")
      ) {
        res.status(409).json({
          error: "An account with this email already exists. Sign in instead.",
        });
        return;
      }
      throw e;
    }
    await startSession(req, res, {
      id,
      email: creds.email,
      name,
      password: hash,
    });
  });
  // Always run scrypt, including for an unknown email, to avoid a cheap timing oracle.
  let dummyHash: Promise<string> | undefined;
  app.post("/api/auth/login", async (req, res) => {
    const creds = credentials.parse(req.body);
    const user = (await db
      .prepare("SELECT * FROM users WHERE email=?")
      .get(creds.email)) as User | undefined;
    dummyHash ??= passwordHash(randomBytes(32).toString("hex"));
    const valid = await matches(
      creds.password,
      user?.password || (await dummyHash),
    );
    if (!user || !valid) {
      res.status(401).json({ error: "Email or password is incorrect." });
      return;
    }
    await startSession(req, res, user);
  });
  app.get("/api/auth/me", (_req, res) =>
    res.json({ user: res.locals.user ? safeUser(res.locals.user) : null }),
  );
  app.post("/api/auth/logout", async (req, res) => {
    await db
      .prepare("DELETE FROM sessions WHERE token=?")
      .run(digest(token(req)));
    res.clearCookie("medicare_session", { path: "/" });
    res.json({ ok: true });
  });
  app.delete("/api/auth/account", requireUser, async (req, res) => {
    const { password } = z
      .object({ password: z.string().max(128) })
      .parse(req.body);
    if (!(await matches(password, res.locals.user.password))) {
      res.status(401).json({ error: "Password is incorrect." });
      return;
    }
    await db.prepare("DELETE FROM users WHERE id=?").run(res.locals.user.id);
    res.clearCookie("medicare_session", { path: "/" });
    res.json({ ok: true });
  });
  app.get("/api/catalog", (_req, res) =>
    res.json({
      hospitals,
      doctors,
      treatments,
      stays,
      resources,
      cities,
      specialties,
      hospitalGroups,
      states,
    }),
  );
  app.get("/api/health", async (_req, res) => {
    await db.prepare("SELECT 1").get();
    res.json({ status: "ok" });
  });
  const collections = {
    hospital: hospitals,
    doctor: doctors,
    treatment: treatments,
    stay: stays,
  };
  const favoriteSchema = z.object({
    kind: z.enum(["hospital", "doctor", "treatment", "stay"]),
    id: z.string().max(80),
  });
  app.get("/api/favorites", requireUser, async (_req, res) =>
    res.json({
      favorites: await db
        .prepare("SELECT kind,entity_id AS id FROM favorites WHERE user_id=?")
        .all(res.locals.user.id),
    }),
  );
  app.put("/api/favorites", requireUser, async (req, res) => {
    const { kind, id } = favoriteSchema.parse(req.body);
    if (!collections[kind].some((v) => v.id === id)) {
      res.status(404).json({ error: "Listing not found." });
      return;
    }
    await db
      .prepare("INSERT INTO favorites VALUES(?,?,?) ON CONFLICT DO NOTHING")
      .run(res.locals.user.id, kind, id);
    res.json({ ok: true });
  });
  app.delete("/api/favorites", requireUser, async (req, res) => {
    const { kind, id } = favoriteSchema.parse(req.body);
    await db
      .prepare(
        "DELETE FROM favorites WHERE user_id=? AND kind=? AND entity_id=?",
      )
      .run(res.locals.user.id, kind, id);
    res.json({ ok: true });
  });
  function validReferences(p: PlanInput) {
    for (const [id, items] of [
      [p.hospitalId, hospitals],
      [p.doctorId, doctors],
      [p.stayId, stays],
      [p.treatmentId, treatments],
    ] as const)
      if (id && !items.some((i) => i.id === id))
        return "A selected listing no longer exists.";
    if (p.city && !cities.includes(p.city))
      return "Select a listed destination.";
    const hospital = hospitals.find((h) => h.id === p.hospitalId),
      stay = stays.find((h) => h.id === p.stayId),
      doctor = doctors.find((d) => d.id === p.doctorId);
    if (
      (p.city &&
        ((hospital && hospital.city !== p.city) ||
          (stay && stay.city !== p.city))) ||
      (hospital && stay && hospital.city !== stay.city)
    )
      return "Hospital and accommodation must match your destination.";
    if (doctor && (!hospital || doctor.hospitalId !== hospital.id))
      return "Select the doctor’s hospital first.";
    return null;
  }
  function parsePlan(req: Request, res: Response) {
    const envelope = z.object({ data: z.unknown() }).parse(req.body);
    const p = planSchema.parse(envelope.data);
    const error = validReferences(p);
    if (error) {
      res.status(400).json({ error });
      return null;
    }
    return p;
  }
  async function listPlans(userId: string) {
    return (
      await db
        .prepare(
          'SELECT id,data,version,updated_at AS "updatedAt" FROM plans WHERE user_id=? ORDER BY updated_at DESC',
        )
        .all(userId)
    ).map((row) => ({
      ...JSON.parse(row.data as string),
      id: row.id,
      version: row.version,
      updatedAt: row.updatedAt,
    }));
  }
  app.get("/api/plans", requireUser, async (_req, res) =>
    res.json({ plans: await listPlans(res.locals.user.id) }),
  );
  app.post("/api/plans", requireUser, async (req, res) => {
    const p = parsePlan(req, res);
    if (!p) return;
    const id = randomUUID(),
      updatedAt = new Date().toISOString();
    // Lock the owner before counting, so concurrent requests cannot exceed 20.
    // PostgreSQL READ COMMITTED gets a fresh snapshot for the INSERT statement.
    const [, inserted] = await db.batch([
      {
        sql: "SELECT id FROM users WHERE id=? FOR UPDATE",
        args: [res.locals.user.id],
      },
      {
        sql: "INSERT INTO plans SELECT ?,?,?,1,? WHERE (SELECT COUNT(*) FROM plans WHERE user_id=?)<20 RETURNING id",
        args: [
          id,
          res.locals.user.id,
          JSON.stringify(p),
          updatedAt,
          res.locals.user.id,
        ],
      },
    ]);
    if (!inserted.length) {
      res.status(400).json({
        error: "You can save up to 20 journeys. Remove an old plan first.",
      });
      return;
    }
    res.status(201).json({ plan: { ...p, id, version: 1, updatedAt } });
  });
  app.put("/api/plans/:id", requireUser, async (req, res) => {
    const p = parsePlan(req, res);
    if (!p) return;
    const version = z.number().int().positive().parse(req.body.version);
    const row = await db
      .prepare("SELECT version FROM plans WHERE id=? AND user_id=?")
      .get(String(req.params.id), res.locals.user.id);
    if (!row) {
      res.status(404).json({ error: "Journey not found." });
      return;
    }
    if (row.version !== version) {
      res.status(409).json({
        error:
          "This journey was changed elsewhere. Reload your saved journey before saving again.",
      });
      return;
    }
    const updatedAt = new Date().toISOString();
    const updated = await db
      .prepare(
        "UPDATE plans SET data=?,version=version+1,updated_at=? WHERE id=? AND user_id=? AND version=?",
      )
      .run(
        JSON.stringify(p),
        updatedAt,
        String(req.params.id),
        res.locals.user.id,
        version,
      );
    if (!updated.changes) {
      res.status(409).json({
        error: "This journey changed elsewhere. Reload it before saving again.",
      });
      return;
    }
    res.json({
      plan: { ...p, id: req.params.id, version: version + 1, updatedAt },
    });
  });
  app.delete("/api/plans/:id", requireUser, async (req, res) => {
    const result = await db
      .prepare("DELETE FROM plans WHERE id=? AND user_id=?")
      .run(String(req.params.id), res.locals.user.id);
    if (!result.changes) {
      res.status(404).json({ error: "Journey not found." });
      return;
    }
    res.json({ ok: true });
  });
  app.get("/api/account/export", requireUser, async (_req, res) =>
    res.json({
      user: safeUser(res.locals.user),
      plans: await listPlans(res.locals.user.id),
      favorites: await db
        .prepare("SELECT kind,entity_id AS id FROM favorites WHERE user_id=?")
        .all(res.locals.user.id),
    }),
  );
  app.use("/api", (_req, res) =>
    res.status(404).json({ error: "API endpoint not found." }),
  );
  app.use(
    (error: unknown, _req: Request, res: Response, _next: NextFunction) => {
      if (error instanceof z.ZodError) {
        res.status(400).json({
          error:
            error.issues[0]?.message || "Check the information you entered.",
        });
        return;
      }
      if (error instanceof SyntaxError) {
        res.status(400).json({ error: "Invalid JSON." });
        return;
      }
      if (
        typeof error === "object" &&
        error &&
        "status" in error &&
        error.status === 413
      ) {
        res.status(413).json({ error: "Request is too large." });
        return;
      }
      console.error(
        "Request failed:",
        error instanceof Error ? error.message : "Unknown error",
      );
      res
        .status(500)
        .json({ error: "Something went wrong. Please try again." });
    },
  );
  return { app, db };
}
