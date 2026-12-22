# F21: Client updates

**Approved and built 2026-12-18; owner walkthrough (G9) not done.** Proposed earlier the same day. Governing requirement: [PRD R27](../../docs/PRD.md#requirements), with R19–R23, BR15, BR16 and the decision [D39](../../docs/PRD.md#open-decisions). Technical/UI contracts: [SDD](../../docs/SDD.md#private-service-workspaces), [DESIGN](../../docs/DESIGN.md). Approach: [plan](plan.md). Tracking: [tasks](tasks.md).

## Intent and scope

A client opens the site and sees which of their services changed since they last looked, without opening each one.

**Existing behaviour (source, 2026-12-18).**
- Every change to a service is already stored as a `ServiceUpdate` with its author and time:
  - the request (`WorkStore.AddAsync`);
  - accepting or declining it;
  - task status changes and notes (`WorkStore.ChangeAsync`);
  - documents added or removed.
- A conversation stores when each participant last read it (`Conversation.ClientReadAt`, `AccountantReadAt`). That time drives the unread count beside Chats (`UnreadChats`, `UnreadBadge`).
- A service stores no such time, so a client learns about a change only by opening the service. The accountant has the F20 dashboard. R26 leaves "new since your last visit" out for accountants.

**Authorization.** On 2026-12-17 the user reviewed the Trelio demo's notification bell for ideas and, on 2026-12-18, asked to "plan the client updates". Later on 2026-12-18 the owner said "go with your recommendations and build all three" (this feature, [F02 BD26 and BD27](../brand-design-refresh/spec.md#account-menu-proposed-2026-12-18-bd26)). That approves R27 and decides D39 with the recommended options below. The demo's licence allows ideas only: nothing was copied from it.

**Behaviour.** Proposed as the agent's recommended options for D39; the owner chose all of them on 2026-12-18.
- A service stores when its client last opened it. A change is **new** for the client when someone other than the client made it after that time.
- On My accountants (`/workspace`, the client's view), a section "New since your last visit" comes first:
  - one row per service with new changes;
  - each row shows the accountant, the service, the newest change's text and time, and how many changes are new;
  - each row links to the service.
- In the rail and the phone tab bar, "My accountants" shows how many services have something new, as Chats shows unread chats. The number is in the link text for screen readers ("2 new"), so it is never colour alone.
- Opening the service (`/work/{id}`) as its client marks it seen. It leaves the list and the count. On that service's own page the count already leaves it out, as the Chats count leaves out the open chat.
- Services that exist when this ships start as seen, so old activity doesn't show as new.

**Exclusions.**
- No email: R08 stays about messages.
- No browser push (excluded by the PRD).
- No separate Updates page or new navigation item.
- No "New" marks on the lines inside the service page.
- Review replies are left out (D39, decided 2026-12-18).
- The count does not update live; it is current when the page loads, as the Chats count is.
- Nothing changes for accountants.

## Acceptance scenarios

| ID / requirement | Given / when | Observable result | Verification boundary |
|---|---|---|---|
| CU01 / R27 | The client's accountant accepts a request, changes a task, posts a note or adds a document | On the client's next page load, "My accountants" in the rail and the tab bar shows 1. My accountants lists the service first, with the newest change and its time | Web test on PostgreSQL; browser |
| CU02 / R27 | The client opens that service | It leaves the list and the count drops. A reload doesn't bring it back | Web test |
| CU03 / R27 | The client makes the change themselves: requests a service, uploads or removes a document | Nothing shows as new for their own change | Web test |
| CU04 / R27 | Two services change, then one of them changes again | The count is 2 (services, not changes). That service's row shows the count 2 ("2 new" for screen readers, as the prototype's badge) and the newest change. Rows are newest first | Web test on PostgreSQL |
| CU05 / R27 | A request is declined | It shows as new ("Declined") until the client opens it | Web test |
| CU06 / BR15 | Another client, the accountant or a visitor loads a page | Each client sees only their own services. Accountants see no count on Clients; visitors see none | Web test |
| CU07 / R10 | The updates can't be read | The count is hidden, as the Chats count is on a failure. My accountants shows its usual error with a retry, never a partial list | Web test with a failing store |
| CU08 / DESIGN | 320, 390, 1024 and 1440 px, light and dark, reduced motion | No overflow, 44 px rows and tabs on phones, the count readable, nothing moves with reduced motion | Prototype checker; running site |
| CU09 / migration | Existing services when the change ships | None shows as new | Migration test on PostgreSQL |

## State, dependencies, and unresolved decisions

- **New state:** one nullable time on `service_engagements`, when its client last opened it.
  - It only moves forward.
  - It is not a change to the service, so it must not touch `UpdatedAt` or `Version`. Otherwise an accountant's open checklist form would be refused as stale.
- **"New":** `service_updates` rows on the client's own services whose author isn't the client and whose time is after the seen time. The index on (engagement, time) already exists.
- **Deleted accounts:** a change by an accountant who has since deleted their account still counts; the name shows as elsewhere (F12).
- **Decisions (D39), decided 2026-12-18 with the first option each time:**
  1. Where it shows: the My accountants section and its count; not a new Updates page with its own navigation item.
  2. What counts: the accountant's service changes; not replies to the client's reviews, which would need a second seen time, on reviews.
  3. What clears it: opening the service; not opening My accountants.
  4. At launch: existing services start as seen; not everything since each service began.
- **Prototype:** designed there first (CLAUDE.md), as a state of the client's My accountants screen (`service-workspace.js` `newHTML`, the count in `desktopShell` and `tabbarHTML`).

## Result, 2026-12-18

Built as planned, with these differences from the [plan](plan.md):
- The store has three methods: `ClientUpdatesAsync` (the section's rows), `ClientUpdateCountAsync` (the count, one query, leaving out the service being opened) and `MarkSeenByClientAsync` (one `UPDATE`). The seen time only moves forward through that update's condition, not a domain method.
- `WorkService.ServiceAsync`, which the service page calls after its access check, marks the service seen when the viewer is its client.
- The migration sets the seen time of existing services to the migration time (`now()`), not to their `updated_at`: a document change writes an update without moving `updated_at`.
- No separate unit tests: the grouping and the seen rule are covered by the PostgreSQL web tests (CU04).

Verified on 2026-12-18 (agent, local PostgreSQL 17.11, Chromium headless shell 159):
- `ClientUpdatesTests` CU01–CU07 and CU09 pass. The web suite passes 251 of 251, the unit suite 244 of 244; the build has 0 warnings.
- The prototype checker passes 547 of 547, including the F21 checks.
- On the running site, with pages saved by the tests: the section and the count at 320, 390, 880, 1024 and 1440 px in both themes. No horizontal overflow, rows 85 px, tabs 54–57 px, nothing under 44 px on phones (CU08).

Evidence: [2026-12-18 record](../../docs/delivery/evidence/2026-12-18-f21-f02-updates-menu-search.md).

Limits:
- Not checked with real Google accounts: signed-in pages came from the test host.
- At 320 px the current tab's "My accountants" label wraps to two lines and runs to the pill's edge. It does the same without the count, so it predates F21 (BD24); it is recorded, not fixed.
- The owner walkthrough (G9) is not done.
