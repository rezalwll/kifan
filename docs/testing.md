# Testing strategy

API unit tests verify controllers, financial policy rules, reporting aggregation, and reviewed scenario fixtures. The application build catches module and Prisma type drift. Web linting enforces React and Next.js boundaries; the production build checks server/client composition and routes.

Playwright tests exercise navigation through the public entry points and run Axe against each page. Database integration tests should use a disposable schema and deterministic seed values.

Every defect fix starts with the smallest reproducing test. Fixtures are named for the business boundary they protect rather than for implementation details.
