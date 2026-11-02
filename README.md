# Kifan

Kifan is a Persian-first personal-finance workspace built as a TypeScript monorepo. A Next.js PWA provides the RTL experience; a NestJS API owns authentication, accounts, transactions, debts, cheques, assets, goals, loans, and reporting; Prisma persists the domain in PostgreSQL.

## Quality gates

```bash
npm ci
npm run prisma:generate --workspace api
npm run lint:api
npm run test:api
npm run build:api
npm run lint:web
npm run build:web
npm run test:e2e
```

The browser suite covers the public entry flow and automated accessibility checks. API tests include reviewed financial-policy fixtures, while Swagger exposes the versioned HTTP contract at `/docs`.

## Local development

Copy `.env.example`, start PostgreSQL with `docker compose up -d`, generate Prisma Client, and run `npm run dev:api` plus `npm run dev:web`. Monetary values are stored as integers and dates are interpreted explicitly at the domain boundary.

See [`docs/architecture.md`](docs/architecture.md) for system boundaries and [`docs/operations.md`](docs/operations.md) for production readiness.
