import type { Store, Options } from "express-rate-limit";
import type { Database } from "./db.js";

// Atomic counters are shared across functions and survive cold starts.
export class DatabaseRateLimitStore implements Store {
  localKeys = false;
  private windowMs = 60_000;
  constructor(
    private db: Database,
    public prefix: string,
  ) {}
  init(options: Options) {
    this.windowMs = options.windowMs;
  }
  async increment(key: string) {
    const now = Date.now();
    const row = await this.db
      .prepare(
        `INSERT INTO rate_limits(key,hits,expires_at) VALUES(?,1,?)
      ON CONFLICT(key) DO UPDATE SET hits=CASE WHEN rate_limits.expires_at<=? THEN 1 ELSE rate_limits.hits+1 END,
      expires_at=CASE WHEN rate_limits.expires_at<=? THEN ? ELSE rate_limits.expires_at END RETURNING hits,expires_at`,
      )
      .get(
        this.prefix + key,
        now + this.windowMs,
        now,
        now,
        now + this.windowMs,
      );
    if (!row) throw new Error("Rate limit counter unavailable");
    if (Math.random() < 0.01)
      await this.db
        .prepare("DELETE FROM rate_limits WHERE expires_at<=?")
        .run(now);
    return {
      totalHits: Number(row.hits),
      resetTime: new Date(Number(row.expires_at)),
    };
  }
  async decrement(key: string) {
    await this.db
      .prepare(
        "UPDATE rate_limits SET hits=CASE WHEN hits>0 THEN hits-1 ELSE 0 END WHERE key=?",
      )
      .run(this.prefix + key);
  }
  async resetKey(key: string) {
    await this.db
      .prepare("DELETE FROM rate_limits WHERE key=?")
      .run(this.prefix + key);
  }
}
