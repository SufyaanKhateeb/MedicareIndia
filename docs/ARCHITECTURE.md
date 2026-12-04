# Application architecture

## One origin, one application process

The original CRA/Redux screens and retired Heroku API dependency were removed.
React 19, React Router and strict TypeScript now power the interface. Express
serves `/api` routes and owns the HTTP server. In development it mounts Vite as
middleware, including HMR on the same HTTP server. In production it serves the
built Vite assets. Production document requests validate known slugs and preserve
HTTP 404 for unknown routes and entities; the client renders the recovery page.

Readable content and interactions use semantic HTML. There is no iframe, mock API,
WebGL dependency, analytics SDK or remote application database requirement.

## Directory and source provenance

`shared/catalog.ts` aggregates the canonical typed catalogue, including the additional campus records in `shared/hospitals.ts`. `shared/hospital-search.ts` normalizes city/care aliases and applies combined filters and bounded result pagination. The public API exposes it,
and the client bundles the same records for immediate navigation. Each entity
owns a primary source URL, label and research date. Sources are editorial data,
not instructions. Details, filters, comparisons and saved references use stable
entity IDs. Changes to IDs require migrating any persisted references first.

## Authentication and ownership

`server/db.ts` creates the version-1 SQLite schema with `users`, `sessions`,
`favorites` and `plans` tables and their foreign keys/indexes. Secrets stay on the
server. Passwords use salted scrypt hashes; random session values appear only in
HttpOnly cookies while their SHA-256 hashes are stored in SQLite. Sessions expire
and are revoked by logout/account deletion. No public demo login is shipped.

Every private query filters by the authenticated owner. Catalogue references,
cities, dates, financial inputs and checklist IDs are validated with Zod. A
journey update includes its last-known version; stale writes return HTTP 409
instead of replacing a newer plan. JSON-only, size-limited writes are protected
by Origin/Fetch Metadata checks. Helmet, IP-based rate limits and production
secure cookies provide additional protections. See `DEPLOYMENT.md` for proxy,
HTTPS, persistent-disk and operational constraints.

## Client behavior

`state.tsx` owns authentication, the account shortlist, toast feedback and the
current three-hospital comparison. `context.ts` keeps the shared context identity outside the component hot-refresh boundary. Source navigation and catalogue searching do
not require authentication. Journey and account screens load as separate client chunks so the larger directory does not require their validation code on the homepage. Auth forms use native dialogs with focus containment,
Escape handling and scroll cleanup.

`Journey.tsx` owns an explicit draft. It loads saved journeys for the current
account, validates before saving, and protects dirty drafts using React Router’s
navigation blocker and the browser’s before-unload event. Switching between saved
journeys has a separate discard prompt. Drafts are not silently written to local
storage. Saved plans survive server restarts. Signing in from the save dialog
keeps the draft, and the visitor then presses Save to persist it.

`shared/plans.ts` centralizes validation, the preparation checklist and budget
arithmetic. The budget uses user-entered INR amounts, the actual night difference
between dates, one accommodation unit and an explicit contingency percentage.
Money is rounded to two decimal places. This model intentionally does not infer
clinical duration, currency rates, hotel availability or treatment prices.

`Account.tsx` provides sign-out, JSON export and password-confirmed deletion.
`ui.tsx` provides shared source links, image fallbacks, shortlist toggles, tags,
location displays and dialogs. The styles include narrow mobile, tablet,
desktop, landscape, reduced-motion and print layouts.

## External actions

Provider links lead to official websites and do not submit data. The platform
has no booking confirmation, email delivery, payment processing or medical report
upload facility. Those need real provider integrations, operational ownership and
appropriate privacy controls before they can be represented as available.

## Extension points

- Add verified catalogue records and update `DATA-SOURCES.md`; every record must
  carry its source and checked date.
- Add a proper database migration before changing the persisted schema or plan
  representation. Never delete the live data directory to apply a migration.
- Configure verified email delivery and expiring recovery tokens before adding
  email verification or password recovery UI.
- Replace SQLite and the in-memory rate limiter with shared services before
  deploying several application hosts.
- Preserve provider confirmation boundaries when adding appointment or hotel
  integrations; do not replace an unavailable integration with a success toast.
