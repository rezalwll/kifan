# Architecture

Pooliva separates delivery, application, and persistence concerns. The Next.js application owns presentation and session hydration. NestJS controllers validate transport input and delegate to feature services. Prisma is the only layer that talks to PostgreSQL.

Workspace boundaries are deliberate: `apps/web` never imports database code, `apps/api` never imports presentation code, and `packages/types` contains only stable wire-level types. Feature modules keep authorization filters beside every query so a user identifier cannot be omitted accidentally.

The API is the consistency boundary. Optimistic UI is allowed for presentation latency, but balances and reports are always recalculated from accepted server state.
