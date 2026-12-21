# Handoff
Updated: 2026-12-21 23:54 IST · Agent: Antigravity

Working on: P1-15 Login page, auth flow, role redirect, protected routes, demo accounts helper. P1-14 done and ticked; its hash goes on its README line in the next commit (D-002).
Done so far: P1-01 to P1-14 (ALL of Phase 1a Foundation complete!). P1-14 added:
- `client/src/services/http.js` (single axios instance switching to mock adapter when `VITE_USE_MOCK=true`, `ApiError` normalization, token storage helpers, `resetMockDemoData`).
- `client/src/services/api/` (`auth.js`, `categories.js`, `locations.js`, `users.js`, `issues.js`, `notifications.js`, `dashboard.js`).
- `client/src/hooks/` (`queryKeys.js`, `useAuth.js`, `useMeta.js`, `useIssues.js`, `useNotifications.js`, `useDashboard.js`).
- Only `services/http.js` imports from `mocks/`.
Not done yet: Phase 1b (P1-15..P1-23), Phase 1c (P1-24..P1-26), Phase 1d (P1-27..P1-30).
Uncommitted files: none after P1-14 commit. `.claude/` and `client/.env` are local only: never commit them.
Checks last run (23:54 IST): lint ✓ (0 warnings), test ✓ (205), build ✓, manual n/a.
Next step: build P1-15 (LoginPage, RequireRole, RoleHomeRedirect, router wiring with all Phase 1 routes).
Watch out: Login accepts 13-digit roll number OR `CRD-/STF-/ADM-###`; wrong credentials must return one generic error; Demo accounts helper shows only when `VITE_DEMO_MODE=true`.
