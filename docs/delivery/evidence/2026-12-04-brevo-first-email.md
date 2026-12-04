# Brevo set up and the first real email (G11, F14) execution evidence

## Identity and attribution

- **Date and time:** 2026-12-04, Asia/Manila (UTC+8). Brevo accepted the email at 20:40 (12:40:00 UTC). This record was written after the user's "email arrived".
- **Observers:**
  - **The user** created the Brevo account and its API key, authenticated `xjor.dev` in Brevo, set up Cloudflare Email Routing and stored both settings. The user also reported that the email arrived.
  - **The agent (Claude Code)** read the DNS records, checked the stored settings without their values, and sent the email.
- **What the user asked:** "what are the needed to setup brevo since i already created an account so i can use for testing?". Then "taxbuddy@xjor.dev how can i create this?", "email verified", "step 5 done" and "email arrived".
- **Requirement and gate:** [PRD](../../PRD.md#open-decisions) R08, BR08 and D18; [STATUS](../STATUS.md#remaining-gates-and-decisions) G11; [F14](../../../specs/email-notifications/spec.md).
- **Source revision:** `23c93bb` on `feature/f02-f04-theme-switch-google-sign-in`, with a clean tree apart from a temporary test, later removed. The email code is unchanged since F14:

  | File | SHA-256 (first 12) |
  |---|---|
  | `src/TaxBuddy.Web/Services/Email/EmailSetup.cs` | `8ebacdab6d12` |
  | `src/TaxBuddy.Web/Services/Email/EmailOutbox.cs` | `2e7e7b1696ee` |
- **Environment:** WSL2 with .NET SDK 11.0.100, a Release build, and Brevo's API at `https://api.brevo.com/`. `dig` against `1.1.1.1` read the public DNS.

## What the user set up

- **Brevo:** a free account, with xjor.dev authenticated. The sender is "Tax Buddy" `<taxbuddy@xjor.dev>`, and there's an API key.
- **Cloudflare Email Routing on `xjor.dev`:**
  - the owner's Gmail is a verified destination;
  - a rule forwards `taxbuddy@xjor.dev` to it.

  So Brevo's confirmation codes, and any replies, reach the owner.
- **User-secrets `taxbuddy-web`:** `Email:Brevo:ApiKey` and `Email:SenderAddress`. `Email:SiteAddress` was left at its default, `http://localhost:5234`.

## Execution

| Procedure | Expected result | Actual observation | Outcome |
|---|---|---|---|
| `dig +short` for xjor.dev's MX and TXT records, the TXT of `_dmarc.xjor.dev`, and the CNAME and TXT of `brevo1` and `brevo2._domainkey.xjor.dev` | Cloudflare's MX records; Brevo's code, DKIM and DMARC; one SPF and one DMARC | MX `route1`, `route2` and `route3.mx.cloudflare.net`. TXT `brevo-code:…` and `v=spf1 include:_spf.mx.cloudflare.net ~all`. `_dmarc`: `v=DMARC1; p=none; rua=mailto:rua@dmarc.brevo.com`. `brevo1` and `brevo2._domainkey` are CNAMEs to `b1` and `b2.xjor-dev.dkim.brevo.com`, and they resolve to RSA keys, so they aren't flattened | Pass |
| The names in `~/.microsoft/usersecrets/taxbuddy-web/secrets.json`, and the key's shape, without its value | Both settings stored | `Email:Brevo:ApiKey`: 89 characters, starting `xkeysib-` (an API key, not an SMTP key), with no whitespace. `Email:SenderAddress` is `taxbuddy@xjor.dev` | Pass |
| A temporary xunit test (`ZzTempBrevoSend`, uncommitted, then deleted), run with `dotnet test tests/TaxBuddy.Tests -c Release`. It builds the app's email services from those user-secrets through `AddTaxBuddyEmail`, then sends `EmailOutbox.Compose(...)` to `taxbuddy@xjor.dev` through the resolved `IEmailSender` | The app picks Brevo, and Brevo accepts the email | The sender was `BrevoEmailSender`, configured. The subject was "New message from Test on Tax Buddy", and Brevo answered with a success code at 12:40:00 UTC. The test passed | Pass |
| The email in the owner's Gmail, after Cloudflare's forward | It arrives | The user reported "email arrived". Whether it landed in the inbox or in spam wasn't reported | Pass (user-reported) |
| `dotnet build TaxBuddy.slnx -c Release` after the temporary test was deleted | 0 warnings, 0 errors | 0 and 0; `git status` shows only `.claude/` | Pass |

The test used the same email the outbox writes. Its links point to `http://localhost:5234` (a random conversation ID, and a turn-off token `setup-check`) and lead nowhere. The test used the `Production` environment, so the development-only service checks didn't stop the build over services the email sender doesn't use. Brevo is chosen before the environment is looked at, so Development picks it too.

## Restoration and limits

- **Removed:** the temporary test, with the solution rebuilt. Nothing in the database was touched.
- **Left in place, on purpose:** the two user-secrets. While they're stored, a site run on this PC sends real emails to signed-in accounts. Remove `Email:Brevo:ApiKey` to go back to the development folder.
- **Not exercised:**
  - the full path, a chat message between two signed-in accounts followed by the outbox after 2 minutes;
  - Gmail's SPF, DKIM and DMARC results ("Show original");
  - inbox versus spam placement;
  - Brevo's authorized-IP list;
  - the deployed site.
- **Before deployment:**
  - the VM's address goes on Brevo's authorized IPs. Brevo blocks unknown addresses once it has seen no new ones for 30 days;
  - the two settings go in `deploy/oci/.env.web`.
- **Open point, raised to the owner and not decided:**
  - ADR 013 says Cloudflare only answers DNS, so the privacy policy's provider table doesn't change.
  - With Email Routing on, a reply to a notification email passes through Cloudflare to the owner's Gmail.
  - The privacy policy names Brevo, not Cloudflare or Google, for email. The legal text wasn't changed.
- **Acceptance decision:** none. R08 still waits for the owner's walkthrough (G9).
