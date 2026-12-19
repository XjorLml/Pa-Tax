# F02 BD33 one title and entrance on every page, execution evidence

## Identity and attribution

- **Date:** decided and written on 2026-12-18; finished and checked on 2026-12-19, Asia/Manila (+08).
  - The prototype checker's `observedAt` is `2026-12-19T01:22:50.644Z`.
  - The tests ran and the site was measured from about 08:55 to 09:17 (+08) on 2026-12-19.
- **Observer:** agent-observed (Claude Code, Opus 5.5). No owner walkthrough yet.
- **Instruction:** the owner: "now for the existing pages adopt the animations and design so pages [are] inline with [the themes]". Asked two questions, the owner chose "All of them (Recommended)" for the titles and "One card per section (Recommended)" for the information pages.
- **Scope:** [F02 BD33](../../../specs/brand-design-refresh/spec.md#one-title-and-entrance-on-every-page-2026-12-18-bd33).
- **Source:** HEAD `048e8f3` on `develop`, with these changes uncommitted. Another session's uncommitted BD31 logo work was in the same tree, including in `prototypes/index.html` and `tools/check_prototype.mjs`. SHA-256 prefixes:

  | File | SHA-256 prefix |
  |---|---|
  | `prototypes/index.html` | `73682b9f7df4f517` |
  | `prototypes/taxbuddy.css` | `0d3c4403746f0f3f` |
  | `tools/check_prototype.mjs` | `978db8e6045dcc28` |
  | `src/TaxBuddy.Web/Styles/app.css` | `7be0bddebb7940e3` |
  | `src/TaxBuddy.Web/Components/Layout/MainLayout.razor` | `287915c908f1e468` |
  | The 14 changed files in `src/TaxBuddy.Web/Components/Pages`, joined in name order | `37e169f92db22639` |
  | `tests/TaxBuddy.Web.Tests/ReviewPageTests.cs` | `13bc8ab5710c6d38` |
  | `tests/TaxBuddy.Web.Tests/ProfileEditorTests.cs` | `5207768d04fee6d0` |
  | [prototype/results.json](2026-12-19-f02-bd33-page-titles-cards/prototype/results.json) | `915d67640ef6f3d9` |

  The checker's own `sourceHashes` match the prototype files and the checker above. `Components/Shared/DeskTitle.razor` was deleted.
- **Environment:** WSL2 Ubuntu 24.04; .NET SDK 11.0.100; Linux Node 24.16.0; Playwright's Chromium headless shell 159.0.8154.6; a local PostgreSQL 17.11 from Maven Central's zonky binaries (SHA-1 `9630574fd607bbd20eea73739b4c4e5af2265cd5`), on 127.0.0.1:55432 with a random password.
- **Fixtures:** synthetic data only: the development seed, the tests' throwaway schemas and `@example.test` accounts. The site ran in Development from the Release build on 127.0.0.1:5191 with `Email__Brevo__ApiKey` and `Email__SenderAddress` empty. Sign-in is Google only, so the signed-in pages (Account, Delete account, My profile, Create your profile, Updated terms, Write a review, the report form) were saved by a scratch copy of the web tests and opened with the running site's stylesheet, script and images.

## Before the change

A survey of 27 pages on the running site at 1440 px, 2026-12-18:

- Account, Delete account, the profile editor and Updated terms had a thin heading band with a small title.
- About, Help, For accountants, Privacy, Terms, Not found, Emails turned off, Write a review and the report form had their title inside one panel.
- Those nine and Updated terms rose as a single block, where the dashboard and the workspace rise part by part.

The prototype had the same.

## What changed

- The h1 uses the workspace's `work-page-title` and stands on the page, above the panel or first in the column, in the prototype's `desktopMain` and the site's 14 page files.
- About, For accountants and Help are `.narrow.info` without a panel; their sections, benefits and questions are the cards.
- `.narrow` joined the entrance's selector lists, so these pages' parts rise one after another.
- `DeskTitle`, its outlet in `MainLayout` and the heading band's rules are gone.
- 43 BD33 checker checks. `ReviewPageTests` and `ProfileEditorTests` expect the new markup.

## Results

| Check | Expected | Observed |
|---|---|---|
| Prototype checker, run alone | All pass | 607 of 607, including 43 BD33 checks ([results](2026-12-19-f02-bd33-page-titles-cards/prototype/results.json)) |
| `dotnet build TaxBuddy.slnx -c Release` | 0 warnings | 0 warnings, 0 errors |
| Web and unit tests on the local PostgreSQL | All pass | Web 252 of 252; unit 244 of 244 |
| Titles on 15 pages at 1440 light, 1024 dark and 760 light | One size and height; outside any panel; no heading band | 37.4 px at 1440, 28 px at 1024 and 760; at 148 px from the top, or 184 px under a Back link; none in a panel; no band |
| Space under the title | A clear gap | 8 px above a subtitle, 16 to 32 px above a card or form |
| Section cards | About 4, For accountants 3, Help 2 | 4, 3 and 2, with 24 px corners, at 1440, 1024 and 760 px; none on phones |
| Entrance on load | 60 ms apart, all in by 300 ms | 0, 60, 120, 180, 240, 300 ms on About, For accountants and Account; 0 and 60 ms on the legal and state pages; 0, 60, 120 ms on Help, the editor, the review and the report |
| Entrance after a move within the site (Privacy to About to Help) | Every part rises; the page isn't reloaded | 6 of 6, then 3 of 3 parts; same document |
| Reduced motion | Nothing rises | No animation on any of the 15 pages, on load or after the same moves |
| Phones, 390 and 320 px light | The title in the app bar, no cards | As expected; the h1 stays for screen readers |
| Horizontal overflow | None | None, except My profile at 320 px: 17 px from its month fields, found before ([BD25](2026-12-17-f02-bd25-sizes-icons.md)) |

**Found and fixed while checking:** on Account, Delete account and the profile editor the title touched the first card, with no gap (now 16 px, with a check on every page); and Help's first card had 14 px more space at its top than the others.

Screenshots in [site/](2026-12-19-f02-bd33-page-titles-cards/site/): About (clipped above the operator's contact details), For accountants, Account, Write a review, Updated terms and My profile at 1440 light; For accountants and Account at 1024 dark; the error page at 1440 dark; For accountants at 760 light; About and Account at 390 light.

## Not verified

- No owner walkthrough, other browser, screen reader or real phone. The signed-in pages came from pages saved by the tests, not from a live signed-in session.
- The states of the report page that show only a message keep that message as their title; they weren't changed or measured.

## Cleanup

On 2026-12-19 at about 09:25 (+08): the site (the process this session started) was stopped; the local PostgreSQL cluster was stopped and its scratch folder deleted; the scratch copy of the tests, its saved pages, the scripts and the working screenshots were deleted. The screenshots kept here are copies.
