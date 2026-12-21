# Brief for the implementing agent

> **How this file works (D-014).** The reviewing agent (Claude Code, acting as senior
> developer) writes one round of work here. The implementing agent (Gemini /
> Antigravity) does **only this round**, then stops and waits for review.
> The README and `docs/DECISIONS.md` still win over this file if they ever disagree.

## Workflow for every round

1. Read README.md (all of it), `docs/DECISIONS.md`, `docs/HANDOFF.md`, then this brief.
2. Check `Status` below. Work only if it says **READY FOR IMPLEMENTER**.
3. Do the tasks in order. Touch only the files the brief allows.
4. After each task: `npm run format`, `npm run lint`, `npm run test`, `npm run build` inside `client/`.
   All four must pass. Then commit (README §17 format, `Agent: Antigravity`) and push.
5. When every task is done, change `Status` to **READY FOR REVIEW**, list your commits
   under *Implementer report*, update `docs/HANDOFF.md`, and **stop**. Do not start
   the next checklist item, and do not tick README checklist items unless the brief says so.
6. If something in the brief is unclear or seems wrong, do not guess: write the question
   under *Implementer report*, set `Status` to **BLOCKED**, and stop.

### Hard rules for the implementer

- No new npm packages. No backend code (Phase 1).
- Never edit `client/eslint.config.js`, `README.md` rules sections, `docs/DECISIONS.md`, `CLAUDE.md`, `GEMINI.md` or `AGENTS.md`.
- Never change behaviour while refactoring: same text, same routes, same props, same tests passing.
- Do not delete or rewrite tests to make them pass. If a test breaks, the code is wrong.
- Run Prettier (`npm run format`) before every commit. The last round skipped it.
- `EmptyState` takes its text as **children**, not a `description` prop.
- New page-only pieces go in a folder next to the page, like
  `pages/coordinator/dashboard/` and `pages/student/complaints/` (see those for the pattern).
- Keep every component file under ~200 lines (README §15).

---

## Round 1 · 2026-12-22 · Split long files and lazy-load pages

**Status: ON HOLD** (D-016: Claude Code is doing this round itself. Do not start it.)

Why: README §15 caps components at ~200 lines so the owner can explain them in the viva,
and the build warns that the single JS file is 750 kB.

### Task 1.1 · Split these files (no behaviour change)

| File | Lines now | Suggested split |
|---|---|---|
| `client/src/pages/student/ReportIssuePage.jsx` | 408 | `pages/student/report/`: one file per numbered section (What, Where, Details, Photos, Review), `SuccessScreen.jsx`, `LeaveConfirmDialog.jsx` |
| `client/src/pages/student/IssueDetailPage.jsx` | ~380 | `pages/student/issue/`: `IssueHeader.jsx`, `IssueFacts.jsx` (the details `<dl>`), the dialogs wiring |
| `client/src/components/issue/CoordinatorActionDialogs.jsx` | 334 | one file per dialog: Verify, Reject, Assign, Resolve, Acknowledge |
| `client/src/pages/student/DashboardPage.jsx` | ~265 | `pages/student/dashboard/`: counts row, Needs your attention, Recent activity, Around campus |
| `client/src/pages/coordinator/IssueDetailPage.jsx` | 230 | move the action-panel wiring to `pages/coordinator/issue/` |
| `client/src/components/issue/StudentResolutionDialogs.jsx` | 210 | one file per dialog (Escalate, Confirm fix, Reopen) |

Done when: `find client/src -name "*.jsx" ! -name "*.test.jsx" ! -path "*/dev/*" | xargs wc -l`
shows no file over 200 lines; all 209 tests still pass; no visible text changed.
Commit each row separately: `refactor(<scope>): split <file> into sections`.

### Task 1.2 · Lazy-load route pages

In `client/src/app/router.jsx`, load every page with `lazy` (the same way the `/_design`
routes already do, with `HydrateFallback: RouteLoading`). Keep `LoginPage` and the
system pages eager.

Done when: `npm run build` prints no "chunks are larger than 500 kB" warning, and the
login → dashboard path still works. Commit: `perf(app): lazy-load route pages`.

### Not in this round (leave alone)

- The browser walkthrough for P1-27, and P1-28 / P1-29: the reviewer or the owner does these with a browser.
- Which roles may open `/coordinator` (an owner question, see `docs/reviews/`).

### Implementer report

_(write your commits, check results and any questions here)_
