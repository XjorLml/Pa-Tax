# F02 BD21: A · Resibo applied to the prototype and the site, execution evidence

## Identity and attribution

- **Date:** 2026-12-16, Asia/Manila (+08). The prototype checker's `observedAt` is `2026-12-16T07:43:21.708Z`.
- **Observer:** agent-observed (Claude Code). No owner walkthrough yet.
- **Instruction:** the owner said "go with Resibo and apply it to the site", then "continue". This chose A · Resibo from the three [identity directions](2026-12-16-prototype-identity-directions.md) of the same day.
- **Scope:** [F02 BD21](../../../specs/brand-design-refresh/spec.md#resibo-applied-to-the-prototype-and-the-site-2026-12-16-bd21). Presentation only: no new feature, page, route, data or behaviour.
- **Source:** HEAD `f932413` on `develop`. BD20's work and these changes sit on top of it, uncommitted. SHA-256 prefixes:

  | File | SHA-256 prefix |
  |---|---|
  | `src/TaxBuddy.Web/Styles/app.css` | `ad8e4c0696d48a23` |
  | `src/TaxBuddy.Web/Components/Shared/Mascot.razor` | `dc2ebf3ab1da2fab` |
  | `src/TaxBuddy.Web/Components/Shared/MascotPose.cs` | `0ac0d124991004aa` |
  | `src/TaxBuddy.Web/Components/Shared/StateMessage.razor` | `097cf99ae84df763` |
  | `src/TaxBuddy.Web/Components/Pages/DirectoryPage.razor` | `02f47899ccabe0e2` |
  | `src/TaxBuddy.Web/Components/Pages/SignInPage.razor` | `9a0598735808637f` |
  | `src/TaxBuddy.Web/Components/Shared/AccountantCardItem.razor` | `20c7a500b3eddaa3` |
  | `tests/TaxBuddy.Web.Tests/MascotTests.cs` | `ab4a90b31671d21a` |
  | `prototypes/index.html` | `aca2b68cbd5a0b45` |
  | `prototypes/identity-directions/identity.css` | `788a095bdc3c69df` |
  | `prototypes/identity-directions/index.html` | `385521377d5eac59` |
  | `tools/check_prototype.mjs` | `55084a554bcfbcf2` |
  | [prototype-results.json](2026-12-16-f02-resibo-site/prototype-results.json) | `ec22d969dbe13ee8` |
  | [contrast-identities.json](2026-12-16-f02-resibo-site/contrast-identities.json) | `211fdc1a0e299ac1` |

  The checker's own `sourceHashes` in `prototype-results.json` match the prototype files above.
- **Environment:**
  - WSL2 Ubuntu 24.04 on Windows; .NET SDK 11.0.100;
  - Linux Node 24.16.0 and Tailwind 4.3.3 for the stylesheet;
  - Playwright's Chromium headless shell 159.0.8154.6, for the prototype checker and the site's screenshots. Dark screenshots use the browser's dark setting (`--force-dark-mode`), not the site's toggle;
  - a **local PostgreSQL 17.11** for the data tests and the running site, because the development database didn't answer (below).
- **Fixtures:** synthetic data only. The local database holds the development seed (8 listed accountants and 1 unlisted). The tests use their own throwaway schemas.

## What changed

- **Prototype:** A · Resibo is the default identity. The design before is `identity=forest`, formerly `current`, and the Palette options apply only under it. B and C are marked "not chosen". The comparison page and the notes panel say A was chosen.
- **Logo files and favicon:** recoloured to Resibo in `prototypes/assets/` and `src/TaxBuddy.Web/wwwroot/images/`. The five files are byte-identical in both folders.
- **Site stylesheet:**
  - Resibo's tokens in `:root` and both dark blocks;
  - a new "F02 BD21" section at the end, ported from `identity.css`;
  - the art box's rules removed.
- **Site markup:**
  - the visitor's introduction: new wording, the highlighted word, and Linaw in place of the art box;
  - sign-in: Linaw waving in place of the app symbol;
  - `StateMessage`: Linaw in place of the icon, by icon, as in the prototype;
  - the search panel's utilities removed, and 6 px corners on the search box, the service menu and the card link's focus outline.
- **Linaw's drawings:** `wwwroot/images/linaw/` (main, greet, empty, success, sorry), copied unchanged from `prototypes/identity-directions/resibo/`.
- **Corrections, made in both:** the highlighted word is a `span`, not `mark`, and the wide How it works steps are padded slips.
- **Found while checking the site, and fixed:** at 340 px and below, Linaw covered the end of the subtitle ("you're ready"). The prototype's subtitle has a 22 px bottom margin that the site's doesn't, so the site starts Linaw 4 px below the text instead of pulling it up 18 px.

## Results

### Build and tests

- **Release build:** succeeded with 0 warnings and 0 errors.
- **Unit tests (`TaxBuddy.Tests`):** 242 passed, 0 failed, 0 skipped.
- **Web tests (`TaxBuddy.Web.Tests`), on the local database:** 247 in all. 114 passed, 133 failed, 0 skipped.
  - **The 14 new tests in `MascotTests` pass:** Linaw at sign-in and in a state, decorative, with the state's words kept; the pose for each icon; and the drawings matching the prototype's, with no address but the SVG namespace.
  - **The new assertions in `DirectoryPageTests` and `ProfilePageTests` pass:** the introduction's title with its `span`, Linaw as the only mascot on the directory and decorative, and no mascot on a profile.
  - **The 133 failures are not from this change.** The committed baseline `f932413`, built in a separate worktree and run against the same database, fails the same 133 tests by name (233 tests, 100 passed). 132 of them expect a redirect without the `?notice=…` that the toasts of 2026-12-08 added: 95 through the shared registration helper (`FormPosts.cs:68`), and 37 in their own assertions. The other one, in `LoadingFeedbackTests`, expects the directory's results region without the attributes it has had since 2026-12-08. STATUS of 2026-12-08 expected this ("other old assertions may still need updating"), since no database test had run since then.
  - **Not verified because of those failures:** `SignInTests`' new check that a signed-in person's directory has no Linaw sits after a failing line, so it didn't run. The markup shows Linaw only under the page's `Visitor` condition.
- **Two dark blocks identical:** `ThemeSwitchTests` passes.

### Prototype checker

`PASS: 451 prototype checks; HeadlessChrome/159.0.8154.6` ([results](2026-12-16-f02-resibo-site/prototype-results.json)). That is 450 from BD20, adjusted for the new default, plus a check that the five logo files are in Resibo indigo with no forest green left. Resibo passes all 36 contrast pairs in light and all 36 in dark ([contrast](2026-12-16-f02-resibo-site/contrast-identities.json)): the 17 semantic pairs and 19 of its own, including the highlighted word.

### Site tokens against the prototype

A script compared the site's token blocks with `identity.css`'s Resibo blocks: 34 light and 29 dark tokens, all equal, except one. The site keeps `--r-avatar` at 14 px, as before; the prototype sets 8 px but no component reads it. The prototype's `--link`, `--focus` and `--accent` are the site's `--primary` and `--hl`, as before BD21. So the prototype's contrast results apply to the site's colours.

### The running site

Release build on `http://127.0.0.1:5234` (Development, against the local database), stopped afterwards. Screenshots:

| Page | Width and theme | File |
|---|---|---|
| Directory, visitor | 1440 light | [site-directory-desktop-1440-light.png](2026-12-16-f02-resibo-site/site-directory-desktop-1440-light.png) |
| Directory, visitor | 390 light | [site-directory-phone-390-light.png](2026-12-16-f02-resibo-site/site-directory-phone-390-light.png) |
| Directory, visitor | 390 dark | [site-directory-phone-390-dark.png](2026-12-16-f02-resibo-site/site-directory-phone-390-dark.png) |
| Directory, visitor, after the fix | 320 light | [site-directory-phone-320-light.png](2026-12-16-f02-resibo-site/site-directory-phone-320-light.png) |
| Sign-in | 1440 light | [site-signin-desktop-1440-light.png](2026-12-16-f02-resibo-site/site-signin-desktop-1440-light.png) |
| Sign-in | 390 dark | [site-signin-phone-390-dark.png](2026-12-16-f02-resibo-site/site-signin-phone-390-dark.png) |
| Not found | 390 light | [site-not-found-phone-390-light.png](2026-12-16-f02-resibo-site/site-not-found-phone-390-light.png) |
| Not found | 1440 dark | [site-not-found-desktop-1440-dark.png](2026-12-16-f02-resibo-site/site-not-found-desktop-1440-dark.png) |

What they show:

- **Directory, 1440:** the receipt introduction with the stamp, the highlighted word, Linaw standing on the dashed tear line, the search under it with no panel, and the torn edge. The cards have 6 px corners and carbon shadows, and the How it works slips have the number inside. It matches the prototype's 1440 desktop frame.
- **Phones:** Linaw beside the subtitle at 390 and above 340; at 340 and 320 it is under the subtitle, with no overlap. In dark the whole highlighted word sits on the pink.
- **Sign-in and not found:** Linaw waving at sign-in, a receipt with a torn edge on wide screens, and the empty pose in the not-found state, with its heading and text.
- **Unavailable directory:** with the development database unreachable, the site served the directory's error state with the apology pose (HTML read, no screenshot).
- **No horizontal overflow** in any screenshot.

## Blocked and environment notes

- **The development database didn't answer.** Its session pooler accepted the TCP connection, but the TLS handshake timed out on ports 5432 and 6543, as on 2026-12-08. Other sites answered.
- **Docker couldn't help.** Pulling `postgres:17-alpine` stalled mid-layer: the connection to Docker's download host timed out.
- **The local database used instead:** PostgreSQL 17.11 binaries from Maven Central's `io.zonky.test.postgres:embedded-postgres-binaries-linux-amd64:17.11.0`. Its SHA-1 matched the published checksum. It ran from the session's scratch folder on `127.0.0.1:55432` with a random password, was migrated with `dotnet ef database update` and seeded with `seed-development`. Nothing was installed on the system, and the connection string was passed only as an environment variable for each command.
- **A clean restore now fails.** Restoring the baseline worktree from nothing stopped with NU1902 as an error: `Microsoft.AspNetCore.Identity.EntityFrameworkCore` and `Microsoft.Extensions.Identity.Core` 10.0.15 have a moderate advisory, GHSA-47j5-f64q-w7xc. The main checkout still builds only because its restore is cached. The baseline comparison was built with `-p:NuGetAudit=false`, in the scratch worktree only. Nothing in the repository changed for it.

## Cleanup

- The site process was stopped.
- The baseline worktree was removed with `git worktree remove`. Its link to `node_modules` was removed first, so the real folder stays.
- The local database and its binaries were stopped and deleted from the scratch folder after the runs.
- No browser profile, device setting or repository file outside the changes above was touched.

## Not checked

- An owner walkthrough (G9).
- Screen readers (TP06): whether Linaw is silent and every state reads in full.
- Real phones.
- Signed-in pages in a browser.
- The workspace's stamped statuses and dashed figures in a browser on the site. They are ported rules; the prototype checker covers the prototype's.
- User testing, and name or character clearance (D01).
