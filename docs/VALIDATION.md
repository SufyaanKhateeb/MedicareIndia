# Validation record

Verified locally on **5 December 2026**, using Node 22.19.0 and npm 10.9.3.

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
