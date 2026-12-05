# Validation record

Verified locally on **5 December 2026**, using Node 22.19.0 and npm 10.9.3.

## Catalogue expansion checks

Follow-up catalogue update: **76 hospitals, 34 destinations, 20 states/territories
and 21 hospital groups**. Source ledgers and comparable-directory research are
in `HOSPITAL-SOURCES.md`, `HOSPITAL-SOURCES.json` and `CATALOGUE-RESEARCH.md`.

The expanded application passes lint, strict typecheck, formatting, production
build and **14 behavior/HTTP tests**. The route smoke test now checks **104
application routes**, four missing routes, protected APIs, health, CSP and emitted
assets. Search regression coverage includes city aliases, multiple query words,
combined specialty/group/state filters, sorting and invalid/stale page numbers.
Catalogue integrity includes unique IDs, source links, state/group metadata and
hospital IDs that fit the persisted plan-reference schema.

Browser verification confirmed 12 cards per result page, next-page navigation,
reset to page 1 after changing filters, the Aster group plus Kerala yielding two
results, “heart Bangalore” matching relevant Bengaluru records, a map destination
link opening the matching city filter, and a newly added Narayana hospital
opening a profile and preselecting its hospital/city in the journey planner.
A fresh production browser session logged no errors or warnings.

## India destination map checks

Replaced the procedural silhouette with the Natural Earth India MultiPolygon
and projected destination markers. Source/license and regeneration instructions
are in `MAP-SOURCE.md`. Checked the reported **628×828** viewport, **390×844**
mobile and **1440×1000** desktop. Screenshot inspection showed the full outline,
southern tip and island groups. DOM bounds confirmed the outline stays inside
the SVG and the bottom card starts below the map, with no page-width overflow.
Keyboard-accessible SVG destination links remain exposed in the accessibility
snapshot. Temporary browser viewport overrides were reset after testing.

The earlier rebuild verification below remains a historical record; the current
catalogue count and current test/route totals are those above.

## Automated checks

- `npm run lint`: passed.
- `npm run typecheck`: passed with strict TypeScript enabled.
- `npm run format:check`: passed.
- `npm test`: **12 tests passed**, including the HTTP integration subtests.
- `npm run build`: passed. Vite emitted harmless upstream Zod annotation warnings;
  the emitted production application was used for route and browser checks.
- `npm audit` and `npm audit --omit=dev`: **0 known vulnerabilities** at this check.
- `npm run test:routes`: passed for **36 application routes**, four missing routes,
  API authentication boundaries, health response, production CSP and built assets.
- `git diff --check`: passed.
- `APP_ORIGIN=https://medicare.example docker compose config --quiet`: passed.

The test suite covers source/reference integrity, date validation, invalid budget
values, unique checklist items, integer travel-party bounds, night calculations,
contingency rounding, password rules, protected cookies, session persistence and
revocation, account isolation, origin checks, JSON-only writes, idempotent
shortlists, missing entities, cross-city selection validation, version conflicts,
account export and cascading deletion.

A GitHub Actions workflow runs formatting, lint, type checking, tests, build,
production dependency auditing and a real local production-route smoke test.
The workflow result is reported separately from the local results above.

## Browser checks performed

Used the in-app browser against both the development server and production build.
Representative layouts were inspected at desktop **1440×1000**, tablet
**768×1024**, mobile **390×844**, narrow mobile **320×568**, and short landscape
**844×390**. Checks included homepage presentation, hospital search/results,
comparison, the planner, accommodation listings and mobile navigation. Measured
representative narrow/tablet/landscape pages stayed within the viewport width.
This is a targeted responsive pass, not exhaustive device or browser coverage.

Verified these interactions with synthetic local test data:

- Homepage city/specialty search and a matching hospital result.
- Clearing filters and comparing two hospitals side by side.
- Hospital detail navigation and adding a hospital selection to the planner.
- Registration, sign-out and subsequent sign-in.
- A saved shortlist item visible after navigating to the shortlist page.
- Saving a journey, reloading, selecting it from the account’s journey list and
  seeing persisted dates, selections, checklist state and budget inputs.
- Native date entry for 10–20 January 2027 yielding 10 accommodation nights;
  ₹4,000 per night plus 10% contingency yielding a ₹44,000 planning total.
- The unsaved-navigation prompt retaining the draft when “Keep editing” is chosen.
- Mobile menu access to account, shortlist and privacy information.
- Unknown hospital recovery page and its return-home action.
- Keyboard activation of comparison, Escape to close, and focus returning to the
  comparison trigger. A fresh production comparison session logged no errors or
  warnings.

## Verification limits

The full Docker image was **not built or run** because the local Docker daemon
was unavailable; the Compose configuration was parsed successfully. The actual
Node production server, database persistence and production HTTP routes were
verified separately. Public HTTPS hosting, reverse-proxy headers and persistent
volume provisioning were not exercised.

Print layout and reduced-motion styles were inspected in source, but a physical
print/PDF export and operating-system reduced-motion toggle were not exercised.
The JSON export API was tested; the browser’s downloaded file artifact was not
independently inspected. There was no comprehensive screen-reader audit,
penetration test, load test or cross-browser matrix.

Source pages were researched, not live provider API contracts. No real hospital
appointment, hotel reservation, payment, visa application or transmission of
medical records was performed. Catalogue completeness, licensure, clinical
suitability, image reuse permissions and real-time provider availability are
outside these software checks; see `DATA-SOURCES.md` and `DEPLOYMENT.md`.

## Vercel and Neon release — 5 December 2026

- `neon deploy` reconciled the supplied production branch with the PostgreSQL-only policy and pulled the five branch variables. No additional Neon services were enabled.
- Tested additive SQL on isolated `codex-vercel-validation` first. `npm run test:postgres`: **1 passed, 0 failed**, exercising real HTTP requests against two separate app instances and the actual Neon database: duplicate registration, login/session sharing, owner isolation, idempotent shortlists, conflicting writes, 20-journey cap under 21 parallel creates, shared counters, restart persistence, export, logout and cascading deletion. Returned to `production` before the production migration and environment upload.
- `npm test`: **15 passed, 0 failed, 1 skipped**. The skipped test is the explicitly opt-in Neon suite above. Includes a plain compiled Node ESM import check for the Vercel entry point.
- Formatting, ESLint, strict TypeScript, production Vite build and production dependency audit passed. Audit: **0 vulnerabilities**. Build: **1700 modules transformed; built successfully**. Upstream Zod comments produce harmless Rollup annotation notices; Node 22 emits its experimental SQLite notice.
- Started the production build locally with Neon and checked **104 application routes, 4 missing routes, protected APIs, health, CSP and built assets**.
- Initial Vercel builds succeeded but actual HTTP tests exposed ESM import-extension failures and then a document path resolved from Vercel's working directory. Corrected runtime imports to `.js`, resolved the document from the function module, added the compiled-entry regression test and redeployed. Build success alone was not counted as a working deployment.
- Public HTTPS checks at `https://medicare-india.vercel.app`: **104 application routes, 4 missing routes, protected APIs, health, CSP and built assets passed**.
- Public API verification used a synthetic account. Registration returned Secure/HttpOnly cookies; journey and shortlist saves passed. The same session, journey and shortlist survived a subsequent Vercel deployment. Export, logout, session revocation, sign-in and account deletion passed. Synthetic account and owned data removed.
- Browser checked the public Bengaluru filter, hospital profile, preselected hospital and destination in the lazy-loaded planner, and sign-in dialog. Homepage rendered with the corrected map. No browser warnings or errors observed in those flows. README includes actual homepage and directory captures.

The earlier responsive and accessibility checks remain applicable to the unchanged interface. This release did not repeat every viewport and assistive-technology combination. Email delivery/recovery, provider booking, payment and clinical upload integrations remain absent. Existing local SQLite files were preserved; their accounts were not automatically copied to Neon.

The completed application and README are published on GitHub `main` through [PR #1](https://github.com/SufyaanKhateeb/MedicareIndia/pull/1). The [default-branch checks](https://github.com/SufyaanKhateeb/MedicareIndia/actions/runs/47508357055) passed. Vercel is connected to this repository with Git deployment events enabled; the checked-in branch policy permits automatic releases from `main` only.
