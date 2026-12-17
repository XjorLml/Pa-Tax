# 005 · Task status and stars come from the icon set

**Blocking status:** `TOUCHES-DS`. It adds two icons, `circle` and `star`, to the house icon set: [Icon.razor](../src/TaxBuddy.Web/Components/Shared/Icon.razor) and the prototype's `ICONS` in `index.html`. Not `REQUIRES-APPROVAL`: the shapes and colours stay the same; only the font they came from changes.

Canon `public-2026.11.06-1` (checksum `2ff9cedd…ab78f`). Rules **ST-1** "Icons come from one chosen set" and **KR-11** "Icon stroke matches the adjacent text"; judgement. Severity: **Medium**. Audit of 2026-12-17.

## Problem

Three interface symbols are typed characters, not icons from the set:

- **Task status in the service workspace.** [ServicePage.razor](../src/TaxBuddy.Web/Components/Pages/ServicePage.razor) lines 118 and 151:
  ```razor
  <span aria-hidden="true">@(task.Status == ServiceTaskStatus.Completed ? "✓" : "○")</span>
  ```
- **Rating stars.** [Stars.razor](../src/TaxBuddy.Web/Components/Shared/Stars.razor) line 7:
  ```razor
  <span class="@(i <= Filled ? "star on" : "star")" aria-hidden="true">★</span>
  ```
- **Star picker.** [ReviewPage.razor](../src/TaxBuddy.Web/Components/Pages/ReviewPage.razor) line 81: `<label … class="starbtn"><span aria-hidden="true">★</span>…`

✓ (U+2713), ○ (U+25CB) and ★ (U+2605) are outside the `unicode-range` of the Quicksand files (`app.css:6–13`). So the browser draws them in whatever system font it has, and their weight, size and shape change from device to device. Everywhere else the site uses its own line icons (`Icon.razor`: 24 × 24 grid, stroke 2, round caps).

The prototype does the same:
- index.html line 2145: `★` in `starsHTML`
- index.html line 2198: the star picker
- [service-workspace.js](../prototypes/service-workspace.js) line 190: `t.status===states[3]?'✓':'○'`

## Target

- Done task: `<Icon Name="check" Size="16" />`; this icon already exists.
- Open task: a new icon `circle`: `<circle cx="12" cy="12" r="8"/>`.
- Star: a new icon `star`, drawn on the set's grid: `<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z"/>`. It is filled with `currentColor` so it reads as solid, like the glyph it replaces: `.stars svg, .starbtn svg { fill: currentColor; }`.
- Sizes: 16 px in task rows (14 px text); 15 px in `.stars` (its `font-size: 15px`, `app.css:3288`); 24 px in `.starbtn` (its `font-size: 24px`, `app.css:3468`).
- Colours, labels and `aria-hidden` don't change. Stars stay `.star` / `.star.on`, which colour the icon through `currentColor`.

## Repo conventions

Icons are added as one line to the `Paths` dictionary in `Icon.razor`, for example `["check"] = """<path d="M5 12l5 5L20 7"/>""",`. The prototype has the same map, `ICONS` in index.html, starting at line 874 (`check: '<path d="M5 12l5 5L20 7"/>',`). The prototype draws an icon with `icon(name, size)` (index.html line 908). `service-workspace.js` already calls it, for example `icon('file',16)`.

## Steps

1. **Prototype first.**
   1. In `ICONS` ([index.html](../prototypes/index.html) from line 874), add `circle: '<circle cx="12" cy="12" r="8"/>',` and `star: '<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z"/>',`.
   2. Line 2145: replace `'" aria-hidden="true">★</span>'` with `'" aria-hidden="true">' + icon('star', 15) + '</span>'`.
   3. Line 2198: replace the `★` inside the `starbtn` button with `icon('star', 24)`.
   4. Add `.stars svg,.starbtn svg{fill:currentColor}` next to `.star.on` (line 458).
   5. [service-workspace.js](../prototypes/service-workspace.js) line 190: replace `'<span aria-hidden="true">'+(t.status===states[3]?'✓':'○')+'</span>'` with `(t.status===states[3]?icon('check',16):icon('circle',16))`. `icon()` already sets `aria-hidden="true"`.
2. Run the prototype checker. All checks pass.
3. **Site.**
   1. In `Icon.razor`, add `["circle"] = """<circle cx="12" cy="12" r="8"/>""",` and `["star"] = """<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z"/>""",` after `["check"]`.
   2. ServicePage.razor lines 118 and 151: replace the `<span aria-hidden="true">@(… ? "✓" : "○")</span>` with `<Icon Name="@(task.Status == ServiceTaskStatus.Completed ? "check" : "circle")" Size="16" />`.
   3. Stars.razor line 7: keep the `span` with its class and `aria-hidden`. Replace `★` with `<Icon Name="star" Size="15" />`.
   4. ReviewPage.razor line 81: replace `<span aria-hidden="true">★</span>` with `<Icon Name="star" Size="24" />`. `Icon` is already hidden from screen readers.
   5. In [app.css](../src/TaxBuddy.Web/Styles/app.css), after `.star.on { … }` (line 3299), add `.stars svg, .starbtn svg { fill: currentColor; }`.
4. Update the [DESIGN](../docs/DESIGN.md) icon note, if it lists the icon names: add `circle` and `star`.

## Scope bounds

- Don't change the star colours, their count, the picker's radio inputs or the screen-reader labels.
- Don't touch the email templates: emails can't use the SVG set.
- No other icons are to be redrawn.

## Verification

- **Prototype checker:** all pass. No text node in the rendered prototype contains ✓, ○ or ★. Check with `document.body.innerText.match(/[✓○★]/)`, which returns `null`, on the profile, review, and workspace screens.
- **Build** (Release): 0 warnings.
- **Tests:** `dotnet test tests/TaxBuddy.Web.Tests`. Grep the tests for `★`, `✓` and `○` first; none were found on 2026-12-17. The review, profile and service tests pass. They need the local database route ([SETUP](../docs/SETUP.md)).
- **Screenshots** at 390 and 1440 px, light and dark:
  - an accountant profile with reviews;
  - the review page, with a star picked;
  - a service workspace with both done and open tasks.
  The stars look solid and are coloured as before, and the task marks line up with the 14 px task text.
