# Design inspiration for CampusFix (Campus Gazette, minimal)

Date: 2026-12-22. Research only; no code changed.
**Source note:** one live fetch (gov.uk design system) returned 404, so I did not retry. Every reference below is **from memory**, not freshly checked. Treat the details as direction, not quotations.

## 1. References

1. **GOV.UK Design System.** Borrow: (a) one narrow reading column (about 65 characters) with a large gap between sections and a thick, quiet rule above each section title; (b) "summary list": label and value as plain rows divided by hairlines, with no boxes. It fits us because it is institutional, plain-spoken and built on rules, not cards.
2. **Linear (issue tracker).** Borrow: (a) dense list rows with a small status glyph on the left, a muted code, and a right-aligned date, with a faint hover tint only; (b) a detail page with a quiet metadata column (status, priority, assignee as label/value pairs) beside the content. It shows how an operations tool stays calm.
3. **Stripe Press / Stripe docs.** Borrow: serif display headings against a sans body, with generous line height, and large type for a single key number. It matches Fraunces + Public Sans. Skip the page transitions.
4. **Are.na.** Borrow: a flat, border-only layout where small-caps labels and a monochrome palette carry the hierarchy, and one accent colour is used only for interactive things.
5. **Newspaper and university sites (NYT, The Economist, Oxford).** Borrow: a masthead line (date left, edition right) over a double or thick top rule, and column rules. Our dashboard header already does something like this, so push it a little further.

## 2. Ranked upgrades (do in this order)

1. **Summary-list style for "Details" on the issue page.** Low. `client/src/pages/student/issue/IssueFacts.jsx`. Change the 2-column grid of floating label/value pairs into rows: `grid grid-cols-[8rem_1fr] border-t border-rule py-3`, with the label in `label-caps` and the value in `text-base`. Rows align and are easier to scan.
2. **Constrain reading width.** Low. `IssueFacts.jsx` description and `CommentsThread.jsx`: add `max-w-[65ch]` to paragraphs. The description currently runs the full 7-column width. New token: `--container-prose: 65ch` in `theme.css`.
3. **Section titles with a top rule.** Low. Wherever `label-caps` heads a section (Photos, Description, Status timeline, Comments): add `border-t border-ink pt-3` to the heading wrapper. A 1 px ink rule on section heads and 1 px `rule` between rows is the newspaper grammar, and it replaces the Actions box. Add one `@utility section-head` in `theme.css`.
4. **Quieter Actions panel.** Low. `components/issue/ActionsPanel.jsx`. Remove the white box border when it only says "Nothing needs your action". Show it as plain text under a section head. Keep the box only when there is a primary button. This removes the busiest element on the page.
5. **Make the page header a masthead.** Low. `components/layout/PageHeader.jsx`. Keep the eyebrow (date) in `label-caps`, set the title in `text-3xl` Fraunces with `font-variation-settings: 'opsz' 72` (display optical size), and end the header with `border-b border-rule pb-6 mb-8`. Use `ink-2` for the subtitle and cap it at `max-w-prose`.
6. **Dashboard counts: drop the dividers, keep the numbers.** Low. `DashboardPage.jsx`, `Counts`. Reduce `text-4xl` to `text-3xl` and use one top rule (`border-t border-ink`) with `gap-8` columns, not `divide-x` hairlines. It then reads as a figures strip and not as four stat cards. Show "0" in `ink-3`.
7. **Sidebar active state: rule, not box.** Low. `components/layout/Sidebar.jsx`. Replace `border bg-surface` on the active link with `border-l-2 border-accent bg-transparent text-ink font-medium`, and use `text-sm` labels. Remove the 4 px gap between items, and use `gap-0.5`. This is closer to Linear and quieter.
8. **List and table density.** Medium. `components/issue/IssueRow.jsx`, `ui/Table.jsx`. Row height 44 px at most, `py-2.5`; header row `label-caps` on `border-b border-ink`; body rows `border-b border-rule`; no zebra; hover `bg-surface-2/50`. Align dates and codes right in `font-mono` with `tabular-nums`.
9. **Empty states as sentences.** Low. `ui/EmptyState.jsx`. Remove the icon tile. Use a Fraunces `text-lg` sentence ("Nothing needs your attention."), a one-line `text-sm ink-2` hint and a text link as the action. Keep the voice in §14.9.
10. **Focus ring consistency.** Low. `styles/base.css`. One rule: `:focus-visible { outline: 2px solid var(--color-accent); outline-offset: 2px }`, and remove the line-trace on focus for links (keep it on primary buttons only). It makes keyboard focus clearer than the animated trace does.
11. **Mobile nav: labels at `text-xs`, active = top rule.** Low. `components/layout/MobileNav.jsx`. Show the active item with a 2 px `accent` top border and `text-ink`, drop the filled background, and keep 48 px height. Matches item 7.
12. **Login masthead calm-down.** Medium. `pages/auth/LoginMasthead.jsx`, `LoginPage.jsx`. Make the left panel `bg-surface-2` with the wordmark in Fraunces `text-3xl`, the tagline in `text-lg ink-2`, a 1 px rule between the panels, and a single thick top rule over the form. No other decoration.

## 3. Do NOT

- No new motion, no extra libraries, no page transitions. D-018 already took motion down; leave the letter roll and trace on primary buttons only.
- No shadows, gradients, tinted fills for status, or coloured card backgrounds.
- No icons beside every heading; use text and rules.
- Do not add a second accent colour or more type sizes. Use the existing eight.
- Do not turn the dashboard into charts or stat tiles before Phase 4.
- Do not add dark mode in this pass.

## Summary of top upgrades

1. Summary-list rows for issue details, with a 65ch reading width (items 1–2).
2. Newspaper-style section heads: thin ink rule over `label-caps` titles (item 3).
3. Quiet Actions panel and a figures-strip for dashboard counts instead of boxes and dividers (items 4, 6).
4. Sidebar and mobile nav use an accent rule for the active item, not a filled box (items 7, 11).
5. Denser, rule-only tables, sentence-style empty states and one consistent focus ring (items 8–10).
