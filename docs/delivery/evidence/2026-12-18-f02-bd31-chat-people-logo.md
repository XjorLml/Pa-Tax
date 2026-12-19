# F02 BD31: the chat + people logo, from assets to the site

## Identity and attribution

- Date/time and timezone: 2026-12-18, about 13:40 to 14:15 +08:00.
- Observer: agent-observed (Claude Code), on the owner's request "convert this into assets and plan on updating the icons and such", with the concept sheet "Concept 1 — The Chat + People" attached.
- Requirements/scenarios/procedures: [F02 BD31](../../../specs/brand-design-refresh/spec.md#the-chat--people-logo-adopted-2026-12-18-bd31), BD31a on the proposal; BD31b to BD31d in the [rollout](#rollout-2026-12-18); all four again on [the exact copy](#the-exact-copy-2026-12-19), which is the current logo. The sections before it describe the first drawing, since replaced.
- Source revision and working-tree changes:
  - `ec1cc08` (`develop`), with another session's uncommitted BD29 and BD30 work left as it was.
  - This change adds direction D to `prototypes/logo-directions/generate.py` (SHA-256 prefix `b22c43885466f66d`) and writes 17 files to `prototypes/logo-directions/d-chat-people/`. The combined SHA-256 of their `sha256sum` listing starts `2c2fecb7e88e5515`.
- Artifact: the owner's sheet, a 154 × 445 px screenshot, kept as [concept-sheet.png](2026-12-18-f02-bd31-chat-people-logo/concept-sheet.png) (SHA-256 prefix `8cb6bf797d3a2d37`).
- Environment: WSL2 Ubuntu 24.04.1, Python 3, the Playwright Chromium headless shell (build 1255) for screenshots and the PNG.
- Preconditions/fixtures: none. No site, database or account was used.

## Execution

| Procedure / command | Expected result | Actual observation / exit code | Outcome |
|---|---|---|---|
| Read the sheet at 4× and 8×; sample its colours from a canvas | Its shapes, versions and colours legible | Two round bubbles with tails at bottom left and bottom right, three dots in the front one, a gap between them. Green about `#187854`, back bubble slate about `#3B4D5C`, ink about `#1E3232`. Versions: horizontal, light, dark, one colour, tab, a 180 px app icon, and 16 to 100 px | Done |
| `python3 generate.py .` in `prototypes/logo-directions` | D written; A, B and C unchanged; the adopted files untouched | "ok"; `git status` shows only `generate.py` changed and the new folder; `prototypes/assets` unchanged | Pass |
| Parse every SVG in `d-chat-people` | Well-formed XML | All 15 SVGs parse | Pass |
| Screenshot [preview.html](2026-12-18-f02-bd31-chat-people-logo/preview.png) at 1180 px | The sheet's versions, legible at each size | As expected. The symbol still reads as two bubbles at 16 px, without dots | Pass (BD31a) |
| [Close-ups](2026-12-18-f02-bd31-chat-people-logo/closeup-light-scheme.png) at 240, 160, 32, 24 and 16 px, with the light and the [dark](2026-12-18-f02-bd31-chat-people-logo/closeup-dark-scheme.png) colour scheme (`--blink-settings=preferredColorScheme=0`, where `matchMedia` reported dark) | The favicon's back bubble is charcoal in light and `#F5F5F4` in dark, and its front bubble `#2BC864` in dark | As expected. `--force-dark-mode` had no effect in the headless shell | Pass |
| Render `apple-touch-icon.png` from `app-icon-square.svg` | 180 × 180 px, full-bleed green | 180 × 180, 4379 bytes | Pass |

A first drawing hid most of the back bubble. It was redrawn smaller and further apart, closer to the sheet, before the screenshots above.

Artifacts/logs: this record's folder holds the sheet, the preview and the two close-ups. Nothing sensitive.

## Restoration and limits

No device settings or data were changed. The scratch renders stay in the session scratchpad.

Not exercised in this part: the survey and the rollout, which follow.

## Similar marks (BD31-O3)

Agent-observed on 2026-12-18 at about 14:16 +08:00, after the owner's "go with your recommendations and apply it". Four web searches with generic terms: the TaxBuddy name in the Philippines; two overlapping green speech bubbles for a tax or accountant app; a green chat bubble with three dots; Font Awesome's two-bubble icon. The notes come from the search results' summaries; the pages weren't opened, and no trademark register was searched.

| Mark | What the results say | Against D |
|---|---|---|
| Tax and accounting brands | None with two overlapping green bubbles. The nearest is a "Tax Wise" logo template with one message cloud ([produkto.io](https://produkto.io/logo-templates/tax-wise)). Accountable, an accounting app, uses greens; its shape isn't described ([accountable.eu](https://www.accountable.eu/en-be/blog/rebranding-accountable/)) | No close match |
| Font Awesome's `comments` icon | Two outline bubbles, in the set since v2.0 ([fontawesome.com](https://fontawesome.com/v4.7/icon/comments-o)) | The same idea, as a generic icon |
| Google Chat, since 2023 | Two bubbles, one inside the other, green with blue and yellow ([9to5Google](https://9to5google.com/2023/11/05/new-google-chat-logo/), [Android Central](https://www.androidcentral.com/apps-software/new-google-chat-logo-revealed)) | Two bubbles, but nested and in several colours |
| Apple Messages | One white bubble on a green tile ([Messages](https://logos-world.net/messages-logo/), [iMessage](https://logos-world.net/imessage-logo/)) | One bubble; its green tile is like D's app icon |
| WhatsApp | A green bubble holding a white phone handset; the results note the logo is a protected trademark ([messaging logos](https://vectorseek.com/top-lists/20-messaging-and-chat-app-logos-popular-messaging-platforms-and-their-brand-identities/)) | One bubble with a handset |
| A filed US mark, serial 99798727 | A green chat bubble fading to blue, with a white arc, not dots ([Justia](https://trademarks.justia.com/997/98/n-99798727.html)) | One bubble |
| Stock logos | Green message-bubble logos from logo makers ([BrandCrowd](https://www.brandcrowd.com/maker/logo/green-message-bubble-122634/details)) | Generic |
| TaxBuddy in the Philippines | Nothing about a mark; the name survey of 2026-11-16 stands | None |

Conclusion: no close match. The risk is the one the sheet names: two chat bubbles are a common idea, so the symbol is weakly distinctive on its own, and the wordmark carries the name. This is not clearance (PRD D01).

## Rollout, 2026-12-18

- Time: about 14:25 to 15:40 +08:00. Agent-observed, on the owner's "go with your recommendations and apply it", with BD31-O1 to O3 taken as recommended.
- Source: `82e0bea` (`develop`) with uncommitted work. Another session's uncommitted BD32 work (the account button) was in the same tree, in `prototypes/index.html`, `prototypes/taxbuddy.css`, `tools/check_prototype.mjs`, `SiteUser.razor` and `app.css`. It was left as it was, and the checker and test runs below include it.
- Changed, with SHA-256 prefixes: the generator `f32d48ef8bc3faf0`; the five logo files and `apple-touch-icon.png` together `09d50903ccd1ff39`, the same in `prototypes/assets` and `src/TaxBuddy.Web/wwwroot/images`; `App.razor` `a20e1b6b08e1805d`; the new `BrandIconTests.cs` `19142dc965c39b6b`; `check_prototype.mjs` `483a9820b8002d7f`, with BD32's checks. The `d-chat-people` folder is unchanged (`2c2fecb7e88e5515`).
- Environment: WSL2 Ubuntu 24.04.1; .NET SDK 11.0.100; Node through nvm; the Playwright headless shell, HeadlessChrome 159.0.8154.6; PostgreSQL 17.11 (zonky binaries from Maven Central, SHA-1 checked) on 127.0.0.1:55433 in the session scratchpad.
- Fixtures: a throwaway database with the synthetic development seed (8 listed profiles, 1 unlisted). The Brevo key and the sender address were blank, so no email could be sent. Visitor pages only; no account signed in.

| Procedure / command | Expected result | Actual observation / exit code | Outcome |
|---|---|---|---|
| `python3 generate.py . ../assets` in `prototypes/logo-directions` | The five adopted files become D in Signal colours; directions A to D unchanged | "ok"; `git status` showed only the five files and the generator changed. The light logo equals D's `logo-horizontal.svg` and the dark one `logo-horizontal-reversed.svg`, byte for byte | Pass |
| Copy the five files and the PNG to both folders; parse every SVG | The same bytes in both; well-formed | The combined hashes are equal; all parse | Pass |
| `dotnet build -c Release` | No warnings or errors | 0 warnings, 0 errors | Pass |
| `dotnet test`, unit and web, on the local database | All pass | Unit 244 of 244; web 252 of 252, with the new `BrandIconTests` | Pass (BD31d) |
| `node tools/check_prototype.mjs` | All pass, with the two BD31 checks | The first run passed 562 of 562. A second, after BD32's checks were added, stopped at 138 of 139 on "plum dark: palette applied with token-coloured logo", a history palette with the inline bubble-T; its failure screenshot shows that page and logo as expected. The third run, with no change, passed 564 of 564. Taken as a timing flake | Pass (BD31b) |
| The running site's home page head, with `curl` | Both icon links, both served | `images/favicon.d0n473grz8.svg`: 200, `image/svg+xml`, 489 bytes. `images/apple-touch-icon.81ov3b7n2r.png`: 200, `image/png`, 4379 bytes | Pass (BD31d) |
| Screenshots of the running site: [home 1440 light](2026-12-18-f02-bd31-chat-people-logo/site-home-1440-light.png), [home 390 dark](2026-12-18-f02-bd31-chat-people-logo/site-home-390-dark.png), [sign-in 1440 dark](2026-12-18-f02-bd31-chat-people-logo/site-signin-1440-dark.png), [sign-in 390 light](2026-12-18-f02-bd31-chat-people-logo/site-signin-390-light.png) | The two bubbles in the rail (40 px), the phone app bar (30 px), sign-in (64 px) and the footer's logo | As expected in all four: green and ink in light, bright green and near-white in dark. The first phone sign-in shot was caught during the page's fade-in; a longer time budget showed it in full. Six more shots were taken but not reviewed, and were deleted | Pass (BD31b) |
| Prototype screenshots: [desktop dark](2026-12-18-f02-bd31-chat-people-logo/prototype-desktop-dark.png), [phone sign-in light](2026-12-18-f02-bd31-chat-people-logo/prototype-phone-light.png) | The same in the prototype, and in its frame's tab icon | As expected | Pass (BD31b) |
| The favicon in each colour scheme | As on the proposal | The adopted `favicon.svg` is the same file as D's, screened above | Pass (BD31c), by the file's identity |

Cleanup: the site and the database were stopped; the database, the binaries, the password file, the logs and the scratch screenshots were deleted. Port 55432 was in use by another process, probably the other session's database, and was left alone.

Not exercised:
- real iOS or Android devices, so the home-screen icon itself;
- the favicon in real browsers' tab strips;
- signed-in pages, which use the same `BrandIcon` and `BrandLogo` files;
- the prototype's history identities by eye; the checker covers their inline logo;
- print, and a trademark register search.

Acceptance decision: pending the owner's walkthrough (G9).

## The exact copy, 2026-12-19

- Time: measured and drawn on the evening of 2026-12-18; refitted, applied and checked on 2026-12-19, about 08:53 to 09:15 +08:00. Agent-observed.
- Request: the owner attached a second sheet and wrote "copy this exactly". It replaces the first drawing above, its Signal colours and the charcoal back bubble (BD31-O2).
- Artifact: the second sheet, 263 × 333 px, kept as [concept-sheet-2.png](2026-12-18-f02-bd31-chat-people-logo/concept-sheet-2.png) (SHA-256 prefix `914d333da2c857ce`).
- Source: `048e8f3` (`develop`) with uncommitted work. Another session's uncommitted BD33 work (page titles, section cards, entrances) was in the same tree. It was left as it was, and the runs below include it.
- Changed, with SHA-256 prefixes: the generator `35dd4c6a2092ebd6`; `taxbuddy-logo-light.svg` `009378914c4525ad`, `taxbuddy-logo-dark.svg` `bdfc8cf7863b97b1`, `taxbuddy-icon.svg` `4d100c2a473d3960`, `taxbuddy-icon-dark.svg` `e05c9585b45debd6`, `favicon.svg` `ae950d1f2a4bfdf0` and `apple-touch-icon.png` `8dd83efaa0030a26`, the same in `prototypes/assets` and `src/TaxBuddy.Web/wwwroot/images`; `BrandLogo.razor` `d4465241550d5be0`; `BrandIconTests.cs` `97368520b7d4c576`. The 17 files of `d-chat-people`, as a `sha256sum` listing: `94cfd8b6a30e76ac`.
- Environment and fixtures: as in the rollout: PostgreSQL 17.11 on 127.0.0.1:55433, the synthetic seed, Brevo key and sender address blank, visitor pages only.

| Procedure / command | Expected result | Actual observation / exit code | Outcome |
|---|---|---|---|
| Compare the horizontal lockup with the sheet, both drawn on the sheet's pixel grid in headless Chromium: 73 edge and dot positions from summed pixel coverage, and each letter's best offset by least squares | The drawing sits on the sheet | A first fit was up to 1 px off: the front bubble was 1 px too wide on its left and the second "d" 0.8 px too far right. After a refit the largest edge difference is 0.52 px and the mean 0.14 px; the best offset of every letter and bubble is 0.3 px or less. The sheet's own blur limits a closer reading. [Sheet, drawing and overlay at 6×](2026-12-18-f02-bd31-chat-people-logo/copy-overlay.png) | Pass (BD31a) |
| The [preview page](2026-12-18-f02-bd31-chat-people-logo/copy-preview.png) beside the sheet, by eye | The sheet's versions: light, dark and one colour, the tab, the app icon, 16 to 512 px | The same sections, shapes and colours. Only the horizontal lockup was measured; the tiles, at about 70 px each, were compared by eye | Pass (BD31a) |
| `python3 generate.py . ../assets`; parse every SVG; copy to both folders | A to C unchanged; well-formed; the same bytes in both | As expected | Pass |
| `dotnet build -c Release` | No warnings or errors | 0 warnings, 0 errors | Pass |
| `dotnet test`, unit and web | All pass | Unit 244 of 244; web 252 of 252 | Pass (BD31d) |
| `node tools/check_prototype.mjs` | All pass | 596 of 596, with BD33's checks. A comment in `prototypes/index.html` was reworded after this run | Pass (BD31b) |
| The running site's logo files, with `curl` | The six files served, as in the source | All six answer 200 with the source files' bytes | Pass (BD31d) |
| The running site, home and sign-in, at 1440 and 390 px, light and dark, with reduced motion: [sign-in 1440 light](2026-12-18-f02-bd31-chat-people-logo/copy-site-signin-1440-light.png), [sign-in 1440 dark](2026-12-18-f02-bd31-chat-people-logo/copy-site-signin-1440-dark.png), [home 390 light](2026-12-18-f02-bd31-chat-people-logo/copy-site-home-390-light.png), [sign-in 390 dark](2026-12-18-f02-bd31-chat-people-logo/copy-site-signin-390-dark.png) | The new logo in the rail, the phone app bar, sign-in and the footer | As expected in all eight; four are kept | Pass (BD31b) |
| The prototype: [desktop dark](2026-12-18-f02-bd31-chat-people-logo/copy-prototype-desktop-dark.png), and phone sign-in light | The same | As expected | Pass (BD31b) |
| The favicon at 16, 21, 32, 64 and 160 px in the [light](2026-12-18-f02-bd31-chat-people-logo/copy-favicon-light.png) and [dark](2026-12-18-f02-bd31-chat-people-logo/copy-favicon-dark.png) colour schemes | Visible in both, with the dark pair in dark | As expected | Pass (BD31c) |

Contrast of the logo's colours on the site's surfaces, computed: at least 5.4:1 in light and 6.4:1 in dark. The slate back bubble against the green is 1.4:1, so the gap, not the colour, separates the two; the one-colour version shows that this works.

Cleanup: this session's site and database were stopped and the scratch database, binaries and password file deleted. While stopping its own site at about 09:06, this session also stopped the other session's site on port 5191 by mistake, with a command that matched both; that session had it running again by 09:08, and no data was affected.

Not exercised: the items listed under the rollout, unchanged. The similar-marks survey above was made for the first drawing; the idea is the same, and it wasn't repeated. Who made the sheet, and with what tool, isn't known to the agent.

Acceptance decision: pending the owner's walkthrough (G9).
