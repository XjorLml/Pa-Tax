# F03: Client relationships, service progress and private documents

Status: scope expansion authorized for documentation and prototype, 2026-11-11. **Application stage 1 built 2026-11-23** (saved accountants, requests, accept and decline, checklists, notes; [evidence](../../docs/delivery/evidence/2026-11-23-f03-stage1.md)). **Application stage 2, documents (R23), built the same day** ([evidence](../../docs/delivery/evidence/2026-11-23-f03-stage2-f15.md); see [stage 2 in the application](#stage-2-in-the-application-2026-11-23)). The user adopted the prototype's D24–D25 proposals for now and chose D26/D28 for documents: PDF and images up to 10 MB in a private Supabase Storage bucket. The user requested accountant client lists, per-client service checklists, a client's added-accountant list and files for service progress, then instructed execution of the expanded brief. [PRD](../../docs/PRD.md) R19–R23 own the behavior; [SDD](../../docs/SDD.md#private-service-workspaces) owns contracts; [DESIGN](../../docs/DESIGN.md#service-workspace-presentation) owns presentation. [Plan](plan.md), [tasks](tasks.md).

## Scope and baseline

Extend the current HTML prototype (named Kuwenta at this baseline; renamed Tax Buddy on 2026-11-12); no application source exists. Preserve all pre-existing uncommitted F02 work and its attributed evidence. Baseline commit `668a9a9e122787f2c86f6f6b4a63c398cc78d282` plus that F02 working tree; the F02 report identifies its exact UI sources. No deployment or production file storage is authorized by this prototype task.

The feature categories are authorized. Unresolved policy stays in PRD D24–D28. The owner confirmed private save → service request → accountant acceptance in the async clarification on 2026-11-11 (selected “Save privately, then request a service” in the question describing acceptance before a shared relationship). The prototype follows that model. Saving is not a contract or a public follow. Accountants manage service tasks and shared notes; both participants attach generated sample documents. Client confirmation of completion, service fees, bookings, real uploads, progress emails and chat attachments are excluded from this change.

## Acceptance scenarios

| ID / requirement | Given / when | Observable result | Boundary |
|---|---|---|---|
| CS01 / R19 | Accountant opens Clients | Only requesting/engaged clients for that accountant appear, grouped with their services; no public client directory. Since 2026-12-03 a client who has only chatted has a page too, reached from the chat and not listed here ([F17 CD09](../client-details/spec.md#acceptance-scenarios)) | Prototype role simulation; later server integration |
| CS02 / R20 | Client adds an accountant from a profile | Added once to My accountants; no client relationship is created just by saving; empty and unavailable states are clear | Prototype |
| CS03 / R21 | Client requests a service; accountant accepts or declines | Pending request is distinct from active work; actions are limited to the relevant roles; acceptance creates a starting checklist | Prototype; confirmed save/request/accept model, other D24 policies open |
| CS04 / R21–R22 | Accountant changes tasks and posts a shared note | Saved statuses and notes appear to the client with author/time; progress is completed tasks / total tasks; zero tasks is not completion | Prototype |
| CS05 / R22 | Client or unrelated user opens service work | Client sees read-only progress for their own work; unrelated IDs show unavailable; no participant names/files leak | Prototype guard checks, not security proof |
| CS06 / R23 | Either participant selects a synthetic sample file and task | Uploading → available; correct service/task association; other participant can download a generated synthetic fixture | Local demo, no real input files |
| CS07 / R10, R23 | Unsupported/oversize sample, failed upload, offline or role switch during upload | Clear error; selection remains for retry; nothing queued; no duplicate, false success or insertion as a different actor | Controlled simulation |
| CS08 / R23 | Uploader removes an own file | Confirmation, then removal in this demo; counterpart cannot remove it. Production retention/deletion remain D27 | Prototype |
| CS09 / DESIGN | Desktop, phone, dark theme and keyboard | List, checklist, upload states and actions fit; controls labelled, progress textual, status announcements present | Recorded browser/layout checks |
| CS10 / preservation | Run existing regression checker and documentation check | Old flows preserved; current evidence is separate from F02; links and traceability resolve | Automated checks and diff |

## Stage 2 in the application (2026-11-23)

At the user's request "implement Service documents and Microsoft sign-in", with D26/D28 as decided (PDF, JPEG and PNG, checked by content, up to 10 MB, a private Supabase Storage bucket, no virus scanning) and the D27 proposal (uploader-only removal) adopted with the rest of the prototype's proposals. Contract: [SDD](../../docs/SDD.md#private-service-workspaces); presentation and deviations: [DESIGN](../../docs/DESIGN.md#service-workspace-presentation).

| ID / requirement | Given / when | Observable result in the application | Verification |
|---|---|---|---|
| CS06a / R23, BR17 | A participant of an accepted service uploads a PDF to a task | "Document attached."; both see it with uploader, time, task and size; the other downloads it as an attachment with its name; the history says "Attached … to …"; the service card counts it | Web test |
| CS07a / R10, R23, D26 | A non-PDF named `.pdf`, a PNG signature without an image, a PDF with no end marker, over 10 MB, an empty file, or another service's task | A message for each; the task choice kept and "Retry upload"; nothing stored | Web test, unit tests |
| CS07b / BR18 | The same upload form sent twice | One document, one history line | Web test |
| CS07c / BR18 | Storage refuses the write | "The document could not be uploaded…", nothing listed, a log line with the error type only | Web test |
| CS05a / BR15 | A stranger, another accountant, a visitor, a guessed ID, a file under another service, or an upload before acceptance | 404 (visitors sign in); nothing stored; "Documents can be added after acceptance." | Web test |
| CS08a / R23, D27 | The uploader removes their document; the other participant tries | A confirmation step, then "Document removed." and a history line; the other sees no Remove and a forged post changes nothing | Web test |
| CS11 / R09, D27 | A participant deletes their account | Their documents and bytes go, with a history line; the other's documents stay | Web test |
| CS12 / D28 | No document storage configured | "Document upload isn't set up on this site yet." | Web test |

Working value: 50 documents per service (D26 counts and quotas are open). Not done: a real Supabase bucket round trip (the `service-documents` bucket exists since 2026-11-23, but this machine has no Supabase API key for the site), the signed-in pages in a browser, and the privacy impact assessment the legal notes recommend before real documents (issue 2.10).

## Account row (2026-11-24)

The user asked whether the prototype's Account screen was completely implemented, and then: "yes add the clients row, keep my reviews out". The prototype's `meHTML` opens Account's menu with the workspace row, and DESIGN lists Account among the workspace's ways in, but stage 1 added only the site bar and phone tabs. "My reviews" stays out ([F09](../reviews/spec.md)).

| ID / requirement | Given / when | Observable result in the application | Verification |
|---|---|---|---|
| CS13 / R19, R20, DESIGN | A signed-in accountant or client opens Account | The first row links to `/workspace`: "Clients and service work" or "My accountants and service progress", with "Private checklists, shared updates and service documents" and a chevron; visitors don't see it; no "My reviews" row | Web test; rendered page in Edge ([evidence](../../docs/delivery/evidence/2026-11-24-account-workspace-row.md)) |

## Prototype alignment (2026-11-24)

After a [comparison](../../docs/delivery/evidence/2026-11-24-prototype-site-comparison.md), the user said "yes fix the first two" (its bugs and lapsed items, then the layout problems). Presentation: [DESIGN](../../docs/DESIGN.md#service-workspace-presentation).

| ID / requirement | Given / when | Observable result in the application | Verification |
|---|---|---|---|
| CS14 / DESIGN | A signed-in user opens any workspace page on a wide screen | The full page width, a breadcrumb starting with "Clients" or "My accountants", and the page's h1; the site bar marks Clients or My accountants, including on Request a service | Web test |
| CS15 / R20 | Adding or removing an accountant fails | "We couldn't change your list. Please try again." as a red alert, on the profile and in My accountants | Web test |
| CS16 / R22 | A history entry from today, yesterday or earlier | "10:42 AM", "Yesterday · 10:42 AM", "Nov 16 · 10:42 AM"; the time is never shown twice | Unit test |
| CS17 / BR15 | An accountant opens Request a service, or the profile is unknown or unlisted; or a workspace address is malformed | 404 with "This workspace is not available" in the workspace frame; a visitor is asked to sign in | Web test |

## Repeated posts (2026-11-25)

[PRD D31](../../docs/PRD.md#open-decisions), decided 2026-11-25: on a static form, a repeated post changes nothing. "Add task" and the shared note had no guard, so the user said "fix the two forms first" (CS18–CS20). The other three forms stored nothing twice, but a repeat showed the wrong result, so the user then said "fix the other three too" (CS21–CS23). On 2026-12-03 the user said "finish the repeated post tests": two more forms stored nothing twice but answered a repeat with an empty HTTP 400, and were fixed the same way (CS24, CS25; [evidence](../../docs/delivery/evidence/2026-12-03-d31-repeated-posts.md)). Contract: [SDD](../../docs/SDD.md#private-service-workspaces).

| ID / requirement | Given / when | Observable result in the application | Verification |
|---|---|---|---|
| CS18 / BR18, D31 | The accountant sends the same "Add task" or shared-note form twice, one after the other or at the same moment | One task and one history line, or one note. Both posts return to the page with "Task added." or "Progress update shared." | Web tests |
| CS19 / BR18, D31 | The note form from an older copy of the page (the browser's Back) is sent with a different text | A second note: the same key with another text is a new post, not a repeat | Web test |
| CS20 / D31 | The note form arrives without its key (a page drawn before this change) | "We couldn't save that. Your changes are kept; please try again.", with the text kept and the form drawn again with a key; nothing stored | Web test |
| CS21 / BR18, D31 | The accountant sends Accept or Decline twice, one after the other, or Accept twice at the same moment | Accepted or declined once: one starting checklist and one history line. Every post shows "Request accepted." or "Request declined."; the second used to get an empty HTTP 400, because the page no longer drew the form. A Decline sent after Accept from the same old page shows the service as it is | Web tests |
| CS22 / BR18, D31 | The accountant sends the same checklist save twice, one after the other or at the same moment | Every post shows "Checklist progress saved.", and the history has one line. A different choice saved from an older version still gets "Someone saved this checklist since you opened it" | Web tests |
| CS23 / BR18, D31 | The upload form from an older copy of the page is sent with another file, or with the same file for another task | A new document each time. The same file and task again stays one document; before, another file got "Document attached." and nothing was stored | Web test |
| CS24 / BR18, D31 (2026-12-03) | On a client's page, the accountant sends "Add service" twice for the last service they offer that the client doesn't have | One service. The first post opens it with "Service added.", the second with "This service already has a workspace." Before, the second got an empty HTTP 400, because the page no longer drew the form | Web test (`RepeatedPostTests`) |
| CS25 / BR18, D31 (2026-12-03) | The uploader sends "Remove document" twice | Removed once, with one history line. The first post shows "Document removed.", the second the documents as they are. Before, the second got an empty HTTP 400, because the page no longer drew the confirm step | Web test (`ServiceDocumentsTests`) |

## Prototype alignment (2026-12-08)

The user asked to "apply all missing from prototype to the site". These scenarios follow the prototype's `service-workspace.js` default screens. Presentation and the full list: [DESIGN](../../docs/DESIGN.md#prototype-alignment-2026-12-08).

| ID / requirement | Given / when | Observable result in the application | Verification |
|---|---|---|---|
| CS26 / R19 | An accountant opens Clients | Clients appear in the order of their first service. Each shows "N services · N awaiting acceptance" and a line with its services' names. An empty list says "A client appears here after they request one of your services. Saving your profile alone does not share their details." | Web test (CS02 flow) |
| CS27 / R20 | A client opens My accountants | A saved accountant has a ghost "Remove saved" at the panel's top right, named for the accountant. An accountant who isn't saved shows a "Service history" pill instead. A removal says "Removed from your saved list. Existing service work remains accessible." | Web test (repeated remove) |
| CS28 / R21 | A client with no conversation opens a service; an accountant opens a request | The client sees "Message accountant". The accountant sees "Accept request" and "Decline request". A declined service shows only its "Declined" pill, with no separate panel | Web test |
| CS29 / R22, BR16 | The accountant saves the checklist with nothing changed; the checklist reaches 30 tasks; a service has no tasks | "No checklist changes to save." (a repeat of a real save still says "Checklist progress saved.", CS22). At 30 tasks the add form gives way to "This checklist has 30 tasks, the most it can hold.". With no tasks: "No tasks yet. Progress starts after the accountant adds a checklist." | Web test (no change); the cap and empty text by code review |
| CS30 / R19–R21 | The data can't be loaded on any workspace page; a visitor opens one on a phone | "Could not load your workspace" with Try again (HTTP 503). A visitor gets a back arrow to the directory and no tab bar. Request a service's sign-in state reads "Sign in to see your workspace", and its Back goes to the workspace | Code review; browser check pending |
| CS31 / R21 | On a client's page, the accountant adds a service the client already has open | Every offered service is listed. Choosing an open one goes to it with "This service already has a workspace." | Code review (the existing "existing" path, CS24) |
| CS32 / R22, BR16 | The accountant saves many task statuses at once, with long titles | One history line of at most 1000 characters (the column's limit): whole entries that don't fit are counted as "and N more". Before, 30 changes with 120-character titles made a line of almost 4000 characters, and every save failed (found by the 2026-12-17 audit) | Unit test (`WorkRulesTests`) and web test (`ClientServicesTests`) |

## Decisions and evidence limits

The private-save/request/accept model is confirmed. Other lifecycle, editing/completion and demo file policies remain proposals. Demo files: generated PDF/CSV/TXT, 5 MiB maximum simulated size; unsupported/oversize samples exist to exercise rejection. Actual storage provider, scanning, limits, retention, deletion and relationship termination must be decided before real documents are accepted. See [ADR 009](../../docs/adr/009-private-service-workspaces.md).

Prototype state is in memory and clears on reload. Per-actor drafts survive simulated failures/navigation within the page; no real document is selected, read or transmitted. Browser checks cannot establish server authorization, storage isolation or durable progress. Owner review and release acceptance remain pending.
