# Tax Buddy identity assets

Vector artwork written by the agent for this repository. Since 2026-12-18 it copies the owner's concept sheet at their request ("copy this exactly"): shapes, positions and colours were measured from the sheet and redrawn as vectors. The agent doesn't know who made the sheet or with what tool; confirm that before a trademark filing. The wordmark's letters are outlines from Quicksand Bold, except the drawn "y", so the SVGs need no installed font. Quicksand, in [fonts](fonts/OFL.txt), is the one third-party source here, under the SIL Open Font License 1.1, which allows its use in a logo. Source-code licensing remains PRD D16. Name/domain clearance has not been performed. No trademark register was searched for the mark; web surveys on 2026-11-19 (the bubble-T) and 2026-12-18 (the two bubbles) are the only originality checks.

## History

- 2026-11-11: the first identity was created under the user's delegated branding brief: a ledger with a speech corner on a forest tile, and a lowercase geometric wordmark, as Kuwenta.
- 2026-11-12: the user renamed the app to Tax Buddy. The agent redrew the wordmark as "tax buddy" in the same strokes, widened the logo canvas from 254 to 280 units, and renamed the files from `kuwenta-*` to `taxbuddy-*`. The symbol and favicon were unchanged.
- 2026-11-18: the user chose a new logo from three proposals and asked for it across the app ([F02 BD12](../../specs/brand-design-refresh/spec.md#logo-replaced-2026-11-18-bd12)). The five files below were replaced under the same names; the logo canvas is now 258 × 48 units. The proposals and the generator are in [logo-directions](../logo-directions/README.md). Evidence dated before this change shows the earlier logo.
- 2026-11-19: the user asked for one font style matching the logo. Quicksand was added in `fonts/` for the prototype's and the site's text ([F02 BD13](../../specs/brand-design-refresh/spec.md#one-typeface-2026-11-19-bd13)). The logo itself stays drawn paths and does not use the font.
- 2026-11-19: the wordmark's strokes became filled outlines, and the directory's decorative illustration took the same bubble. A preliminary web survey of similar marks was made ([record](../../docs/delivery/evidence/2026-11-19-f02-logo-outlines-hero.md)); it is not clearance.
- 2026-12-16: the owner chose the identity direction A · Resibo ([F02 BD21](../../specs/brand-design-refresh/spec.md#resibo-applied-to-the-prototype-and-the-site-2026-12-16-bd21)). The five files were recoloured from forest to Resibo's carbon indigo; the shapes are unchanged. Evidence dated before this change shows the forest colours.
- 2026-12-17: the owner chose Signal, charcoal and green ([F02 BD24](../../specs/brand-design-refresh/spec.md#signal-charcoal-and-green-rail-navigation-and-motion-2026-12-17-bd24)); the five files were recoloured to its ink and green.
- 2026-12-18: the owner adopted the "Chat + People" concept ([F02 BD31](../../specs/brand-design-refresh/spec.md#the-chat--people-logo-adopted-2026-12-18-bd31)). The symbol in the five files became two speech bubbles, written by the [generator](../logo-directions/README.md) under the same names. A first drawing used the site's colours and the old wordmark; the owner then sent a second sheet and asked to "copy this exactly", so the shapes, colours and letters are now the sheet's, finished on 2026-12-19. The logo canvas is now 207 × 48 units. `apple-touch-icon.png` was added. A preliminary web survey of similar marks found no close match ([record](../../docs/delivery/evidence/2026-12-18-f02-bd31-chat-people-logo.md)); it is not clearance. Evidence dated before this change shows the bubble-T.

## Files

| Asset | Use |
|---|---|
| [Light logo](taxbuddy-logo-light.svg) | Full identity on white or warm paper |
| [Dark logo](taxbuddy-logo-dark.svg) | Full identity on dark surfaces |
| [Icon](taxbuddy-icon.svg), [dark icon](taxbuddy-icon-dark.svg) | The rail, the phone app bar, sign-in |
| [Favicon](favicon.svg) | The symbol on a 16-unit grid; it follows the browser's colour scheme |
| [iOS icon](apple-touch-icon.png) | 180 px PNG for iOS home screens, linked as `apple-touch-icon`: the symbol in pale mint on a green tile. iOS rounds the corners |

The symbol is two overlapping speech bubbles: you in front, with three dots, and your accountant behind, a little smaller, lower and to the right, each with its tail on its outer side. A gap is cut around the front bubble, so a one-colour version still reads as two. It is not a verification badge. The front bubble is green `#166D52` and the back bubble slate `#3A4F60`; on dark surfaces mint `#A1F4D0` and `#BFF5DF`. The favicon is the same symbol, dots included, and switches to the dark pair with the browser's colour scheme. The wordmark is "Tax Buddy" in title case: "Tax" in `#20343A` and "Buddy" in the green (`#EAF4F0` and `#29CE7B` on dark surfaces). Its letters are filled outlines; some letters are made of overlapping closed shapes, so have them merged into single contours before print or a trademark filing. These colours are the logo's own, not the site's tokens.

Until 2026-12-18 the symbol was a round speech bubble with one square corner, holding a solid T cut out of it. Its colours were ink `#1E332C` and forest `#245C46` (`#EEF1E7` and sage `#B7D8A4` on dark surfaces) until 2026-12-16, then Resibo's ink `#1E1B3A` and carbon indigo `#3B3486` (`#EEEBFA` and lavender `#BDB5FF`), and Signal's from 2026-12-17.

## Usage

- Show the full logo at 161 × 37 CSS px in the footer, and no narrower than 120 px. Use the icon at 24 CSS px or larger; below that use the favicon.
- Keep clear space of one quarter of the icon's width on every side.
- Pair light assets with light surfaces, dark assets with dark surfaces. Preserve proportions and avoid shadows, outlines or unapproved colour changes.
- Standalone logos have accessible titles. In an HTML header with the adjacent name, use `alt=""` on the icon to avoid announcing the name twice.

[DESIGN](../../docs/DESIGN.md#visual-system) owns the palette and UI identity. The site loads copies of these files, the PNG included, from `src/TaxBuddy.Web/wwwroot/images`; keep the two folders the same. One-colour, white, stacked and app-icon versions are in [logo-directions/d-chat-people](../logo-directions/d-chat-people/preview.html); the bubble-T's are in [c-t-account](../logo-directions/README.md).
