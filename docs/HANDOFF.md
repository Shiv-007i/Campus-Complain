# Handoff
Updated: 2026-12-22 04:10 IST · Agent: Claude Code

**Claude Code is leading (D-016). `docs/BRIEF.md` is ON HOLD: implementing agents do not start it unless its status says READY FOR IMPLEMENTER. Its round 1 is done by Claude Code (12d1485, bfaea1b).**

Working on: P2-05 Issues list/detail/create/edit. Done: P2-01..P2-04 (P2-04 also serves /users/staff; Block/Floor/Room have a position column for order). P2-03 notes (bcrypt login, JWT in httpOnly cookie campusfix_session, logout raises User.tokenVersion; login body returns { user } only, no token: Phase 3 client services must stop sending Bearer) (Prisma 6 schema, migration init, seed from the Phase 1 generators; Postgres in Docker on port 5434 because printer_project uses 5432/5433). Run: docker compose up -d; cd server; npm run db:migrate; npm run db:seed; npm run dev. Tests use database campusfix_test.
Done so far: P1-01 to P1-27 and P1-27b. BRIEF round 1 done: long pages split into page-local parts (`pages/student/{issue,report,dashboard}/`, `pages/coordinator/issue/` with one dialog per action on `ActionForm`), the old `components/issue/CoordinatorActionDialogs.jsx` removed (12d1485). Pages and the mock layer load lazily and vendor code is split into react/data/vendor chunks; largest chunk 316 kB, no size warning (bfaea1b).
Not done yet: P1-30 owner approval. StudentResolutionDialogs.jsx is 210 lines (split when next touched).
Uncommitted files: none. `.claude/` and `client/.env` are local only: never commit them.
Checks last run (04:05 IST): lint ✓, test ✓ (213), build ✓ (no chunk warning), browser ✓ verify/assign/edit/withdraw dialogs, lazy routes in dev and `vite preview`, 0 console errors.
Next step: ask the owner to approve Phase 1 (P1-30). P1-29 passed: login, dashboard, report (empty submit focuses the first invalid field), issue detail dialog (focus moves in, Esc returns it to the opener), complaints, notifications all by keyboard with a visible ring; text contrast AA on those pages (scripted check at 1280 px).
Watch out: the mock adapter is now imported on the first request (`services/http.js`), so `resetMockDemoData()` is async. `EmptyState` takes children, not `description`. A table scroll box needs `relative`. Staff and admin have their own homes `/staff`, `/admin` (D-015). D-010 still awaits owner approval.
