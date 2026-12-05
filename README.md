<div align="center">
  <img src="medicare/public/favicon.svg" width="64" height="64" alt="MedicareIndia" />
  <h1>MedicareIndia</h1>
  <p><strong>A little clarity for your medical journey to India.</strong></p>
  <p>Find hospitals, explore specialists, compare care options and plan the details of your visit in one place.</p>
  <p>
    <a href="https://medicare-india.vercel.app">Live app</a> ·
    <a href="https://sufyaankhateeb.site">Creator’s portfolio</a> ·
    <a href="#features">Features</a> ·
    <a href="#run-locally">Quick start</a> ·
    <a href="docs/DATA-SOURCES.md">Data sources</a>
  </p>
  <p>
    <a href="https://github.com/SufyaanKhateeb/MedicareIndia/actions/workflows/ci.yml"><img alt="Application checks" src="https://github.com/SufyaanKhateeb/MedicareIndia/actions/workflows/ci.yml/badge.svg?branch=main" /></a>
    <img alt="React 19" src="https://img.shields.io/badge/React-19-149eca" />
    <img alt="TypeScript" src="https://img.shields.io/badge/TypeScript-strict-3178c6" />
    <a href="LICENSE"><img alt="MIT license" src="https://img.shields.io/badge/License-MIT-517d65" /></a>
  </p>
</div>

![MedicareIndia homepage with the India destination map](docs/images/home.jpg)

## Why this exists

Planning care abroad means piecing together hospital information, places to stay, travel requirements and follow-up arrangements. MedicareIndia brings that research into a searchable directory and a private journey planner. It began as a 2021 prototype and has been rebuilt with a working API, account ownership and persistent storage.

**76 hospitals · 34 destinations · 20 states and territories · 21 hospital groups**

## Features

| Explore | Plan | Keep control |
| --- | --- | --- |
| Search by name, city, specialty, state and hospital group | Select a hospital, clinician, treatment topic and stay | Create an account with a protected cookie session |
| Combine filters, sort and share search URLs | Set travel dates, party size and an editable INR budget | Save a personal shortlist and up to 20 journeys |
| Compare up to three hospitals side by side | Track a ten-step preparation checklist | Export or print a journey; export your account data |
| Read profiles with official sources and check dates | Follow official visa, health and provider resources | Delete your account and its saved data |

Saved journeys include version checks to protect against conflicting edits. The interface includes mobile layouts, keyboard controls, focus-managed dialogs, reduced-motion styles and clear loading, error and empty states.

<details>
<summary><strong>See the hospital directory</strong></summary>

![Hospital directory with destination, specialty, hospital group and state filters](docs/images/hospitals.jpg)

</details>

## Tech stack

| Layer | Technology |
| --- | --- |
| Frontend | React 19, React Router 7, strict TypeScript 5.9 |
| Build and UI | Vite 7, custom responsive CSS, Lucide icons |
| API | Node.js 22, Express 5, Zod validation |
| Cloud persistence | Neon PostgreSQL through `pg`, with Vercel’s pool lifecycle helper |
| Local persistence | Node’s built-in SQLite; no cloud account required |
| Authentication | Salted scrypt passwords, hashed server-side sessions, HttpOnly cookies |
| Quality | ESLint, Prettier, Node test runner, HTTP integration tests, GitHub Actions |
| Deployment | Vercel static assets and Node function; optional Docker deployment |

The browser calls a same-origin Express API. Database credentials and password hashes stay on the server. PostgreSQL stores users, sessions, shortlists, journeys and shared rate-limit counters. The public catalogue is versioned source data, so browsing does not depend on a third-party directory API.

## Run locally

Requires **Node.js 22.13+** and npm. The CLI tools may require a newer Node patch than the application.

```sh
git clone https://github.com/SufyaanKhateeb/MedicareIndia.git
cd MedicareIndia/medicare
npm ci
npm run dev
```

Open [localhost:4173](http://localhost:4173). Without `DATABASE_URL`, the app creates `medicare/data/medicare.sqlite` automatically. This directory is ignored by Git. Node 22 may print its experimental SQLite notice.

To use Neon locally, link your own project with Neon CLI, run `neon deploy`, then `npm run db:migrate`. The server reads `.env.local` and `.env`; existing process environment values take priority. Use the pooled `DATABASE_URL` for app traffic and `DATABASE_URL_UNPOOLED` for migrations. See [deployment instructions](docs/DEPLOYMENT.md).

## Data and boundaries

The selected catalogue includes **76 hospitals, 6 clinicians, 6 treatment topics, 7 stays and 5 travel resources**, researched on **5 December 2026**. Each record links to its official source and check date. Clinician coverage currently concentrates on Gurugram and Bengaluru; accommodation coverage is also selective.

This is an independent research and travel-planning project. Listing order is not a clinical ranking or a provider partnership. There are no invented ratings, treatment prices, availability claims or testimonials. Confirm current departments, credentials, quotes and appointments directly with providers.

Clinical decisions belong with qualified clinicians. The app links to official enquiries and bookings; it does not confirm appointments, take payments or accept medical-record uploads. Email verification and password recovery delivery are not implemented.

- [Sources and limitations](docs/DATA-SOURCES.md)
- [Hospital source ledger](docs/HOSPITAL-SOURCES.md)
- [Directory research and reference products](docs/CATALOGUE-RESEARCH.md)
- [India map provenance](docs/MAP-SOURCE.md)

## Development

Run these commands from `medicare/`:

```sh
npm run format:check
npm run lint
npm run typecheck
npm test
npm run build
```

`npm run test:routes` checks production document routes, 404s, protected APIs, security headers and built assets against a running server. Set `MEDICARE_TEST_URL` to change its target. Tests cover account validation, session revocation, ownership, persistence, plan versions, reference validation, budget arithmetic and account deletion.

```text
medicare/
  src/              React screens, shared UI and responsive styles
  api/              Vercel entry point
  server/           Express API, authentication, database adapters and migrations
  shared/           Typed catalogue, search and journey validation
  tests/            Behavior, database and HTTP tests
  neon.ts           PostgreSQL-only Neon service policy
  vercel.json       Static assets and same-origin API routing
docs/               Architecture, source ledger, operations and validation
```

Read the [architecture](docs/ARCHITECTURE.md), [deployment guide](docs/DEPLOYMENT.md) and [validation record](docs/VALIDATION.md) for implementation details and verified limits. Never commit local databases, `.env` files or credentials.

## Author

Built by **[Sufyaan Khateeb](https://sufyaankhateeb.site)**.

[Portfolio](https://sufyaankhateeb.site) · [GitHub](https://github.com/SufyaanKhateeb) · [MIT license](LICENSE)
