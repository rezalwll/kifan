# Operations

Deploy the web and API from the same reviewed revision. Generate Prisma Client during the build, run migrations as a distinct release step, and start application replicas only after the database step succeeds.

Serve the web app at `https://pooliva.ir` and set `WEB_URL=https://pooliva.ir` in the API environment.

Monitor request latency, authentication failures, database saturation, report duration, and browser Web Vitals. Alert on sustained error rates rather than isolated client failures. Logs carry request correlation identifiers but never tokens, passwords, or raw financial descriptions.

Rollback keeps the database forward-compatible. Restore drills and token-secret rotation are scheduled operational work, not incident-only procedures.

## PostgreSQL 19

Compose uses the new volume `postgres19_data` at `/var/lib/postgresql`. Starting the updated service creates an empty cluster on first use. The previous `postgres_data` volume is separate. Keep it intact for rollback.

Before replacing an older service, record its image and volume, stop application writes and make a verified logical backup with a compatible `pg_dump`. Restore the backup with `pg_restore` into an isolated PostgreSQL 19 instance with the required roles and extensions. Check row counts, account balances, reports and authentication against the restored instance before switching `DATABASE_URL`. Keep the old cluster and backup until cutover is verified. Never mount an older major version's data directory into the new server.

Use `db:push` only for disposable databases. For an existing schema with no migration history, establish a reviewed Prisma baseline before using `npm run deploy --workspace @pooliva/db`. Build with development dependencies available so the Prisma generator and TypeScript compiler can run. Ship the compiled `packages/db/dist` alongside the API.

For an existing database, include the [loan calendar update](../packages/db/prisma/updates/20261220-installment-calendar.sql) in the reviewed schema changes before deploying this revision. It adds the calendar field and preserves the installment dates and calendar rules of existing loans.
