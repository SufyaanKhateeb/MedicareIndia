# Deployment and operations

## Runtime

Use Node.js 22.13 or newer. The application runs one Node process serving the API and the production Vite build on the same origin. SQLite uses foreign keys and WAL mode. The data directory is **durable application state**, not a build artifact.

| Setting | Default | Purpose |
| --- | --- | --- |
| `PORT` | `4173` | HTTP listen port |
| `HOST` | `127.0.0.1` | Bind `0.0.0.0` in a container |
| `DATABASE_PATH` | `medicare/data/medicare.sqlite` | SQLite file on a persistent volume |
| `APP_ORIGIN` | Request origin locally | Set to the exact public HTTPS origin in production, without a trailing slash, for CSRF origin validation |
| `COOKIE_SECURE` | `true` in production | Secure session cookies; use `false` only for a local HTTP production smoke test |
| `TRUST_PROXY_HOPS` | unset | Set an exact proxy hop count only when the deployment topology is known; determines correct client IP/rate limiting behind a reverse proxy |

Build with `npm ci && npm run build` in `medicare/`, then run `npm start`. Do not run the development server publicly. Termination closes the owned HTTP/Vite server and database. `/api/health` tests database access and can be used for health probes.

## Container deployment

From repository root:

```sh
docker build -t medicare-india .
docker run --rm -p 4173:4173 \
  -e APP_ORIGIN=https://your-domain.example \
  -v medicare-data:/app/data \
  medicare-india
```

Place an HTTPS reverse proxy in front of the container. Set `TRUST_PROXY_HOPS` for that exact proxy chain if requests pass through a proxy. Compose provides a persistent volume and health check; set `APP_ORIGIN` in your environment before `docker compose up --build -d`.

A local HTTP production smoke test may explicitly use `APP_ORIGIN=http://localhost:4173 COOKIE_SECURE=false npm start`. This override is for local testing; public deployments must keep secure cookies and HTTPS.

## Storage and scaling

This build targets one process with a writable local persistent disk. Do not deploy its SQLite file onto an ephemeral serverless filesystem or run several hosts against independently copied files. For horizontal scaling, migrate user/session/plan storage to a shared relational database and rate limiting to a shared store. No public deployment or infrastructure provisioning was performed as part of this change.

Use SQLite’s online backup API or a maintenance backup procedure that captures a consistent database, including WAL state. Test restoration. Restrict access to the database and backups; keep them outside the web root. Define and communicate an operator retention policy before collecting real accounts. Deletion removes active database rows, not an operator’s independent backups.

## Security behavior

Passwords are salted and hashed using Node scrypt. Only SHA-256 hashes of cryptographically random session tokens are stored. Session cookies are HttpOnly, SameSite=Lax and Secure in production, expire after seven days, and are revoked on logout or account deletion. Registration/login are rate limited by client IP, as is the broader API. Authentication errors do not distinguish unknown emails during login. There is no default account.

All saved data endpoints require an authenticated user and include ownership in database queries. SQL values are parameterized. Requests are JSON-only, size limited, and schema validated. Writes from a different Origin or `Sec-Fetch-Site: cross-site` are rejected. HTML is rendered by React without raw HTML injection. Helmet sets security headers and a production Content Security Policy. External source links use `noreferrer`; third-party images are requested from the publisher’s host.

The in-process rate limiter is appropriate to a single-node deployment and is reset on restart. Account registration does not verify email ownership, and email recovery is deliberately absent until an email provider and verification/reset-token workflow are configured. Do not represent these features as available. A dedicated privacy, security and operational review is still required before using this with real patient data. The product intentionally has no medical record or document upload field.

## Source updates

Directory content is maintained in `medicare/shared/catalog.ts`; see `DATA-SOURCES.md`. There is no external API dependency at runtime, no credentials embedded in the client and no unconfigured background refresh job. Recheck the official pages before release and periodically thereafter. External photos may be blocked or changed; the UI has a textual illustrated fallback. Confirm image reuse permissions with publishers before public commercial distribution.
