# unslop audit after F02 BD22 (2026-12-17)

- **Observer:** Claude Code (Opus 5.5) for the owner, 2026-12-17, after the BD22 edits.
- **Source:** `develop` at f932413 plus the uncommitted BD21 and BD22 work.
- **Scope:** the same as [before](../unslop-before/README.md): `src/TaxBuddy.Web` and `prototypes/`.
- **Canon:** the same pinned snapshot as the before run, `public-2026.11.06-1`, checksum `2ff9cedd3abd8868acb8ea7c4fffa3b32cd6ed6971788ad3aca4a1a8d19ab78f` ([canon.json](../unslop-before/canon.json)). It wasn't resolved again, so before and after are measured against the same rules.
- **Detector:** the unslop plugin 1.0.3. Raw output: [detector-site.json](detector-site.json) and [detector-prototype.json](detector-prototype.json).
- **Mode:** report only. The execute mode wasn't used and no `plans/` files were written. There are still no detector bindings, so the detector results are detector findings and the canon rules are judgement. Neither is a canon-based pass.

## Detector, before and after

Build output under `obj/` and the generated `wwwroot/app.css` are left out, as before.

| Rule | Where | Before | After | Note |
|---|---|---|---|---|
| DS-2a | `Styles/app.css` | 87 | 69 | All on lines 26–117, the token source (`:root` and the two dark blocks). The 18 removed are `--hero-art`, `--carbon`, `--carbon-strong`, `--hl`, `--on-hl` and `--rule`. Not findings. |
| J-3a | `Styles/app.css` | 5 | 4 | The `.eyebrow` stamp is gone. Left: legal table cells, card tags, `.linkbtn` and the thread menu, all inherited and fine at their sizes. |
| J-5 | `Styles/app.css` | 54 | 53 | Inherited small text: proposal P1. |
| J-10 | `Styles/app.css` | 1 | 1 | 23 literal font sizes, down from 24: proposal P2. |
| J-4 | `Styles/app.css`, `MainLayout.razor.css` | 4 | 4 | Single-line controls. Not findings. |
| E-5 | `Styles/app.css` | 3 | 3 | The progress bar's pill. Not a finding. |
| G-5 | `Styles/app.css` | 1 | 1 | The toast's timing (F04, decided 2026-12-08). Not part of BD22. |
| All rules | `prototypes/` | 254 | 254 | The same counts. The quiet identity adds plain rules to `identity.css` and keeps the Resibo rules for the history option, so the detector sees no change. |

## Judgement, before and after

| Rule | Before | After |
|---|---|---|
| DEC-4, shadows only for real layers | Carbon offset shadows on cards, panels, steps, the primary button, the hero and sign-in | Fixed. `--elev` and `--elev-hover` are `none` in every theme, and the BD21 shadow rules are deleted. Cards, panels and the hero have one 1px border. |
| DEC-9, decorative gradients | The torn receipt edge and the highlighter swipe | Fixed. Both are deleted from the site and from the prototype's default (quiet). |
| DEC-2, lines only where structure needs them | Dashed rules under the site bar, above How it works, on the card's rating row, the search and the work statistics | Fixed. The one dashed border left is the empty photo placeholder (`.note.placeholder`), inherited and a drop-area convention. A pre-existing frame around How it works (the editor's generic `.row` rule) is also removed. |
| DEC-7, a label above the H1 only as a system | A rotated stamp above the H1 | Fixed. The owner then dropped the directory's eyebrow (P3 below); the eyebrow style stays only as a system, on the workspace introduction (`WorkIntro.razor`). |
| ST-5, sentence case | Tracked capitals in the stamp and the work status pills | Fixed for BD22's part. The remaining capitals are the eyebrow and section labels that DESIGN defines (inherited). |
| KR-7, line breaks follow the sentence | `text-wrap: balance` broke the title inside "Find your accountant" | Fixed. No balanced wrapping, the owner's choice over ui-ux-pro-max's `heading-line-balance`. The new one-sentence title has no width limit, so it sits on one line at 1440; it wraps naturally at 390 and 320. |

Checked and still fine: DEC-6 and XP-18 (the 17 semantic pairs and the identity pairs pass AA in light and dark: [contrast-quiet.json](../contrast-quiet.json)), ST-13, ST-1, KR-11, ST-11, KR-15 and KR-16 (no motion added), DEC-5, LK-01 and XP-33. US-010 (a product-wide removal covers every occurrence): no `mascot`, `linaw`, `carbon`, `hl` or `hero-art` is left in `src/` or the generated stylesheet, and the prototype's default has no mascot (checked by `tools/check_prototype.mjs`).

## Proposals outside this change

- **P1:** body text under 14px (J-5): review against DESIGN's type scale.
- **P2:** 23 literal font sizes (J-10): fold them into a few type tokens.
- **P3, applied on 2026-12-17 by the owner's choice:** the eyebrow repeated the subtitle, so the directory's eyebrow is gone, and the title is the plainer "Find an independent accountant.".
