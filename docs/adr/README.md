# Architecture decision records

**Authority:** decision rationale and provenance. Current technical contracts belong in [SDD](../SDD.md); approved behavior in [PRD](../PRD.md).

## Index

The [template](TEMPLATE.md) is not an accepted ADR.

| ID / title | Status | Decision date | Supersedes / superseded by |
|---|---|---|---|
| [010 One web project, with render modes chosen per page](010-single-project-per-page-render-modes.md) | Accepted (decisions 5 and 6 approved by the user the same day) | 2026-11-13 | Supersedes ADR 005 decision 5 |
| [014 GitHub Actions tests every push and deploys main over SSH after approval](014-github-actions-ci-cd.md) | Accepted (the user's choices on the day); tests run on GitHub, deployment partly set up | 2026-12-19 | None; adds to 012 and 013 |
| [013 One shared Caddy on the VM, and the test site at taxbuddy.xjor.dev](013-shared-proxy-xjordev-subdomains.md) | Accepted (the user's choices on the day) | 2026-12-03 | Amends ADR 012 decisions 2 and 5 |
| [012 Docker on an Oracle Cloud Infrastructure Compute VM](012-oci-compute-docker-host.md) | Accepted (the user's instruction and choices on the day); decisions 2 and 5 amended by 013 | 2026-11-24 | Supersedes ADR 007's host (Render); amended by 013 |
| [011 Profile pictures in a private Supabase Storage bucket, re-encoded with SkiaSharp](011-profile-pictures-supabase-storage.md) | Accepted (owner's choices on the day) | 2026-11-16 | Amends ADR 007 and the SDD's "Supabase Storage not used" |
| [005 Blazor Web App on .NET 11, web only, email notifications](005-web-platform-blazor.md) | Accepted; email jobs Proposed; render modes and layout (decision 5) superseded by 010 | 2026-11-11 | Supersedes 001, 002, 003; decision 5 superseded by 010 |
| [006 Google/Microsoft sign-in on the web](006-web-sign-in.md) | Accepted | 2026-11-11 | Supersedes 004. Amended 2026-11-23: Microsoft archived, Google only |
| [007 Supabase database, Brevo email, and a host other than Vercel](007-supabase-brevo-container-host.md) | Accepted; host (Render) superseded by 012 | 2026-11-11 | Amended by 011 (Supabase Storage for profile pictures); host superseded by 012 |
| [008 A portfolio site with client ratings and no approval](008-portfolio-ratings-no-approval.md) | Accepted; reviewer naming, report handling and portfolio limits Proposed | 2026-11-11 | None |
| [009 Private service workspaces](009-private-service-workspaces.md) | Accepted scope and private-save/request/accept model; remaining lifecycle, permissions and storage Proposed | 2026-11-11 | None; extends 008; chat stays text only |
| [001 Android and Windows only](001-platform-scope-android-windows.md) | Superseded | 2026-11-10 | Superseded by 005 |
| [002 Own API, shared Contracts, online-only client](002-own-api-online-only.md) | Superseded | 2026-11-10 | Superseded by 005 |
| [003 .NET 11 after GA](003-dotnet-11-toolchain.md) | Superseded (was Proposed) | 2026-11-10 | Superseded by 005 |
| [004 Google/Microsoft sign-in through the API](004-external-sign-in.md) | Superseded | 2026-11-10 | Superseded by 006 |

Superseded records describe the MAUI plan of 2026-11-10. They are kept for history and do not describe the current design.

Decisions expected next:
- Email sender address and email frequency (PRD D18).
- How content is removed and accounts closed without an admin page (PRD D22; the 10-working-day response time was decided on 2026-11-21, as was D19, search indexing).

## When and how

Record consequential choices such as storage strategy, sync/conflict behavior, platform scope constraints, or a meaningful project split. Routine naming choices rarely need an ADR.

Choose the next available `NNN-short-title.md`; check existing and historical references before assigning a number. Link the requirement/spec, alternatives, rationale and decision evidence. Unknown approval/date remains unknown. Mark retrospective reconstruction explicitly and cite its source. When superseding, link both records and update SDD so rationale and current contracts stay consistent.
