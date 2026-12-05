# Email notifications tasks

Scope and scenarios: [spec](spec.md). Sequence: [plan](plan.md).

- [x] D18 decided, and "build now with a development sender" chosen (the user, 2026-11-23).
- [x] Jobs, outbox, senders, links, the setting, the page and the Account row.
- [x] Migration `AddEmailNotifications` applied to the development database (2026-11-23).
- [x] EM01–EM08 and the unit rules pass, with the whole suite ([evidence](../../docs/delivery/evidence/2026-11-23-f14-email.md)).
- [x] SDD, PRD, DESIGN, SETUP, RELEASE, STATUS and the legal text updated.
- [x] Brevo account, sender domain `xjor.dev` and the sender `taxbuddy@xjor.dev`; the key in development user-secrets; a real email sent and received (2026-12-04, [evidence](../../docs/delivery/evidence/2026-12-04-brevo-first-email.md)).
- [ ] A real email through the whole path: a chat message between two signed-in accounts, then the outbox.
- [ ] The key and sender in the deployed site's `.env.web`, and the VM's address on Brevo's authorized IPs (G11).
- [ ] The Account row and the off page seen in a signed-in browser.
- [ ] The owner's walkthrough (G9).
