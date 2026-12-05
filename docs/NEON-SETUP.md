# Neon setup record — 5 December 2026

The supplied Neon project is linked locally on its `production` branch. Its original user-table inventory was empty. The checked-in `neon.ts` declares PostgreSQL only (`auth: false`) and preserves existing branch settings; newly created non-default branches have a seven-day TTL. Existing application authentication remains in Express.

## Tooling changes

- Read the requested [Neon skill](https://neon.com/.well-known/agent-skills/neon/SKILL.md), then the installed `getting-started`, `neon-ts` and `neon-postgres` instructions.
- `npm i -g neon@latest` failed with `EACCES` on `/usr/local/lib/node_modules/neon`. Used the requested `npx neon@latest` fallback; did not change system permissions or use sudo.
- `neon init -y ... --services postgres` completed account authentication, linked `.neon`, created `neon.ts`, installed `@neon/config` and `@neon/env`, and pulled five environment variables into ignored `.env.local`.
- The CLI's automatic agent detection installed `neon-postgres@plugins-cli` version 3.1.1 at user scope for Codex, Cursor and VS Code. The Codex plugin includes `neon`, `neon-postgres`, `neon-auth`, `neon-object-storage`, `neon-functions`, `neon-ai-gateway` and `neon-realtime` skills, and an OAuth MCP server at `https://mcp.neon.tech/mcp`.
- Verified that the Codex plugin is enabled and its bundled MCP configuration exists. Existing `node_repl` and `vercel` MCP entries remain in Codex configuration. Did not add a duplicate project-level MCP server or API key. Newly installed tools may require an agent session refresh and OAuth sign-in before first use; this task uses the authenticated CLI.
- That same automatic init also added Neon OAuth MCP entries to `~/.gemini/config/mcp_config.json`, `~/.gemini/settings.json` and `~/.copilot/mcp-config.json` for other detected editors. A separate skills install for those editors failed because their skills CLI requires Node 22.20+, and the installed runtime is 22.19. The Codex plugin skills are present and usable; `neon skills status --global` reports no skills-CLI lock because these skills came from the plugin. Plugin skills update through the plugin.
- No additional editor installation was retried and no existing configuration file was replaced manually.

## Application and database changes

- Added a PostgreSQL adapter using `pg` and Vercel's `attachDatabasePool`, following the Neon Postgres skill's Fluid Compute guidance. The earlier HTTP-driver candidate was removed before release.
- Added a direct-connection, additive schema migration for users, hashed sessions, shortlists, journeys and shared rate-limit counters. Values remain parameterized; cloud state is not stored in local files.
- Added asynchronous database operations, shared cloud rate limits, per-owner transaction locks for the 20-journey cap and conditional version updates to reject simultaneous stale edits.
- Added local server environment loading and a Vercel function entry point. Environment values are not committed, logged or exposed as Vite variables.
- Created `codex-vercel-validation` from the supplied project using the existing policy; it expires after seven days. Tested the migration and real HTTP application there before checking out `production` and applying the same additive schema. Synthetic test accounts are cleaned up; the test does not clear the database.
- `neon deploy` confirmed: `No changes — branch production already matches the policy. Utilized services: Postgres`, then refreshed `.env.local`. No Auth, Functions, Storage, Realtime or AI service was provisioned.

See [deployment operations](DEPLOYMENT.md) and [validation results](VALIDATION.md) for release details. Local SQLite databases remain intact and are not automatically imported into Neon.

## Hosting and repository changes

Created Vercel project `medicare-india` using the existing authenticated CLI and configured the `medicare` root, Node 22, Vite build and static/function routing. Uploaded only the pooled production `DATABASE_URL` and exact `APP_ORIGIN` as server environment values. Production is publicly accessible while previews stay protected. Added source-upload exclusions for environment files, local databases and Neon context. The public release passed route/API/browser checks, including persistence across redeployment.

Rewrote README with actual screenshots, features, catalogue coverage, stack, setup, source limitations and the creator's portfolio link. Added live app link, updated GitHub About description/website/topics, and aligned architecture, deployment and validation documentation with the cloud deployment.

Connected the Vercel project to the GitHub repository. Automatic deployment is enabled for `main` only; other branch deployments are disabled until preview databases are configured.
