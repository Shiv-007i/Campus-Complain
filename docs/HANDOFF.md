# Handoff
Updated: 2026-12-22 · Agent: Claude Code

Working on: P2-10 Owner approves Phase 2 (waiting for the owner).
Done so far: P2-01..P2-09. Express + Prisma server in server/, every README §12.1 endpoint,
76 API tests (Vitest + Supertest) on the campusfix_test database. A reviewer subagent checked
each item; a live tester walked the full §4.2 flow with curl against the dev database (all pass).
Not done yet: owner approval (P2-10). Then Phase 3.
Uncommitted files: none.
Checks last run: server lint ✓ test ✓ (76); client lint ✓ test ✓ (217).
Next step: owner tests and approves Phase 2.

How to run the server:
- Docker Desktop running, then in server/: `npm run db:up`, `npm run db:migrate`, `npm run db:seed`, `npm run dev` (http://localhost:4000/api).
- Postgres is container campusfix-db on port 5434 (5432/5433 belong to another project; do not touch).
- server/.env holds a random JWT_SECRET; it is git-ignored. Copy .env.example and generate one if missing.

Watch out (for Phase 3, P3-01; fix in client services, not components):
1. Login returns { user } and sets an httpOnly cookie; there is no token. useAuth gates /auth/me on a
   localStorage token, so with VITE_USE_MOCK=false the user never counts as signed in.
2. The axios instance needs `withCredentials: true` so the cookie crosses 5173 → 4000.
3. Photo URLs are relative (/uploads/issues/...). Prefix the API origin in services/api/issues.js or proxy /uploads in Vite.
4. There is no reset-demo endpoint; hide "Reset demo data" when the mock is off (use `npm run db:seed`).
5. GET /issues?q= searches code, title, room code and room name (mock searched the location label).
6. Auto-close runs lazily before issue/dashboard reads; P3-02 makes it a scheduled job.
Open question for the owner: should "Assign" only list staff whose trade matches the issue's
category? Today (mock and server) any staff member can be assigned.
