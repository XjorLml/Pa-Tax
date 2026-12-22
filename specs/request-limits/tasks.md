# Request limits tasks

Scope and scenarios: [spec](spec.md). Sequence: [plan](plan.md).

## Definition

- [x] Governing contract and authorization: SDD abuse limits; the user's "ok go with the rate limits first" (2026-12-07).
- [x] Baseline recorded: messages (F07 CH09) and reports (F10 RB04) are limited; the directory and sign-in aren't.
- [x] Working values chosen by the agent, for the owner to confirm: 60 directory requests and 10 of each sign-in step a minute, for each address (PRD D37).
- [x] Scenarios RL01–RL11.

## Implementation

- [x] `RequestLimits`: the two limiters, the settings, the address key, `Retry-After`, the log line.
- [x] Sign-in: the start and callback endpoints, the step before authentication for the provider's return address, and the sign-in page's request to wait.
- [x] Directory: the check before searching, status 429 and the wait state.
- [x] The optional settings in `deploy/oci/env.web.example`.
- [x] PRD D37; SDD, DESIGN, SETUP, RELEASE, REFERENCES and TEST-PLAN as built.

## Automated and build verification

- [x] 2026-12-07: `RequestLimitTests` and `RequestLimitDatabaseTests`, 19 tests, pass ([evidence](../../docs/delivery/evidence/2026-12-07-f19-request-limits.md)).
- [x] 2026-12-07: the whole suite passes in Release, with 0 build warnings (same record).
- [x] 2026-12-07: the documentation checker passes (links and anchors). Its `--ready` mode reports one line that was there before this work, `docs/RELEASE.md:110`, a Docker format string it reads as a placeholder.

## Browser and proxy verification

- [x] 2026-12-07: RL11 behind Caddy in Docker on the development PC (same record).
- [x] 2026-12-07: both states looked at in Edge, at 390 and 1440 px, light and dark (same record).
- [ ] TP29 on the test site, after this is deployed.
- [ ] The two states on a phone and with a screen reader.

## Acceptance

- [ ] The owner confirms or changes the two working values (PRD D37).
- [ ] The owner decides whether the privacy policy names the address's use (PRD D37).
- [ ] Deployed to the test site.

Blocked or not applicable: none. Deployment is the owner's step ([RELEASE](../../docs/RELEASE.md)).
