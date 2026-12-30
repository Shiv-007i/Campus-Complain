# Demo script (P5-03)

About 8 minutes. It follows one report from a student to a closed issue, using every role.

## Before you start

1. Open Docker Desktop and wait until it is running.
2. In the project folder, run this. It starts everything and opens the website. `-Fresh` wipes the local database and loads new demo data, so the deadlines look right; leave it out to keep your data.

   ```powershell
   powershell -ExecutionPolicy Bypass -File .\start-demo.ps1 -Fresh
   ```

3. Have one photo ready on the desktop (JPG or PNG, under 5 MB).
4. Open three windows, one per person. A login is shared by all tabs of one browser, so use **different** browsers:

   | Window | Person | Address |
   |---|---|---|
   | Chrome | Student | http://localhost:5173/login/student |
   | Chrome, private window | Coordinator | http://localhost:5173/login/coordinator |
   | Edge | Electrician | http://localhost:5173/login/staff |

On every login page, open **Demo accounts** and press "Fill".

To stop everything later, run the same command with `-Stop` instead of `-Fresh`. No window has to stay open.

## Who sees what

| Role | Colour | Home page | Can do |
|---|---|---|---|
| Student | ember orange | Own complaints, what needs action, issues around campus | Report, follow, review the fix or say "not fixed", remind, write to the admin, Me too |
| Coordinator | dusk blue | A desk for their own categories: verify next, ready to assign, escalations, staff load | Verify, reject, assign, change priority, answer reminders, ask the admin for help |
| Maintenance staff | moss green | The next job to go to, the rest of their jobs, new issues in their trade | Start and finish jobs, add an "after" photo |
| Admin | wine red | The whole campus: which desk is falling behind, problem places | Answer applications and requests, manage people, categories and places, analytics, CSV |

## Who gets an alert

| When | Who is told |
|---|---|
| A student reports an Electrical issue | The Electrical coordinator and both electricians |
| A student reports a Plumbing issue | The Plumbing coordinator and both plumbers (the same for every trade) |
| It is assigned | The chosen person and the student |
| Work starts, is resolved | The student |
| The student says "not fixed" | The coordinator and the person who did the work |
| The student reviews the fix | The coordinator and the person who did the work |
| A deadline is close or missed | The coordinator and the assigned person; the student when it is missed |
| The student reminds the coordinator | The coordinator only |
| The coordinator's 48 hours are over | The student, who decides what comes next |
| The student writes to the admin (after two chances) | The admin; the coordinator learns only that it was sent |
| The coordinator asks for help | The admin |

An open page shows a new alert by itself within about 10 seconds.

## The walkthrough

| # | Who | Do this | Say this |
|---|---|---|---|
| 1 | nobody yet | Show http://localhost:5173 and the four cards. | "Every role has its own login and its own pages. Colleges create the accounts, so there are no fake users." |
| 2 | Student `2599900000001` | Open the home page. Point at **Needs your attention**. | "The student sees what needs action: overdue reports and fixes to confirm." |
| 3 | Student | **Report an issue**: Electrical, Lab Complex C, Floor 2, C-204. Stop at the "already exists" panel. | "We warn about duplicates before they are sent. Another student can press Me too instead." |
| 4 | Student | Fill in the rest, add the photo, submit. | "The room comes from a fixed list and a photo is required, so reports are precise." |
| 5 | Electrician `STF-001` | Wait a few seconds. The bell swings and "New Electrical issue" appears. | "The electricians hear about it at once. A plumber would not." |
| 6 | Coordinator `CRD-001` | Press the bell and open the new report (**Verify next** shows only the oldest four), press **Verify**, choose High. | "The priority sets the deadline: High means 24 hours." |
| 7 | Coordinator | **Assign staff** and pick Ravi Kumar. | "People with the right trade come first, with how much open work each has." |
| 8 | Electrician | Open the job, **Start work**, then **Mark resolved** with a note. | "Staff see where to go next, in big letters, on a phone too." |
| 9 | Student | Open the report. Show the timeline. Press **Yes, it's fixed** and give 1 to 5. | "The student has the last word. If the work is bad, 'Not fixed' sends it back and uses up a chance." |
| 10 | Student | Open `CF-2026-0103` and press **Remind the coordinator**. | "The work is late, so the student may remind. The coordinator now has 48 hours." |
| 10a | Student `2599900000011` | Open `CF-2026-0115` and press **Write to the admin**. | "Two chances are used up. Now the student decides: remind again, or write to the admin. Only the admin can read it." |
| 10b | Admin `ADM-001` | Overview, **Waiting for your answer**. Open the application and answer it. | "The admin is not part of every job, only when someone is stuck." |
| 11 | Admin `ADM-001` | Overview, **Analytics** for 90 days, **Download CSV**, then **People**. | "The admin sees which desk is falling behind and where problems repeat." |

## Questions you may be asked

- **Where are the business rules?** In `client/src/domain`: plain functions with tests. The website and the server run the same files, so they can never disagree.
- **What stops a student calling the API directly?** The server checks the role and the rules on every request. Hiding a button is only for convenience.
- **How is the login protected?** Passwords are hashed with bcrypt. The session is a signed token in an httpOnly cookie, which page scripts cannot read. Ten wrong passwords in 15 minutes block that account from that network.
- **What if the student never confirms?** A job on the server closes the issue 72 hours after it was resolved.
- **Two people act at the same moment?** The change is written only if the issue is still in the state that person saw; the second one gets a clear message.
- **Why MongoDB?** An issue is a document with optional parts (rating, rejection reason, admin answer), which fits MongoDB well. Changes that touch several collections run in a transaction, so they are saved together or not at all.

## If something goes wrong

- "Could not reach the server": the API is not running. Start Docker Desktop, then run `start-demo.ps1` again.
- A page suddenly shows another person: two people signed in with the same browser. Use separate browsers.
- No internet: everything above works offline once it is installed.
