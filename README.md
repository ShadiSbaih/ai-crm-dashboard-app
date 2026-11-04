# TTP CRM

A React TypeScript CRM with a NestJS API, MongoDB, and Gemini summaries, email drafts, and sales insights.

## Workspace

| Package              | Responsibility                                                                                           |
| -------------------- | -------------------------------------------------------------------------------------------------------- |
| `apps/web`           | React 19 / Vite 8 SPA, feature components, TanStack Query 5, and custom Tailwind UI                      |
| `apps/api`           | NestJS 12 / Mongoose 8 API with feature controllers, services, concrete repositories, and DTO validation |
| `packages/contracts` | Framework-independent transport types and domain constants                                               |

Use Node **22.12+ within Node 22** and npm **11.21.1**. TypeScript is pinned to the compatible **6.0** toolchain. Application packages use ESM.

## Start locally

1. Install dependencies from the repository root:

   ```sh
   npx --yes npm@11.21.1 ci
   ```

2. Copy `apps/api/.env.example` to `apps/api/.env` and set `MONGO_URI` and `JWT_SECRET`. Supply a local or hosted MongoDB instance. `GEMINI_API_KEY` is optional; AI endpoints return 503 until configured. The existing local backend environment was retained at `apps/api/.env` during migration.
3. Optionally copy `apps/web/.env.example` to `apps/web/.env` to change the public API URL. Keep private keys in the API environment.
4. Run both apps and the contracts watcher:

   ```sh
   npm run dev
   ```

The web app runs at **http://localhost:5173** and the API at **http://localhost:8000/api**. Register an account to get started. The login page's demo credential shortcut is retained, but this repository does not seed that account.

## Commands

| Command                                   | Purpose                                                       |
| ----------------------------------------- | ------------------------------------------------------------- |
| `npm run dev`                             | Build contracts, then watch contracts, API, and web           |
| `npm run build`                           | Build contracts, API, and web in dependency order             |
| `npm run start:api`                       | Start the built API using its workspace environment           |
| `npm run lint`                            | ESLint across application, contract, and test code            |
| `npm run typecheck`                       | Strict checks across packages, tests, and tooling             |
| `npm run format` / `npm run format:check` | Format or check source formatting                             |
| `npm run test:api`                        | API integration and Gemini boundary tests                     |
| `npm run test:e2e`                        | Build both apps and run Chromium smoke tests                  |
| `npm run check`                           | Formatting, lint, types, API tests, builds, and browser tests |

The API build is `apps/api/dist`; the static web build is `apps/web/dist`. A static host must serve `index.html` for browser-history routes. Hosting and deployment are outside this migration.

## Tests

Tests require a **dedicated MongoDB connection** in `TEST_MONGO_URI`. Its database name must include `_test`, for example `ttp_crm_test`. The API suite uses a database suffixed `_api`, and browser tests use `_browser`. The API suite drops only its dedicated test database. Browser fixtures use unique accounts and remain in the browser test database.

PowerShell:

```powershell
$env:TEST_MONGO_URI = 'mongodb://127.0.0.1:27017/ttp_crm_test'
npx playwright install chromium
npm run check
```

POSIX shells:

```sh
export TEST_MONGO_URI=mongodb://127.0.0.1:27017/ttp_crm_test
npx playwright install chromium
npm run check
```

Browser tests start the built API and web preview on ports **8000** and **5173**; those ports must be free. No real Gemini calls are made. GitHub Actions provisions MongoDB and Chromium and runs the same check command.

## Architecture and API

- Keep database access inside feature repositories and business rules inside services. Controllers handle HTTP and DTO validation. Cross-feature data access uses exported services.
- Keep Mongoose documents and Nest decorators inside the API. Shared contracts describe JSON, with string IDs and ISO date strings.
- Keep server state in feature query hooks. Query keys include the current user and server filters; successful writes invalidate affected data. AuthContext owns the bearer-token session, and form/filter/dialog state remains local.
- Query defaults are `staleTime: 0`, no retries, and no refetch on window focus or reconnect. Explicit logout/account changes clear the query cache.
- API responses use `{ data }`, collections add `meta.count`, and errors use `{ error: { code, message, details? } }`. Partial writes use PATCH, creates return 201, and deletes return empty 204 responses.
- Unknown write fields are rejected. Task/note reference inputs use string IDs or `null`; response references are summaries containing `id`, `name`, and `company`, or `null`.

See [the behavior inventory and deferred issues](docs/migration.md) for the migration boundary.
