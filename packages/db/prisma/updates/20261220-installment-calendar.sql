BEGIN;

DO $$
BEGIN
  CREATE TYPE "InstallmentCalendar" AS ENUM ('GREGORIAN', 'PERSIAN');
EXCEPTION WHEN duplicate_object THEN
  NULL;
END;
$$;

ALTER TABLE "Loan"
  ADD COLUMN IF NOT EXISTS "installmentCalendar" "InstallmentCalendar" NOT NULL DEFAULT 'GREGORIAN';

COMMIT;
