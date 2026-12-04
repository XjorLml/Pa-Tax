# PRD open decisions: checklist for approval (G7)

## Identity and attribution

- Date: 2026-12-04.
- Observer: agent read-through of documents and one source constant. No build, test or browser run. The recommendations are the agent's; no owner decision, approval or scope change is claimed.
- Scope: the user asked what [STATUS G7](../STATUS.md#remaining-gates-and-decisions) is, then said "go ahead" to the agent's offer of a one-page checklist of the [PRD](../../PRD.md#open-decisions)'s open decisions, each with a recommended answer, to close G7.
- Baseline: branch `feature/f02-f04-theme-switch-google-sign-in` at `ed69dfe`; the only other change in the working tree is the untracked `.vscode/settings.json`.
- Read in full: the PRD. Read in part: STATUS gates G6–G19, the [docs index](../../README.md#history-and-unresolved-conflicts) conflicts, the [privacy policy](../../legal/privacy-policy.md) (version line, sections 6–8, providers table), the [SDD](../../SDD.md#render-modes) render-mode table and retention row, [ADR 012](../../adr/012-oci-compute-docker-host.md), the [RELEASE](../../RELEASE.md#acting-on-a-report-d22) report steps, the DESIGN layout row, and `DirectoryService.PageSize`.
- Not checked: whether the GitHub repository is public (`gh` isn't installed in WSL), the maui-starter-kit template's licence, and the storage limit of the Supabase plan.

## How to use it

Answer with "agree" or your own answer per row, for example "agree all, except D05: keep 6, and D16: MIT". The agent then records the answers in the PRD rows, sets the PRD's status to Approved with the date, and closes G7. Approving the PRD doesn't accept a feature or the release (PRD, last paragraph).

The PRD can be approved with decisions still open, as long as each one names what it blocks. Recommended: approve now, and leave D01's name, D10's legal review and D28's scanning open as "before public launch".

## A. Never decided

| ID | Question | Recommended answer | Why |
|---|---|---|---|
| D12 | Success measures | For the invited test: (1) every tester completes the core flows on their own device; (2) at least 5 listed accountants and 10 clients; (3) accountants reply to at least 70% of new conversations within 2 working days; (4) no defect shows one person's private data to another. Counted from the database | The site has no analytics, and the privacy policy says it uses none (section 8), so the measures must come from data the site already holds. The numbers are starting values to change |
| D15 | Accessibility targets | Smallest width 320 px. Text usable at 200% browser zoom. At 400% zoom on a 1280 px window, pages reflow to one column without sideways scrolling (WCAG 2.2 AA 1.4.4 and 1.4.10) | Checks since F01 already run at 320–1440 px, and 400% of 1280 px is the same 320 px width, so little new work. DESIGN and TP06 already refer to D15 |
| D16 | Licence for the source code | No open-source licence: "All rights reserved" in the README. Keep the notices that are already required: Quicksand's SIL Open Font License (`wwwroot/fonts/OFL.txt`), and any the starter-kit template requires | One owner and a site that may charge later gain nothing from an open licence, and adding one later is easy while taking one back isn't. If the repository is public, others can read the code but not reuse it |
| D20 | How the test site is limited to invited testers | Keep the deployed site's Google OAuth client in Testing mode and add each tester's Google account as a test user (up to 100). Visitor pages stay viewable and ask not to be indexed (D19) | No code is needed, and [G16](../STATUS.md#remaining-gates-and-decisions) already asks to list the testers or publish the consent screen. Anyone else is stopped on Google's own "access blocked" page, and testers click past Google's "unverified app" notice. A friendlier refusal (an email allowlist at registration) can be a small feature later |

## B. Provisional: confirm as built

| ID | Question | Recommended answer | Why |
|---|---|---|---|
| D04 | Profile fields and limits | Confirm as built | Built and tested in F01 and F05 |
| D05 | Directory order and page size | Confirm the order (BR02). Change the page size from 6 to 12 | The desktop grid has two columns (DESIGN), so 6 is three rows a page; 12 halves the page turns and still fills both columns. The change is one constant, the prototype's directory pages and the tests that count pages |
| D21 | Reviewer name shown as "Liza F." | Confirm | Keeps a client's full name off a public page |
| D23 | Highlight and review limits | Confirm the working values | Built and tested in F08 and F09; nothing in testing has argued against them yet |
| D24 | Service lifecycle details | Confirm as built. No "end relationship" in release 1: finished services stay as history, and either person can block in chat | Ending a relationship isn't built, and no requirement needs it |
| D25 | Task and progress rules (BR16) | Confirm BR16: the accountant manages tasks, statuses and notes, and the client reads. Add client sign-off only if testers ask | As built in F03 |

## C. Partly decided: what's left

| ID | What's left | Recommended answer | Why |
|---|---|---|---|
| D01 | Name and domain | Keep Tax Buddy for the invited test at `taxbuddy.xjor.dev`. Before a public launch, search IPOPHL's trademark database, and plan to rename | A TaxBuddy BIR-filing product already serves the same market in the Philippines ([survey](2026-11-16-name-availability.md), rated high risk). Renaming before launch costs a logo and text; after launch it also costs users and links. This isn't a legal clearance |
| D09 | Licence checks | Mark Decided | The row's 2026-11-21 decision left nothing open |
| D10 | Legal review and pending text | No lawyer's review for the invited test (the owner's risk); get one before a public launch if possible. Read the current privacy policy once: it covers the three versions awaiting approval (`2026-11-23.2`, `2026-11-25`, `2026-12-03`, [G13](../STATUS.md#remaining-gates-and-decisions)). In the same version, name Cloudflare in the providers table for forwarding mail to `taxbuddy@xjor.dev` ([G11](../STATUS.md#remaining-gates-and-decisions)) | Nobody but the owner has an account yet, so the pending versions can become one version, dated on approval, and testers agree once |
| D11 | VM shape, backups, production environment | VM: Ampere A1, confirmed as Always Free when it's created. Backups: before a public launch, a scheduled `pg_dump` of the database stored off the VM, and one copy of the data-protection keys volume. Production: its own Supabase project and buckets, separate from the test site's (G6, G17) | ADR 012 leaves backups to the owner. The VM itself holds only keys and certificates, so the database is what needs a backup |
| D14 | Periods for logs, reports and backups | Copy the approved privacy text into the row: email records 30 days; reports 12 months after handling; logs and backups under the providers' own policies. Mark Decided except service work (D27). Build the 2-year cleanup job before the first tester account is 2 years old | The privacy policy (section 7) already states these; the PRD row is behind it |
| D22 | Email to the owner for each report | Already Decided in the PRD, with the steps in RELEASE. During the test, read the `reports` table weekly; the email can wait | A weekly check keeps the 10-working-day promise without new code |
| D26 | Count limit and quotas | Confirm 50 documents per service. No per-user quota for the test; check storage use in Supabase. Decide a per-account quota before a public launch | 50 × 10 MB is up to 500 MB for one service, which is large next to a small storage plan |
| D27 | Removal rights, history, retention, ending | Confirm as built: only the uploader removes a document, after a confirmation, with a history line; the rest stays with the other person when an account is deleted. Keep service work while either participant's account exists, and delete it when both have gone, as with chats | Matches the privacy text (section 7). If the site doesn't yet delete a service when both accounts are gone, that's a small follow-up |
| D28 | Virus scanning | No scanning for the invited test. Decide before a public launch | Files are checked by content (PDF, JPEG, PNG) and only the two participants can download them |

## D. Other open items in the way

| Item | Recommended answer | Why |
|---|---|---|
| C04 (PRD BR18 against the SDD) | Close it | Every form except chat is now a static form that shows the page again with the input kept, and chat keeps its draft in the tab. That is what BR18 asks for |
| G15's other questions | R23 stays in release 1, and the checklist stays as built | Both were built and tested on 2026-11-23 |

## E. Stale text to fix on approval (no decision needed)

- PRD header: "Status: Draft … Last reviewed: 2026-11-11", although the PRD changed through 2026-12-04.
- PRD, end of the decisions section: "The R19–R23 scope expansion is authorized for documentation and prototype". They are built.
- PRD, after the workflows table: "Both are proposals to confirm with the D04 and D06 decisions". D06 is closed, and the editor became a static form.
- PRD BR08's evidence says "pending owner confirmation"; D18 decided it on 2026-11-23. BR14, BR16 and BR17 say "Proposed"; D24–D26 and D28 adopted them on 2026-11-23.
- PRD D09, D18 and D22 open with "Partly decided" but have nothing left open.
- STATUS G12 says "No removal steps are defined"; RELEASE has had them since 2026-11-21 ([Acting on a report](../../RELEASE.md#acting-on-a-report-d22)).
- STATUS G14's next action says to create the `service-documents` bucket, which was created on 2026-11-23.
- STATUS G15 says C04 is open; the docs index says it closed for F03 on 2026-11-23.
- SDD render-mode rows for `/workspace`, `/clients/{id}`, `/accountants/{id}/request-service` and `/work/{id}` say Interactive Server; as built they're static (the SDD's own note of 2026-11-25).

## Outcome

2026-12-04, the user: "agree all". Every recommendation above became a decision, and the PRD's status became Approved with that date (G7 closed). The agent recorded the answers in the PRD rows, rules and sections they affect, and fixed the stale text in section E, in STATUS, the [docs index](../../README.md#history-and-unresolved-conflicts), the SDD, RELEASE, the root README and the [F16 spec](../../../specs/deployment-oci/spec.md).

Follow-ups that need more than documentation:

- D05: the page size of 12 in the prototype, then the site and its tests (STATUS G5). Done the same day ([evidence](2026-12-04-d05-d27-follow-ups.md)).
- D27: the site deletes a conversation once both people's accounts are gone (`AccountService`), but not a service (STATUS G14). Done the same day ([evidence](2026-12-04-d05-d27-follow-ups.md)).
- D10: the privacy policy's one new version, with Cloudflare and D27's deletion. It waits for the owner's reading (STATUS G13).

## Restoration and limits

The read-through changed nothing but this record and STATUS G7. The answer was then recorded as listed under Outcome. Documentation only: no build, test or browser run. Acceptance decision: G7 closed 2026-12-04; feature and release acceptance are unchanged.
