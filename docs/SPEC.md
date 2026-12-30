# CampusFix — Smart Campus Issue Reporting and Resolution Platform

> **On the `mongodb` branch** this file moved from `README.md`, and the database is MongoDB. Where the text below says PostgreSQL or migrations, read MongoDB and `npm run db:push` (D-034).

> **This README is the single source of truth for the project.**
> It is written for the project owner *and* for any AI coding agent that builds CampusFix.
> If anything you are about to build contradicts this file, stop and ask the owner. Do not "fix" the README silently, and do not invent behaviour it does not describe.

| | |
|---|---|
| **Project** | CampusFix: FSD (Full-Stack Development) Mini Project, Semester III |
| **Owner** | Shivendra Kumar Srivastava, CSE (Data Science), Section A |
| **Course** | FSD Mini Project, course code 25VA351, Department of CSE (Data Science) |
| **Type** | Full-stack web application (React + Express + PostgreSQL) |
| **Current phase** | **Finished and approved (D-032). Only going online (P5-01) is open, and not needed for the demo.** |
| **Agents** | Any AI coding agent (for example Claude Code, Gemini CLI, Codex or Cursor). Each reads its own pointer file (`CLAUDE.md`, `GEMINI.md`, `AGENTS.md`), and all of them point here. Agents may switch at any time, for example when one hits its usage limit; see [§18](#18-working-rules-for-any-agent). |

---

## Quick start for any agent

Whichever tool you are, do this every session. The details are in [§1](#1-read-this-first-rules-for-ai-agents) and [§18](#18-working-rules-for-any-agent).

**Start of session**

- [ ] Read this whole README. Do not skim it.
- [ ] Read `docs/DECISIONS.md` and `docs/HANDOFF.md`. (If `docs/` does not exist yet, creating it is checklist item P1-02.)
- [ ] Run `git status` and `git log -5 --oneline`. If there is uncommitted work, follow [§18.2](#182-picking-up-where-the-last-agent-stopped). Never discard it.
- [ ] Find the item marked 🔄 in the [§19 checklist](#19-progress-checklist-phase-plan), or else the first unticked item. Work on **that one item only**. Each item has a *Done when* line that says exactly what finished means.

**While working**

- [ ] Stay inside the current phase and the current item.
- [ ] Overwrite `docs/HANDOFF.md` after every meaningful step. Your session can end at any moment, and the next agent has only the files and git, not your chat.
- [ ] Before calling anything done, run the checks in [§16](#16-verification-checklist-definition-of-done).

**Finishing an item**

- [ ] Every §16 check passes.
- [ ] The item is ticked `[x]` in §19 and `HANDOFF.md` is updated, in the same commit as the work ([§17](#17-auto-commit-rule)).
- [ ] Push the commit to `origin` on the current branch (D-011). Never force-push.
- [ ] Make sure the dev server is running and tell the owner the URL (http://localhost:5173) so they can test it.

**When instructions conflict, this order wins**

1. This README and `docs/DECISIONS.md`
2. The owner's message for the current session
3. Any plugin, skill, extension, slash command, agent profile or hook that your tool provides

Plugins and skills are helpers for doing this README's work well. They never change its rules. For example, ignore a skill that suggests a component kit, a different test-coverage target or a different visual style.

---

## Table of contents

1. [Read this first (rules for AI agents)](#1-read-this-first-rules-for-ai-agents)
2. [Product overview](#2-product-overview)
3. [Roles and permissions](#3-roles-and-permissions)
4. [Issue lifecycle (the core workflow)](#4-issue-lifecycle-the-core-workflow)
5. [Deadlines, overdue and SLA rules](#5-deadlines-overdue-and-sla-rules)
6. [Escalation rules](#6-escalation-rules)
7. [Reporting rules (form, photos, locations, duplicates)](#7-reporting-rules-form-photos-locations-duplicates)
8. [Demo data specification (85 students)](#8-demo-data-specification-85-students)
9. [Tech stack and allowed dependencies](#9-tech-stack-and-allowed-dependencies)
10. [Repository structure](#10-repository-structure)
11. [Architecture: the mock API layer](#11-architecture-the-mock-api-layer)
12. [API contract (shared by mock and real backend)](#12-api-contract-shared-by-mock-and-real-backend)
13. [Routes and pages](#13-routes-and-pages)
14. [Design system and art direction](#14-design-system-and-art-direction)
15. [Coding standards](#15-coding-standards)
16. [Verification checklist (Definition of Done)](#16-verification-checklist-definition-of-done)
17. [Auto-Commit Rule](#17-auto-commit-rule)
18. [Working rules for any agent](#18-working-rules-for-any-agent)
19. [Progress checklist (phase plan)](#19-progress-checklist-phase-plan)
20. [Phase 2 preview: database schema](#20-phase-2-preview-database-schema)
21. [Known differences from the Review-1 slide deck](#21-known-differences-from-the-review-1-slide-deck)
22. [Open questions for the owner](#22-open-questions-for-the-owner)
23. [Glossary](#23-glossary)

---

## 1. Read this first (rules for AI agents)

These rules apply to every agent session, every time.

### 1.1 Before you write any code

1. Read this **entire** README. Do not skim it.
2. Read `docs/DECISIONS.md` (decisions the owner already approved).
3. Read `docs/HANDOFF.md` (where the last session stopped).
4. Open the **progress checklist in [§19](#19-progress-checklist-phase-plan)**. Continue the item marked 🔄, or start the first unticked `[ ]` item.
5. Run `git status`. If there are uncommitted changes, follow [§18.2](#182-picking-up-where-the-last-agent-stopped). Never stash, reset or discard them.

### 1.2 Hard rules

- **Stay in the current phase.** The current phase is listed at the top of this file. Do not build backend code, a database, Prisma models, JWT or Express routes during Phase 1.
- **Never contradict the business rules** in §3–§7. If a rule is unclear, ask. Do not guess.
- **One feature at a time.** Do not build every page in one pass. Follow the order of the checklist in [§19](#19-progress-checklist-phase-plan).
- **Propose before big visual or architectural choices.** At the start of a phase, or before adding a new pattern, write a short proposal and **wait for the owner's approval**.
- **No new dependencies** outside the allowed list ([§9](#9-tech-stack-and-allowed-dependencies)) without an entry in `docs/DECISIONS.md` that the owner approved.
- **No placeholder content.** No "Lorem ipsum", no "John Doe", no `TODO: add data`. Use the demo data generators.
- **No real people, no real logos.** All names are fictional. Do not use the real college's logo or name in the UI. The institution name comes from `VITE_INSTITUTION_NAME`.
- **The owner must be able to explain the code in a viva.** Prefer clear code over clever code. Add a short comment where the *why* is not obvious.
- **Never commit secrets**, never force-push, never rewrite history. Push each commit to `origin` (see [§17](#17-auto-commit-rule)).
- **Finish with verification.** A task is not done until §16 passes and the log entry is written.

### 1.3 When you are unsure

Ask a precise question that names the options, for example: *"Should a WITHDRAWN issue still appear in My Complaints under a 'Closed' filter, or be hidden? I recommend showing it under 'Closed'."* Record the answer in `docs/DECISIONS.md`.

---

## 2. Product overview

### 2.1 Problem

Campus problems such as broken lights, leaking taps, damaged benches, dirty washrooms and dead projectors get reported verbally or in WhatsApp groups. Complaints get lost or duplicated, and students never learn whether anyone is working on them. Coordinators have no central record. Maintenance staff cannot prioritise.

### 2.2 Solution

CampusFix is a role-based web app where:

- **Students** report an issue with a category, a structured location, a description, an urgency and a **mandatory photo**. They then track it on a status timeline.
- **Coordinators** verify reports, set the final priority (which sets the deadline), assign maintenance staff, and handle escalations.
- **Maintenance staff** update progress and mark issues resolved (Phase 4 UI; coordinators can act for staff in the demo).
- **Admins** manage users, categories and locations, and view analytics (Phase 4).

### 2.3 Product principles

1. **Transparency.** Every status change is recorded and visible to the reporter.
2. **Accountability.** Every issue has a deadline once verified. Overdue issues are impossible to miss.
3. **Structured data.** Locations and categories come from fixed lists, never free text, so analytics work.
4. **Fair escalation.** Students can escalate only when the system has actually failed them (see §6).
5. **Feels real.** The prototype should look like a tool a real college could adopt tomorrow.

### 2.4 Goals and expected outcomes (from the Review-1 deck)

| Area | Outcome |
|---|---|
| For users | Organised reporting, clear status visibility, less dependence on informal messages, faster identification of urgent issues, fewer duplicate reports |
| Measurable | Issues submitted and resolved, average resolution time, complete status histories, most frequent categories and locations, SLA compliance |
| Learning (for the viva) | React frontend, REST API design, relational database modelling, authentication and authorisation, file upload and validation, testing, deployment and Git |

Tagline: *"Report clearly. Resolve quickly. Improve campus life."* The login page uses the first two sentences ([§13.1](#131-page-specifications)).

---

## 3. Roles and permissions

| Role | Login identifier | Count in demo | Main pages |
|---|---|---|---|
| `STUDENT` | 13-digit roll number | 85 | Student dashboard, Report, My complaints, Issue detail, Notifications |
| `COORDINATOR` | Staff ID `CRD-###` | 5 | Coordinator dashboard, Issue queue, Issue detail |
| `STAFF` | Staff ID `STF-###` | 10 | Phase 4 (assigned work list) |
| `ADMIN` | Staff ID `ADM-###` | 1 | Phase 4 (users, categories, analytics) |

Faculty reporters are **future scope** (see §22).

### 3.1 Permission matrix

| Action | Student | Coordinator | Staff | Admin |
|---|:-:|:-:|:-:|:-:|
| Report an issue | ✅ | — | — | — |
| View own issues | ✅ | — | — | — |
| View public campus issues (reporter hidden) | ✅ | ✅ | ✅ | ✅ |
| Add "Me too" to another student's issue | ✅ | — | — | — |
| Edit own issue (only while `REPORTED`) | ✅ | — | — | — |
| Withdraw own issue (only while `REPORTED`) | ✅ | — | — | — |
| Comment on an issue | own issues | categories they handle | assigned issues | all |
| Verify / reject | — | categories they handle | — | ✅ |
| Set final priority | — | ✅ | — | ✅ |
| Assign staff | — | ✅ | — | ✅ |
| Start work / mark resolved | — | ✅ (acting for staff) | assigned issues | ✅ |
| Confirm fix / reopen | own issues | — | — | — |
| Remind the coordinator | own issues, if late (§6) | — | — | — |
| Write an application to the admin | own issues, after two chances (§6) | — | — | — |
| Ask the admin for help | — | categories they handle | — | — |
| Answer a reminder | — | ✅ | — | ✅ |
| Answer an application or a request | — | — | — | ✅ |
| Manage users / categories / locations | — | — | — | ✅ (Phase 4) |

**Privacy rule:** a student never sees another student's name or roll number. Public issues show "Reported by a student". Coordinators and admins see the reporter's name and roll number.

### 3.2 Coordinator domains

Each coordinator handles one or more categories:

| Coordinator | Categories |
|---|---|
| CRD-001 | Electrical |
| CRD-002 | Plumbing and Water |
| CRD-003 | Furniture and Civil |
| CRD-004 | Housekeeping and Sanitation |
| CRD-005 | IT and Network, Classroom Equipment, Other |

---

## 4. Issue lifecycle (the core workflow)

### 4.1 Statuses

| Status | Meaning | Terminal? |
|---|---|:-:|
| `REPORTED` | Submitted by a student, waiting for coordinator verification | |
| `VERIFIED` | Coordinator confirmed it is real and set the final priority. **Deadline starts.** | |
| `ASSIGNED` | A maintenance staff member is responsible | |
| `IN_PROGRESS` | Work has started | |
| `RESOLVED` | Staff says it is fixed. Waiting for the reporter's confirmation | |
| `CLOSED` | Reporter confirmed, or 72 h passed with no response | ✅ |
| `REJECTED` | Coordinator rejected it as a duplicate, invalid or out of scope (reason required) | ✅ |
| `WITHDRAWN` | Reporter withdrew it before verification | ✅ |

The happy path shown to users is: **Reported → Verified → Assigned → In Progress → Resolved → Closed**.

### 4.2 Allowed transitions (the only legal ones)

| From | To | Who | Required input |
|---|---|---|---|
| `REPORTED` | `VERIFIED` | Coordinator | Final priority (sets deadline), optional note |
| `REPORTED` | `REJECTED` | Coordinator | Reason: `DUPLICATE` (must link original issue), `INVALID` or `OUT_OF_SCOPE`, plus a note of ≥ 10 chars |
| `REPORTED` | `WITHDRAWN` | Reporter | Optional reason |
| `VERIFIED` | `ASSIGNED` | Coordinator | Staff member |
| `ASSIGNED` | `ASSIGNED` | Coordinator | Reassign to different staff, note required |
| `ASSIGNED` | `IN_PROGRESS` | Staff / Coordinator | Optional note |
| `IN_PROGRESS` | `RESOLVED` | Staff / Coordinator | Resolution note ≥ 10 chars, optional "after" photo |
| `RESOLVED` | `CLOSED` | Reporter ("Yes, it's fixed") | Optional review: 1 to 5, and feedback of up to 300 chars |
| `RESOLVED` | `CLOSED` | System (auto) | 72 h after `resolvedAt` with no reporter action |
| `RESOLVED` | `ASSIGNED` | Reporter ("Not fixed", i.e. reopen) | Reason ≥ 20 chars, optional photo. Allowed within 72 h of `resolvedAt`. Each one uses up a chance (§6). Same assignee keeps it. |

Every transition creates an `IssueEvent` (history entry) with actor, from-status, to-status, note and timestamp. **Any transition not in this table must be refused** by the domain layer with a clear error.

> Implementation: all of this lives in **one pure module**, `client/src/domain/lifecycle.js`, exporting `canTransition(issue, to, actor, now = new Date())` and `getAvailableActions(issue, actor, now = new Date())`. UI components call these and never re-implement the rules. Phase 2 reuses the same module on the server.
>
> `now` is a parameter because some rules depend on time (the 72 h reopen window, escalation eligibility), and tests must pass a fixed time. `getAvailableActions` includes **Escalate** by calling `getEscalationEligibility` ([§6.4](#64-ui-rules)), so the actions panel has one source. A refused transition returns or throws the error code `INVALID_TRANSITION` ([§12](#12-api-contract-shared-by-mock-and-real-backend)).

### 4.3 Auto-close in Phase 1

There is no background job in Phase 1. The mock layer applies auto-close **lazily**: whenever issues are read, any `RESOLVED` issue older than 72 h becomes `CLOSED` with a system event. Phase 2 replaces this with a scheduled job, and the outcome is the same.

---

## 5. Deadlines, overdue and SLA rules

### 5.1 Two clocks

1. **Verification window:** every `REPORTED` issue must be verified or rejected within **24 h** of `reportedAt`.
2. **Resolution deadline:** set when the issue becomes `VERIFIED`, based on the **final priority**:

| Priority | Resolution window (from `verifiedAt`) | Example |
|---|---|---|
| `CRITICAL` | 8 hours | Exposed live wire, flooding, gas smell, broken lock on girls' hostel door |
| `HIGH` | 24 hours | No water on a hostel floor, lab projector dead before exams |
| `MEDIUM` | 3 days | Tube light not working, broken chair |
| `LOW` | 7 days | Peeling paint, loose notice board |

`resolutionDeadline = verifiedAt + window(priority)`. Changing the priority later recomputes the deadline from `verifiedAt` and logs an event. A job that came back as "not fixed" is due when its current 48 h chance ends (§6.1).

Students choose an **urgency** when reporting (same four levels). This is only a suggestion. The coordinator sets the final priority.

### 5.2 Derived deadline states

These are computed in `client/src/domain/sla.js`. They are never stored.

| State | Rule | UI treatment |
|---|---|---|
| `ON_TRACK` | More than 25 % of the window remains | Neutral text: "Due 23 Dec, 6:00 pm" |
| `DUE_SOON` | 25 % or less of the window remains, but not past the deadline | Amber marker plus "Due in 5 h" |
| `OVERDUE` | Now is past the deadline and the status is not `RESOLVED` / `CLOSED` / `REJECTED` / `WITHDRAWN` | Red marker, **"Overdue by 2 d 4 h"**, bold |
| `MET` | Resolved before the deadline | Muted "Resolved on time" |
| `MISSED` | Resolved after the deadline | Muted "Resolved 1 d late" |

The same states apply to the verification window for `REPORTED` issues, labelled "Awaiting verification".

**Never use colour alone.** Every deadline state has a text label and an icon or shape.

### 5.3 Time display

- Timezone: **Asia/Kolkata (IST)** everywhere.
- Absolute format: `21 Dec 2026, 9:40 pm`. Relative format: `3 h ago`, `in 2 d`.
- Use `date-fns`. All timestamps in data are ISO 8601 UTC strings.

---

## 6. Escalation rules

> Rewritten by the owner's decision D-028.

The coordinator gets **two chances** to solve an issue. Only then may the student go to the admin. The admin is **not** part of every job: they are alerted only when a student or a coordinator is stuck. They may still open and act on any issue.

### 6.1 Chances

A chance is used up when the reporter does one of these:

1. **Sends a reminder** because the work is late. Possible while the issue is `REPORTED`, `VERIFIED`, `ASSIGNED` or `IN_PROGRESS`, and only after its deadline: the 24 h verification window, or the resolution deadline.
2. **Says "Not fixed"** because the fix is bad (§4.2).

Each one gives the coordinator **48 h**. The next reminder is possible only when those 48 h are over (and the deadline has passed, unless the job came back as "not fixed"). When they end without a solution, the student is told and decides what to do.

`escalationLevel` counts the used chances and is shown as **Severity 1, 2, 3 …**. It has no upper limit. The issues with the highest severity come first in the coordinator's Escalated list. The priority does not change by itself.

### 6.2 Writing to the admin

After **two** used chances, and when the 48 h are over again or another fix is bad, the reporter may choose:

- remind the coordinator again, or
- **write an application to the admin**: what happened, what was already tried, what they want (20 to 1000 characters each) and an optional photo.

One application at a time. If the issue was `RESOLVED`, sending it also returns the job to the staff as "not fixed".

**Privacy:** only the admin and the writer can read the application and the admin's answer. The coordinator, the staff and other students see only that it was sent and answered. The API leaves the words out; the website does not just hide them.

### 6.3 A coordinator asks the admin

The coordinator of the category may ask for **money, permission, another department** or something else, with a reason of 20 to 1000 characters. The deadline keeps running and the issue shows **"Waiting for admin"**. The admin approves or declines with a note. The student sees that help was asked for, but not the text.

### 6.4 UI rules

- A reminder needs a reason of ≥ 20 characters. The coordinator (or an admin) answers with a note of ≥ 10 characters; one answer covers all waiting reminders.
- Show a button only when it can be used. While the student must wait, show when the next reminder becomes possible.
- Every rule comes from `client/src/domain/escalation.js`. `getEscalationEligibility(issue, viewer, now)` returns `{ eligible, canApply, reasons[], availableAt | null }`. The UI must not compute eligibility anywhere else.

---

## 7. Reporting rules (form, photos, locations, duplicates)

### 7.1 Report Issue form fields

| Field | Type | Validation |
|---|---|---|
| Category | Select (from `/categories`) | Required |
| Location: Block | Select | Required |
| Location: Floor | Select (filtered by block) | Required |
| Location: Room / Area | Select (filtered by floor) | Required |
| Location detail | Text | Optional, ≤ 80 chars ("near the window, 3rd bench") |
| Title | Text | Required, 8–80 chars |
| Description | Textarea | Required, 20–1000 chars, with a live counter |
| Urgency | Segmented control (Low / Medium / High / Critical) | Required, default Medium. Picking Critical shows a hint: "Use Critical only for safety hazards." |
| Photos | File input with drag-and-drop | **Required: 1 to 3 images**, JPG / PNG / WebP, ≤ 5 MB each |
| Consent checkbox | Checkbox | Required: "I confirm this report is accurate." |

Validation uses **react-hook-form + zod**. The schema lives in `client/src/domain/schemas.js` so Phase 2 can reuse it on the server. Errors appear inline under each field, and the first invalid field gets focus on submit.

### 7.2 Photos

- Client-side: validate type and size, show thumbnails with a remove button, and **downscale to a maximum of 1280 px on the long edge** (JPEG quality 0.8) before "upload".
- Phase 1 mock: store the downscaled image as a data URL (keep each one ≤ ~300 KB) so it survives a reload in localStorage.
- Seed photos: use the neutral placeholder images in `client/public/demo-photos/` (one per category, a simple SVG showing the category icon and a "Demo photo" caption). **Do not use AI-generated illustrations or stock photos.**
- Phase 2: real upload via Multer to Cloudinary (or local disk in dev).

### 7.3 Structured locations (fictional campus)

The location tree is in `client/src/mocks/data/locations.js`. Shape: `Block → Floor → Room/Area`, each with a stable `id` and a human `code`.

| Block | Code | Floors | Example rooms / areas |
|---|---|---|---|
| Academic Block A | `A` | G, 1, 2, 3, 4 | A-101 … A-410 (classrooms), A-G-WR-M / A-G-WR-F (washrooms), A-1-COR (corridor) |
| Academic Block B | `B` | G, 1, 2, 3 | B-201 … B-310, B-G-SEM (seminar hall) |
| Lab Complex C | `C` | G, 1, 2, 3 | C-101 Programming Lab 1, C-204 Data Science Lab, C-305 Networks Lab |
| Library | `LIB` | G, 1 | Reading Hall, Periodicals, Digital Library |
| Boys' Hostel H1 | `H1` | G, 1, 2, 3, 4 | H1-112 (rooms), H1-2-WR (floor washroom), H1-G-MESS |
| Girls' Hostel H2 | `H2` | G, 1, 2, 3, 4 | H2-305, H2-1-WR, H2-G-COMMON |
| Cafeteria | `CAF` | G | Seating, Counter, Water Cooler Point |
| Sports Complex | `SPT` | G | Indoor Court, Gym, Changing Room |
| Admin Block | `ADM` | G, 1 | Accounts, Exam Cell, Auditorium |
| Outdoor | `OUT` | G | Main Gate, Parking P1, Central Lawn, Pathway near C Block |

Rooms display as `C-204 · Data Science Lab`. Free-text locations are **not allowed**. Only the optional "detail" field is free text.

### 7.4 Categories

| ID | Name | Coordinator | Icon (lucide) |
|---|---|---|---|
| `ELEC` | Electrical | CRD-001 | `zap` |
| `PLMB` | Plumbing and Water | CRD-002 | `droplet` |
| `FURN` | Furniture and Civil | CRD-003 | `armchair` |
| `HKSP` | Housekeeping and Sanitation | CRD-004 | `sparkles` |
| `ITNW` | IT and Network | CRD-005 | `wifi` |
| `CLEQ` | Classroom Equipment | CRD-005 | `projector` |
| `OTHR` | Other | CRD-005 | `circle-help` |

### 7.5 Duplicate warning and "Me too"

- When the student has chosen a category and a room, call `GET /issues/similar?categoryId&roomId`. It returns open issues (not terminal) in the same category and room from the last 14 days.
- If any exist, show a calm inline panel: *"2 open reports already exist for C-204 · Electrical."* List each one with its title, status and age, and a **"Me too"** button.
- "Me too" adds the student to `affectedStudentIds` (increments the count, once per student) and takes them to that issue. The student may still submit a new report if theirs is different.
- Coordinators see the "Me too" count and may use it to raise priority.

### 7.6 Limits

- A student may have at most **5 issues in `REPORTED` status** at once. Beyond that, the form shows a clear message and disables submit.
- A reporter can edit title, description, location detail, urgency and photos **only while `REPORTED`**. Every edit adds an `EDITED` event.

### 7.7 Issue IDs

Human-readable code `CF-YYYY-NNNN`, for example `CF-2026-0142`. Shown in monospace. The internal `id` is a UUID-like string.

---

## 8. Demo data specification (85 students)

All demo data is generated by `client/src/mocks/data/` using a **seeded random generator** (seed `campusfix-2026`), so every reload produces identical data.

### 8.1 Users

**Students: 85 accounts**

- Roll numbers: `2599900000001` to `2599900000085`. These are 13 digits like real roll numbers, but the `25999` prefix is deliberately fictional.
- Sections (Semester III, CSE Data Science and CSE):

| Section | Roll numbers | Count |
|---|---|---|
| CSE-DS A | …001 – …030 | 30 |
| CSE-DS B | …031 – …060 | 30 |
| CSE A | …061 – …085 | 25 |

- About 40 % are hostellers, with a hostel and room (H1 for male students, H2 for female students). The rest are day scholars.
- Names: realistic, diverse, fictional Indian first and last names (for example Aarav Mehta, Ishita Rao, Kabir Siddiqui, Ananya Iyer, Rohan Gill, Sneha Kulkarni). No celebrities, no duplicates. Fake emails: `firstname.lastname@students.demo.edu`.
- Demo password for **all** students: `Student@123`.

**Coordinators (5):** `CRD-001` … `CRD-005`, password `Coord@123`, domains as in §3.2.
**Staff (10):** `STF-001` … `STF-010`, password `Staff@123`, two per category group, with trade labels (Electrician, Plumber, Carpenter, Housekeeping Supervisor, IT Technician).
**Admin (1):** `ADM-001`, password `Admin@123`.

> ⚠️ These passwords are for the local demo only. In Phase 2 passwords are hashed with bcrypt and seed users must change their password on first login (future scope).

The login page shows a collapsible **"Demo accounts"** helper listing one account per role with a "Fill" button. It appears only when `VITE_DEMO_MODE=true`.

### 8.2 Issues: about 60 seeded

Timestamps are generated **relative to the current time** when the app loads, so overdue and due-soon states always look realistic.

Required spread (the generator must guarantee these minimums):

| Condition | Minimum |
|---|---|
| Each status in §4.1 | ≥ 3 each |
| `OVERDUE` open issues | ≥ 8 |
| `DUE_SOON` open issues | ≥ 4 |
| `REPORTED` past the 24 h verification window | ≥ 3 |
| Severity 1 / severity 2 (§6) | ≥ 3 / ≥ 1 |
| Rejected as `DUPLICATE` (linked to original) | ≥ 2 |
| Reopened at least once | ≥ 2 |
| Issues with "Me too" count ≥ 3 | ≥ 5 |
| Every category | ≥ 4 |
| Every block | ≥ 2 |

Each issue has a realistic title and description written in the voice of an Indian college student, but properly punctuated, for example: *"Ceiling fan in C-204 makes a loud grinding noise and wobbles badly. We moved away from the first two benches during the lab."* Write **at least 25 distinct templates** per the categories, and do not reuse the exact same text across issues.

### 8.3 The primary demo student (curated)

Student `2599900000001` (**Aarav Mehta, CSE-DS A, hosteller H1-214**) is the account used in the viva demo. This account must own **exactly these 7 issues**, so that every UI state can be shown:

1. `REPORTED`, 2 h old, on track (shows edit and withdraw).
2. `REPORTED`, 30 h old, verification overdue: **a reminder is possible**.
3. `ASSIGNED`, `HIGH`, due in 4 h: `DUE_SOON`, no reminder possible yet (shows from when).
4. `IN_PROGRESS`, `MEDIUM`, overdue by 1 d, reminded 18 h ago: **the coordinator's 48 h still run** (shows when the next reminder is possible).
5. `RESOLVED`, 10 h ago: shows the **"Yes, it's fixed" / "Not fixed"** actions.
6. `CLOSED`, resolved on time, with a full timeline and two comments.
7. `REJECTED` as duplicate, linked to another student's open issue.

The same student also has **2 notifications unread** and has pressed "Me too" on one other issue.

### 8.4 Mock persistence

- In-memory store, persisted to `localStorage` key `campusfix:mockdb:v1`.
- A **"Reset demo data"** action appears in the user menu when `VITE_DEMO_MODE=true`. It clears the store and regenerates it from the seed.
- If the schema changes, bump the key version (`v2`) instead of migrating.

---

## 9. Tech stack and allowed dependencies

### 9.1 Phase 1 (now)

| Concern | Choice |
|---|---|
| Build | **Vite** (latest stable) |
| UI | **React** (latest stable), **JavaScript with JSX**. JSDoc types where helpful. |
| Styling | **Tailwind CSS v4** (CSS-first config with `@theme` tokens in `src/styles/theme.css`) |
| Routing | **React Router** (data router: `createBrowserRouter`) |
| HTTP | **Axios** via a single instance in `src/services/http.js` |
| Server state | **@tanstack/react-query** |
| Forms and validation | **react-hook-form**, **zod**, **@hookform/resolvers** |
| Dates | **date-fns**, **date-fns-tz** |
| Icons | **lucide-react** |
| Class merging | **clsx** |
| Fonts | **@fontsource** / **@fontsource-variable** packages (self-hosted, no Google Fonts CDN). Use the variable package where a variable axis is needed, such as Fraunces `opsz`. |
| Unit tests | **Vitest** + **@testing-library/react** + **jsdom** |
| Lint and format | **ESLint** (Vite's React config) + **Prettier** |

A listed tool's own official setup packages come with it and need no decision: `@vitejs/plugin-react` (Vite), `@tailwindcss/vite` (Tailwind v4), `@testing-library/dom` (a required peer of `@testing-library/react` 16), and the packages Vite's React ESLint config installs (`@eslint/js`, `eslint-plugin-react-hooks`, `eslint-plugin-react-refresh`, `globals`).

> Note: newer Vite templates (`create-vite` 9+) ship **Oxlint** instead of ESLint. This project uses ESLint as listed above, so remove `oxlint`, `.oxlintrc.json` and the template's `@types/*` packages after scaffolding.

**GSAP** (+ `@gsap/react`) and **Lenis** are allowed for motion (D-017). Phase 4 adds **Recharts** for analytics. Nothing else may be added without a `docs/DECISIONS.md` entry. Specifically **not allowed**: component kits (MUI, Chakra, shadcn/ui, Ant), CSS-in-JS, Redux, animation libraries other than GSAP and Lenis (D-017), moment.js.

> Why no component kit: the visual identity must be our own, and the owner must understand every component for the viva.

### 9.2 Phase 2+ (later; do not build now)

Node.js + **Express**, **PostgreSQL** + **Prisma**, **JWT** (httpOnly cookie), **bcrypt**, **zod** (shared schemas), **Multer** + **Cloudinary**, **helmet**, **express-rate-limit**, **cors**. Deployment: Vercel (client), Render/Railway (server), Neon (DB).

### 9.3 Environment variables (client)

```
VITE_API_BASE_URL=http://localhost:4000/api
VITE_USE_MOCK=true                     # true in Phase 1
VITE_DEMO_MODE=true                    # shows demo accounts helper + reset
VITE_INSTITUTION_NAME=Demo Institute of Technology
VITE_MOCK_LATENCY_MS=350               # simulated network delay
```

Commit `.env.example` only. Never commit `.env`.

---

## 10. Repository structure

```
campusfix/
├── README.md                 ← this file (source of truth)
├── CLAUDE.md                 ← pointer for Claude Code
├── GEMINI.md                 ← pointer for Gemini CLI
├── AGENTS.md                 ← pointer for any other agent
├── .gitignore
├── docs/
│   ├── DECISIONS.md          ← approved decisions (append-only)
│   ├── HANDOFF.md            ← live "where I stopped" note, overwritten after every step
│   ├── reviews/              ← cross-review notes (one file per review)
│   └── screenshots/          ← verification screenshots per phase
├── client/
│   ├── index.html
│   ├── vite.config.js
│   ├── .env.example
│   ├── public/demo-photos/   ← neutral SVG placeholders per category
│   └── src/
│       ├── main.jsx
│       ├── app/              ← router.jsx, providers.jsx, RequireRole.jsx
│       ├── styles/           ← theme.css (tokens), base.css
│       ├── components/
│       │   ├── ui/           ← Button, Input, Select, Textarea, Badge, Card, Dialog,
│       │   │                    Tabs, Table, EmptyState, Skeleton, Toast, FileDrop …
│       │   ├── issue/        ← StatusBadge, PriorityMark, DeadlineMeter, IssueRow,
│       │   │                    IssueTimeline, EscalationPanel, LocationPicker …
│       │   └── layout/       ← AppShell, Sidebar, TopBar, MobileNav, PageHeader
│       ├── pages/
│       │   ├── auth/         ← LoginPage
│       │   ├── student/      ← DashboardPage, ReportIssuePage, MyComplaintsPage,
│       │   │                    IssueDetailPage, NotificationsPage
│       │   ├── coordinator/  ← DashboardPage, IssueQueuePage, IssueDetailPage
│       │   ├── system/       ← NotFoundPage, ForbiddenPage
│       │   └── dev/          ← DesignPage, IssueDetailMockup (dev-only /_design, P1-08)
│       ├── domain/           ← PURE logic, no React: lifecycle.js, sla.js,
│       │                        escalation.js, schemas.js, constants.js, format.js
│       ├── services/
│       │   ├── http.js       ← axios instance (+ mock adapter switch)
│       │   └── api/          ← auth.js, issues.js, locations.js, categories.js,
│       │                        notifications.js, dashboard.js, users.js
│       ├── hooks/            ← useAuth, useIssues, useIssue, useNotifications …
│       ├── mocks/
│       │   ├── adapter.js    ← custom axios adapter → routes to handlers
│       │   ├── db.js         ← in-memory store + localStorage persistence
│       │   ├── handlers/     ← one file per resource, mirrors §12 exactly
│       │   └── data/         ← seed generators: users, locations, categories, issues
│       └── test/             ← setup + domain tests
└── server/                   ← Phase 2 (empty in Phase 1)
```

`campusfix/` means the repository root, whatever the folder is called on disk (for example `Campus_Resolver`). All npm commands run inside `client/`.

### 10.1 `CLAUDE.md`, `GEMINI.md` and `AGENTS.md`

All three files contain only this:

```md
# Agent instructions
Read and follow @README.md in full before doing anything.
Then read docs/HANDOFF.md and docs/DECISIONS.md, and continue from the progress checklist in README §19.
The README is the source of truth. If something conflicts with it, ask the owner.
```

---

## 11. Architecture: the mock API layer

**Goal:** components must not change when the mock is swapped for the real Express API.

```
Component → hook (react-query) → services/api/issues.js → http (axios instance)
                                                             │
                                VITE_USE_MOCK=true ──────────┼──→ mocks/adapter.js → handlers → db
                                VITE_USE_MOCK=false ─────────┴──→ real network → Express (Phase 2)
```

Rules:

1. **Components never import from `mocks/`.** Only `services/http.js` knows the mock exists.
2. **Services return plain data** (`response.data.data`) and throw a normalized `ApiError { status, code, message, fields }`.
3. The mock adapter must behave like a real server:
   - Simulated latency (`VITE_MOCK_LATENCY_MS`, with ±40 % jitter).
   - Real HTTP status codes (200, 201, 400, 401, 403, 404, 409, 422).
   - Auth: login returns a fake token. The adapter reads `Authorization: Bearer <token>` and rejects with 401 when it is missing or invalid.
   - **Server-side permission checks** using the same `domain/` functions as the UI. The mock must refuse illegal transitions even if the UI is bypassed.
   - Validation with the same zod schemas, returning 422 with field errors.
   - `multipart/form-data` for issue creation (photos as `File`).
4. Every page must handle **loading, empty, error and success** states. Use skeletons for loading. Use `EmptyState` with a helpful next action.
5. Auth state: token in `localStorage` (`campusfix:token`) during Phase 1. Phase 2 moves to an httpOnly cookie, and only `services/` changes.

---

## 12. API contract (shared by mock and real backend)

Base: `/api`. JSON envelope:

```json
// success
{ "data": { ... }, "meta": { "page": 1, "pageSize": 20, "total": 57 } }
// error
{ "error": { "code": "VALIDATION_ERROR", "message": "Please fix the highlighted fields.", "fields": { "title": "At least 8 characters" } } }
```

Error codes: `UNAUTHENTICATED` (401), `FORBIDDEN` (403), `NOT_FOUND` (404), `VALIDATION_ERROR` (422), `INVALID_TRANSITION` (409), `NOT_ELIGIBLE` (409), `LIMIT_REACHED` (409).

### 12.1 Endpoints

| Method | Path | Who | Purpose |
|---|---|---|---|
| POST | `/auth/login` | public | `{ identifier, password }` → `{ token, user }`. `identifier` is a roll number or staff ID. |
| GET | `/auth/me` | any | Current user |
| POST | `/auth/logout` | any | Invalidate the token |
| GET | `/categories` | any | List of categories |
| GET | `/locations` | any | Full location tree |
| GET | `/issues` | any | List. Query params: `scope=mine\|public\|queue\|trade` (`trade`: unassigned issues in a staff member's trade), `status`, `categoryId`, `blockId`, `priority`, `deadline=overdue\|due_soon`, `escalated=true`, `q`, `sort=newest\|oldest\|deadline\|priority`, `page`, `pageSize` |
| GET | `/issues/similar` | student | `categoryId`, `roomId` → open similar issues (§7.5) |
| GET | `/issues/:id` | allowed viewers | Issue with `events`, `comments`, `escalations`, `photos` |
| POST | `/issues` | student | multipart: fields from §7.1 + `photos[]` |
| PATCH | `/issues/:id` | reporter | Edit while `REPORTED` |
| POST | `/issues/:id/transitions` | per §4.2 | `{ to, note?, priority?, assigneeId?, rejectReason?, duplicateOfId? }` |
| GET | `/issues/:id/escalation-eligibility` | reporter | `{ eligible, canApply, reasons[], availableAt }` |
| POST | `/issues/:id/escalations` | reporter, or coordinator for a request | `{ kind, reason }`; `STUDENT_APPLICATION` adds `tried`, `wanted` and an optional `photo`; `COORDINATOR_REQUEST` adds `need` (§6) |
| POST | `/issues/:id/escalations/:escId/ack` | coordinator/admin | `{ note }`, plus `decision` for a coordinator's request |
| POST | `/issues/:id/comments` | per §3.1 | `{ body }` (1–500 chars) |
| POST | `/issues/:id/me-too` | student (not reporter) | Toggle "Me too" |
| GET | `/notifications` | any | Own notifications (newest first) |
| POST | `/notifications/:id/read` | any | Mark one as read |
| POST | `/notifications/read-all` | any | Mark all as read |
| GET | `/dashboard/student` | student | Counts, recent activity, own issues needing attention |
| GET | `/dashboard/coordinator` | coordinator | Queue counts, overdue, escalations, per-category workload, staff load |
| GET | `/users/staff` | coordinator/admin | Staff list with current open assignment counts |
| POST | `/issues/:id/priority` | coordinator/admin | `{ priority, note }`: change the final priority (§5.1, D-025) |
| POST | `/auth/password` | any | `{ currentPassword, newPassword }` (D-025) |
| GET | `/analytics` | coordinator (own categories) / admin | `days=30\|90\|180`: totals, trend, categories, places (P4-03) |
| GET | `/analytics/issues.csv` | coordinator (own categories) / admin | The issues as a CSV file (P4-04) |
| GET, POST, PATCH | `/admin/users`, `/admin/users/:id` | admin | List, add, edit or switch off accounts (P4-02) |
| POST | `/admin/users/:id/password` | admin | Reset a password |
| GET, POST, PATCH | `/admin/categories`, `/admin/categories/:id` | admin | Categories and their coordinator |
| POST, PATCH, DELETE | `/admin/blocks`, `/admin/floors`, `/admin/rooms` (`/:id`) | admin | The location tree |

### 12.2 Core object shapes

```js
// Issue
{
  id, code: "CF-2026-0142",
  title, description, categoryId,
  location: { blockId, floorId, roomId, detail, label: "C-204 · Data Science Lab" },
  urgency: "MEDIUM",            // student's suggestion
  priority: "HIGH" | null,      // coordinator's final (null until VERIFIED)
  status: "IN_PROGRESS",
  reporterId,                   // omitted for students viewing others' issues
  assigneeId: "stf_004" | null,
  photos: [{ id, url, kind: "REPORT" | "RESOLUTION" }],
  affectedCount: 4, viewerAffected: true,
  reportedAt, verifiedAt, assignedAt, startedAt, resolvedAt, closedAt,
  verificationDeadline, resolutionDeadline,
  escalationLevel,              // used chances, shown as severity (§6)
  lastEscalatedAt, rating, feedback,
  reopenCount, duplicateOfId, rejectReason,
  createdAt, updatedAt
}

// IssueEvent (timeline)
{ id, issueId, type: "CREATED"|"EDITED"|"STATUS_CHANGED"|"PRIORITY_CHANGED"|"ASSIGNED"|
  "ESCALATED"|"ESCALATION_ACKNOWLEDGED"|"COMMENTED"|"REOPENED"|"AUTO_CLOSED",
  fromStatus, toStatus, actor: { id, name, role } | { role: "SYSTEM" }, note, createdAt }

// Notification
{ id, userId, type: "STATUS_CHANGED"|"ASSIGNED"|"COMMENT"|"ESCALATED"|"RESOLVED"|"DEADLINE",
  issueId, title, body, read: false, createdAt }
```

Derived fields such as `deadlineState` are computed **on the client** from `domain/sla.js`, never stored or trusted from the API.

---

## 13. Routes and pages

| Route | Role | Page |
|---|---|---|
| `/login` | public | Start page: choose who you are. Ends the session of whoever arrives (D-027, D-031) |
| `/login/student`, `/login/coordinator`, `/login/staff`, `/login/admin` | public | Login page for one role. Ends the session of whoever arrives (D-031) |
| `/` | any | Goes to the start page `/login` |
| `/student` | student | Student dashboard |
| `/student/report` | student | Report an issue |
| `/student/complaints` | student | My complaints |
| `/student/complaints/:code` | student | Issue detail (own issue, or public view of another student's issue) |
| `/student/notifications` | student | Notifications |
| `/coordinator` | coordinator | Coordinator dashboard |
| `/coordinator/issues` | coordinator | Issue queue |
| `/coordinator/issues/:code` | coordinator | Issue detail with actions |
| `/coordinator/analytics`, `/coordinator/notifications` | coordinator | Analytics for own categories, Notifications (D-024, D-025) |
| `/staff`, `/staff/issues/:code`, `/staff/notifications` | staff | Work list, Issue detail, Notifications |
| `/admin`, `/admin/issues`, `/admin/issues/:code`, `/admin/notifications` | admin | Overview, All issues, Issue detail, Notifications |
| `/admin/analytics`, `/admin/people`, `/admin/campus` | admin | Analytics, Accounts, Categories and locations |
| `/403`, `*` | any | Forbidden, Not found |
| `/_design`, `/_design/issue` | dev only | Design proposal (P1-08): component sheet and the static Issue detail mockup. Registered only when `import.meta.env.DEV` is true, so it never ships in a production build. |

URLs use the human code (`CF-2026-0142`). Filter state on list pages lives **in the URL query string**, so links are shareable and Back works.

### 13.1 Page specifications

**Login** (one page per role since D-027; the points below apply to each)
- Split editorial layout: the left side has the CampusFix wordmark, the institution name and a short line ("Report clearly. Resolve quickly."). The right side has the form.
- The identifier field accepts a 13-digit roll number **or** `CRD-/STF-/ADM-###`. Validate the format before submitting. Show/hide password toggle.
- Wrong credentials: one generic message ("ID or password is incorrect"), never a hint about which one was wrong.
- Demo accounts helper (§8.1) when demo mode is on.

**Student dashboard**
- Greeting with first name and the date.
- A row of 4 counts: Open, Needs your action (RESOLVED awaiting confirmation), Overdue, Closed this month.
- **"Needs your attention"** list: overdue issues, escalation-eligible issues and resolved issues awaiting confirmation, each with a one-line reason.
- Recent activity (the last 5 events across own issues).
- A primary call-to-action, "Report an issue", always visible.
- "Around campus": 5 recent public issues in blocks the student uses (their hostel or section's blocks), with "Me too".

**Report an issue**
- A single page with clear numbered sections: 1 What, 2 Where, 3 Details, 4 Photos, 5 Review.
- Cascading location picker. The duplicate panel (§7.5) appears after category and room are chosen.
- Submit shows a pending state, then a **success screen** with the issue code, the next step ("A coordinator will verify this within 24 h") and links to the issue and to My complaints.
- If the student leaves with unsaved changes, confirm before leaving.

**My complaints**
- Tabs: Open · Needs action · Closed (includes `CLOSED`, `REJECTED`, `WITHDRAWN`) · All.
- Filters: category, block, status. Search by title or code. Sort by newest, deadline or priority.
- Desktop: a dense, well-designed **table** (code, title, location, status, priority, deadline, last update). Mobile: a **card list**. Same data.
- Pagination at 20 per page.

**Issue detail** (the most important page; make it excellent)
- Header: code (mono), title, status badge, priority mark, deadline state.
- Left column: photo gallery (click to enlarge in a dialog), description, location, category, "Me too" count, assignee (name and trade).
- Right column (stacks below on mobile): **Status timeline** and **Actions panel**.
- Timeline: vertical. Each event shows an icon, a label, the actor, a note and a timestamp (mono, absolute, with relative time on hover/focus). Future happy-path steps appear as hollow, muted markers, so the student can see what comes next.
- Actions panel: shows only what `getAvailableActions()` returns, for example Edit / Withdraw (REPORTED), Escalate (eligible), Yes it's fixed / Not fixed (RESOLVED), Comment.
- Escalation panel per §6.4.
- Comments thread below the timeline.

**Coordinator dashboard** (Phase 1b)
- Counts: Awaiting verification (with how many are past 24 h), Overdue, Escalated (unacknowledged), Resolved today.
- **Escalated** list at the top, level-2 items first.
- Workload by category (a simple horizontal bar made with CSS, since there is no chart library until Phase 4).
- Staff load table: open assignments per staff member.

**Coordinator queue and detail** (Phase 1b)
- Queue with saved filter tabs: Awaiting verification · Overdue · Escalated · Assigned · All. Bulk selection is **not** required.
- Detail page adds forms for Verify (priority picker, which shows the computed deadline), Reject (reason, duplicate search), Assign (staff select with each person's load), Start, Resolve, and Acknowledge escalation.

**Notifications**: a list grouped by day, unread items marked, "Mark all as read". The bell in the top bar shows the unread count.

---

## 14. Design system and art direction

### 14.1 Direction: "Campus Gazette"

The look combines the calm authority of a well-designed **university website or campus newspaper** with the density and clarity of a **professional maintenance-management tool**. Think printed notice board meets operations desk: serif headlines, hairline rules, a warm paper background, crisp tables and honest status markers.

**Avoid (hard rule):** gradient backgrounds, glassmorphism or blur panels, big rounded "bubbly" cards, pill buttons everywhere, neon accents, emoji in UI, generic AI hero illustrations, decorative blobs, bouncing animations, and the "four identical stat cards + chart + table" SaaS template.

**Aim for:** strong typographic hierarchy, generous but disciplined whitespace, 1 px rules to separate content (like newspaper columns), one confident accent colour, information density where it helps (tables, timelines) and calm everywhere else.

> **Updated by D-026 and D-033:** round panels, one accent colour per role, the warm "Dusk" palette, a dark sidebar, pill buttons, one sunrise glow on the start and login pages, and rising titles. Where this section and those decisions differ, the decisions win. The current colours are in `client/src/styles/theme.css`.

> At the start of Phase 1, the agent must present this direction as a short proposal, including a token sheet and one sample screen (the Issue detail page), and **wait for the owner's approval** before building the other pages. The owner may adjust it. Record the final tokens in `docs/DECISIONS.md`.

### 14.2 Colour tokens (starting point)

| Token | Value | Use |
|---|---|---|
| `paper` | `#F7F5F0` | App background |
| `surface` | `#FFFFFF` | Tables, form panels |
| `surface-2` | `#EFEBE3` | Sidebar, subtle panels |
| `rule` | `#DAD4C8` | Borders, dividers |
| `ink` | `#1C1B19` | Primary text |
| `ink-2` | `#4A4740` | Secondary text |
| `ink-3` | `#7A766D` | Muted text, placeholders (decorative or large text only) |
| `accent` | `#1E4D3B` | Brand, primary buttons, focus rings, links. Changes with the role (D-026): student `#A34A24`, coordinator `#3D5670`, staff `#5A6126`, admin `#7B3549` (D-033) |
| `accent-ink` | `#FFFFFF` | Text on the accent colour |
| `danger` | `#B3261E` | Overdue, destructive actions, errors |
| `warning` | `#9A5B00` | Due soon, cautions |

**Status colours** are muted, used as a small square marker plus text, never as a big filled block:

| Status | Marker | Label style |
|---|---|---|
| Reported | `#5B6472` slate | Square outline |
| Verified | `#3F4E8C` indigo | Filled square |
| Assigned | `#2F6F73` teal | Filled square |
| In progress | `#9A5B00` amber | Half-filled square |
| Resolved | `#4F7A28` leaf | Check mark |
| Closed | `#7A766D` grey | Check mark, muted text |
| Rejected / Withdrawn | `#7A766D` grey | Strike glyph, muted text |

**Priority** is shown as a 4-tick bar mark (▮▮▯▯), with the label beside it: Low (1), Medium (2), High (3), Critical (4, ticks in `danger`).

All text and colour combinations must meet **WCAG AA** (4.5:1 for body text, 3:1 for large text and UI marks).

> Known issue: `ink-3` (`#7A766D`) on `paper` measures about 4.2:1, below 4.5:1. Use it only for large text, placeholders and decorative marks. The muted labels for Closed, Rejected and Withdrawn use `ink-2` text next to the grey marker. The P1-08 token sheet must show the measured ratio of every text and background pair, and fix any pair that fails before the owner sees it.

### 14.3 Typography

| Role | Font | Notes |
|---|---|---|
| Display and headings | **Fraunces** (variable; set `opsz` for large sizes) or **Newsreader** | Page titles, issue titles, numbers in counts |
| UI and body | **Public Sans** | Forms, tables, body text. Institutional and very legible. |
| Data | **IBM Plex Mono** | Issue codes, roll numbers, timestamps |

Scale (rem): `0.75 · 0.875 · 1 · 1.125 · 1.375 · 1.75 · 2.25 · 3`. Body text is 1 rem with a line-height of 1.55. Headings use a line-height of 1.15 with slight negative tracking. Small-caps (`font-variant-caps: all-small-caps`, letter-spacing 0.04em) are used for section labels and table headers.

### 14.4 Spacing, layout and shape

- Spacing uses a **4 px base**, with the scale `4, 8, 12, 16, 24, 32, 48, 64, 96`.
- **Border radius (D-026):** 7 px for small marks, 11 px for inputs and buttons, 18 px for panels and dialogs. Badges and avatars are fully round.
- **Borders and soft shadows (D-026).** Panels have a 1 px `rule` border and a faint warm shadow. Popovers and dialogs use a stronger one. All shadows are tokens in `theme.css`.
- **Layout:** the content maximum width is 1200 px. The desktop sidebar is 240 px. The content area uses a 12-column grid with 24 px gutters.

### 14.5 Responsive rules

| Breakpoint | Layout |
|---|---|
| `< 640` (mobile) | Top bar + **bottom navigation** (Home, Report, Complaints, Alerts). Tables become cards. Detail columns stack, with Actions shown first. |
| `640–1023` (tablet) | Collapsible sidebar (icon rail). Two columns only where they fit. |
| `≥ 1024` (desktop) | Full sidebar, two-column detail page, full tables. |

Test at **360, 390, 768, 1024, 1280 and 1440** px widths. Touch targets must be at least 44 × 44 px. There must be no horizontal scrolling except inside tables that are deliberately scrollable.

### 14.6 Components (build once, reuse everywhere)

`Button` (primary, secondary, ghost, danger; sizes sm and md; loading state) · `Input` · `Textarea` (with counter) · `Select` · `SegmentedControl` · `Checkbox` · `FileDrop` · `FormField` (label, hint, error) · `Badge` · `StatusBadge` · `PriorityMark` · `DeadlineMeter` · `Card` · `Table` · `Tabs` · `Dialog` · `Toast` · `EmptyState` · `Skeleton` · `Avatar` · `PageHeader` · `Sidebar` · `MobileNav` · `IssueRow` · `IssueCard` · `IssueTimeline` · `EscalationPanel` · `LocationPicker` · `PhotoGallery`.

Each component has a single responsibility, receives its data through props, and uses tokens. **No hard-coded hex values outside `theme.css`.**

### 14.7 Motion

- Relaxed by D-017: GSAP and Lenis may drive richer motion on any page (letter-roll hover text, lines traced around buttons, pen-drawn underlines, staggered reveals, page transitions). Prefer `transform` and `opacity` for performance.
- Keyboard focus gets the same effect as hover. Motion never hides content or delays an action.
- Respect `prefers-reduced-motion: reduce` by disabling non-essential motion.

### 14.8 Accessibility

- Semantic HTML first: `<button>` for actions, `<a>` for navigation, real `<table>` for tables, `<label>` for every input.
- Visible focus ring: 2 px `accent` outline with a 2 px offset.
- Dialogs trap focus, close on Esc and return focus to the element that opened them.
- Form errors are linked with `aria-describedby`. Toasts use `role="status"`.
- The whole student flow must be usable with the keyboard alone.

### 14.9 Voice and copy

Plain, respectful and institutional. Write "Report an issue", "Awaiting verification", "Overdue by 2 days". Never write "Oops!", "Yay!" or "Whoops, something broke". Errors say what happened and what to do next.

---

## 15. Coding standards

- Use function components and hooks. One component per file. File names in `PascalCase.jsx` for components and `camelCase.js` for everything else.
- Import with the `@/` alias for `src/`.
- **Business logic lives in `domain/`** (pure functions, no React, no axios), with unit tests.
- **Data fetching lives in hooks** using react-query. Pages compose hooks and components.
- Keep components under ~200 lines. Split them when they grow.
- Constants such as statuses, priorities and SLA windows live in `domain/constants.js`. **Never repeat a magic string.**
- Never leave `console.log` in a commit. ESLint must pass with zero warnings.
- Comment the *why*, not the *what*.

### 15.1 Required unit tests (Phase 1)

`domain/lifecycle.test.js`, `domain/sla.test.js` and `domain/escalation.test.js` must cover:

- Every allowed transition in §4.2, plus a few illegal ones.
- Every deadline state in §5.2, including boundary values (exactly 25 %, exactly at the deadline).
- Every eligibility condition in §6.1, including the 48 h per chance, writing to the admin and who may read it, and the correct `availableAt`.
- Mock-data guarantees in §8.2 (a test that the generator produces the required minimums).

Use a fixed "now" in tests (`vi.setSystemTime`).

---

## 16. Verification checklist (Definition of Done)

A task is done only when **all** of these are true:

1. `npm run lint` passes with 0 errors and 0 warnings.
2. `npm run test` passes.
3. `npm run build` succeeds.
4. The dev server (`npm run dev`) starts, and the changed pages load with **no console errors or warnings**.
5. Each changed page was checked at **390 px, 768 px and 1280 px**.
6. Loading, empty, error and success states were checked. To check the error state, temporarily force the mock to fail, or use `?mockError=1` on the URL if implemented.
7. The keyboard path works for the changed flow.
8. No hard-coded colours or magic strings were introduced.
9. The item is ticked `[x]` in the §19 checklist and `docs/HANDOFF.md` is updated (§18).
10. Committed per §17.

Checks 4–7 apply only when the item changes UI. For a logic-only or docs-only item (for example P1-02 to P1-07), they do not apply; write `manual n/a` in the commit's Checks line.

If the agent can take screenshots (browser tools), save them to `docs/screenshots/phase-1/<page>-<width>.png`. If it has no browser tool, it says so in `docs/HANDOFF.md` and asks the owner to do the visual check.

---

## 17. Auto-Commit Rule

After completing a feature **and** passing every check in §16, the agent **commits automatically**. It does not wait to be asked.

1. **Only commit when checks pass.** If any check fails, do not commit. Fix the problem, or report it to the owner with the exact error.
2. **One logical change per commit.** A design-token setup and a login page are two commits.
3. **Review before staging.** Run `git status` and `git diff`, then stage only files related to the task (`git add <paths>`). Never stage files you did not touch.
4. **Message format** follows Conventional Commits:
   ```
   <type>(<scope>): <summary in imperative, ≤ 72 chars>

   <what changed and why, 1–5 lines>

   Checks: lint ✓ test ✓ build ✓ manual(390/768/1280) ✓
   Agent: <agent name, e.g. Claude Code, Gemini CLI or Codex>
   ```
   For an item with no UI, write `manual n/a` instead of `manual(390/768/1280) ✓` (see §16).
   Types: `feat`, `fix`, `style`, `refactor`, `test`, `docs`, `chore`. Scopes: `design-system`, `auth`, `student`, `coordinator`, `domain`, `mocks`, `layout`, `docs`.
   Example: `feat(student): add report issue form with mandatory photo upload`
5. **Never:** commit `.env`, `node_modules/`, `dist/`, uploads or secrets. Never `push --force`, `rebase`, `reset --hard`, or `commit --amend` on someone else's commit. Never change git config.
5a. **Push after every commit** (D-011): `git push origin <current branch>` (the first push uses `git push -u origin master`). If the push fails, do not force it: report the exact error to the owner and write it in `HANDOFF.md`.
5b. **Show the owner:** after pushing, make sure the dev server is running (`npm run dev` in `client/`) and give the owner the URL, http://localhost:5173, plus the route that changed, so they can test it themselves.
6. **Branching:** work on the repository's current branch (`master` at the time of writing). Do not create, rename or switch branches unless the owner sets them up. If branches are used, name them `feat/<scope>-<short-name>`.
7. After committing, print the commit hash and summary in the final message to the owner.
8. **Commit hash in the checklist.** A commit cannot contain its own hash. Tick the item `[x]` in the commit that finishes it, then write that commit's short hash at the end of the line in the **next** commit (normally the first commit of the next item). An item that is ticked but has no hash yet is still done.

---

## 18. Working rules for any agent

These rules are the same whichever agent is running (Claude Code, Gemini CLI or any other). Agents may change at any moment, for example when one runs out of usage, so **every session must leave the project in a state the next agent can pick up without asking anyone**.

### 18.1 One agent at a time

Only one agent works on the repository at a time. Do not start an agent while another one is still running.

### 18.2 Picking up where the last agent stopped

A session can end suddenly (usage limit, closed terminal, crash). At the start of every session:

1. Read `docs/HANDOFF.md` and find the item marked 🔄 in the [§19 checklist](#19-progress-checklist-phase-plan).
2. Run `git status` and `git log -5 --oneline`.
3. **If there are uncommitted changes:**
   - Read them with `git diff` and compare them with what `HANDOFF.md` says was in progress.
   - If they belong to the 🔄 item, **continue that item**. Do not start over and do not throw the work away.
   - Run the §16 checks on what is there before building on it, and fix anything broken first.
   - If the changes do not match the handoff note, or you cannot tell what they are for, **stop and ask the owner**.
4. **If the tree is clean**, continue the 🔄 item, or start the first unticked `[ ]` item.

### 18.3 Keep `docs/HANDOFF.md` up to date

Overwrite this file **after every meaningful step**, not only at the end, because the session may stop without warning. It always describes the current moment:

```md
# Handoff
Updated: 2026-12-22 14:30 IST · Agent: <name>

Working on: P1-18 Report issue form
Done so far: form layout, category + cascading location picker, zod schema wired.
Not done yet: photo upload (FileDrop + downscale), duplicate panel, success screen.
Uncommitted files: client/src/pages/student/ReportIssuePage.jsx, client/src/components/issue/LocationPicker.jsx
Checks last run: lint ✓ test ✓ build ✗ (unused import in LocationPicker, line 12)
Next step: fix the build error, then build FileDrop.
Watch out: Select must stay a native <select> (decision D-003).
```

### 18.4 How the checklist works

The [§19 checklist](#19-progress-checklist-phase-plan) is the project's progress record. The owner can open this README and see exactly what is done.

| Mark | Meaning | When to set it |
|---|---|---|
| `- [ ]` | Not started | Default |
| `- [ ] 🔄` | In progress | When you **start** an item. Only one item may be 🔄 at a time. |
| `- [x]` … `(abc1234)` | Done | Only when **every §16 check passes**. Add the short commit hash at the end of the line in the next commit ([§17](#17-auto-commit-rule), rule 8). |
| `- [ ] ⛔` … `(reason)` | Blocked | When you cannot continue without the owner. Give a one-line reason and ask the owner. |

Rules:

- **Tick an item in the same commit as the work that finishes it.**
- Never tick an item that is only partly done. Leave it 🔄 and describe what is left in `HANDOFF.md`.
- Never tick an item you have not verified yourself, even if a previous session said it was done.
- If an item turns out to be bigger than expected, add indented sub-items under it and tick them one by one. The parent is ticked when all of its sub-items are.
- The indented *Done when* line under each item is its acceptance criteria, not a sub-item. Tick the item only when everything on that line is true **and** §16 passes.
- Do not delete, rename or reorder items. If new work is needed, add it under **"Added during work"** at the end of that phase with a one-line reason.
- When every item in a phase is ticked, tell the owner and wait for approval before starting the next phase.

### 18.5 Commit small and often

Commit every time a checklist item (or sub-item) is done and its checks pass, following §17. Small commits mean a sudden stop loses very little work.

### 18.6 Decisions (`docs/DECISIONS.md`, append-only)

```md
## D-004 · 2026-12-22 · Accent colour changed to #1E4D3B
Context: owner felt oxblood looked too "warning-like" next to overdue red.
Decision: forest green accent. Approved by owner.
```

An agent may **propose** a decision but may not mark it approved. Only the owner approves. Read this file at the start of every session, because earlier decisions overrule the defaults in this README.

### 18.7 General tool notes

- Use only the npm scripts in `client/package.json`. Do not invent other commands.
- If the agent can open a browser or take screenshots, use that for the §16 visual checks and save the screenshots to `docs/screenshots/`.
- Do not run any agent in an "auto-approve everything" mode for git operations.

### 18.8 Switching agents mid-work (usage limits)

The owner switches agents when one runs out of usage (for example from Claude Code to Gemini CLI). Work as if you can be stopped at any moment.

- Keep work in small committed steps. Never leave a half-written file without a `HANDOFF.md` line explaining it.
- `HANDOFF.md` must always answer: which item, what is done, what is left, which files are uncommitted, the result of the last checks, the exact next step, and any trap to watch out for.
- The next agent does not see your chat. Everything it needs must be in this README, `docs/DECISIONS.md`, `docs/HANDOFF.md` and git.
- Do not rely on your tool's memory, chat history or plugin state. If something matters, write it in `HANDOFF.md`, or propose it for `DECISIONS.md`.
- The owner's answers to questions in chat are decisions: record each one in `docs/DECISIONS.md` straight away, with the date and the owner's words.

### 18.9 Tool-specific features

- Plugins, skills, slash commands, MCP servers, extensions and hooks differ from tool to tool. **None of them is required.** Everything in this README can be done with a shell, an editor, npm and a browser.
- Use them only to do the current item better (looking up current library docs, test-first workflow, code review, browser screenshots, accessibility audits). They never override this README (see the quick start's priority order).
- If a hook in your tool asks for confirmation or for facts before an edit, answer briefly and accurately, then continue.
- Do not use features that build many items at once, run unattended loops, or send the code to another model provider.
- For browser checks, use whatever you have (a DevTools or Playwright tool, or a screenshot tool). If you have none, write that in `HANDOFF.md` and ask the owner to check by hand.

---

## 19. Progress checklist (phase plan)

Work from top to bottom. Mark items as described in [§18.4](#184-how-the-checklist-works).

### Phase 1: Frontend design and prototype ✅

**1a. Foundation**

- [x] P1-01 Scaffold `client/`: Vite, React, Tailwind v4, React Router, react-query, ESLint, Prettier, Vitest, `@/` alias, `.env.example`, `.gitignore`. (8ad736d)
  - *Done when:* `npm run dev`, `build`, `preview`, `lint`, `test` and `format` all work inside `client/`; `package.json` holds only §9.1 packages; Tailwind reads its tokens from `src/styles/theme.css`; the `@/` alias works in the app and in tests; `.env.example` has every §9.3 variable; `.gitignore` covers `node_modules/`, `dist/`, `.env` and `*.local`.
- [x] P1-02 Create `CLAUDE.md`, `GEMINI.md`, `AGENTS.md` (§10.1), `docs/HANDOFF.md` and `docs/DECISIONS.md`. (ee07f4a)
  - *Done when:* the three pointer files contain exactly the §10.1 text; `DECISIONS.md` uses the §18.6 format and records every decision the owner has approved so far; `HANDOFF.md` follows the §18.3 template.
- [x] P1-03 Domain constants: statuses, priorities, SLA windows, categories (`domain/constants.js`). (ec3081a)
  - *Done when:* one place defines the statuses and the terminal set, roles, priorities, SLA windows, the 24 h verification window, the 72 h confirm/reopen window, the reopen cap (2), the escalation level cap (2) and 24 h cooldown, minimum note and reason lengths, and categories with their coordinator and icon. No other file repeats these strings or numbers.
- [x] P1-04 Lifecycle rules + tests (`domain/lifecycle.js`, §4.2). (a0b1d39)
  - *Done when:* `canTransition` and `getAvailableActions` follow §4.2 and the §3.1 matrix; tests cover every allowed row, several illegal ones (refused with `INVALID_TRANSITION`), the reopen window and the reopen cap, all with a fixed `now`.
- [x] P1-05 SLA and deadline states + tests (`domain/sla.js`, §5). (83fbaa7)
  - *Done when:* deadlines are computed from `verifiedAt` and the priority; all five states work for both clocks (verification and resolution); tests include exactly 25 % remaining and exactly at the deadline; labels match §5.2 ("Overdue by 2 d 4 h").
- [x] P1-06 Escalation eligibility + tests (`domain/escalation.js`, §6). (e85158d)
  - *Done when:* `getEscalationEligibility` returns `{ eligible, reasons[], availableAt }` for every §6.1 condition; tests cover both triggers, the 24 h cooldown, the level-2 cap, a non-reporter viewer, terminal statuses and the correct `availableAt`.
- [x] P1-07 Zod schemas + formatting helpers (`domain/schemas.js`, `domain/format.js`). (a08a799)
  - *Done when:* schemas exist for the §7.1 report form, login identifiers (§13.1) and every transition, escalation, acknowledgement and comment input, with the README's length limits; `format.js` gives IST absolute and relative times (§5.3), issue codes and location labels; both have tests.
- [x] P1-08 **Visual direction proposal**: token sheet, type specimen, buttons, form controls, status badges, priority marks, sidebar and one static Issue detail page. → **Stop and wait for the owner's approval.** (52bad33)
  - *Done when:* the dev-only `/_design` route (§13) shows the colour tokens with measured contrast ratios (all AA), a type specimen of the §14.3 scale, every Button variant and state (focus, disabled, loading), the form controls, StatusBadge × 8, PriorityMark × 4, DeadlineMeter × 5, the sidebar, top bar and mobile bottom nav; `/_design/issue` shows a static Issue detail page (§13.1) built from demo issue #4 (§8.3), with past events and hollow future steps; screenshots at 390, 768 and 1280 px are in `docs/screenshots/phase-1/`; the item is marked 🔄 and the owner has been asked. It is ticked only after the owner approves and the approval is in `DECISIONS.md`.
  - Components and tokens built here are first drafts in their final folders. P1-09 to P1-11 finish them; do not rebuild them from scratch.
- [x] P1-09 Design tokens in `theme.css` and fonts (self-hosted). (a8fba30)
  - *Done when:* the approved tokens are final in `theme.css`; fonts load from `@fontsource` packages; no hex value appears outside `theme.css`.
- [x] P1-10 Base UI components from §14.6 (Button, inputs, FormField, Badge, Card, Table, Tabs, Dialog, Toast, EmptyState, Skeleton, FileDrop). (3b045c8)
  - *Done when:* each component exists, uses only tokens, works with the keyboard, meets §14.8, and is shown on `/_design`.
- [x] P1-11 Issue components: StatusBadge, PriorityMark, DeadlineMeter, IssueRow, IssueCard, IssueTimeline, EscalationPanel, LocationPicker, PhotoGallery. (dac1dc6)
  - *Done when:* each component gets its rules only from `domain/` (deadline state from `sla.js`, eligibility from `escalation.js`); IssueTimeline shows hollow future steps; all are shown on `/_design`.
- [x] P1-12 Seed data generators (§8): locations, categories, 85 students, coordinators, staff, admin, about 60 issues, the curated demo student + a test for the §8.2 minimums. (01fa55a)
  - *Done when:* the same seed always gives the same data; a test proves every §8.2 minimum and the exact seven §8.3 issues; no placeholder text and no repeated descriptions.
- [x] P1-13 Mock layer: `db.js` with localStorage, axios mock adapter, handlers for the §12 endpoints, latency, auth and permission checks. (e86826f)
  - *Done when:* every §12.1 endpoint answers with the §12 envelope and real status codes; illegal actions are refused by the mock itself; validation returns 422 with field errors; data survives a reload under `campusfix:mockdb:v1`; "Reset demo data" regenerates it.
- [x] P1-14 Services (`services/api/*`) and react-query hooks. (c221626)
  - *Done when:* services return plain data and throw `ApiError`; each resource has hooks; no component imports from `mocks/`.

**1b. Student experience**

- [x] P1-15 Login page, auth flow, role redirect, protected routes, demo accounts helper. (c28de95)
  - *Done when:* the page matches §13.1 (one generic error message, identifier format check, show/hide password); each role lands on its own home; wrong roles get `/403`; the demo helper appears only when `VITE_DEMO_MODE=true`.
- [x] P1-16 App shell: sidebar, top bar, mobile bottom nav, notifications bell, "Reset demo data". (2a381bb)
  - *Done when:* the layout follows the §14.5 breakpoints; the bell shows the unread count; "Reset demo data" appears only in demo mode.
- [x] P1-17 Student dashboard. (5aecec5)
  - *Done when:* every block in the §13.1 student dashboard spec is present, with loading, empty and error states.
- [x] P1-18 Report issue form: validation, mandatory photos, cascading location, duplicate panel and "Me too", success screen. (64b34eb)
  - *Done when:* every §7 rule holds (fields, photo rules and downscaling, duplicate panel, the 5-open-reports limit), the first invalid field gets focus, unsaved changes are confirmed before leaving, and the success screen matches §13.1.
- [x] P1-19 My complaints: tabs, filters in the URL, table on desktop and cards on mobile, pagination. (b134a5e)
  - *Done when:* tabs, filters, search and sort match §13.1 and live in the URL; Back restores them; 20 per page.
- [x] P1-20 Issue detail: gallery, details, timeline, actions panel, comments. (e5fae8e)
  - *Done when:* the page matches §13.1; the actions panel shows only what `getAvailableActions()` returns; other students' issues hide the reporter (§3.1).
- [x] P1-21 Escalation flow, plus confirm-fix and reopen flows. (f2fd0f3)
  - *Done when:* the escalation dialog, the muted "available on" line, "Yes, it's fixed" and "Not fixed" follow §4.2 and §6; every action adds a timeline event.
- [x] P1-22 Notifications page. (f90e0e7)
  - *Done when:* notifications are grouped by day, unread items are marked, "Mark all as read" works, and the bell count updates.
- [x] P1-23 Not found and Forbidden pages. (c28de95)
  - *Done when:* both pages explain what happened in the §14.9 voice and offer a way back.

**1c. Coordinator experience**

- [x] P1-24 Coordinator dashboard. (d218d60)
  - *Done when:* counts, the escalated list (level 2 first), the CSS workload bars and the staff load table match §13.1.
- [x] P1-25 Coordinator issue queue. (c4d39c4)
  - *Done when:* the five saved filter tabs from §13.1 work, filters live in the URL, and the coordinator sees only their own categories.
- [x] P1-26 Coordinator issue detail: verify, reject, assign, start, resolve, acknowledge escalation. (adb7a56)
  - *Done when:* each form follows §4.2 and §6.3 (the priority picker shows the computed deadline, the assign list shows each person's load), and the student sees each change on their timeline.

**1d. Phase 1 sign-off**

- [x] P1-27 Full walkthrough: log in as `2599900000001`, see every state in §8.3, report a new issue with a photo, verify and assign it as the coordinator, then see the updated timeline as the student. (3185487)
- [x] P1-28 Responsive pass at 360, 390, 768, 1024, 1280 and 1440 px, with screenshots in `docs/screenshots/phase-1/`. (364f34c)
- [x] P1-29 Keyboard-only pass of the student flow and a contrast check. (bab0b85)
- [x] P1-30 Owner approves Phase 1.

**Added during work**

- [x] P1-27a Browser walkthrough of P1-27 by hand (reason: P1-27 was ticked from an automated test only; see docs/reviews/2026-12-22-review-p1-11-to-p1-27.md). (364f34c)
- [x] P1-27b Review fixes after the agent switch: phone and tablet overflow, empty-state text, queue table, search history, wording, Prettier. (5a7db00)

### Phase 2: Backend

Run as one continuous pass (D-020): items in order, one commit each, a reviewer and tester subagent after each item.

- [x] P2-01 Express app setup: structure, helmet, CORS, rate limiting, error handler. (8798b82)
- [x] P2-02 Prisma schema (§20), first migration, seed script that reuses the Phase 1 generators. (0a95e67)
- [x] P2-03 Auth: login, me, logout, bcrypt, JWT in an httpOnly cookie. (ea46063)
- [x] P2-04 Categories and locations endpoints. (d452cab)
- [x] P2-05 Issues: list, detail, create with Multer photo upload, edit. (1029a4c)
- [x] P2-06 Transitions endpoint using the shared lifecycle rules. (1dbf4db)
- [x] P2-07 Escalations, comments, "Me too". (28347f6)
- [x] P2-08 Notifications and dashboards. (0ffef1d)
- [x] P2-09 API tests with Vitest + Supertest. (5462c06)
- [x] P2-10 Owner approves Phase 2. (D-032)

### Phase 3: Integration

- [x] P3-01 Set `VITE_USE_MOCK=false` and fix contract mismatches in services or the server, not in components. (9f79167)
- [x] P3-02 Auto-close job and deadline notifications. (ab243ae)
- [x] P3-03 Full walkthrough against the real backend. (e217a68)
- [x] P3-04 Owner approves Phase 3. (D-032)

### Phase 4: Staff, admin and analytics

- [x] P4-01 Staff work list and status updates. (a9fb8d8)
- [x] P4-02 Admin: users, categories, locations. (a9fb8d8)
- [x] P4-03 Analytics with Recharts: open vs resolved, category and location trends, average resolution time, SLA compliance. (a9fb8d8)
- [x] P4-04 CSV export. (4aef0bc)
- [x] P4-05 Owner approves Phase 4. (D-032)

### Phase 5: Deployment and polish ← **current**

- [ ] ⛔ P5-01 Deploy: Vercel (client), Render/Railway (server), Neon (database), Cloudinary (photos). (not needed now: the demo runs locally, D-026; setup is ready in docs/DEPLOYMENT.md)
- [x] P5-02 Lighthouse ≥ 90 for accessibility and best practices. (63d114d)
- [x] P5-03 Demo script and final screenshots for the report. (63d114d)
- [x] P5-04 Owner approves the final version. (D-032)

**Added during work**

- [x] P5-05 Rounder look, smoother motion, one colour per role, cursor circle (D-026; owner asked for it).
- [x] P5-06 Alerts for the matching trade, live on open pages (D-026; owner asked for it).
- [x] P5-07 Own login page and own home page for every role (D-027; owner asked for it).
- [x] P5-08 Two chances for the coordinator, written applications to the admin, coordinator requests and a review of each fix (D-028; owner asked for it).
- [x] P5-09 "Dusk" palette and rising motion, inspired by two sites the owner chose (D-033; owner asked for it).

### Future scope (do not build unless the owner asks)

Faculty reporters, QR code per room for one-tap reporting, campus map view, email / WhatsApp notifications, PWA, preventive maintenance schedules, AI-suggested category / priority and duplicate detection, ERP integration.

---

## 20. Phase 2 preview: database schema

Kept here so Phase 1 data shapes match. **Do not create this in Phase 1.**

```prisma
enum Role        { STUDENT COORDINATOR STAFF ADMIN }
enum IssueStatus { REPORTED VERIFIED ASSIGNED IN_PROGRESS RESOLVED CLOSED REJECTED WITHDRAWN }
enum Priority    { LOW MEDIUM HIGH CRITICAL }
enum RejectReason{ DUPLICATE INVALID OUT_OF_SCOPE }

model User {
  id         String   @id @default(cuid())
  role       Role
  identifier String   @unique          // roll number or staff ID
  name       String
  email      String   @unique
  password   String                    // bcrypt hash
  section    String?
  hostelRoom String?
  trade      String?                   // staff only
  createdAt  DateTime @default(now())
  reported   Issue[]  @relation("reporter")
  assigned   Issue[]  @relation("assignee")
  categories Category[]                // coordinator domains
}

model Category { id String @id; name String; icon String; coordinators User[]; issues Issue[] }
model Block    { id String @id; code String @unique; name String; floors Floor[] }
model Floor    { id String @id; label String; blockId String; block Block @relation(fields:[blockId], references:[id]); rooms Room[] }
model Room     { id String @id; code String @unique; name String; floorId String; floor Floor @relation(fields:[floorId], references:[id]); issues Issue[] }

model Issue {
  id                   String      @id @default(cuid())
  code                 String      @unique
  title                String
  description          String
  categoryId           String
  roomId               String
  locationDetail       String?
  urgency              Priority
  priority             Priority?
  status               IssueStatus @default(REPORTED)
  reporterId           String
  assigneeId           String?
  reportedAt           DateTime    @default(now())
  verifiedAt           DateTime?
  assignedAt           DateTime?
  startedAt            DateTime?
  resolvedAt           DateTime?
  closedAt             DateTime?
  verificationDeadline DateTime
  resolutionDeadline   DateTime?
  escalationLevel      Int         @default(0)
  lastEscalatedAt      DateTime?
  reopenCount          Int         @default(0)
  duplicateOfId        String?
  rejectReason         RejectReason?
  // relations: category, room, reporter, assignee, photos, events, comments, escalations, affected
  @@index([status, categoryId])
  @@index([reporterId])
  @@index([resolutionDeadline])
}

model IssuePhoto    { id String @id @default(cuid()); issueId String; url String; kind String; createdAt DateTime @default(now()) }
model IssueEvent    { id String @id @default(cuid()); issueId String; type String; fromStatus IssueStatus?; toStatus IssueStatus?; actorId String?; note String?; createdAt DateTime @default(now()) }
model Comment       { id String @id @default(cuid()); issueId String; authorId String; body String; createdAt DateTime @default(now()) }
model Escalation    { id String @id @default(cuid()); issueId String; level Int; reason String; createdAt DateTime @default(now()); ackById String?; ackNote String?; ackAt DateTime? }
model AffectedUser  { issueId String; userId String; createdAt DateTime @default(now()); @@id([issueId, userId]) }
model Notification  { id String @id @default(cuid()); userId String; type String; issueId String?; title String; body String; read Boolean @default(false); createdAt DateTime @default(now()) }
```

The deck's `assignments` and `issue_history` tables map to `Issue.assigneeId` plus `IssueEvent`. This is simpler, and history is still complete.

---

## 21. Known differences from the Review-1 slide deck

The owner should update the slides to match this README before the next review.

| Topic | Review-1 deck | This README (authoritative) | Why |
|---|---|---|---|
| Sign-up | Users self-register | **No self-registration.** 85 students are pre-seeded and log in with a roll number. | Matches how colleges issue accounts, and prevents fake users |
| Image | Optional | **Mandatory, 1–3 photos** | Stops vague or fake reports and helps verification |
| Statuses | 6 | 6 happy-path + `REJECTED`, `WITHDRAWN` | Real workflows need exits |
| Escalation and deadlines | Not mentioned | Defined (§5, §6) | Core to accountability |
| Roles | Students, Faculty, Maintenance Staff, Dept. Coordinators, Admins | Student, Coordinator, Staff, Admin. Faculty is future scope. | Scope control for one semester |
| API | `PATCH /status`, `POST /assign` | Single `POST /issues/:id/transitions` | One place to enforce the lifecycle rules |
| API | `POST /auth/register`, `GET /dashboard/stats`, `GET /reports/analytics` | No register route. Role dashboards: `/dashboard/student`, `/dashboard/coordinator`. Analytics endpoints arrive in Phase 4. | No self-registration; each role needs different numbers |
| Tables | `assignments`, `issue_history` | `Issue.assigneeId` + `IssueEvent` | Simpler, same information |
| Tech stack | Alternatives listed: Tailwind or Bootstrap, Axios or Fetch, Recharts or Chart.js, Zod or express-validator, Vercel or Netlify, Neon or Supabase | One choice each (§9): Tailwind, Axios, Recharts, Zod, Vercel, Neon | Fixed choices keep agents consistent and the viva simple |
| Search filters | Status, category, location, priority, **date**, **department** | Status, category, block, priority, deadline, escalated, text search. "Department" is covered by category (each category has one coordinator). Date-range filters come with Phase 4 analytics. | Fewer, clearer filters in Phase 1 |
| Optional AI | Suggested category and priority, duplicate warning (Python + scikit-learn or a Node classifier) | Future scope. Phase 1 has a rule-based duplicate warning (§7.5). | Keeps the core workflow the focus |
| Reports | Exportable records, "Monthly report as PDF" | CSV export in Phase 4 (P4-04). No PDF report. | Scope control |
| Slide 12 | Contains "Applications as CSV, Monthly report as PDF, Interview history, Success statistics" | — | Leftover from another template. **Remove it.** |
| Slides 12 and 16 | Two "Expected Outcomes" slides | — | Merge them into one |

---

## 22. Open questions for the owner

Agents: do not resolve these yourselves. Use the default shown until the owner answers, and note it in the log.

1. **Faculty as reporters?** Default: no (future scope).
2. **Institution name in the UI?** Default: "Demo Institute of Technology" via environment variable.
3. **Should students see public issues from all blocks, or only blocks relevant to them?** Default: all blocks in "Around campus" search; the dashboard shows relevant blocks only.
4. **Coordinator acting for staff in the demo?** Default: yes, until the Phase 4 staff UI exists.
5. **Accent colour and fonts.** Default: §14 tokens, confirmed at the step-3 approval.
6. **Branches?** Answered: the current branch (`master`), pushed to `origin` after every commit (D-001, D-011).
7. **Date-range filters on lists?** Default: none in Phase 1; they arrive with Phase 4 analytics.

---

## 23. Glossary

| Term | Meaning |
|---|---|
| **Issue / complaint** | One reported problem. The UI says "complaint" on student pages and "issue" elsewhere. |
| **Urgency** | The student's suggested level |
| **Priority** | The coordinator's final level. Sets the deadline. |
| **Verification window** | 24 h for a coordinator to verify or reject a report |
| **Resolution deadline** | `verifiedAt` + SLA window for the priority |
| **Overdue** | Past the deadline and not yet resolved |
| **Severity** | How many of the coordinator's chances are used up |
| **Escalation** | A reminder to the coordinator, an application to the admin, or a coordinator's request to the admin |
| **Me too** | Another student saying "this affects me as well" |
| **Mock layer** | The fake backend inside the browser used in Phase 1 |
| **Domain module** | Pure JS functions in `src/domain/` that hold all business rules |
| **SLA** | Service Level Agreement: the promised time to resolve |

---

*Last updated: 21 Dec 2026 (Review-1 deck merged, agent quick start and Done-when criteria added) · Phase 1 · Maintained by the owner. Agents may propose edits but may not change §3–§7 without approval.*
