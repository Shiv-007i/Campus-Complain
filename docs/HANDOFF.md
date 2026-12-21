# Handoff
Updated: 2026-12-21 22:45 IST · Agent: Claude Code

Working on: nothing in progress. P1-02 is done; its hash goes on its §19 line in the next commit (D-002). Next item: P1-03 Domain constants (`client/src/domain/constants.js`).
Done so far: P1-01 scaffold (b2c58a0). P1-02: CLAUDE.md, GEMINI.md and AGENTS.md hold exactly the README §10.1 text; docs/DECISIONS.md records D-001 to D-009 (approved) and D-010 (proposed: `@testing-library/dom`).
Not done yet: P1-03 to P1-08. P1-03 to P1-07 are pure logic, written test-first with a fixed "now" (`vi.setSystemTime`); P1-08 is the visual proposal and stops for owner approval.
Uncommitted files: none after the P1-02 commit. `.claude/launch.json` and `client/.env` are local only: never commit them.
Checks last run (22:35 IST, P1-01): prettier ✓, lint ✓ (0 warnings), test ✓ (1 passed), build ✓, dev page with no console errors. P1-02 is docs only (manual n/a, D-003).
Next step: P1-03. Mark it 🔄, add P1-02's hash to its §19 line, then write `domain/constants.js` (statuses, terminal set, roles, priorities, SLA windows, 24 h verification, 72 h confirm/reopen window, reopen cap 2, escalation cap 2 and 24 h cooldown, note and reason lengths, categories with coordinator and icon) and a test.
Watch out: the ECC plugin's config-protection hook blocks edits to `client/eslint.config.js` (fix code, not config). React Router 8 imports `RouterProvider` from "react-router/dom". No packages outside §9.1 (see its note). Push every commit to `origin` and give the owner http://localhost:5173 to test (D-011); never force-push.
