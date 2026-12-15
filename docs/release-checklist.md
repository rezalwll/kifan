# Release checklist

Install from the reviewed lockfile, generate Prisma Client, and run API lint, type checking, unit tests, and build. Run the same checks for the web application, then execute the Playwright accessibility flow.

Review schema compatibility, environment variables, secret rotation needs, and rollback steps. Confirm that the health endpoint is reachable without exposing configuration. Record the deployed revision and migration identifier together.

After rollout, verify authentication, one read-only report, browser error rate, and database latency before expanding traffic.
