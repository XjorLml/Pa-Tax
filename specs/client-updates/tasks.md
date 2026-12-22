# Client updates tasks

Scope and scenarios: [spec](spec.md). Sequence and dependencies: [plan](plan.md).

## Definition

- [x] Proposal, scenarios CU01–CU09 and the open decision D39 written (2026-12-18).
- [x] The owner decides D39 and approves R27; record both in the PRD and this spec (2026-12-18: "go with your recommendations and build all three").

## Implementation

- [x] Prototype: the "New since your last visit" section and the count on "My accountants"; checker checks.
- [x] `ServiceEngagement.ClientSeenAt`, the migration with its starting value, and the store's `MarkSeenByClientAsync`, `ClientUpdatesAsync` and `ClientUpdateCountAsync` (planned as `MarkSeenAsync` and `NewForClientAsync`).
- [x] `ClientUpdates` and `UpdatesBadge` in the rail and the phone tab bar, for clients.
- [x] The section on My accountants; the service page marks the service seen.
- [x] Styles through the semantic tokens.
- [x] SDD, DESIGN and STATUS rows.

## Automated and build verification

- [x] The seen rule and the grouping: covered by the PostgreSQL web tests (CU01–CU04) instead of separate unit tests.
- [x] `ClientUpdatesTests` on PostgreSQL (CU01–CU07, CU09), and the whole suite in Release with 0 warnings (2026-12-18: 251 web, 244 unit).
- [x] Prototype checker; documentation links and the diff.

## Browser verification

- [x] 320, 390, 1024 and 1440 px, light and dark, reduced motion (CU08).

## Acceptance

- [ ] Owner walkthrough (G9).
- [x] STATUS links the evidence and the remaining limits.
