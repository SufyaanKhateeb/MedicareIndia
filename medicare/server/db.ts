import { DatabaseSync, type SQLInputValue } from "node:sqlite";
import { mkdirSync } from "node:fs";
import { dirname } from "node:path";
export type Row = Record<string, unknown>;
export type Statement = { sql: string; args?: SQLInputValue[] };
export interface Database {
  dialect: "sqlite" | "postgres";
  prepare(sql: string): {
    get(...args: SQLInputValue[]): Promise<Row | undefined>;
    all(...args: SQLInputValue[]): Promise<Row[]>;
    run(...args: SQLInputValue[]): Promise<{ changes: number }>;
  };
  batch(statements: Statement[]): Promise<Row[][]>;
  close(): void | Promise<void>;
}
export const schema = [
  "CREATE TABLE IF NOT EXISTS users(id TEXT PRIMARY KEY,email TEXT UNIQUE NOT NULL,name TEXT NOT NULL,password TEXT NOT NULL,created_at TEXT NOT NULL)",
  "CREATE TABLE IF NOT EXISTS sessions(token TEXT PRIMARY KEY,user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,expires_at BIGINT NOT NULL)",
  "CREATE INDEX IF NOT EXISTS sessions_expiry ON sessions(expires_at)",
  "CREATE TABLE IF NOT EXISTS favorites(user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,kind TEXT NOT NULL,entity_id TEXT NOT NULL,PRIMARY KEY(user_id,kind,entity_id))",
  "CREATE TABLE IF NOT EXISTS plans(id TEXT PRIMARY KEY,user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,data TEXT NOT NULL,version INTEGER NOT NULL DEFAULT 1,updated_at TEXT NOT NULL)",
  "CREATE INDEX IF NOT EXISTS plans_owner ON plans(user_id)",
  "CREATE TABLE IF NOT EXISTS rate_limits(key TEXT PRIMARY KEY,hits INTEGER NOT NULL,expires_at BIGINT NOT NULL)",
  "CREATE INDEX IF NOT EXISTS rate_limits_expiry ON rate_limits(expires_at)",
];
export function openDatabase(path: string): Database {
  if (path !== ":memory:")
    mkdirSync(dirname(path), { recursive: true, mode: 0o700 });
  const db = new DatabaseSync(path);
  db.exec(
    "PRAGMA journal_mode=WAL; PRAGMA foreign_keys=ON; PRAGMA busy_timeout=5000;",
  );
  db.exec(schema.join(";") + "; PRAGMA user_version=2;");
  return {
    dialect: "sqlite",
    prepare(sql) {
      const stmt = db.prepare(sql);
      return {
        async get(...args) {
          return stmt.get(...args);
        },
        async all(...args) {
          return stmt.all(...args);
        },
        async run(...args) {
          return { changes: Number(stmt.run(...args).changes) };
        },
      };
    },
    async batch(statements) {
      db.exec("BEGIN IMMEDIATE");
      try {
        const rows = statements.map(({ sql, args = [] }) =>
          db.prepare(sql.replace(/ FOR UPDATE$/, "")).all(...args),
        );
        db.exec("COMMIT");
        return rows;
      } catch (error) {
        db.exec("ROLLBACK");
        throw error;
      }
    },
    close() {
      db.close();
    },
  };
}
