# Accountant dashboard tasks

Scope and scenarios: [spec](spec.md). Sequence and dependencies: [plan](plan.md).

## Definition

- [x] The owner's decision of 2026-12-17 ("Also build the accountant dashboard", option B) recorded as PRD R26 and D38.
- [x] Scenarios DB01–DB07 defined, with exclusions and the deviation for Accept and Decline.

## Implementation

- [x] `AccountantServicesAsync` store query and the dashboard view.
- [x] `DashboardPage` with the visitor, client, accountant and failure states.
- [x] `NavSection.Dashboard`; Dashboard first in the rail and phone tabs for accountants (with F02 BD24).
- [x] The prototype's `.dash-*` styles in `Styles/app.css`.
- [x] SDD and DESIGN rows.

## Automated and build verification

- [x] `DashboardTests` (DB01–DB07) and the whole suite pass ([evidence](../../docs/delivery/evidence/2026-12-17-f02-f20-signal-dashboard.md)).
- [x] Release build with 0 warnings.
- [x] Documentation links and the diff checked.

## Browser verification

- [x] The dashboard at 390 and 1440 px, light and dark, from pages saved by the tests.

## Acceptance

- [ ] Owner walkthrough (G9).
- [x] [STATUS](../../docs/delivery/STATUS.md) links the evidence and the remaining limits.
