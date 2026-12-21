# Handoff
Updated: 2026-12-21 23:10 IST · Agent: Claude Code

Working on: nothing in progress. P1-04 is done; its hash goes on its §19 line in the next commit (D-002). Next item: P1-05 SLA and deadline states + tests (`client/src/domain/sla.js`).
Done so far: P1-01 (b2c58a0), P1-02 (1b6b8c1), P1-03 (b096001), P1-04: `client/src/domain/lifecycle.js` with `canTransition(issue, to, actor, now)` (returns `{ allowed, action }` or `{ allowed: false, code, message }`), `assertTransition` (throws `DomainError` with `code`), and `getAvailableActions(issue, actor, now)`. One transition table holds every §4.2 row; `who` checks follow §3.1; reopen and confirm use the 72 h window; reopen cap 2; auto-close is system-only and never offered as a button. `constants.js` gained `ACTION` and `SYSTEM_ROLE`. Tests: `lifecycle.test.js` (39 cases).
Not done yet: P1-05 to P1-08. Escalate and Acknowledge escalation are not in `getAvailableActions` yet: add them in P1-06 via `getEscalationEligibility` (README §4.2 note).
Uncommitted files: none after the P1-04 commit. `.claude/launch.json` and `client/.env` are local only: never commit them.
Checks last run (23:10 IST): lint ✓ (0 warnings), test ✓ (55 passed), build ✓. Pushed to origin/master. Site http://localhost:5173 checked (no visible change; logic only).
Next step: P1-05. Mark it 🔄, add P1-04's hash, write `domain/sla.test.js` first (all five states for both clocks, exactly 25 % remaining, exactly at the deadline, labels like "Overdue by 2 d 4 h"), then `sla.js`.
Watch out: actors are `{ id, role, identifier }`; coordinators match categories by `identifier` (CRD-###). Import every status, role and limit from `domain/constants.js`. The ECC config-protection hook blocks edits to `client/eslint.config.js`. Push every commit to origin and give the owner http://localhost:5173 (D-011); never force-push. D-010 (`@testing-library/dom`) still awaits owner approval.
