-- Issue lists and pages sorted by last change or report date, and the analytics period.
CREATE INDEX "Issue_updatedAt_idx" ON "Issue"("updatedAt");
CREATE INDEX "Issue_reportedAt_idx" ON "Issue"("reportedAt");

-- Similar reports in the same room, and the block filter.
CREATE INDEX "Issue_roomId_idx" ON "Issue"("roomId");

-- The unread count on the bell, and all alerts about one issue.
CREATE INDEX "Notification_userId_read_idx" ON "Notification"("userId", "read");
CREATE INDEX "Notification_issueId_idx" ON "Notification"("issueId");
