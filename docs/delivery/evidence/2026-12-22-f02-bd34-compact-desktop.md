# F02 BD34 compact desktop, execution evidence

## Identity and attribution

- **Date:** decided, built and checked on 2026-12-22, Asia/Manila (+08).
  - The prototype checker's `observedAt` is `2026-12-22T07:31:40.916Z`.
  - The tests ran and the site was measured in the afternoon, the measurements from about 15:20 to 15:27 (+08).
- **Observer:** agent-observed (Claude Code, Opus 5.5). No owner walkthrough yet.
- **Instruction:** the owner asked why the icons, pages and components looked bigger than on typical Next.js sites, and whether Blazor was the cause. The agent answered that the stylesheet sets the sizes (44 px controls on every screen, 28 to 38 px titles), not Blazor. The owner: "keep 44px on phones only, make desktop more compact".
- **Scope:** [F02 BD34](../../../specs/brand-design-refresh/spec.md#compact-desktop-2026-12-22-bd34).
- **Source:** HEAD `4fed7fe` on `develop`, with these changes uncommitted. SHA-256 prefixes:

  | File | SHA-256 prefix |
  |---|---|
  | `prototypes/index.html` | `b670fd8e620f8910` |
  | `prototypes/taxbuddy.css` | `388ccc41cd2bbdc3` |
  | `tools/check_prototype.mjs` | `116ee5daae45772b` |
  | `src/TaxBuddy.Web/Styles/app.css` | `2a9e244f9f093b62` |
  | [prototype/results.json](2026-12-22-f02-bd34-compact-desktop/prototype/results.json) | `c45149e69cdd091d` |

  The checker's own `sourceHashes` match the prototype files above.
- **Environment:** WSL2 Ubuntu 24.04; .NET SDK 11.0.100; Linux Node 24.16.0; Playwright's Chromium headless shell 159.0.8154.6; Docker with a throwaway `postgres:17` container on 127.0.0.1:55435, with a random password.
- **Fixtures:** synthetic data only: the tests' throwaway schemas, and the development seed (8 listed and 1 unlisted profile) in the container. The site ran in Development from the Release build on 127.0.0.1:5299 with `Email__Brevo__ApiKey` and `Email__SenderAddress` empty.

## What changed

- One token, `--hit`, sets the height of controls: 44 px by default, 36 px from 760 px (47.5rem), and back to 44 px on any touch screen (`pointer: coarse`), which comes last. Small buttons are `calc(var(--hit) - 4px)`.
- From 760 px, the page title `--fs-title` is `clamp(26px, 2.2vw, 32px)`; phones keep `clamp(28px, 2.6vw, 38px)`.
- 18 rules in `app.css` take `var(--hit)` where they had 44 px. Single-line fields drop their vertical padding, and the chat box's padding makes one line exactly `--hit`.
- The prototype does the same on its desktop frame, and a frame under 760 px keeps 44 px. Its shared rules use `var(--hit, 44px)`, so the older history looks are unchanged.
- The checker has three new BD34 checks. Three checks that measured the old sizes were updated: the BD25 desktop title, the BD26 menu rows and the BD33 title.
- Unchanged: the top bar's 48 px avatar, theme switch and search; the directory's 50 px search; 56 px list rows; avatars; the rail; phone-only rules.

## Results

| Check | Expected | Observed |
|---|---|---|
| Prototype checker, run alone | All pass | 610 of 610, including 3 BD34 checks ([results](2026-12-22-f02-bd34-compact-desktop/prototype/results.json)) |
| Prototype, profile editor (`#/me/profile`, accountant) | 36 px buttons and fields and 32 px small buttons at 1440; 44 px at 700 and on the phone | At 1440: 1 button 36, 11 small 32, 32 fields 36, title 32. At 700: 44, 40 and 44. Phone at 390: 12 buttons and 32 fields 44 |
| `dotnet build TaxBuddy.slnx -c Release` | 0 warnings | 0 warnings, 0 errors |
| Web and unit tests on the `postgres:17` container | All pass | Web 252 of 252, unit 244 of 244, 0 skipped |
| Running site, `/`, `/signin`, `/about`, `/help` at 1440 and 1024 | Buttons 36, small buttons 32, titles 26 to 32 | Sign in's button 36; small buttons 32; titles 32 at 1440 and 26 at 1024 |
| The same at 760 | As desktop | Button 36, small buttons 32, titles 26 |
| The same at 759 and 390 | 44 px controls, phone titles | Buttons, small buttons, fields and icon buttons 44; titles 28 |
| The same at 1440 with touch emulated | 44 px controls | Sign in's button 44; small buttons 40 (see below) |
| Unchanged sizes | As before | Top bar's theme switch 48 and search 48; the directory's search field and button 50 |
| Horizontal overflow | None | None, on every page and width above |

**Note:** with a touch screen at desktop width, small buttons are 40 px (`44 - 4`). They were 36 px there before BD34; on phones they stay 44 px through the existing phone-only rule, which goes by width.

## Not verified

- No owner walkthrough, real phone, tablet, other browser or screen reader. Touch was only emulated (pointer and hover media, through the DevTools protocol).
- No signed-in page on the running site: the profile editor, the chat box (BD34d) and the workspace were checked only in the prototype.
- No screenshots kept: the headless shell's screenshots caught the sign-in card partway through its entrance animation.

## Cleanup

On 2026-12-22 (+08): the site (the process this session started) was stopped; the `taxbuddy-bd34-pg` container was removed (the `postgres:17` image, pulled before, stays); the scratch scripts and checker output were deleted. The results file kept here is a copy.
