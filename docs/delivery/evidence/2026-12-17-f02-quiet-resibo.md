# F02 BD22: Resibo, quiet, on the prototype and the site, execution evidence

## Identity and attribution

- **Date:** 2026-12-17, Asia/Manila (+08). The prototype checker's `observedAt` is `2026-12-17T03:09:22.149Z`, and the site screenshots' is `2026-12-17T03:17:36.411Z`. Both are from the run after the owner's wording choice (below); the earlier run of the same day, with BD21's title and eyebrow, had the same counts and no problems, and its files were replaced.
- **Observer:** agent-observed (Claude Code, Opus 5.5). No owner walkthrough yet.
- **Instruction:** the owner's decision of 2026-12-17: "Tax Buddy should look simple, clean and professional. Tone down the F02 BD21 'A · Resibo' identity into a quiet version, and remove the mascot from the site." The owner's brief also listed what to keep, what to remove, the skills to use as checklists and the checks; the user wrote "improve this prompt and run". After the first report the owner answered its two questions: "keep the sentence breaks and apply both wording proposals".
- **Scope:** [F02 BD22](../../../specs/brand-design-refresh/spec.md#resibo-quiet-2026-12-17-bd22). Presentation only: no new feature, page, route, data or behaviour.
- **Source:** HEAD `f932413` on `develop`. BD20's, BD21's and these changes sit on top of it, uncommitted. SHA-256 prefixes:

  | File | SHA-256 prefix |
  |---|---|
  | `src/TaxBuddy.Web/Styles/app.css` | `ff80bf7419bd41ea` |
  | `src/TaxBuddy.Web/Components/Pages/DirectoryPage.razor` | `ceb749ce10b1b0a8` |
  | `src/TaxBuddy.Web/Components/Shared/AccountantCardItem.razor` | `857cb709380c5302` |
  | `src/TaxBuddy.Web/Services/Email/EmailOutbox.cs` | `45d2f5832f57eebd` |
  | `tests/TaxBuddy.Web.Tests/DirectoryPageTests.cs` | `a21ba4e46c7ccd69` |
  | `prototypes/index.html` | `bd09b457243456ed` |
  | `prototypes/identity-directions/identity.css` | `11bd6cbcd10719b8` |
  | `tools/check_prototype.mjs` | `41f793d655c1abd6` |
  | [prototype/results.json](2026-12-17-f02-quiet-resibo/prototype/results.json) | `08ad239e905193aa` |
  | [contrast-quiet.json](2026-12-17-f02-quiet-resibo/contrast-quiet.json) | `078fe8b93e192c53` |
  | [site/site-shots.json](2026-12-17-f02-quiet-resibo/site/site-shots.json) | `6ed1875042f1f99f` |

  `SignInPage.razor`, `StateMessage.razor`, `SignInTests.cs` and `ProfilePageTests.cs` are byte-identical to `f932413` again (`git diff --quiet` against it). The checker's own `sourceHashes` in `prototype/results.json` match the prototype files above.
- **Environment:**
  - WSL2 Ubuntu 24.04 on Windows; .NET SDK 11.0.100;
  - Linux Node 24.16.0 and Tailwind 4.3.3 for the stylesheet;
  - Playwright's Chromium headless shell 159.0.8154.6 for the prototype checker and the site screenshots. The site's dark screenshots emulate the browser's dark setting (`prefers-color-scheme: dark`), which uses the `system` dark block; the `chosen` block is identical (`ThemeSwitchTests`);
  - a **local PostgreSQL 17.11** for the data tests and the running site (below).
- **Fixtures:** synthetic data only. One local database holds the development seed (8 listed accountants and 1 unlisted), a second is migrated and empty. The tests use their own throwaway schemas.

## What changed

The record of what changed, and why, is the [BD22 section of the spec](../../../specs/brand-design-refresh/spec.md#resibo-quiet-2026-12-17-bd22). In short:

- **Prototype:** a new identity, `quiet` ("Resibo, quiet"), is the default: Resibo's tokens and logo files, with none of the shared identity devices and no mascot. `resibo` keeps BD21's look as history. `mascotOn()` keeps mascots out of `quiet` and `forest`.
- **Site:** BD21's stylesheet section and its tokens are removed; Linaw is removed (`Mascot.razor`, `MascotPose.cs`, `MascotTests.cs`, `wwwroot/images/linaw/`); `StateMessage` and sign-in are back to their `f932413` versions; the introduction is one column; corners from `--r-lg`; the email footer is `#5B5772`.
- **Wording, by the owner's choice:** the visitor's introduction has no eyebrow, and its title is "Find an independent accountant." in place of "Bring your receipts. Find your accountant.": plain text, no balanced wrapping (unslop KR-7), and no width limit, so it sits on one line on wide screens instead of leaving "accountant." alone. The subtitle is unchanged.
- **Found while checking the site, and fixed:** a pre-existing border and background around How it works, drawn by the generic `.row` rule. The prototype doesn't have it.

## Results

### Build and tests

- **Release build** (`dotnet build TaxBuddy.slnx -c Release`): succeeded with 0 warnings and 0 errors, on the final source (after the wording change).
- **Unit tests (`TaxBuddy.Tests`):** 242 passed, 0 failed, 0 skipped.
- **Web tests (`TaxBuddy.Web.Tests`), on the local database, final build (after the wording change):** 233 in all, 100 passed, 133 failed, 0 skipped. The total is back to the baseline's 233, since BD21's 14 `MascotTests` are deleted.
  - **The BD22 assertions pass:** the directory's plain title "Find an independent accountant.", and no `eyebrow` or `mascot` in the page (`DirectoryPageTests`). `ThemeSwitchTests` passes, so both dark blocks are identical.
  - **No new failures.** The 133 failing tests are the same by name in three runs of this change (before and after the last CSS edits, and after the wording change), and they have the same two causes as on the committed baseline in the [BD21 record](2026-12-16-f02-resibo-site.md#build-and-tests): 132 expect a redirect without the `?notice=…` that the toasts of 2026-12-08 added, and one in `LoadingFeedbackTests` expects the directory's results region without its attributes of 2026-12-08.
  - **Resolved by the revert:** the ponytail review of 2026-12-17 found that BD21's new line in `SignInTests` would fail once it ran (an empty database shows the empty state, which then showed Linaw). `SignInTests.cs` is back to `f932413`, so the line is gone.

### Prototype checker

`PASS: 480 prototype checks; HeadlessChrome/159.0.8154.6` ([results](2026-12-17-f02-quiet-resibo/prototype/results.json)). That is BD21's 451, with the default check now for `quiet` (logo files, no mascot, no art box), plus 29 for `quiet` in light and dark: contrast, plain panels (no highlighter; the introduction with one 1 px solid border and no shadow, filter or `::after`; no eyebrow; the title "Find an independent accountant." as plain text with no balanced wrapping and no width limit; cards and the main button with no shadow; the search with no panel; no dashed site bar), the desktop directory and sign-in, the phone directory at 390 and 320 px with the same title and no eyebrow, and the empty, failed and error states with their icons and words.

**Contrast, quiet** ([contrast-quiet.json](2026-12-17-f02-quiet-resibo/contrast-quiet.json)): light 17 of 17 semantic and 18 of 18 identity pairs pass; dark the same. The lowest are the control edges (`ctl`, a 3:1 minimum): 3.08 on the page background in light, 4.20 in dark. Text pairs meet 4.5:1.

Quiet screenshots from the checker: [desktop directory, light](2026-12-17-f02-quiet-resibo/prototype/quiet-directory-desktop-light.png) and [dark](2026-12-17-f02-quiet-resibo/prototype/quiet-directory-desktop-dark.png), [phone 390, light](2026-12-17-f02-quiet-resibo/prototype/quiet-directory-phone-390-light.png) and [dark](2026-12-17-f02-quiet-resibo/prototype/quiet-directory-phone-390-dark.png), [phone 320, light](2026-12-17-f02-quiet-resibo/prototype/quiet-directory-phone-320-light.png) and [dark](2026-12-17-f02-quiet-resibo/prototype/quiet-directory-phone-320-dark.png), [sign-in, light](2026-12-17-f02-quiet-resibo/prototype/quiet-signin-desktop-light.png) and [dark](2026-12-17-f02-quiet-resibo/prototype/quiet-signin-desktop-dark.png).

### The running site

Release build, `dotnet run -c Release --no-build` in Development, three instances against the local databases:

| Port | Database | Shows |
|---|---|---|
| 5301 | seeded | the directory with results, and sign-in |
| 5302 | migrated, empty | the directory's empty state |
| 5303 | none (port 1) | the directory's unavailable state, status 503 |

A script drove the headless shell over its debugging protocol: four screens, three widths and two themes, 24 screenshots ([site/](2026-12-17-f02-quiet-resibo/site/), facts in [site-shots.json](2026-12-17-f02-quiet-resibo/site/site-shots.json)). In all 24: no horizontal overflow, no mascot image, no highlighter, no shadow or filter on the introduction, cards, sign-in panel or main button, no `::after` on the introduction, and no eyebrow. Every directory capture has the title "Find an independent accountant." (three lines at 320 px, two at 390, one at 1440), and the empty and unavailable states show their icon.

| Screen | 320 | 390 | 1440 |
|---|---|---|---|
| Directory, results | [light](2026-12-17-f02-quiet-resibo/site/site-directory-320-light.png), [dark](2026-12-17-f02-quiet-resibo/site/site-directory-320-dark.png) | [light](2026-12-17-f02-quiet-resibo/site/site-directory-390-light.png), [dark](2026-12-17-f02-quiet-resibo/site/site-directory-390-dark.png) | [light](2026-12-17-f02-quiet-resibo/site/site-directory-1440-light.png), [dark](2026-12-17-f02-quiet-resibo/site/site-directory-1440-dark.png) |
| Sign-in | [light](2026-12-17-f02-quiet-resibo/site/site-signin-320-light.png), [dark](2026-12-17-f02-quiet-resibo/site/site-signin-320-dark.png) | [light](2026-12-17-f02-quiet-resibo/site/site-signin-390-light.png), [dark](2026-12-17-f02-quiet-resibo/site/site-signin-390-dark.png) | [light](2026-12-17-f02-quiet-resibo/site/site-signin-1440-light.png), [dark](2026-12-17-f02-quiet-resibo/site/site-signin-1440-dark.png) |
| Directory, empty | [light](2026-12-17-f02-quiet-resibo/site/site-empty-320-light.png), [dark](2026-12-17-f02-quiet-resibo/site/site-empty-320-dark.png) | [light](2026-12-17-f02-quiet-resibo/site/site-empty-390-light.png), [dark](2026-12-17-f02-quiet-resibo/site/site-empty-390-dark.png) | [light](2026-12-17-f02-quiet-resibo/site/site-empty-1440-light.png), [dark](2026-12-17-f02-quiet-resibo/site/site-empty-1440-dark.png) |
| Directory, unavailable | [light](2026-12-17-f02-quiet-resibo/site/site-error-320-light.png), [dark](2026-12-17-f02-quiet-resibo/site/site-error-320-dark.png) | [light](2026-12-17-f02-quiet-resibo/site/site-error-390-light.png), [dark](2026-12-17-f02-quiet-resibo/site/site-error-390-dark.png) | [light](2026-12-17-f02-quiet-resibo/site/site-error-1440-light.png), [dark](2026-12-17-f02-quiet-resibo/site/site-error-1440-dark.png) |

What the agent saw in them: the plain introduction panel with one border, the title and subtitle, the search under it; cards with one border and 8 px corners; the app symbol at sign-in; states with their icon in a circle. The title reads "Find an / independent / accountant." at 320 px, "Find an independent / accountant." at 390 px and one line at 1440. Two things that are not BD22's: in the full-page 320 captures the fixed tab bar is drawn over the content (a capture artifact), and the search box's placeholder is cut at 320 px, as before BD21.

### Skills used as checklists

- **unslop** (plugin 1.0.3, canon `public-2026.11.06-1`, checksum `2ff9cedd…ab78f`), report only, before and after: [before](2026-12-17-f02-quiet-resibo/unslop-before/README.md), [after](2026-12-17-f02-quiet-resibo/unslop-after/README.md). The six judgement findings inside this change (DEC-4, DEC-9, DEC-2, DEC-7, ST-5, KR-7) are fixed. The detector's site count, without build output and the generated stylesheet, went from 156 to 136: 18 removed token declarations, the eyebrow stamp's padding and one BD21 small-text rule. The rest are inherited and listed as proposals P1–P3. Its execute mode and its `plans/` files weren't used.
- **ui-ux-pro-max** (third-party, installed untracked under `.agents/skills/`): its `SKILL.md` and scripts were read first; they are plain Python with no network or process calls, and write only with `--persist` or `--preview`, which weren't used. Only the read-only checklist in `references/quick-reference.md` was used. Its palettes, fonts and style presets weren't. Its `heading-line-balance` conflicts with unslop's KR-7; the owner chose KR-7 ("keep the sentence breaks"). Its `readable-font-size` (16 px body) is the same matter as P1.
- **Anthropic's frontend-design skill** isn't installed in this environment, so it wasn't used.

## Blocked and environment notes

- **The development database is gone.** On 2026-12-17 the TLS handshake to its pooler worked, unlike on 2026-12-08 and 2026-12-16, but the pooler answered `XX000: (ENOTFOUND) tenant/user … not found`: the project or tenant no longer exists there. Every database test failed with that message on the first run.
- **The local database was used instead,** as on 2026-12-16, set up twice (for the first run, and again from a fresh download for the run after the wording change): PostgreSQL 17.11 binaries from Maven Central's `io.zonky.test.postgres:embedded-postgres-binaries-linux-amd64:17.11.0`, SHA-1 matching the published checksum, run from the session's scratch folder on `127.0.0.1:55432` (seeded) and `127.0.0.1:55433` (empty) with a random password. Both were migrated with `dotnet ef database update`; the first was seeded with `seed-development`. The connection string was passed only as an environment variable for each command. Nothing was installed on the system.
- **NU1902 still applies.** A clean restore fails NuGet's audit (GHSA-47j5-f64q-w7xc on `Microsoft.AspNetCore.Identity.EntityFrameworkCore` and `Microsoft.Extensions.Identity.Core` 10.0.15; 10.0.16 exists), so the Dockerfile's `dotnet restore` would fail a deploy build. Not part of BD22; nothing changed for it.

## Cleanup

- After each run, the three site instances were stopped, and both local databases were stopped and their binaries, download and data deleted from the scratch folder.
- No browser profile, device setting or repository file outside the changes above was touched.

## Not checked

- An owner walkthrough (G9).
- Screen readers (TP06), real phones and user testing.
- Signed-in pages and the workspace in a browser on the site. Their components lost BD21's overrides and fall back to the plain rules on the same tokens; the prototype checker covers the prototype's.
- The site's not-found page in a browser: `StateMessage` is byte-identical to `f932413`, and the prototype checker covers the quiet error page.
- The new-message email's footer colour in an email client.
