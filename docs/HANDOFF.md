# Handoff
Updated: 2026-12-21 23:48 IST · Agent: Antigravity

Working on: P1-12 Seed data generators (§8). P1-11 done and ticked; its hash goes on its README line in the next commit (D-002).
Done so far: P1-01 to P1-11. P1-11 completed the issue components in `client/src/components/issue/`:
- New: `IssueRow.jsx` (semantic `<tr>` with row-header code, status, priority, SLA meter, escalation mark, optional reporter), `IssueCard.jsx` (mobile/dashboard card with the same domain marks), `LocationPicker.jsx` (cascading Block → Floor → Room using `FormField` render prop, `Select`, and `formatLocationLabel`), `PhotoGallery.jsx` (responsive thumbnails, `PhotoPlaceholder` fallback for `demo:` URLs, keyboard-navigable `Dialog`).
- Reused existing drafts: `StatusBadge`, `PriorityMark`, `DeadlineMeter`, `IssueTimeline` (with hollow future steps), `EscalationPanel` (driven by `domain/escalation.js`).
- `/_design`: added `IssueComponentsSheet.jsx` showcasing all new and interactive issue components.
- Tests: `LocationPicker.test.jsx`, `PhotoGallery.test.jsx`, `IssueDisplay.test.jsx` (8 new; 194 total passing).
Not done yet: P1-12 (seed data generators), P1-13 (mock layer), P1-14 (services & hooks), then Phase 1b (student pages), Phase 1c (coordinator pages), Phase 1d (sign-off).
Uncommitted files: none after P1-11 commit. `.claude/` and `client/.env` are local only: never commit them.
Checks last run (23:48 IST): lint ✓ (0 warnings), test ✓ (194), build ✓. Browser visual check pending for P1-11+ (will be done in Phase 1d or when verifying pages).
Push status: previously failed with `schannel: SEC_E_UNTRUSTED_ROOT (0x80090325)`; will check on commit without changing git config.
Next step: build P1-12 seed data generators (`client/src/mocks/data/` + `client/public/demo-photos/`) with deterministic PRNG and §8.2/§8.3 tests.
Watch out: `FormField` uses a render-prop (`children(field)`). Tests do not use `@testing-library/jest-dom`; use standard Vitest matchers. Never commit `.claude/` or `client/.env`.
