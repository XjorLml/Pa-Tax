# F20: Accountant dashboard

Governing requirement: [PRD R26](../../docs/PRD.md#requirements) (added 2026-12-17), with R07, R13, R14, R19–R22, BR15 and [D38](../../docs/PRD.md#open-decisions). Technical/UI contracts: [SDD](../../docs/SDD.md#navigation-and-screen-state), [DESIGN](../../docs/DESIGN.md). Approach: [plan](plan.md). Tracking: [tasks](tasks.md).

## Intent and scope

An accountant opens one page that answers "what needs me today, and how is my listing doing?".

**Existing behaviour.** On the site an accountant finds requests and services under Clients, messages under Chats, and reviews on their public profile. Since 2026-11-26 the prototype has had a dashboard in three design options. The owner archived them the same day (STATUS, [evidence](../../docs/delivery/evidence/2026-11-26-prototype-dashboard-options.md)).

**Authorization.** On 2026-12-17 the owner moved the site to the Signal look ([F02 BD24](../brand-design-refresh/spec.md#signal-charcoal-and-green-rail-navigation-and-motion-2026-12-17-bd24)). Asked whether that should add the dashboard, the owner chose "Also build the accountant dashboard": the prototype's option B, at `/dashboard`, first in the navigation for accountants. That made it PRD R26 and D38.

**Proposed behaviour:** the prototype's `dashB` with existing data only.
- **Subtitle:** "What needs you today, and how your listing is doing."
- **Four number tiles,** each linking to its section on the page:
  - New requests;
  - Unread messages, with how many chats wait for a reply;
  - Active services, with how many wait for the client;
  - Rating, with how many reviews lack a reply.
- **Your listing:**
  - Listed: "Listed in the directory", with the rating line and "View public profile".
  - Not listed: "Not listed yet", with the completeness meter, "n of m details", the missing details, and "Finish your profile" (or "Create your profile").
- **New requests:** each with the client, the service and its date. Accept and Decline post to the service page's own forms. View request opens the service page.
- **Services,** grouped Waiting for the client, In progress and Completed. Each group shows up to three rows: the client, the service, the last update and "n of m tasks". The section ends with "All clients and services".
- **Messages:** chats whose last message is from the client, with their unread counts, then "Open Chats".
- **Reviews:** the rating line, then reviews without a reply, then "Reply on your profile".

**Exclusions.** These were left out of the prototype and need their own PRD decision:
- profile views, earnings and reply times;
- "new since your last visit";
- due dates and trends.

Also unchanged: where an accountant lands after sign-in, the Clients page, and every other page's behaviour.

## Acceptance scenarios

| ID / requirement | Given / when | Observable result | Verification boundary |
|---|---|---|---|
| DB01 / R26 | A signed-in, listed accountant with requests, active and completed services, chats waiting for a reply and reviews without a reply opens `/dashboard` | The four tiles show the right numbers and link to `#dash-req`, `#dash-msg`, `#dash-svc` and `#dash-rev`. Each section lists that accountant's own items, in the prototype's wording and order. Services show at most three rows per group. The status is 200 | Web test with seeded data |
| DB02 / R26, R05 | An accountant whose profile is incomplete or missing opens `/dashboard` | "Not listed yet", "n of m details", the missing detail names, and "Finish your profile" (or "Create your profile" with no profile). The other sections show their quiet lines | Web test |
| DB03 / R26, BR15 | Two accountants with different clients | Each dashboard shows only its owner's requests, services, chats and reviews. Nothing in the page depends on an ID in the address | Web test |
| DB04 / R26 | A visitor, then a signed-in client, opens `/dashboard` | A visitor sees "Sign in to see your dashboard" with Sign in, which returns to `/dashboard`. A client sees "The dashboard is for accountants" with a link to My accountants. Neither gets accountant data | Web test |
| DB05 / R26, R19 | The accountant presses Accept (or Decline) on a request | The service page's own form handles it, with its checks and repeat protection (D31). The browser lands on the service page with "Request accepted." (or "Request declined."). Back on the dashboard, the request is gone | Web test of the post; browser check |
| DB06 / R26, BD24 | An accountant on desktop and on a phone | Dashboard is the first item in the rail and in the phone tabs (in place of Accountants), and is current on `/dashboard`. Clients and visitors don't see it | Web test of the navigation markup |
| DB07 / R10 | Loading the dashboard's data fails | "We couldn't load your dashboard", "Try again. Nothing has changed." and a Try again link, with status 503. No partial data | Web test with a failing store |

## State, dependencies, and unresolved decisions

- **Render mode:** static server rendering, like Clients. The page reads once per request and holds no circuit. Accept and Decline are plain forms.
- **Data:** the services and their statuses, tasks and last updates come from one new read-only query, `AccountantServicesAsync`. Its rows hold the engagement ID, client, service, phase, status, last update and task counts. The other data reuses what exists:
  - chats: `IChatStore.ListAsync` and `UnreadChats`;
  - reviews and rating: `ReviewService.ForProfileAsync`;
  - the listing: `ListingRules`, on the accountant's own profile.
- **No schema migration.**
- **Authorization:** the account comes from the session only (BR15). The query filters by the accountant's account ID.
- **Deviation from the prototype:** the prototype answers a request in place on the dashboard. The site posts to the service page's forms and lands there with the notice. This reuses its checks and repeat protection instead of adding a second copy.
- **As the prototype draws it:** when not listed, the meter shows twice, small beside "n of m details" and full width above the missing details (prototype `dashB`). The site follows it.
- **Open point, recorded 2026-12-17:** an unlisted accountant who still has reviews from an earlier listing sees "No reviews yet", because `ReviewService.ForProfileAsync` returns nothing for a profile that isn't listed. The prototype has no such case. Whether the dashboard should show them is for the owner.
- **D38:** the dashboard is option B. Options A and C stay in the prototype as history.

## Evidence limits

No execution or acceptance is established by this spec. Track implementation, tests, the browser checks and acceptance in [tasks](tasks.md) and [STATUS](../../docs/delivery/STATUS.md).
