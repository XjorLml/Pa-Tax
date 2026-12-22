# Accountant dashboard implementation plan

[Spec](spec.md) owns the scenarios; [tasks](tasks.md) owns execution tracking. Status: Proposed 2026-12-17.

## Affected modules and contracts

| Module / source path | Planned change | Governing contract / scenario |
|---|---|---|
| `Application/Work/WorkModels.cs`, `Data/WorkStore.cs` | `AccountantServicesAsync(accountantId)`: one read-only query giving each of the accountant's engagements with client name, service, phase, status, last update and task counts | DB01, DB03 |
| `Application/Work/WorkService.cs` (or a small `DashboardService`) | Builds the page's view from the session's viewer: services, chats waiting for a reply, unread total, reviews without a reply, rating, listing steps | DB01–DB03, DB07 |
| `Components/Pages/DashboardPage.razor` (new) | `@page "/dashboard"`, static rendering, the prototype's `dashB` markup and wording; visitor and client states; Accept and Decline as forms posting to `/work/{id}` with `_handler` | DB01–DB05, DB07 |
| `Components/Layout/NavSection.cs`, `MainLayout.razor`, `Shared/PhoneTabs.razor` | `Dashboard` section; first item for accountants (done with F02 BD24's shell) | DB06 |
| `Styles/app.css` | The prototype's `.dash-*` rules, through the tokens | DB01 |
| `tests/TaxBuddy.Web.Tests/DashboardTests.cs` (new) | DB01–DB07 | All |
| PRD R26 and D38, SDD navigation and render-mode rows, DESIGN screen row | Contracts | — |

## Dependencies and approach

1. Reuse what exists before adding anything:
   - the workspace page's pattern for the viewer, states and the 503;
   - `StateMessage`, `Avatar`, `RatingLine`, `UnreadBadge` and the prototype's class names;
   - the service page's named forms for Accept and Decline.
2. One new store query for the service rows, so the page doesn't run a query per client.
3. The page has no script and holds no circuit.
4. No new package and no schema migration.

## Verification

1. Web tests for DB01–DB07 on seeded data. A local PostgreSQL 17.11 stands in while the development database is unreachable (STATUS G6).
2. The Release build and the whole suite.
3. Screenshots of the dashboard as an accountant, light and dark, at 390 and 1440 px. The pages are saved by the tests, as in BD23, because sign-in is Google only.
4. Evidence record and STATUS.

## Risks and tradeoffs

| Risk / decision | Impact | Mitigation / owner |
|---|---|---|
| Answering a request leaves the dashboard | One extra Back to return | Recorded deviation; the owner can ask for in-place answers later |
| Many services | A long page | Three rows per group, then "All clients and services" (prototype) |
| The dashboard isn't the accountant's landing page | It has to be chosen in the navigation | Option B as chosen; landing is a separate decision |

Documentation updates: PRD (R26, D38), SDD (render modes, navigation), DESIGN (screen row), README index, STATUS.
