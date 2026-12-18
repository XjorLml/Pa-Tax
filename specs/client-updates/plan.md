# Client updates implementation plan

Scope and scenarios: [spec](spec.md). Tracking: [tasks](tasks.md). Proposed 2026-12-18 with the recommended options; the owner chose them the same day ([D39](../../docs/PRD.md#open-decisions)) and it was built. Where the build differs, see the spec's [result](spec.md#result-2026-12-18).

## Affected modules and contracts

- **Prototype** (`prototypes/index.html`, `taxbuddy.css`): the client's My accountants screen gains the "New since your last visit" section and the count on "My accountants" in `desktopShell` and `tabbarHTML`, with a state switch for "nothing new". It is built with the existing workspace classes: no new card style, and no shadow (DEC-4). `tools/check_prototype.mjs` gains checks for the section, the count's screen reader text and 44 px rows on phones.
- **Domain** (`Domain/Work.cs`): `ServiceEngagement.ClientSeenAt` and a rule that it only moves forward. Seeing a service does not call `Touch`.
- **Data:**
  - migration `AddServiceClientSeen`: a nullable `client_seen_at` column, set to the migration time for existing rows, so every earlier change counts as seen (CU09);
  - `WorkStore`:
    - `MarkSeenAsync(engagementId, clientId, at)` as one `ExecuteUpdateAsync`, so the row's version token is untouched;
    - `NewForClientAsync(clientId)`, one grouped query: per service, the new count and the newest update.
- **Application:** a per-request `ClientUpdates` service beside `UnreadChats`, returning 0 on `DataUnavailableException` (CU07).
- **Components:**
  - an `UpdatesBadge` beside the `Workspace` item in `SiteRail` and `PhoneTabs`, for clients only;
  - the section at the top of the client view in `WorkspacePage`;
  - `ServicePage` marks the service seen after its access check, for the client only.
- **Styles** (`Styles/app.css`): the section's rows from the existing `.dash-row` and workspace rules, through the semantic tokens.
- **Authorities, once decided:**
  - PRD: R27 approved and D39 decided;
  - SDD: the ServiceEngagement data row, the migration list and the navigation counts;
  - DESIGN: the workspace and site shell rows;
  - STATUS and an evidence record.

## Dependencies and approach

1. **Records:** the owner's D39 answers go into the PRD, then into this spec.
2. **Prototype:** the screen and checks, then the owner looks at it.
3. **Domain and data:** the seen time, the migration and the two store methods, with unit tests for the rules.
4. **Pages:** the badge, the section and marking the service seen.
5. **Tests:** `ClientUpdatesTests` on PostgreSQL for CU01–CU07 and CU09.
6. **Records:** SDD, DESIGN, STATUS and the evidence.

The local PostgreSQL route in the memory note serves the database tests while the development database stays unreachable (STATUS G6).

## Verification

- Unit tests for the seen rule and the grouping (CU04).
- Web tests on PostgreSQL (CU01–CU07, CU09). The whole suite still passes in Release with 0 warnings.
- The prototype checker, run alone.
- The running site at 320, 390, 1024 and 1440 px in both themes, with signed-in pages saved by the tests (CU08).
- `python3 tools/check_docs.py` and `git diff --check`.

## Risks and tradeoffs

- **One more query on every page a client loads**, for the count. It is one grouped query on an existing index, done once per request as the Chats count is. If it shows up in timings, the count can move to My accountants only.
- **Seeing must not bump the version.** If it did, an accountant's open checklist form would fail as stale whenever the client looked.
- **Static count:** it is not live, so a change made while the client is on another page shows on their next page load.
- **Review replies (D39, option 2)** would add a second seen time and a write when a client views a profile. That is why they are not recommended for the first version.
