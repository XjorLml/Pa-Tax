# 004 · Paragraphs avoid one-word last lines

**Blocking status:** `TOUCHES-DS` (the `@layer base` element rules in `src/TaxBuddy.Web/Styles/app.css`, and the prototype's base rules). Not `REQUIRES-APPROVAL`.

Canon `public-2026.11.06-1` (checksum `2ff9cedd…ab78f`). Rule **KR-7** "Line breaks follow the sentence"; judgement, measured in a browser. Severity: **Medium**. Audit of 2026-12-17.

## Problem

No paragraph on the site uses `text-wrap: pretty`, so nothing stops a paragraph from ending with one short word alone on its last line. This depends on the width, and the audit didn't count those lines.

The audit measured `getComputedStyle(p).textWrap` on every public page, at 390 and 1440 px, light and dark: always `wrap`.

There is no `text-wrap` rule anywhere in [app.css](../src/TaxBuddy.Web/Styles/app.css). The base text rules are at `app.css:167–211`, `@layer base { html … body { font: 500 15px/1.55 … } h1, h2, h3 … }`.

BD22 already settled KR-7 for the directory title: no balanced wrapping, and no width limit. This plan is about body paragraphs only.

## Target

- Site: `@layer base { p { text-wrap: pretty; } }`.
- Prototype: `.device p{text-wrap:pretty}` in the base rules of [index.html](../prototypes/index.html).
- Browsers without support ignore the property and wrap as today.

## Repo conventions

Element defaults live in `@layer base` (`app.css:167–211`). Components override them in `@layer components`, so a component that needs `wrap` can still set it.

## Steps

1. **Prototype first.** In [index.html](../prototypes/index.html), after the reduced-motion rule on line 73, add `.device p{text-wrap:pretty}`.
2. Run the prototype checker. Every check passes. The BD22 check that the directory title has no `balance` still passes, because the title is an `h1`, not a `p`.
3. **Site.** In [app.css](../src/TaxBuddy.Web/Styles/app.css) `@layer base`, after the `h1, h2, h3` rules and before `a`, add:
   ```css
     /* Paragraphs avoid a lone last word (unslop KR-7). Headings keep normal wrapping (F02 BD22). */
     p {
       text-wrap: pretty;
     }
   ```
4. [DESIGN](../docs/DESIGN.md) Typography row: add "Paragraphs use `text-wrap: pretty`; headings wrap normally (unslop audit 2026-12-17)."

## Scope bounds

- Do not add `balance` to any heading; BD22 decided against it.
- Do not change widths, sizes or line heights.
- Chat bubbles and the composer are `div`/`textarea`, not `p`, and stay as they are.

## Verification

- **Prototype checker:** all pass.
- **Build** (Release): 0 warnings.
- **Rendered styles:** on every public page at 390 and 1440 px, every `main p` reports `textWrap` `pretty` (or `textWrapStyle` `pretty`).
- **Screenshots** at 320, 390 and 1440 px, light and dark, of the public pages: no paragraph's last line is a single short word. Compare with screenshots taken before the change.
- `DirectoryPageTests` still pass. They check markup, not styles.
