# unslop fix plans: the site, after F02 BD22

These are the fix plans from the unslop audit of `src/TaxBuddy.Web` (the site), run on 2026-12-17. It audited the working tree on `develop` (base `f932413`, with the BD20–BD22 work uncommitted), using the unslop plugin 1.0.3. The audit only reads the source; none of these plans has been executed. Each plan is self-contained, and it is applied with `unslop execute plans/NNN-….md` (one plan, in an isolated worktree, diff shown for review).

- **Canon:** `public-2026.11.06-1`, index checksum `2ff9cedd3abd8868acb8ea7c4fffa3b32cd6ed6971788ad3aca4a1a8d19ab78f`. Topics `process`, `interface` and `copy` were read: 62,724 of 62,724 bytes. The helper output is in [canon.json](canon.json), with status `needs-review`.
- **Detector:** [detector-site.json](detector-site.json), 204 raw findings, 136 of them in the site's source. There are no detector bindings for this canon snapshot, so canon rules were judged, not machine-passed.

## Owner decisions, 2026-12-17

The owner said: "execute the plans, add the chevron, drop the inner frames". That chose route A for [007](007-how-it-works-indicator.md), and route A in both places for [008](008-nested-frames.md). All eight plans were executed the same day, prototype first. The record is [F02 BD23](../specs/brand-design-refresh/spec.md#unslop-audit-fixes-2026-12-17-bd23), with [evidence](../docs/delivery/evidence/2026-12-17-f02-unslop-fixes.md).

They were applied in the working tree, not in a git worktree, because they rest on uncommitted BD20–BD22 work.

Found while checking the plans and fixed at the owner's request ("fix it"), without a plan file: the profile's contact links are now 44 px tall on phones (KR-3). This is site only, because the prototype shows contacts as text.

One step went beyond plan 008. Without boxes, the benefits' 10 px gap left the columns almost touching, so the gap became `16px 24px`.

## Execution order

Design-system plans first, because the pages take their look from the shared rules. "Commit" holds the commit that contains the plan's change.

| # | Plan | Rule | Severity | Flags | Status | Commit |
|---|---|---|---|---|---|---|
| 001 | [Real layers get one soft shadow](001-layer-shadow.md) | KR-5, DEC-4 | High | TOUCHES-DS | executed 2026-12-17 | uncommitted |
| 002 | [Touch targets of at least 44 px on phones](002-phone-touch-targets.md) | KR-3 | High | TOUCHES-DS | executed 2026-12-17 | uncommitted |
| 003 | [Buttons give press feedback](003-press-feedback.md) | KR-10 | Medium | TOUCHES-DS | executed 2026-12-17 | uncommitted |
| 004 | [Paragraphs avoid one-word last lines](004-paragraph-wrapping.md) | KR-7 | Medium | TOUCHES-DS | executed 2026-12-17 | uncommitted |
| 005 | [Task status and stars come from the icon set](005-icons-not-glyphs.md) | ST-1, KR-11 | Medium | TOUCHES-DS | executed 2026-12-17 | uncommitted |
| 006 | [Benefit boxes line up their text](006-benefits-alignment.md) | ST-3 | Low | none | executed 2026-12-17 | uncommitted |
| 007 | [The phone "How it works" toggle shows that it opens](007-how-it-works-indicator.md) | J-12 | Medium | route A chosen; TOUCHES-DS | executed 2026-12-17 | uncommitted |
| 008 | [Frames inside frames](008-nested-frames.md) | DEC-2, DEC-3 | Low | route A chosen, both places; TOUCHES-DS; after 006 | executed 2026-12-17 | uncommitted |

Every plan follows CLAUDE.md:
1. Change the prototype first, then port the change to `app.css` through the tokens.
2. Keep the two dark token blocks identical.
3. Record any change to the design contract in [DESIGN](../docs/DESIGN.md) and the [F02 spec](../specs/brand-design-refresh/spec.md).

## Not filed

- **Defined by the design system, so not slop:**
  - the selected conversation's side line, `.conv[aria-current]`;
  - the pager's current-page ring;
  - the service request's left accent line, `.work-request`;
  - the caps labels on cards and legends;
  - the muted section headings on information pages;
  - the bordered information panels.

  All of these are drawn in the prototype, and the owner asked for the panels.
- **Detector noise:**
  - DS-2a (69): all are the token declarations themselves.
  - E-5 (3): the progress pill, which is defined by the design system.
  - G-5 (1): the toast's 4-second fade, an F04 decision.
- **Already proposed in the BD22 evidence**, so not repeated here: J-5 (54 places with small inherited text) and J-10 (23 literal font sizes). They are proposals P1 and P2 in [the BD22 unslop record](../docs/delivery/evidence/2026-12-17-f02-quiet-resibo/unslop-after/README.md).
- **Soft note (KR-3d):** on desktop, the site bar's "Sign in" and "For accountants" and the service chips are 36 px tall. That is acceptable for a mouse; plan 002 covers phones.
