# Handoff
Updated: 2026-12-22 04:10 IST · Agent: Claude Code

**Claude Code is leading (D-016). `docs/BRIEF.md` is ON HOLD: implementing agents do not start it unless its status says READY FOR IMPLEMENTER. Its round 1 is done by Claude Code (12d1485, bfaea1b).**

Working on: nothing in progress. Next: P1-29 keyboard-only pass and contrast check.
Done so far: P1-01 to P1-27 and P1-27b. BRIEF round 1 done: long pages split into page-local parts (`pages/student/{issue,report,dashboard}/`, `pages/coordinator/issue/` with one dialog per action on `ActionForm`), the old `components/issue/CoordinatorActionDialogs.jsx` removed (12d1485). Pages and the mock layer load lazily and vendor code is split into react/data/vendor chunks; largest chunk 316 kB, no size warning (bfaea1b).
Not done yet: P1-29 keyboard and contrast pass; P1-30 owner approval. StudentResolutionDialogs.jsx is 210 lines (split when next touched).
Uncommitted files: none. `.claude/` and `client/.env` are local only: never commit them.
Checks last run (04:05 IST): lint ✓, test ✓ (213), build ✓ (no chunk warning), browser ✓ verify/assign/edit/withdraw dialogs, lazy routes in dev and `vite preview`, 0 console errors.
Next step: P1-29. P1-27a passed (CF-2026-0161 reported with photo, verified + assigned as CRD-001, student timeline correct). P1-28: 12 pages x 6 widths, 0 overflow, screenshots in docs/screenshots/phase-1/.
Watch out: the mock adapter is now imported on the first request (`services/http.js`), so `resetMockDemoData()` is async. `EmptyState` takes children, not `description`. A table scroll box needs `relative`. Staff and admin have their own homes `/staff`, `/admin` (D-015). D-010 still awaits owner approval.
