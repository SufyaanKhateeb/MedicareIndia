# MedicareIndia

A medical travel research and planning application for international visitors to India. Rebuilt from the original 2021 Create React App prototype into a React 19 / TypeScript application with an Express API and a persistent SQLite database.

## Run locally

Requires **Node.js 22.13+** (tested on 22.19.0) and npm. No external API keys or database service are needed for local development.

```sh
cd medicare
npm ci
npm run dev
```

Open **http://localhost:4173**. SQLite is created automatically in `medicare/data/medicare.sqlite`. This folder is ignored by Git. Node 22 emits its normal experimental SQLite warning.

## What works

- Public hospital, specialist, treatment and accommodation directories with keyword, destination, specialty, hospital-group and state filters, sorting, pagination and shareable filter URLs.
- Hospital and specialist profiles, treatment consultation questions, and official provider enquiry links.
- Side-by-side comparison of up to three hospitals.
- Account registration, sign-in and sign-out; salted scrypt password hashes; hashed, expiring, revocable server-side sessions in HttpOnly cookies.
- Account-owned shortlists and up to 20 saved journeys per account, persisted across restarts.
- Journey selection of care team and accommodation, dates, travel party, an editable INR budget with nights and contingency, and a preparation checklist.
- Version checks to prevent one tab overwriting a newer saved journey; unsaved navigation and tab-close warnings.
- Journey JSON export and printing; account data export; password-confirmed account deletion with cascading removal of active plans, favorites and sessions.
- Responsive layouts, keyboard controls, native modal focus management, empty/error states and reduced-motion styling.

## Data

The initial catalogue includes **76 hospitals, 6 clinicians, 6 care topics, 7 stays and 5 travel resources** across 34 destination filters, 20 states/territories and 21 hospital groups. Records were researched on **5 December 2026**, link to primary sources and show their check date. See [data sources and limitations](docs/DATA-SOURCES.md), the [expanded source ledger](docs/HOSPITAL-SOURCES.md) and [catalogue references](docs/CATALOGUE-RESEARCH.md).

Hospital and property sources include Apollo, Medanta, Manipal, Accor and Ascott. Travel resources include Government of India and CDC guidance. There are no invented ratings, testimonials, prices, availability, outcomes, accreditation claims or provider partnerships. Lists are selected examples, not a comprehensive national register. The named clinician coverage initially concentrates on Gurugram and Bengaluru.

This application supports **research and travel planning**. Treatment decisions and personalised plans come from qualified clinicians. Provider links open the official hospital or property website for appointments, enquiries and bookings. The app does not claim that a click books anything, send medical records, collect treatment payments or offer emergency care.

## Validation

```sh
cd medicare
npm run lint
npm run typecheck
npm test
npm run build
npm audit
```

With the production server running locally on port 4174, `npm run test:routes` checks every catalogue route, 404 responses, protected APIs, security headers and built assets. Set `MEDICARE_TEST_URL` to use a different server.

Tests exercise real HTTP endpoints against isolated temporary SQLite files: account validation, password verification, cookies, CSRF checks, ownership, invalid references, duplicate shortlist requests, budget arithmetic, optimistic concurrency, persistence after restart, export, logout and deletion. See [validation record](docs/VALIDATION.md) for the actual browser QA scope and remaining limits.

## Production

```sh
cd medicare
npm ci
npm run build
APP_ORIGIN=https://your-domain.example HOST=0.0.0.0 npm start
```

Serve behind HTTPS and mount persistent storage for `DATABASE_PATH`. A Dockerfile and Compose configuration are provided at repository root. See [deployment and operations](docs/DEPLOYMENT.md) before exposing the service.

Email verification and password-reset delivery, provider booking APIs, payments, clinical record storage and automated data refresh are not included. Password recovery requires a configured email delivery workflow before a public account service is launched; this build does not pretend to send email. There is no public deployment attached to this source change.

## Structure

```text
medicare/
  src/              React interface, account and journey flows
  server/           Express API, authentication and SQLite schema
  shared/catalog.ts Curated, typed source-backed directory
  shared/plans.ts   Shared plan validation, checklist and budget arithmetic
  tests/            Behavior and HTTP integration tests
  data/             Local database (untracked)
docs/               Sources, architecture, deployment and validation
```

Original repository license: [MIT](LICENSE).
