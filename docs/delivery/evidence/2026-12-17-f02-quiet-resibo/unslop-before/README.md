# unslop audit before F02 BD22 (2026-12-17)

- **Observer:** Claude Code (Opus 5.5) for the owner, 2026-12-17, before any BD22 edit.
- **Source:** `develop` at f932413 plus the uncommitted BD21 work (Resibo applied to the site).
- **Scope:** `src/TaxBuddy.Web` and `prototypes/` (index.html, taxbuddy.css, identity-directions/identity.css).
- **Canon:** `public-2026.11.06-1`, index checksum `2ff9cedd3abd8868acb8ea7c4fffa3b32cd6ed6971788ad3aca4a1a8d19ab78f`, read from the remote endpoint `https://oleg.design/unslop/mcp`. Topics requested: copy, interface, process ([canon.json](canon.json)).
- **Detector:** the unslop plugin 1.0.3, `scripts/detect.mjs <path> --json`. Raw output: [detector-site.json](detector-site.json) and [detector-prototype.json](detector-prototype.json).
- **Mode:** report only. The execute mode wasn't used, and the skill's `plans/` files weren't written: the owner's brief asked for fixes inside this change in this working tree, and for the rest as proposals.
- **Coverage:** no detector bindings exist for this canon snapshot. So the detector results are reported as detector findings, and the canon rules as judgement. Neither is a canon-based pass.

## Detector, after removing noise

The raw site scan also covers build output under `obj/` and the generated `wwwroot/app.css`. Following the skill's rule, findings in generated files belong to their source, `Styles/app.css`. They are left out below.

| Rule | Where | Count | Verdict |
|---|---|---|---|
| DS-2a, a raw value in a file that uses tokens | `Styles/app.css` | 87 | Not a finding: every one is a token declaration in `:root` or the two dark blocks (lines ≤ 180), which are the token source. |
| J-5, body text under 14px | `Styles/app.css` | 54 | Inherited from the prototype (meta lines, tab labels, buttons). Not part of BD22: proposal P1. |
| J-10, no type scale (24 literal font sizes) | `Styles/app.css` | 1 | Inherited: proposal P2. |
| J-3a, tight padding | `Styles/app.css` | 5 | The `.eyebrow` stamp (4px 10px) is BD21 and is removed by BD22. The other four (legal table cells, tags, `.linkbtn`, the thread menu) are inherited and fine at their sizes. |
| J-4, line height under 1.3 | `Styles/app.css`, `MainLayout.razor.css` | 4 | Single-line controls (stars, app bar title, dismiss): not body text. |
| E-5, a radius of 24px or more | `Styles/app.css` | 3 | The progress bar's pill: not a card. Not a finding. |
| G-5, a duration over 300ms | `Styles/app.css` | 1 | The toast's 4 s wait, then a 0.3 s fade-out (F04, decided 2026-12-08). Not part of BD22. |
| DS-2a | `prototypes/taxbuddy.css`, `identity.css` | 128 | Token declarations per palette and identity. Not findings. |
| J-5, J-3a, J-10, J-4, E-5, B-7 | `prototypes/` | 120 | The same inherited sizes, plus the prototype's own toolbar. Not part of BD22. |

## Judgement (canon interface, copy, process)

The BD21 look breaks these hard rules:

| Rule | Finding | Where |
|---|---|---|
| DEC-4, shadows only for real layers | Hard "carbon" offset shadows on cards, panels, How it works steps, the primary button, the hero and sign-in (drop-shadow filters). None of them is a layer. | site `Styles/app.css` BD21 section; prototype `identity.css` Resibo section |
| DEC-9, decorative gradients only from the design system | The torn receipt edge (a conic gradient) and the highlighter swipe (a linear gradient). BD21 defined both, and the owner now removes them. | same |
| DEC-2, lines only where structure needs them | Dashed rules under the site bar, above How it works, on the card's rating row, the search's "tear line" and the work statistics. | same |
| DEC-7, a label above the H1 only as a system | A rotated stamp pill above the H1. The plain eyebrow is a system: it also introduces the private workspace (`WorkIntro.razor`), and DESIGN defines it. The stamp is a one-off. | `.eyebrow` override |
| ST-5, sentence case | Tracked capitals in the stamp and in the work status pills, beyond the eyebrow style that DESIGN defines. | `.eyebrow`, `.work-status` overrides |
| KR-7, line breaks follow the sentence | `text-wrap: balance` on the two-sentence title "Bring your receipts. Find your accountant." Balance evens out line lengths and ignores the syntax; without it, the title breaks inside "Find your accountant". | `.hero h1` |

Checked and fine for this change: DEC-6 (muted text, 36 of 36 pairs pass AA in light and in dark: 2026-12-16 evidence), XP-18, ST-13 (the logo is the owner's mark of 2026-11-18), ST-1 and KR-11 (one icon set), ST-11 (no emoji in the interface), KR-15 and KR-16 (no new motion), DEC-5, LK-01 and XP-33 (no fabricated proof, urgency or placeholder text). The mascot is decorative with `alt=""`, so it raises no canon finding. The owner removes it anyway.

## Proposals outside this change

- **P1:** body text under 14px (J-5) on meta lines and tab labels: review against DESIGN's type scale.
- **P2:** 24 literal font sizes (J-10): fold them into a few type tokens.
- **P3:** the eyebrow "Independent accountants" repeats the subtitle's "Compare independent accountants" (DEC-7 and UR-1 view: one of the two can go).
