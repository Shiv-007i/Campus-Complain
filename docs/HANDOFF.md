# Handoff
Updated: 2026-12-22 · Agent: Claude Code

Working on: nothing in progress. Phases 3 to 5 were built in one pass (D-023).
Done so far: everything except the owner's approvals and going online.
Not done yet:
- P5-01: the setup is ready (`render.yaml`, `client/vercel.json`, Cloudinary storage). Creating the accounts and
  deploying is for the owner: follow `docs/DEPLOYMENT.md`. Nothing has been tried on the real services yet.
- P2-10, P3-04, P4-05, P5-04: the owner checks everything at the end.
Uncommitted files: none.
Checks last run: client lint ✓ test ✓ (217) build ✓; server lint ✓ test ✓ (111).
Lighthouse (production build, 7 pages): accessibility 100, best practices 100.
Next step: the owner tests the site, then deploys it.

How to run: see "Before you start" in `docs/DEMO_SCRIPT.md`.
- PostgreSQL is the container campusfix-db on port 5434 (5432 and 5433 belong to another project; do not touch).
- `server/.env` and `client/.env` are git-ignored; copy the `.env.example` files if they are missing.

Watch out:
- The local database holds issues made during testing. `npm run db:reset` in `server/` wipes it and puts fresh demo
  data in. Prisma refuses to run it for an AI agent unless the owner agrees in that session.
- Admin, analytics and password screens need the real server; the in-browser mock covers the Phase 1 screens only.
- If a session expires while a report is being typed, the text is lost.
Open question for the owner: should "Assign" list only staff whose trade matches the category? Today any staff member
can be assigned.
