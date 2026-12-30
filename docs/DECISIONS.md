# Decisions

Append-only record of decisions the owner approved (README §18.6). Earlier decisions here overrule the README's defaults. Agents may add entries marked **Proposed**, but only the owner approves them.

## D-001 · 2026-12-21 · Work on the current branch `master`
Context: README §17 said `main`, but the repository's only branch is `master`.
Decision: work on the current branch (`master`); do not create, rename or switch branches unless the owner sets them up. README §17 rule 6 updated. Approved by owner (answered "Go" to the Phase 1a plan).

## D-002 · 2026-12-21 · Checklist hash goes in the next commit
Context: §18.4 asked for the commit hash on the ticked line in the same commit, which is impossible (a commit cannot contain its own hash).
Decision: tick `[x]` in the commit that finishes the item; add that commit's short hash to the line in the next commit. README §17 rule 8 added. Approved by owner (answered "Go").

## D-003 · 2026-12-21 · `manual n/a` for items without UI
Context: §16 checks 4–7 (dev server, widths, states, keyboard) cannot apply to logic-only or docs-only items such as P1-02 to P1-07.
Decision: those checks are skipped for such items, and the commit's Checks line says `manual n/a`. README §16 and §17 updated. Approved by owner (answered "Go").

## D-004 · 2026-12-21 · `now` parameter on lifecycle functions
Context: the 72 h reopen window and escalation eligibility depend on time, and tests must use a fixed time, but §4.2 named `canTransition(issue, to, actor)` and `getAvailableActions(issue, actor)` without one.
Decision: both take an optional last argument `now = new Date()`; `getAvailableActions` includes Escalate by calling `getEscalationEligibility`. README §4.2 updated. Approved by owner (answered "Go").

## D-005 · 2026-12-21 · Variable font packages allowed
Context: §9.1 said "@fontsource packages", but Fraunces' optical-size axis (`opsz`, §14.3) is only in `@fontsource-variable/fraunces`.
Decision: `@fontsource-variable/*` packages are allowed where a variable axis is needed. README §9.1 updated. Approved by owner (answered "Go").

## D-006 · 2026-12-21 · P1-08 builds first drafts in final folders
Context: the P1-08 proposal needs tokens, fonts and components to render, which overlaps P1-09 to P1-11.
Decision: P1-08 builds first-draft tokens and components in their final folders, shown on a dev-only `/_design` route; P1-09 to P1-11 finish and harden them rather than rebuilding. README §10, §13 and §19 updated. Approved by owner (answered "Go").

## D-007 · 2026-12-21 · Muted status labels use `ink-2`
Context: `ink-3` (`#7A766D`) on `paper` measures about 4.2:1, below the 4.5:1 AA minimum for body text, and it was the label colour for Closed, Rejected and Withdrawn.
Decision: keep `#7A766D` for the grey markers; the label text uses `ink-2`. P1-08 measures every text and background pair and fixes any that fail. README §14.2 updated. Approved by owner (answered "Go").

## D-008 · 2026-12-21 · Heading font chosen at P1-08
Context: §14.3 allows Fraunces or Newsreader.
Decision: the P1-08 type specimen shows both side by side and recommends Fraunces; the owner picks at the P1-08 approval. Approved by owner (answered "Go").

## D-009 · 2026-12-21 · README merged with the Review-1 deck and made agent-neutral
Context: the owner asked to update the README from the Review-1 slide deck and make it usable by any agent (Claude Code now, Gemini CLI later).
Decision: added owner and course details, §2.4 goals and outcomes, more §21 differences, an agent quick start, §18.8 (switching agents), §18.9 (tool features) and *Done when* criteria for Phase 1 items. Approved by owner ("update the readme as you see fit using this ppt", 2026-12-21).

## D-010 · 2026-12-21 · Proposed: `@testing-library/dom` as a required peer
Context: `@testing-library/react` 16 (listed in §9.1) no longer bundles `@testing-library/dom`; it must be installed alongside it or tests cannot run.
Decision: **Proposed**, awaiting owner approval. Installed in P1-01 and listed in the §9.1 note on setup packages. If the owner declines, remove it and drop `@testing-library/react`, since it cannot work without it.

## D-011 · 2026-12-21 · Push every commit and show the owner the running site
Context: README §17 said agents never push and the owner pushes.
Decision: after every commit, push the current branch to `origin` (https://github.com/Shiv-007i/Campus-Complain.git); never force-push or rewrite history. Then make sure the dev server runs and give the owner the URL to test. README quick start, §1.2, §17 rules 5a–5b and §22 updated. Approved by owner ("always push the code to git and open the website so that i can see and test it for myself", 2026-12-21).

## D-012 · 2026-12-22 · Proposed: P1-08 token changes ("Campus Gazette")
Context: measured on `/_design`, `ink-3` (#7A766D) was 4.15:1 on paper and 3.81:1 on surface-2, below AA for text; README §14.2 asks P1-08 to fix any failing pair. Form-control borders in `rule` (#DAD4C8, 1.35:1) were too faint for a 3:1 UI mark.
Decision: **Proposed**, awaiting owner approval with P1-08. `ink-3` → #6B675E (5.17 paper, 5.63 surface, 4.74 surface-2). New `rule-strong` #8A857B for control borders and hollow timeline steps (≥ 3.09:1 everywhere); `rule` stays for dividers only. `@theme static` so every token reaches the page and `/_design` can measure it live. Motion tokens `animate-reveal` (180 ms) and `animate-enter` (160 ms). Heading face Fraunces (D-008), with Newsreader shown beside it on `/_design` for comparison.

## D-013 · 2026-12-22 · P1-08 visual direction approved
Context: the owner reviewed `/_design` and `/_design/issue` (commit 52bad33).
Decision: the "Campus Gazette" direction is approved, and with it the D-012 token changes (`ink-3` #6B675E, `rule-strong` #8A857B, `@theme static`, motion tokens) and Fraunces as the heading face (settles D-008; Newsreader is not used beyond the specimen). P1-09 to P1-11 finish the drafts. Approved by owner ("Approve design", 2026-12-22).

## D-014 · 2026-12-22 · Senior/implementer workflow through `docs/BRIEF.md`
Context: the owner wants Gemini (Antigravity) to do most of the coding to save Claude usage, with Claude Code reviewing like a senior developer.
Decision: Claude Code writes one round of work at a time in `docs/BRIEF.md` (tasks, allowed files, "done when"). The implementing agent does only that round, commits and pushes per §17, sets the brief to READY FOR REVIEW and stops. Claude Code reviews the diff and the pages in a browser, writes `docs/reviews/<date>-*.md`, fixes small things itself without rewriting the implementer's work, and writes the next round. One agent at a time (§18.1); the README and this file still win over the brief. Approved by owner ("you act as a senior developer to Gemini and tell him what he needs to do every iteration. You just watch over it", 2026-12-22).

## D-015 · 2026-12-22 · Staff and admin are kept out of the coordinator pages
Context: P1-15 let STAFF and ADMIN open `/coordinator` (review of P1-11 to P1-27, item 13).
Decision: `/coordinator` allows COORDINATOR only. Staff land on `/staff` and admin on `/admin`, each a placeholder home saying their screens arrive in Phase 4 (P4-01, P4-02). The mock API's permission checks are unchanged (§3.1 still lets an admin verify and assign through the API). Approved by owner ("admin and staff should not be allowed in the coordinator page. It should be different", 2026-12-22).

## D-016 · 2026-12-22 · Briefs for Gemini are written only when the owner asks
Context: follow-up to D-014.
Decision: Claude Code leads and implements for now. It updates `docs/BRIEF.md` for the implementing agent only when the owner says so; until then the brief stays ON HOLD. Approved by owner ("when I tell you, then update the file so that I can transfer the stuff to Gemini. For now, you just take the lead", 2026-12-22).

## D-017 · 2026-12-22 · Motion libraries allowed; motion rules relaxed for the design polish
Context: before P1-30 the owner asked to turn the UI into a "masterpiece": letter-roll hover text, a line traced around buttons on hover, pen-drawn underlines, and free use of GSAP, Locomotive or similar. Asked about the README limits, the owner answered: "fuck viva just go all in and update the file which says otherwise we are going all in", "Relax everywhere", and "Keep and polish" for the Campus Gazette direction (D-008 stays).
Decision: GSAP (with @gsap/react) and Lenis (smooth scroll) are allowed. README §9.1 and §14.7 are updated: motion may use any property and longer durations on any page, but `prefers-reduced-motion: reduce` still turns non-essential motion off, and keyboard focus must get the same effect as hover. Approved by owner.

## D-018 · 2026-12-22 · Motion toned down to a minimal level
Context: owner on the D-017 polish: "its good but it good so much performative … i like the minimilist look but make a bit better".
Decision: keep the letter roll and line trace on buttons and the pen underline on sidebar links, faster and thinner. Remove Lenis smooth scrolling, the self-drawing page-title underlines and the sidebar letter roll. Reveals are a short 6 px fade; counts are smaller and count up quickly. Approved by owner.

## D-019 · 2026-12-22 · Phase 1 approved; Phase 2 starts
Context: owner: "i approve of phase 1 and move to phase 2".
Decision: P1-30 ticked. The current phase is now Phase 2 (backend). Approved by owner.

## D-020 · 2026-12-22 · Phase 2 runs as one continuous pass
Context: owner: "complete the phase 2 in one go use sub agents to test and run the website on the go and if you want to change anything just ask me and come back to me when whole phase 2 is done".
Decision: the agent works P2-01 to P2-09 in order without stopping between items. Each item still gets its own commit and push (§17). After an item, a reviewer and tester subagent checks the code and runs the server. The agent comes back to the owner for real decisions and at P2-10. This replaces the start-of-phase proposal step (§1.2) for Phase 2 only. Approved by owner.

## D-021 · 2026-12-22 · Phase 2 infrastructure
Context: owner chose from the options offered.
Decision: PostgreSQL runs in Docker on the owner's PC (docker compose in the repo; Neon comes at deploy time, Phase 5). Uploaded photos are saved to local disk in `server/uploads` (git-ignored); Cloudinary comes at deploy time. Prisma is pinned to version 6 (the classic client without driver adapters; simpler to explain). `cookie-parser` (reads the JWT cookie), `jsonwebtoken` (JWT), `supertest` (P2-09) are added as the official helpers for the §9.2 stack. Approved by owner.

## D-022 · 2026-12-22 · The server imports the client's domain rules
Context: owner: "do what you feel right i got no idea" (asked whether to share rules via React or a shared folder).
Decision: the website stays React; the server is Express (§9.2). `server/` imports `client/src/domain/*.js` directly (pure JS, no React), so every business rule exists in one place. A small Node resolve hook maps the `@/` alias to `client/src`. Approved by owner.

## D-023 · 2026-12-22 · Phases 3, 4 and 5 run in one pass; the owner checks at the end
Context: owner: "you can one shot the phase 3, phase 4, phase 5, everything else … no need to take my permission … create subagents and test the website and make sure it looks good … after when you are done, I will just check it", and "we are not going to use Gemini".
Decision: work goes on past P2-10 without waiting for each phase's approval. Items keep their README order and each part gets its own commit. The "Owner approves" items stay unticked until the owner has looked. No more agent hand-offs, so `docs/HANDOFF.md` is updated at the end of the run instead of after every step. Approved by owner.

## D-024 · 2026-12-22 · The website reaches the API through its own address
Context: P3-01.
Decision: Vite forwards `/api` and `/uploads` to the Express server, so the login cookie and photo links work without CORS; hosting does the same with a rewrite. Coordinators get `/coordinator/notifications`, because the server already sends them notifications and they had no page to read them. Covered by D-023.

## D-025 · 2026-12-22 · Phase 4 screens and rules
Context: P4-01 to P4-04, built under D-023. §13 has no page specification for these, so these are the choices made.
Decision:
- Staff get `/staff` (work list, closest deadline first), `/staff/issues/:code` and `/staff/notifications`. Admin gets `/admin`, `/admin/issues`, `/admin/analytics`, `/admin/people` and `/admin/campus`. They share the coordinator's queue and issue pages; the shared rules decide which buttons each person sees.
- Accounts are switched off, never deleted, so the history stays complete (`User.active`). An account with open work, or a coordinator who still has a category, cannot be switched off. Everyone can change their own password; an admin can reset one.
- Each category has exactly one coordinator. A room that has issues in its history can be renamed but not removed.
- The final priority can be changed after verification with a reason; the deadline is recomputed from `verifiedAt` (§5.1).
- Analytics and the CSV export are open to coordinators for their own categories, and to the admin for all.
- Look: ink rules above sections, large plain figures, tables without boxes. No new colours, fonts or motion.
Covered by D-023; the owner reviews it at the end.

## D-026 · 2026-12-22 · Rounder, livelier look; one colour per role; alerts by trade
Context: owner: "remember this is a demo which I think I would be running on my local server, not deploying … make the animation smoother … use round boxes … a small circle kind of following the cursor, things popping up a little bit when a button is being clicked … if the issue is about electricity, so the electrician should get the notification. If it's about plumbing … the plumber, should get the alert". Later: "make a color list … They share the same stuff and look same, just a little bit different".
Decision:
- Shape: corners are 7, 11 and 18 px and badges are round. This replaces the 2 and 4 px limits and the "no pill, no bounce" rules of README §14.1 and §14.4. Content sits in white `panel` boxes with one soft shadow. Paper background, Fraunces, hairlines and honest status marks stay.
- Colour list: only the accent changes per role. Student forest green, coordinator indigo, staff copper, admin plum (`--color-role-*` in `theme.css`).
- Motion: one main curve, 100 to 300 ms on controls, one short entrance per page (0.5 s). Buttons grow slightly and dip when pressed, the menu and tab markers glide, dialogs and toasts pop in, the bell swings. A small dot follows a real mouse and opens into a ring over clickable things; it never shows on touch screens, while typing, or with reduced motion. The traced outline from D-017 is gone and the letter roll stays on main buttons only.
- Issue lists are cards below 1280 px and tables from there up, because the full table no longer fits beside the sidebar at 1024 px (README §14.5 said 1024).
- Taken from a study of Awwwards winners and product sites (Linear, Stripe, Vercel, Notion): press-in buttons, fast hovers, one curve, small overshoot on pop-ups. Left out on purpose: intro loaders, smooth-scroll libraries, long transitions, hiding the real cursor.
- Alerts by trade: when a student reports an issue, the coordinator and every active staff member whose trade covers that category are told at once. The coordinator still verifies and assigns (§4.2). Staff see these under "New in your trade". Open pages look for new alerts every 10 seconds and show them.
- The project runs on the owner's computer. P5-01 (going online) is not needed now; the setup files stay for later.
Requested by the owner.

## D-027 · 2026-12-22 · Own login page and own home page for every role
Context: owner: "make separate pages for the coordinator. What coordinator sees must be different from the student … a single login page should not be used by everyone. Everyone should get their own login page and roll number."
Decision:
- `/login` asks who you are. `/login/student`, `/login/coordinator`, `/login/staff` and `/login/admin` each accept only their own kind of ID (roll number, `CRD-`, `STF-`, `ADM-`) and point to the right page otherwise. This replaces the single login page of README §13.1.
- Four different homes. Student: own complaints. Coordinator: a triage desk for their categories. Staff: the next job to go to. Admin: the health of the whole campus.
Requested by the owner.

## D-028 · 2026-12-22 · Two chances for the coordinator, then the admin
Context: owner: "Admin should not be always in for every job … So the coordinator can also escalate and ask for the assistant of the admin." Then: "let's give the coordinator 2 to 3 chances … the student decides what to do … there should be a written application … then only admin can read … every time he asks for the again same question again and again, the severity index … increases." And on timing: "there is a time given for the coordinator around 48 hours … the student gets a review … if he feels that it's not okay … before being 48 hours he can again … say, no, it's not okay."
Decision (this replaces README §6 and the limit of two reopens in §4.2):
- A reminder about late work, or "Not fixed", uses up one chance and gives the coordinator 48 h. Reminders cannot be sent more often than that.
- Used chances are shown as severity. It moves the issue up the coordinator's list but never changes the priority.
- After two chances the student chooses: remind again, or send a written application that only the admin can read. The API removes the words for everyone else.
- A coordinator can ask the admin for money, permission or another department. The deadline keeps running.
- The student can review a fix from 1 to 5 when closing it.
- Kept as before: the first deadline depends on the priority, a fix can be judged for 72 h before it closes by itself, and the admin may act on any issue.
Requested by the owner.

## D-029 · 2026-12-22 · The start page stays, even when signed in
Context: the owner sent a video: opening the site went straight to the admin home, so it was the first page in that tab and Back left CampusFix for the browser's "New tab".
Decision: `/` and `/login` always show the start page. Someone still signed in sees their name and a Continue button, so Back from the home page returns there. Choosing another role there signs out first. This replaces the redirect by role on `/`.
Requested by the owner (Back must not leave the site).

## D-030 · 2026-12-22 · No entrance animation after Back or Forward
Context: the owner's second video: on every swipe back or forward the page went blank and faded in again, and the numbers counted from 0.
Decision: page fade, reveals and counting numbers play only when a page is opened by a click or a new visit. After Back or Forward the page is there at once.
Requested by the owner.

## D-031 · 2026-12-22 · Going back to the login means signing in again
Context: owner: "I went back to the home page, and if I try to come forward again, then I'm able to go in the administrator page again without logging in … the login step has been completely bypassed."
Decision: the start page and the login pages end the session of whoever arrives there, by Back, by a link or by typing the address. Forward then leads to the login page. This replaces the Continue button of D-029; `/` still opens the start page. One browser holds one login, so opening the start page in a new tab signs out the other tabs too.
Requested by the owner.

## D-032 · 2026-12-22 · Phases 2 to 5 approved
Context: owner: "quite happy with the stuff , push it to the git". Asked whether to tick the four approval boxes, the owner answered: "do what need to be done".
Decision: P2-10, P3-04, P4-05 and P5-04 are ticked. P5-01 (going online) stays open and is not needed for the demo (D-026). Approved by owner.

## D-033 · 2026-12-22 · "Dusk" palette and rising motion
Context: owner: "https://www.bondapp.io/ i like this website … scrap the design and color theory behind the website and update our website according to this and use this website animation and learn them … https://arboresens.fr/".
Decision: we took the ideas, not the material: no logo, image, text, font file or code of either site is used.
- Colour theory from Bond: one warm family from espresso (`night`, `ink`) to cream (`paper`), one glowing colour (`ember`) used sparingly. Main buttons are dark pills, headlines are light serif with tight spacing, the sidebar is dark, and a sunrise glow marks where dark meets light. The glow is allowed on the start and login pages only.
- The four role colours stay, tuned to the same evening light: ember, dusk blue, moss, wine. All text pairs meet WCAG AA.
- Motion from Arboresens: titles rise word by word (the name letter by letter) from behind an edge, panels unroll, links draw their line, arrows swap, timeline steps slide in on scroll. One curve: `cubic-bezier(0.07, 0.36, 0.11, 0.99)`.
- Left out on purpose: its loading screen, its smooth-scroll library (D-018) and fading text on scroll, which was too pale to read.
Requested by the owner.

## D-034 · 2026-12-30 · MongoDB on the `mongodb` branch
Context: Experiment 10 needs a MongoDB + Express project. Asked what to do, the submitter chose to convert this project on a separate branch.
Decision: Prisma stays and its provider becomes MongoDB, so the routes keep their shape. `master` keeps PostgreSQL.
- Issue numbers come from a `Counter` document, because MongoDB has no auto-increment.
- Transactions that clash are run again (`inTransaction`), because MongoDB refuses the later one instead of making it wait. Transactions need a replica set.
- "No value" filters use `isEmpty`, because a missing field is not the same as null.
- Search text is escaped, because MongoDB reads it as a regular expression.
