# F02 BD29 no breadcrumb on the workspace list, execution evidence

## Identity and attribution

- **Date:** 2026-12-18, Asia/Manila (+08).
  - The prototype checker's `observedAt` is `2026-12-18T03:30:39.259Z`.
  - The tests ran and the site was measured about 11:30 to 11:40 (+08).
- **Observer:** agent-observed (Claude Code, Opus 5.5). No owner walkthrough yet.
- **Instruction:** the owner, with a screenshot of the Clients page's breadcrumb above its title: "redesign this thing since [it] looks redundant".
- **Scope:** [F02 BD29](../../../specs/brand-design-refresh/spec.md#no-breadcrumb-on-the-workspace-list-2026-12-18-bd29).
- **Source:** HEAD `ec1cc08` on `develop`, with these changes uncommitted. SHA-256 prefixes:

  | File | SHA-256 prefix |
  |---|---|
  | `prototypes/index.html` | `55494f591bc9010b` |
  | `prototypes/taxbuddy.css` | `ca0ee1b5c053c199` |
  | `tools/check_prototype.mjs` | `90cc24595114e136` |
  | `src/TaxBuddy.Web/Components/Work/WorkFrame.razor` | `00aa526418c33772` |
  | `src/TaxBuddy.Web/Styles/app.css` | `71ec8bffeeaf10e9` |
  | `tests/TaxBuddy.Web.Tests/ClientServicesTests.cs` | `cf1271dc796bfeda` |
  | [prototype/results.json](2026-12-18-f02-bd29-no-list-breadcrumb/prototype/results.json) | `8942861ce8d6cb8b` |

  The checker's own `sourceHashes` match the prototype files and the checker above.
- **Environment:** WSL2 Ubuntu 24.04; .NET SDK 11.0.100; Linux Node 24.16.0; Playwright's Chromium headless shell 159.0.8154.6; a local PostgreSQL 17.11 from Maven Central's zonky binaries (SHA-1 `9630574fd607bbd20eea73739b4c4e5af2265cd5`), on 127.0.0.1:55432 with a random password.
- **Fixtures:** synthetic data only: the development seed, the tests' throwaway schemas and `@example.test` accounts. The site ran in Development from the Release build on 127.0.0.1:5191 with `Email__Brevo__ApiKey` and `Email__SenderAddress` empty. An accountant's Clients page and a client's service page were saved by a scratch copy of the web tests, because sign-in is Google only.

## What changed

- `WorkFrame` draws the breadcrumb only on the deeper pages; the list (Clients or My accountants) has the title alone. The prototype's default frame does the same.
- The dashboard's rule for a title with nothing above it (28 px from 760 px up) now applies to any workspace page whose title comes first, in the site and the prototype.
- `ClientServicesTests.Workspace_pages_use_the_prototype_frame` expects no breadcrumb on the list; its service page check, with the breadcrumb, is unchanged.
- The checker has two BD29 checks: the list's title alone at 28 px, and a service's breadcrumb back to My accountants.

## Results

| Check | Expected | Observed |
|---|---|---|
| Prototype checker, run alone | All pass | 551 of 551 ([results](2026-12-18-f02-bd29-no-list-breadcrumb/prototype/results.json)) |
| `dotnet build TaxBuddy.slnx -c Release` | 0 warnings | 0 warnings, 0 errors |
| Web and unit tests on the local PostgreSQL | All pass | Web 251 of 251; unit 244 of 244 |
| Clients on the site, 1440 light and 1024 dark | No breadcrumb; title 28 px down | No breadcrumb; the title's top margin 28 px, 60 px under the top bar, as the dashboard; no overflow |
| Clients at 390 px | Unchanged | No breadcrumb (it was hidden on phones before); the title is the app bar's |
| A service page at 1440 light | Breadcrumb kept | "My accountants / Service progress" above the title |

Screenshots in [site/](2026-12-18-f02-bd29-no-list-breadcrumb/site/): Clients at 1440 light and 1024 dark, and a service at 1440 light.

## Not verified

- No owner walkthrough, other browser, screen reader or real phone.
- The signed-in pages came from pages saved by the tests.

## Cleanup

On 2026-12-18 at about 11:41 (+08): the site (the process this session started) was stopped; the local PostgreSQL cluster was stopped and its scratch folder deleted; the scratch copy of the tests, its saved pages and the working screenshots were deleted.
