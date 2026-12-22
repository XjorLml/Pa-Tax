# F02 BD36 the logo and name in the desktop header, execution evidence

## Identity and attribution

- **Date:** decided, built and checked on 2026-12-22, Asia/Manila (+08), in the evening.
  - The prototype checker's `observedAt` is `2026-12-22T11:12:53.830Z`.
- **Observer:** agent-observed (Claude Code, Opus 5.5). No owner walkthrough yet.
- **Instruction:** the owner asked "would you suggest using logo and app name in the header?"; the agent recommended it on desktop, not on phones. The owner: "yes, add the logo and name to the desktop header", then, during the work: "the icon and app name should always be in the upper left corner".
- **Scope:** [F02 BD36](../../../specs/brand-design-refresh/spec.md#the-logo-and-name-in-the-desktop-header-2026-12-22-bd36).
- **Source:** HEAD `a2004d0` on `develop`, with these changes uncommitted, in the same tree as BD35's uncommitted logo files ([record](2026-12-22-f02-bd35-asset-pack.md)). SHA-256 prefixes:

  | File | SHA-256 prefix |
  |---|---|
| `prototypes/index.html` | `4616f5f4ae880749` |
  | `prototypes/taxbuddy.css` | `66a828d3f0c7608c` |
  | `tools/check_prototype.mjs` | `5e3afd8e81838b81` |
  | `src/TaxBuddy.Web/Components/Layout/MainLayout.razor` | `ad03284d331094af` |
  | `src/TaxBuddy.Web/Components/Shared/SiteRail.razor` | `44ab2280b27992d4` |
  | `src/TaxBuddy.Web/Styles/app.css` | `a4c399e6ecf06794` |
  | `tests/TaxBuddy.Web.Tests/BrandIconTests.cs` | `c6ffc08b6beebf6d` |
  | [prototype/results.json](2026-12-22-f02-bd36-header-logo/prototype/results.json) | `35dc4e39a38c558d` |

  The checker's own `sourceHashes` match the prototype files above.
- **Environment:** WSL2 Ubuntu 24.04; .NET SDK 11.0.100; Linux Node 24.16.0; Playwright's Chromium headless shell 159.0.8154.6; Docker with a throwaway `postgres:17` container on 127.0.0.1:55437, with a random password.
- **Fixtures:** synthetic data only: the tests' throwaway schemas, and the development seed (8 listed and 1 unlisted profile) in the container. The site ran in Development from the Release build on 127.0.0.1:5299 with `Email__Brevo__ApiKey` and `Email__SenderAddress` empty. Sign-in is Google only, so only public pages were seen on the site.

## What changed

- **Prototype:** `desktopShell` puts the top bar first in the panel with a `.topbrand` link holding `brandLogoHTML()`, and the rail has no logo. `taxbuddy.css` spans the top bar across the panel (`grid-column: 1 / -1`, rows `auto minmax(0, 1fr)`), with 30 px left padding, and removes `.rail-logo`.
- **Site:** `MainLayout` puts the top bar first in the panel, with `<a class="topbrand" href="/" aria-label="Tax Buddy home"><BrandLogo /></a>` before the search and the account; `SiteRail` drops its logo. `app.css`: the top bar spans the panel, sticks at `top: 0` with `z-index: 40` on `--app-bg`; the rail sticks at `top: 76px`; the panel's rows are `auto 1fr`; the account group has `margin-left: auto`; `.rail-logo` removed.
- **Tests and checks:** `BrandIconTests` expects four 161 × 36 logo images (top bar and footer, light and dark) and the link first in the top bar. The checker's logo selectors moved from `.rail` to `.topbar`, and seven BD36 checks were added.
- **Found and fixed while checking:** on a short page such as sign-in, the grid's two automatic rows shared the spare height, so the top bar sat in the middle (its bottom at 222 px); the page's row now takes it. The first padding, 25 px, left the symbol 5.5 px off the rail's centre, because the rail's group is 72 px wide; 30 px leaves 0.5 px. Before the owner's "always", the top bar scrolled away with the page while the rail stayed. In the prototype, on the directory, which has no search, the logo was pushed to the right beside the account, in every look: only a rule under 760 px kept the account to the right. `.topbar .siteuser` now has `margin-left: auto`, and the BD36 checks require the logo within 40 px of the panel's top left, which the first checks, testing only for overlap, didn't.

## Results

| Check | Expected | Observed |
|---|---|---|
| Prototype checker, run alone | All pass | 617 of 617, with 7 BD36 checks ([results](2026-12-22-f02-bd36-header-logo/prototype/results.json)). Earlier runs stopped at the first scroll check, which measured from the window's top, not the frame's, and then at a BD20 mascot image that hadn't loaded yet (as once during BD35) |
| `dotnet build TaxBuddy.slnx -c Release` | 0 warnings | 0 warnings, 0 errors |
| Web and unit tests on the `postgres:17` container | All pass | Web 252 of 252, unit 244 of 244, 0 skipped, before the last style-only edit (sticky top bar, 30 px padding); after it, the 28 shell tests (`BrandIconTests`, `ThemeSwitchTests`, `InformationPagesTests`) pass, 28 of 28 |
| Running site, `/`, `/about` and `/signin`, at 1440, 1024 (dark), 900 and 760 px, light and dark | The logo and name at the top left, 161 × 36, the right file for the theme; the search and the account clear; the top bar across the panel; no logo in the rail; no overflow | The logo at x 42, y 38, 161 × 36, `taxbuddy-logo-light` or `-dark` as expected; the search from x 222 where shown (1024 and 1440); all clear; spans; no overflow |
| The symbol over the rail | Centred within 3 px | 0.5 px |
| Scrolled 600 px on `/` at 1440, 246 px on `/about` at 1440 dark, 300 px at 760 | The logo stays, uncovered; the rail under the top bar | The top bar at 0 to 76 px, the logo at y 26 and the element under its centre; the rail's items at 96 px ([screenshot](2026-12-22-f02-bd36-header-logo/site/directory-1440-light-scrolled.png)) |
| `/signin` at 1440 | The top bar at the top | Its bottom at 88 px, as on other pages |

Screenshots in [site/](2026-12-22-f02-bd36-header-logo/site/): the directory at 1440 px, light, at the top and scrolled. Screenshots of About weren't kept, because its last card shows the operator's contact details.

## Not verified

- No owner walkthrough, signed-in page on the running site, other browser, screen reader or real device. The signed-in shell (the account button and its menu under a sticky top bar) was seen in the prototype only.
- Phones are unchanged; the owner's "always" was taken to mean the desktop header they had asked for.

## Cleanup

On 2026-12-22 (+08): the site (the process this session started, and a second short run on 127.0.0.1:5301 to read the rendered top bar) was stopped; the `taxbuddy-bd36-pg` container was removed (the `postgres:17` image stays); the scratch scripts, screenshots and checker output were deleted. The screenshots and results file kept here are copies.
