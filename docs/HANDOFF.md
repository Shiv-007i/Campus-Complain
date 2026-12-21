# Handoff
Updated: 2026-12-21 22:55 IST · Agent: Claude Code

Working on: nothing in progress. P1-03 is done; its hash goes on its §19 line in the next commit (D-002). Next item: P1-04 Lifecycle rules + tests (`client/src/domain/lifecycle.js`).
Done so far: P1-01 (b2c58a0), P1-02 (1b6b8c1), P1-03: `client/src/domain/constants.js` (statuses, terminal set, happy path, roles, priorities, resolution windows, 24 h verification window, 25 % due-soon fraction, deadline states, 72 h confirm window, reopen cap, reject reasons, escalation cap and cooldown, text/photo/report limits, duplicate lookback, categories with coordinator and icon, event/notification types, API error codes, storage keys), all frozen, with `constants.test.js`.
Not done yet: P1-04 to P1-08.
Uncommitted files: none after the P1-03 commit. `.claude/launch.json` and `client/.env` are local only: never commit them.
Checks last run (22:55 IST): lint ✓ (0 warnings), test ✓ (16 passed), build ✓, site http://localhost:5173 loads with no console errors (nothing visible changed). Pushed to origin/master.
Next step: P1-04. Mark it 🔄, add P1-03's hash, write `domain/lifecycle.test.js` first (every §4.2 row, §3.1 permissions, illegal moves refused with INVALID_TRANSITION, 72 h reopen window, reopen cap), then `lifecycle.js` with `canTransition(issue, to, actor, now)` and `getAvailableActions(issue, actor, now)` (D-004). Escalate in getAvailableActions waits for P1-06's `getEscalationEligibility`.
Watch out: import every status, role and limit from `domain/constants.js`; never repeat them. The ECC config-protection hook blocks edits to `client/eslint.config.js`. Push every commit to origin and give the owner http://localhost:5173 (D-011); never force-push. D-010 (`@testing-library/dom`) still awaits owner approval.
