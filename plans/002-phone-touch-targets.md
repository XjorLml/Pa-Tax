# 002 · Touch targets of at least 44 px on phones

**Blocking status:** `TOUCHES-DS` (shared component rules in `src/TaxBuddy.Web/Styles/app.css`, and the prototype's `index.html` and `taxbuddy.css`). Not `REQUIRES-APPROVAL`: DESIGN's Layout row already says "phone controls at least 44 px".

Canon `public-2026.11.06-1` (checksum `2ff9cedd…ab78f`). Rule **KR-3** "Touch targets on touch screens"; judgement, measured in a browser. Severity: **High**. Audit of 2026-12-17.

## Problem

Measured on 2026-12-17 in headless Chromium at 390 px, with the site running from the working tree (public pages):

| Target | Measured (w × h) | Rule today |
|---|---|---|
| Footer links "About", "Help", "Terms" | 38 × 44, 29 × 44, 37 × 44 | `app.css:516–520` `.infolinks a { display: inline-flex; align-items: center; min-height: 44px; }`: no minimum width |
| Legal page contents links (`/privacy`, `/terms`) | 32 tall | `app.css:1485–1491` `@media (max-width: 47.4375rem) { .legal-toc a { display: inline-block; min-height: 32px; padding-top: 4px; } }` |
| Phone app-bar logo link ("Tax Buddy") | 320 × 30 | `app.css:4020–4027` `.appbar .brand { display: flex; align-items: center; gap: 8px; … font: 700 25px/1 …; }`: no minimum height |
| Service chips (directory filter, chat starters) | 36 tall at every width | `app.css:2695–2705` `.chip { min-height: 36px; … }`; `.chip.reason` at `app.css:3645` is 40 px |

The chip row was read from the code, not measured: the directory had no database in this run. The prototype's phone frame already makes chips 44 px: [index.html](../prototypes/index.html) line 148, `.device.phone .btn.sm,.device.phone .chip{min-height:44px}`. The site ported that rule for `.btn-sm` (`app.css:296–301`) but not for `.chip`.

The prototype has the other three gaps too:
- index.html line 514: `.device.phone .legal-toc a{…min-height:32px…}`
- [taxbuddy.css](../prototypes/taxbuddy.css) lines 140–141: `.infolinks a` with `min-height:44px` and no width
- taxbuddy.css line 125: `.appbar .brand`, no height

## Target

On phones (the site's breakpoint `max-width: 47.4375rem`; the prototype's `.device.phone`), every target is at least 44 × 44 CSS px:

- `.infolinks a`: add `min-width: 44px; justify-content: center;`. The visible text and the spacing between links stay the same.
- `.legal-toc a` (phone media query): `min-height: 44px;` in place of `32px`. Use `display: inline-flex; align-items: center;` in place of `inline-block` plus `padding-top: 4px`.
- `.appbar .brand`: `min-height: 44px;`.
- `.chip` and `.chip.reason`: `min-height: 44px` inside the phone media query.

## Repo conventions

Follow the existing phone rule for small buttons, `app.css:296–301`:

```css
  /* Prototype: phone controls are at least 44 px. */
  @media (max-width: 47.4375rem) {
    .btn-sm {
      min-height: 44px;
    }
  }
```

## Steps

1. **Prototype first.**
   - [taxbuddy.css](../prototypes/taxbuddy.css) lines 140–141: add `min-width:44px; justify-content:center;` to both `.infolinks a` rules.
   - taxbuddy.css: add `.device.phone .appbar .brand { min-height:44px; }` after line 125.
   - [index.html](../prototypes/index.html) line 514: change the rule to `.device.phone .legal-toc a{display:inline-flex;align-items:center;min-height:44px}`.
2. Run the prototype checker and confirm the count is unchanged and every check passes.
3. **Site.** In [app.css](../src/TaxBuddy.Web/Styles/app.css):
   - `.infolinks a` (line 516): add `min-width: 44px;` and `justify-content: center;`.
   - The `.legal-toc a` phone rule (lines 1487–1490): change it to `display: inline-flex; align-items: center; min-height: 44px;` and delete `padding-top: 4px;`.
   - `.appbar .brand` (line 4020): add `min-height: 44px;`.
   - After the `.chip.reason` rules (around line 3672), add:
     ```css
       /* Prototype .device.phone .chip: phone controls are at least 44 px (unslop KR-3). */
       @media (max-width: 47.4375rem) {
         .chip,
         .chip.reason {
           min-height: 44px;
         }
       }
     ```
4. No DESIGN change is needed: the Layout row already says "phone controls at least 44 px". This plan brings the code in line with it.

## Scope bounds

- Desktop sizes do not change. KR-3d, desktop hit areas of 36 px for the site-bar links and chips, is a soft note in the [plan index](README.md), not part of this plan.
- Do not change font sizes, the gap between the footer links, or the legal contents' two-column layout.
- `.checklist li` (32 px) is not interactive; leave it alone.

## Verification

- **Prototype checker:** all checks pass. In the phone frame, `[...document.querySelectorAll('.infolinks a, .legal-toc a, .appbar .brand, .chip')].every(a => { const r = a.getBoundingClientRect(); return r.width >= 44 && r.height >= 44; })` returns true.
- **Build** (Release): 0 warnings.
- **Site** at 390 px, light and dark:
  - Re-measure `/`, `/signin`, `/about`, `/help`, `/for-accountants`, `/privacy` and `/terms`. No `a`, `button` or `label.chip` is under 44 × 44, except the skip link and plain text labels.
  - The directory with services (database needed) shows the chips 44 px tall.
  - At 1440 px nothing changes: compare screenshots.
- **Behaviour:** the footer links wrap as before at 320 px, with no overflow.
