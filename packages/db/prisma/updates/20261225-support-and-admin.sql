BEGIN;

CREATE TYPE "SupportCategory" AS ENUM ('FEEDBACK', 'BUG', 'FEATURE', 'QUESTION', 'OTHER');
CREATE TYPE "SupportStatus" AS ENUM ('OPEN', 'IN_PROGRESS', 'WAITING_ON_USER', 'RESOLVED', 'CLOSED');
CREATE TYPE "SupportPriority" AS ENUM ('LOW', 'NORMAL', 'HIGH', 'URGENT');

ALTER TABLE "User"
  ADD COLUMN "isAdmin" BOOLEAN NOT NULL DEFAULT FALSE,
  ADD COLUMN "lastSeenAt" TIMESTAMP(3),
  ADD COLUMN "totalPageViews" INTEGER NOT NULL DEFAULT 0,
  ADD COLUMN "totalActiveSeconds" INTEGER NOT NULL DEFAULT 0;

CREATE TABLE "SupportTicket" (
  "id" TEXT PRIMARY KEY,
  "userId" TEXT NOT NULL REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE,
  "category" "SupportCategory" NOT NULL,
  "subject" VARCHAR(120) NOT NULL,
  "status" "SupportStatus" NOT NULL DEFAULT 'OPEN',
  "priority" "SupportPriority" NOT NULL DEFAULT 'NORMAL',
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "lastMessageAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX "SupportTicket_userId_lastMessageAt_idx" ON "SupportTicket"("userId", "lastMessageAt");
CREATE INDEX "SupportTicket_status_lastMessageAt_idx" ON "SupportTicket"("status", "lastMessageAt");
CREATE INDEX "SupportTicket_lastMessageAt_idx" ON "SupportTicket"("lastMessageAt");

CREATE TABLE "SupportMessage" (
  "id" TEXT PRIMARY KEY,
  "ticketId" TEXT NOT NULL REFERENCES "SupportTicket"("id") ON DELETE CASCADE ON UPDATE CASCADE,
  "authorId" TEXT REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE,
  "body" VARCHAR(5000) NOT NULL,
  "isStaff" BOOLEAN NOT NULL DEFAULT FALSE,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX "SupportMessage_ticketId_createdAt_idx" ON "SupportMessage"("ticketId", "createdAt");
CREATE INDEX "SupportMessage_authorId_idx" ON "SupportMessage"("authorId");

CREATE TABLE "RouteUsageDaily" (
  "day" DATE NOT NULL,
  "path" VARCHAR(40) NOT NULL,
  "pageViews" INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY ("day", "path")
);

COMMIT;
