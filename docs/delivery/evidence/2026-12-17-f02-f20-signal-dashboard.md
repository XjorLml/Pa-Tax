# F02 BD24 Signal and F20 accountant dashboard, execution evidence

## Identity and attribution

- **Date:** 2026-12-17, Asia/Manila (+08).
  - The prototype checker's `observedAt` is `2026-12-17T11:44:11.658Z`.
  - The site screenshots and motion measurements were taken about 20:00 to 20:20 (+08) the same evening.
- **Observer:** agent-observed (Claude Code, Opus 5.5). No owner walkthrough yet.
- **Instruction:** the user asked for ideas from the Trelio demo (`demo.codeandchill.store/trelio/home`), then to "create a plan and migrate this app into" that setup. Asked four questions, the owner chose:
  - "Trelio shape and palette";
  - "Rail, icons with labels";
  - "Interaction + page-load entrances";
  - "Also build the accountant dashboard".
- **Scope:** [F02 BD24](../../../specs/brand-design-refresh/spec.md#signal-charcoal-and-green-rail-navigation-and-motion-2026-12-17-bd24) and [F20](../../../specs/accountant-dashboard/spec.md) (PRD R26, D38).
- **Provenance:** the demo's licence reads "All rights reserved. Licensed, not sold", so only ideas were taken. No code, assets or font came from it; the colour values are Tax Buddy's own and were checked for contrast.
- **Source:** HEAD `9a5b811` on `develop`, with these changes uncommitted. SHA-256 prefixes:

  | File | SHA-256 prefix |
  |---|---|
  | `src/TaxBuddy.Web/Styles/app.css` | `319264a33f7c4aa7` |
  | `src/TaxBuddy.Web/wwwroot/TaxBuddy.Web.lib.module.js` | `9321e49e3b3695dc` |
  | `src/TaxBuddy.Web/Components/Layout/MainLayout.razor` | `2050c422c5aae678` |
  | `src/TaxBuddy.Web/Components/Shared/SiteRail.razor` | `141bbe6d000ef038` |
  | `src/TaxBuddy.Web/Components/Shared/PhoneTabs.razor` | `41336151dc0ea69f` |
  | `src/TaxBuddy.Web/Components/Pages/DashboardPage.razor` | `2f18220774cdfe00` |
  | `src/TaxBuddy.Web/Application/Work/DashboardService.cs` | `3551eada0abfc090` |
  | `src/TaxBuddy.Web/Data/WorkStore.cs` | `d39a165e4e12c609` |
  | `prototypes/index.html` | `ccddeefac60d5116` |
  | `prototypes/taxbuddy.css` | `901a9f4a85ec1347` |
  | `prototypes/identity-directions/identity.css` | `35e45794a6138629` |
  | `tools/check_prototype.mjs` | `fd57648e477a8148` |
  | [prototype/results.json](2026-12-17-f02-f20-signal-dashboard/prototype/results.json) | `634c2d9d4368f7b5` |

  The checker's own `sourceHashes` in `prototype/results.json` match the prototype files above.
- **Environment:**
  - WSL2 Ubuntu 24.04; .NET SDK 11.0.100;
  - Linux Node 24.16.0;
  - Playwright's Chromium headless shell 159.0.8154.6;
  - a **local PostgreSQL 17.11**, from Maven Central's zonky binaries with a checked SHA-1, on 127.0.0.1:55432 with a random password. The development database is still unreachable (STATUS G6).
- **Fixtures:** synthetic data only.
  - The local database held the development seed (8 listed and 1 unlisted synthetic profiles) and the tests' throwaway schemas.
  - Test accounts use `@example.test` addresses.
  - The site ran in Development from the Release build on 127.0.0.1:5191, with `Email__Brevo__ApiKey` and `Email__SenderAddress` set empty, so no email could go out. Its log has no email lines.
- **Cleanup:** the site was stopped after the checks. The local PostgreSQL cluster was stopped and its scratch folder deleted at the end of the session, as was the scratch copy of the tests.

## What changed

The record of what changed, and why, is in the [BD24 section](../../../specs/brand-design-refresh/spec.md#signal-charcoal-and-green-rail-navigation-and-motion-2026-12-17-bd24) and the [F20 spec](../../../specs/accountant-dashboard/spec.md). DESIGN's Color, Shapes, Motion, Theme and Site shell rows, its palette and its dashboard row carry the result.

Built by a background agent: F20's query, service, page, styles and seven tests. The agent ran the whole web suite in Release (241 of 241) and reported:
- 4 failures in **Debug** only: InformationPagesTests, SignInWithoutDatabaseTests (2) and MicrosoftSignInPageTests. The Debug import map holds `Microsoft.NET.Sdk.BlazorWeb.HotReload`, which those tests don't expect. Not caused by F20, and not fixed here.
- Two points for the spec, now recorded there: the prototype draws the meter twice; an unlisted accountant with old reviews sees "No reviews yet".

Checker changes, beyond the new Signal, rail, tab bar and motion checks:
- **Press feedback:** the check now waits up to 1 s for exactly 0.96 instead of reading once at 300 ms. In isolation the button reaches 0.96 by 160 ms. One run read `0.96005` while .NET tests loaded the machine, which started the 140 ms transition late.
- **Service touch targets:** the check waits for the entrance to finish first, because mid-rise a 44 px button measures 43.9999 px.
- **Look comparison:** the check waits for the directory's six cards, which load on a timer.

## Checks

| Check | Expected | Observed |
|---|---|---|
| Prototype checker | All pass | 526 of 526 ([results](2026-12-17-f02-f20-signal-dashboard/prototype/results.json)) |
| Signal contrast in the prototype ([measurements](2026-12-17-f02-f20-signal-dashboard/prototype/contrast-signal.json)) | Text 4.5:1, controls 3:1 | 70 pairs pass. Tightest: `ctl` on `app-bg` 3.63 (a control edge), `ok` on `ok-soft` 4.65 in light; 5.87 in dark |
| `dotnet test tests/TaxBuddy.Web.Tests -c Release` on the local PostgreSQL (the build treats warnings as errors) | All pass | 241 of 241, including the new DB06 navigation test and the updated rail tests; the build had 0 warnings |
| `dotnet test tests/TaxBuddy.Tests -c Release` | All pass | 244 of 244 |
| Running site, visitor directory at 320, 390, 1024 and 1440 px, light and dark; saved test pages (dashboard listed and unlisted, Clients and My accountants, a service request, Chats) styled by the same site | No horizontal overflow; rail from 760 px, tab bar below; one current item | No overflow at any width. Rail `display:flex` from 1024 px, `none` on phones; tab bar `grid` on phones, `none` on desktop. `--i` and `--n` as the tests expect |
| Phone targets on the shots above | Nothing under 44 px | Nothing under 44 px at 320 and 390 px. On desktop the existing 36 px `btn-sm` and chips remain, as before BD24 |
| Entrance on load (1440 px) | Content rises | 9 `tb-rise` animations; `#main` has `enter` |
| Enhanced move, rail Accountants to Chats | Same document; disc slides and rests; content rises again | Same document; `--i:0` to `--i:1` in 71 ms; the disc's `transform` transition runs (mid-way `translateY(71px)`); 3 rises replayed; at rest the disc sits exactly on the Chats icon (0, 0 px) |
| Enhanced move on a phone (390 px), tab Accountants to Chats | The pill slides and rests | `--n:3;--i:1`; the pill's transition runs; at rest it covers the Chats tab exactly; tabs 54 px tall; the bar floats 10 px above the bottom |
| Theme switch with motion | A circle from the switch, no page load, focus kept | Same document; `::view-transition-new(root)` animates `circle(0px at 1376px 56px)` to `circle(1614px …)`; `data-theme="dark"`; focus on the sun button; a reload still shows dark, so the cookie was set ([shot](2026-12-17-f02-f20-signal-dashboard/site/theme-after-reveal.png)) |
| Reduced motion | Nothing moves; the switch works without the reveal | 0 animations on load and after the move; the theme switch loads the page again and focus returns to the switch |

Screenshots in [site/](2026-12-17-f02-f20-signal-dashboard/site/):
- `directory-*`: the visitor's directory, with the frame, panel, rail, top bar and ink Search button, and the floating tab bar on phones;
- `dashboard-*`: F20 at 390 and 1440 px in both themes, and the unlisted state;
- `workspace-client-1440-dark`, `service-320-light`, `chats-1440-light`;
- `chats-visitor-390-after-slide`: the tab pill after its slide;
- `theme-after-reveal`: the dark theme after the reveal.

Saved interactive pages, such as Chats, can't reconnect, so Blazor's error bar may show on them. That isn't a site fault.

## Not verified

- No owner walkthrough, and no check in Edge, Firefox or Safari. Firefox and older browsers have no view transitions, so they take the plain page load. That path was observed only with reduced motion in Chromium.
- No screen reader, browser zoom or keyboard-only pass (TP06).
- The signed-in pages came from pages saved by the tests, not from a live sign-in, because sign-in is Google only.
- A form that loads the page again also plays the entrance again; recorded in DESIGN's Motion row as a known limit.

## Result

The prototype and the site have Signal, the rail, the floating tab bar and the motion, and the site has the accountant dashboard. Agent-observed checks pass. Owner acceptance and D01 remain open.
