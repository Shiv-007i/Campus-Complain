# Handoff
Updated: 2026-12-21 22:40 IST · Agent: Claude Code

Working on: nothing in progress. P1-01 is done (ticked `[x]`; its short hash still has to be added to the §19 line in the next commit, per README §17 rule 8). Next item: P1-02.
Done so far:
- Commit 61e3b41: README.md added (owner's file + Review-1 deck merge + agent quick start + Done-when criteria).
- P1-01 commit: `client/` scaffolded from create-vite 9.4.2 (React). Only §9.1 packages plus their setup packages (see the §9.1 note). Template leftovers and Oxlint removed. Config: `vite.config.js` (React + Tailwind plugins, absolute `@/` alias, Vitest jsdom + globals + `src/test/setup.js`), `eslint.config.js` (flat, Vite React shape, no-console), Prettier, `.env.example`, root and client `.gitignore`. App: `main.jsx`, `app/providers.jsx` (QueryClient), `app/router.jsx` (createBrowserRouter, "/" only), `styles/theme.css` (§14.2 starting tokens, Tailwind default palette removed), `styles/base.css`, temporary `pages/system/StartPage.jsx` + test, neutral `public/favicon.svg`. Scripts: dev, build, preview, lint (`--max-warnings 0`), test (`vitest run`), format.
Not done yet: P1-02 to P1-08.
Uncommitted files: GEMINI.md deleted by the owner (P1-02 recreates it with the §10.1 text). `.claude/launch.json` and `client/.env` are local only: never commit them.
Checks last run (22:35 IST): prettier --check ✓, lint ✓ (0 warnings), test ✓ (1 passed), build ✓, dev server http://localhost:5173 renders the start page with no console errors or warnings.
Next step: P1-02. Create CLAUDE.md, GEMINI.md, AGENTS.md with exactly the README §10.1 text, and docs/DECISIONS.md (§18.6 format) recording the decisions below. Add P1-01's hash to its §19 line in the same commit.

Approved by the owner in chat on 2026-12-21 (answered "Go" to the plan). Record these in docs/DECISIONS.md during P1-02:
- Work on the current branch `master`; do not rename or switch branches. (README §17 rule 6)
- A commit cannot hold its own hash: tick `[x]` in the work commit, add the hash in the next commit. (README §17 rule 8)
- Items with no UI write `manual n/a` in the commit's Checks line. (README §16, §17)
- `canTransition` and `getAvailableActions` take an optional last argument `now = new Date()`. (README §4.2)
- Fonts may come from `@fontsource-variable/*` where a variable axis is needed (Fraunces `opsz`). (README §9.1)
- P1-08 builds first-draft tokens and components in their final folders; P1-09 to P1-11 finish them.
- `ink-3` fails AA for body text (about 4.2:1): muted status labels use `ink-2` text; P1-08 measures and fixes every pair.
- The heading font is still open: P1-08 shows Fraunces and Newsreader side by side and recommends Fraunces.
- ESLint (not the Oxlint that create-vite 9 ships), plus `@testing-library/dom` as a required peer. (README §9.1 note)

Watch out:
- The ECC plugin's config-protection hook blocks edits to `client/eslint.config.js`. Fix code to satisfy lint instead of editing the config.
- Vitest 5 needs Node 22.12+ (machine has Node 24.18). Vite aliases must be absolute paths.
- React Router 8: `createBrowserRouter` from "react-router", `RouterProvider` from "react-router/dom".
- No jest-dom, no eslint-config-prettier, no Tailwind Prettier plugin (not in §9.1).
- Never push. Never stage files you did not touch.
