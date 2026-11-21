# Data model

The Prisma schema uses explicit relations and cascading behavior. User-owned records carry indexed `userId` columns; transaction queries combine ownership, account, category, person, and date filters. Decimal-looking user input is normalized before persistence, while stored financial amounts remain safe integers.

Schema changes follow expand-and-contract migrations: add nullable fields, deploy compatible readers and writers, backfill, then add constraints. Seed data is development-only and must never run against production automatically.

Backups are tested by restoring into an isolated database and comparing representative account, transaction, and report totals.
