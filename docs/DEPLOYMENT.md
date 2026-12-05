# Deployment and operations

## Vercel and Neon

The hosted application uses Vercel for static Vite assets and one Express Node.js function. Neon PostgreSQL holds durable users, sessions, shortlists, journeys and shared rate-limit counters. No database file is written to a Vercel function's filesystem.

Vercel project settings:

| Setting | Value |
| --- | --- |
| Root directory | `medicare` |
| Framework | Vite |
| Node.js | 22.x |
| Install | `npm ci` |
| Build | `npm run build` |
| Output | `dist` |

`medicare/vercel.json` routes existing assets through the CDN and other requests to `api/index.ts`. The Express document fallback validates paths and preserves HTTP 404 for unknown pages and entities. Static and dynamic documents receive security headers. Public API responses are not cached. Production is public; preview deployments remain protected. The GitHub connection deploys `main` automatically. Other branches are disabled in `git.deploymentEnabled` until a separate preview database is configured.

### Database setup

From `medicare/`, link a project you own using Neon CLI. The global CLI can be replaced with `npx neon@latest`:

```sh
neon init --agent codex -y --org-id YOUR_ORG --project-id YOUR_PROJECT --branch production --services postgres
neon config plan
neon deploy
npm run db:migrate
```

Inspect existing `.neon`, `neon.ts` and environment files before linking. Do not overwrite a working database URL. The checked-in `neon.ts` declares PostgreSQL only and keeps existing branch settings. New non-default branches expire after seven days. Postgres already belongs to every Neon project; `neon deploy` reconciles the policy and pulls its environment variables rather than deploying the React app.

Use **pooled `DATABASE_URL`** for app traffic and **direct `DATABASE_URL_UNPOOLED`** for migrations. Local server and migration commands read `.env.local`, then `.env`; explicit process variables win. These files and `.neon` are ignored by Git and excluded from Vercel source uploads. Browser builds expose only Vite's explicitly prefixed variables; never create a `VITE_DATABASE_URL`.

Run schema changes on an isolated Neon branch before production:

```sh
neon checkout your-test-branch --create
npm run db:migrate
npm run test:postgres
neon checkout production
npm run db:migrate
```

`test:postgres` creates synthetic accounts, exercises two application instances and cleans up only its own records. It must be explicitly invoked; normal `npm test` stays offline with temporary SQLite. The initial additive migration uses `CREATE ... IF NOT EXISTS` and does not reset tables or copy local accounts to the cloud. Future changes to existing columns need explicit, versioned migrations.

### Vercel environment and release

Configure these server-side values for production:

| Variable | Purpose |
| --- | --- |
| `DATABASE_URL` | Pooled production Neon URL; sensitive, never committed |
| `APP_ORIGIN` | Exact public HTTPS origin, with no trailing slash |

Only the application URL is required at runtime. Keep the direct migration URL local or in a separate controlled release environment. Do not run schema migrations in a public HTTP endpoint.

Deploy from repository root with Vercel CLI after linking the correct project:

```sh
vercel link
vercel --prod
```

The `pg` pool is module-scoped, bounded to five clients, uses a five-second idle timeout, verifies TLS certificates and registers with `attachDatabasePool` in the Vercel entry point. Transactions release their owned clients in `finally`. PostgreSQL row locks serialize plan creation per account; conditional version updates prevent concurrent overwrites. Rate counters are atomic and shared across instances. The static catalogue stays in versioned source files.

Preview environments must use a separate Neon branch and matching server-side environment variables before they are used for account testing. Do not point arbitrary pull-request code at production credentials.

## Local and container operation

Without `DATABASE_URL`, the app uses SQLite with foreign keys and WAL. Local database files survive restarts and are ignored by Git. Supplying Neon environment files switches that checkout to PostgreSQL. Existing local SQLite accounts are not automatically migrated; keep the original file if that data must be retained.

| Variable | Default | Purpose |
| --- | --- | --- |
| `PORT` | `4173` | HTTP listen port |
| `HOST` | `127.0.0.1` | Bind `0.0.0.0` in a container |
| `DATABASE_PATH` | `medicare/data/medicare.sqlite` | Local SQLite file, used only without `DATABASE_URL` |
| `COOKIE_SECURE` | `true` in production | Set `false` only for a local HTTP smoke test |
| `TRUST_PROXY_HOPS` | unset | Exact known reverse-proxy hop count; Vercel entry uses its one trusted proxy |

Build with `npm ci && npm run build` in `medicare/`, then `npm start`. Do not expose the development server publicly. Shutdown closes the HTTP server and database connections. `/api/health` queries the configured database.

An optional container setup remains available from repository root:

```sh
docker build -t medicare-india .
docker run --rm -p 4173:4173 \
  -e APP_ORIGIN=https://your-domain.example \
  -v medicare-data:/app/data \
  medicare-india
```

Put an HTTPS reverse proxy in front of the container. Configure its exact proxy chain. SQLite requires persistent storage and one application process; multiple hosts need PostgreSQL. Back up local SQLite consistently, including WAL state, and test restoration. Do not delete the data directory to apply migrations.

## Security and operations

Passwords use salted scrypt hashes. Only SHA-256 hashes of random session tokens are stored. Session cookies are HttpOnly, SameSite=Lax and Secure in production, expire after seven days, and are revoked by logout or account deletion. There is no default account. SQL values are parameterized. Private queries filter by owner. JSON-only, size-limited writes use Origin/Fetch Metadata checks and Zod validation.

Neon Free is suitable for a portfolio demonstration within its current compute, storage and transfer quotas. The first query after idle suspension can be slower. Monitor usage and define backup/retention procedures before inviting real users. Account deletion removes active rows, not independent backups.

Registration does not verify email ownership; email recovery is absent until a real delivery and recovery-token workflow is configured. The app has no clinical-record upload, payment or provider-booking API. Provider links do not submit data. Confirm image reuse permissions before public commercial distribution.

## References

- [Express on Vercel](https://vercel.com/docs/frameworks/backend/express)
- [Vercel connection pooling](https://vercel.com/kb/guide/connection-pooling-with-functions)
- [Neon Postgres skill](https://github.com/neondatabase/agent-skills/tree/main/skills/neon-postgres)
- [Neon pricing and Free limits](https://neon.com/pricing)
