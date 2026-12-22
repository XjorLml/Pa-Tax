# 008 · Frames inside frames

**Blocking status:** `REQUIRES-APPROVAL`: the prototype draws both nested frames, and removing them changes the design origin. `TOUCHES-DS` only if Route A is chosen (the `.benefits li` and `.about-client.is-compact` component rules). **Run after [006](006-benefits-alignment.md).**

Canon `public-2026.11.06-1` (checksum `2ff9cedd…ab78f`). Rules **DEC-2** "Lines only where structure needs them" and **DEC-3** "Cards are not the default container"; judgement. Severity: **Low**. Audit of 2026-12-17.

## Decision needed before Step 1

Two places put a bordered, tinted box inside another bordered box. That is the "card in a card" look that BD22 set out to calm.

1. **For accountants:** the three benefit boxes sit inside the page's `.panel`.
2. **Service request:** the compact "About the client" box sits inside the request `.work-panel`.

- **Route A: drop the inner frames.** Inner items lose their border and tinted background. Spacing and the bold titles separate them.
  - Gain: flatter and quieter, in line with BD22's "plain panels with one quiet border".
  - Cost: the prototype changes, and the benefits read as a plain list.
- **Route B: keep the prototype's design.** Record the DEC-2/DEC-3 deviation in DESIGN and the F02 spec, and change nothing.
  - Gain: no change.
  - Cost: the nested-box look stays.

The two places may be decided separately, for example A for the benefits and B for the client box. Execute only what the owner picks.

## Problem

- **Benefits.** [app.css](../src/TaxBuddy.Web/Styles/app.css) lines 2144–2151, `.benefits li { display: grid; gap: 2px; padding: 14px; border: 1px solid var(--border); border-radius: var(--r-md); background: var(--app-bg); }`. These sit inside `<article class="panel prose">` ([ForAccountantsPage.razor](../src/TaxBuddy.Web/Components/Pages/ForAccountantsPage.razor) line 13). Prototype: [index.html](../prototypes/index.html) line 530, the same rule. `.panel` is defined on line 501.
- **Client box.** `app.css:939–945`, `.about-client { … background: var(--surface); border: 1px solid var(--border); border-radius: var(--r-lg); }`, and `app.css:956–960`, `.about-client.is-compact { margin: 12px 0; padding: 12px 14px; background: var(--app-bg); }`, which keeps the border. It is used inside `<section class="work-panel work-request">` ([ServicePage.razor](../src/TaxBuddy.Web/Components/Pages/ServicePage.razor) lines 64–70). Prototype: [taxbuddy.css](../prototypes/taxbuddy.css) line 670, `.opt-about-client.compact`, the same.

## Target (Route A)

- `.benefits li`: `padding: 0; border: 0; background: none;`. The list keeps its `gap: 10px` and its three columns on desktop. Each item keeps its bold title and muted text.
- `.about-client.is-compact`: `margin: 12px 0; padding: 12px 0 0; border: 0; border-top: 1px solid var(--border); border-radius: 0; background: none;`. That leaves one divider line in place of a box.

## Repo conventions

Inside panels, the site separates content with spacing and one top rule. `.prose .section` does this, for example, and so do the workspace panel rows. Follow that.

## Steps

**Route A**

1. **Prototype first.**
   - [index.html](../prototypes/index.html) line 530: `.benefits li{display:grid;align-content:start;gap:2px}`. This keeps 006's `align-content`.
   - [taxbuddy.css](../prototypes/taxbuddy.css) line 670: `.opt-about-client.compact { margin:12px 0; padding:12px 0 0; border:0; border-top:1px solid var(--border); border-radius:0; background:none; }`.
2. Run the prototype checker. All pass, including the About-client checks around lines 238, 243 and 605 of [check_prototype.mjs](../tools/check_prototype.mjs).
3. **Site.**
   - In [app.css](../src/TaxBuddy.Web/Styles/app.css) `.benefits li`, delete `padding: 14px;`, `border: …;`, `border-radius: …;` and `background: …;`.
   - In `.about-client.is-compact`, set the Route A values above.
4. In [DESIGN](../docs/DESIGN.md), the Shapes row: "Inside a panel, items are separated by spacing or one rule, never a second box (unslop audit 2026-12-17, DEC-2/DEC-3)." Add the same line to the F02 spec.

**Route B**

- B1. Add to DESIGN's Shapes row and to the F02 spec: "The For accountants benefit boxes and the compact About-client box stay framed inside their panel, as drawn in the prototype; kept by the owner on <date> (unslop audit 2026-12-17)."

## Scope bounds

- The full-size `.about-client` on the client page (no `is-compact`) stays a framed panel: it isn't nested.
- No markup changes. `ClientDetailsTests` (lines 127–138) assert the `about-client is-compact` class and must keep passing.

## Verification (Route A)

- **Prototype checker:** all pass.
- **Build** (Release): 0 warnings. `dotnet test tests/TaxBuddy.Web.Tests --filter "FullyQualifiedName~ClientDetailsTests"` passes. This needs the local database route ([SETUP](../docs/SETUP.md)).
- **Screenshots** at 390 and 1440 px, light and dark: `/for-accountants`, and a requested service seen by the accountant (`/work/<id>`, phase Requested). No box sits inside another box. The benefits still read as three items with clear titles.
