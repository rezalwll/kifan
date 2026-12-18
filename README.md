# Pooliva

Pooliva (پولیوا) is a Persian-first personal finance workspace for [pooliva.ir](https://pooliva.ir). The Next.js PWA provides a right-to-left interface. NestJS handles authentication, accounts, transactions, debts, cheques, assets, goals, loans and reporting. Prisma persists the data in PostgreSQL.

## Local development

Use Node.js 26 LTS (see `.nvmrc`), npm 12.2.3 and Docker Compose. Run npm from the repository root. The workspaces share one `package-lock.json`.

1. Run `npm ci`. The postinstall step generates Prisma Client and compiles `@pooliva/db` without connecting to a database.
2. Copy `.env.example` to `.env` and set two distinct random JWT secrets. The API and Prisma CLI read the root file.
3. For a **new local database**, run `docker compose up -d --wait` and then `npm run db:push`. If you already have data, read [the PostgreSQL upgrade notes](docs/operations.md#postgresql-19) before starting Compose.
4. Optionally set `POOLIVA_DEMO_PASSWORD` (at least eight characters) and run `npm run db:seed`. A fresh database gets the demo account `demo@pooliva.ir`. Databases with an existing demo account keep its credentials and sample data.
5. Start `npm run dev:api` and `npm run dev:web` in separate terminals. Open [Pooliva](http://localhost:3000) or [Swagger](http://localhost:4000/docs).

The web app proxies `/api` to `http://localhost:4000` by default. To change the backend, set `API_URL` in the web process environment or in `apps/web/.env.local` before starting or building Next.js.

After changing the Prisma schema, run `npm run db:generate` to regenerate the client and the workspace declarations. Use `npm run db:migrate` to create development migrations. Review migration SQL before deploying it.

## Quality gates

```bash
npm run check
npm exec --workspace web -- playwright install chromium --no-shell
npm run test:e2e
```

`check` runs ESLint, TypeScript checks, Vitest unit tests and both production builds. Playwright covers the entry flow, accessibility, hover stability, session renewal and form failures. Set `PLAYWRIGHT_BASE_URL` to test a running web server.

For API integration tests, set `DATABASE_URL` to a disposable PostgreSQL database in the shell, run `npm run db:push`, then `npm run test:integration`. The suite creates and removes temporary users.

## Dependency maintenance

The API and database package use native ESM. Vitest uses SWC to preserve Nest's decorator metadata. Keep the Prisma CLI, client and PostgreSQL adapter on the same release. The root npm overrides select patched versions of `effect` and `minimatch`. Recheck them when updating Prisma and the Nest CLI.

See [architecture](docs/architecture.md) and [operations](docs/operations.md) for deployment details.
