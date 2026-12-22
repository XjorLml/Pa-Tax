# F02 BD23: unslop audit fixes on the prototype and the site, execution evidence

## Identity and attribution

- **Date:** 2026-12-17, Asia/Manila (+08).
  - The prototype checker's `observedAt` is `2026-12-17T05:09:48.110Z`.
  - The site measurements' `observedAt` is `2026-12-17T05:37:14.209Z`.
  - The two open-menu screenshots were taken a few minutes later, from the same saved page.
- **Observer:** agent-observed (Claude Code, Opus 5.5). No owner walkthrough yet.
- **Instruction:** the user ran `/unslop:audit` on `src/TaxBuddy.Web`, which wrote eight fix plans in [plans/](../../../plans/README.md), two of them waiting on the owner. The owner then said: "execute the plans, add the chevron, drop the inner frames". Route A was taken for plan 007 and for both places in plan 008.
- **Scope:** [F02 BD23](../../../specs/brand-design-refresh/spec.md#unslop-audit-fixes-2026-12-17-bd23). Presentation only: no new feature, page, route, data or behaviour.
- **Canon:** unslop `public-2026.11.06-1`, index checksum `2ff9cedd3abd8868acb8ea7c4fffa3b32cd6ed6971788ad3aca4a1a8d19ab78f`. There are no detector bindings for it, so the rules were applied by judgement ([canon.json](../../../plans/canon.json)).
- **Source:** HEAD `f932413` on `develop`, with BD20's to BD22's work and these changes uncommitted on top. SHA-256 prefixes:

  | File | SHA-256 prefix |
  |---|---|
  | `src/TaxBuddy.Web/Styles/app.css` | `4017cabfc9a96bf9` (after the contact-link fix; `86b35d2dfc6a63d4` for the plans' run) |
  | `src/TaxBuddy.Web/Components/Shared/Icon.razor` | `19fa686cb478f317` |
  | `src/TaxBuddy.Web/Components/Shared/Stars.razor` | `cdf8d3e7f5335f3d` |
  | `src/TaxBuddy.Web/Components/Pages/ServicePage.razor` | `86690310a94c1fa5` |
  | `src/TaxBuddy.Web/Components/Pages/ReviewPage.razor` | `cdbf7dae94488bb7` |
  | `src/TaxBuddy.Web/Components/Pages/DirectoryPage.razor` | `ca15037cb8937013` |
  | `prototypes/index.html` | `da33cb580408804f` |
  | `prototypes/taxbuddy.css` | `a0cca2b718f32c30` |
  | `prototypes/service-workspace.js` | `b75cd054f06ebc67` |
  | `tools/check_prototype.mjs` | `d4d1cec793b8ac6b` |
  | [prototype/results.json](2026-12-17-f02-unslop-fixes/prototype/results.json) | `f4ce2d7f83e7521d` |
  | [site/unslop-site.json](2026-12-17-f02-unslop-fixes/site/unslop-site.json) | `795d33b3efcee13b` |
  | [contact/contact.json](2026-12-17-f02-unslop-fixes/contact/contact.json) | `3ac8efa646c7f938` |

  The checker's own `sourceHashes` in `prototype/results.json` match the prototype files above.
- **Environment:**
  - WSL2 Ubuntu 24.04; .NET SDK 11.0.100;
  - Linux Node 24.16.0;
  - Playwright's Chromium headless shell 159.0.8154.6;
  - a **local PostgreSQL 17.11**, from Maven Central's zonky binaries with a checked SHA-1, on 127.0.0.1:55432 with a random password. The development database's pooler still answers `XX000: (ENOTFOUND) tenant/user … not found`.
- **Fixtures:** synthetic data only.
  - One local database holds the development seed and serves the running site.
  - A second database holds the tests' throwaway schemas.
  - Test accounts use `@example.test` addresses.
  - The site ran in Development with `Email__Brevo__ApiKey` and `Email__SenderAddress` set empty, so the user secrets' Brevo key couldn't send email; emails could only be written to a scratch folder.

## What changed

The record of what changed, and why, is the [BD23 section of the spec](../../../specs/brand-design-refresh/spec.md#unslop-audit-fixes-2026-12-17-bd23); the plans hold the exact before and after.

The plans were applied to the working tree, not in a git worktree. They rest on uncommitted BD20–BD22 work, which a worktree made from `f932413` wouldn't contain.

One step went beyond the plans. Without boxes, the benefits' 10 px gap left the three columns almost touching, so the gap is now 16 px between rows and 24 px between columns, from the spacing scale.

## Checks

| Check | Expected | Observed |
|---|---|---|
| `dotnet build TaxBuddy.slnx -c Release` | 0 warnings, 0 errors | 0 warnings, 0 errors |
| `dotnet test tests/TaxBuddy.Web.Tests --filter ThemeSwitchTests` (the two dark token blocks identical, with the new `--shadow`) | Pass | 21 of 21 |
| Whole suite on the local PostgreSQL | No new failures | 242 of 242 unit tests. Web tests: 100 of 233, the same 133 failures as BD22 by name (stale `?notice=` expectations), none new and none fixed |
| Scratch copy of the web tests (outside the repo), with the sign-in helper's `Assert.Equal("/terms", …)` relaxed and every fetched page saved | The tests of changed pages pass | 178 of 233. Every test passes in ChatPage, ClientDetails, Report, ReviewPage, ProfilePage, DirectoryPage, InformationPages and ServiceDocuments. The 55 failures are other stale `?notice=` expectations, the `data-dir-results` pattern (in the BD22 failing list too) and two theme tests that can't find `TaxBuddy.slnx` from the copy's folder |
| Prototype checker | All pass | 494 of 494, 14 of them new ([results](2026-12-17-f02-unslop-fixes/prototype/results.json)) |
| Site at 390 and 1440 px, light and dark: directory, For accountants, privacy and sign-in from the running site; a workspace with tasks, a service request, the review page, a profile with reviews, a chat, the report page and a toast from saved test pages styled by the same site ([measurements](2026-12-17-f02-unslop-fixes/site/unslop-site.json)) | Plans' targets met; no overflow; Quicksand loaded | All met. No overflow on any of the 44 screens, and no typed ✓ ○ ★ anywhere |
| Layer shadow | Menu, toast and sheet shadowed; panels flat | `--shadow` is `0 10px 30px #14181c2e` in light and `#00000080` in dark. The menu, the toast and a sheet element all compute it |
| Phone targets (390 px) | Nothing under 44 × 44 px | Footer, legal contents, the app-bar logo link and the report chips pass. Left: a 1 × 1 px visually hidden "Save" button, and the profile's contact links at 23 px tall (found, not in the plans; fixed afterwards, next row) |
| Profile contact links on phones, after the owner's "fix it" (`observedAt` `2026-12-17T06:15:29.143Z`; all 8 seeded profiles; [measurements](2026-12-17-f02-unslop-fixes/contact/contact.json), [phone light](2026-12-17-f02-unslop-fixes/contact/contact-2-390-light.png), [phone dark](2026-12-17-f02-unslop-fixes/contact/contact-2-390-dark.png), [desktop dark](2026-12-17-f02-unslop-fixes/contact/contact-2-1440-dark.png)) | At 390 px every contact link at least 44 px tall; desktop unchanged; no overflow | Every email, phone and website link is 44 px tall at 390 px, in light and dark; 23 px at 1440 px, as before; no overflow on 32 page views. The Release build has 0 warnings |
| Press feedback | 0.96 while pressed; none with reduced motion | `matrix(0.96, 0, 0, 0.96, 0, 0)`, and `none` with reduced motion |
| Paragraphs | `pretty` | `pretty` on every page |
| Icons | `check` / `circle` tasks; filled stars | Tasks `check, circle, circle`; 15 profile stars and 5 picker stars, filled in the primary colour |
| Benefits | No box; titles aligned at 1440 px | Border 0, transparent; one title top at 1440 px; gap `16px 24px` |
| Request's About-client | One rule, no box | Top border 1 px, side borders 0, transparent |
| Phone How it works chevron | Turns down when open | `none` closed, `matrix(0, 1, -1, 0, 0, 0)` open |
| `python3 tools/check_docs.py`; `python3 -m unittest discover -s tools/tests`; `git diff --check` | Pass | PASS, 167 Markdown files and 0 errors; OK; clean |

Screenshots in [site/](2026-12-17-f02-unslop-fixes/site/):
- `for-accountants-*`: benefits without boxes;
- `directory-390-*`: How it works open, with its chevron;
- `workspace-tasks-*`, `request-about-client-*`, `review-picker-*`, `profile-stars-*`, `report-reasons-*`, `privacy-*`;
- `toast-*`: the toast and its shadow;
- `thread-menu-open-*`: the More menu over the chat.

The saved chat page also shows Blazor's error bar. That happens because a saved page can't reconnect; the open-menu shots remove it.

## Limits

- **Signed-in pages** were checked as pages the tests saved, styled by the running site. They weren't seen live, because sign-in is Google only.
- **The bottom sheet's** shadow was checked as a computed style on an element added to the page, not on the real dialog.
- **Not done:** no owner walkthrough (G9), real phone, screen reader or user testing.
- **Found, not fixed:**
  - a new **high** advisory on Identity 10.0.15 (NU1903, GHSA-fq9x-gv3c-8fxr), next to the moderate GHSA-47j5-f64q-w7xc;
  - the cause of most stale web tests: one line in `tests/TaxBuddy.Web.Tests/Support/FormPosts.cs`.
- **Cleanup:** the local PostgreSQL, the site instance, the scratch test copy and the browser profiles are in the session scratchpad and were stopped or deleted after the run. Nothing was committed.
