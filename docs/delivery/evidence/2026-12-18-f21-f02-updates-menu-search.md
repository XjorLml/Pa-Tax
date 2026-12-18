# F21 client updates, F02 BD26 account menu and BD27 top-bar search, execution evidence

## Identity and attribution

- **Date:** 2026-12-18, Asia/Manila (+08).
  - The web and unit tests ran about 10:20 to 10:30 (+08).
  - The site measurements and screenshots were taken about 10:30 to 10:45 (+08).
  - The prototype checker's `observedAt` is `2026-12-18T02:44:46.984Z`.
- **Observer:** agent-observed (Claude Code, Opus 5.5). No owner walkthrough yet.
- **Instruction:** after the three ideas were planned, the owner said "go with your recommendations and build all three". That approves PRD R27, decides D39 with the recommended options, and approves BD26 and BD27.
- **Scope:**
  - [F21 client updates](../../../specs/client-updates/spec.md);
  - [F02 BD26 account menu](../../../specs/brand-design-refresh/spec.md#account-menu-proposed-2026-12-18-bd26);
  - [F02 BD27 search in the top bar](../../../specs/brand-design-refresh/spec.md#search-in-the-top-bar-proposed-2026-12-18-bd27).
- **Provenance:** the ideas came from a review of the Trelio demo, whose licence reads "All rights reserved. Licensed, not sold". No code, drawing or asset came from it. The menu and the search use the browser's popover and a plain form, not the demo's dropdown or command palette.
- **Source:** HEAD `19dbe35` on `develop`, with these changes uncommitted. The BD25 work of 2026-12-17 is also uncommitted, and some files below hold both. SHA-256 prefixes:

  | File | SHA-256 prefix |
  |---|---|
  | `src/TaxBuddy.Web/Domain/Work.cs` | `68a61006d3ee1867` |
  | `src/TaxBuddy.Web/Application/Work/WorkModels.cs` | `2d6884dcdb4d3b85` |
  | `src/TaxBuddy.Web/Application/Work/WorkService.cs` | `d89f208102b123da` |
  | `src/TaxBuddy.Web/Data/WorkStore.cs` | `208e7116c4ee9e61` |
  | `src/TaxBuddy.Web/Data/Migrations/20261218020829_AddServiceClientSeen.cs` | `b31df15d75859770` |
  | `src/TaxBuddy.Web/Data/Migrations/TaxBuddyDbContextModelSnapshot.cs` | `acb125109c8d7d61` |
  | `src/TaxBuddy.Web/Services/ClientUpdates.cs` | `65fb07bc157d210a` |
  | `src/TaxBuddy.Web/Components/Shared/UpdatesBadge.razor` | `11524e8cdff88329` |
  | `src/TaxBuddy.Web/Components/Shared/TopSearch.razor` | `acdf6444567f86e7` |
  | `src/TaxBuddy.Web/Components/Shared/SiteUser.razor` | `0d767f950844ce32` |
  | `src/TaxBuddy.Web/Components/Shared/SiteRail.razor` | `12db6d76cba28773` |
  | `src/TaxBuddy.Web/Components/Shared/PhoneTabs.razor` | `43f6a4f8b1709cfd` |
  | `src/TaxBuddy.Web/Components/Layout/MainLayout.razor` | `9eea8b56fb213d1f` |
  | `src/TaxBuddy.Web/Components/Pages/WorkspacePage.razor` | `73e4d28a8c638ea6` |
  | `src/TaxBuddy.Web/Program.cs` | `60cfe9c5afa379e7` |
  | `src/TaxBuddy.Web/Styles/app.css` | `a909d5b6cfd39cd2` |
  | `src/TaxBuddy.Web/wwwroot/TaxBuddy.Web.lib.module.js` | `bb2b0a5693de890d` |
  | `tests/TaxBuddy.Web.Tests/ClientUpdatesTests.cs` | `9c174d2b6d2803af` |
  | `tests/TaxBuddy.Web.Tests/TopBarTests.cs` | `1724388f2378692e` |
  | `tests/TaxBuddy.Web.Tests/ClientServicesTests.cs` | `802f2eefe396e3b7` |
  | `prototypes/index.html` | `6ca936b9c241fd0b` |
  | `prototypes/taxbuddy.css` | `243a28e054e94ec0` |
  | `prototypes/service-workspace.js` | `688152a0806fc647` |
  | `tools/check_prototype.mjs` | `d2eceed407badbc5` |
  | [prototype/results.json](2026-12-18-f21-f02-updates-menu-search/prototype/results.json) | `d154b5407c7a5511` |

  The checker's own `sourceHashes` in `prototype/results.json` match the prototype files and the checker above. The test suites ran before the last two `app.css` changes (the menu's current-item colour and the rule that hides the menu without popover); the Release build ran again after them with 0 warnings.
- **Environment:**
  - WSL2 Ubuntu 24.04; .NET SDK 11.0.100; dotnet-ef 10.0.16;
  - Linux Node 24.16.0;
  - Playwright's Chromium headless shell 159.0.8154.6;
  - a **local PostgreSQL 17.11**, from Maven Central's zonky binaries (SHA-1 `9630574fd607bbd20eea73739b4c4e5af2265cd5`, matching the earlier download), on 127.0.0.1:55432 with a random password. The development database is still unreachable (STATUS G6).
- **Fixtures:** synthetic data only.
  - The local database held the development seed (8 listed and 1 unlisted synthetic profiles), migrated through `AddServiceClientSeen`, and the tests' throwaway schemas.
  - Test accounts use `@example.test` addresses and synthetic names (Olive Reyes, Nina Ocampo).
  - The site ran in Development from the Release build on 127.0.0.1:5191, with `Email__Brevo__ApiKey` and `Email__SenderAddress` set empty, so no email could go out.
  - Signed-in pages (a client's My accountants with two services with news, an accountant's My profile) were saved by a scratch copy of the web tests and shown with the running site's styles and script, because sign-in is Google only.
- **Cleanup:** see the end of this record.

## What changed

The records of what changed, and why, are the F21 spec's [result](../../../specs/client-updates/spec.md#result-2026-12-18) and the BD26 and BD27 sections' results. SDD (render modes, the ServiceEngagement row, client updates) and DESIGN (site shell, service workspace) carry the contracts.

- **F21:** a nullable `service_engagements.client_seen_at`, set to the migration time for existing services. Opening `/work/{id}` as its client sets it, in one `UPDATE` that leaves the version and update time alone. My accountants opens with "New since your last visit"; "My accountants" in the rail and the tab bar shows how many services have news.
- **BD26:** on desktop the account pill is a button opening the browser's popover with the name and role, Account, My profile and portfolio (accountants), Help and Sign out. The link to Account stays for browsers without popover. The module script closes open popovers after an enhanced move.
- **BD27:** a GET form to `/` with `q` at the top bar's left, on every page but the directory, hidden below 900 px.
- **An existing test changed:** `ClientServicesTests.Account_opens_the_workspace_by_role_as_its_first_row` compared the position of "My profile and portfolio" on Account. The menu in the top bar now holds that text first, so the test looks for the Account page's own row.

## Results

| Check | Expected | Observed |
|---|---|---|
| Prototype checker, run alone | All pass | 547 of 547 ([results](2026-12-18-f21-f02-updates-menu-search/prototype/results.json)), including 18 new checks |
| `dotnet build TaxBuddy.slnx -c Release` (warnings are errors) | 0 warnings | 0 warnings, 0 errors |
| `dotnet test tests/TaxBuddy.Web.Tests -c Release` on the local PostgreSQL | All pass | 251 of 251, none skipped; `ClientUpdatesTests` 6 and `TopBarTests` 4 of them |
| `dotnet test tests/TaxBuddy.Tests -c Release` | All pass | 244 of 244 |
| CU09: a service with an accountant's update, migrated back before `AddServiceClientSeen` and forward again | None new | `client_seen_at` set; count 0; no rows (web test) |
| Client's My accountants, 1440 and 880 px light and dark, 390 and 320 px light and dark | Section first, rows fit, count on "My accountants" | Section before the figures; rows 85 px; rail "2 new My accountants" and tab "My accountants 2 new"; no horizontal overflow; on phones nothing under 44 px in the tab bar, the section or the app bar |
| Account menu, client at 1440 px light and dark; accountant at 1024 px light, and dark with reduced motion | Opens under the button; 44 px rows; Escape returns focus | 8 px under the button, right edges aligned, 260 px wide; rows 44 px; client 3 links and Sign out, accountant 4; layer shadow; chevron turned; transition 0.14 s, 0 s with reduced motion. Enter opens, Tab moves to Account, Escape closes and focus is on the button |
| Enhanced move with the menu open (BD26d) | Menu closed | The kept menu element is closed after the move, with the page's real module script loaded |
| No popover (BD26e), emulated | Link to Account, no button, no menu | Link shown, button and menu hidden |
| Top-bar search on the live site | Directory with the words; works without script; absent on the directory and at 880 px | About → "cebu" → `/?q=cebu` with "cebu" in the directory's field; with script off, Privacy → "tax" → `/?q=tax`; no field on the directory; hidden at 880 px. 48 px tall, 16 px text, named "Search accountants" |

### How the browser checks were done, and their limits

- **Saved pages and the module script.** A saved page opened from a file loads Blazor's script but not the site's module script, whose address is resolved from the page. For BD26d the module was imported from the running site by hand and started, then a move to a signed-in page was answered with a saved signed-in page, so the menu element was kept. On the live site (About, visitor) the module loads normally.
- **Fallbacks.** This Chrome no longer lets popover or anchor positioning be switched off with a flag. BD26e was emulated by rewriting the stylesheet's two `@supports` tests and removing the `popover` attribute. **Found and fixed during that check:** a browser without popover doesn't hide a `popover` element, so the menu would have shown open in the top bar. A rule now hides it there, in the site and the prototype. The no-anchor fallback (a fixed place, and closing on scroll) was not exercised.
- **Not measured:** colour contrast of the menu text, the current item and the field's focus ring; a click outside the menu on the site (the prototype checker covers it).

### Finding: the current "My accountants" tab at 320 px

On a 320 px phone the current tab's label "My accountants" wraps to two lines (34 px) and reaches the bottom edge of the ink pill. It measures the same with the count removed, so F21 didn't cause it; it comes from BD24's tab bar. The prototype showed the same clipping. Not fixed here.

### Screenshots

In [site/](2026-12-18-f21-f02-updates-menu-search/site/):
- `ws-1440-light.png`, `ws-390-light.png`, `ws-320-dark.png`: My accountants with two services with news;
- `menu-client-1440-light.png`, `menu-client-1440-dark.png`: the client's menu open (the green ring is the keyboard focus);
- `menu-accountant-1024-dark-reduced.png`: the accountant's menu on My profile, with the current item;
- `about-1440.png`, `search-cebu-1440.png`: the search on About, and its result;
- `nopopover-emulated-1440.png`: the fallback link.

## Not verified

- No owner walkthrough (G9), and no check in Edge, Firefox or Safari.
- No screen reader, browser zoom or real phone.
- The signed-in pages came from pages saved by the tests, not from a live Google sign-in.
- The migration has not run on the development or test site database.

## Cleanup

On 2026-12-18 about 10:50 (+08): the site (the process this session started) was stopped; the local PostgreSQL cluster was stopped and its scratch folder deleted; the scratch copy of the tests, its saved pages and the screenshots' working folder were deleted. The screenshots kept are those in `site/`. Nothing changed outside the repository and the session's scratch folder.
