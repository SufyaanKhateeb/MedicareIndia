import { Pool } from "pg";
import type { Database, Row } from "./db.js";

// Only fixed, developer-owned SQL reaches this adapter. Values travel as bound
// parameters; user input is never interpolated into a SQL statement.
function parameters(sql: string) {
  let index = 0;
  return sql.replace(/\?/g, () => `$${++index}`);
}
export function postgresConnectionString(url: string) {
  const connection = new URL(url);
  connection.searchParams.set("sslmode", "verify-full");
  return connection.toString();
}
export function openPostgresDatabase(
  url: string,
  configurePool?: (pool: Pool) => void,
): Database {
  const pool = new Pool({
    connectionString: postgresConnectionString(url),
    max: 5,
    idleTimeoutMillis: 5000,
    connectionTimeoutMillis: 15000,
  });
  pool.on("error", () =>
    console.error(
      "An idle PostgreSQL connection failed; the pool will reconnect.",
    ),
  );
  configurePool?.(pool);
  return {
    dialect: "postgres",
    prepare(statement) {
      const query = parameters(statement);
      return {
        async get(...args) {
          return (await pool.query<Row>(query, args)).rows[0];
        },
        async all(...args) {
          return (await pool.query<Row>(query, args)).rows;
        },
        async run(...args) {
          return { changes: (await pool.query(query, args)).rowCount ?? 0 };
        },
      };
    },
    async batch(statements) {
      const client = await pool.connect();
      try {
        await client.query("BEGIN ISOLATION LEVEL READ COMMITTED");
        const results: Row[][] = [];
        for (const { sql, args = [] } of statements)
          results.push((await client.query<Row>(parameters(sql), args)).rows);
        await client.query("COMMIT");
        return results;
      } catch (error) {
        await client.query("ROLLBACK");
        throw error;
      } finally {
        client.release();
      }
    },
    async close() {
      await pool.end();
    },
  };
}
