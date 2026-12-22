# F02 BD32 round avatar account button, execution evidence

## Identity and attribution

- **Date:** 2026-12-18, Asia/Manila (+08).
  - The prototype checker's `observedAt` is `2026-12-18T07:19:43.722Z`.
  - The tests ran and the site was measured from about 14:30 to 15:20 (+08).
- **Observer:** agent-observed (Claude Code, Opus 5.5). No owner walkthrough yet.
- **Instruction:** the owner, with a picture of a round photo avatar and a small chevron on a white disc over its lower right edge: "update the avatar to look like this". The photo was an example only; it is not stored or used.
- **Scope:** [F02 BD32](../../../specs/brand-design-refresh/spec.md#round-avatar-account-button-2026-12-18-bd32).
- **Source:** HEAD `82e0bea` on `develop`, with these changes uncommitted. Another session's uncommitted BD31 logo work was in the same tree, including in `prototypes/index.html` and `tools/check_prototype.mjs`. SHA-256 prefixes:

  | File | SHA-256 prefix |
  |---|---|
  | `prototypes/index.html` | `af04d1346d695af3` |
  | `prototypes/taxbuddy.css` | `813ff871431720bf` |
  | `tools/check_prototype.mjs` | `483a9820b8002d7f` |
  | `src/TaxBuddy.Web/Components/Shared/SiteUser.razor` | `3bc1c31e7aa3793b` |
  | `src/TaxBuddy.Web/Styles/app.css` | `45c101c3deeab711` |
  | `tests/TaxBuddy.Web.Tests/TopBarTests.cs` | `026e6dde864e0ce7` |
  | [prototype/results.json](2026-12-18-f02-bd32-round-avatar-button/prototype/results.json) | `02f7184395d42369` |

  The checker's own `sourceHashes` match the prototype files and the checker above.
- **Environment:** WSL2 Ubuntu 24.04; .NET SDK 11.0.100; Linux Node 24.16.0; Playwright's Chromium headless shell 159.0.8154.6; a local PostgreSQL 17.11 from Maven Central's zonky binaries (SHA-1 `9630574fd607bbd20eea73739b4c4e5af2265cd5`), on 127.0.0.1:55432 with a random password.
- **Fixtures:** synthetic data only: the tests' throwaway schemas and `@example.test` accounts. The site ran in Development from the Release build on 127.0.0.1:5191 with `Email__Brevo__ApiKey` and `Email__SenderAddress` empty. A client's My accountants and Account were saved by a scratch copy of the web tests, because sign-in is Google only. The picture case used a drawn stand-in put into the saved page.

## What changed

- The chevron is wrapped in a `.userchev` span, in the prototype's `desktopShell` and in `SiteUser.razor`.
- The top bar's `.userlink` rules: no padding, background or shadow; the avatar 48 px and round; the disc 20 px in the surface colour with `--elev`, at the lower right; the current page's ring outside the circle. The chevron's turn rules follow the span.
- The prototype's narrow-desktop rule that hid the pill's last span skips the disc.
- Two BD32 checker checks, and one markup assertion in `TopBarTests`.

## Results

| Check | Expected | Observed |
|---|---|---|
| Prototype checker, run alone | All pass | 564 of 564, including two BD32 checks ([results](2026-12-18-f02-bd32-round-avatar-button/prototype/results.json)) |
| `dotnet build TaxBuddy.slnx -c Release` | 0 warnings | 0 warnings, 0 errors |
| Web and unit tests on the local PostgreSQL | All pass | Web 252 of 252; unit 244 of 244 |
| Button at 1440 light and 1024 dark | 48 px round avatar, no pill; disc at the lower right | Button 48 × 48, transparent, no shadow; avatar 48 × 48, radius 50 %; disc 20 × 20 at +32, +30 px, 6 px clear of the theme switch; no horizontal overflow |
| Account (current page) | A green ring | `0 0 0 2px` in the primary green, both themes |
| Hover | Feedback | The disc turns to `--surface-2` |
| Menu open | The chevron turns up | `matrix(0, -1, 1, 0, 0, 0)`; menu under the button |
| Keyboard focus | Visible | The focus ring around the circle |
| A picture | Fills the circle | Image 48 × 48, clipped by the round avatar |

Screenshots in [site/](2026-12-18-f02-bd32-round-avatar-button/site/), the top bar's right end at 2×: default, hover, Account, focus, menu open and a picture at 1440 light; default and Account at 1024 dark.

## Not verified

- The fallback link without popover was not shown in a browser; it is the same avatar rules without the chevron.
- No owner walkthrough, other browser, screen reader or real phone. The signed-in pages came from pages saved by the tests.

## Cleanup

On 2026-12-18 at about 15:25 (+08): the site (the process this session started) was stopped; the local PostgreSQL cluster was stopped and its scratch folder deleted; the scratch copy of the tests, its saved pages, the scripts and the working screenshots were deleted. The screenshots kept here are copies.
