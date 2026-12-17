# 007 · The phone "How it works" toggle shows that it opens

**Blocking status:** `REQUIRES-APPROVAL`, because the prototype draws this toggle without an indicator, and changing the design origin is the owner's call. `TOUCHES-DS` only if Route A is chosen (the prototype's `heroHTML` and the site's `.how-toggle` rule).

Canon `public-2026.11.06-1` (checksum `2ff9cedd…ab78f`). Rule **J-12** "Disclosure needs a visible indicator"; judgement. Severity: **Medium**. Audit of 2026-12-17.

## Decision needed before Step 1

On phones, the directory introduction has a "How it works" button that opens and closes the three steps. Nothing on it says that it opens, or whether it is open now.

- **Route A: add an indicator.** The set's `chevron` icon sits after the label, pointing right when closed and turning down when open. The prototype changes first, then the site.
  - Gain: the button explains itself.
  - Cost: a small change to the design origin, and one more icon in the hero.
- **Route B: keep it as drawn.** The prototype is the design origin and it has no indicator. Record the J-12 deviation in DESIGN and in the F02 spec, and change nothing.
  - Gain: no change.
  - Cost: the toggle reads as a plain button that might go to another page.

Execute only the route the owner picks. With Route B, run only step B1.

## Problem

- [DirectoryPage.razor](../src/TaxBuddy.Web/Components/Pages/DirectoryPage.razor) lines 70–73:
  ```razor
  <details class="how-toggle md:hidden">
      <summary class="btn btn-sm">How it works</summary>
      <HowItWorksSteps />
  </details>
  ```
- [app.css](../src/TaxBuddy.Web/Styles/app.css) lines 3865–3872 hide the browser's own marker:
  ```css
    .how-toggle > summary {
      display: inline-flex;
      list-style: none;
    }

    .how-toggle > summary::-webkit-details-marker {
      display: none;
    }
  ```
- Prototype [index.html](../prototypes/index.html) line 1889: `<button class="btn sm" data-action="toggle-how" … aria-expanded="' + S.howOpen + '">How it works</button>`. It has no icon. The `aria-expanded` attribute is there for screen readers only.

## Target (Route A)

- The chevron icon (`Icon.razor` `chevron`, `<path d="M9 6l6 6-6 6"/>`) at 16 px after the label. It is decorative and hidden from screen readers; the button keeps its name, "How it works".
- Closed: it points right. Open: it points down, `rotate(90deg)`, turning in 140 ms. With reduced motion it switches at once, through the global block.

## Repo conventions

Icons follow text inside buttons with the `.btn` gap of 8 px, as the workspace links do with `icon('chevron',16)` in [service-workspace.js](../prototypes/service-workspace.js). In the site, `<Icon Name="chevron" Size="16" />`.

## Steps

**Route A**

1. **Prototype first.**
   - In `heroHTML`, line 1889: change the button's content to `'How it works' + icon('chevron', 16)`.
   - In the styles, add `[data-action="toggle-how"] .ic{transition:transform var(--dur)}` and `[data-action="toggle-how"][aria-expanded="true"] .ic{transform:rotate(90deg)}`.
2. Run the prototype checker. All pass.
3. **Site.**
   - [DirectoryPage.razor](../src/TaxBuddy.Web/Components/Pages/DirectoryPage.razor) line 71: `<summary class="btn btn-sm">How it works<Icon Name="chevron" Size="16" /></summary>`.
   - In [app.css](../src/TaxBuddy.Web/Styles/app.css), after `.how-toggle > summary::-webkit-details-marker { … }`, add:
     ```css
       /* The disclosure shows its state (unslop J-12). */
       .how-toggle > summary svg {
         transition: transform 140ms ease-out;
       }

       .how-toggle[open] > summary svg {
         transform: rotate(90deg);
       }
     ```
4. Record it in the F02 spec ([spec.md](../specs/brand-design-refresh/spec.md)) and in the DESIGN Directory line: "the phone How it works toggle shows a chevron that turns when open".

**Route B**

- B1. Add to [DESIGN](../docs/DESIGN.md), in the Directory line, and to the F02 spec: "The phone How it works toggle has no open/closed indicator, as drawn in the prototype; kept by the owner on <date> (unslop audit 2026-12-17, J-12)."

## Scope bounds

Only this toggle. The desktop introduction shows the steps without a toggle and doesn't change.

## Verification (Route A)

- **Prototype checker:** all pass. In the phone frame, open and close the toggle. The icon's computed `transform` is `none`, then `matrix(0, 1, -1, 0, 0, 0)`.
- **Build** (Release): 0 warnings. `DirectoryPageTests`: if a test asserts the exact `<summary class="btn btn-sm">How it works</summary>` markup, update it to the new markup. Grep the tests first.
- **Site** at 390 px, light and dark: screenshots of it closed and open. Without script it still works (`details`/`summary`). At 1440 px nothing changes.
