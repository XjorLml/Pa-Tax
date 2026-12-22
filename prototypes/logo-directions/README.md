# Tax Buddy logo directions

**The owner's asset pack, E, is adopted since 2026-12-22 ([F02 BD35](../../specs/brand-design-refresh/spec.md#the-owners-asset-pack-2026-12-22-bd35)); direction D was the logo from 2026-12-18 ([F02 BD31](../../specs/brand-design-refresh/spec.md#the-chat--people-logo-adopted-2026-12-18-bd31)); A to D are kept as history.** Direction C was the logo from 2026-11-18 to 2026-12-18. Three logo directions drawn by the agent on 2026-11-18 from the owner's logo brief of the same date. The owner reworked direction C and then said "update the docs then implement this to the entire app" ([F02 BD12](../../specs/brand-design-refresh/spec.md#logo-replaced-2026-11-18-bd12)). The adopted files are in [assets](../assets/README.md), and [DESIGN](../../docs/DESIGN.md#visual-system) describes the identity. Name and domain clearance remain PRD D01 and have not been performed. No trademark register was searched for these marks; web surveys of 2026-11-19 ([record](../../docs/delivery/evidence/2026-11-19-f02-logo-outlines-hero.md)) and 2026-12-18 ([record](../../docs/delivery/evidence/2026-12-18-f02-bd31-chat-people-logo.md#similar-marks-bd31-o3)) cover directions C and D only.

Directions A, B and C are original code-native vector artwork: no third-party artwork, icons, downloaded fonts or traced logos. Direction D copies the owner's concept sheet at their request, measured from its pixels, and its letters are outlines of Quicksand Bold ([SIL OFL 1.1](../assets/fonts/OFL.txt)) with a drawn "y". No SVG of A to D depends on an installed font; the pack in E is kept as supplied, and its lockups use live Quicksand text, which the adopted copies turn into outlines. In directions A and B the letters are stroked centre lines. In C they are filled outlines since 2026-11-19. In C and D some letters are overlapping closed shapes, not yet merged into single contours.

| Direction | Idea |
|---|---|
| [A: the speaking page](a-speaking-page/logo-horizontal.svg) | A ledger page with a folded corner that grows a speech tail. Closest to the current symbol |
| [B: the open spread](b-open-spread/logo-horizontal.svg) | Two facing speech bubbles meet at a spine and form an open ledger |
| [C: the T-account](c-t-account/logo-horizontal.svg) | A circle with one square corner for the speech tail, holding one solid T: the rule of a T-account and the T of Tax Buddy. Reworked on 2026-11-18 at the owner's request, each version replacing the last: "more modern and eye catching" (a rounded bubble with a triangular tail became the circle, with the T cut in two); "make the T as one" with a taxi checker band; then the taxi design was removed ("not so good"), leaving the solid T |
| [D: the chat + people](d-chat-people/preview.html) | Adopted 2026-12-18 to 2026-12-22 ([F02 BD31](../../specs/brand-design-refresh/spec.md#the-chat--people-logo-adopted-2026-12-18-bd31)). The owner's Concept 1, copied from the second concept sheet they supplied ("copy this exactly"): two connected speech bubbles, you in front with three dots and your accountant behind, a gap between them, with the sheet's own colours and letters |
| [E: the owner's asset pack](e-chat-people-pack/README.md) | **Adopted 2026-12-22** ([F02 BD35](../../specs/brand-design-refresh/spec.md#the-owners-asset-pack-2026-12-22-bd35)). The same idea as D, redrawn in the owner's pack: a green front bubble with white dots over a charcoal one, and Quicksand Bold text. Kept as supplied; not written by `generate.py` |

## Files in each folder

| File | Use |
|---|---|
| `symbol.svg`, `logo-horizontal.svg`, `logo-stacked.svg` | Full colour on light surfaces: forest `#245C46` symbol, ink `#1E332C` wordmark |
| `*-reversed.svg` | Dark surfaces (`#111C18`): sage `#B7D8A4` symbol, `#EEF1E7` wordmark |
| `*-forest.svg`, `*-black.svg`, `*-white.svg` | One colour |
| `app-icon.svg`, `app-icon-512.png`, `app-icon-192.png` | Forest tile with a paper symbol |
| `favicon.svg`, `favicon-32.png`, `favicon-16.png` | Simplified glyph on a 16-unit grid, drawn for 16 px |

Direction A uses a second colour for the folded corner (sage on light, `#EEF1E7` on dark); the symbols of B and C are one colour. Direction C has a heavier wordmark in two tones ("Tax" in ink, "Buddy" in forest; `#EEF1E7` and sage when reversed), a sage symbol on the forest tile of its app icon, and a favicon where the symbol fills the square with no tile. All files have transparent backgrounds.

**Direction D** has its own set, in the sheet's colours: `symbol`, `logo-horizontal` and `logo-stacked`, each plain (green `#166D52` front bubble and "Buddy", slate `#3A4F60` back bubble, "Tax" in `#20343A`), `-reversed` (mint `#A1F4D0` and `#BFF5DF` bubbles, "Tax" `#EAF4F0`, "Buddy" `#29CE7B`), `-ink` (one colour, `#20343A`) and `-white`. It also has:
- `app-icon.svg`: the rounded green tile with both bubbles in `#E6FBF3` and the dots in `#2EAE7A`;
- `app-icon-square.svg` and `apple-touch-icon.png`: the same tile without rounded corners, at 180 × 180 px for iOS, which rounds its own;
- `favicon.svg`: the symbol on a 16-unit grid, dots included, as on the sheet's browser tab. It takes the reversed colours with the browser's dark colour scheme (`prefers-color-scheme`), so it stays visible on a dark tab strip.

[preview.html](d-chat-people/preview.html) lays them out like the concept sheet. The dots and the gap are cut out of the shapes, so the surface shows through them, as with C's T; only the app icon paints its dots.

## Usage

- **Clear space:** one quarter of the symbol's width on every side of the symbol or lockup.
- **Minimum size:** horizontal lockup 120 px wide; stacked lockup 96 px wide; symbol 24 px. Below 24 px use the favicon.
- Pair light files with light surfaces and reversed files with dark surfaces. Keep proportions; no shadows, outlines, gradients or other colours.

## Rebuild

`generate.py` writes the SVGs of directions A to D: `python3 generate.py .` from this folder. Since BD35 it no longer writes the adopted files in [assets](../assets/README.md); they are the pack's, adapted once by the agent on 2026-12-22:

- the lockups (`lockup-light.svg`, `lockup-dark.svg`): background box removed, `viewBox` `5 9 266 60`, and each `<text>` replaced by a path of the same colour: Quicksand Bold (`../assets/fonts/quicksand-latin.woff2` set to weight 700 with fontTools 4.69.1), laid out by HarfBuzz (uharfbuzz) at the pack's size, 39, and positions, x 87 and 153, baseline 51;
- `taxbuddy-icon.svg` is `symbol-color.svg`; `taxbuddy-icon-dark.svg` is the dark lockup's symbol in the same file frame;
- `favicon.svg` is the pack's, with the dark lockup's colours under `prefers-color-scheme: dark`;
- `apple-touch-icon.png` is `app-icon-512.svg` without `rx="112"`, rendered at 180 × 180 with the Playwright Chromium headless shell.

Copy the five SVGs and the PNG to `src/TaxBuddy.Web/wwwroot/images` as well.

From BD21 to BD31 the adopted files were recoloured by hand, to Resibo indigo and then to Signal green (BD24), while this script still wrote them in 2026-11-18's forest. From BD31 (2026-12-18) to BD35 (2026-12-22) its adopted block wrote them again, so a run with a second folder reproduced them byte for byte; that block was removed with BD35.
