# 006 · Benefit boxes line up their text

**Blocking status:** none. Not `TOUCHES-DS`: one page-level rule, `.benefits li`, used only on the For accountants page. Not `REQUIRES-APPROVAL`. **Run it before [008](008-nested-frames.md)**, which may remove these boxes' frames.

Canon `public-2026.11.06-1` (checksum `2ff9cedd…ab78f`). Rule **ST-3** "No near-touching edges" (alignment within a row); judgement, seen in screenshots. Severity: **Low**. Audit of 2026-12-17.

## Problem

On `/for-accountants` at 1440 px, the three benefit boxes sit in one row, but the text in the third box starts about 11 px lower than in the second. The row stretches every `li` to the tallest box's height. Each `li` is a grid with no `align-content`, so the extra height is shared out between its two rows, and the box with more spare height pushes its text down.

- [app.css](../src/TaxBuddy.Web/Styles/app.css) lines 2144–2151:
  ```css
    .benefits li {
      display: grid;
      gap: 2px;
      padding: 14px;
      border: 1px solid var(--border);
      border-radius: var(--r-md);
      background: var(--app-bg);
    }
  ```
- Markup, [ForAccountantsPage.razor](../src/TaxBuddy.Web/Components/Pages/ForAccountantsPage.razor) lines 16–20: `<li><strong>…</strong><span>…</span></li>`.
- Prototype: [index.html](../prototypes/index.html) line 530, the same rule.

Evidence: the audit's screenshot of `/for-accountants` at 1440 px, light. It was a session scratch file and wasn't kept. The state after the fix is in the [BD23 evidence](../docs/delivery/evidence/2026-12-17-f02-unslop-fixes/site/site-for-accountants-1440-light.png).

## Target

`.benefits li` gets `align-content: start;`. Each box's title and text start at the top, and all three titles share one baseline.

## Repo conventions

Grid items elsewhere in the stylesheet set their own alignment when stretched, for example the BusyLabel grid cell. Add one declaration and leave the rest of the rule alone.

## Steps

1. **Prototype first.** [index.html](../prototypes/index.html) line 530: add `align-content:start;` after `gap:2px;`.
2. **Site.** In [app.css](../src/TaxBuddy.Web/Styles/app.css) `.benefits li` (line 2144), add `align-content: start;` after `gap: 2px;`.

## Scope bounds

Only `.benefits li`. Don't change the padding, border or background. Plan 008 decides those.

## Verification

- **Prototype checker:** all pass.
- **Build** (Release): 0 warnings.
- **Rendered layout:** on `/for-accountants` at 1440 px, the three `.benefits strong` elements have the same `getBoundingClientRect().top`. Check light and dark, and also at 390 px, where the boxes stack.
