-- D-028: two chances for the coordinator, written applications to the admin, reviews of a fix.
CREATE TYPE "EscalationKind" AS ENUM ('REMINDER', 'STUDENT_APPLICATION', 'COORDINATOR_REQUEST');
CREATE TYPE "AdminDecision" AS ENUM ('APPROVED', 'DECLINED');
CREATE TYPE "AdminNeed" AS ENUM ('MONEY', 'PERMISSION', 'OTHER_DEPARTMENT', 'OTHER');

ALTER TYPE "EventType" ADD VALUE 'ADMIN_ASKED';
ALTER TYPE "EventType" ADD VALUE 'ADMIN_ANSWERED';

ALTER TABLE "Escalation"
  ADD COLUMN "kind" "EscalationKind" NOT NULL DEFAULT 'REMINDER',
  ADD COLUMN "tried" TEXT,
  ADD COLUMN "wanted" TEXT,
  ADD COLUMN "photoUrl" TEXT,
  ADD COLUMN "need" "AdminNeed",
  ADD COLUMN "decision" "AdminDecision";

ALTER TABLE "Issue"
  ADD COLUMN "rating" INTEGER,
  ADD COLUMN "feedback" TEXT;

-- Until now a level-2 escalation went to the admin.
UPDATE "Escalation" SET "kind" = 'STUDENT_APPLICATION' WHERE "level" = 2;

-- "Not fixed" now uses up a chance too, counted from the last time it was said.
UPDATE "Issue" i SET
  "escalationLevel" = i."escalationLevel" + i."reopenCount",
  "lastEscalatedAt" = GREATEST(i."lastEscalatedAt", (
    SELECT MAX(e."createdAt") FROM "IssueEvent" e WHERE e."issueId" = i."id" AND e."type" = 'REOPENED'
  ))
WHERE i."reopenCount" > 0;
