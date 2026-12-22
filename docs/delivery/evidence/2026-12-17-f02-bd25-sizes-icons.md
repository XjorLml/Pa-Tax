# F02 BD25 reference text sizes and icon look, execution evidence

## Identity and attribution

- **Date:** 2026-12-17, Asia/Manila (+08).
  - The prototype checker's `observedAt` is `2026-12-17T12:16:42.770Z`.
  - The site measurements and screenshots were taken about 20:15 to 20:25 (+08) the same evening.
- **Observer:** agent-observed (Claude Code, Opus 5.5). No owner walkthrough yet.
- **Instruction:** after BD24 the user asked to "also use the same font size and icons" as the Trelio demo. Asked two questions, the owner chose:
  - "Sizes only, keep Quicksand";
  - "Restyle our own set".
- **Scope:** [F02 BD25](../../../specs/brand-design-refresh/spec.md#reference-text-sizes-and-icon-look-2026-12-17-bd25).
- **Provenance:** the demo's licence reads "All rights reserved. Licensed, not sold". The sizes and the icon line width are values read from its stylesheet. No code, icon drawing or font came from it; the redrawn `chat` icon uses our own coordinates.
- **Source:** HEAD `19dbe35` on `develop`, with these changes uncommitted. SHA-256 prefixes:

  | File | SHA-256 prefix |
  |---|---|
  | `src/TaxBuddy.Web/Styles/app.css` | `5ebb17f14787ba03` |
  | `src/TaxBuddy.Web/Components/Shared/Icon.razor` | `b3af75c60b49f4d9` |
  | `src/TaxBuddy.Web/Components/Shared/SiteRail.razor` | `f05db029afa793eb` |
  | `src/TaxBuddy.Web/Components/Shared/PhoneTabs.razor` | `338fb36dc2c28f22` |
  | `src/TaxBuddy.Web/Components/Shared/ThemeToggle.razor` | `3a75d1403f2580f2` |
  | `src/TaxBuddy.Web/Components/Pages/DirectoryPage.razor` | `8e2e174676383381` |
  | `prototypes/index.html` | `2e986f6b6080be20` |
  | `prototypes/taxbuddy.css` | `4b63c3fb3c478538` |
  | `tools/check_prototype.mjs` | `3d699d3569fd5747` |
  | [prototype/results.json](2026-12-17-f02-bd25-sizes-icons/prototype/results.json) | `ec66f29fb3fd02a4` |

  The checker's own `sourceHashes` in `prototype/results.json` match the prototype files and the checker above.
- **Environment:**
  - WSL2 Ubuntu 24.04; .NET SDK 11.0.100;
  - Linux Node 24.16.0;
  - Playwright's Chromium headless shell 159.0.8154.6;
  - a **local PostgreSQL 17.11**, from Maven Central's zonky binaries (SHA-1 `9630574fd607bbd20eea73739b4c4e5af2265cd5`, matching Maven's `.sha1`), on 127.0.0.1:55432 with a random password. The development database is still unreachable (STATUS G6).
- **Fixtures:** synthetic data only.
  - The local database held the development seed (8 listed and 1 unlisted synthetic profiles) and the tests' throwaway schemas.
  - Test accounts use `@example.test` addresses.
  - The site ran in Development from the Release build on 127.0.0.1:5191, with `Email__Brevo__ApiKey` and `Email__SenderAddress` set empty, so no email could go out. Its log mentions email only in database queries (the outbox poller), and no file was written to `artifacts/emails`.
  - Signed-in pages (dashboard, Chats, My accountants, Client services, a service, My profile) were saved by a scratch copy of the web tests and shown with the running site's styles, because sign-in is Google only.
- **Cleanup:** see the end of this record.

## What changed

The record of what changed, and why, is in the [BD25 section](../../../specs/brand-design-refresh/spec.md#reference-text-sizes-and-icon-look-2026-12-17-bd25). DESIGN's Typography and Shapes rows carry the result.

- **Text:** size tokens `--fs-2xs` (11 px) to `--fs-4xl` (26 px) and `--fs-title` (`clamp(28px, 2.6vw, 38px)`).
  - In the site they sit in `:root`, the same in both themes, so the two dark blocks are untouched.
  - In the prototype they sit on `.device[data-look="taxbuddy"]`. Rules read them with their old size as the fallback, so the history looks keep their sizes.
  - Body text 15 px became 14 px. Inputs stay 16 px.
- **Icons:** 1.7 px lines instead of 2. The default size is 20 px (the site's was 18). The rail uses 21 px, the tab bar 20 px and the theme switch 18 px. `chat` is redrawn as a rounded bubble with two text lines; `list` and `home` already matched and were kept.
- **Checker:** three BD25 checks.
  - A first version expected a 28 px title on the phone directory. That page's only heading there is the section heading "Meet your next accountant" (22 px, the same step as before). The check now expects 22 px; the sizes themselves were right.
  - The desktop check also found the wide introduction's title still at its old `clamp(34px, 4cqi, 46px)` (site: `4vw`), which the size mapping had missed. Both now use `--fs-title`.

## Results

| Check | Expected | Observed |
|---|---|---|
| Prototype checker | All pass | 529 of 529 ([results](2026-12-17-f02-bd25-sizes-icons/prototype/results.json)), including the 3 BD25 checks |
| `dotnet build TaxBuddy.slnx -c Release` (warnings are errors) | 0 warnings | 0 warnings, 0 errors |
| `dotnet test tests/TaxBuddy.Web.Tests -c Release` on the local PostgreSQL | All pass | 241 of 241, none skipped |
| `dotnet test tests/TaxBuddy.Tests -c Release` | All pass | 244 of 244 |
| Running site, 10 pages × 320, 390, 1024 and 1440 px × light and dark (80 views): directory, About, a public profile, Sign in, and the saved signed-in pages above | Body 14 px in Quicksand; buttons 13.5 px; rail and tab labels 11 px; page titles 28 to 38 px | Body 14 px Quicksand on all 80. Main buttons 13.5 px; small buttons and chips 12.5 px. Rail labels 11 px from 1024 px; tab labels 11 px on phones. Page titles 28 px up to 1024 px and 37.44 px at 1440. Pane titles (Chats, My profile) and Sign in's visible heading are 20 px, as the prototype's pane heads |
| Icons on the same 80 views | 1.7 px lines; 21 px rail, 20 px tabs, 18 px theme switch | Every visible icon (2 to 24 a page) has a 1.7 px line. Rail icons 21, tab icons 20, theme switch 18 |
| Horizontal overflow | None | None on 9 of the 10 pages. **My profile at 320 px overflows by 17 px**: see the finding below |
| Phone targets (`#main a.btn`, `#main button`, tab bar and rail links) | Nothing under 44 px at 320 and 390 px | Nothing visible under 44 px. The only hits are `sr-only` items (1 px, hidden by design). On desktop the 36 px `btn-sm` and chips are the same height as before |

### Finding: My profile's month fields at 320 px

On a 320 px phone the work-experience row "Start month · End month" is wider than the screen by 17 px. Chromium gives a month input a minimum width of 172 px at 14 px text. Each `.field` is a one-column grid sized by that minimum, so the second field runs past its half of the row.

- **Not caused by BD25.** At the old 15 px body text the same input measures 181 px and overflows by 26 px. BD25 made it smaller.
- **Not fixed here,** because it is outside BD25's scope. It was not measured in BD24's evidence, which didn't include the profile editor.

### Reading the screenshots

Screenshots in [site/](2026-12-17-f02-bd25-sizes-icons/site/): the dashboard (1440 light, 390 dark), the directory (1440 light, 390 dark, 320 light), a service at 320 px, Chats at 1440 dark and My accountants at 1024 light. Compared with the reference's still at 1440 px:
- The scale matches: a large page title, 13.5 px buttons, 11 px rail labels, and 22 px numbers on the dashboard's cards.
- **Weight (KR-11):** the 1.7 px lines read evenly beside the 11 px labels in the rail and tab bar, and beside the 600-weight row titles. The smallest icons (16 and 18 px: the lock and the chevrons) draw a line of about 1.1 to 1.3 px, still clear.
- **Weaker text:** Quicksand at 12 to 12.5 px (the dashboard cards' second line, row details) is lighter than the reference's Urbanist at the same size. It stays readable, and contrast is unchanged. The owner should judge it in the walkthrough. Changing weights is outside BD25.

Saved interactive pages, such as Chats, can't reconnect, so Blazor's error bar shows on them. That isn't a site fault.

## Not verified

- No owner walkthrough, and no check in Edge, Firefox or Safari.
- No screen reader, browser zoom or keyboard-only pass (TP06).
- The signed-in pages came from pages saved by the tests, not from a live sign-in.

## Cleanup

The site (the process this session started) was stopped after the checks. The local PostgreSQL cluster was stopped and its scratch folder deleted. The scratch copy of the tests and its saved pages were deleted. Done on 2026-12-17, about 20:28 (+08). A leftover browser profile from an earlier run of the measuring script, in `/tmp`, was deleted too.
