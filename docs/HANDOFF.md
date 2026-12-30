# Handoff
Updated: 2026-12-22 · Agent: Claude Code

Working on: nothing in progress. The owner approved every phase (D-032).
Not done: going online (P5-01), which the local demo does not need.
Uncommitted files: none.
Checks last run: client lint ✓ test ✓ (229) build ✓; server lint ✓ test ✓ (131). Lighthouse accessibility and best
practices 100 on login, staff, coordinator and admin home. The demo in docs/DEMO_SCRIPT.md was rehearsed in Chrome with
five people signed in at once.
Next step: none. Ask the owner before building anything new.

The server and website run without a window; `-Stop` ends them, and `server.log` and `website.log` hold their output.
How to run: `powershell -ExecutionPolicy Bypass -File .\start-demo.ps1` (add `-Fresh` for new demo data).
It serves the built website. For development use `npm run dev` in `server/` and `client/` instead.
- On the `mongodb` branch the database is the container campusfix-mongo on port 27018. `master` still uses PostgreSQL (campusfix-db, port 5434).
- After switching branches, copy `DATABASE_URL` from `server/.env.example` and run `npm install`, `npx prisma generate` and `npm run db:push` in `server/`.
- `server/.env` and `client/.env` are git-ignored; copy the `.env.example` files if they are missing.

Watch out:
- The start page and the login pages sign out whoever opens them (D-031), also in the other tabs of that browser.
- One browser holds one login. Show several people at once in different browsers or a private window.
- Admin, analytics and password screens need the real server; the in-browser mock covers the Phase 1 screens only.
- If a session expires while a report is being typed, the text is lost.
- Tested in Chrome and Edge, not in Firefox or Safari.
- The two-chances flow (D-028) was tested on the test database with the clocks moved. The owner's local
  database was reset afterwards and holds the matching examples.
Open question for the owner: "Assign" lists the right trade first but still allows other staff. Should it refuse them?
