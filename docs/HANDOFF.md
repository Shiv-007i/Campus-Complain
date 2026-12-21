# Handoff
Updated: 2026-12-22 01:40 IST · Agent: Claude Code

Working on: nothing in progress. P1-09 done (ticked); its hash goes on its README line in the next commit (D-002). Next item: P1-10 Base UI components.
Done so far: P1-01 to P1-09. P1-09 made `client/src/styles/theme.css` final (D-012/D-013):
- Colours unchanged from the approved sheet. New tokens: type scale `--text-*` reset to exactly the §14.3 sizes (xs .75, sm .875, base 1, lg 1.125, xl 1.375, 2xl 1.75, 3xl 2.25, 4xl 3 rem; xl and up carry line-height 1.15 and -0.01em tracking), `--container-content` 1200px (`max-w-content`), and an `@utility label-caps` (small caps, 0.04em, semibold, ink-2) for section labels and table headers.
- Components now use these tokens instead of arbitrary values (`text-[1.75rem]`, `leading-[1.15]`, `max-w-[1200px]` etc. are gone); `max-w-prose` for 65ch. Button md and sidebar links are `text-base`.
- Fonts: Fraunces Variable (opsz), Public Sans Variable, IBM Plex Mono 400/500, all from @fontsource imported in `main.jsx`. Newsreader was uninstalled and removed from the specimen (owner chose Fraunces, D-013).
- No hex value anywhere outside theme.css (checked with grep, prose included).
Not done yet: P1-10.
Uncommitted files: none after the P1-09 commit. `.claude/launch.json` and `client/.env` are local only: never commit them.
Checks last run (01:40 IST): lint ✓, test ✓ (170), build ✓, browser ✓ `/_design` and `/_design/issue` at 390/768/1280 (screenshots refreshed), 0 console errors/warnings; computed styles confirm the heading and label tokens and that all three fonts load.
Push status: pushes have been failing since eee5c9f with `schannel: SEC_E_UNTRUSTED_ROOT (0x80090325)` (local network or antivirus intercepting HTTPS). Commits are local until the owner fixes the network and runs `git push origin master`. Do not change git config.
Next step: wait for the owner to say "Start P1-10". P1-10 needs the remaining §14.6 base components (Badge, Card, Table, Tabs, Toast, EmptyState, Skeleton, FileDrop; Dialog exists) built from tokens, keyboard-accessible, and shown on `/_design`.
Watch out: font sizes outside the eight tokens no longer exist (`text-5xl` etc. produce nothing), so use only the scale. Prefer playwright-cli for screenshots and delete `.playwright-cli/` afterwards. The ECC config-protection hook blocks edits to `client/eslint.config.js`. D-010 (`@testing-library/dom`) still awaits owner approval.
