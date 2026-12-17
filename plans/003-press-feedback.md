# 003 · Buttons give press feedback

**Blocking status:** `TOUCHES-DS` (the shared `.btn`, `.icon-btn` and `.chip` rules in `src/TaxBuddy.Web/Styles/app.css`, the prototype's `index.html`, and the DESIGN Motion row text). Not `REQUIRES-APPROVAL`: DESIGN's Motion row already allows "Pressed … feedback".

Canon `public-2026.11.06-1` (checksum `2ff9cedd…ab78f`). Rule **KR-10** "Press feedback scales to exactly 0.96"; judgement. Severity: **Medium**. Audit of 2026-12-17.

## Problem

Pressing a button shows nothing. There is no `:active` rule and no `scale` anywhere in [app.css](../src/TaxBuddy.Web/Styles/app.css) or in the prototype's default look. BD22 removed BD21's pressed carbon shadow and put nothing in its place. The DESIGN Motion row says: "Pressed, loading and sending feedback only. BD21's pressed carbon shadow went with BD22 (2026-12-17); no motion was added".

- `app.css:243–258`, `.btn { display: inline-flex; … min-height: 44px; … cursor: pointer; }`, then `.btn:hover { border-color: var(--primary); background: var(--surface-2); }`
- `app.css:416–424`, `.icon-btn { display: inline-grid; … width: 44px; height: 44px; … }`
- `app.css:2695–2705`, `.chip { min-height: 36px; … cursor: pointer; }`
- Prototype [index.html](../prototypes/index.html) line 70: `.btn,.chip,.card,.choice,.conv,.mi,.sitenav a,.tabbar a,.tabbar button{transition:background-color var(--dur),border-color var(--dur),box-shadow var(--dur),color var(--dur)}`. It has no `:active`.

## Target

- `.btn:active`, `.icon-btn:active` and `.chip:active` (`:not(:disabled)`) take `transform: scale(0.96)`.
- The press eases in and out with `transition: transform 140ms ease-out`. 140 ms is the prototype's `--dur` ([taxbuddy.css](../prototypes/taxbuddy.css) line 15).
- Reduced motion: the global block at `app.css:204–209` already sets `transition: none !important` for every element. The prototype's line 73 does the same. Add a rule there so no scale happens at all:
  - site: `.btn:active, .icon-btn:active, .chip:active { transform: none; }`
  - prototype: the same selectors scoped with `.device`.

## Repo conventions

Interactive states sit right after their base rule, as `.btn:hover` does at `app.css:260`. Motion is switched off for reduced motion in one global block (`app.css:204–209`, prototype index.html line 73).

## Steps

1. **Prototype first.** In [index.html](../prototypes/index.html):
   - Line 70: add `,transform var(--dur)` to the transition list. It becomes `…,color var(--dur),transform var(--dur)}`.
   - After line 138 (`.btn:hover{…}`), add `.btn:not(:disabled):active,.icon-btn:active,.chip:not(:disabled):active{transform:scale(.96)}`.
   - Line 73: inside the reduced-motion block, add `.device .btn:active,.device .icon-btn:active,.device .chip:active{transform:none}`.
2. **Site.** In [app.css](../src/TaxBuddy.Web/Styles/app.css), after `.btn:hover { … }` (line 260), add:
   ```css
     /* Press feedback (unslop KR-10; DESIGN Motion: pressed feedback). */
     .btn,
     .icon-btn,
     .chip {
       transition: transform 140ms ease-out;
     }

     .btn:not(:disabled):active,
     .icon-btn:active,
     .chip:not(:disabled):active {
       transform: scale(0.96);
     }
   ```
3. Inside `@media (prefers-reduced-motion: reduce)` in `@layer base` (line 204), add `.btn:active, .icon-btn:active, .chip:active { transform: none; }`. This belongs in `@layer base`, which loses to `@layer components`, so it needs `!important`: write `transform: none !important;`. The block's existing rules use `!important` too.
4. Update the [DESIGN](../docs/DESIGN.md) Motion row to: "Pressed, loading and sending feedback only. Pressing a button, icon button or chip scales it to 0.96 over 140 ms (unslop audit 2026-12-17, KR-10); BD21's pressed carbon shadow went with BD22."

## Scope bounds

- No hover motion, no entrance animation, no colour changes.
- Links styled as text (not `.btn`) get nothing.
- Do not add transitions for `background-color` or `border-color` to the site. The prototype has them; whether to port them is a separate matter.
- Leave `.toast`'s `transform: translateX(-50%)` alone. It is not a `.btn`.

## Verification

- **Prototype checker:** all pass. In the browser, hold the mouse down on a `.btn`: `getComputedStyle(el).transform` is `matrix(0.96, 0, 0, 0.96, 0, 0)`. With `emulateMedia({ reducedMotion: 'reduce' })` it is `none`.
- **Build** (Release): 0 warnings.
- **Site:** the same computed-style check on `/signin`'s "Send sign-in link" button and on the theme `.icon-btn`, in light and dark, with and without reduced motion.
- **Behaviour:** form submit buttons still submit on the first click, because the scale doesn't move the hit area out from under the pointer. Check `/signin` and the directory search.
