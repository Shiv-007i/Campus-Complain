# Demo script (P5-03)

About 8 minutes. It follows one report from a student to a closed issue, using every role.

## Before you start

1. Open Docker Desktop and wait until it is running.
2. In `server/`: `npm run db:up`, then `npm run db:reset` (this wipes the local database and puts fresh demo data in, so deadlines look right), then `npm run dev`.
3. In `client/`: `npm run dev`. Open http://localhost:5173.
4. Have one photo ready on the desktop (JPG or PNG, under 5 MB).
5. Use two browser windows, one normal and one private, so a student and a coordinator can be signed in together.

The accounts are under **Demo accounts** on the login page. "Fill" types them in for you.

## The walkthrough

| # | Who | Do this | Say this |
|---|---|---|---|
| 1 | nobody yet | Show the login page. | "Colleges create the accounts, so there is no sign-up and no fake users." |
| 2 | Student `2599900000001` | Open the dashboard. Point at **Needs your attention**. | "The student sees what needs action: overdue reports and fixes to confirm." |
| 3 | Student | **Report an issue**: Electrical, Lab Complex C, C-204. Stop at the "open reports already exist" panel. | "We warn about duplicates before they are sent. Another student can press Me too instead." |
| 4 | Student | Fill in the rest, add the photo, submit. | "The room comes from a fixed list and a photo is required, so reports are precise." |
| 5 | Coordinator `CRD-001` (second window) | **Issue queue** → open the new report → **Verify** with High. | "The priority sets the deadline: High means 24 hours." |
| 6 | Coordinator | **Assign staff** → Ravi Kumar. | "The list shows how much open work each person has." |
| 7 | Staff `STF-001` | Open the work list → the issue → **Start work** → **Mark resolved** with a note. | "Staff see only their own work, the closest deadline first." |
| 8 | Student | Open the report. Show the timeline. Press **Yes, it's fixed**. | "Every step is recorded with a name and a time. If it is not fixed, the student reopens it." |
| 9 | Student | Open `CF-2026-0103` and press **Escalate**. | "Escalation appears only when a deadline was missed, at most twice, once per 24 hours." |
| 10 | Admin `ADM-001` | **Analytics** → 90 days → **Download CSV**. Then **People** and **Campus setup**. | "The admin sees trends, on-time rate and problem rooms, and manages accounts and places." |

## Questions you may be asked

- **Where are the business rules?** In `client/src/domain`: plain functions with tests. The website and the server run the same files, so they can never disagree.
- **What stops a student calling the API directly?** The server checks the role and the rules on every request. Hiding a button is only for convenience.
- **How is the login protected?** Passwords are hashed with bcrypt. The session is a signed token in an httpOnly cookie, which page scripts cannot read. Ten wrong passwords in 15 minutes block that account from that network.
- **What if the student never confirms?** A job on the server closes the issue 72 hours after it was resolved.
- **Two people act at the same moment?** The change is written only if the issue is still in the state that person saw; the second one gets a clear message.
- **Why PostgreSQL?** The data is relational: issues belong to rooms, categories and people, and the analytics group by them.

## If something goes wrong

- "Cannot reach the server": the API is not running. Start Docker, then `npm run dev` in `server/`.
- No internet: everything above works offline once it is installed.
