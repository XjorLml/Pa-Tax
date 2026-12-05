# Prototype: Report and Block as icons in the chat header (F02 BD17) execution evidence

**Superseded in part, the same day:** the user chose option A, the More menu. It became the prototype's default and was built on the site; the two icons are kept as "Before" (`opt=chathead-current`). See [the record of that work](2026-12-03-f02-chat-header-site.md). This record stays as it was observed.

## Identity and attribution

- Date/time and timezone: 2026-12-03, about 15:00–15:45 Asia/Manila (UTC+8).
- Observer: agent-observed (Claude Code). The user said: "in the chat move the report and block above on the right side edge of the name and make it as an icon. update the prototype first and suggest for better recommendation".
- Requirement and scenario: no requirement changes (R15 stays as it is). The layout is [F02 BD17](../../../specs/brand-design-refresh/spec.md#chat-header-report-and-block-in-a-more-menu-2026-12-03-bd17). The site isn't changed: [DESIGN](../../DESIGN.md#screen-and-component-states) and [F10](../../../specs/report-block/spec.md#deviations-from-the-prototype) record it as not yet built. The [prototype README](../../../prototypes/README.md#chat-header-report-and-block) describes both designs.
- Source revision: HEAD `d868f88` on `feature/f02-f04-theme-switch-google-sign-in`, with these changes uncommitted.
- Artifact (SHA-256, first 12 characters), as checked:

  | File | Hash |
  |---|---|
  | `prototypes/index.html` | `bfd376655ccc` |
  | `prototypes/options.html` | `f802807b7f6b` |
  | `prototypes/taxbuddy.css` | `f9b9aa148e9d` |
  | `prototypes/service-workspace.js` | `4cafb199bcd0` (unchanged) |
  | `tools/check_prototype.mjs` | `9b53aa88643b` |
- Environment: Windows Node at `C:\Program Files\nodejs\node.exe` and headless Edge 158.0.4370.45 (`Edg/158.0.4370.45`), run from WSL2 on a Windows temp copy of `prototypes/` and `tools/`. Synthetic prototype data only.

## What changed

- **Default, both roles:** in `threadParts`, `safetyIcons` puts Report (a flag, "Report this conversation", tooltip "Report") and Block (a circle with a line, "Block {first}") at the right edge of the header. On desktop that's `headExtra`, after View profile; on phones the app bar's actions, before the theme icon. The `thread-tools` row above the messages and its styles are gone. Block leaves the header while blocked; Unblock stays in the note above the message box.
- **Option A, the agent's recommendation (`opt=chathead-a`):** `safetyMenu` is one More icon (a `details` element). Its menu lists:
  - View profile, on phones, for clients;
  - "Report conversation";
  - "Block {first}" in the danger colour, or "Unblock {first}" while blocked.
- **Icons and styles:** new icons `flag`, `block` and `more`. `.thread-safety` is in `index.html`; `.thread-menu` is in `taxbuddy.css`, beside Chats B's `.opt-more`.
- **`options.html`:**
  - a "Chat header" step at the end of both flows (Current and A), with notes for the recommendation, the scope and the overlap with client Chats option B;
  - the Chats pages' Current texts now say where Report and Block are.
- **Checker:** seven new checks after the unsaved-profile guard. They sit there because the checks that follow them don't depend on who is signed in.

## Execution

| Procedure | Expected result | Actual observation | Outcome |
|---|---|---|---|
| `node --check` on the inline scripts of `index.html` and `options.html`, and on the checker | No syntax errors | None | Pass |
| `node tools/check_prototype.mjs <msedge.exe>` on the committed prototype (`git archive HEAD`), as a baseline | All pass | `PASS: 279 prototype checks; Edg/158.0.4370.45`, exit 0 | Pass |
| The checker on the change, first run (new checks placed after the block test) | All pass | `Error: Missing field`, exit 1. The new checks signed in a client, and the next check (the unsaved-profile guard) needs the accountant that was signed in before | Fail (checker order) |
| The checker after moving the new checks below the unsaved-profile guard | All pass | `PASS: 286 prototype checks; Edg/158.0.4370.45` (279 before, 7 new), exit 0. The existing no-overflow checks on the chat at 1440, 390 and 320 px pass | Pass |
| Options-page click checks (scratch script, both flows) | All pass | 13 of 13:<br>• Chat header is the last step;<br>• Current frames the icons on `#/thread/c1` (client) and `#/thread/c2` (accountant), with "Block Andrea" and "Block Jose";<br>• the notes name A as recommended;<br>• A frames `opt=chathead-a` with the More menu and is labelled a proposal;<br>• A's phone frame opens the conversation;<br>• client Chats' Current text mentions the header icons.<br>No script errors | Pass |
| Screenshots viewed (checker and scratch script) | Matches the instruction; see trade-offs | Desktop 1440 dark: Andrea Villanueva, View profile, then the flag and the circle with a line at the right edge. Phone 390 light: the name is cut to "Andrea Vill…"; at 320 px only "A…". A at 390 px: Back, "Andrea Villanueva" in full, More and the theme icon; the open menu shows View profile, Report conversation, and Block Andrea in red. A at 320 px: "Andrea Villa…". A on desktop in dark: View profile, More, and the menu with Report conversation and Block Andrea | Observed |

New checker checks:
- the default header on desktop: both icons with spoken names and tooltips are the header's last item, with nothing above the messages;
- Block leaves the header while blocked, and Unblock stays by the composer;
- a 320 px phone app bar in the order Back, name, View profile, Report and Block, theme, with no overflow and the title at least 40 px wide;
- A on desktop: one More icon, a menu naming Report and Block in red, and View profile kept as a button;
- A: Block from the menu asks first;
- A: the menu offers Unblock while blocked;
- A on a 320 px phone: Back, name, More, theme, with View profile inside the menu.

## Restoration and limits

The Windows temp copies (`tb-check`, `tb-check-head`), their Edge profiles, the screenshots and the scratch scripts were deleted after the checks, so no screenshots remain. Nothing else was changed.

Not exercised:
- the site: it still shows the row of links;
- real phones, screen readers, keyboard-only use of the menu, and contrast calculations for the muted icon colour (an existing token);
- the owner's walkthrough.

Acceptance decision: pending. The owner's choice between Current and A is open.
