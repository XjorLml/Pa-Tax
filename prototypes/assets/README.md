# Tax Buddy identity assets

Since 2026-12-22 the logo files are the owner's asset pack ([F02 BD35](../../specs/brand-design-refresh/spec.md#the-owners-asset-pack-2026-12-22-bd35)), kept as supplied in [e-chat-people-pack](../logo-directions/e-chat-people-pack/README.md), adapted by the agent for use as images. The agent doesn't know who made the pack or with what tool; confirm that before a trademark filing. The wordmark's letters are outlines from Quicksand Bold, so the SVGs need no installed font. Quicksand, in [fonts](fonts/OFL.txt), is the one third-party source here, under the SIL Open Font License 1.1, which allows its use in a logo. Source-code licensing remains PRD D16. Name/domain clearance has not been performed. No trademark register was searched for the mark; web surveys on 2026-11-19 (the bubble-T) and 2026-12-18 (the two bubbles) are the only originality checks.

## History

- 2026-11-11: the first identity was created under the user's delegated branding brief: a ledger with a speech corner on a forest tile, and a lowercase geometric wordmark, as Kuwenta.
- 2026-11-12: the user renamed the app to Tax Buddy. The agent redrew the wordmark as "tax buddy" in the same strokes, widened the logo canvas from 254 to 280 units, and renamed the files from `kuwenta-*` to `taxbuddy-*`. The symbol and favicon were unchanged.
- 2026-11-18: the user chose a new logo from three proposals and asked for it across the app ([F02 BD12](../../specs/brand-design-refresh/spec.md#logo-replaced-2026-11-18-bd12)). The five files below were replaced under the same names; the logo canvas is now 258 × 48 units. The proposals and the generator are in [logo-directions](../logo-directions/README.md). Evidence dated before this change shows the earlier logo.
- 2026-11-19: the user asked for one font style matching the logo. Quicksand was added in `fonts/` for the prototype's and the site's text ([F02 BD13](../../specs/brand-design-refresh/spec.md#one-typeface-2026-11-19-bd13)). The logo itself stays drawn paths and does not use the font.
- 2026-11-19: the wordmark's strokes became filled outlines, and the directory's decorative illustration took the same bubble. A preliminary web survey of similar marks was made ([record](../../docs/delivery/evidence/2026-11-19-f02-logo-outlines-hero.md)); it is not clearance.
- 2026-12-16: the owner chose the identity direction A · Resibo ([F02 BD21](../../specs/brand-design-refresh/spec.md#resibo-applied-to-the-prototype-and-the-site-2026-12-16-bd21)). The five files were recoloured from forest to Resibo's carbon indigo; the shapes are unchanged. Evidence dated before this change shows the forest colours.
- 2026-12-17: the owner chose Signal, charcoal and green ([F02 BD24](../../specs/brand-design-refresh/spec.md#signal-charcoal-and-green-rail-navigation-and-motion-2026-12-17-bd24)); the five files were recoloured to its ink and green.
- 2026-12-18: the owner adopted the "Chat + People" concept ([F02 BD31](../../specs/brand-design-refresh/spec.md#the-chat--people-logo-adopted-2026-12-18-bd31)). The symbol in the five files became two speech bubbles, written by the [generator](../logo-directions/README.md) under the same names. A first drawing used the site's colours and the old wordmark; the owner then sent a second sheet and asked to "copy this exactly", so the shapes, colours and letters are now the sheet's, finished on 2026-12-19. The logo canvas is now 207 × 48 units. `apple-touch-icon.png` was added. A preliminary web survey of similar marks found no close match ([record](../../docs/delivery/evidence/2026-12-18-f02-bd31-chat-people-logo.md)); it is not clearance. Evidence dated before this change shows the bubble-T.
- 2026-12-22: the owner sent an asset pack, "update the assets using these" ([F02 BD35](../../specs/brand-design-refresh/spec.md#the-owners-asset-pack-2026-12-22-bd35)). The five files and the PNG now hold its drawing and colours. Adapted: the lockups' text converted to Quicksand Bold outlines, their background boxes removed and their canvas cropped from 390 × 76 to 266 × 60; the dark icon taken from the dark lockup; the favicon given a dark-scheme rule; the iOS PNG rendered from the app icon without its rounded corners. Evidence dated before this change shows BD31's drawing.

## Files

| Asset | Use |
|---|---|
| [Light logo](taxbuddy-logo-light.svg) | Full identity on white or warm paper |
| [Dark logo](taxbuddy-logo-dark.svg) | Full identity on dark surfaces |
| [Icon](taxbuddy-icon.svg), [dark icon](taxbuddy-icon-dark.svg) | The rail, the phone app bar, sign-in |
| [Favicon](favicon.svg) | The symbol; it follows the browser's colour scheme |
| [iOS icon](apple-touch-icon.png) | 180 px PNG for iOS home screens, linked as `apple-touch-icon`: the symbol in white and pale green on a green tile. iOS rounds the corners |

The symbol is two overlapping speech bubbles: you in front, with three dots and the tail at the bottom left, and your accountant behind, smaller and to the right, with the tail at the bottom right. It is not a verification badge. The front bubble is green `#245C46` with white dots and the back bubble charcoal `#1F2937`; on dark surfaces `#35A879` with dots `#0B0F14`, and `#F8FAFC`. The favicon is the same symbol and switches to the dark colours with the browser's colour scheme. The wordmark is "Tax Buddy" in title case: "Tax" in the charcoal and "Buddy" in the green (`#F8FAFC` and `#35A879` on dark surfaces). Its letters are Quicksand's outlines, some made of overlapping closed shapes, so have them merged into single contours before print or a trademark filing. These colours are the logo's own, not the site's tokens. From 2026-12-18 to 2026-12-22 the symbol was BD31's drawing from the concept sheet, with a gap cut round the front bubble, in `#166D52` and slate `#3A4F60` (`#A1F4D0` and `#BFF5DF` on dark surfaces), and a drawn "y".

Until 2026-12-18 the symbol was a round speech bubble with one square corner, holding a solid T cut out of it. Its colours were ink `#1E332C` and forest `#245C46` (`#EEF1E7` and sage `#B7D8A4` on dark surfaces) until 2026-12-16, then Resibo's ink `#1E1B3A` and carbon indigo `#3B3486` (`#EEEBFA` and lavender `#BDB5FF`), and Signal's from 2026-12-17.

## Usage

- Show the full logo at 161 × 36 CSS px in the footer, and no narrower than 120 px. Use the icon at 24 CSS px or larger; below that use the favicon.
- Keep clear space of one quarter of the icon's width on every side.
- Pair light assets with light surfaces, dark assets with dark surfaces. Preserve proportions and avoid shadows, outlines or unapproved colour changes.
- Standalone logos have accessible titles. In an HTML header with the adjacent name, use `alt=""` on the icon to avoid announcing the name twice.

[DESIGN](../../docs/DESIGN.md#visual-system) owns the palette and UI identity. The site loads copies of these files, the PNG included, from `src/TaxBuddy.Web/wwwroot/images`; keep the two folders the same. The pack's one-colour, white and app-icon versions are in [logo-directions/e-chat-people-pack](../logo-directions/e-chat-people-pack/README.md); BD31's are in [d-chat-people](../logo-directions/d-chat-people/preview.html), the bubble-T's in [c-t-account](../logo-directions/README.md).
