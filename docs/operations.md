# Operations

Deploy the web and API from the same reviewed revision. Generate Prisma Client during the build, run migrations as a distinct release step, and start application replicas only after the database step succeeds.

Monitor request latency, authentication failures, database saturation, report duration, and browser Web Vitals. Alert on sustained error rates rather than isolated client failures. Logs carry request correlation identifiers but never tokens, passwords, or raw financial descriptions.

Rollback keeps the database forward-compatible. Restore drills and token-secret rotation are scheduled operational work, not incident-only procedures.
