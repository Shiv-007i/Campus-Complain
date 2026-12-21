# Handoff
Updated: 2026-12-21 23:50 IST · Agent: Antigravity

Working on: P1-13 Mock API layer. P1-12 done and ticked; its hash goes on its README line in the next commit (D-002).
Done so far: P1-01 to P1-12. P1-12 added deterministic seeded demo data (`campusfix-2026`) in `client/src/mocks/data/`:
- `random.js` (FNV-1a + mulberry32 PRNG), `categories.js`, `locations.js` (10 blocks per §7.3 with `buildLocationIndex`), `users.js` (85 students + 5 coordinators + 10 staff + 1 admin), `issueTemplates.js` (53 unique templates), `issues.js` (60 unique issues including exact 7 curated issues for Aarav Mehta `2599900000001`), `seed.js`, and 7 neutral SVG placeholders in `client/public/demo-photos/`.
- `seed.test.js` proves determinism, exact user counts/uniqueness, every §8.2 minimum, and Aarav's exact 7 §8.3 issues + 2 unread notifications + 1 "Me too".
Not done yet: P1-13 (mock db + adapter + handlers), P1-14 (services + hooks), Phase 1b (student pages), Phase 1c (coordinator pages), Phase 1d (sign-off).
Uncommitted files: none after P1-12 commit. `.claude/` and `client/.env` are local only: never commit them.
Checks last run (23:50 IST): lint ✓ (0 warnings), test ✓ (198), build ✓, manual n/a.
Next step: build P1-13 (`client/src/mocks/db.js`, `adapter.js`, `handlers/*.js`) implementing all §12.1 endpoints, auth, validation, permissions, lazy auto-close and localStorage persistence.
Watch out: Never commit `.claude/` or `client/.env`. Always pass `now` when testing time-dependent rules.
